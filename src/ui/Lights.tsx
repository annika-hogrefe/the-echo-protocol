/** Glows laid over the painted lamps, eclipse and door so they breathe. Drawn in the art's 1600 by 900 space. */
const LAMPS = [[158, 300], [146, 372], [134, 444], [1442, 300], [1454, 372], [1466, 444], [200, 66], [1400, 66]];

export function Lights() {
  return (
    <g>
      <radialGradient id="lamp-fill">
        <stop offset="0" className="lamp-light" stopOpacity=".85" />
        <stop offset="1" className="lamp-light" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="door-fill">
        <stop offset="0" className="door-light" stopOpacity=".5" />
        <stop offset="1" className="door-light" stopOpacity="0" />
      </radialGradient>
      {LAMPS.map(([x, y], i) => <circle key={`${x}-${y}`} className="lamp" cx={x} cy={y} r="30" style={{ animationDuration: `${4 + (i % 3)}s`, animationDelay: `${-0.9 * i}s` }} />)}
      <circle className="lamp corona" cx="800" cy="300" r="262" />
      <ellipse className="lamp doorway" cx="800" cy="385" rx="80" ry="75" />
    </g>
  );
}
