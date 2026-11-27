import {BeerMug} from '../../components/BeerMug';
﻿import type {CSSProperties} from 'react';
import PlayingCardDecorations from '../../components/PlayingCardDecorations';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {ArrowLeft, Check, ChevronRight, Maximize2, Minimize2, Plus, Trophy, Gamepad2, Ghost, Clapperboard, FlaskConical, Gauge, GraduationCap, Landmark, List, Map, Music, Play, Timer, UserRound, Users, X, Volleyball} from 'lucide-react';
import {Btn} from '../../components/ui';
import englishQuestions from './questions';
import {
  advanceTriviaSession,
  answerTriviaQuestion,
  createTriviaSession,
  getAvailableQuestionCount,
  matchesTriviaDifficulty,
  POINTS_PER_ANSWER,
  skipTriviaQuestion,
} from './partyTriviaLogic';
import {preloadQuestionImages} from './questionImages';
import {TRIVIA_CATEGORIES} from './partyTriviaTypes';
import type {
  TriviaCategory,
  TriviaDifficulty,
  QuestionDifficulty,
  TriviaMode,
  TriviaSession,
} from './partyTriviaTypes';

type Copy = {
  title: string;
  subtitle: string;
  back: string;
  fullscreen: string;
  exitFullscreen: string;
  setup: string;
  chooseMode: string;
  players: string;
  teams: string;
  playersDescription: string;
  teamsDescription: string;
  playerName: string;
  teamName: string;
  addPlayer: string;
  addTeam: string;
  categories: string;
  selectAll: string;
  playerLabel: string;
  clearAll: string;
  gameSettings: string;
  gameMode: string;
  difficulty: string;
  questionCount: string;
  answerTimer: string;
  drinkingRules: string;
  drinkingOff: string;
  drinkingOn: string;
  drinkingDescription: string;
  takeSip: string;
  teamSip: string;
  seconds: string;
  playerUnit: string;
  teamUnit: string;
  questionsAvailable: string;
  questionsCompleted: string;
  noQuestions: string;
  noMatchingQuestions: string;
  selectCategory: string;
  fixNames: string;
  start: string;
  preparing: string;
  howToPlay: string;
  verbalAnswer: string;
  currentTurn: string;
  question: string;
  of: string;
  secondsLeft: string;
  noTimeLimit: string;
  points: string;
  correct: string;
  incorrect: string;
  timeout: string;
  nextQuestion: string;
  keyboard: string;
  leaderboard: string;
  winner: string;
  winners: string;
  tie: string;
  playAgain: string;
  editSettings: string;
  fullscreenError: string;
  leaveConfirm: string;
  imageLoadError: string;
  categoriesById: Record<TriviaCategory, string>;
  difficulties: Record<TriviaDifficulty | QuestionDifficulty, string>;
  modes: Record<TriviaMode, string>;
};

const copy: Copy = {
    title: 'PARTY TRIVIA',
    subtitle: 'One screen. One room. Who knows the most?',
    back: 'Back to games',
    fullscreen: 'Enter fullscreen',
    exitFullscreen: 'Exit fullscreen',
    setup: 'Game setup',
    chooseMode: 'Choose a game mode',
    players: 'Player turns',
    teams: 'Teams',
    playersDescription: 'Take turns answering for yourself.',
    teamsDescription: 'Teams take turns and share a score.',
    playerName: 'Player {number}',
    teamName: 'Team {number}',
    addPlayer: 'Add player',
    addTeam: 'Add team',
    categories: 'Categories',
    selectAll: 'Select all',
    playerLabel: 'Players',
    clearAll: 'Clear all',
    gameSettings: 'Game settings',
    gameMode: 'Game mode',
    difficulty: 'Difficulty',
    questionCount: 'Number of questions',
    answerTimer: 'Answer timer',
    drinkingRules: 'Drinking rules',
    drinkingOff: 'Off',
    drinkingOn: 'On',
    drinkingDescription: 'A wrong answer comes with a sip.',
    takeSip: 'Take a sip!',
    teamSip: 'Team sip!',
    seconds: 'seconds',
    playerUnit: 'players',
    teamUnit: 'teams',
    questionsAvailable: '{count} questions available',
    questionsCompleted: '{count} questions played',
    noQuestions: 'The question bank is empty. Add questions to the JSON bank to start playing.',
    noMatchingQuestions: 'No questions match these filters. Select more categories or another difficulty.',
    selectCategory: 'Select at least one category.',
    fixNames: 'Enter a unique name for every player or team.',
    start: 'Start game',
    preparing: 'Preparing questions…',
    howToPlay: 'Players answer out loud. The host clicks the answer they gave or presses 1–4.',
    verbalAnswer: 'Answer out loud',
    currentTurn: "{name}'s turn",
    question: 'Question',
    of: 'of',
    secondsLeft: 'seconds left',
    noTimeLimit: 'No time limit',
    points: 'points',
    correct: 'Correct!',
    incorrect: 'Not quite',
    timeout: "Time's up!",
    nextQuestion: 'Next question',
    keyboard: 'Keys 1–4: record answer · Enter: continue · F: fullscreen',
    leaderboard: 'Final leaderboard',
    winner: 'Winner',
    winners: 'Winners',
    tie: "It's a tie!",
    playAgain: 'Play again',
    editSettings: 'Change settings',
    fullscreenError: 'Fullscreen is unavailable in this browser.',
    leaveConfirm: 'Leave Party Trivia?',
    imageLoadError: 'A question image could not be loaded, so that question was skipped.',
    categoriesById: {
      'general-knowledge': 'General Knowledge',
      history: 'History',
      geography: 'Geography',
      sports: 'Sports',
      'movies-tv': 'Movies & TV',
      'music-facts': 'Music Facts',
      science: 'Science',
      'weird-facts': 'Weird Facts',
      'video-games': 'Video Games',
    },
    difficulties: {easy: 'Easy', medium: 'Medium', hard: 'Hard', normal: 'Normal (Recommended)'},
    modes: {players: 'Player turns', teams: 'Teams'},
};

const englishBank = englishQuestions;
const QUESTION_COUNTS = Array.from({length: 20}, (_, index) => (index + 1) * 5);
const CATEGORY_VISUALS = {
 'general-knowledge': {icon: GraduationCap, accent: '#bd8bdf'},
 history: {icon: Landmark, accent: '#cd8593'},
 geography: {icon: Map, accent: '#80afd2'},
 sports: {icon: Volleyball, accent: '#94b780'},
 'movies-tv': {icon: Clapperboard, accent: '#c88ca7'},
 'music-facts': {icon: Music, accent: '#c6a474'},
 science: {icon: FlaskConical, accent: '#7dbfce'},
 'weird-facts': {icon: Ghost, accent: '#b78ad7'},
 'video-games': {icon: Gamepad2, accent: '#86b8ad'},
};
const TIMER_LENGTHS = [10, 15, 20, 30, 45, 60];

function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
}

export default function PartyTriviaGame({onExit, active = true, view = 'play', onStartSession, onSetup}: {onExit: () => void; active?: boolean; view?: 'setup' | 'play'; onStartSession?: () => void; onSetup?: () => void}) {
  const [drinkingRules, setDrinkingRules] = useState(false);
  const [mode, setMode] = useState<TriviaMode>('players');
  const [playerNames, setPlayerNames] = useState(['Player 1', 'Player 2']);
  const [teamNames, setTeamNames] = useState(['Team 1', 'Team 2']);
  const [categories, setCategories] = useState<TriviaCategory[]>([...TRIVIA_CATEGORIES]);
  const [difficulty, setDifficulty] = useState<TriviaDifficulty>('normal');
  const [questionCount, setQuestionCount] = useState(10);
  const [timerSeconds, setTimerSeconds] = useState<number | null>(20);
  const [session, setSession] = useState<TriviaSession | null>(null);
  const [isPreparing, setIsPreparing] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(20);
  const [notice, setNotice] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const activeRef = useRef(active);
  activeRef.current = active;
  const clock = useRef({questionId: '', remaining: 0});
  const visible = active && (view === 'play' || !onStartSession);
  const t = copy;
  const questionBank = englishBank;
  const availableCount = getAvailableQuestionCount(questionBank, categories, difficulty);
  const currentQuestion = session && session.phase !== 'complete'
    ? session.questions[session.questionIndex]
    : null;
  const currentParticipant = session
    ? session.participants[session.questionIndex % session.participants.length]
    : null;
  const names = mode === 'players' ? playerNames : teamNames;
  const trimmedNames = names.map(name => name.trim());
  // Names that differ only by letter case are still duplicates.
  const namesAreValid = trimmedNames.every(Boolean)
    && new Set(trimmedNames.map(name => name.toLocaleLowerCase())).size === trimmedNames.length;
  const isLastQuestion = Boolean(session && session.questionIndex === session.questions.length - 1);
  const leaderboard = useMemo(
    // Keep ranking separate from participant order, which determines turn order.
    () => session ? [...session.participants].sort((a, b) => b.score - a.score) : [],
    [session],
  );
  const topScore = leaderboard[0]?.score ?? 0;
  const winners = leaderboard.filter(participant => participant.score === topScore);

  const handleAnswer = useCallback((answerIndex: number | null) => {
    setNotice('');
    setSession(current => current ? answerTriviaQuestion(current, answerIndex) : current);
  }, []);

  const handleNextQuestion = useCallback(() => {
    setSession(current => current ? advanceTriviaSession(current) : current);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setNotice('');
    } catch {
      setNotice(copy.fullscreenError);
    }
  }, []);

  useEffect(() => {
    const syncFullscreen = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFullscreen);
    return () => document.removeEventListener('fullscreenchange', syncFullscreen);
  }, []);

  useEffect(() => {
    if (!visible || !session || session.phase !== 'question' || timerSeconds === null) return;
    const questionIndex = session.questionIndex;
    // A deadline avoids accumulating drift from the interval's update cadence.
    if (clock.current.questionId !== currentQuestion?.id) clock.current = {questionId: currentQuestion?.id ?? '', remaining: timerSeconds};
    const deadline = Date.now() + clock.current.remaining * 1000;
    setSecondsLeft(clock.current.remaining);
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      clock.current.remaining = remaining;
      setSecondsLeft(remaining);
      if (remaining === 0) {
        window.clearInterval(interval);
        setSession(current => (
          // Ignore a stale timeout if the session has already advanced.
          current?.phase === 'question' && current.questionIndex === questionIndex
            ? answerTriviaQuestion(current, null)
            : current
        ));
      }
    }, 200);
    return () => window.clearInterval(interval);
  }, [session?.phase, currentQuestion?.id, timerSeconds, visible]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!visible || !session) return;
      const target = event.target;
      // Game shortcuts should not intercept text or control-key input in form fields.
      if (target instanceof HTMLElement && (target.isContentEditable || target.matches('input, textarea, select'))) return;
      if (event.key.toLowerCase() === 'f') {
        event.preventDefault();
        void toggleFullscreen();
        return;
      }
      if (session.phase === 'question' && /^[1-4]$/.test(event.key)) {
        event.preventDefault();
        handleAnswer(Number(event.key) - 1);
      } else if (session.phase === 'reveal' && event.key === 'Enter' && !(target instanceof HTMLButtonElement)) {
        handleNextQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session, handleAnswer, handleNextQuestion, toggleFullscreen, visible]);

  async function startGame() {
    if (isPreparing) return;
    if (!categories.length) {
      setNotice(t.selectCategory);
      return;
    }
    if (!namesAreValid) {
      setNotice(t.fixNames);
      return;
    }
    setIsPreparing(true);
    try {
      const matchingQuestions = questionBank.filter(question => (
        categories.some(category => category === question.category)
        && matchesTriviaDifficulty(question, difficulty)
      ));
      const readyQuestions = await preloadQuestionImages(matchingQuestions);
      if (!activeRef.current) return;
      const nextSession = createTriviaSession(readyQuestions, {
        mode,
        participantNames: trimmedNames,
        categories,
        difficulty,
        questionCount,
      });
      if (!nextSession) {
        setNotice(questionBank.length ? t.noMatchingQuestions : t.noQuestions);
        return;
      }
      setNotice('');
      clock.current = {questionId: '', remaining: 0};
      setSession(nextSession);
      onStartSession?.();
    } finally {
      setIsPreparing(false);
    }
  }

  function handleImageError(questionId: string) {
    console.warn('Trivia image failed to load during play; skipping its question.', questionId);
    setNotice(t.imageLoadError);
    setSession(current => (
      current?.phase === 'question' && current.questions[current.questionIndex].id === questionId
        ? skipTriviaQuestion(current)
        : current
    ));
  }

  function replay() {
    setSession(null);
    startGame();
  }

  function leave() {
    if (visible && session && session.phase !== 'complete' && !window.confirm(t.leaveConfirm)) return;
    onExit();
  }

  function updateName(setNames: (update: (current: string[]) => string[]) => void, index: number, value: string) {
    setNames(current => current.map((name, currentIndex) => currentIndex === index ? value : name));
  }

  function addName(setNames: (update: (current: string[]) => string[]) => void, currentLength: number, kind: 'player' | 'team') {
    if (currentLength >= (kind === 'player' ? 8 : 6)) return;
    setNames(current => [...current, format(kind === 'player' ? t.playerName : t.teamName, {number: current.length + 1})]);
  }

  function removeName(setNames: (update: (current: string[]) => string[]) => void, index: number) {
    setNames(current => current.filter((_, currentIndex) => currentIndex !== index));
  }

  function toggleCategory(category: TriviaCategory) {
    setCategories(current => current.includes(category)
      ? current.filter(item => item !== category)
      : [...current, category]);
  }

  const header = (
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-black/25 p-3 sm:p-4">
      <button onClick={leave} className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold text-zinc-300 transition hover:bg-white/10 hover:text-white">
        <ArrowLeft size={18}/>{t.back}
      </button>
      <div className="flex items-center gap-2">
        <button onClick={() => void toggleFullscreen()} aria-label={isFullscreen ? t.exitFullscreen : t.fullscreen} className="grid size-11 place-items-center rounded-xl border border-white/10 text-zinc-200 transition hover:bg-white/10">
          {isFullscreen ? <Minimize2 size={18}/> : <Maximize2 size={18}/>}
        </button>
      </div>
    </header>
  );

  if (visible && session?.phase === 'complete') {
    return (
      <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-5 p-4 sm:p-8">
        {header}
        <section className="pop flex flex-1 flex-col justify-center gap-6 rounded-3xl border border-violet-300/20 bg-gradient-to-br from-violet-950/50 to-zinc-950 p-5 text-center sm:p-10">
          <Trophy className="mx-auto text-amber-300" size={48}/>
          <div>
            <p className="text-sm font-bold uppercase tracking-[.25em] text-violet-300">{t.leaderboard}</p>
            <h1 className="mt-2 text-4xl font-black text-white sm:text-6xl">
              {winners.length === 1 ? `${t.winner}: ${winners[0].name}` : t.tie}
            </h1>
          </div>
          <ol className="mx-auto w-full max-w-2xl space-y-3">
            {leaderboard.map((participant, index) => (
              <li key={participant.id} className={`flex items-center justify-between gap-4 rounded-2xl border p-4 text-left ${index === 0 ? 'border-amber-300/30 bg-amber-400/10' : 'border-white/10 bg-black/20'}`}>
                <span className="flex items-center gap-4"><span className="grid size-10 place-items-center rounded-xl bg-white/10 text-lg font-black">{index + 1}</span><span className="text-xl font-bold sm:text-2xl">{participant.name}</span></span>
                <span className="text-xl font-black text-violet-200 sm:text-2xl">{participant.score} <span className="text-sm font-semibold text-zinc-400">{t.points}</span></span>
              </li>
            ))}
          </ol>
          <p className="text-sm text-zinc-400">{winners.length > 1 ? `${t.winners}: ${winners.map(winner => winner.name).join(', ')}` : format(t.questionsCompleted, {count: session.questions.length})}</p>
          <div className="mx-auto grid w-full max-w-lg gap-3 sm:grid-cols-2">
            <Btn onClick={replay} className="bg-gradient-to-r from-violet-600 to-fuchsia-600">{t.playAgain}</Btn>
            <Btn tone="ghost" onClick={() => {setSession(null); onSetup?.();}}>{t.editSettings}</Btn>
          </div>
        </section>
      </main>
    );
  }

  if (visible && session && currentQuestion && currentParticipant) {
    const revealed = session.phase === 'reveal';
    const progress = timerSeconds === null ? 0 : (secondsLeft / timerSeconds) * 100;
    return (
      <main className={`mx-auto flex min-h-screen max-w-7xl flex-col gap-4 p-3 sm:gap-5 sm:p-6 ${currentQuestion.image ? 'trivia-image-mode' : ''} ${currentQuestion.imageType === 'flag' ? 'trivia-flag-mode' : ''} ${currentQuestion.imageType === 'outline' ? 'trivia-outline-mode' : ''} ${currentQuestion.imageType === 'landmark' || currentQuestion.imageType === 'natural_landmark' ? 'trivia-landmark-mode' : ''}`}>
        {header}
        <div className="trivia-game-status flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-300/15 bg-violet-950/25 p-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-violet-300">{format(t.currentTurn, {name: currentParticipant.name})}</p>
            <p className="mt-1 text-lg font-bold text-white">{t.question} {session.questionIndex + 1} {t.of} {session.questions.length}</p>
          </div>
          <div className={`rounded-2xl border px-4 py-2 text-center ${timerSeconds !== null && secondsLeft <= 5 && !revealed ? 'border-rose-400/40 bg-rose-500/10 text-rose-200' : 'border-white/10 bg-black/20 text-white'}`} aria-live="polite">
            <span className={`font-black ${timerSeconds === null && !revealed ? 'text-sm' : 'text-3xl tabular-nums'}`}>{revealed ? '✓' : timerSeconds === null ? t.noTimeLimit : secondsLeft}</span>
            {!revealed && timerSeconds !== null && <span className="ml-2 text-xs text-zinc-400">{t.secondsLeft}</span>}
          </div>
          {timerSeconds !== null && (
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label={t.answerTimer} aria-valuemin={0} aria-valuemax={timerSeconds} aria-valuenow={revealed ? 0 : secondsLeft}>
              <div className={`h-full rounded-full transition-[width] duration-200 ${secondsLeft <= 5 ? 'bg-rose-400' : 'bg-gradient-to-r from-violet-500 to-fuchsia-400'}`} style={{width: `${revealed ? 0 : Math.max(0, progress)}%`}}/>
            </div>
          )}
        </div>
        <section aria-label={t.leaderboard} className="trivia-game-scores flex flex-wrap gap-2">
          {session.participants.map(participant => (
            <div key={participant.id} className={`flex min-w-32 flex-1 items-center justify-between gap-3 rounded-xl border px-3 py-2 ${participant.id === currentParticipant.id ? 'border-violet-300/35 bg-violet-500/10' : 'border-white/10 bg-white/[.025]'}`}>
              <span className="truncate text-sm font-bold text-zinc-200">{participant.name}</span>
              <span className="shrink-0 text-sm font-black text-violet-200">{participant.score}</span>
            </div>
          ))}
        </section>

        <section className="trivia-question-card flex flex-1 flex-col gap-4 rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900/90 to-[#100918] p-4 shadow-[0_16px_50px_rgba(0,0,0,.25)] sm:gap-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full border border-violet-300/20 bg-violet-400/10 px-3 py-1.5 text-xs font-bold text-violet-200">{t.categoriesById[currentQuestion.category]}</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-zinc-300">{t.difficulties[currentQuestion.difficulty]}</span>
          </div>
          <div className={`flex flex-1 flex-col justify-center text-center ${currentQuestion.image ? 'trivia-image-question gap-3 sm:gap-4' : 'gap-4'}`}>
            <p className="text-xs font-bold uppercase tracking-[.24em] text-zinc-500">{t.verbalAnswer}</p>
            <h1 className="mx-auto max-w-5xl text-3xl font-black leading-tight text-white sm:text-5xl lg:text-6xl">{currentQuestion.question}</h1>
            {currentQuestion.image && (
              <img
                src={currentQuestion.image}
                alt="Question image"
                onError={() => handleImageError(currentQuestion.id)}
                className={`trivia-question-image mx-auto max-h-32 max-w-full rounded-lg border border-white/15 bg-white/[.04] object-contain sm:max-h-40 ${currentQuestion.imageType === 'outline' ? 'trivia-outline-image' : ''}`}
              />
            )}
          </div>
          <div className={`grid gap-3 sm:grid-cols-2 sm:gap-4 ${currentQuestion.image ? 'trivia-image-options grid-cols-2' : 'grid-cols-1'}`}>
            {currentQuestion.answers.map((answer, index) => {
              const isCorrectOption = index === currentQuestion.correctAnswerIndex;
              const isSelectedWrong = revealed && session.selectedAnswer === index && !session.isCorrect;
              const answerStyle = !revealed
                ? 'border-white/10 bg-white/[.04] hover:border-violet-300/50 hover:bg-violet-500/15'
                : isCorrectOption
                  ? 'trivia-answer-correct border-emerald-300/50 bg-emerald-500/15 text-emerald-100'
                  : isSelectedWrong
                    ? 'trivia-answer-wrong border-rose-300/50 bg-rose-500/15 text-rose-100'
                    : 'border-white/5 bg-black/20 text-zinc-500';
              return (
                <button key={`${currentQuestion.id}-${index}`} disabled={revealed} onClick={() => handleAnswer(index)} aria-pressed={revealed && session.selectedAnswer === index} className={`trivia-answer-button flex min-h-20 items-center rounded-2xl border text-left font-bold leading-snug text-white transition sm:min-h-24 ${currentQuestion.image ? 'gap-2 p-3 text-sm sm:gap-3 sm:p-4 sm:text-lg' : 'gap-4 p-4 text-lg sm:p-5 sm:text-2xl'} ${answerStyle}`}>
                  <span className={`trivia-answer-number grid shrink-0 place-items-center rounded-xl border border-white/10 bg-black/20 font-black text-violet-200 ${currentQuestion.image ? 'size-8 text-sm sm:size-10 sm:text-base' : 'size-10 text-base sm:size-12'}`}>{index + 1}</span>
                  <span>{answer}</span>
                  {revealed && isCorrectOption && <Check className="ml-auto shrink-0 text-emerald-300" size={24}/>}
                </button>
              );
            })}
          </div>
          {revealed && (
            <div aria-live="polite" className={`pop rounded-2xl border p-4 sm:p-5 ${session.isCorrect ? 'border-emerald-300/20 bg-emerald-500/10' : 'border-rose-300/20 bg-rose-500/10'}`}>
              <p className={`text-xl font-black sm:text-2xl ${session.isCorrect ? 'text-emerald-200' : 'text-rose-200'}`}>
                {session.timedOut ? t.timeout : session.isCorrect ? t.correct : t.incorrect}
                {session.isCorrect && <span className="ml-2 text-base font-bold">+{POINTS_PER_ANSWER} {t.points}</span>}
              </p>
              <p className="mt-2 text-base leading-relaxed text-zinc-200 sm:text-lg">{currentQuestion.explanation}</p>
              {drinkingRules && !session.isCorrect && <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-violet-300"><BeerMug className="shrink-0"/>{session.mode === 'teams' ? t.teamSip : t.takeSip}</p>}
            </div>
          )}
          {notice && <p role="alert" className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-100">{notice}</p>}
          {revealed && <Btn onClick={handleNextQuestion} className="bg-gradient-to-r from-violet-600 to-fuchsia-600">{isLastQuestion ? t.leaderboard : t.nextQuestion}<ChevronRight className="ml-2 inline" size={20}/></Btn>}
          <p className="hidden text-center text-xs text-zinc-500 sm:block">{t.keyboard}</p>
        </section>
      </main>
    );
  }

  return (
    <div className="home-shell trivia-setup-shell">
      <PlayingCardDecorations/>
      <main className="trivia-setup">
        <nav className="trivia-setup-nav" aria-label={t.setup}>
          <button onClick={leave}><ArrowLeft size={18}/>{t.back}</button>
          <button onClick={() => void toggleFullscreen()} aria-label={isFullscreen ? t.exitFullscreen : t.fullscreen}>{isFullscreen ? <Minimize2 size={18}/> : <Maximize2 size={18}/>}</button>
        </nav>
        <header className="trivia-setup-heading">
          <div><p className="trivia-eyebrow">{t.title}</p><h1>Party <span>Trivia</span></h1><p className="trivia-subtitle">{t.subtitle}</p></div>
          <img src="/game-logos/trivia.svg" alt=""/>
        </header>
        <div className="trivia-setup-columns">
          <section className="trivia-panel trivia-controls" aria-label={t.setup}>
            <h2>{t.gameMode}</h2>
            <div className="trivia-mode" role="group" aria-label={t.chooseMode}>
              {(['players', 'teams'] as const).map(option => <button key={option} aria-pressed={mode === option} title={option === 'players' ? t.playersDescription : t.teamsDescription} onClick={() => setMode(option)}>{option === 'players' ? <UserRound size={20}/> : <Users size={20}/>}{option === 'players' ? t.playerLabel : t.teams}</button>)}
            </div>
            <section className="trivia-participants">
              <h2>{mode === 'teams' ? t.teams : t.playerLabel}</h2>
              <div className="trivia-name-list">
                {names.map((name, index) => <div key={`${mode}-${index}`} className="trivia-name-row">
                  <span className="trivia-avatar" aria-hidden="true">{mode === 'teams' ? <Users size={18}/> : <UserRound size={18}/>}</span>
                  <input aria-label={format(mode === 'teams' ? t.teamName : t.playerName, {number: index + 1})} value={name} maxLength={24} onChange={event => updateName(mode === 'teams' ? setTeamNames : setPlayerNames, index, event.target.value)}/>
                  <button aria-label={`Remove ${name || (mode === 'teams' ? t.teams : t.players)}`} disabled={names.length <= 2} onClick={() => removeName(mode === 'teams' ? setTeamNames : setPlayerNames, index)}><X size={16}/></button>
                </div>)}
              </div>
              <button className="trivia-add" disabled={names.length >= (mode === 'teams' ? 6 : 8)} onClick={() => addName(mode === 'teams' ? setTeamNames : setPlayerNames, names.length, mode === 'teams' ? 'team' : 'player')}><Plus size={18}/>{mode === 'teams' ? t.addTeam : t.addPlayer}</button>
              {!namesAreValid && <p className="trivia-validation" role="status">{t.fixNames}</p>}
            </section>
            <section className="trivia-settings">
              <h2>{t.gameSettings}</h2>
              <label className="trivia-difficulty-setting"><Gauge size={19}/><span>{t.difficulty}</span><select value={difficulty} onChange={event => setDifficulty(event.target.value as TriviaDifficulty)}>{(['easy', 'normal', 'hard'] as const).map(value => <option key={value} value={value}>{t.difficulties[value]}</option>)}</select></label>
              <label><List size={19}/><span>{t.questionCount}</span><select value={questionCount} onChange={event => setQuestionCount(Number(event.target.value))}>{QUESTION_COUNTS.map(count => <option key={count} value={count}>{count}</option>)}</select></label>
              <label><Timer size={19}/><span>{t.answerTimer}</span><select value={timerSeconds === null ? 'no-limit' : timerSeconds} onChange={event => setTimerSeconds(event.target.value === 'no-limit' ? null : Number(event.target.value))}><option value="no-limit">{t.noTimeLimit}</option>{TIMER_LENGTHS.map(seconds => <option key={seconds} value={seconds}>{seconds} {t.seconds}</option>)}</select></label>
              <label><BeerMug/><span>{t.drinkingRules}</span><select value={drinkingRules ? 'on' : 'off'} onChange={event => setDrinkingRules(event.target.value === 'on')} aria-describedby={drinkingRules ? 'trivia-drinking-description' : undefined}><option value="off">{t.drinkingOff}</option><option value="on">{t.drinkingOn}</option></select></label>
              {drinkingRules && <p id="trivia-drinking-description" className="mt-1 text-xs leading-relaxed text-violet-300">{t.drinkingDescription}</p>}
            </section>
          </section>
          <section className="trivia-panel trivia-categories" aria-labelledby="trivia-categories-heading">
            <div className="trivia-category-heading"><h2 id="trivia-categories-heading">{t.categories} <span>{categories.length}/{TRIVIA_CATEGORIES.length}</span></h2><button onClick={() => setCategories(categories.length === TRIVIA_CATEGORIES.length ? [] : [...TRIVIA_CATEGORIES])}>{categories.length === TRIVIA_CATEGORIES.length ? t.clearAll : t.selectAll}</button></div>
            <div className="trivia-category-grid">
              {TRIVIA_CATEGORIES.map(category => {
                const selected = categories.includes(category);
                const {icon: Icon, accent} = CATEGORY_VISUALS[category];
                return <button key={category} onClick={() => toggleCategory(category)} aria-pressed={selected} className="trivia-category" style={{'--category-accent': accent} as CSSProperties}><Icon className="trivia-category-icon" size={32} strokeWidth={1.7}/><span>{t.categoriesById[category]}</span><span className="trivia-category-check" aria-hidden="true">{selected && <Check size={15} strokeWidth={3}/>}</span></button>;
              })}
            </div>
            <div className="trivia-category-help" role="status"><p>{format(t.questionsAvailable, {count: availableCount})}</p><p>{questionBank.length === 0 ? t.noQuestions : availableCount === 0 ? (categories.length ? t.noMatchingQuestions : t.selectCategory) : t.howToPlay}</p></div>
          </section>
        </div>
        {notice && <p role="alert" className="trivia-validation">{notice}</p>}
        <footer className="trivia-action-bar">
          <div className="trivia-summary" role="status" aria-live="polite"><Users size={23}/><div><p>{names.length} {mode === 'teams' ? t.teamUnit : t.playerUnit} · {Math.min(questionCount, availableCount)} {t.question.toLowerCase()}s · {t.difficulties[difficulty]}</p><p>{categories.length}/{TRIVIA_CATEGORIES.length} {t.categories.toLowerCase()} · {timerSeconds === null ? t.noTimeLimit : `${timerSeconds} ${t.seconds}`}</p></div></div>
          <button className="trivia-start" disabled={!availableCount || !namesAreValid || !categories.length || isPreparing} aria-busy={isPreparing} onClick={startGame}><Play size={21}/>{isPreparing ? t.preparing : t.start}</button>
        </footer>
      </main>
    </div>
  );
}

