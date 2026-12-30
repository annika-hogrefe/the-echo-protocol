/** The layers every place shares with the Atrium: far dark, pooled light, a black foreground, haze and scan lines. */

/** A fixed scatter, so each place looks the same on every visit. */
export const scatter = (i: number, by = 0.6180339887) => ((i * by) % 1 + 1) % 1;

export function Backdrop({ children }: { children?: React.ReactNode }) {
  return (
    <g data-depth="back">
      <defs>
        <linearGradient id="depth-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" className="sky-top" /><stop offset=".62" className="sky-mid" /><stop offset="1" className="sky-low" />
        </linearGradient>
        <radialGradient id="depth-glow"><stop offset="0" className="glow-light" stopOpacity=".75" /><stop offset="1" className="glow-light" stopOpacity="0" /></radialGradient>
        <radialGradient id="depth-red"><stop offset="0" className="lamp-light" stopOpacity=".55" /><stop offset="1" className="lamp-light" stopOpacity="0" /></radialGradient>
        <radialGradient id="mist-fill"><stop offset="0" className="mist-light" stopOpacity=".4" /><stop offset="1" className="mist-light" stopOpacity="0" /></radialGradient>
        <radialGradient id="shade-fill" r=".7"><stop offset=".5" className="shade-dark" stopOpacity="0" /><stop offset="1" className="shade-dark" stopOpacity=".85" /></radialGradient>
        <linearGradient id="deck-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="deck-far" /><stop offset="1" className="deck-near" /></linearGradient>
        <pattern id="scan" width="6" height="7" patternUnits="userSpaceOnUse"><rect className="scan-line" width="6" height="2" /></pattern>
      </defs>
      <rect className="sky" width="1600" height="900" />
      {children}
    </g>
  );
}

export const Glow = ({ x, y, rx, ry = rx }: { x: number; y: number; rx: number; ry?: number }) => (
  <ellipse className="far-glow" cx={x} cy={y} rx={rx} ry={ry} />
);

/** Walls closing in from both sides, run with pipes and small red lamps. */
export function Walls({ top, foot, lamps = 5 }: { top: number; foot: number; lamps?: number }) {
  return (
    <g>
      {[-1, 1].map((side) => {
        const x = (from: number) => 800 + side * from;
        const lean = foot - top;
        return (
          <g key={side}>
            <path className="side-wall" d={`M${x(800)} 0H${x(top)}L${x(foot)} 720L${x(800)} 900Z`} />
            <path className="wall-edge" d={`M${x(top)} 0L${x(foot)} 720`} />
            {([[60, 14], [120, 8], [200, 22], [310, 10]]).map(([d, w]) => (
              <g key={d}>
                <path className="pipe" d={`M${x(top + d)} -20L${x(top + d + lean)} 760`} strokeWidth={w} />
                <path className="pipe-edge" d={`M${x(top + d - w / 2)} -20L${x(top + d + lean - w / 2)} 760`} />
                {[180, 420, 640].map((y) => <rect key={y} className="collar" x={x(top + d + (lean * (y + 20)) / 780) - w} y={y} width={w * 2} height="10" />)}
              </g>
            ))}
            {Array.from({ length: lamps }, (_, i) => {
              const y = 130 + i * (520 / lamps), at = x(top + 160 + (lean * (y + 20)) / 780);
              return (
                <g key={i}>
                  <circle className="red-glow" cx={at} cy={y} r="36" style={{ animationDuration: `${5 + (i % 3)}s`, animationDelay: `${-0.9 * i}s` }} />
                  <rect className="red-lamp" x={at - 4} y={y - 9} width="8" height="18" />
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
}

/** A floor running away from you. */
export function Floor({ y, inset }: { y: number; inset: number }) {
  return (
    <g>
      <path className="floor" d={`M${inset} ${y}H${1600 - inset}L1600 900H0Z`} />
      {Array.from({ length: 15 }, (_, i) => i - 7).map((i) => <path key={i} className="seam" d={`M${800 + i * ((800 - inset) / 7)} ${y}L${800 + i * 190} 900`} />)}
      {[0.1, 0.25, 0.46, 0.76].map((k) => <path key={k} className="seam" d={`M0 ${y + (900 - y) * k}H1600`} />)}
    </g>
  );
}

/** Low banks of light on the floor: [x, y, width, height]. */
export const Mist = ({ at }: { at: number[][] }) => (
  <>{at.map(([x, y, rx, ry], i) => <ellipse key={i} className="mist" cx={x} cy={y} rx={rx} ry={ry} style={{ animationDuration: `${22 + i * 6}s` }} />)}</>
);

/** The black foreground: cables slung across the corners and whatever has grown or piled up at the edges. */
export function Front({ seed = 1 }: { seed?: number }) {
  return (
    <g data-depth="front">
      <g className="slung">
        <path d="M-20 40Q260 270 470 -20" strokeWidth="16" /><path d="M-20 130Q180 300 300 -20" strokeWidth="7" />
        <path d="M1120 -20Q1350 260 1620 90" strokeWidth="18" /><path d="M1280 -20Q1400 180 1620 210" strokeWidth="7" />
        <path d={`M150 180v${60 + seed * 14}M1440 150v${90 + seed * 9}`} strokeWidth="3" />
      </g>
      {Array.from({ length: 44 }, (_, i) => {
        const x = (i % 2 ? 1430 : -10) + scatter(i + seed) * 180, high = 50 + scatter(i + seed, 0.7548776662) * 120, lean = scatter(i + seed, 0.5698402910) * 70 - 35;
        return <path key={i} className="tuft" d={`M${x - 9} 910Q${x + lean / 3} ${900 - high * 0.6} ${x + lean} ${900 - high}Q${x + 6} ${900 - high * 0.5} ${x + 9} 910Z`} />;
      })}
    </g>
  );
}

/** Last of all: the dark at the edges, drifting specks and the visor's scan lines. */
export function Finish() {
  return (
    <>
      <rect className="shade" width="1600" height="900" />
      {Array.from({ length: 28 }, (_, i) => (
        <circle key={i} className="mote" cx={scatter(i + 1, 0.7548776662) * 1600} cy={120 + scatter(i + 1, 0.5698402910) * 640} r={1 + scatter(i + 1) * 2.4}
          style={{ animationDuration: `${15 + (i % 9) * 2}s`, animationDelay: `${-i * 1.3}s` }} />
      ))}
      <rect className="scan" width="1600" height="900" />
    </>
  );
}
