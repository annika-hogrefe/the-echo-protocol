/** The cover: NOVA-9 from outside. Drawn in code, in a 1600 by 900 space; colours come from the stylesheet. */

/** A fixed scatter, so the sky is the same on every visit. */
const scatter = (i: number, by: number) => ((i * by) % 1 + 1) % 1;
const STARS = Array.from({ length: 260 }, (_, i) => ({
  x: scatter(i, 0.7548776662) * 2000 - 200, y: scatter(i, 0.5698402910) * 1100 - 100, r: i % 29 === 0 ? 2.6 : 0.5 + scatter(i, 0.4142135) * 1.1,
}));
/** Lit windows all the way round the station's ring, with a few dark gaps and red ones. */
const WINDOWS = Array.from({ length: 300 }, (_, i) => i).filter((i) => i % 7 !== 3 && i % 11 !== 5);
const SEVEN = { x: 1010, y: 352 };
/** Echo rings: [radius, dash, seconds for one turn]. */
const ECHOES: [number, string, number][] = [[118, '2 8', 40], [208, '14 12', 60], [322, '30 16', 90], [452, '60 24', 130]];
/** Moons: [distance from the planet, size, seconds for one orbit]. */
const MOONS: [number, number, number][] = [[340, 17, 36], [470, 8, 64]];
/** Marks on the planet's surface, repeated once so it can turn without a seam: [x, y, width, height]. */
const SURFACE = [[30, -150, 120, 20], [190, -70, 70, 34], [320, -130, 90, 14], [90, 20, 170, 24], [380, 40, 80, 40], [20, 110, 100, 16], [250, 140, 140, 18], [440, -40, 46, 20]];

/** A ragged shape round (cx, cy), the same every time for the same seed. */
const coast = (cx: number, cy: number, rx: number, ry: number, seed: number) =>
  `M${Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2, k = 0.6 + scatter(seed + i, 0.6180339887) * 0.7;
    return `${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`;
  }).join('L')}Z`;

export function CoverArt() {
  return (
    <svg className="cover-art" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="nebula"><stop offset="0" className="nebula-light" stopOpacity=".6" /><stop offset="1" className="nebula-light" stopOpacity="0" /></radialGradient>
        <radialGradient id="atmosphere"><stop offset=".84" className="atmosphere-light" /><stop offset="1" className="atmosphere-edge" stopOpacity="0" /></radialGradient>
        <clipPath id="globe"><circle cx="1292" cy="158" r="242" /></clipPath>
      </defs>
      <rect className="space" width="1600" height="900" />
      <ellipse className="nebula" cx="1150" cy="200" rx="760" ry="520" />
      <g className="sky-turn">{STARS.map((s, i) => <circle key={i} className="star" cx={s.x} cy={s.y} r={s.r} />)}</g>

      <circle className="atmosphere" cx="1330" cy="180" r="250" />
      <circle className="globe" cx="1292" cy="158" r="242" />
      <g clipPath="url(#globe)">
        <g className="planet-turn">
          {[0, 500].map((shift) => SURFACE.map(([x, y, w, h]) => <path key={`${shift}.${x}`} className="land" d={coast(shift + 1050 + x + w / 2, 158 + y, w / 2, h / 2, x)} />))}
        </g>
      </g>
      {MOONS.map(([far, size, seconds]) => (
        <g key={far} transform="translate(1292 158) rotate(-14) scale(1 .34)">
          <g className="moon" style={{ animationDuration: `${seconds}s`, animationDelay: `${-seconds / 3}s` }}>
            {/* turned back and stretched again, so the moon stays round on its flat orbit */}
            <g transform={`translate(${far} 0)`}>
              <g className="moon-face" style={{ animationDuration: `${seconds}s`, animationDelay: `${-seconds / 3}s` }}>
                <circle className="moon-body" r={size} transform="scale(1 2.94)" />
              </g>
            </g>
          </g>
        </g>
      ))}

      {/* The station's ring, seen at a slant and turning. */}
      <g transform="translate(1080 900) scale(1 .737)">
        <circle className="hull" r="760" />
        <circle className="hull-edge" r="793" />
        <circle className="hull-edge" r="727" />
        <g className="ring-turn">
          {WINDOWS.map((i) => <rect key={i} className={i % 23 === 0 ? 'window alarm' : 'window'} x="-4" y="-772" width="8" height="24" transform={`rotate(${i * 1.2})`} style={{ opacity: 0.35 + scatter(i, 0.381966) * 0.65 }} />)}
          {Array.from({ length: 40 }, (_, i) => <path key={i} className="rib" d="M0-793V-727" transform={`rotate(${i * 9 + 4})`} />)}
        </g>
      </g>

      {ECHOES.map(([r, dash, seconds], i) => (
        <circle key={r} className="echo-ring" cx={SEVEN.x} cy={SEVEN.y} r={r} strokeDasharray={dash}
          style={{ animationDuration: `${seconds}s`, animationDirection: i % 2 ? 'reverse' : 'normal', opacity: 0.6 - i * 0.12 }} />
      ))}
      <g className="door-seven">
        <circle className="badge" cx={SEVEN.x} cy={SEVEN.y} r="58" />
        <text x={SEVEN.x} y={SEVEN.y + 20} textAnchor="middle">7</text>
      </g>
    </svg>
  );
}
