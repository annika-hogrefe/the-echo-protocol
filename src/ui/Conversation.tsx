import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { chapter1 } from '../content/chapter1';
import { view } from '../engine/lens';
import { useGame } from '../state/GameProvider';
import { Button } from './Button';
import { CheckPanel, checkOf } from './CheckPanel';
import { Figure } from './Figure';
import { Still } from './Still';

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export function Conversation() {
  const { state, lens, dispatch } = useGame();
  const [pending, setPending] = useState<string | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const node = state?.nodeId ? chapter1.nodes[state.nodeId] : null;

  useEffect(() => { if (!state?.lastCheck) top.current?.focus(); }, []);
  if (!state || !node) return null;

  const checking = state.lastCheck?.choiceId ?? pending;
  const person = chapter1.people.find((p) => p.id === node.speaker);
  const open = node.choices.filter((c) =>
    (c.requires ?? []).every((f) => state.flags[f]) &&
    !(c.unless && state.flags[c.unless]) &&
    !(c.check && state.usedChoices[c.id]));

  const choose = (c: (typeof open)[number]) =>
    c.check ? setPending(c.id) : dispatch({ type: 'choose', choiceId: c.id, effects: c.effects ?? [], next: c.next });
  // Number keys work only while focus is in the conversation, so they never catch typing or menu use.
  const byNumber = (e: KeyboardEvent) => {
    const c = open[Number(e.key) - 1];
    if (!c || checking || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    choose(c);
  };

  return (
    <section className="talk" aria-label="Conversation" onKeyDown={byNumber}>
      <div ref={top} tabIndex={-1}>
        {person && (
          <header className="speaker">
            {(person.id === 'juno' || person.id === 'echo') && <Figure who={person.id} size={72} />}
            <div><h2>{person.name}</h2><p>{view(person.description, lens)}</p></div>
          </header>
        )}
        {node.still && <Still lens={lens} still={state.steady} />}
        {lens === 'frequency' && node.id === 'revisit.screen' && <p className="stamp">relay 03:12:04 / relay 03:12:04</p>}
        <p className="narration">{view(node.narration, lens)}</p>
        {node.says && <blockquote className="says">{node.says}</blockquote>}
      </div>
      {checking && checkOf(checking) ? (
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
