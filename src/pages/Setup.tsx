import {useState} from 'react';
import {Plus,Trash2,ArrowLeft,ArrowRight,GripVertical} from 'lucide-react';
import type {Player,Gender,KingMode} from '../games/cheers/cheersTypes';
import {MIN_PLAYERS} from '../games/cheers/cheersGameLogic';
import {Btn,Reminder} from '../components/ui';
import type {Game} from '../App';
const G:[Gender,string][]=[['female','Female'],['male','Male'],['unspecified','Prefer not to say']];
export default function Setup({players,setPlayers,kingMode,setKingMode,shoutWord='Cheers!',setShoutWord,minPlayers=MIN_PLAYERS,maxPlayers=Number.POSITIVE_INFINITY,showGender=true,showKingOptions=true,showTurnOrderHint=false,onBack,onPlay}:{players:Player[];setPlayers:(p:Player[])=>void;kingMode:KingMode;setKingMode:(mode:KingMode)=>void;shoutWord?:string;setShoutWord?:(word:string)=>void;minPlayers?:number;maxPlayers?:number;showGender?:boolean;showKingOptions?:boolean;showTurnOrderHint?:boolean;onBack:()=>void;onPlay:()=>void}){
 const [draggedId,setDraggedId]=useState<string|null>(null);
 const [dropTarget,setDropTarget]=useState<string|null>(null);
 const movePlayer=(id:string,targetId:string)=>{
  const from=players.findIndex(player=>player.id===id);
  const to=players.findIndex(player=>player.id===targetId);
  if(from<0||to<0||from===to)return;
  const reordered=[...players];
  const [player]=reordered.splice(from,1);
  reordered.splice(to,0,player);
  setPlayers(reordered);
 };
 const [name,setName]=useState('');const [g,setG]=useState<Gender>('unspecified');
 const add=()=>{const n=name.trim();if(!n||players.length>=maxPlayers)return;setPlayers([...players,{id:Math.random().toString(36).slice(2),name:n,gender:g}]);setName('');};
 return <div className="mx-auto flex min-h-screen max-w-md flex-col gap-4 p-5">
  <button onClick={onBack} className="flex items-center gap-1 self-start py-2 text-zinc-400"><ArrowLeft size={18}/>Back</button>
  <h1 className="text-4xl font-black">Who's playing?</h1>
  <div className="space-y-3 rounded-3xl bg-white/5 p-4">
   {showTurnOrderHint&&<p className="text-sm text-zinc-400">Drag names into your seating order. Turns go from top to bottom, then back to the starter.</p>}
   <input value={name} onChange={e=>setName(e.target.value)} onKeyDown={e=>e.key==='Enter'&&add()} placeholder="Player name" maxLength={20} className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 px-4 text-lg outline-none focus:border-fuchsia-500"/>
   {showGender&&<div className="grid grid-cols-3 gap-2">{G.map(([v,l])=><button key={v} onClick={()=>setG(v)} className={`min-h-12 rounded-xl px-1 text-xs font-bold ${g===v?'bg-fuchsia-600':'bg-white/10'}`}>{l}</button>)}</div>}
   <Btn tone="ghost" disabled={!name.trim()||players.length>=maxPlayers} onClick={add}><Plus className="mr-1 inline" size={20}/>Add player</Btn></div>
  <div className="relative">
   {showTurnOrderHint&&players.length>0&&<span className="pointer-events-none absolute left-0 top-0 flex items-center gap-2 whitespace-nowrap text-base font-bold text-fuchsia-200 sm:left-auto sm:right-[calc(100%+12px)] sm:top-[30px] sm:-translate-y-1/2 sm:text-lg">Starter<ArrowRight size={20} aria-hidden="true" className="rotate-90 sm:rotate-0"/></span>}
  <ul className={`space-y-2 ${showTurnOrderHint?'pt-9 sm:pt-0':''}`}>{players.map((p,i)=><li key={p.id} draggable={showTurnOrderHint}
   onDragStart={event=>{if(!showTurnOrderHint)return;event.dataTransfer.effectAllowed='move';event.dataTransfer.setData('text/plain',p.id);setDraggedId(p.id);}}
   onDragOver={event=>{if(!showTurnOrderHint||!draggedId)return;event.preventDefault();event.dataTransfer.dropEffect='move';setDropTarget(p.id);}}
   onDrop={event=>{if(!showTurnOrderHint)return;event.preventDefault();if(draggedId)movePlayer(draggedId,p.id);setDraggedId(null);setDropTarget(null);}}
   onDragEnd={()=>{setDraggedId(null);setDropTarget(null);}}
   className={`relative flex items-center justify-between gap-2 rounded-2xl bg-white/5 p-3 ${showTurnOrderHint?'cursor-grab active:cursor-grabbing':''} ${draggedId===p.id?'opacity-50':''} ${dropTarget===p.id&&draggedId!==p.id?'ring-1 ring-violet-300/60':''}`}>
    <span className="flex min-w-0 items-center gap-2 font-bold">
     {showTurnOrderHint&&<button type="button" aria-label={`Move ${p.name}. Use up and down arrow keys to reorder.`} title="Drag to reorder, or use up and down arrow keys" onKeyDown={event=>{if(event.key!=='ArrowUp'&&event.key!=='ArrowDown')return;event.preventDefault();const target=players[i+(event.key==='ArrowUp'?-1:1)];if(target)movePlayer(p.id,target.id);}} className="shrink-0 cursor-grab rounded p-1 text-zinc-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-300"><GripVertical size={18}/></button>}

     <span className="break-words">{p.name}</span>{showGender&&<i className="text-xs font-normal text-zinc-500">{G.find(x=>x[0]===p.gender)![1]}</i>}
    </span>
    <button aria-label="Remove" draggable={false} onClick={()=>setPlayers(players.filter(x=>x.id!==p.id))} className="shrink-0 p-2 text-zinc-400"><Trash2 size={20}/></button>
   </li>)}</ul>
  </div>
  <p className="text-center text-sm text-zinc-500">{players.length<minPlayers?`Need at least ${minPlayers} players`:players.length>=maxPlayers?`Maximum ${maxPlayers} players`:'Recommended: 4–8 players'}</p>
  {showKingOptions&&<section className="space-y-3 rounded-3xl bg-white/5 p-4"><h2 className="text-lg font-black">King card rule</h2>
   <button onClick={()=>setKingMode('cup')} className={`w-full rounded-2xl p-3 text-left ${kingMode==='cup'?'bg-fuchsia-600/30 ring-1 ring-fuchsia-400':'bg-black/20'}`}><span className="font-bold">King's Cup</span><br/><span className="text-sm text-zinc-400">Each King adds a little to the shared cup. The player who draws the 4th King drinks it.</span></button>
   <button onClick={()=>setKingMode('bigSip')} className={`w-full rounded-2xl p-3 text-left ${kingMode==='bigSip'?'bg-fuchsia-600/30 ring-1 ring-fuchsia-400':'bg-black/20'}`}><span className="font-bold">Big sip</span><br/><span className="text-sm text-zinc-400">Whoever draws a King takes one big sip.</span></button>
   {setShoutWord&&<label className="block border-t border-white/10 pt-3"><span className="text-sm font-bold">Words for cards 4 &amp; 5</span><input value={shoutWord} onChange={event=>setShoutWord(event.target.value)} placeholder="Cheers!" maxLength={30} className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-base outline-none focus:border-fuchsia-500"/><span className="mt-1 block text-xs text-zinc-400">Everyone calls this out when a 4 or 5 is drawn. Leave blank to use Cheers!</span></label>}
  </section>}
  <div className="mt-auto"><Btn disabled={players.length<minPlayers} onClick={onPlay}>Start playing</Btn></div><Reminder/></div>;
}
