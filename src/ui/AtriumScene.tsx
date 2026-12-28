import { CHARACTERS, SHEET, type Who } from '../art/art';
import back from '../art/atrium-back.svg';
import front from '../art/atrium-front.svg';
import type { ClassId } from '../engine/types';

const GROUND = 786;

/** Feet at (x, ground), drawn at a fraction of the sheet. */
function Standing({ who, x, scale }: { who: Who; x: number; scale: number }) {
  return (
    <g data-who={who} filter="url(#rim)">
      <image href={CHARACTERS[who].url} x={x + SHEET.x * scale} y={GROUND + SHEET.y * scale}
        width={SHEET.width * scale} height={SHEET.height * scale} />
    </g>
  );
}

export function AtriumScene({ you }: { you: ClassId }) {
  return (
    <svg className="scene-art" viewBox="0 0 1600 900" role="img"
      aria-label={`The Atrium. The viewscreen shows a door marked 7. A small antlered figure stands by a planter, ECHO’s many eyes watch from the right, and you, the ${you}, stand between them.`}>
      <filter id="rim" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="3" dy="-2.5" stdDeviation=".8" className="rim-light" />
      </filter>
      <image href={back} width="1600" height="900" />
      <Standing who="juno" x={320} scale={0.6} />
      <Standing who={you} x={1040} scale={0.5} />
      <Standing who="echo" x={1300} scale={0.52} />
      <image href={front} width="1600" height="900" />
    </svg>
  );
}
