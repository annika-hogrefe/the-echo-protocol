import type { ClassId } from '../engine/types';
import { Backdrop, Finish, Front, Glow, Mist, Walls } from './Depth';
import { Far } from './MarketScene';
import { Standing } from './Standing';

/** Hanging lamps seen through the gate: [x, length of cord, size]. */
const LAMPS = [[560, 250, 1], [700, 190, .6], [930, 200, .7], [1060, 270, 1]];

/** You, in the lift car, with the Undercurrent beyond its open gate. */
export function LiftScene({ you }: { you: ClassId }) {
  return (
    <svg className="scene-art market-art lift-art" viewBox="0 0 1600 900" role="img"
      aria-label={`The lift has stopped and its gate is open. Beyond it is the Undercurrent: low, wide, lamps over stalls, and a shut door marked 12 far off. You, the ${you}, stand in the lift.`}>
      <filter id="rim" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="3" dy="-2.5" stdDeviation=".8" className="rim-light" />
      </filter>
      {/* The deck beyond: floor running to the far door, stalls either side. */}
      <Backdrop>
        <Glow x={800} y={450} rx={440} ry={380} />
        <path className="ceiling" d="M420 120H1180L960 330H640Z" />
        {[180, 240, 290].map((y, i) => <path key={y} className="girder" strokeWidth={14 - i * 4} d={`M${480 + i * 60} ${y}H${1120 - i * 60}`} />)}
        <path className="slack" d="M420 170Q620 330 800 230T1180 170M420 260Q600 380 720 330M1180 260Q1000 380 880 330" />
        <path d="M420 800L690 590H910L1180 800Z" fill="url(#deck-fill)" />
        <path className="joint" d="M420 800L690 590H910L1180 800M640 330V590M960 330V590" />
        {[620, 660, 720].map((y) => <path key={y} className="seam" d={`M420 ${y + 60}H1180`} />)}
      </Backdrop>
      <path className="door-frame" d="M746 590V430Q746 408 770 408H830Q854 408 854 430V590Z" />
      <path className="door" d="M758 590V436Q758 420 776 420H824Q842 420 842 436V590Z" />
      <text className="sign" x="800" y="480" textAnchor="middle">12</text>
      {[[440, 470, 150], [620, 520, 90], [890, 520, 90], [1010, 470, 150]].map(([x, y, w]) => (
        <g key={x}>
          <rect className="stall-mouth" x={x} y={y} width={w} height={w * 0.9} />
          <path className="awning" d={`M${x - 10} ${y}h${w + 20}l-8 18q-${(w + 4) / 4} 14-${(w + 4) / 2} 0q-${(w + 4) / 4} 14-${(w + 4) / 2} 0Z`} />
        </g>
      ))}
      {[[700, 640, .8], [736, 628, .7], [884, 634, .75]].map(([x, y, k]) => <Far key={x} x={x} y={y} k={k} />)}
      <Mist at={[[800, 720, 320, 60]]} />
      {LAMPS.map(([x, len, k]) => (
        <g key={x}>
          <path className="cord" d={`M${x} 120V${len}`} />
          <circle className="lamp" cx={x} cy={len + 18 * k} r={60 * k} />
          <path className="shade-on" transform={`translate(${x} ${len}) scale(${k})`} d="M-22 0H22L34 30H-34Z" />
        </g>
      ))}
      {/* The car you came down in, and its folded gate. */}
      <path className="car" d="M0 0H1600V900H0ZM420 120V800H1180V120Z" fillRule="evenodd" />
      <Walls top={470} foot={480} lamps={4} />
      <path className="joint" d="M420 120H1180V800H420ZM0 900L420 800M1600 900L1180 800M0 0L420 120M1600 0L1180 120" />
      {Array.from({ length: 16 }, (_, i) => <circle key={i} className="rivet" cx={440 + i * 48} cy="104" r="5" />)}
      <rect className="case" x="1236" y="330" width="90" height="180" />
      {[360, 405, 450].map((y, i) => <circle key={y} className={i === 2 ? 'red-lamp' : 'rivet'} cx="1281" cy={y + 15} r="12" />)}
      {[436, 464, 492, 1108, 1136, 1164].map((x) => <path key={x} className="gate" d={`M${x} 128V792`} />)}
      <path className="gate" d="M436 260l56 90-56 90 56 90-56 90M1108 260l56 90-56 90 56 90-56 90" />
      <Standing who={you} x={290} scale={0.62} move="breathe" />
      <Front seed={6} />
      <Finish />
    </svg>
  );
}
