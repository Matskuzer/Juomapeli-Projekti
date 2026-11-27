import {describe,expect,it} from 'vitest';
import videoGames from './questions/video-games.en.json';
import bank from './questions';
import {createTriviaSession,getAvailableQuestionCount} from './partyTriviaLogic';
import type {TriviaDifficulty} from './partyTriviaTypes';

describe('Video Games category',()=>{
 it('includes all 500 unique questions and valid answer indices',()=>{
  expect(videoGames).toHaveLength(500);
  expect(new Set(videoGames.map(q=>q.id)).size).toBe(500);
  expect(new Set(videoGames.map(q=>q.question)).size).toBe(500);
  expect(videoGames.every(q=>q.category==='video-games')).toBe(true);
  expect(getAvailableQuestionCount(bank,['video-games'],'normal')).toBe(500);
  expect(getAvailableQuestionCount(bank,['video-games'],'easy')).toBe(425);
  expect(getAvailableQuestionCount(bank,['video-games'],'hard')).toBe(250);
  for(const q of videoGames){
   expect(q.answers).toHaveLength(4);
   expect(q.answers[q.correctAnswerIndex]).toBeTruthy();
   expect(q.explanation.trim()).not.toBe('');
   expect(bank.find(item=>item.id===q.id)).toEqual(q);
  }
 });
 it.each<TriviaDifficulty>(['easy','normal','hard'])('supports %s games with category filtering and intact answers',difficulty=>{
  const session=createTriviaSession(bank,{mode:'teams',participantNames:['A','B'],categories:['video-games'],difficulty,questionCount:20},()=>0.37)!;
  expect(session.questions).toHaveLength(20);
  expect(session.questions.every(q=>q.category==='video-games')).toBe(true);
  expect(new Set(session.questions.map(q=>q.id)).size).toBe(20);
  if(difficulty==='easy'){
   expect(session.questions.filter(q=>q.difficulty==='easy')).toHaveLength(14);
   expect(session.questions.filter(q=>q.difficulty==='medium')).toHaveLength(6);
  }
  if(difficulty==='hard'){
   expect(session.questions.filter(q=>q.difficulty==='hard')).toHaveLength(12);
   expect(session.questions.filter(q=>q.difficulty==='medium')).toHaveLength(8);
  }
  for(const q of session.questions){
   const original=videoGames.find(item=>item.id===q.id)!;
   expect(q.answers[q.correctAnswerIndex]).toBe(original.answers[original.correctAnswerIndex]);
  }
 });
});
