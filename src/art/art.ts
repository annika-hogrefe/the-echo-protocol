import type { ClassId } from '../engine/types';
import aria from './characters/aria.svg';
import auditor from './characters/auditor.svg';
import drifter from './characters/drifter.svg';
import echo from './characters/echo.svg';
import juno from './characters/juno.svg';
import kai from './characters/kai.svg';
import mediator from './characters/mediator.svg';
import sol from './characters/sol.svg';
import splicer from './characters/splicer.svg';
import dessa from './characters/dessa.svg';
import tam from './characters/tam.svg';
import oru from './characters/oru.svg';

export type Who = ClassId | 'juno' | 'echo' | 'kai' | 'sol' | 'aria' | 'tam' | 'dessa' | 'oru';

/** Every character file is drawn on the same sheet, feet at 0,0, so they keep their sizes side by side. */
export const SHEET = { x: -300, y: -570, width: 600, height: 590 };

/** `box` is the part of the sheet the figure fills, used to crop portraits. */
export const CHARACTERS: Record<Who, { url: string; box: string }> = {
  auditor: { url: auditor, box: '-124 -438 271 447' },
  mediator: { url: mediator, box: '-200 -315 401 323' },
  splicer: { url: splicer, box: '-139 -335 278 343' },
  drifter: { url: drifter, box: '-198 -448 403 458' },
  juno: { url: juno, box: '-217 -412 479 419' },
  kai: { url: kai, box: '-126 -400 343 410' },
  sol: { url: sol, box: '-202 -479 396 489' },
  aria: { url: aria, box: '-136 -548 272 556' },
  tam: { url: tam, box: '-282 -308 567 316' },
  dessa: { url: dessa, box: '-229 -445 389 460' },
  oru: { url: oru, box: '-200 -492 400 500' },
  echo: { url: echo, box: '-278 -560 552 573' },
};
