import {Clock3, Play, Users} from 'lucide-react';
import PlayingCardDecorations from '../PlayingCardDecorations';

export type Intensity = 'Light' | 'Medium' | 'Heavy';
export interface HomeGame {
  id: string;
  name: string;
  description: string;
  logo: string;
  players: string;
  duration: string;
  intensity: Intensity;
  onPlay: () => void;
}

function BeerMug({active}: {active: boolean}) {
  return <svg viewBox="0 0 20 22" width="13" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={active ? 'intensity-active' : 'intensity-inactive'} aria-hidden="true"><path d="M4 7h10v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7Zm10 2h2a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-2M7 10v7m4-7v7"/><path d="M4 7a2.5 2.5 0 0 1 0-5 3 3 0 0 1 5-1 2.5 2.5 0 0 1 4 1 2.5 2.5 0 0 1 1 5Z" transform="translate(0 1)"/></svg>;
}

export function DrinkingIntensity({level}: {level: Intensity}) {
  const count = {Light: 1, Medium: 2, Heavy: 3}[level];
  const label = `${level} drinking intensity: relative frequency of optional drinking penalties, not a quantity to consume.`;
  return <span className="drinking-intensity" aria-label={label} title={label}><span className="intensity-mugs" aria-hidden="true">{[0,1,2].map(index => <BeerMug key={index} active={index < count}/>)}</span><span aria-hidden="true">{level}</span></span>;
}

export function GameLogo({src, name}: {src: string; name: string}) {
  // Preserve supplied artwork until the transparent, lettered vector logos are supplied.
  return <div className="home-game-logo"><img src={src} alt={name} loading="eager" decoding="async"/></div>;
}

export function PlayButton({gameName, onClick}: {gameName: string; onClick: () => void}) {
  return <button type="button" className="home-play-button" onClick={onClick} aria-label={`Play ${gameName}`}><Play size={14} fill="currentColor" aria-hidden="true"/>Play</button>;
}

export function GameCard({game}: {game: HomeGame}) {
  return <article className="home-game-card" aria-label={game.name}>
    <GameLogo src={game.logo} name={game.name}/>
    <p className="home-game-description">{game.description}</p>
    <div className="home-game-metadata"><span><Users size={13} aria-hidden="true"/>{game.players}</span><span><Clock3 size={13} aria-hidden="true"/>{game.duration}</span><DrinkingIntensity level={game.intensity}/></div>
    <PlayButton gameName={game.name} onClick={game.onPlay}/>
  </article>;
}

export function BackgroundDecorations() {
  return <div className="home-background-decorations" aria-hidden="true">
    <PlayingCardDecorations/>
    <svg className="home-drink-outline home-bottle" viewBox="0 0 80 180" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M29 10h22v11H29zm3 11v36c0 14-17 18-17 36v65c0 8 5 12 12 12h26c7 0 12-4 12-12V93c0-18-17-22-17-36V21M15 106h50m-50 37h50"/></svg>
    <svg className="home-drink-outline home-glass" viewBox="0 0 100 120" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m19 14 9 87c1 6 43 6 44 0l9-87c-15-5-47-5-62 0Zm4 24c15 5 39 5 54 0M29 96c12 4 30 4 42 0"/></svg>
  </div>;
}
