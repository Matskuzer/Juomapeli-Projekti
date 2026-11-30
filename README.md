# Kippix - Party Games
Digital party games built with React, Vite, TypeScript, Tailwind and Lucide. Includes King's Cup, Ace Race (a horse-racing card game), Higher or Lower, Bus Driver (Ride the Bus), Beer Opening (a username-based animated roulette game), and Party Trivia, a local team or player quiz designed for a shared screen. Party Trivia currently includes 400 English sports questions, 400 English geography questions, 400 English movies and TV questions, 150 English science questions, 300 English music questions, 400 English general-knowledge questions, 300 English history questions, and 200 English weird-facts questions; additional categories can be added to its JSON question bank.

## Requirements
Node.js 22.12.x, 24.x, or 26+ and npm.

## Install
`npm install`

## Development
`npm run dev` starts the Vite app and Node API together (open the printed URL; use browser device mode at 375–430px). The API is available at `http://127.0.0.1:3001`.

Bus Driver uses the same local player setup as the other games. It supports 1–6 players sharing one device; pass the device to the active player during their turn. No room or API connection is needed to play.

The host can configure guess and pyramid penalties, equal-card handling, one-versus-all matching-card plays, pyramid response order/mode, and challenge length. The default scoring is points only; alcohol is never required. A fresh shuffled deck is explicitly created and announced if a long run exhausts the current pack.

For separate processes, use `npm run server` and `npm run dev:web` in two terminals. Set `API_PORT` to change the API port and `API_URL` to change the Vite proxy target.

## Testing
`npm test` (Vitest, game logic tests under `src/games/`, including Beer Opening, Bus Driver and Party Trivia)

## Production build
`npm run build` → output in `dist/` (`npm run preview` to check it)

## Deploy
`dist/` is static (relative base path) and can be uploaded to a static host.

### Bus Driver online backend
The Bus Driver client can use a separately hosted API by setting `VITE_API_URL` to the API origin when building the frontend (for example, `https://your-api.example`). Set `FRONTEND_ORIGIN` on the API service to the exact public frontend origin (for example, `https://your-site.vercel.app`). The API listens on the platform-provided `PORT` and can be started with `npm start`.

Set `REDIS_URL` on the backend to enable shared room storage. Rooms expire after four hours. Without `REDIS_URL`, local development uses in-memory storage, and room state is lost when the server restarts. Never expose Redis credentials in `VITE_*` frontend variables.

## Structure
`src/games/cheers/`, `src/games/ravit/`, `src/games/higher-lower/`, `src/games/case-opening/`, and `src/games/party-trivia/` keep each game's logic, tests, and UI separate. Party Trivia's JSON question banks are in `src/games/party-trivia/questions/`. `src/games/bus-driver/` contains Bus Driver's local game UI; its rules are shared from `shared/busGame.mjs`.

Party Trivia's geography bank includes 68 locally stored flag-image questions. The original 18 flag SVGs are preserved; 50 new ISO-coded SVGs were downloaded from [Flagpedia's FlagCDN](https://flagcdn.com/), which is based on Wikimedia Commons. Flagpedia states that its flag images are public domain and free for commercial and non-commercial use ([download and license information](https://flagpedia.net/download)); source URLs and verification notes are in [public/flags/SOURCES.md](./public/flags/SOURCES.md). Wales remains stored as `gb-wls.svg`; its [Wikimedia Commons source](https://commons.wikimedia.org/wiki/File:Flag_of_Wales.svg) is marked public domain. The SVGs are bundled locally and need no internet connection at runtime. Flagpedia's copyright statement does not determine country-specific laws governing display or use of national symbols; see the source notes for the limits of this review.

The geography bank also includes eight outline-image questions. Their approved SVGs and the supplied [SOURCES.md](./public/outlines/SOURCES.md) are preserved in `public/outlines/`. The outlines use Natural Earth 1:10m v5.1.1 public-domain data, which permits commercial use, modification, and redistribution without mandatory attribution ([Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/)).

Educational facts used in the flag-question explanations and their supporting references are documented in [FLAG_FACT_SOURCES.md](./FLAG_FACT_SOURCES.md).

The geography bank also uses 15 locally stored landmark-photo questions from `public/landmarks/`; their Commons file pages list CC0 1.0, allow commercial reuse, and report no attribution requirement or additional file-page restrictions. The source pages, listed authors, and review notes are documented in [landmark SOURCES.md](./public/landmarks/SOURCES.md). Licenses were checked on 2026-11-26. CC0 does not clear separate privacy, publicity, trademark, or other third-party rights, so this is not blanket legal clearance. The supplied Mount Everest image was identified in its embedded metadata as AI-generated and is excluded. Included photos load from local assets and work offline.
