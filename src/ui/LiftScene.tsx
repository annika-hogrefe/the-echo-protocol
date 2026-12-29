import type { ClassId } from '../engine/types';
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
      <rect className="back" width="1600" height="900" />
      {/* The deck beyond: floor running to the far door, stalls either side. */}
      <path className="ceiling" d="M420 120H1180L960 330H640Z" />
      <path className="joint" d="M420 800L690 590H910L1180 800M640 330V590M960 330V590" />
      <path className="door-frame" d="M746 590V430Q746 408 770 408H830Q854 408 854 430V590Z" />
      <path className="door" d="M758 590V436Q758 420 776 420H824Q842 420 842 436V590Z" />
      <text className="sign" x="800" y="480" textAnchor="middle">12</text>
      {[[440, 470, 150], [620, 520, 90], [890, 520, 90], [1010, 470, 150]].map(([x, y, w]) => (
        <g key={x}>
          <rect className="stall-mouth" x={x} y={y} width={w} height={w * 0.9} />
          <path className="awning" d={`M${x - 10} ${y}h${w + 20}l-8 18q-${(w + 4) / 4} 14-${(w + 4) / 2} 0q-${(w + 4) / 4} 14-${(w + 4) / 2} 0Z`} />
        </g>
      ))}
      {LAMPS.map(([x, len, k]) => (
        <g key={x}>
          <path className="cord" d={`M${x} 120V${len}`} />
          <circle className="lamp" cx={x} cy={len + 18 * k} r={60 * k} />
          <path className="shade-on" transform={`translate(${x} ${len}) scale(${k})`} d="M-22 0H22L34 30H-34Z" />
        </g>
      ))}
      {/* The car you came down in, and its folded gate. */}
      <path className="car" d="M0 0H1600V900H0ZM420 120V800H1180V120Z" fillRule="evenodd" />
      <path className="joint" d="M420 120H1180V800H420ZM0 900L420 800M1600 900L1180 800M0 0L420 120M1600 0L1180 120" />
      {[436, 464, 492, 1108, 1136, 1164].map((x) => <path key={x} className="gate" d={`M${x} 128V792`} />)}
      <path className="gate" d="M436 260l56 90-56 90 56 90-56 90M1108 260l56 90-56 90 56 90-56 90" />
      <Standing who={you} x={290} scale={0.62} move="breathe" />
    </svg>
  );
}
