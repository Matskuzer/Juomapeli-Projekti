export type GameId = 'cheers' | 'ravit' | 'higher-lower' | 'bus' | 'trivia' | 'case';
export type Route = {screen: 'home' | 'setup' | 'game' | 'privacy'; game: GameId; run: number; triviaView?: 'setup' | 'play'};
const games: readonly string[] = ['cheers', 'ravit', 'higher-lower', 'bus', 'trivia', 'case'];
export const HOME_ROUTE: Route = {screen: 'home', game: 'cheers', run: 0};
export function routeUrl(route: Route, href: string): string {
  const url = new URL(href);
  url.searchParams.delete('game');
  url.searchParams.delete('view');
  url.hash = '';
  if (route.screen === 'privacy') url.searchParams.set('view', 'privacy');
  else if (route.screen !== 'home') {
    url.searchParams.set('game', route.game);
    url.searchParams.set('view', route.game === 'trivia' ? route.triviaView ?? 'setup' : route.screen);
  }
  return url.pathname + url.search;
}
// Bus Driver opens its online room lobby so an existing room session can be restored.
// Other game links open setup and never create a new game automatically.
export function initialRoute(href: string): Route {
  const url = new URL(href);
  if (url.searchParams.get('view') === 'privacy') return {...HOME_ROUTE, screen: 'privacy'};
  const game = url.searchParams.get('game');
  if (!game || !games.includes(game)) return HOME_ROUTE;
  return {...HOME_ROUTE, game: game as GameId, screen: game === 'bus' || game === 'trivia' || game === 'case' ? 'game' : 'setup', triviaView: game === 'trivia' ? 'setup' : undefined};
}
export function isRoute(value: unknown): value is Route {
  if (!value || typeof value !== 'object') return false;
  const route = value as Route;
  return ['home','setup','game','privacy'].includes(route.screen) && games.includes(route.game)
    && Number.isSafeInteger(route.run) && route.run >= 0
    && (route.triviaView === undefined || route.triviaView === 'setup' || route.triviaView === 'play');
}
