import { useEffect, useRef, useState } from 'react';
import type { EvidenceDef } from '../../content/types';
import type { Relation } from '../../engine/board';
import { view } from '../../engine/lens';
import { useGame } from '../../state/GameProvider';
import { Button } from '../Button';
import { ErratumSlip } from './Errata';
import { RATINGS, RELATIONS, ROLES, ratingName } from './labels';

/** One claim at a time: what you have placed stands in three columns, the rest waits underneath. */
export function Board({ onDone }: { onDone: () => void }) {
  const { state, lens, story, dispatch } = useGame();
  const [selected, setSelected] = useState<string | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const [picked, setPersonId] = useState('');
  const slip = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const places = useRef<HTMLDivElement>(null);
  const count = state?.board.errata.length ?? 0;
  const before = useRef(count);
  useEffect(() => {
    if (count > before.current) slip.current?.scrollIntoView({ block: 'center' });
    before.current = count;
  }, [count]);
  // Stacked on a small screen, the details can be far below what was pressed.
  useEffect(() => { if (selected) panel.current?.scrollIntoView({ block: 'nearest' }); }, [selected]);
  if (!state) return null;
  const { board, flags } = state;
  const collected = story.evidence.filter((e) => board.collected.includes(e.id));
  const known = story.people.filter((p) => !p.knownWith || flags[p.knownWith]);
  const personId = known.some((p) => p.id === picked) ? picked : known[0].id;
  const chosen = collected.find((e) => e.id === selected);
  const claim = story.claims.find((c) => c.id === (shown ?? story.openingClaim)) ?? story.claims[0];
  const rating = board.ratings[claim.id]?.rating ?? 'unproven';
  const placed = (claimId: string, relation?: Relation) => collected.filter((e) => {
    const at = board.links[`${e.id}|${claimId}`];
    return at && (!relation || at === relation);
  });
  const latest = board.errata.at(-1);
  const ready = flags['has-clip'] && flags['has-repost'] && flags['has-notice'] && !flags['first-pass'];
  const here = chosen && board.links[`${chosen.id}|${claim.id}`];
  const connected = (evidenceId: string) => board.people.filter((p) => p.evidenceId === evidenceId).map((p) => (
    <p key={p.personId + p.role} className="origin">
      {story.people.find((x) => x.id === p.personId)!.name} {p.role === 'appears' ? 'appears in' : p.role} it
    </p>
  ));
  const item = (e: EvidenceDef) => (
    <li key={e.id} className={`card${selected === e.id ? ' selected' : ''}`} data-evidence={e.id}>
      <Button aria-pressed={selected === e.id} aria-describedby={`about-${e.id}`}
        onClick={() => { dispatch({ type: 'board/examine', evidenceId: e.id }); setSelected(e.id); }}>
        {view(e.title, lens)}
      </Button>
      <div id={`about-${e.id}`}>
        <p>{view(e.summary, lens)}</p>
        {/* Once chosen, the origin is read in the panel beside it. */}
        {selected !== e.id && <p className="origin">{e.id in board.examined ? `Origin: ${e.originName}` : 'Not examined'}</p>}
        {connected(e.id)}
      </div>
    </li>
  );
  const loose = collected.filter((e) => !board.links[`${e.id}|${claim.id}`]);

  return (
    <div className="board">
      <header className="page-head">
        <h1>Evidence board</h1>
        <p>Open an item to examine it. You can change your mind later. Changing it for a good reason counts.</p>
      </header>
      <div role="status" ref={slip}>{latest && <ErratumSlip erratum={latest} />}</div>

      <div className="claim-tabs" role="group" aria-label="Claims">
        {story.claims.map((c) => (
          <Button key={c.id} aria-pressed={c.id === claim.id} onClick={() => setShown(c.id)}>
            <strong>{c.text}</strong>
            <span>{ratingName(board.ratings[c.id]?.rating ?? 'unproven')} · {placed(c.id).length} placed</span>
          </Button>
        ))}
      </div>

      <div className="board-area">
        <div className="claim-desk" data-claim={claim.id}>
          <div role="group" aria-label={claim.text} className="ratings">
            <span aria-hidden="true">How sure are you?</span>
            {RATINGS.map(([value, label]) => (
              <Button key={value} aria-pressed={rating === value}
                onClick={() => dispatch({ type: 'board/rate', claimId: claim.id, rating: value })}>{label}</Button>
            ))}
          </div>
          <div className="columns">
            {RELATIONS.map(([relation, label]) => (
              <section key={relation} aria-label={label} className={`column ${relation}`}>
                <h2>{label}</h2>
                <ul>{placed(claim.id, relation).map(item)}</ul>
              </section>
            ))}
          </div>
          <section aria-label="Not placed against this claim" className="loose">
            <h2>Not placed against this claim</h2>
            <ul>{loose.map(item)}</ul>
          </section>
        </div>

        <aside ref={panel} className="chosen" aria-label="Selected evidence">
          {chosen ? (
            <>
              <h2>{view(chosen.title, lens)}</h2>
              <p>{chosen.detail}</p>
              <p className="origin">Origin: {chosen.originName}</p>
              <div role="group" aria-label={`Link to: ${claim.text}`} className="linker" ref={places}>
                {RELATIONS.map(([value, label]) => (
                  <Button key={value} aria-pressed={here === value}
                    onClick={() => dispatch({ type: 'board/link', evidenceId: chosen.id, claimId: claim.id, relation: value })}>{label}</Button>
                ))}
                {here && (
                  <Button className="quiet" onClick={() => {
                    // This button goes away with the placement, so hand the focus on first.
                    places.current?.querySelector('button')?.focus();
                    dispatch({ type: 'board/unlink', evidenceId: chosen.id, claimId: claim.id });
                  }}>Take it off</Button>
                )}
              </div>
              <div role="group" aria-label="Connect a person" className="people">
                <h3>Connect a person</h3>
                <label>Person{' '}
                  <select aria-label="Person" value={personId} onChange={(e) => setPersonId(e.target.value)}>
                    {known.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </label>
                {ROLES.map(([role, label]) => (
                  <Button key={role} onClick={() => dispatch({ type: 'board/connect', personId, evidenceId: chosen.id, role })}>{label}</Button>
                ))}
              </div>
            </>
          ) : <p>Choose an item to examine it and place it.</p>}
        </aside>
      </div>

      {ready && (
        <Button className="done primary" onClick={() => {
          dispatch({ type: 'choose', choiceId: 'board.done', effects: [{ type: 'flag', flag: 'first-pass' }], next: null });
          onDone();
        }}>Done for now</Button>
      )}
    </div>
  );
}
