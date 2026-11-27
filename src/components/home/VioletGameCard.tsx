import {BeerMug} from '../BeerMug';
﻿import {ArrowRight, Clock3, Play, Users} from 'lucide-react';

type Intensity = 'Light' | 'Medium' | 'Heavy';
export function VioletGameCard({name,description,players,duration,logo,intensity,onPlay}: {name:string;description:string;players:string;duration:string;logo:string;intensity:Intensity;onPlay:()=>void}) {
 const count={Light:1,Medium:2,Heavy:3}[intensity];
 return <article className="violet-game-card" aria-label={name}>
  <div className="violet-game-art"><img src={'/game-logos/'+logo+'.svg'} alt={name}/></div>
  <div className="violet-game-body">
   <p>{description}</p>
   <div className="violet-game-meta">
    <span><Users aria-hidden="true"/>{players}</span><span><Clock3 aria-hidden="true"/>{duration}</span>
    <span className="violet-game-intensity" aria-label={intensity+' frequency of optional drinking penalties, not a recommended amount'} title={intensity+' frequency of optional drinking penalties, not a recommended amount'}><span aria-hidden="true">{[0,1,2].map(i=><BeerMug key={i} active={i<count}/>)}</span><b aria-hidden="true">{intensity}</b></span>
   </div>
   <button type="button" onClick={onPlay} aria-label={'Play '+name} className="violet-game-play"><Play size={11} fill="currentColor" aria-hidden="true"/>Play<ArrowRight size={17} aria-hidden="true"/></button>
  </div>
 </article>;
}
