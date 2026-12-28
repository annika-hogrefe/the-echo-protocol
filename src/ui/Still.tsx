import { useEffect, useState } from 'react';
import type { Lens } from '../engine/types';
import { Button } from './Button';
import { Placeholder } from './Placeholder';

const CAPTIONS = ['A corridor. Door 7, open.', 'The door begins to move.', 'Two figures on the far side.', 'One raises a hand.', 'The picture ends.'];
const CROP: Record<Lens, string> = {
  mixed: 'transmission still, Door 7 closing, two figures',
  harmony: 'the same still, cropped to the door seal',
  frequency: 'the same still, blown up on the raised hand',
  witnesses: 'the same still, uncropped, frame edges marked',
};

export function Still({ lens, still }: { lens: Lens; still: boolean }) {
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const moving = !paused && !still && !reduced;

  useEffect(() => {
    if (!moving) return;
    const timer = setInterval(() => setAt((i) => (i + 1) % CAPTIONS.length), 2600);
    return () => clearInterval(timer);
  }, [moving]);

  return (
    <figure className="still">
      <Placeholder label={CROP[lens]} className="still-frame" />
      <figcaption>
        {still || reduced ? CAPTIONS.join(' ') : CAPTIONS[at]}
      </figcaption>
      {!still && !reduced && (
        <Button className="quiet" onClick={() => setPaused(!paused)}>{paused ? 'Play captions' : 'Pause captions'}</Button>
      )}
      {!still && !reduced && <details><summary>Read all captions</summary><p>{CAPTIONS.join(' ')}</p></details>}
    </figure>
  );
}
