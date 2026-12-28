import { useEffect, useRef, useState } from 'react';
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
const SEEN = 'Silent footage on a loop. A door marked 7 begins to close. On the far side, two figures; one raises a hand. The picture ends before the door is shut.';

export type Variant = 'plain' | 'reposted' | 'jump';

/** The transmission, drawn. Left alone by animation (Steady signal, reduced motion) it rests on its most telling frame. */
export function Footage({ lens, variant = 'plain', frozen = false }: { lens: Lens; variant?: Variant; frozen?: boolean }) {
  const { state } = useGame();
  const [paused, setPaused] = useState(false);
  const self = useRef<HTMLElement>(null);
  const calm = frozen || state?.steady || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { box, how } = CROP[lens];
  const label = [SEEN, variant === 'reposted' && 'Words laid over it read THEY KNEW.', variant === 'jump' && 'The timecode leaps partway through.', how]
    .filter(Boolean).join(' ');

  // On a narrow screen the picture sits below the room, so bring it into view.
  useEffect(() => { if (!frozen) self.current?.scrollIntoView({ block: 'nearest' }); }, [frozen]);

  return (
    <figure ref={self} className={`footage${calm ? ' frozen' : ''}${paused ? ' paused' : ''}`}>
      <svg viewBox={box} role="img" aria-label={label}>
        <rect className="dark" x="-40" y="-40" width="480" height="480" />
        <path className="frame" d="M132 74H268L312 118V316L268 360H132L88 316V118Z" />
        <clipPath id="doorway"><path d="M140 92H260L294 126V342H106V126Z" /></clipPath>
        <g clipPath="url(#doorway)">
          <rect className="corridor" x="100" y="86" width="200" height="262" />
          <path className="floor" d="M106 342L172 270H228L294 342M172 270L150 342M228 270L250 342" />
          <g className="figure-left"><circle className="body" cx="166" cy="226" r="13" /><path className="body" d="M150 244Q166 236 182 244L178 290L184 342H171L166 300L161 342H148L154 290Z" /></g>
          <g className="figure-right">
            <circle className="body" cx="232" cy="216" r="14" />
            <path className="body" d="M214 236Q232 227 250 236L246 288L252 342H238L232 298L226 342H212L218 288Z" />
            <g className="arm"><path className="limb" d="M246 242L264 228L262 200" /><path className="fingers" d="M262 200L252 184M262 200L259 180M262 200L267 180M262 200L274 185" /></g>
          </g>
          <g className="shutter">
            <rect className="slab" x="100" y="-90" width="200" height="248" />
            <path className="rib" d="M106 -30H294M106 30H294M106 90H294" />
            <text className="seven" x="200" y="126">7</text>
            <path className="teeth" d="M112 158l16-18h14l-16 18zM142 158l16-18h14l-16 18zM172 158l16-18h14l-16 18zM202 158l16-18h14l-16 18zM232 158l16-18h14l-16 18zM262 158l16-18h14l-16 18z" />
            <path className="edge-light" d="M106 159H294" />
          </g>
        </g>
        {lens === 'witnesses' && <path className="marks" d="M50 100V50H100M300 50H350V100M350 300V350H300M100 350H50V300" />}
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
