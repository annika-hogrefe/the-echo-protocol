import { useEffect, useRef, useState } from 'react';
import { chapter1 } from '../../content/chapter1';
import { view } from '../../engine/lens';
import { useGame } from '../../state/GameProvider';
import { Button } from '../Button';
import { ErratumSlip } from './Errata';
import { RATINGS, RELATIONS, ROLES, ratingName } from './labels';
import { Threads } from './Threads';

export function Board({ onDone }: { onDone: () => void }) {
  const { state, lens, dispatch } = useGame();
  const [selected, setSelected] = useState<string | null>(null);
  const [picked, setPersonId] = useState('');
  const [area, setArea] = useState<HTMLDivElement | null>(null);
  const slip = useRef<HTMLDivElement>(null);
  const count = state?.board.errata.length ?? 0;
  const before = useRef(count);
  useEffect(() => {
    if (count > before.current) slip.current?.scrollIntoView({ block: 'center' });
    before.current = count;
  }, [count]);
  if (!state) return null;
  const { board, flags } = state;
  const collected = chapter1.evidence.filter((e) => board.collected.includes(e.id));
  const known = chapter1.people.filter((p) => !p.knownWith || flags[p.knownWith]);
  const personId = known.some((p) => p.id === picked) ? picked : known[0].id;
  const chosen = collected.find((e) => e.id === selected);
  const title = (id: string) => view(chapter1.evidence.find((e) => e.id === id)!.title, lens);
  const latest = board.errata.at(-1);
  const ready = flags['has-clip'] && flags['has-repost'] && flags['has-notice'] && !flags['first-pass'];

  return (
    <div className="board">
      <header className="page-head">
        <h1>Evidence board</h1>
        <p>Open an item to examine it. You can change your mind later. Changing it for a good reason counts.</p>
      </header>
      <div role="status" ref={slip}>{latest && <ErratumSlip erratum={latest} />}</div>
      <div className="board-area" ref={setArea}>
        <Threads area={area} links={board.links} layout={selected ?? ''} />
        <section aria-label="Evidence" className="cards">
          {collected.map((e) => {
            const seen = e.id in board.examined;
            return (
              <article key={e.id} className={`card${selected === e.id ? ' selected' : ''}`} data-evidence={e.id}>
                <h2>
                  <Button aria-pressed={selected === e.id}
                    onClick={() => { dispatch({ type: 'board/examine', evidenceId: e.id }); setSelected(e.id); }}>
                    {view(e.title, lens)}
                  </Button>
                </h2>
                <p>{view(e.summary, lens)}</p>
                {seen ? (
                  <>
                    {selected === e.id && <p>{e.detail}</p>}
                    <p className="origin">Origin: {e.originName}</p>
                  </>
                ) : <p className="origin">Not examined</p>}
                {board.people.filter((p) => p.evidenceId === e.id).map((p) => (
                  <p key={p.personId + p.role} className="origin">
                    {chapter1.people.find((x) => x.id === p.personId)!.name} {p.role === 'appears' ? 'appears in' : p.role} it
                  </p>
                ))}
              </article>
            );
          })}
        </section>

        <section aria-label="Claims" className="claims">
          {chapter1.claims.map((c) => {
            const rating = board.ratings[c.id]?.rating ?? 'unproven';
            const links = Object.entries(board.links).filter(([k]) => k.endsWith(`|${c.id}`));
            return (
              <article key={c.id} className="claim" data-claim={c.id}>
                <h2>{c.text}</h2>
                <div role="group" aria-label={c.text} className="ratings">
                  {RATINGS.map(([value, label]) => (
                    <Button key={value} aria-pressed={rating === value}
                      onClick={() => dispatch({ type: 'board/rate', claimId: c.id, rating: value })}>{label}</Button>
                  ))}
                </div>
                {chosen && (
                  <div role="group" aria-label={`Link to: ${c.text}`} className="linker">
                    <span>{view(chosen.title, lens)}:</span>
                    {RELATIONS.map(([value, label]) => (
                      <Button key={value} aria-pressed={board.links[`${chosen.id}|${c.id}`] === value}
                        onClick={() => dispatch({ type: 'board/link', evidenceId: chosen.id, claimId: c.id, relation: value })}>{label}</Button>
                    ))}
                  </div>
                )}
                <ul>
                  {links.map(([key, relation]) => (
                    <li key={key} className={relation}>{title(key.split('|')[0])}: {RELATIONS.find(([r]) => r === relation)![1]}</li>
                  ))}
                </ul>
                <span className="sr-only">Currently {ratingName(rating)}</span>
              </article>
            );
          })}
        </section>
      </div>

      {chosen && (
        <div role="group" aria-label="Connect a person" className="people">
          <h2>Connect a person to “{view(chosen.title, lens)}”</h2>
          <label>Person{' '}
            <select aria-label="Person" value={personId} onChange={(e) => setPersonId(e.target.value)}>
              {known.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
          {ROLES.map(([role, label]) => (
            <Button key={role} onClick={() => dispatch({ type: 'board/connect', personId, evidenceId: chosen.id, role })}>{label}</Button>
          ))}
        </div>
      )}

      {ready && (
        <Button className="done primary" onClick={() => {
          dispatch({ type: 'choose', choiceId: 'board.done', effects: [{ type: 'flag', flag: 'first-pass' }], next: null });
          onDone();
        }}>Done for now</Button>
      )}
    </div>
  );
}
