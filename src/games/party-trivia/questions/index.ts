import generalKnowledgeQuestions from './general-knowledge.en.json';
import geographyQuestions from './geography.en.json';
import historyQuestions from './history.en.json';
import moviesTvQuestions from './movies-tv.en.json';
import musicQuestions from './music.en.json';
import scienceQuestions from './science.en.json';
import sportsQuestions from './sports.en.json';
import videoGamesQuestions from './video-games.en.json';
import weirdFactsQuestions from './weird-facts.en.json';
import type {TriviaQuestion} from '../partyTriviaTypes';

const englishQuestions: TriviaQuestion[] = [
  ...sportsQuestions,
  ...geographyQuestions,
  ...moviesTvQuestions,
  ...scienceQuestions,
  ...musicQuestions,
  ...generalKnowledgeQuestions,
  ...historyQuestions,
  ...weirdFactsQuestions,
  ...videoGamesQuestions,
];

export default englishQuestions;