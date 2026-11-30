import {createDeck,shuffle} from '../cheers/cheersCards';
import {RANKS} from '../cheers/cheersTypes';
import type {Card,Player,Rank} from '../cheers/cheersTypes';

export type Hint='higher'|'lower';
export type Phase='chooseDealer'|'firstGuess'|'secondGuess'|'result'|'over';
export type GuessStreak='right'|'wrong'|null;
export const END_GAME_PENALTY_SIPS=10;
export interface HigherLowerState{
 players:Player[];
 deck:Card[];
 revealedCards:Card[];
 dealerIndex:number|null;
 guesserIndex:number|null;
 round:number;
 currentCard:Card|null;
 phase:Phase;
 firstGuess:Rank|null;
 hint:Hint|null;
 guessWasCorrect:boolean|null;
 guessStreak:GuessStreak;
 guessStreakCount:number;
 dealerChanged:boolean;
 playerSips:number;
 dealerSips:number;
}

export const rankValue=(rank:Rank)=>RANKS.indexOf(rank)+1;
export const isRankComplete=(cards:Card[],rank:Rank)=>cards.filter(card=>card.rank===rank).length===4;
const draw=(deck:Card[])=>({card:deck[0]??null,remaining:deck.slice(1)});

export function createHigherLowerGame(players:Player[],rnd:()=>number=Math.random):HigherLowerState{
 return {players,deck:shuffle(createDeck(),rnd),revealedCards:[],dealerIndex:null,guesserIndex:null,round:0,currentCard:null,phase:'chooseDealer',firstGuess:null,hint:null,guessWasCorrect:null,guessStreak:null,guessStreakCount:0,dealerChanged:false,playerSips:0,dealerSips:0};
}

export function chooseDealer(s:HigherLowerState,dealerIndex:number):HigherLowerState{
 if(s.phase!=='chooseDealer'||!Number.isInteger(dealerIndex)||dealerIndex<0||dealerIndex>=s.players.length)return s;
 const {card,remaining}=draw(s.deck);
 if(!card)return {...s,phase:'over'};
 return {...s,deck:remaining,dealerIndex,guesserIndex:(dealerIndex+1)%s.players.length,currentCard:card,phase:'firstGuess'};
}

export function guessRank(s:HigherLowerState,guess:Rank):HigherLowerState{
 if(!RANKS.includes(guess)||isRankComplete(s.revealedCards,guess))return s;
 if(!s.currentCard)return s;
 if(s.phase==='firstGuess'&&s.currentCard){
  if(guess===s.currentCard.rank)return {...s,phase:'result',revealedCards:[...s.revealedCards,s.currentCard],firstGuess:guess,guessWasCorrect:true,dealerSips:rankValue(s.currentCard.rank)};
  return {...s,phase:'secondGuess',firstGuess:guess,hint:rankValue(s.currentCard.rank)>rankValue(guess)?'higher':'lower'};
 }
 if(s.phase==='secondGuess'&&s.currentCard){
  return guess===s.currentCard.rank
   ?{...s,phase:'result',revealedCards:[...s.revealedCards,s.currentCard],guessWasCorrect:true,dealerSips:s.firstGuess?Math.abs(rankValue(s.currentCard.rank)-rankValue(s.firstGuess)):0}
   :{...s,phase:'result',revealedCards:[...s.revealedCards,s.currentCard],guessWasCorrect:false,playerSips:Math.abs(rankValue(s.currentCard.rank)-rankValue(guess))};
 }
 return s;
}

export function nextHigherLowerRound(s:HigherLowerState):HigherLowerState{
 if(s.phase!=='result'||s.dealerIndex===null)return s;
 const round=s.round+1;
 const guessStreak:Exclude<GuessStreak,null>=s.guessWasCorrect?'right':'wrong';
 const guessStreakCount=s.guessStreak===guessStreak?s.guessStreakCount+1:1;
 const dealerChanged=guessStreakCount===3&&s.players.length>1&&s.deck.length>0;
 const dealerIndex=dealerChanged?(s.dealerIndex+1)%s.players.length:s.dealerIndex;
 let guesserIndex=s.guesserIndex;
 if(guesserIndex!==null&&s.players.length>1){
  do guesserIndex=(guesserIndex+1)%s.players.length; while(guesserIndex===dealerIndex);
 }
 const nextGuessStreak=dealerChanged?null:guessStreak;
 const nextGuessStreakCount=dealerChanged?0:guessStreakCount;
 if(!s.deck.length)return {...s,round,guessStreak:nextGuessStreak,guessStreakCount:nextGuessStreakCount,dealerChanged:false,phase:'over'};
 const {card,remaining}=draw(s.deck);
 if(!card)return {...s,round,phase:'over'};
 return {...s,deck:remaining,dealerIndex,guesserIndex,round,currentCard:card,phase:'firstGuess',firstGuess:null,hint:null,guessWasCorrect:null,guessStreak:nextGuessStreak,guessStreakCount:nextGuessStreakCount,dealerChanged,playerSips:0,dealerSips:0};
}

export function dismissDealerChange(s:HigherLowerState):HigherLowerState{
 return s.dealerChanged?{...s,dealerChanged:false}:s;
}
