import type { Stage } from '../engine/rumour';
import type { ClassId } from '../engine/types';
import { Standing, useWalk, Walker } from './Standing';

/** Where you stand, and where you walk to for each thing at the wall. */
const HOME = 800;
const SPOTS: Record<string, { x: number; faces: number }> = {
  slips: { x: 640, faces: 420 }, oru: { x: 1050, faces: 1280 },
};
/** Columns of slips up the back of the shaft; the further up, the smaller. */
const ROWS = [[60, .55], [120, .65], [190, .75], [270, .85], [360, .95], [460, 1], [560, 1.05]];
const COLUMNS = [-3, -2, -1, 0, 1, 2, 3];

const Slip = ({ x, y, k, tilt = 0 }: { x: number; y: number; k: number; tilt?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${k})`}>
    <rect className="slip" x="-34" y="-22" width="68" height="44" />
    <path className="written" d="M-24-10h48M-24 0h40M-24 10h30" />
  </g>
);

export function WallScene({ you, node, stage }: { you: ClassId; node: string | null; stage: Stage }) {
  const target = node ? SPOTS[node.split('.')[0]] : undefined;
  const { spot, walking, arrived } = useWalk(target, HOME);
  const x = (column: number, k: number) => 800 + column * 135 * k;
  return (
    <svg className="scene-art market-art wall-art" viewBox="0 0 1600 900" role="img"
      aria-label={`The relay wall, a tall service shaft covered in lit message slips. Oru stands on the right, and you, the ${you}, in front of the wall.${stage >= 2 ? ' The slips overlap and half bury the bulletin.' : ''}${stage >= 3 ? ' The bulletin has been painted over.' : ''}`}>
      <filter id="rim" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="3" dy="-2.5" stdDeviation=".8" className="rim-light" />
      </filter>
      <defs>
        <radialGradient id="shade-fill" r=".7">
          <stop offset=".5" className="shade-dark" stopOpacity="0" />
          <stop offset="1" className="shade-dark" stopOpacity=".85" />
        </radialGradient>
      </defs>
      <rect className="back" width="1600" height="900" />
      {/* The shaft narrows as it climbs. */}
      <path className="ceiling" d="M270 690L500 0H1100L1330 690Z" />
      <path className="joint" d="M270 690L500 0M1330 690L1100 0M40 900L270 690H1330L1560 900M440 180H1160M370 400H1230" />
      <ellipse className="pool" cx="800" cy="360" rx="420" ry="360" />

      {ROWS.map(([y, k], row) => COLUMNS.map((c) => <Slip key={`${row}.${c}`} x={x(c, k)} y={y} k={k} />))}

      {/* The bulletin: whole, then half buried, then painted over. */}
      <rect className="paper" x="690" y="215" width="220" height="140" />
      <text className="notice-head" x="800" y="255" textAnchor="middle">BULLETIN</text>
      <path className="pen" d="M715 285h170M715 310h150M715 335h120" />
      {stage >= 2 && <g data-layer="overlap">
        {[[716, 330, -12], [772, 352, 8], [846, 320, -6], [906, 290, 14], [660, 270, 10], [520, 190, -9], [1010, 420, 12], [590, 430, -15]].map(([sx, sy, t]) => <Slip key={`${sx}.${sy}`} x={sx} y={sy} k={1.1} tilt={t} />)}
      </g>}
      {stage >= 3 && <g data-layer="paint">
        <path className="paint" d="M676 232l250-24 6 36-240 30ZM680 292l244-10-4 34-246 22Z" />
        {[[760, 250, 9], [868, 300, -11], [820, 210, 4]].map(([sx, sy, t]) => <Slip key={sx} x={sx} y={sy} k={1} tilt={t} />)}
      </g>}
      {stage === 4 && <g data-layer="surge">
        {[[380, 520, 20], [450, 610, -18], [1180, 540, -22], [1240, 640, 16], [700, 640, -8], [930, 600, 19]].map(([sx, sy, t]) => <Slip key={sx} x={sx} y={sy} k={1.2} tilt={t} />)}
      </g>}

      {/* The rail where the low slips can be taken down. */}
      <g>
        <ellipse className="pool" cx="420" cy="640" rx="170" ry="130" />
        <path className="post" d="M290 660h260v10H290ZM320 670h12v70h-12ZM508 670h12v70h-12Z" />
        {[330, 420, 510].map((sx, i) => <Slip key={sx} x={sx} y={628} k={1.15} tilt={[-6, 4, -3][i]} />)}
      </g>

      <ellipse className="pool" cx="1280" cy="640" rx="200" ry="220" />
      <Standing who="oru" x={1280} scale={0.6} move="breathe" />
      <Walker you={you} spot={spot} home={HOME} walking={walking} arrived={arrived} />
      <rect className="shade" width="1600" height="900" />
    </svg>
  );
}
