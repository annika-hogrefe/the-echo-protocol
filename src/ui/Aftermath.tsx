import { useEffect, useRef } from 'react';
import { overreached, postsOf } from '../engine/notice';
import { useGame } from '../state/GameProvider';
import { Button } from './Button';
import { HEADINGS } from './Door';
import { Figure } from './Figure';

/** What your notice did, and only now which lines said more than you could show. */
export function Aftermath({ onBoard }: { onBoard: () => void }) {
  const { state, story } = useGame();
  const top = useRef<HTMLElement>(null);
  useEffect(() => top.current?.focus(), []);
  const notice = state!.notice!;
  const text = story.aftermath!;
  const posts = postsOf(notice);
  const over = overreached(posts);
  const tam = posts.some((p) => (p.statement === 'closed' || p.statement === 'noAlarm') && p.heading === 'contradicted');
  const nothing = posts.every((p) => p.heading === 'assumed' || p.heading === 'unknown');
  return (
    <>
      <section className="happened" ref={top} tabIndex={-1} aria-labelledby="happened-title">
        <h2 id="happened-title">What happened</h2>
        <p>{text.result[notice.result!]}</p>
        {over.length > 0 && (
          <div>
            <p>{text.overreach}</p>
            <ul>{posts.filter((p) => over.includes(p.statement)).map((p) => (
              <li key={p.statement}>{HEADINGS[p.heading]}: {p.statement !== 'insufficient' && story.door!.statements[p.statement].text}</li>
            ))}</ul>
          </div>
        )}
        {tam && <p>{text.tam}</p>}
        {nothing && <p>{text.nothing}</p>}
        {notice.names === 'all' && <p>{text.all}</p>}
        {notice.names === 'ilen' && (
          <div className="answer">
            <Figure who="oru" size={96} />
            <p>{text.ilen}</p>
            <p><q>{text.oru}</q></p>
          </div>
        )}
        <Button onClick={onBoard}>Open the evidence board</Button>
      </section>
      <section className="answer signal" aria-label="A message">
        <Figure who="sol" size={96} />
        <p><q>{text.sol}</q></p>
      </section>
      <p className="muted">Chapter 3 is still being made.</p>
    </>
  );
}
