import {drawCard, startRace, updateBet} from './ravitGameLogic';
import type {GameState, Suit} from './ravitTypes';

export type RacePlayback = {game: GameState; running: boolean};
export type RaceAction =
 | {type: 'start'}
 | {type: 'tick'}
 | {type: 'toggle'}
 | {type: 'pause'}
 | {type: 'bet'; playerId: string; suit: Suit; stake: number};

export function racePlaybackReducer(state: RacePlayback, action: RaceAction): RacePlayback {
 switch (action.type) {
  case 'bet': return {...state, game: updateBet(state.game, action.playerId, action.suit, action.stake)};
  case 'start': return state.game.status === 'betting' ? {game: startRace(state.game), running: true} : state;
  case 'pause': return state.running ? {...state, running: false} : state;
  case 'toggle': return state.game.status === 'racing' ? {...state, running: !state.running} : state;
  case 'tick': {
   if (!state.running || state.game.status !== 'racing') return state;
   const game = drawCard(state.game);
   // Track reveals remain on screen until the host explicitly resumes.
   return {game, running: game.status === 'racing' && game.revealedThisTurn.length === 0};
  }
 }
}
