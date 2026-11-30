import { createServer } from 'node:http';
import { randomInt, randomUUID, randomBytes } from 'node:crypto';
import { createClient } from 'redis';
import { setTimeout as delay } from 'node:timers/promises';
import {
  addPlayer, advanceAutoPyramid, createRoom, finishChallenge, publicState, restartRoom, respondToPyramid,
  removePlayer, setReady, startGame, submitChallengeGuess, submitGuess, updateSettings,
} from './shared/busGame.mjs';

const rooms = new Map();
const redis = process.env.REDIS_URL ? createClient({ url: process.env.REDIS_URL }) : null;
const PORT = Number(process.env.PORT || process.env.API_PORT || 3001);
const HOST = process.env.API_HOST || '0.0.0.0';
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN;
const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

const ROOM_TTL_SECONDS = 4 * 60 * 60;
const lockTails = new Map();

if (redis) redis.on('error', error => console.error('Redis connection error:', error.message));

async function getRoom(code) {
  if (!redis) return rooms.get(code);
  const value = await redis.get(`bus-room:${code}`);
  if (!value) return undefined;
  const data = JSON.parse(value);
  return { game: data.game, tokens: new Map(data.tokens), lastSeen: new Map(data.lastSeen) };
}

async function saveRoom(code, room) {
  if (!redis) {
    rooms.set(code, room);
    return;
  }
  await redis.set(`bus-room:${code}`, JSON.stringify({
    game: room.game,
    tokens: [...room.tokens],
    lastSeen: [...room.lastSeen],
  }), { EX: ROOM_TTL_SECONDS });
}

async function withRoomLock(code, work) {
  if (redis) {
    const key = `bus-room-lock:${code}`;
    const token = randomUUID();
    const deadline = Date.now() + 5_000;
    while (await redis.set(key, token, { NX: true, PX: 10_000 }) !== 'OK') {
      if (Date.now() >= deadline) {
        const error = new Error('The room is busy. Please try again.');
        error.status = 503;
        throw error;
      }
      await delay(30);
    }
    try {
      return await work();
    } finally {
      await redis.eval(
        "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end",
        { keys: [key], arguments: [token] },
      );
    }
  }

  const previous = lockTails.get(code) ?? Promise.resolve();
  let release;
  const current = new Promise(resolve => { release = resolve; });
  const tail = previous.then(() => current);
  lockTails.set(code, tail);
  await previous;
  try {
    return await work();
  } finally {
    release();
    if (lockTails.get(code) === tail) lockTails.delete(code);
  }
}

async function newCode() {
  let code;
  do {
    code = Array.from({ length: 6 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');
  } while (await getRoom(code));
  return code;
}

function send(response, status, value) {
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  response.end(JSON.stringify(value));
}

async function readBody(request) {
  let data = '';
  for await (const chunk of request) {
    data += chunk;
    if (data.length > 16_384) throw new Error('Request body is too large.');
  }
  try {
    return data ? JSON.parse(data) : {};
  } catch {
    throw new Error('Request body must be valid JSON.');
  }
}

function cleanName(value) {
  if (typeof value !== 'string') throw new Error('Enter a display name.');
  const name = value.trim().replace(/\s+/g, ' ');
  if (!name || name.length > 24) throw new Error('Display name must be from 1 to 24 characters.');
  return name;
}

function authorizedRoom(request, room) {
  if (!room) throw new Error('Room not found. Check the code and try again.');
  const token = request.headers.authorization?.replace(/^Bearer\s+/i, '');
  const playerId = [...room.tokens].find(([, value]) => value === token)?.[0];
  if (!playerId) throw new Error('Your room session is not valid. Rejoin using the room code.');
  const player = room.game.players.find(entry => entry.id === playerId);
  if (!player) throw new Error('Your player is not part of this room.');
  room.lastSeen.set(playerId, Date.now());
  return { room, playerId };
}

const server = createServer(async (request, response) => {
  try {
    const origin = request.headers.origin;
    if (origin && FRONTEND_ORIGIN && origin === FRONTEND_ORIGIN) {
      response.setHeader('access-control-allow-origin', FRONTEND_ORIGIN);
      response.setHeader('vary', 'Origin');
      response.setHeader('access-control-allow-methods', 'GET, POST, OPTIONS');
      response.setHeader('access-control-allow-headers', 'Authorization, Content-Type');
    }
    if (request.method === 'OPTIONS') {
      if (origin && FRONTEND_ORIGIN && origin !== FRONTEND_ORIGIN) {
        send(response, 403, { error: 'This website is not allowed to use the room API.' });
        return;
      }
      response.writeHead(204);
      response.end();
      return;
    }
    const url = new URL(request.url || '/', 'http://localhost');
    if (request.method === 'GET' && url.pathname === '/api/health') {
      send(response, 200, { ok: true });
      return;
    }
    if (request.method === 'POST' && url.pathname === '/api/rooms') {
      const body = await readBody(request);
      const id = randomUUID();
      const token = randomBytes(32).toString('hex');
      const code = await newCode();
      await withRoomLock(code, async () => {
        if (await getRoom(code)) throw new Error('Could not allocate a room code. Please try again.');
        const game = createRoom(code, id, cleanName(body.name));
        const room = { game, tokens: new Map([[id, token]]), lastSeen: new Map([[id, Date.now()]]) };
        await saveRoom(code, room);
        send(response, 201, { code, playerId: id, token, state: publicState(game, id, new Set([id])) });
      });
      return;
    }
    const match = url.pathname.match(/^\/api\/rooms\/([A-Z0-9]{6})(?:\/(actions))?$/);
    if (!match) {
      send(response, 404, { error: 'Not found.' });
      return;
    }
    const code = match[1];
    if (request.method === 'POST' && !match[2]) {
      const body = await readBody(request);
      const id = randomUUID();
      const token = randomBytes(32).toString('hex');
      await withRoomLock(code, async () => {
        const room = await getRoom(code);
        if (!room) throw new Error('Room not found. Check the code and try again.');
        addPlayer(room.game, id, cleanName(body.name));
        room.tokens.set(id, token);
        room.lastSeen.set(id, Date.now());
        await saveRoom(code, room);
        send(response, 201, { code, playerId: id, token, state: publicState(room.game, id, new Set(room.lastSeen.keys())) });
      });
      return;
    }
    if (request.method === 'GET' && !match[2]) {
      await withRoomLock(code, async () => {
        const room = await getRoom(code);
        const { playerId } = authorizedRoom(request, room);
        advanceAutoPyramid(room.game);
        const connected = new Set([...room.lastSeen].filter(([, at]) => Date.now() - at < 15_000).map(([id]) => id));
        await saveRoom(code, room);
        send(response, 200, { state: publicState(room.game, playerId, connected) });
      });
      return;
    }
    if (request.method === 'POST' && match[2]) {
      const body = await readBody(request);
      await withRoomLock(code, async () => {
        const room = await getRoom(code);
        const { playerId } = authorizedRoom(request, room);
        const game = room.game;
        advanceAutoPyramid(game);
        switch (body.type) {
          case 'ready': setReady(game, playerId, body.ready); break;
          case 'kick':
            removePlayer(game, playerId, body.targetPlayerId);
            room.tokens.delete(body.targetPlayerId);
            room.lastSeen.delete(body.targetPlayerId);
            break;
          case 'settings': updateSettings(game, playerId, body.settings); break;
          case 'start': startGame(game, playerId, Math.random, max => randomInt(max)); break;
          case 'guess': submitGuess(game, playerId, body.guess); break;
          case 'pyramid': respondToPyramid(game, playerId, body.action); break;
          case 'challenge': submitChallengeGuess(game, playerId, body.guess); break;
          case 'end': finishChallenge(game, playerId); break;
          case 'restart': restartRoom(game, playerId); break;
          default: throw new Error('Unknown game action.');
        }
        await saveRoom(code, room);
        send(response, 200, { state: publicState(game, playerId, new Set([...room.lastSeen].filter(([, at]) => Date.now() - at < 15_000).map(([id]) => id))) });
      });
      return;
    }
    if (request.method === 'GET' || request.method === 'POST') {
      const room = await getRoom(code);
      authorizedRoom(request, room);
    }
    send(response, 405, { error: 'Method not allowed.' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The request could not be completed.';
    const status = message.includes('session is not valid') || message.includes('not part of this room') ? 401 : 400;
    send(response, status, { error: message });
  }
});

async function start() {
  if (redis && !redis.isOpen) await redis.connect();
  server.listen(PORT, HOST, () => {
    console.log(`Bus Driver room API listening on ${HOST}:${PORT}${redis ? ' with Redis storage' : ' with in-memory storage'}`);
  });
}

start().catch(error => {
  console.error('Could not start the Bus Driver API:', error);
  process.exitCode = 1;
});
