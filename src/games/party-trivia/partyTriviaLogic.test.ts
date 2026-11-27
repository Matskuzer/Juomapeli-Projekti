import {describe, expect, it, vi} from 'vitest';
import {answerTriviaQuestion, createTriviaSession, getAvailableQuestionCount, skipTriviaQuestion} from './partyTriviaLogic';
import {preloadQuestionImages} from './questionImages';
import questionBank from './questions';
import type {TriviaQuestion} from './partyTriviaTypes';

const bank: TriviaQuestion[] = [
  {
    id: 'history-1',
    category: 'history',
    difficulty: 'easy',
    question: 'Question one?',
    answers: ['A', 'B', 'C', 'D'],
    correctAnswerIndex: 1,
    explanation: 'A short explanation.',
  },
  {
    id: 'science-1',
    category: 'science',
    difficulty: 'hard',
    question: 'Question two?',
    answers: ['A', 'B', 'C', 'D'],
    correctAnswerIndex: 2,
    explanation: 'Another explanation.',
  },
];

describe('Party Trivia question selection', () => {
  it('loads all Party Trivia banks and filters their questions', () => {
    expect(questionBank).toHaveLength(3050);
    expect(getAvailableQuestionCount(questionBank, ['sports'], 'normal')).toBe(400);
    expect(getAvailableQuestionCount(questionBank, ['geography'], 'normal')).toBe(400);
    expect(getAvailableQuestionCount(questionBank, ['movies-tv'], 'normal')).toBe(400);
    expect(getAvailableQuestionCount(questionBank, ['science'], 'normal')).toBe(150);
    expect(getAvailableQuestionCount(questionBank, ['music-facts'], 'normal')).toBe(300);
    expect(getAvailableQuestionCount(questionBank, ['general-knowledge'], 'normal')).toBe(400);
    expect(getAvailableQuestionCount(questionBank, ['history'], 'normal')).toBe(300);
    expect(getAvailableQuestionCount(questionBank, ['weird-facts'], 'normal')).toBe(200);

    const categoryCounts = questionBank.reduce<Record<string, number>>((counts, question) => {
      counts[question.category] = (counts[question.category] ?? 0) + 1;
      return counts;
    }, {});
    expect(categoryCounts).toEqual({sports: 400, geography: 400, 'movies-tv': 400, science: 150, 'music-facts': 300, 'general-knowledge': 400, history: 300, 'weird-facts': 200, 'video-games': 500});

    const difficultyCounts = questionBank.reduce<Record<string, Record<string, number>>>((counts, question) => {
      counts[question.category] ??= {};
      counts[question.category][question.difficulty] = (counts[question.category][question.difficulty] ?? 0) + 1;
      return counts;
    }, {});
    expect(difficultyCounts).toEqual({
      sports: {easy: 200, medium: 140, hard: 60},
      geography: {easy: 175, medium: 148, hard: 77},
      'movies-tv': {easy: 200, medium: 142, hard: 58},
      science: {easy: 60, medium: 60, hard: 30},
      'music-facts': {easy: 150, medium: 105, hard: 45},
      'general-knowledge': {easy: 200, medium: 140, hard: 60},
      history: {easy: 150, medium: 105, hard: 45},
      'weird-facts': {easy: 100, medium: 70, hard: 30},
      'video-games': {easy: 250, medium: 175, hard: 75},
    });
    expect([0, 1, 2, 3].map(index => (
      questionBank.filter(question => question.category === 'movies-tv' && question.correctAnswerIndex === index).length
    ))).toEqual([100, 100, 100, 100]);
    expect([0, 1, 2, 3].map(index => (
      questionBank.filter(question => question.category === 'science' && question.correctAnswerIndex === index).length
    ))).toEqual([38, 38, 37, 37]);
    expect([0, 1, 2, 3].map(index => (
      questionBank.filter(question => question.category === 'music-facts' && question.correctAnswerIndex === index).length
    ))).toEqual([75, 75, 75, 75]);
    expect([0, 1, 2, 3].map(index => (
      questionBank.filter(question => question.category === 'general-knowledge' && question.correctAnswerIndex === index).length
    ))).toEqual([100, 100, 100, 100]);
    expect([0, 1, 2, 3].map(index => (
      questionBank.filter(question => question.category === 'history' && question.correctAnswerIndex === index).length
    ))).toEqual([75, 75, 75, 75]);
    expect([0, 1, 2, 3].map(index => (
      questionBank.filter(question => question.category === 'weird-facts' && question.correctAnswerIndex === index).length
    ))).toEqual([50, 50, 50, 50]);
    expect(new Set(questionBank.map(question => question.id)).size).toBe(3050);
    expect(new Set(questionBank.filter(question => !question.image).map(question => question.question)).size).toBe(2956);
    for (const question of questionBank) {
      expect(new Set(question.answers).size).toBe(4);
      expect(Number.isInteger(question.correctAnswerIndex)).toBe(true);
      expect(question.correctAnswerIndex).toBeGreaterThanOrEqual(0);
      expect(question.correctAnswerIndex).toBeLessThan(4);
    }

    const flagAnswers: Record<string, string> = {
      geo_0025: 'Brazil',
      geo_0037: 'Ireland',
      geo_0043: 'United Kingdom',
      geo_0060: 'Wales',
      geo_0083: 'Sweden',
      geo_0104: 'Ukraine',
      geo_0121: 'Finland',
      geo_0167: 'Canada',
      geo_0196: 'Japan',
      geo_0209: 'Sri Lanka',
      geo_0246: 'Albania',
      geo_0261: 'Vietnam',
      geo_0268: 'Lebanon',
      geo_0273: 'Bangladesh',
      geo_0280: 'Nepal',
      geo_0286: 'Bhutan',
      geo_0300: 'Switzerland',
      geo_0334: 'Israel',
    };
    const flagImages: Record<string, string> = {
      geo_0025: './flags/br.svg',
      geo_0037: './flags/ie.svg',
      geo_0043: './flags/gb.svg',
      geo_0060: './flags/gb-wls.svg',
      geo_0083: './flags/se.svg',
      geo_0104: './flags/ua.svg',
      geo_0121: './flags/fi.svg',
      geo_0167: './flags/ca.svg',
      geo_0196: './flags/jp.svg',
      geo_0209: './flags/lk.svg',
      geo_0246: './flags/al.svg',
      geo_0261: './flags/vn.svg',
      geo_0268: './flags/lb.svg',
      geo_0273: './flags/bd.svg',
      geo_0280: './flags/np.svg',
      geo_0286: './flags/bt.svg',
      geo_0300: './flags/ch.svg',
      geo_0334: './flags/il.svg',
    };
    const expectedNewFlags = [
      {id: 'geo_0008', country: 'United States', code: 'us', difficulty: 'easy', correctAnswerIndex: 2},
      {id: 'geo_0017', country: 'France', code: 'fr', difficulty: 'easy', correctAnswerIndex: 1},
      {id: 'geo_0018', country: 'Germany', code: 'de', difficulty: 'easy', correctAnswerIndex: 2},
      {id: 'geo_0028', country: 'Italy', code: 'it', difficulty: 'easy', correctAnswerIndex: 2},
      {id: 'geo_0031', country: 'Spain', code: 'es', difficulty: 'easy', correctAnswerIndex: 0},
      {id: 'geo_0038', country: 'China', code: 'cn', difficulty: 'easy', correctAnswerIndex: 1},
      {id: 'geo_0040', country: 'Australia', code: 'au', difficulty: 'easy', correctAnswerIndex: 2},
      {id: 'geo_0042', country: 'India', code: 'in', difficulty: 'easy', correctAnswerIndex: 2},
      {id: 'geo_0047', country: 'Greece', code: 'gr', difficulty: 'medium', correctAnswerIndex: 0},
      {id: 'geo_0055', country: 'Turkey', code: 'tr', difficulty: 'medium', correctAnswerIndex: 1},
      {id: 'geo_0073', country: 'Iceland', code: 'is', difficulty: 'medium', correctAnswerIndex: 2},
      {id: 'geo_0075', country: 'South Korea', code: 'kr', difficulty: 'medium', correctAnswerIndex: 2},
      {id: 'geo_0077', country: 'Mexico', code: 'mx', difficulty: 'medium', correctAnswerIndex: 0},
      {id: 'geo_0089', country: 'Argentina', code: 'ar', difficulty: 'medium', correctAnswerIndex: 1},
      {id: 'geo_0093', country: 'Portugal', code: 'pt', difficulty: 'medium', correctAnswerIndex: 2},
      {id: 'geo_0098', country: 'Austria', code: 'at', difficulty: 'medium', correctAnswerIndex: 3},
      {id: 'geo_0099', country: 'Czechia', code: 'cz', difficulty: 'medium', correctAnswerIndex: 0},
      {id: 'geo_0100', country: 'Croatia', code: 'hr', difficulty: 'medium', correctAnswerIndex: 1},
      {id: 'geo_0106', country: 'Hungary', code: 'hu', difficulty: 'medium', correctAnswerIndex: 2},
      {id: 'geo_0109', country: 'Romania', code: 'ro', difficulty: 'medium', correctAnswerIndex: 3},
      {id: 'geo_0113', country: 'Estonia', code: 'ee', difficulty: 'medium', correctAnswerIndex: 0},
      {id: 'geo_0115', country: 'Latvia', code: 'lv', difficulty: 'medium', correctAnswerIndex: 1},
      {id: 'geo_0122', country: 'Lithuania', code: 'lt', difficulty: 'medium', correctAnswerIndex: 2},
      {id: 'geo_0232', country: 'South Africa', code: 'za', difficulty: 'medium', correctAnswerIndex: 3},
      {id: 'geo_0235', country: 'Egypt', code: 'eg', difficulty: 'medium', correctAnswerIndex: 0},
      {id: 'geo_0239', country: 'Morocco', code: 'ma', difficulty: 'medium', correctAnswerIndex: 1},
      {id: 'geo_0260', country: 'Kenya', code: 'ke', difficulty: 'medium', correctAnswerIndex: 2},
      {id: 'geo_0272', country: 'Thailand', code: 'th', difficulty: 'medium', correctAnswerIndex: 3},
      {id: 'geo_0285', country: 'Philippines', code: 'ph', difficulty: 'medium', correctAnswerIndex: 0},
      {id: 'geo_0287', country: 'Malaysia', code: 'my', difficulty: 'medium', correctAnswerIndex: 1},
      {id: 'geo_0126', country: 'Kazakhstan', code: 'kz', difficulty: 'hard', correctAnswerIndex: 0},
      {id: 'geo_0127', country: 'Uzbekistan', code: 'uz', difficulty: 'hard', correctAnswerIndex: 3},
      {id: 'geo_0143', country: 'Kyrgyzstan', code: 'kg', difficulty: 'hard', correctAnswerIndex: 1},
      {id: 'geo_0157', country: 'Tajikistan', code: 'tj', difficulty: 'hard', correctAnswerIndex: 3},
      {id: 'geo_0159', country: 'Turkmenistan', code: 'tm', difficulty: 'hard', correctAnswerIndex: 0},
      {id: 'geo_0161', country: 'Mongolia', code: 'mn', difficulty: 'hard', correctAnswerIndex: 2},
      {id: 'geo_0162', country: 'Mozambique', code: 'mz', difficulty: 'hard', correctAnswerIndex: 3},
      {id: 'geo_0289', country: 'Seychelles', code: 'sc', difficulty: 'hard', correctAnswerIndex: 1},
      {id: 'geo_0294', country: 'Brunei', code: 'bn', difficulty: 'hard', correctAnswerIndex: 0},
      {id: 'geo_0295', country: 'Belize', code: 'bz', difficulty: 'hard', correctAnswerIndex: 3},
      {id: 'geo_0298', country: 'Vanuatu', code: 'vu', difficulty: 'hard', correctAnswerIndex: 2},
      {id: 'geo_0301', country: 'Kiribati', code: 'ki', difficulty: 'hard', correctAnswerIndex: 3},
      {id: 'geo_0302', country: 'Comoros', code: 'km', difficulty: 'hard', correctAnswerIndex: 1},
      {id: 'geo_0311', country: 'Djibouti', code: 'dj', difficulty: 'hard', correctAnswerIndex: 0},
      {id: 'geo_0335', country: 'Eritrea', code: 'er', difficulty: 'hard', correctAnswerIndex: 3},
      {id: 'geo_0355', country: 'Eswatini', code: 'sz', difficulty: 'hard', correctAnswerIndex: 2},
      {id: 'geo_0365', country: 'Lesotho', code: 'ls', difficulty: 'hard', correctAnswerIndex: 0},
      {id: 'geo_0367', country: 'Solomon Islands', code: 'sb', difficulty: 'hard', correctAnswerIndex: 3},
      {id: 'geo_0375', country: 'Federated States of Micronesia', code: 'fm', difficulty: 'hard', correctAnswerIndex: 1},
      {id: 'geo_0391', country: 'Marshall Islands', code: 'mh', difficulty: 'hard', correctAnswerIndex: 3},
    ];
    const flagQuestions = questionBank.filter(question => question.imageType === 'flag');
    expect(flagQuestions).toHaveLength(68);
    expect(new Set(flagQuestions.map(question => question.question))).toEqual(new Set(['Which country does this flag belong to?']));
    expect(new Set(flagQuestions.map(question => question.id)).size).toBe(68);
    expect(new Set(flagQuestions.map(question => question.answers[question.correctAnswerIndex])).size).toBe(68);
    expect(['easy', 'medium', 'hard'].map(difficulty => flagQuestions.filter(question => question.difficulty === difficulty).length)).toEqual([17, 30, 21]);
    const originalFlagQuestions = flagQuestions.filter(question => question.id in flagAnswers);
    expect(Object.keys(flagAnswers).sort()).toEqual(originalFlagQuestions.map(question => question.id).sort());
    for (const question of originalFlagQuestions) {
      expect(question.question).toBe('Which country does this flag belong to?');
      expect(question.answers[question.correctAnswerIndex]).toBe(flagAnswers[question.id]);
      expect(question.image).toBe(flagImages[question.id]);
    }
    const revisedFlagQuestions: Record<string, {difficulty?: string; answers?: string[]; correctAnswerIndex?: number}> = {
      geo_0060: {difficulty: 'medium'},
      geo_0268: {answers: ['Cyprus', 'Jordan', 'Lebanon', 'Syria'], correctAnswerIndex: 2},
      geo_0109: {answers: ['Moldova', 'Serbia', 'Bulgaria', 'Romania'], correctAnswerIndex: 3},
      geo_0285: {answers: ['Philippines', 'Indonesia', 'Malaysia', 'Thailand'], correctAnswerIndex: 0},
      geo_0286: {difficulty: 'hard', answers: ['Bhutan', 'Nepal', 'Sri Lanka', 'Thailand'], correctAnswerIndex: 0},
      geo_0294: {answers: ['Brunei', 'Bhutan', 'Malaysia', 'Cambodia'], correctAnswerIndex: 0},
      geo_0300: {difficulty: 'easy'},
    };
    for (const [id, expected] of Object.entries(revisedFlagQuestions)) {
      expect(flagQuestions.find(question => question.id === id)).toMatchObject(expected);
    }
    for (const question of flagQuestions) {
      const wordCount = question.explanation.trim().split(/\s+/).length;
      expect(wordCount).toBeGreaterThanOrEqual(11);
      expect(wordCount).toBeLessThanOrEqual(30);
    }
    expect(expectedNewFlags).toHaveLength(50);
    expect(new Set(expectedNewFlags.map(flag => flag.country)).size).toBe(50);
    expect(new Set(expectedNewFlags.map(flag => flag.id)).size).toBe(50);
    expect([0, 1, 2, 3].map(index => expectedNewFlags.filter(flag => flag.correctAnswerIndex === index).length)).toEqual([12, 12, 14, 12]);
    expect(['easy', 'medium', 'hard'].map(difficulty => expectedNewFlags.filter(flag => flag.difficulty === difficulty).length)).toEqual([8, 22, 20]);
    for (const expected of expectedNewFlags) {
      const question = questionBank.find(item => item.id === expected.id);
      expect(question).toBeDefined();
      if (!question) throw new Error(`Missing flag question ${expected.id}`);
      expect(question).toMatchObject({
        category: 'geography',
        difficulty: expected.difficulty,
        question: 'Which country does this flag belong to?',
        image: `./flags/${expected.code}.svg`,
        imageType: 'flag',
        correctAnswerIndex: expected.correctAnswerIndex,
      });
      expect(question.answers[question.correctAnswerIndex]).toBe(expected.country);
      expect(question.explanation.length).toBeGreaterThan(30);
    }

    const outlineQuestions = questionBank.filter(question => question.imageType === 'outline');
    const expectedOutlines: Record<string, {
      answer: string;
      difficulty: string;
      image: string;
      question: string;
      answers: string[];
      correctAnswerIndex: number;
      explanation: string;
    }> = {
      geo_0006: {
        answer: 'Italy',
        difficulty: 'easy',
        image: './outlines/italy.svg',
        question: 'Which country is shown in this outline?',
        answers: ['Italy', 'Spain', 'Greece', 'Croatia'],
        correctAnswerIndex: 0,
        explanation: 'The Italian peninsula extends into the Mediterranean, with Sicily near its toe.',
      },
      geo_0108: {
        answer: 'Chile',
        difficulty: 'easy',
        image: './outlines/chile.svg',
        question: 'Which country is shown in this outline?',
        answers: ['Uruguay', 'Paraguay', 'Brazil', 'Chile'],
        correctAnswerIndex: 3,
        explanation: 'Chile extends thousands of kilometres from the Atacama to Patagonia.',
      },
      geo_0129: {
        answer: 'Greenland',
        difficulty: 'easy',
        image: './outlines/greenland.svg',
        question: 'Which island is shown in this outline?',
        answers: ['Greenland', 'New Guinea', 'Madagascar', 'Borneo'],
        correctAnswerIndex: 0,
        explanation: 'Most of Greenland is covered by a vast ice sheet.',
      },
      geo_0135: {
        answer: 'Cuba',
        difficulty: 'medium',
        image: './outlines/cuba.svg',
        question: 'Which island is shown in this outline?',
        answers: ['Jamaica', 'Hispaniola', 'Puerto Rico', 'Cuba'],
        correctAnswerIndex: 3,
        explanation: 'Cuba stretches along the northern edge of the Caribbean Sea.',
      },
      geo_0110: {
        answer: 'Iceland',
        difficulty: 'medium',
        image: './outlines/iceland.svg',
        question: 'Which island is shown in this outline?',
        answers: ['Iceland', 'Bali', 'Cyprus', 'Sicily'],
        correctAnswerIndex: 0,
        explanation: 'Iceland reaches the Arctic Circle on the small island of Grímsey.',
      },
      geo_0091: {
        answer: 'Great Britain',
        difficulty: 'easy',
        image: './outlines/great-britain.svg',
        question: 'Which island is shown in this outline?',
        answers: ['Ibiza', 'Cyprus', 'Crete', 'Great Britain'],
        correctAnswerIndex: 3,
        explanation: 'Great Britain covers over 200,000 square kilometres.',
      },
      geo_0329: {
        answer: 'Madagascar',
        difficulty: 'medium',
        image: './outlines/madagascar.svg',
        question: 'Which island is shown in this outline?',
        answers: ['Mauritius', 'Sri Lanka', 'Sumatra', 'Madagascar'],
        correctAnswerIndex: 3,
        explanation: 'Madagascar separated from other landmasses millions of years ago, leading to unique wildlife.',
      },
      geo_0369: {
        answer: 'Borneo',
        difficulty: 'hard',
        image: './outlines/borneo.svg',
        question: 'Which island is shown in this outline?',
        answers: ['Borneo', 'Java', 'Sumatra', 'Sulawesi'],
        correctAnswerIndex: 0,
        explanation: 'Borneo is the third-largest island in the world.',
      },
    };
    expect(outlineQuestions).toHaveLength(8);
    expect(new Set(outlineQuestions.map(question => question.question))).toEqual(new Set([
      'Which country is shown in this outline?',
      'Which island is shown in this outline?',
    ]));
    expect(new Set(outlineQuestions.map(question => question.id)).size).toBe(8);
    expect(Object.keys(expectedOutlines).sort()).toEqual(outlineQuestions.map(question => question.id).sort());
    for (const question of outlineQuestions) {
      const expected = expectedOutlines[question.id];
      expect(question.answers[question.correctAnswerIndex]).toBe(expected.answer);
      expect(question.difficulty).toBe(expected.difficulty);
      expect(question.image).toBe(expected.image);
      expect(question.question).toBe(expected.question);
      expect(question.answers).toEqual(expected.answers);
      expect(question.correctAnswerIndex).toBe(expected.correctAnswerIndex);
      expect(question.explanation).toBe(expected.explanation);
    }
    const outlineSession = createTriviaSession(outlineQuestions, {
      mode: 'players',
      participantNames: ['Alex', 'Sam'],
      categories: ['geography'],
      difficulty: 'normal',
      questionCount: 8,
    }, () => 0);
    expect(outlineSession?.questions).toHaveLength(8);
    expect(outlineSession?.questions.every(question => question.imageType === 'outline')).toBe(true);

    const expectedPhotos: Record<string, {
      answer: string;
      difficulty: string;
      explanation: string;
      image: string;
      imageType: string;
      question: string;
      correctAnswerIndex: number;
    }> = {
      geo_0036: {
        answer: 'Mount Fuji',
        difficulty: 'hard',
        explanation: "Mount Fuji is Japan's highest mountain and an iconic volcano known for its symmetrical shape.",
        image: './landmarks/mount-fuji.webp',
        imageType: 'natural_landmark',
        question: 'Which mountain is shown in this photo?',
        correctAnswerIndex: 1,
      },
      geo_0136: {
        answer: 'Canada',
        difficulty: 'easy',
        explanation: 'The falls lie on the Niagara River at the international border.',
        image: './landmarks/niagara-falls.webp',
        imageType: 'natural_landmark',
        question: 'Which country shares this waterfall with the United States?',
        correctAnswerIndex: 3,
      },
      geo_0160: {
        answer: 'London',
        difficulty: 'easy',
        explanation: 'The Elizabeth Tower, which houses the famous Big Ben bell, stands beside the Palace of Westminster in London.',
        image: './landmarks/big-ben.webp',
        imageType: 'landmark',
        question: 'In which city is this landmark located?',
        correctAnswerIndex: 3,
      },
      geo_0168: {
        answer: 'United Kingdom',
        difficulty: 'easy',
        explanation: "The White Cliffs of Dover are on England's southeast coast, facing the English Channel.",
        image: './landmarks/white-cliffs-of-dover.webp',
        imageType: 'natural_landmark',
        question: 'In which country are these cliffs located?',
        correctAnswerIndex: 2,
      },
      geo_0191: {
        answer: 'Tower Bridge',
        difficulty: 'medium',
        explanation: 'Tower Bridge crosses the River Thames in London and is famous for its two Gothic-style towers and opening central sections.',
        image: './landmarks/tower-bridge.webp',
        imageType: 'landmark',
        question: 'What is the name of this bridge?',
        correctAnswerIndex: 0,
      },
      geo_0213: {
        answer: 'Kilimanjaro',
        difficulty: 'medium',
        explanation: 'Kilimanjaro reaches 5,895 metres in Tanzania.',
        image: './landmarks/kilimanjaro.webp',
        imageType: 'natural_landmark',
        question: 'Which mountain is shown in this photo?',
        correctAnswerIndex: 0,
      },
      geo_0309: {
        answer: 'Arizona',
        difficulty: 'medium',
        explanation: 'The Colorado River carved the canyon through layers of rock.',
        image: './landmarks/grand-canyon.webp',
        imageType: 'natural_landmark',
        question: 'In which US state is this canyon mainly located?',
        correctAnswerIndex: 3,
      },
      geo_0052: {
        answer: 'Paris',
        difficulty: 'easy',
        explanation: "The Eiffel Tower was completed in 1889 for the World's Fair in Paris.",
        image: './landmarks/eiffel-tower.webp',
        imageType: 'landmark',
        question: 'In which city is this landmark located?',
        correctAnswerIndex: 1,
      },
      geo_0053: {
        answer: 'New York City',
        difficulty: 'easy',
        explanation: 'The Statue of Liberty stands on Liberty Island in New York Harbor.',
        image: './landmarks/statue-of-liberty.webp',
        imageType: 'landmark',
        question: 'Which city is home to this landmark?',
        correctAnswerIndex: 0,
      },
      geo_0297: {
        answer: 'Matterhorn',
        difficulty: 'medium',
        explanation: 'The Matterhorn is a distinctive pyramidal mountain on the border between Switzerland and Italy.',
        image: './landmarks/matterhorn.webp',
        imageType: 'natural_landmark',
        question: 'Which mountain is shown in this photo?',
        correctAnswerIndex: 2,
      },
      geo_0319: {
        answer: 'Berlin',
        difficulty: 'medium',
        explanation: 'The Brandenburg Gate is a historic monument in Berlin and a symbol of German reunification.',
        image: './landmarks/brandenburg-gate.webp',
        imageType: 'landmark',
        question: 'In which city is this landmark located?',
        correctAnswerIndex: 3,
      },
      geo_0320: {
        answer: 'Washington, D.C.',
        difficulty: 'medium',
        explanation: 'The Washington Monument is an obelisk built in honor of George Washington on the National Mall.',
        image: './landmarks/washington-monument.webp',
        imageType: 'landmark',
        question: 'In which city is this monument located?',
        correctAnswerIndex: 3,
      },
      geo_0330: {
        answer: 'Victoria Falls',
        difficulty: 'medium',
        explanation: 'Victoria Falls is located on the Zambezi River between Zambia and Zimbabwe.',
        image: './landmarks/victoria-falls.webp',
        imageType: 'natural_landmark',
        question: 'Which waterfall is shown in this photo?',
        correctAnswerIndex: 1,
      },
      geo_0366: {
        answer: 'Finland',
        difficulty: 'hard',
        explanation: 'Helsinki Cathedral is a neoclassical cathedral overlooking Senate Square in Helsinki, the capital of Finland.',
        image: './landmarks/helsinki-cathedral.webp',
        imageType: 'landmark',
        question: 'In which country is this cathedral located?',
        correctAnswerIndex: 2,
      },
      geo_0399: {
        answer: 'Ireland',
        difficulty: 'hard',
        explanation: "The Cliffs of Moher rise above the Atlantic Ocean on Ireland's western coast in County Clare.",
        image: './landmarks/cliffs-of-moher.webp',
        imageType: 'natural_landmark',
        question: 'In which country are these cliffs located?',
        correctAnswerIndex: 2,
      },
    };
    const photoQuestions = questionBank.filter(question => question.imageType === 'landmark' || question.imageType === 'natural_landmark');
    expect(photoQuestions).toHaveLength(15);
    expect(photoQuestions.filter(question => question.imageType === 'landmark')).toHaveLength(7);
    expect(photoQuestions.filter(question => question.imageType === 'natural_landmark')).toHaveLength(8);
    expect(new Set(photoQuestions.map(question => question.image)).size).toBe(15);
    const geographyQuestions = questionBank.filter(question => question.category === 'geography');
    expect(geographyQuestions.filter(question => !question.image)).toHaveLength(309);
    expect(geographyQuestions.filter(question => question.image)).toHaveLength(91);
    expect(Object.keys(expectedPhotos).sort()).toEqual(photoQuestions.map(question => question.id).sort());
    for (const question of photoQuestions) {
      const expected = expectedPhotos[question.id];
      expect(question.image).toBe(expected.image);
      expect(question.imageType).toBe(expected.imageType);
      expect(question.question).toBe(expected.question);
      expect(question.difficulty).toBe(expected.difficulty);
      expect(question.answers[question.correctAnswerIndex]).toBe(expected.answer);
      expect(question.correctAnswerIndex).toBe(expected.correctAnswerIndex);
      expect(question.explanation).toBe(expected.explanation);
      expect(question.image).not.toContain('everest');
    }

    const photoSession = createTriviaSession(photoQuestions, {
      mode: 'players',
      participantNames: ['Alex', 'Sam'],
      categories: ['geography'],
      difficulty: 'normal',
      questionCount: 15,
    }, () => 0);
    expect(photoSession?.questions).toHaveLength(15);

    const geographyAnswerPositions = [0, 1, 2, 3].map(index => (
      questionBank.filter(question => question.category === 'geography' && question.correctAnswerIndex === index).length
    ));
    expect(geographyAnswerPositions).toEqual([100, 100, 100, 100]);
    expect([0, 1, 2, 3].map(index => flagQuestions.filter(question => question.correctAnswerIndex === index).length)).toEqual([18, 14, 21, 15]);
    expect(['easy', 'medium', 'hard'].map(difficulty => geographyQuestions.filter(question => question.difficulty === difficulty).length)).toEqual([175, 148, 77]);

    expect(questionBank.find(question => question.id === 'geo_0057')).toMatchObject({
      difficulty: 'easy',
      question: 'Which sea lies between Great Britain and Denmark?',
      answers: ['Baltic Sea', 'North Sea', 'Norwegian Sea', 'Irish Sea'],
      correctAnswerIndex: 1,
      explanation: 'The North Sea lies between Great Britain and Denmark, with Norway along its northeastern coast.',
    });

    const requestedAnswers: Record<string, string> = {
      sports_0219: 'Roger Bannister',
      sports_0218: 'Emil Z\u00e1topek',
      sports_0205: 'Andr\u00e9s Iniesta',
      sports_0206: 'Mario G\u00f6tze',
      sports_0223: 'Goran Ivani\u0161evi\u0107',
      sports_0226: 'Jack Nicklaus',
      sports_0235: 'Charlotte Hornets',
      sports_0237: 'Miami Dolphins',
      sports_0244: 'Giuseppe Farina',
      sports_0248: 'Maurice Garin',
      sports_0379: 'Joe Louis',
      sports_0381: 'Bob Beamon',
    };
    for (const [id, answer] of Object.entries(requestedAnswers)) {
      const question = questionBank.find(item => item.id === id);
      expect(question?.answers[question.correctAnswerIndex]).toBe(answer);
    }

    const session = createTriviaSession(questionBank, {
      mode: 'players',
      participantNames: ['Alex', 'Sam'],
      categories: ['sports'],
      difficulty: 'hard',
      questionCount: 8,
    }, () => 0);

    expect(session?.questions).toHaveLength(8);
    expect(session?.questions.every(question => question.category === 'sports' && question.difficulty !== 'easy')).toBe(true);
  });

  it('handles an empty bank and filters by selected categories and difficulty', () => {
    expect(getAvailableQuestionCount([], ['history'], 'normal')).toBe(0);
    expect(getAvailableQuestionCount(bank, ['history'], 'normal')).toBe(1);
    expect(getAvailableQuestionCount(bank, ['history'], 'hard')).toBe(0);
  });

  it('does not repeat questions and keeps the correct answer after shuffling options', () => {
    const session = createTriviaSession(bank, {
      mode: 'players',
      participantNames: ['Alex', 'Sam'],
      categories: ['history', 'science'],
      difficulty: 'normal',
      questionCount: 10,
    }, () => 0);

    expect(session?.questions).toHaveLength(2);
    expect(new Set(session?.questions.map(question => question.id)).size).toBe(2);
    for (const question of session?.questions ?? []) {
      const original = bank.find(item => item.id === question.id);
      expect(original).toBeDefined();
      if (original) expect(question.answers[question.correctAnswerIndex]).toBe(original.answers[original.correctAnswerIndex]);
    }
  });

  it('preloads images, skips unavailable image questions and keeps text-only questions', async () => {
    const questions = [
      {id: 'text', question: 'Text question?'},
      {id: 'loaded', question: 'Image question?', image: './flags/ok.svg'},
      {id: 'missing', question: 'Image question?', image: './flags/missing.svg'},
    ];
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const loaded = await preloadQuestionImages(questions, async src => {
      if (src.endsWith('missing.svg')) throw new Error('not found');
    });

    expect(loaded.map(question => question.id)).toEqual(['text', 'loaded']);
    expect(warning).toHaveBeenCalledOnce();
    warning.mockRestore();
  });

  it('skips an image question without scoring and keeps the next question playable', () => {
    const session = createTriviaSession(questionBank, {
      mode: 'players',
      participantNames: ['Alex', 'Sam'],
      categories: ['geography'],
      difficulty: 'normal',
      questionCount: 400,
    }, () => 0);
    if (!session) throw new Error('Expected a trivia session.');
    const first = session.questions[0];
    const skipped = skipTriviaQuestion(session);

    expect(skipped.questions).toHaveLength(session.questions.length - 1);
    expect(skipped.questions.some(question => question.id === first.id)).toBe(false);
    expect(skipped.questionIndex).toBe(0);
    expect(skipped.phase).toBe('question');
    expect(skipped.participants.map(participant => participant.score)).toEqual([0, 0]);
  });

  it('awards points to the current player only for a correct answer', () => {
    const session = createTriviaSession(bank, {
      mode: 'players',
      participantNames: ['Alex', 'Sam'],
      categories: ['history'],
      difficulty: 'normal',
      questionCount: 1,
    }, () => 0);
    if (!session) throw new Error('Expected a trivia session.');

    const question = session.questions[0];
    const correct = answerTriviaQuestion(session, question.correctAnswerIndex);
    expect(correct.participants.map(participant => participant.score)).toEqual([100, 0]);
    const incorrect = answerTriviaQuestion(session, (question.correctAnswerIndex + 1) % 4);
    expect(incorrect.participants.map(participant => participant.score)).toEqual([0, 0]);
  });
});
