import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { chapter1 } from '../content/chapter1';
import { view } from '../engine/lens';
import { useGame } from '../state/GameProvider';
import { Button } from './Button';
import { CheckPanel, checkOf } from './CheckPanel';
import { FACES, type Speaker } from '../art/art';
import { Portrait } from './Figure';
import { Letters } from './Letters';
import { Typed } from './Typed';

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function Conversation() {
  const { state, lens, dispatch } = useGame();
  const [pending, setPending] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const top = useRef<HTMLDivElement>(null);
  const node = state?.nodeId ? chapter1.nodes[state.nodeId] : null;

  // The recording scrolls itself into view, so focus must not pull the page away from it.
  useEffect(() => { if (!state?.lastCheck) top.current?.focus({ preventScroll: node?.still }); }, []);
  if (!state || !node) return null;

  const checking = state.lastCheck?.choiceId ?? pending;
  const person = chapter1.people.find((p) => p.id === node.speaker);
  const open = node.choices.filter((c) =>
    (c.requires ?? []).every((f) => state.flags[f]) &&
    !(c.unless && state.flags[c.unless]) &&
    !(c.check && state.usedChoices[c.id]));

  // One passage at a time, each written over the last: the scene first, then what is said.
  const passages = [
    { text: view(node.narration, lens), said: false },
    ...(node.says ? [{ text: node.says, said: true }] : []),
  ];
  const at = checking ? passages.length - 1 : Math.min(step, passages.length - 1);
  const more = at < passages.length - 1;
  const passage = passages[at];
  const goOn = () => { setStep(at + 1); top.current?.focus(); };

  const choose = (c: (typeof open)[number]) =>
    c.check ? setPending(c.id) : dispatch({ type: 'choose', choiceId: c.id, effects: c.effects ?? [], next: c.next });
  // Number keys work only while focus is in the conversation, so they never catch typing or menu use.
  const byNumber = (e: KeyboardEvent) => {
    const c = open[Number(e.key) - 1];
    if (!c || more || checking || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    choose(c);
  };

  return (
    <section className={`talk${person ? ' spoken' : ''}`} aria-label="Conversation" onKeyDown={byNumber}>
      {person && person.id in FACES && <Portrait who={person.id as Speaker} />}
      <div className="speech" ref={top} tabIndex={-1}>
        {person && (
          <header className="speaker">
            <h2 aria-label={person.name}><Letters text={person.name} /></h2>
            <p>{view(person.description, lens)}</p>
          </header>
        )}
        {lens === 'frequency' && node.id === 'revisit.screen' && <p className="stamp">relay 03:12:04 / relay 03:12:04</p>}
        {passage.said
          ? <blockquote className="says"><Typed key={at} text={passage.text} /></blockquote>
          : <p className="narration"><Typed key={at} text={passage.text} /></p>}
      </div>
      {more ? (
        <Button className="quiet" onClick={goOn}>Go on</Button>
      ) : checking && checkOf(checking) ? (
        <CheckPanel choiceId={checking} onCancel={() => { setPending(null); top.current?.focus(); }} />
      ) : (
        <ul className="choices">
          {open.map((c, i) => (
            <li key={c.id}>
              <Button aria-keyshortcuts={String(i + 1)} onClick={() => choose(c)}>
                <b aria-hidden="true">{i + 1}</b>
                {view(c.label, lens)}
                {c.check && ` (${cap(c.check.attribute)} ${c.check.dc})`}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
