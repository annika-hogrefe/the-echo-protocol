import { useState } from 'react';
import { CHARACTERS, SHEET, type Who } from '../art/art';
import back from '../art/atrium-back.svg';
import front from '../art/atrium-front.svg';
import type { ClassId } from '../engine/types';
import { Lights } from './Lights';

const GROUND = 786;

/** Low banks of mist: [x, y, width, height, seconds per drift]. They sit behind the characters so black shapes stay clear. */
const MIST = [[360, 800, 520, 80, 26], [1080, 810, 600, 90, 34], [800, 770, 420, 60, 22]];

/** Cold light pooled behind each character, so black shapes stay readable in the dark: [x, y, width, height]. */
const POOLS = [[320, 670, 210, 190], [1300, 620, 230, 240]];

/** Where you stand, and where you walk to for each thing in the room. */
const HOME = 1040;
const SPOTS: Record<string, { x: number; faces: number }> = { juno: { x: 630, faces: 320 }, screen: { x: 640, faces: 800 }, terminal: { x: 1100, faces: 1300 } };

/** Pairs of eyes in the dark: [x, y, size, seconds to open and close]. Slow on purpose; nothing flashes. */
const WATCHERS = [[105, 250, 1.7, 11], [240, 468, 1.1, 14], [1500, 330, 1.9, 9], [1372, 520, 1, 16], [455, 118, 1, 13], [1185, 100, 1.3, 12]];
/** Spores of light: [x, y, radius, seconds per rise]. */
const MOTES = [[210, 640, 3, 17], [330, 420, 2, 23], [460, 700, 4, 19], [590, 520, 2, 29], [690, 660, 3, 15], [905, 610, 2, 21],
  [985, 380, 3, 27], [1105, 690, 2, 18], [1200, 470, 4, 24], [1340, 650, 2, 16], [1430, 360, 3, 31], [760, 180, 2, 25]];

/** Feet at (x, ground), drawn at a fraction of the sheet. */
function Standing({ who, x, scale, move }: { who: Who; x: number; scale: number; move: 'sway' | 'breathe' | 'hover' }) {
  return (
    <g className={`alive ${move}`} style={{ transformOrigin: `${x}px ${GROUND}px` }}>
    <g data-who={who} filter="url(#rim)">
      <image href={CHARACTERS[who].url} x={x + SHEET.x * scale} y={GROUND + SHEET.y * scale}
        width={SHEET.width * scale} height={SHEET.height * scale} />
    </g>
    </g>
  );
}

export function AtriumScene({ you, node }: { you: ClassId; node?: string | null }) {
  const at = node?.split('.') ?? [];
  const target = at.map((part) => SPOTS[part]).find(Boolean);
  // You stay where you last walked to until you turn to something else.
  const [spot, setSpot] = useState(target ?? { x: HOME, faces: 0 });
  const [walking, setWalking] = useState(false);
  if (target && target !== spot) {
    setSpot(target);
    if (target.x !== spot.x) setWalking(true);
  }
  return (
    <svg className="scene-art" viewBox="0 0 1600 900" role="img"
      aria-label={`The Atrium. The viewscreen shows a door marked 7. A small antlered figure stands by a planter, ECHO’s many eyes watch from the right, and you, the ${you}, stand between them. Behind the screen hangs an eclipse, and pale eyes watch from the dark.`}>
      <filter id="rim" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="3" dy="-2.5" stdDeviation=".8" className="rim-light" />
      </filter>
      <defs>
        <radialGradient id="mist-fill">
          <stop offset="0" className="mist-light" stopOpacity=".4" />
          <stop offset="1" className="mist-light" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="shade-fill" r=".7">
          <stop offset=".5" className="shade-dark" stopOpacity="0" />
          <stop offset="1" className="shade-dark" stopOpacity=".85" />
        </radialGradient>
        <pattern id="scan" width="6" height="7" patternUnits="userSpaceOnUse">
          <rect className="scan-line" width="6" height="2" />
        </pattern>
      </defs>
      <image href={back} width="1600" height="900" />
      {MIST.map(([cx, cy, rx, ry, s]) => <ellipse key={cx} className="mist" cx={cx} cy={cy} rx={rx} ry={ry} style={{ animationDuration: `${s}s` }} />)}
      {POOLS.map(([cx, cy, rx, ry]) => <ellipse key={cx} className="pool" cx={cx} cy={cy} rx={rx} ry={ry} />)}
      <Standing who="juno" x={320} scale={0.6} move="sway" />
      {/* Your art faces left, so it is mirrored to face anything on the right. */}
      <g className={`walker${walking ? ' walking' : ''}`} style={{ transform: `translateX(${spot.x - HOME}px)` }}
        onTransitionEnd={(e) => { if (e.target === e.currentTarget) setWalking(false); }}>
        <g className="steps">
          <ellipse className="pool" cx={HOME} cy="690" rx="150" ry="160" />
          <g style={{ transform: spot.faces > spot.x ? 'scaleX(-1)' : undefined, transformOrigin: `${HOME}px ${GROUND}px` }}>
            <Standing who={you} x={HOME} scale={0.5} move="breathe" />
          </g>
        </g>
      </g>
      <Standing who="echo" x={1300} scale={0.52} move="hover" />
      <image href={front} width="1600" height="900" />
      <rect className="shade" width="1600" height="900" />
      <Lights />
      {/* ECHO looks up when spoken to; Juno waters until they set the can down. */}
      {at[0] === 'terminal' && <circle className="attending" cx="1300" cy="640" r="150" />}
      {at.includes('juno') && node !== 'juno.opens' && [0, 1, 2, 3, 4].map((i) => (
        <ellipse key={i} className="drop" cx={478 + i * 19} cy={704} rx="3.5" ry="8" style={{ animationDelay: `${-i * 0.31}s` }} />
      ))}
      <rect className="scan" width="1600" height="900" />
      {WATCHERS.map(([x, y, k, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <path className="watcher" style={{ animationDuration: `${s}s`, animationDelay: `-${s / 3}s` }}
            d="M-26 0Q-15-9-4 2Q-16 6-26 0ZM26 0Q15-9 4 2Q16 6 26 0Z" />
        </g>
      ))}
      {MOTES.map(([cx, cy, r, s]) => <circle key={cx} className="mote" cx={cx} cy={cy} r={r} style={{ animationDuration: `${s}s`, animationDelay: `-${s / 2}s` }} />)}
    </svg>
  );
}
