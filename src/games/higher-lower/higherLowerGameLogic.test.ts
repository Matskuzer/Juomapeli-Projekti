import {describe,it,expect} from 'vitest';
import {createDeck} from '../cheers/cheersCards';
import {RANKS} from '../cheers/cheersTypes';
import {chooseDealer,createHigherLowerGame,dismissDealerChange,END_GAME_PENALTY_SIPS,guessRank,isRankComplete,nextHigherLowerRound,rankValue} from './higherLowerGameLogic';
import type {Player} from '../cheers/cheersTypes';

const players:Player[]=['a','b','c'].map(id=>({id,name:id,gender:'unspecified'}));
const orderedDeck=()=>createDeck();
const startedGame=()=>chooseDealer({...createHigherLowerGame(players,()=>0),deck:orderedDeck()},0);
const finishRound=(game:ReturnType<typeof startedGame>,result:'right'|'rightSecond'|'wrong')=>{
 const rank=game.currentCard!.rank;
 if(result==='right')return guessRank(game,rank);
 const firstWrong=RANKS.find(candidate=>candidate!==rank)!;
 const first=guessRank(game,firstWrong);
 if(result==='rightSecond')return guessRank(first,rank);
 const secondWrong=RANKS.find(candidate=>candidate!==rank&&candidate!==firstWrong)!;
 return guessRank(first,secondWrong);
};

describe('Higher or Lower logic',()=>{
 it('starts with a hidden first card and no revealed cards',()=>{
  const game=startedGame();
  expect(game.deck).toHaveLength(51);
  expect(game.revealedCards).toHaveLength(0);
  expect(game.currentCard).not.toBeNull();
  expect(game.phase).toBe('firstGuess');
 });
 it('uses Ace as the lowest rank',()=>{
  expect(rankValue('A')).toBe(1);
  expect(rankValue('2')).toBe(2);
  expect(rankValue('K')).toBe(13);
 });
 it('makes the dealer drink the card value for a correct first guess',()=>{
  const game=startedGame();
  const next=guessRank(game,game.currentCard!.rank);
  expect(next).toMatchObject({phase:'result',dealerSips:rankValue(game.currentCard!.rank),playerSips:0,revealedCards:[...game.revealedCards,game.currentCard]});
 });
 it('charges only the rank gap between the second guess and the actual card',()=>{
  const game=startedGame();
  const cards=createDeck();
  const scenario={...game,revealedCards:[cards.find(card=>card.rank==='2')!],currentCard:cards.find(card=>card.rank==='10')!};
  const first=guessRank(scenario,'K');
  expect(first).toMatchObject({phase:'secondGuess',hint:'lower',playerSips:0});
  expect(guessRank(first,'5')).toMatchObject({phase:'result',playerSips:5,revealedCards:[...scenario.revealedCards,scenario.currentCard]});
 });
 it('makes the dealer drink the difference from the first wrong guess when the second guess is correct',()=>{
  const game=startedGame();
  const cards=createDeck();
  const ten=cards.find(card=>card.rank==='10')!;
  const scenario={...game,currentCard:ten};
  const first=guessRank(scenario,'5');
  expect(guessRank(first,'10')).toMatchObject({phase:'result',dealerSips:5,playerSips:0});
  const highFirst=guessRank({...scenario,phase:'firstGuess',firstGuess:null},'K');
  expect(guessRank(highFirst,'10')).toMatchObject({phase:'result',dealerSips:3,playerSips:0});
 });
 it('marks a rank unavailable only after all four matching cards are revealed',()=>{
  const tens=createDeck().filter(card=>card.rank==='10');
  expect(isRankComplete(tens.slice(0,3),'10')).toBe(false);
  expect(isRankComplete(tens,'10')).toBe(true);
  const game={...startedGame(),revealedCards:tens,currentCard:createDeck().find(card=>card.rank==='2')!};
  expect(guessRank(game,'10')).toBe(game);
 });
 it('keeps the dealer for two correct cards and rotates on the third',()=>{
  let game=startedGame();
  for(let i=1;i<=2;i++){
   game=nextHigherLowerRound(finishRound(game,'right'));
   expect(game).toMatchObject({dealerIndex:0,guessStreak:'right',guessStreakCount:i});
  }
  game=nextHigherLowerRound(finishRound(game,'right'));
  expect(game).toMatchObject({dealerIndex:1,guessStreak:null,guessStreakCount:0,dealerChanged:true});
  expect(dismissDealerChange(game)).toMatchObject({dealerIndex:1,dealerChanged:false});
 });
 it('advances the guesser after every card while skipping the dealer',()=>{
  let game=startedGame();
  expect(game.guesserIndex).toBe(1);
  game=nextHigherLowerRound(finishRound(game,'right'));
  expect(game.guesserIndex).toBe(2);
  game=nextHigherLowerRound(finishRound(game,'right'));
  expect(game.guesserIndex).toBe(1);
  game=nextHigherLowerRound(finishRound(game,'right'));
  expect(game.dealerIndex).toBe(1);
  expect(game.guesserIndex).toBe(2);
 });
 it('resets a wrong streak when a card is guessed correctly',()=>{
  let game=startedGame();
  game=nextHigherLowerRound(finishRound(game,'wrong'));
  game=nextHigherLowerRound(finishRound(game,'wrong'));
  expect(game).toMatchObject({dealerIndex:0,guessStreak:'wrong',guessStreakCount:2});
  game=nextHigherLowerRound(finishRound(game,'rightSecond'));
  expect(game).toMatchObject({dealerIndex:0,guessStreak:'right',guessStreakCount:1});
 });
 it('rotates the dealer after three consecutive wrong cards',()=>{
  let game=startedGame();
  for(let i=1;i<=3;i++){
   game=nextHigherLowerRound(finishRound(game,'wrong'));
   if(i<3)expect(game).toMatchObject({dealerIndex:0,guessStreak:'wrong',guessStreakCount:i});
  }
  expect(game).toMatchObject({dealerIndex:1,guessStreak:null,guessStreakCount:0});
 });
 it('keeps the last dealer when the final card completes a streak of three',()=>{
  const game={...startedGame(),deck:[],guessStreak:'right' as const,guessStreakCount:2};
  const finished=nextHigherLowerRound(finishRound(game,'right'));
  expect(finished).toMatchObject({phase:'over',dealerIndex:0,dealerChanged:false});
 });
 it('sets the final dealer punishment to 10 sips',()=>{
  expect(END_GAME_PENALTY_SIPS).toBe(10);
 });
 it('rotates the dealer every three consecutive correct cards while revealing all 52 unique cards',()=>{
  let game=chooseDealer({...createHigherLowerGame(players,()=>0),deck:orderedDeck()},0);
  const seen=new Set<string>();
  for(let i=0;i<52;i++){
   const current=guessRank(game,game.currentCard!.rank);
   expect(current.phase).toBe('result');
   current.revealedCards.forEach(card=>seen.add(card.id));
   if(i<51){
    game=nextHigherLowerRound(current);
    expect(game.dealerIndex).toBe(Math.floor((i+1)/3)%players.length);
   }else{
    game=nextHigherLowerRound(current);
   }
  }
  expect(seen.size).toBe(52);
  expect(game).toMatchObject({phase:'over',round:52});
  expect(game.revealedCards).toHaveLength(52);
 });
});
