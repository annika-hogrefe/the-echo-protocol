import { useEffect, useState } from 'react';
import { useGame } from '../state/GameProvider';
import { play } from './sound';

/**
 * Text that writes itself in. The whole passage is on the page from the start (the part not yet
 * written is only transparent), so nothing reflows and a screen reader gets all of it at once.
 */
export function Typed({ text }: { text: string }) {
  const { state } = useGame();
  const calm = state?.steady || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [at, setAt] = useState(0);
  const shown = calm ? text.length : at;

  useEffect(() => {
    if (shown >= text.length) return;
    const timer = setTimeout(() => { setAt((n) => n + 2); if (shown % 6 === 0) play('type'); }, 30);
    return () => clearTimeout(timer);
  }, [shown, text]);

  return (
    <span className="typed" onClick={() => setAt(text.length)}>
      {text.slice(0, shown)}<span className="rest">{text.slice(shown)}</span>
    </span>
  );
}
