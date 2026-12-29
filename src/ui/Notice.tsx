import { useEffect, useRef, useState } from 'react';
import { view } from '../engine/lens';
import { canPost, GIVEN, originsPinned, ready, SORTED, type Heading, type Names, type StatementId } from '../engine/notice';
import type { Lens } from '../engine/types';
import { useGame } from '../state/GameProvider';
import { Button } from './Button';
import { HEADINGS } from './Door';

const DOCUMENTS = ['ev.relayPost', 'ev.bulletin', 'ev.strip', 'ev.slip'];
const VIEWS: Record<Lens, string> = { harmony: 'Harmony', frequency: 'Frequency', witnesses: 'Witnesses', mixed: 'your own view' };

/** Three steps on one screen: a third source, six statements, then what you post. */
export function Notice() {
  const { state, story, lens, dispatch } = useGame();
  const notice = state!.notice!;
  const door = story.door!;
  const held = state!.board.collected.flatMap((id) => story.evidence.find((e) => e.id === id) ?? []);
  const title = (id: string) => view(held.find((e) => e.id === id)!.title, lens);
  const pinnable = held.filter((e) => GIVEN.includes(e.id) || e.id === notice.source).map((e) => e.id);
  const unpinned = SORTED.every((s) => notice.headings[s]) && !ready(notice);

  return (
    <div className="door-notice">
      <fieldset>
        <legend>Choose a third source</legend>
        <p className="muted">The relay post and the bulletin are already on the desk.</p>
        {held.filter((e) => !GIVEN.includes(e.id)).map((e) => (
          <label key={e.id}>
            <input type="radio" name="source" checked={notice.source === e.id} onChange={() => dispatch({ type: 'notice/source', id: e.id })} />
            {view(e.title, lens)} <span className="muted">{e.originName}</span>
          </label>
        ))}
      </fieldset>

      <section aria-labelledby="sort-title">
        <h2 id="sort-title">Sort six statements</h2>
        <p className="muted">Confirmed and Contradicted each need at least one item pinned.</p>
        {SORTED.map((id) => {
          const pins = notice.pins[id] ?? [];
          return (
            <fieldset key={id} className="statement" aria-labelledby={`s-${id}`}>
              <legend id={`s-${id}`}>{door.statements[id].text}</legend>
              <p className="muted">From the {door.statements[id].from === 'rumour' ? 'post' : 'bulletin'}</p>
              <div className="choices-row">
                {(Object.keys(HEADINGS) as Heading[]).map((h) => (
                  <label key={h}>
                    <input type="radio" name={`heading-${id}`} checked={notice.headings[id] === h}
                      onChange={() => dispatch({ type: 'notice/sort', statement: id, heading: h })} />
                    {HEADINGS[h]}
                  </label>
                ))}
              </div>
              <div className="choices-row pins" role="group" aria-label="Pinned to this">
                <span className="muted">Pin</span>
                {pinnable.map((e) => (
                  <label key={e}>
                    <input type="checkbox" checked={pins.includes(e)} onChange={() => dispatch({ type: 'notice/pin', statement: id, evidenceId: e })} />
                    {title(e)}
                  </label>
                ))}
              </div>
              <p className="muted">Origins pinned: {originsPinned(pins, story.evidence)}</p>
            </fieldset>
          );
        })}
      </section>

      <LookAgain />

      <fieldset>
        <legend>Write the notice</legend>
        <p className="muted">Post at least one statement and no more than three.</p>
        {([...SORTED, 'insufficient'] as StatementId[]).map((id) => {
          const on = notice.posted.includes(id);
          return (
            <label key={id}>
              <input type="checkbox" checked={on} disabled={!on && notice.posted.length === 3}
                onChange={() => dispatch({ type: 'notice/post-toggle', statement: id })} />
              {id === 'insufficient' ? <>{door.insufficient} <span className="muted">Needs no pin.</span></>
                : <>{door.statements[id].text} <span className="muted">{notice.headings[id] ? HEADINGS[notice.headings[id]] : 'Not sorted'}</span></>}
            </label>
          );
        })}
        {notice.posted.length === 3 && <p className="muted">Three chosen. Take one off to choose another.</p>}
        <div className="choices-row" role="radiogroup" aria-label="Names">
          {(Object.keys(door.names) as Names[]).map((n) => (
            <label key={n}>
              <input type="radio" name="names" checked={notice.names === n} onChange={() => dispatch({ type: 'notice/names', names: n })} />
              {door.names[n]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="post-row" role="status">
        {canPost(notice) ? <Button className="primary" onClick={() => dispatch({ type: 'notice/post' })}>Post the notice</Button> : (
          <>
            {SORTED.some((s) => !notice.headings[s]) && <p>Sort all six statements first.</p>}
            {unpinned && <p>Pin something to each Confirmed and Contradicted statement.</p>}
            {notice.posted.length === 0 && <p>Choose at least one statement to post.</p>}
          </>
        )}
      </div>
    </div>
  );
}

/** One document, once, through one other view. Both are shown; the differences are not marked. */
function LookAgain() {
  const { state, story, lens, dispatch } = useGame();
  const documents = DOCUMENTS.flatMap((id) => (state!.board.collected.includes(id) ? story.evidence.find((e) => e.id === id)! : []));
  const others = (['harmony', 'frequency', 'witnesses'] as const).filter((l) => l !== lens);
  const [doc, setDoc] = useState(documents[0]?.id);
  const [other, setOther] = useState<Lens>(others[0]);
  const look = state!.notice!.look;
  // Taking the look removes the button, so focus moves to what it opened. Not on a reload.
  const readings = useRef<HTMLDivElement>(null);
  const taken = useRef(false);
  useEffect(() => { if (look && taken.current) readings.current?.focus(); }, [look]);
  const reading = (id: string, through: Lens, heading: string) => {
    const e = story.evidence.find((x) => x.id === id)!;
    return (
      <article className={`reading reading-${through}`}>
        <h3>{heading}</h3>
        <p className="reading-title">{view(e.title, through)}</p>
        <p>{view(e.summary, through)}</p>
        {through === 'witnesses' && <p className="muted">Ref. {e.originName}</p>}
      </article>
    );
  };
  return (
    <section className="look" aria-labelledby="look-title">
      <h2 id="look-title">Look again</h2>
      {look ? (
        <div className="readings" ref={readings} tabIndex={-1}>
          {reading(look.evidenceId, lens, 'As you read it')}
          {reading(look.evidenceId, look.lens, `Through ${VIEWS[look.lens]}`)}
        </div>
      ) : (
        <>
          <p className="muted">You can read one document through one other view, once.</p>
          <div className="choices-row" role="radiogroup" aria-label="Which document">
            {documents.map((e) => (
              <label key={e.id}><input type="radio" name="look-doc" checked={doc === e.id} onChange={() => setDoc(e.id)} />{view(e.title, lens)}</label>
            ))}
          </div>
          <div className="choices-row" role="radiogroup" aria-label="Which view">
            {others.map((l) => (
              <label key={l}><input type="radio" name="look-view" checked={other === l} onChange={() => setOther(l)} />{VIEWS[l]}</label>
            ))}
          </div>
          {doc && <Button onClick={() => { taken.current = true; dispatch({ type: 'notice/look', evidenceId: doc, lens: other }); }}>Read it that way</Button>}
        </>
      )}
    </section>
  );
}
