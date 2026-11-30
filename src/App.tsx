import {useEffect, useRef, useState} from 'react';
import type {Player,KingMode} from './games/cheers/cheersTypes';
import CheersGame from './games/cheers/CheersGame';
import RavitGame from './games/ravit/RavitGame';
import HigherLowerGame from './games/higher-lower/HigherLowerGame';
import Home,{type GameId} from './pages/Home';
import Setup from './pages/Setup';
import BusDriverGame from './games/bus-driver/BusDriverGame';
import CaseOpeningGame from './games/case-opening/CaseOpeningGame';
import PartyTriviaGame from './games/party-trivia/PartyTriviaGame';
import PrivacyPolicy from './pages/PrivacyPolicy';
import {HOME_ROUTE, initialRoute} from './navigation/routes';
import {useBrowserNavigation} from './navigation/useBrowserNavigation';
export type Game=GameId|'case';
type SavedGame={game:Game;run:number;players:Player[];kingMode:KingMode;shoutWord?:string};
export default function App(){
 const {route,navigate,backTo}=useBrowserNavigation();
 const [players,setPlayers]=useState<Player[]>([]);
 const [kingMode,setKingMode]=useState<KingMode>('cup');
 const [shoutWord,setShoutWord]=useState('Cheers!');
 const nextRun=useRef(0);
 const [savedGames,setSavedGames]=useState<SavedGame[]>(()=>{
  const first=initialRoute(window.location.href);
  return first.screen==='game'?[{game:first.game,run:0,players:[],kingMode:'cup'}]:[];
 });
 // Old history entries can reopen setup after a reload, without a live game.
 useEffect(()=>{
  if(route.screen==='game'&&(route.game==='trivia'||route.game==='case')){
   setSavedGames(current=>current.some(item=>item.game===route.game&&item.run===route.run)?current:[...current,{game:route.game,run:route.run,players:[],kingMode:'cup'}]);
  }
 },[route.screen,route.game,route.run]);
 const openGame=(game:Game)=>{
  if(game==='bus'){
   setSavedGames(current=>current.some(item=>item.game==='bus'&&item.run===0)?current:[...current,{game:'bus',run:0,players:[],kingMode:'cup'}]);
   navigate({screen:'game',game:'bus',run:0});
   return;
  }
  if(game==='trivia'||game==='case'){
   setSavedGames(current=>current.some(item=>item.game===game&&item.run===0)?current:[...current,{game,run:0,players:[],kingMode:'cup'}]);
   navigate({screen:'game',game,run:0,triviaView:game==='trivia'?'setup':undefined});
  }else navigate({screen:'setup',game,run:0});
 };
 const startGame=()=>{
  const run=++nextRun.current;
  setSavedGames(current=>[...current,{game:route.game,run,players:[...players],kingMode,shoutWord}]);
  navigate({screen:'game',game:route.game,run});
 };
 return <>
  {route.screen==='home'&&<Home onStart={openGame} onCaseOpening={()=>openGame('case')} onPrivacyPolicy={()=>navigate({...HOME_ROUTE,screen:'privacy'})}/>}
  {route.screen==='privacy'&&<PrivacyPolicy onBack={()=>backTo(HOME_ROUTE)}/>}
  {route.screen==='setup'&&<Setup players={players} setPlayers={setPlayers} kingMode={kingMode} setKingMode={setKingMode} shoutWord={shoutWord} setShoutWord={setShoutWord} minPlayers={route.game==='cheers'?3:route.game==='bus'?1:2} maxPlayers={route.game==='bus'?6:undefined} showGender={false} showKingOptions={route.game==='cheers'} showTurnOrderHint={route.game==='cheers'} onBack={()=>backTo(HOME_ROUTE)} onPlay={startGame}/>}
  {savedGames.map(saved=>{
   const active=route.screen==='game'&&route.game===saved.game&&route.run===saved.run;
   const exit=()=>backTo({screen:'setup',game:saved.game,run:0});
   const restart=()=>{
    const run=++nextRun.current;
    setSavedGames(current=>[...current,{...saved,run}]);
    navigate({screen:'game',game:saved.game,run});
   };
   return <div key={saved.game+'-'+saved.run} hidden={!active}>
    {saved.game==='trivia'?<PartyTriviaGame active={active} view={route.triviaView??'setup'} onStartSession={()=>navigate({screen:'game',game:'trivia',run:saved.run,triviaView:'play'})} onSetup={()=>navigate({screen:'game',game:'trivia',run:saved.run,triviaView:'setup'})} onExit={()=>navigate(HOME_ROUTE)}/>
    :saved.game==='case'?<CaseOpeningGame active={active} onExit={()=>backTo(HOME_ROUTE)}/>
    :saved.game==='bus'?<BusDriverGame active={active} players={saved.players} onExit={()=>backTo(HOME_ROUTE)}/>
    :saved.game==='ravit'?<RavitGame active={active} players={saved.players} onExit={exit} onRestart={restart}/>
    :saved.game==='higher-lower'?<HigherLowerGame players={saved.players} onExit={exit} onRestart={restart}/>
    :<CheersGame active={active} players={saved.players} kingMode={saved.kingMode} shoutWord={saved.shoutWord} onExit={exit} onRestart={restart}/>}
   </div>;
  })}
 </>;
}
