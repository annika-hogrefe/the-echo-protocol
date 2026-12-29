# The Echo Protocol

An experimental, browser-based science-fiction RPG about misinformation and perception. University Digital Media project.

**Play it:** https://annika-hogrefe.github.io/the-echo-protocol/

It is 2489, aboard the station NOVA-9. A recording of something that officially never happened is on every screen, and not everyone is shown the same version of it.

The story involves loss of life, including children, grief and misinformation. Nothing graphic is shown.

**Status:** Chapter 1 of four is playable. Chapters 2–4, the hearing and the endings are not built yet. It has not been playtested yet.

## What is in Chapter 1

- Four investigator types, each with its own strengths. Their special abilities arrive in Chapter 2.
- The Atrium to explore, with people to talk to.
- D20 checks, where the difficulty is shown before you roll.
- An evidence board: link evidence to claims, decide how sure you are, and print a correction when you change your mind.
- A Perception System: whose account you trust changes how the same events are presented.
- A character sheet with your inventory.
- Music and sound effects made in code, with a switch.

## Controls

Mouse or touch, or the keyboard alone: Tab to move, Enter to choose, and number keys to pick a reply while you are in a conversation. **Steady signal** stops movement and keeps every clue. It starts on if your device asks for reduced motion, and you can switch it off.

## Look

A dark, hand-drawn station in deep teal. The people aboard are black silhouettes with off-white details.

| Use | Colours |
|---|---|
| Backgrounds | `#02050A` `#050B12` `#08111A` `#10222E` |
| Lines | `#1E3B49` `#3A6A74` |
| Text | `#E8F1EA` `#9DBDB6`, inactive `#5D7A7C` |
| Accent (pale mint) | `#A8E6D4` `#DDEBDD` |
| Status only | `#8FD1A0` `#E0B46A` `#F2735B` |

Type is Space Grotesk, with IBM Plex Mono for data. The values are defined in `src/ui/styles/tokens.css`.

## Run it

Needs Node 22.12 or newer.

```bash
npm install
```

```bash
npm run dev
```

## Check it

| Command | What it does |
|---|---|
| `npm test` | Tests the game rules and story content |
| `npm run build` | Type-checks and builds the site |
| `npm run e2e -- --trace off` | Plays the built site in a browser |

Pushing to `main` publishes the site with GitHub Pages.

## Built with

React, TypeScript, Vite and plain CSS. Saves are kept in the browser. Fonts: Space Grotesk and IBM Plex Mono (SIL Open Font License). Icons: Lucide (ISC). The art is drawn and the sound is made in code for this project.

## Documents

**These contain full story spoilers.**

- [Game design document](docs/GAME_DESIGN_DOCUMENT.md)
- [Features, bugs and remaining work](docs/TRACKING.md)
- [Character designs](docs/art/characters/README.md)
