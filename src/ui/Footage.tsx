import { useEffect, useId, useRef, useState } from 'react';
import type { Lens } from '../engine/types';
import { useGame } from '../state/GameProvider';
import { Button } from './Button';

/** What each lens does to the picture. A crop is always named: every distortion has a tell. */
const CROP: Record<Lens, { box: string; how?: string }> = {
  mixed: { box: '0 0 400 400' },
  harmony: { box: '140 76 120 120', how: 'Cropped to the door seal' },
  frequency: { box: '188 150 130 130', how: 'Enlarged on the raised hand' },
  witnesses: { box: '-20 -20 440 440', how: 'Uncropped, frame edges marked' },
};
const DOORWAY = 'M140 92H260L294 126V342H106V126Z';
/** Rings of the corridor, each smaller and nearer the light: [scale, opacity]. */
const RINGS = [[.82, .95], [.64, .8], [.49, .65], [.37, .5]];
const RIVETS = [-52, -6, 44, 82, 142];
const SEEN = 'Silent footage on a loop. A door marked 7 begins to close. On the far side, two figures; one raises a hand. The picture ends before the door is shut.';

export type Variant = 'plain' | 'reposted' | 'jump';

/** The transmission, drawn. Left alone by animation (Steady signal, reduced motion) it rests on its most telling frame. */
export function Footage({ lens, variant = 'plain', frozen = false }: { lens: Lens; variant?: Variant; frozen?: boolean }) {
  const { state } = useGame();
  const [paused, setPaused] = useState(false);
  const self = useRef<HTMLElement>(null);
  const calm = frozen || state?.steady || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { box, how } = CROP[lens];
  // Every copy on the page paints with its own gradients and filters.
  const id = `rec${useId().replace(/\W/g, '')}`;
  const paint = (name: string) => ({ fill: `url(#${id}-${name})` });
  const use = (name: string) => `url(#${id}-${name})`;
  const label = [SEEN, variant === 'reposted' && 'Words laid over it read THEY KNEW.', variant === 'jump' && 'The timecode leaps partway through.', how]
    .filter(Boolean).join(' ');

  // On a narrow screen the picture sits below the room, so bring it into view.
  useEffect(() => { if (!frozen) self.current?.scrollIntoView({ block: 'nearest' }); }, [frozen]);

  return (
    <figure ref={self} className={`footage${calm ? ' frozen' : ''}${paused ? ' paused' : ''}`}>
      <svg viewBox={box} role="img" aria-label={label}>
        <defs>
          <radialGradient id={`${id}-wall`}><stop offset=".25" className="s-metal" /><stop offset=".62" className="s-navy" /><stop offset="1" className="s-void" /></radialGradient>
          <radialGradient id={`${id}-far`} cx=".5" cy=".55" r=".62"><stop offset="0" className="s-white" /><stop offset=".22" className="s-pale" /><stop offset=".55" className="s-teal" /><stop offset="1" className="s-navy" /></radialGradient>
          <radialGradient id={`${id}-glow`}><stop offset="0" className="s-pale" stopOpacity=".75" /><stop offset="1" className="s-pale" stopOpacity="0" /></radialGradient>
          <radialGradient id={`${id}-warn`}><stop offset="0" className="s-coral" stopOpacity=".9" /><stop offset="1" className="s-coral" stopOpacity="0" /></radialGradient>
          <radialGradient id={`${id}-edge`}><stop offset=".55" className="s-void" stopOpacity="0" /><stop offset="1" className="s-void" /></radialGradient>
          <linearGradient id={`${id}-steel`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="s-void" /><stop offset=".45" className="s-metal" /><stop offset=".8" className="s-navy" /><stop offset="1" className="s-metal" /></linearGradient>
          <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="s-teal" stopOpacity="0" /><stop offset="1" className="s-void" stopOpacity=".92" /></linearGradient>
          <pattern id={`${id}-scan`} width="4" height="4" patternUnits="userSpaceOnUse"><rect className="line" width="4" height="1.3" /></pattern>
          {/* The same cold edge light and ragged ink the characters in the room have. */}
          <filter id={`${id}-ink`} x="-30%" y="-30%" width="160%" height="160%">
            <feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="7" />
            <feDisplacementMap in="SourceGraphic" scale="4.5" />
            <feDropShadow dx="2.4" dy="-2" stdDeviation=".7" className="rim" />
          </filter>
          <clipPath id={`${id}-door`}><path d={DOORWAY} /></clipPath>
        </defs>

        {/* The bulkhead around the door */}
        <rect x="-40" y="-40" width="480" height="480" style={paint('wall')} />
        <path className="strut" d="M-30 40L88 118M430 40L312 118M-30 400L88 316M430 400L312 316M-30 217H88M312 217H430" />
        <path className="pipe" d="M50 -30V150L72 172V262L50 284V430M350 -30V150L328 172V262L350 284V430" />
        {[[66, 150], [66, 284], [334, 150], [334, 284]].map(([x, y]) => (
          <g key={`${x}-${y}`}><circle className="beacon" cx={x} cy={y} r="24" style={paint('warn')} /><rect className="lens-cap" x={x - 3} y={y - 7} width="6" height="14" /></g>
        ))}
        <path className="frame-back" d="M128 64H272L322 114V320L272 370H128L78 320V114Z" />
        <path className="frame" d="M132 74H268L312 118V316L268 360H132L88 316V118Z" />

        <g clipPath={use('door')}>
          <rect x="100" y="86" width="200" height="262" style={paint('far')} />
          {RINGS.map(([k, o]) => <path key={k} className="ring" opacity={o} d={DOORWAY} transform={`translate(200 236) scale(${k}) translate(-200 -236)`} />)}
          <path className="floor" d="M106 342L182 268H218L294 342M182 268L146 342M194 268L180 342M206 268L220 342M218 268L254 342M150 300H250M128 321H272" />
          <rect x="100" y="270" width="200" height="78" style={paint('floor')} />
          <ellipse className="haze far" cx="200" cy="262" rx="120" ry="34" style={paint('glow')} />
          <ellipse className="shadow" cx="166" cy="342" rx="30" ry="7" /><ellipse className="shadow" cx="232" cy="342" rx="34" ry="8" />

          {/* Two adults, one a little shorter: heads about a seventh of their height, legs nearly half */}
          <g filter={use('ink')}>
            <ellipse className="body" cx="168" cy="223" rx="8" ry="9.5" />
            <path className="body" d="M164 231H172V236C180 238 186 241 186 248L181 274L183 286H153L155 274L150 248C150 241 156 238 164 236Z" />
            <path className="body" d="M153 283H167L165 314L164 342H154L157 314ZM169 283H183L179 314L182 342H172L171 314Z" />
            <path className="limb" d="M153 244L149 265L150 289M183 244L187 265L186 289" />
            <path className="trim" d="M162 238Q168 243 174 238M168 244V278" />
            <g className="figure-right">
              <ellipse className="body" cx="230" cy="209" rx="8.5" ry="10.5" />
              <path className="body" d="M226 218H234V224C242 226 249 229 249 236L244 268L247 280H213L216 268L211 236C211 229 218 226 226 224Z" />
              <path className="body" d="M213 277H229L227 312L226 342H215L218 312ZM231 277H247L242 312L245 342H234L233 312Z" />
              <path className="limb" d="M214 233L208 259L209 285" />
              <path className="trim" d="M223 227Q230 233 237 227M216 235L242 266" />
              <g className="arm">
                <path className="limb" d="M245 233L262 239L264 210" />
                <path className="fingers" d="M264 210L264 201M263 202L256 190M264 200L261 186M265 200L267 186M266 203L272 191" />
              </g>
            </g>
          </g>
          <ellipse className="haze near" cx="200" cy="330" rx="130" ry="26" style={paint('glow')} />

          <g className="shutter">
            <rect x="100" y="-90" width="200" height="248" style={paint('steel')} />
            <path className="rib" d="M106 -30H294M106 30H294M106 90H294" />
            <path className="rib-light" d="M106 -26H294M106 34H294M106 94H294" />
            <path className="panel" d="M124 -82V152M276 -82V152M170 40L182 28H218L230 40M162 144H238" />
            {RIVETS.map((y) => <g key={y}><circle className="rivet" cx="115" cy={y} r="2.6" /><circle className="rivet" cx="285" cy={y} r="2.6" /></g>)}
            <path className="plate" d="M170 92H230L238 100V132L230 140H170L162 132V100Z" />
            <text className="seven" x="200" y="132">7</text>
            <path className="band-back" d="M106 142H294V158H106Z" />
            <path className="teeth" d="M112 158l16-16h14l-16 16zM142 158l16-16h14l-16 16zM172 158l16-16h14l-16 16zM202 158l16-16h14l-16 16zM232 158l16-16h14l-16 16zM262 158l16-16h14l-16 16z" />
            <path className="edge-light" d="M106 160H294" />
            <ellipse cx="200" cy="163" rx="100" ry="9" style={paint('glow')} />
          </g>
        </g>
        <path className="lip" d={DOORWAY} />
        {lens === 'witnesses' && <path className="marks" d="M50 100V50H100M300 50H350V100M350 300V350H300M100 350H50V300" />}
        <rect x="-40" y="-40" width="480" height="480" style={paint('edge')} />
        <rect x="-40" y="-40" width="480" height="480" style={paint('scan')} />
        <g className="ends"><rect className="dark" x="-40" y="-40" width="480" height="480" /><text x="200" y="205">PICTURE ENDS</text></g>
        {variant === 'jump' && (
          <g className="strip">
            {[70, 108, 146, 222, 260, 298].map((x) => <rect key={x} className="cell" x={x} y="306" width="32" height="24" />)}
            <path className="leap" d="M184 302l10 8-12 8 12 8-8 8M214 302l-10 8 12 8-12 8 8 8" />
          </g>
        )}
      </svg>
      {variant === 'reposted' && <p className="caption-on-top" aria-hidden="true">THEY KNEW</p>}
      {(how || !calm) && (
        <figcaption>
          {how && <span className="how">{how}</span>}
          {!calm && <Button className="quiet" onClick={() => setPaused(!paused)}>{paused ? 'Play footage' : 'Pause footage'}</Button>}
        </figcaption>
      )}
    </figure>
  );
}
