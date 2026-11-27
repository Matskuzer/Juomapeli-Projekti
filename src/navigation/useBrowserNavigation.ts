import {useCallback, useEffect, useRef, useState} from 'react';
import {initialRoute, isRoute, routeUrl} from './routes';
import type {Route} from './routes';

type Entry = {route: Route; index: number; owner: string};
export function useBrowserNavigation() {
  const [route, setRoute] = useState(() => initialRoute(window.location.href));
  const previousEntry = window.history.state?.kippix as Entry | undefined;
  const current = useRef<Entry>({route, index: Number.isSafeInteger(previousEntry?.index) ? previousEntry!.index : 0, owner: previousEntry?.owner ?? Math.random().toString(36).slice(2)});
  const liveGames = useRef(new Set<string>());
  const restoring = useRef(false);
  const approvedBack = useRef(false);
  useEffect(() => {
    const entry = current.current;
    window.history.replaceState({...window.history.state, kippix: entry}, '', routeUrl(entry.route, window.location.href));
    const onPop = (event: PopStateEvent) => {
      const next = event.state?.kippix as Entry | undefined;
      // Homepage anchor links also create history entries; preserve their normal behavior.
      if (!next || next.owner !== current.current.owner || !isRoute(next.route)) {
        const fallback = initialRoute(window.location.href);
        const entry = {...current.current, route: fallback, index: current.current.index - 1};
        window.history.replaceState({...window.history.state, kippix: entry}, '', routeUrl(fallback, window.location.href));
        current.current = entry;
        setRoute(fallback);
        return;
      }
      if (restoring.current) { restoring.current = false; return; }
      const previous = current.current;
      const leavingGame = previous.route.screen === 'game'
        && (previous.route.game !== 'trivia' || previous.route.triviaView === 'play')
        && (previous.route.game !== next.route.game || previous.route.run !== next.route.run
          || next.route.screen !== 'game' || next.route.triviaView !== previous.route.triviaView);
      const approved = approvedBack.current;
      approvedBack.current = false;
      if (leavingGame && !approved && !window.confirm('Leave this game?')) {
        const distance = previous.index - next.index;
        if (distance) { restoring.current = true; window.history.go(distance); }
        return;
      }
      const restored = next.route.screen === 'game' && !liveGames.current.has(next.route.game + '-' + next.route.run)
        ? initialRoute(window.location.href) : next.route;
      const entry = {...next, route: restored};
      if (restored !== next.route) window.history.replaceState({...window.history.state, kippix: entry}, '', routeUrl(restored, window.location.href));
      current.current = entry;
      setRoute(restored);
      window.scrollTo(0, 0);
    };
    const onAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      const hash = link?.getAttribute('href');
      if (!hash || hash === '#' || current.current.route.screen !== 'home') return;
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      event.preventDefault();
      const entry = {...current.current, index: current.current.index + 1};
      window.history.pushState({...window.history.state, kippix: entry}, '', hash);
      current.current = entry;
      target.scrollIntoView();
    };
    window.addEventListener('popstate', onPop);
    document.addEventListener('click', onAnchorClick);
    return () => {window.removeEventListener('popstate', onPop); document.removeEventListener('click', onAnchorClick);};
  }, []);
  const navigate = useCallback((next: Route, replace = false) => {
    const previous = current.current;
    if (next.screen === 'game') liveGames.current.add(next.game + '-' + next.run);
    if (JSON.stringify(previous.route) === JSON.stringify(next)) return;
    const entry = {...previous, route: next, index: previous.index + (replace ? 0 : 1)};
    window.history[replace ? 'replaceState' : 'pushState']({...window.history.state, kippix: entry}, '', routeUrl(next, window.location.href));
    current.current = entry;
    setRoute(next);
    window.scrollTo(0, 0);
  }, []);
  // Existing Back/Exit controls use the same history entries as the browser arrows.
  const backTo = useCallback((fallback: Route) => {
    if (current.current.index > 0) { approvedBack.current = true; window.history.back(); }
    else navigate(fallback, true);
  }, [navigate]);
  return {route, navigate, backTo};
}
