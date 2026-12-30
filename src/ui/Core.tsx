/** The quantum core: a die of light. It only shows a number that has already been rolled. */
const SHARDS = [0, 60, 120, 180, 240, 300];

export function Core({ id, value, kept }: { id: string; value?: number; kept?: boolean }) {
  return (
    <svg className={`die${value === undefined ? ' idle' : ''}${kept ? ' kept' : ''}`} viewBox="-130 -130 260 260" aria-hidden="true">
      <radialGradient id={id}>
        <stop offset="0" className="core-centre" /><stop offset=".65" className="core-body" /><stop offset="1" className="core-edge" stopOpacity="0" />
      </radialGradient>
      <circle className="ring outer" r="122" />
      <circle className="ring beads" r="110" />
      <circle className="ring inner" r="96" />
      <g className="shards">{SHARDS.map((a) => <path key={a} d="M-20-60L0-78L20-60L0-52Z" transform={`rotate(${a})`} />)}</g>
      <circle className="core" r="52" fill={`url(#${id})`} />
      {value !== undefined && <text y="22">{value}</text>}
    </svg>
  );
}
