import type { Stage } from '../engine/rumour';
import type { ClassId } from '../engine/types';
import { Standing, useWalk, Walker } from './Standing';

/** Where you stand, and where you walk to for each thing in the hideout. */
const HOME = 900;
const SPOTS: Record<string, { x: number; faces: number }> = {
  notice: { x: 620, faces: 360 }, deck: { x: 800, faces: 620 }, kai: { x: 1050, faces: 1250 },
};
/** Salvaged screens, hung crooked: [x, y, width, height, tilt]. */
const SCREENS = [[90, 190, 190, 130, -7], [130, 390, 150, 110, 5], [520, 150, 170, 115, 4], [720, 210, 220, 150, -3],
  [970, 130, 160, 110, 8], [1160, 250, 200, 140, -6], [1390, 160, 150, 120, 9], [1370, 370, 180, 125, -4], [560, 340, 130, 95, -9], [990, 320, 140, 100, 6]];

export function HideoutScene({ you, node, stage }: { you: ClassId; node: string | null; stage: Stage }) {
  const target = node ? SPOTS[node.split('.')[0]] : undefined;
  const { spot, walking, arrived } = useWalk(target, HOME);
  return (
    <svg className="scene-art market-art hideout-art" viewBox="0 0 1600 900" role="img"
      aria-label={`KAI’s hideout, a narrow crooked crawl space hung with salvaged screens. A station notice on the left, an audio deck on a crate, KAI on the right, and you, the ${you}, between them.${stage >= 2 ? ' The screens are full of the wall.' : ''}${stage === 4 ? ' He is packing.' : ''}`}>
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
      <path className="ceiling" d="M0 0H1600V200L1180 90L760 170L380 60L0 210Z" />
      <path className="joint" d="M0 210L380 60L760 170L1180 90L1600 200M0 720L420 660L1100 690L1600 640M380 60L420 660M1180 90L1100 690" />

      {SCREENS.map(([x, y, w, h, t], i) => (
        <g key={x + y} transform={`rotate(${t} ${x + w / 2} ${y + h / 2})`}>
          <rect className="screen" x={x} y={y} width={w} height={h} />
          {stage === 1
            ? <path className="written" d={`M${x + 16} ${y + h / 2}h${w * .3}l8-14 10 28 8-14h${w * .3}`} />
            : <path className="written" data-layer={i === 0 ? 'wall-on-screens' : undefined}
                d={Array.from({ length: stage >= 3 ? 6 : 4 }, (_, n) => `M${x + 14} ${y + 16 + n * ((h - 28) / (stage >= 3 ? 5 : 3))}h${w * (n % 2 ? .5 : .72)}`).join('')} />}
        </g>
      ))}

      {/* The station notice. */}
      <g>
        <ellipse className="pool" cx="360" cy="330" rx="150" ry="150" />
        <path className="paper" d="M290 250h140v150l-18 14-122-6Z" />
        <path className="pen" d="M310 280h100M310 306h84M310 332h96M310 358h60" />
      </g>

      {/* The deck on a crate. */}
      <g>
        <ellipse className="pool" cx="620" cy="620" rx="160" ry="120" />
        <path className="post" d="M540 640h160v96H540Z" />
        <rect className="case" x="548" y="580" width="144" height="62" />
        <circle className="paper" cx="584" cy="610" r="18" />
        <circle className="paper" cx="656" cy="610" r="18" />
        <path className="pen" d="M584 592v36M656 592v36" />
      </g>

      {stage === 4 && <g data-layer="crate">
        <path className="post" d="M1350 640h170v110h-170Z" />
        <path className="screen" d="M1370 600l60-12 12 52h-66ZM1440 610l56 4-6 30h-52Z" />
      </g>}

      <ellipse className="pool" cx="1250" cy="640" rx="190" ry="210" />
      <Standing who="kai" x={1250} scale={0.62} move="breathe" />
      <Walker you={you} spot={spot} home={HOME} walking={walking} arrived={arrived} />
      <rect className="shade" width="1600" height="900" />
    </svg>
  );
}
