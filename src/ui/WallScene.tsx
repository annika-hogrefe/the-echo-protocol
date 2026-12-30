import type { Stage } from '../engine/rumour';
import type { ClassId } from '../engine/types';
import { Backdrop, Finish, Floor, Front, Glow, Mist, scatter, Walls } from './Depth';
import { Standing, useWalk, Walker } from './Standing';

/** Where you stand, and where you walk to for each thing at the wall. */
const HOME = 800;
const SPOTS: Record<string, { x: number; faces: number }> = {
  slips: { x: 640, faces: 420 }, oru: { x: 1050, faces: 1280 },
};
/** Columns of slips up the back of the shaft; the further up, the smaller. */
const ROWS = [[60, .55], [120, .65], [190, .75], [270, .85], [360, .95], [460, 1], [560, 1.05]];
const COLUMNS = [-3, -2, -1, 0, 1, 2, 3];

/** A paper slip, pinned, one corner curling. A few are pale enough to catch the eye. */
const Slip = ({ x, y, k, tilt = 0, pale }: { x: number; y: number; k: number; tilt?: number; pale?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${k})`}>
    <path className={pale ? 'slip pale' : 'slip'} d="M-34-22L33-24L35 14L24 24L-35 21Z" />
    <path className="curl" d="M35 14L24 24L25 13Z" />
    <path className="written" d="M-24-11h42M-24-3h50M-24 5h36M-24 13h28" />
    <circle className="pin" cy="-23" r="3.5" />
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
      <Backdrop>
        <Glow x={800} y={90} rx={560} ry={420} />
        {/* The shaft is ribbed all the way up. */}
        {Array.from({ length: 9 }, (_, i) => {
          const y = 40 + i * i * 8 + i * 14, half = 280 + i * 70;
          return <path key={i} className="hoop" d={`M${800 - half} ${y + 30}Q800 ${y - 34} ${800 + half} ${y + 30}`} strokeWidth={2 + i * 0.7} opacity={0.25 + i * 0.07} />;
        })}
        <Walls top={330} foot={560} lamps={6} />
        <Floor y={720} inset={240} />
      </Backdrop>

      {ROWS.map(([y, k], row) => {
        const half = 3.6 * 118 * k;
        return (
          <g key={y}>
            <path className="wire" d={`M${800 - half} ${y - 26 * k}Q800 ${y - 12 * k} ${800 + half} ${y - 26 * k}`} />
            {COLUMNS.map((c) => {
              const n = row * 7 + c + 4;
              return <Slip key={c} x={x(c, k) + scatter(n) * 24 - 12} y={y + scatter(n, 0.7548776662) * 14 - 7 - Math.abs(c) * 3}
                k={k * (0.8 + scatter(n, 0.5698402910) * 0.4)} tilt={scatter(n, 0.381966) * 16 - 8} pale={scatter(n, 0.4142135) < 0.09} />;
            })}
          </g>
        );
      })}

      <ellipse className="halo" cx="800" cy="290" rx="260" ry="200" />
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
        {[330, 420, 510].map((sx, i) => <Slip key={sx} x={sx} y={628} k={1.2} tilt={[-7, 4, -3][i]} pale={i === 1} />)}
      </g>

      <ellipse className="pool" cx="1280" cy="640" rx="200" ry="220" />
      <Standing who="oru" x={1280} scale={0.6} move="breathe" />
      <Walker you={you} spot={spot} home={HOME} walking={walking} arrived={arrived} />
      <Mist at={[[360, 790, 420, 70], [1180, 800, 520, 80]]} />
      <Front seed={2} />
      <Finish />
    </svg>
  );
}
