# The Echo Protocol: working rules

The user is the creative director. Bring significant design decisions to them; do not change approved creative decisions on your own.

## Documents
- Design (approved, the source of truth): `docs/GAME_DESIGN_DOCUMENT.md`
- Plans: `docs/superpowers/plans/`
- Features and bugs: `docs/TRACKING.md`

## Approval gates
- Never push, open a pull request or create an issue without explicit approval.
- Stop for approval at each milestone.

## Design rules
- The dice are honest; the interface isn't. Rolls, controls and saves are never falsified.
- Every distortion has a tell. No source, lens or recording is the whole truth.
- Essential evidence is never locked behind a roll, class or lens.
- Changing your mind in the light of evidence is rewarded; being wrong is not punished.
- What a character says aloud is the same in every lens.
- The 90-second door margin is never resolved.
- WCAG AA contrast, full keyboard play, no flashing, nothing carried by colour alone.
- No buttons that do nothing. Unfinished art reads `PLACEHOLDER: <what it will be>`. No third-party images.

## Tools
- Use a tool or skill only when the task needs it.
- Frontend design: original editorial composition, never a generic dashboard.
- Playwright: test real play, branches, endings and viewport sizes; screenshot visual changes.
- Context7 or official docs for unfamiliar APIs.
- Explain any new dependency before adding it.
- Explain technical decisions in plain language; the project is assessed by a university.

## Code
- Rules in `src/engine/` (pure TypeScript), story in `src/content/`, one reducer in `src/state/`, React in `src/ui/`.
- Test first. Run `npm test`, `npm run build` and `npm run e2e -- --trace off` before calling work done.
