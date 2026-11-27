import {describe, expect, it} from 'vitest';
import {createTriviaSession, getAvailableQuestionCount} from './partyTriviaLogic';
import type {TriviaQuestion} from './partyTriviaTypes';

function pool(hard: number, medium: number, easy = 10): TriviaQuestion[] {
  return ([['hard', hard], ['medium', medium], ['easy', easy]] as const).flatMap(([difficulty, count]) =>
    Array.from({length: count}, (_, index) => ({id: `${difficulty}-${index}`, category: 'science', difficulty, question: `${difficulty} ${index}?`, answers: ['A', 'B', 'C', 'D'], correctAnswerIndex: 1, explanation: 'Explanation.'})),
  );
}
function session(bank: TriviaQuestion[], questionCount: number, difficulty: 'easy' | 'normal' | 'hard' = 'hard') {
  return createTriviaSession(bank, {mode: 'teams', participantNames: ['A', 'B'], categories: ['science'], difficulty, questionCount}, () => 0.37);
}

describe('Normal and Hard difficulty selection', () => {
  it('keeps all question levels available in Normal', () => {
    const bank = pool(6, 4, 5);
    expect(getAvailableQuestionCount(bank, ['science'], 'normal')).toBe(15);
    expect(session(bank, 100, 'normal')?.questions).toHaveLength(15);
  });
  it.each([5, 10, 15, 20, 100])('targets 60 percent hard and 40 percent medium for %i questions', count => {
    const result = session(pool(100, 100), count)!;
    expect(result.questions.filter(q => q.difficulty === 'hard')).toHaveLength(Math.round(count * 0.6));
    expect(result.questions.filter(q => q.difficulty === 'medium')).toHaveLength(count - Math.round(count * 0.6));
    expect(new Set(result.questions.map(q => q.id)).size).toBe(count);
    expect(result.questions.every(q => q.answers[q.correctAnswerIndex] === 'B')).toBe(true);
    expect(result.questions.slice(0, 6).some(q => q.difficulty === 'medium')).toBe(true);
  });
  it.each([[2, 20, 2, 8], [20, 2, 8, 2], [0, 20, 0, 10], [20, 0, 10, 0], [2, 3, 2, 3]])('fills shortages without easy questions or repeats (%i hard, %i medium)', (hard, medium, expectedHard, expectedMedium) => {
    const bank = pool(hard, medium);
    const result = session([...bank, ...bank], 10)!;
    expect(result.questions.filter(q => q.difficulty === 'hard')).toHaveLength(expectedHard);
    expect(result.questions.filter(q => q.difficulty === 'medium')).toHaveLength(expectedMedium);
    expect(new Set(result.questions.map(q => q.id)).size).toBe(result.questions.length);
    expect(getAvailableQuestionCount(bank, ['science'], 'hard')).toBe(hard + medium);
    expect(getAvailableQuestionCount(bank, ['history'], 'hard')).toBe(0);
  });
  it('does not use easy questions when no Hard pool is available', () => {
    expect(session(pool(0, 0), 10)).toBeNull();
  });
});


describe('Easy difficulty selection', () => {
  it.each([5, 10, 15, 20, 100])('targets 70 percent easy and 30 percent medium for %i questions', count => {
    const result = session(pool(100, 100, 100), count, 'easy')!;
    expect(result.questions.filter(q => q.difficulty === 'easy')).toHaveLength(Math.round(count * 0.7));
    expect(result.questions.filter(q => q.difficulty === 'medium')).toHaveLength(count - Math.round(count * 0.7));
    expect(result.questions.some(q => q.difficulty === 'hard')).toBe(false);
    expect(new Set(result.questions.map(q => q.id)).size).toBe(count);
    expect(result.questions.every(q => q.answers[q.correctAnswerIndex] === 'B')).toBe(true);
  });
  it.each([[2,20,2,8], [20,2,8,2], [0,20,0,10], [20,0,10,0], [2,3,2,3]])('fills shortages without hard questions (%i easy, %i medium)', (easy,medium,expectedEasy,expectedMedium) => {
    const bank = pool(20, medium, easy);
    const result = session([...bank, ...bank], 10, 'easy')!;
    expect(result.questions.filter(q => q.difficulty === 'easy')).toHaveLength(expectedEasy);
    expect(result.questions.filter(q => q.difficulty === 'medium')).toHaveLength(expectedMedium);
    expect(new Set(result.questions.map(q => q.id)).size).toBe(result.questions.length);
    expect(getAvailableQuestionCount(bank, ['science'], 'easy')).toBe(easy+medium);
    expect(getAvailableQuestionCount(bank, ['history'], 'easy')).toBe(0);
  });
  it('does not fall back to hard questions', () => {
    expect(session(pool(20, 0, 0), 10, 'easy')).toBeNull();
  });
});
