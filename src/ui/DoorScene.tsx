import type { Stage } from '../engine/rumour';
import type { ClassId } from '../engine/types';
import { Backdrop, Finish, Floor, Front, Glow, Mist, Walls } from './Depth';
import { Standing } from './Standing';

/** How many people are at the door at each stage. */
const CROWD: Record<Stage, number> = { 1: 5, 2: 9, 3: 17, 4: 27 };

/** One of the crowd, seen from behind: a head clear above the shoulders. */
const Back = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle className="far" cy="-82" r="13" />
    <path className="far" d="M-16 0L-20-46Q-18-66 0-66Q18-66 20-46L16 0H5L2-28H-2L-5 0Z" />
  </g>
);

export function DoorScene({ you, stage }: { you: ClassId; stage: Stage }) {
  return (
    <svg className="scene-art market-art door-art" viewBox="0 0 1600 900" role="img"
      aria-label={`Door 12, shut, with ${stage >= 3 ? 'a deep crowd' : 'people waiting'} in front of it and a posting deck beside it. You, the ${you}, stand at the deck.${stage === 4 ? ' Someone is carrying a stall frame.' : ''}`}>
      <filter id="rim" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="3" dy="-2.5" stdDeviation=".8" className="rim-light" />
      </filter>
      <Backdrop>
        <Glow x={800} y={400} rx={700} ry={460} />
        <path className="ceiling" d="M0 0H1600V90L1180 230H420L0 90Z" />
        <path className="joint" d="M420 230V660M1180 230V660M0 90L420 230M1600 90L1180 230" />
        <Walls top={640} foot={660} lamps={5} />
        <Floor y={660} inset={420} />
        {/* Frame within frame, as round Door 7. */}
        {[0, 1, 2].map((i) => {
          const x = 470 + i * 28, y = 150 + i * 26;
          return <path key={i} className="hoop" strokeWidth={5 - i} d={`M${x} 660V${y + 90}L${x + 90} ${y}H${1600 - x - 90}L${1600 - x} ${y + 90}V660`} />;
        })}
      </Backdrop>
      <path className="door-frame" d="M560 660V300Q560 230 640 230H960Q1040 230 1040 300V660Z" />
      <path className="door" d="M592 660V312Q592 262 650 262H950Q1008 262 1008 312V660Z" />
      <path className="joint" d="M800 262V660M592 460H1008M592 560H1008" />
      {Array.from({ length: 12 }, (_, i) => <path key={i} className="hazard" d={`M${600 + i * 34} 592l16-24h16l-16 24Z`} />)}
      {[300, 370, 440, 510].flatMap((y) => [612, 988].map((x) => <circle key={`${x}-${y}`} className="rivet" cx={x} cy={y} r="5" />))}
      <rect className="case" x="754" y="372" width="92" height="70" />
      <text className="sign" x="800" y="428" textAnchor="middle">12</text>
      {/* The posting deck. */}
      <path className="post" d="M1128 640h16v90h-16Z" />
      <rect className="case" x="1076" y="530" width="120" height="116" />
      <rect className="paper" x="1092" y="548" width="88" height="64" />
      {/* Rows from the back, so nearer people stand in front. */}
      <g data-layer="crowd">
        {Array.from({ length: CROWD[stage] }, (_, i) => ({ x: 320 + ((i * 0.618034) % 1) * 740, row: Math.floor((i * 3) / CROWD[stage]) }))
          .map(({ x, row }, i) => <Back key={i} x={x} y={700 + row * 62 + (i % 2) * 12} k={1.15 + row * 0.25} />)}
      </g>
      {stage === 4 && <path className="joint frame-carried" d="M430 520l330-70M450 576l330-70M486 510l22 84M700 464l22 84" />}
      <Mist at={[[500, 830, 520, 70], [1150, 830, 420, 66]]} />
      <Standing who={you} x={1310} scale={0.55} move="breathe" />
      <Front seed={5} />
      <Finish />
    </svg>
  );
}
