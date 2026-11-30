import {describe, expect, it} from 'vitest';
import {HOME_ROUTE, initialRoute, isRoute, routeUrl} from './routes';

describe('browser routes', () => {
  it('keeps deployment paths and unrelated query parameters', () => {
    expect(routeUrl({screen:'setup',game:'bus',run:0}, 'https://example.com/kippix/?lang=fi#games')).toBe('/kippix/?lang=fi&game=bus&view=setup');
    expect(routeUrl(HOME_ROUTE,'https://example.com/?game=trivia&view=play#games')).toBe('/');
  });
  it('represents Trivia setup and play separately', () => {
    expect(routeUrl({screen:'game',game:'trivia',run:0,triviaView:'setup'},'https://example.com/')).toBe('/?game=trivia&view=setup');
    expect(routeUrl({screen:'game',game:'trivia',run:0,triviaView:'play'},'https://example.com/')).toBe('/?game=trivia&view=play');
  });
  it('restores Bus Driver room links directly and reloads other game links into setup', () => {
    expect(initialRoute('https://example.com/?game=bus&view=game').screen).toBe('game');
    expect(initialRoute('https://example.com/?game=trivia&view=play').triviaView).toBe('setup');
    expect(initialRoute('https://example.com/?game=unknown&view=game')).toEqual(HOME_ROUTE);
    expect(initialRoute('https://example.com/?view=privacy').screen).toBe('privacy');
  });
  it('rejects malformed history entries', () => {
    expect(isRoute(null)).toBe(false);
    expect(isRoute({...HOME_ROUTE,run:-1})).toBe(false);
    expect(isRoute({...HOME_ROUTE,game:'unknown'})).toBe(false);
    expect(isRoute({...HOME_ROUTE,triviaView:'unknown'})).toBe(false);
    expect(isRoute(HOME_ROUTE)).toBe(true);
  });
});
