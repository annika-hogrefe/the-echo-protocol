import type { Stage } from '../engine/rumour';
import type { ClassId } from '../engine/types';
import { Backdrop, Finish, Front, Glow, Mist, Walls } from './Depth';
import { Standing, useWalk, Walker } from './Standing';

/** Where you stand, and where you walk to for each thing in the market. */
const HOME = 640;
const SPOTS: Record<string, { x: number; faces: number }> = {
  tam: { x: 600, faces: 330 }, dessa: { x: 1070, faces: 1290 }, recorder: { x: 850, faces: 970 },
};
/** Hanging lamps: [x, length of cord, size, seconds to sway]. Some go out once the shutters come down. */
const LAMPS = [[150, 270, 1.3, 7], [330, 190, 1, 9], [520, 250, .8, 8], [640, 170, .6, 11], [960, 180, .6, 10],
  [1100, 260, .8, 9], [1290, 180, 1, 12], [1470, 280, 1.3, 8]];
const OUT = [1, 3, 5, 7];
/** Stalls, nearer ones larger: [x, top, width, height]. */
const STALLS = [[40, 430, 250, 300], [330, 480, 170, 190], [540, 505, 110, 130], [950, 505, 110, 130], [1105, 480, 170, 190], [1320, 430, 250, 300]];

/** A small far-off person: feet at (x, y). */
export const Far = ({ x, y, k = 1 }: { x: number; y: number; k?: number }) => (
  <path className="far" transform={`translate(${x} ${y}) scale(${k})`} d="M-14 0L-18-48Q-16-70 0-70Q16-70 18-48L14 0H6L2-30H-2L-6 0ZM0-74a11 11 0 1 0 .1 0Z" />
);

export function MarketScene({ you, node, stage }: { you: ClassId; node: string | null; stage: Stage }) {
  const target = node ? SPOTS[node.split('.')[0]] : undefined;
  const { spot, walking, arrived } = useWalk(target, HOME);
  const shut = stage >= 3;
  return (
    <svg className="scene-art market-art stall-art" viewBox="0 0 1600 900" role="img"
      aria-label={`The Undercurrent market, low and wide, under hanging lamps, with Door 12 shut at the far end. Tam the porter stands on the left, Dessa the trader on the right, a recording instrument beside the door, and you, the ${you}, between them.${stage >= 2 ? ' A queue has formed.' : ''}${shut ? ' Stall shutters are down.' : ''}`}>
      <filter id="rim" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="3" dy="-2.5" stdDeviation=".8" className="rim-light" />
      </filter>
      {/* A low ceiling and a floor running away to the door. */}
      <Backdrop>
        <Glow x={800} y={470} rx={620} ry={420} />
        <path className="ceiling" d="M0 0H1600V150L1060 330H540L0 150Z" />
        {[[40, 24, 300], [190, 16, 250], [330, 10, 196]].map(([x, wide, y]) => (
          <path key={x} className="girder" strokeWidth={wide} d={`M${x * 1.5} ${y - 190}H${1600 - x * 1.5}`} />
        ))}
        <path className="slack" d="M0 90Q400 260 800 150T1600 90M0 40Q500 190 900 90T1600 130M300 0Q420 250 540 330M1300 0Q1180 250 1060 330" />
        <Walls top={760} foot={780} lamps={3} />
        <path d="M0 900L540 640H1060L1600 900Z" fill="url(#deck-fill)" />
        <path className="joint" d="M540 330V640M1060 330V640M0 900L540 640M1600 900L1060 640M440 900L690 640M1160 900L910 640M0 150L540 330M1600 150L1060 330" />
        {[0.22, 0.5, 0.8].map((k) => <path key={k} className="seam" d={`M${540 - 540 * k} ${640 + 260 * k}H${1060 + 540 * k}`} />)}
        {/* Far stalls and their lights, deeper in the deck. */}
        {[560, 610, 990, 1040].map((x, i) => <g key={x}><Glow x={x} y={520} rx={50} /><path className="awning" d={`M${x - 26} ${500 + (i % 2) * 12}h52l-6 16h-40Z`} /></g>)}
      </Backdrop>

      {/* Door 12 */}
      <ellipse className="pool" cx="800" cy="500" rx="260" ry="230" />
      <path className="door-frame" d="M690 640V390Q690 344 740 344H860Q910 344 910 390V640Z" />
      <path className="door" d="M712 640V398Q712 366 748 366H852Q888 366 888 398V640Z" />
      <path className="joint" d="M800 366V640M712 500H888" />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} className="hazard" d={`M${716 + i * 30} 626l14-22h14l-14 22Z`} />)}
      {[380, 440, 560, 610].flatMap((y) => [724, 876].map((x) => <circle key={`${x}-${y}`} className="rivet" cx={x} cy={y} r="4" />))}
      <text className="sign" x="800" y="470" textAnchor="middle">12</text>

      {STALLS.map(([x, y, w, h], i) => (
        <g key={x}>
          <rect className="stall-mouth" x={x} y={y} width={w} height={h} />
          {shut
            ? <g data-layer={i === 0 ? 'shutters' : undefined}>
                <rect className="shutter" x={x} y={y} width={w} height={h - 24} />
                {[1, 2, 3, 4, 5].map((n) => <path key={n} className="slat" d={`M${x} ${y + (n * (h - 24)) / 6}h${w}`} />)}
              </g>
            : <path className="goods" d={`M${x + w * .1} ${y + h - 20}h${w * .22}v${-h * .18}h${-w * .22}ZM${x + w * .42} ${y + h - 20}l${w * .1} ${-h * .3}l${w * .1} ${h * .3}ZM${x + w * .7} ${y + h - 20}h${w * .2}v${-h * .12}h${-w * .2}Z`} />}
          <path className="awning" d={`M${x - 16} ${y}h${w + 32}l-10 26q-${(w + 12) / 6} 18-${(w + 12) / 3} 0q-${(w + 12) / 6} 18-${(w + 12) / 3} 0q-${(w + 12) / 6} 18-${(w + 12) / 3} 0Z`} />
        </g>
      ))}

      {/* Sacks and crates left out between the stalls. */}
      {[[60, 760, 1.2], [420, 700, .8], [1180, 700, .8], [1500, 770, 1.2]].map(([x, y, k]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <path className="crate" d="M-60 0v-52h70V0ZM14 0v-34h46V0Z" />
          <path className="crate-line" d="M-60-52l70 52M10-52l-70 52M14-34l46 34" />
          <path className="sack" d="M-34-52q-6-34 24-34q30 2 22 34Z" />
        </g>
      ))}
      {stage >= 2 && <g data-layer="queue">{[718, 754, 788, 820, 850].map((x, i) => <Far key={x} x={x} y={688 - i * 10} k={1.3 - i * .1} />)}</g>}
      {shut && <g data-layer="bedding">
        {[1062, 1128].map((x, i) => (
          <g key={x}>
            <Far x={x} y={700 - i * 24} k={1.25} />
            <path className="bundle" d={`M${x - 34} ${604 - i * 24}q4-28 36-26q34 2 32 28q-34 12-68-2ZM${x - 12} ${578 - i * 24}l8 34M${x + 14} ${579 - i * 24}l-4 34`} />
          </g>
        ))}
        {[1452, 1492, 1530].map((x) => <Far key={x} x={x} y={690} k={1.2} />)}
      </g>}
      {stage === 4 && <g data-layer="frame"><path className="joint frame-carried" d="M700 590l190-40M710 640l190-40M730 584l12 50M856 558l12 50" /><Far x={700} y={670} /><Far x={900} y={630} /></g>}

      {LAMPS.map(([x, len, k, s], i) => (
        <g key={x} className="swing" style={{ transformOrigin: `${x}px 60px`, animationDuration: `${s}s` }}>
          <path className="cord" d={`M${x} 40V${len}`} />
          {!(shut && OUT.includes(i)) && <circle className="lamp" cx={x} cy={len + 18 * k} r={70 * k} />}
          <path className={shut && OUT.includes(i) ? 'shade-off' : 'shade-on'} transform={`translate(${x} ${len}) scale(${k})`} d="M-22 0H22L34 30H-34Z" />
        </g>
      ))}

      {/* The recorder: a sealed drum on a post, two pens. */}
      <g>
        <ellipse className="pool" cx="970" cy="580" rx="90" ry="140" />
        <path className="post" d="M964 640h12v70h-12ZM940 706h60v10h-60Z" />
        <rect className="case" x="926" y="520" width="88" height="124" />
        <rect className="paper" x="940" y="540" width="60" height="66" />
        <path className="pen" d="M944 558h22v-9h4v9h26M944 588h52" />
        <path className="paper" d="M962 644h18l4 34-18 4Z" />
      </g>

      <ellipse className="pool" cx="330" cy="690" rx="220" ry="150" />
      <ellipse className="pool" cx="1290" cy="660" rx="190" ry="200" />
      <Standing who="tam" x={330} scale={0.6} move="sway" />
      <Walker you={you} spot={spot} home={HOME} walking={walking} arrived={arrived} />
      <Standing who="dessa" x={1290} scale={0.55} move="breathe" />
      <Mist at={[[330, 800, 420, 66], [1240, 820, 480, 76], [800, 690, 280, 40]]} />
      <Front seed={3} />
      <Finish />
    </svg>
  );
}
