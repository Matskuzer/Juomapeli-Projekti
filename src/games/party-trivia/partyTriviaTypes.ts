export const TRIVIA_CATEGORIES = [
  'general-knowledge',
  'history',
  'geography',
  'sports',
  'movies-tv',
  'music-facts',
  'science',
  'weird-facts',
] as const;

export type TriviaCategory = typeof TRIVIA_CATEGORIES[number];
export type TriviaDifficulty = 'easy' | 'medium' | 'hard' | 'mixed';
export type QuestionDifficulty = Exclude<TriviaDifficulty, 'mixed'>;
export type TriviaMode = 'players' | 'teams';
export type TriviaImageType = 'flag' | 'outline' | 'landmark' | 'natural_landmark' | 'map' | 'country-outline' | 'animal' | 'other';

export interface TriviaQuestion {
  id: string;
  category: string;
  difficulty: string;
  question: string;
  answers: string[];
  correctAnswerIndex: number;
  explanation: string;
  image?: string;
  imageType?: string;
}

export interface ValidTriviaQuestion extends Omit<TriviaQuestion, 'category' | 'difficulty' | 'imageType'> {
  category: TriviaCategory;
  difficulty: QuestionDifficulty;
  imageType?: TriviaImageType;
}

export interface SessionQuestion extends Omit<ValidTriviaQuestion, 'answers'> {
  answers: [string, string, string, string];
}

export interface TriviaParticipant {
  id: string;
  name: string;
  score: number;
}

export interface TriviaSession {
  mode: TriviaMode;
  participants: TriviaParticipant[];
  questions: SessionQuestion[];
  questionIndex: number;
  phase: 'question' | 'reveal' | 'complete';
  selectedAnswer: number | null;
  isCorrect: boolean | null;
  timedOut: boolean;
}
