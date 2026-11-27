import {describe, expect, it} from 'vitest';
import {createGame} from './ravitGameLogic';
import {racePlaybackReducer} from './raceAutomation';
import type {RacePlayback} from './raceAutomation';

const players=[{id:'a',name:'Anna'},{id:'b',name:'Ben'}];
const initial=():RacePlayback=>({game:createGame(players,()=>0.4),running:false});
describe('Ace Race automation',()=>{
 it('starts automatic play and draws one card per tick',()=>{
  const start=racePlaybackReducer(initial(),{type:'start'});
  expect(start.running).toBe(true);
  expect(start.game.status).toBe('racing');
  const next=racePlaybackReducer(start,{type:'tick'});
  expect(next.game.deck).toHaveLength(start.game.deck.length-1);
  expect(next.game.lastCard).toEqual(start.game.deck[0]);
 });
 it('pauses immediately when a track card opens and resumes explicitly',()=>{
  const start=racePlaybackReducer(initial(),{type:'start'});
  const spade=start.game.deck.find(card=>card.suit==='♠')!;
  const ready:RacePlayback={...start,game:{...start.game,positions:{'♠':0,'♥':1,'♦':1,'♣':1},deck:[spade,...start.game.deck.filter(card=>card.id!==spade.id)]}};
  const revealed=racePlaybackReducer(ready,{type:'tick'});
  expect(revealed.game.revealedThisTurn.length).toBeGreaterThan(0);
  expect(revealed.running).toBe(false);
  expect(racePlaybackReducer(revealed,{type:'tick'})).toBe(revealed);
  const resumed=racePlaybackReducer(revealed,{type:'toggle'});
  expect(resumed.running).toBe(true);
  expect(resumed.game).toBe(revealed.game);
  expect(racePlaybackReducer(resumed,{type:'tick'}).game.deck).toHaveLength(revealed.game.deck.length-1);
 });
 it('supports manual pause without drawing while paused',()=>{
  const start=racePlaybackReducer(initial(),{type:'start'});
  const paused=racePlaybackReducer(start,{type:'pause'});
  expect(paused.running).toBe(false);
  expect(racePlaybackReducer(paused,{type:'tick'})).toBe(paused);
  expect(racePlaybackReducer(paused,{type:'toggle'}).running).toBe(true);
 });
 it('stops when a horse wins',()=>{
  const start=racePlaybackReducer(initial(),{type:'start'});
  const card=start.game.deck[0];
  const ready={...start,game:{...start.game,positions:{...start.game.positions,[card.suit]:7}}};
  const finish=racePlaybackReducer(ready,{type:'tick'});
  expect(finish.game.status).toBe('over');
  expect(finish.game.winner).toBe(card.suit);
  expect(finish.running).toBe(false);
  expect(racePlaybackReducer(finish,{type:'tick'})).toBe(finish);
  expect(racePlaybackReducer(finish,{type:'toggle'})).toBe(finish);
 });
 it('preserves bets and refuses auto draws during betting',()=>{
  const betting=initial();
  expect(racePlaybackReducer(betting,{type:'tick'})).toBe(betting);
  const updated=racePlaybackReducer(betting,{type:'bet',playerId:'a',suit:'♥',stake:6});
  const started=racePlaybackReducer(updated,{type:'start'});
  expect(started.game.bets.a).toEqual({suit:'♥',stake:6});
 });
});
