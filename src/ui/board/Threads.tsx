import { useLayoutEffect, useState, type RefObject } from 'react';
import type { Relation } from '../../engine/board';

interface Line { key: string; d: string; relation: Relation }

/** Drawn threads between cards and claims. The same links are also listed as text under each claim. */
export function Threads({ area, links, layout }: { area: RefObject<HTMLDivElement | null>; links: Record<string, Relation>; layout: string }) {
  const [lines, setLines] = useState<Line[]>([]);

  useLayoutEffect(() => {
    const root = area.current;
    if (!root) return;
    const draw = () => {
      const base = root.getBoundingClientRect();
      const next: Line[] = [];
      for (const [key, relation] of Object.entries(links)) {
        const [evidenceId, claimId] = key.split('|');
        const from = root.querySelector(`[data-evidence="${evidenceId}"]`)?.getBoundingClientRect();
        const to = root.querySelector(`[data-claim="${claimId}"]`)?.getBoundingClientRect();
        if (!from || !to) continue;
        const x1 = from.right - base.left, y1 = from.top + from.height / 2 - base.top;
        const x2 = to.left - base.left, y2 = to.top + 24 - base.top;
        const mid = (x1 + x2) / 2;
        next.push({ key, relation, d: `M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}` });
      }
      setLines(next);
    };
    draw();
    const watch = new ResizeObserver(draw);
    watch.observe(root);
    return () => watch.disconnect();
  }, [area, links, layout]);

  return (
    <svg className="threads" aria-hidden="true">
      {lines.map((l) => <path key={l.key} d={l.d} className={l.relation} />)}
    </svg>
  );
}
