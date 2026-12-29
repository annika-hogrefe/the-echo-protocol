import { useState } from 'react';
import { CHARACTERS, SHEET, type Who } from '../art/art';
import type { ClassId } from '../engine/types';

export const GROUND = 786;
export interface Spot { x: number; faces: number }

/** Feet at (x, ground), drawn at a fraction of the sheet. */
export function Standing({ who, x, scale, move }: { who: Who; x: number; scale: number; move: 'sway' | 'breathe' | 'hover' }) {
  return (
    <g className={`alive ${move}`} style={{ transformOrigin: `${x}px ${GROUND}px` }}>
    <g data-who={who} filter="url(#rim)">
      <image href={CHARACTERS[who].url} x={x + SHEET.x * scale} y={GROUND + SHEET.y * scale}
        width={SHEET.width * scale} height={SHEET.height * scale} />
    </g>
    </g>
  );
}

/** You stay where you last walked to until you turn to something else. */
export function useWalk(target: Spot | undefined, home: number) {
  const [spot, setSpot] = useState(target ?? { x: home, faces: 0 });
  const [walking, setWalking] = useState(false);
  if (target && target !== spot) {
    setSpot(target);
    if (target.x !== spot.x) setWalking(true);
  }
  return { spot, walking, arrived: () => setWalking(false) };
}

export function Walker({ you, spot, home, walking, arrived }:
  { you: ClassId; spot: Spot; home: number; walking: boolean; arrived: () => void }) {
  return (
    // Your art faces left, so it is mirrored to face anything on the right.
    <g className={`walker${walking ? ' walking' : ''}`} style={{ transform: `translateX(${spot.x - home}px)` }}
      onTransitionEnd={(e) => { if (e.target === e.currentTarget) arrived(); }}>
      <g className="steps">
        <ellipse className="pool" cx={home} cy="690" rx="150" ry="160" />
        <g style={{ transform: spot.faces > spot.x ? 'scaleX(-1)' : undefined, transformOrigin: `${home}px ${GROUND}px` }}>
          <Standing who={you} x={home} scale={0.5} move="breathe" />
        </g>
      </g>
    </g>
  );
}
