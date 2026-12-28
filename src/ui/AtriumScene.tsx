import { CHARACTERS, SHEET, type Who } from '../art/art';
import back from '../art/atrium-back.svg';
import front from '../art/atrium-front.svg';
import type { ClassId } from '../engine/types';

const GROUND = 786;

/** Low banks of mist: [x, y, width, height, seconds per drift]. They sit behind the characters so black shapes stay clear. */
const MIST = [[360, 760, 520, 120, 26], [1080, 780, 600, 140, 34], [800, 700, 420, 90, 22]];
/** Spores of light: [x, y, radius, seconds per rise]. */
const MOTES = [[210, 640, 3, 17], [330, 420, 2, 23], [460, 700, 4, 19], [590, 520, 2, 29], [690, 660, 3, 15], [905, 610, 2, 21],
  [985, 380, 3, 27], [1105, 690, 2, 18], [1200, 470, 4, 24], [1340, 650, 2, 16], [1430, 360, 3, 31], [760, 180, 2, 25]];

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
      <defs>
        <radialGradient id="mist-fill">
          <stop offset="0" className="mist-light" stopOpacity=".55" />
          <stop offset="1" className="mist-light" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="shade-fill" r=".7">
          <stop offset=".5" className="shade-dark" stopOpacity="0" />
          <stop offset="1" className="shade-dark" stopOpacity=".85" />
        </radialGradient>
      </defs>
      <image href={back} width="1600" height="900" />
      {MIST.map(([cx, cy, rx, ry, s]) => <ellipse key={cx} className="mist" cx={cx} cy={cy} rx={rx} ry={ry} style={{ animationDuration: `${s}s` }} />)}
      <Standing who="juno" x={320} scale={0.6} />
      <Standing who={you} x={1040} scale={0.5} />
      <Standing who="echo" x={1300} scale={0.52} />
      <image href={front} width="1600" height="900" />
      <rect className="shade" width="1600" height="900" />
      {MOTES.map(([cx, cy, r, s]) => <circle key={cx} className="mote" cx={cx} cy={cy} r={r} style={{ animationDuration: `${s}s`, animationDelay: `-${s / 2}s` }} />)}
    </svg>
  );
}
