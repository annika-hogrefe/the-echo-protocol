import { chapter1 } from '../content/chapter1';
import { view } from '../engine/lens';
import { useGame } from '../state/GameProvider';
import { Button } from './Button';

/** Never fewer slots than this, and no more than are needed, so the tray doesn't give away how much there is to find. */
const SLOTS = 4;

export function EvidenceTray({ onOpen }: { onOpen: () => void }) {
  const { state, lens } = useGame();
  if (!state) return null;
  const held = state.board.collected.flatMap((id) => chapter1.evidence.find((e) => e.id === id) ?? []);
  return (
    <section className="tray" aria-labelledby="tray-title">
      <h2 id="tray-title">Evidence held</h2>
      <ul>
        {held.map((e) => (
          <li key={e.id}>
            {/* A roll on screen has to be finished before leaving it. */}
            <Button className="slot" disabled={state.lastCheck !== null} onClick={onOpen}>
              <span>{view(e.title, lens)}</span><span className="origin">{e.originName}</span>
            </Button>
          </li>
        ))}
        {Array.from({ length: Math.max(0, SLOTS - held.length) }, (_, i) => <li key={i} className="slot empty">Empty</li>)}
      </ul>
    </section>
  );
}
