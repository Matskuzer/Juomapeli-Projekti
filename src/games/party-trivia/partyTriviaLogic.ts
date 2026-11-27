import {TRIVIA_CATEGORIES} from './partyTriviaTypes';
import type {
  QuestionDifficulty,
  SessionQuestion,
  TriviaCategory,
  TriviaDifficulty,
  TriviaImageType,
  TriviaMode,
  TriviaQuestion,
  TriviaSession,
  ValidTriviaQuestion,
} from './partyTriviaTypes';

export const POINTS_PER_ANSWER = 100;

export interface TriviaSetup {
  mode: TriviaMode;
  participantNames: string[];
  categories: TriviaCategory[];
  difficulty: TriviaDifficulty;
  questionCount: number;
}

function isCategory(value: string): value is TriviaCategory {
  return TRIVIA_CATEGORIES.some(category => category === value);
}

function isQuestionDifficulty(value: string): value is QuestionDifficulty {
  return value === 'easy' || value === 'medium' || value === 'hard';
}

function isTriviaImageType(value: string): value is TriviaImageType {
  return ['flag', 'outline', 'landmark', 'natural_landmark', 'map', 'country-outline', 'animal', 'other'].includes(value);
}

function isLocalImagePath(value: string): boolean {
  return (value.startsWith('/') && !value.startsWith('//')) || value.startsWith('./');
}

function isValidQuestion(question: TriviaQuestion): question is ValidTriviaQuestion {
  if (
    typeof question.id !== 'string'
    || typeof question.category !== 'string'
    || typeof question.difficulty !== 'string'
    || typeof question.question !== 'string'
    || !Array.isArray(question.answers)
    || typeof question.explanation !== 'string'
    || (question.image !== undefined && typeof question.image !== 'string')
    || (question.imageType !== undefined && typeof question.imageType !== 'string')
  ) return false;
  return Boolean(
    question.id.trim()
    && isCategory(question.category)
    && isQuestionDifficulty(question.difficulty)
    && question.question.trim()
    && question.answers.length === 4
    && question.answers.every(answer => typeof answer === 'string' && answer.trim())
    && Number.isInteger(question.correctAnswerIndex)
    && question.correctAnswerIndex >= 0
    && question.correctAnswerIndex < 4
    && (question.image === undefined || (question.image.trim() && isLocalImagePath(question.image)))
    && (question.imageType === undefined || (question.image !== undefined && isTriviaImageType(question.imageType)))
    && question.explanation.trim(),
  );
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

// Setup difficulty is independent of each question's original difficulty label.
export function matchesTriviaDifficulty(question: TriviaQuestion, difficulty: TriviaDifficulty): boolean {
  return difficulty === 'normal' || question.difficulty === 'medium' || question.difficulty === difficulty;
}

export function getAvailableQuestionCount(
  bank: readonly TriviaQuestion[],
  categories: readonly TriviaCategory[],
  difficulty: TriviaDifficulty,
): number {
  if (!categories.length) return 0;
  const seen = new Set<string>();
  return bank.filter(isValidQuestion).filter(question => {
    if (seen.has(question.id) || !categories.includes(question.category)) return false;
    if (!matchesTriviaDifficulty(question, difficulty)) return false;
    seen.add(question.id);
    return true;
  }).length;
}

export function createTriviaSession(
  bank: readonly TriviaQuestion[],
  setup: TriviaSetup,
  random: () => number = Math.random,
): TriviaSession | null {
  const selectedCategories = new Set(setup.categories);
  const seen = new Set<string>();
  const matchingQuestions = bank.filter(isValidQuestion).filter(question => {
    if (seen.has(question.id) || !selectedCategories.has(question.category)) return false;
    if (!matchesTriviaDifficulty(question, setup.difficulty)) return false;
    seen.add(question.id);
    return true;
  });
  if (!matchingQuestions.length || setup.questionCount < 1) return null;

  const count = Math.min(matchingQuestions.length, Math.floor(setup.questionCount));
  let selectedQuestions: ValidTriviaQuestion[];
  if (setup.difficulty !== 'normal') {
    const primary = shuffle(matchingQuestions.filter(question => question.difficulty === setup.difficulty), random);
    const medium = shuffle(matchingQuestions.filter(question => question.difficulty === 'medium'), random);
    // Fill shortages from the other allowed pool without repeats.
    const ratio = setup.difficulty === 'easy' ? 0.7 : 0.6;
    const primaryCount = Math.min(primary.length, Math.max(Math.round(count * ratio), count - medium.length));
    selectedQuestions = shuffle([...primary.slice(0, primaryCount), ...medium.slice(0, count - primaryCount)], random);
  } else {
    selectedQuestions = shuffle(matchingQuestions, random).slice(0, count);
  }
  const questions: SessionQuestion[] = selectedQuestions
    .map(question => {
      const answerOrder = shuffle([0, 1, 2, 3], random);
      const answers: SessionQuestion['answers'] = [
        question.answers[answerOrder[0]],
        question.answers[answerOrder[1]],
        question.answers[answerOrder[2]],
        question.answers[answerOrder[3]],
      ];
      return {
        ...question,
        answers,
        correctAnswerIndex: answerOrder.indexOf(question.correctAnswerIndex),
      };
    });

  const participants = setup.participantNames
    .map(name => name.trim())
    .filter(Boolean)
    .map((name, index) => ({id: `${setup.mode}-${index}`, name, score: 0}));
  if (!participants.length) return null;

  return {
    mode: setup.mode,
    participants,
    questions,
    questionIndex: 0,
    phase: 'question',
    selectedAnswer: null,
    isCorrect: null,
    timedOut: false,
  };
}

export function answerTriviaQuestion(session: TriviaSession, answerIndex: number | null): TriviaSession {
  if (session.phase !== 'question') return session;
  const currentQuestion = session.questions[session.questionIndex];
  const isCorrect = answerIndex === currentQuestion.correctAnswerIndex;
  const participantIndex = session.questionIndex % session.participants.length;
  const participants = session.participants.map((participant, index) => (
    index === participantIndex && isCorrect
      ? {...participant, score: participant.score + POINTS_PER_ANSWER}
      : participant
  ));

  return {
    ...session,
    participants,
    phase: 'reveal',
    selectedAnswer: answerIndex,
    isCorrect,
    timedOut: answerIndex === null,
  };
}

export function skipTriviaQuestion(session: TriviaSession): TriviaSession {
  if (session.phase !== 'question') return session;
  const questions = session.questions.filter((_, index) => index !== session.questionIndex);
  if (!questions.length) {
    return {
      ...session,
      questions,
      questionIndex: 0,
      phase: 'complete',
      selectedAnswer: null,
      isCorrect: null,
      timedOut: false,
    };
  }
  return {
    ...session,
    questions,
    questionIndex: Math.min(session.questionIndex, questions.length - 1),
    selectedAnswer: null,
    isCorrect: null,
    timedOut: false,
  };
}

export function advanceTriviaSession(session: TriviaSession): TriviaSession {
  if (session.phase !== 'reveal') return session;
  const nextIndex = session.questionIndex + 1;
  if (nextIndex >= session.questions.length) return {...session, phase: 'complete'};
  return {
    ...session,
    questionIndex: nextIndex,
    phase: 'question',
    selectedAnswer: null,
    isCorrect: null,
    timedOut: false,
  };
}
