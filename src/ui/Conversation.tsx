import { useEffect, useRef, useState } from 'react';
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

  return (
    <section className="talk" aria-label="Conversation">
      <div ref={top} tabIndex={-1}>
        {person && (
          <header className="speaker">
            {(person.id === 'juno' || person.id === 'echo') && <Figure who={person.id} size={96} />}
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
          {open.map((c) => (
            <li key={c.id}>
              <Button onClick={() => (c.check ? setPending(c.id) : dispatch({ type: 'choose', choiceId: c.id, effects: c.effects ?? [], next: c.next }))}>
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
