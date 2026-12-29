import { useEffect, useRef, useState } from 'react';
import { isOpen } from '../engine/choices';
import { view } from '../engine/lens';
import { allPlaced, pin, type Stack } from '../engine/slips';
import { useGame } from '../state/GameProvider';
import { Button } from './Button';

const STACKS: [Stack, string][] = [['a', 'Left stack'], ['b', 'Right stack']];

/** Sorting is two buttons on each slip, so mouse and keyboard do exactly the same thing. */
export function SlipStacks() {
  const { state, lens, story, dispatch } = useGame();
  const [wrong, setWrong] = useState<string | null>(null);
  const panel = useRef<HTMLElement>(null);
  useEffect(() => { panel.current?.focus(); }, []);
  if (!state || !story.slips) return null;
  const node = story.nodes.slips;
  const open = node.choices.filter((c) => isOpen(c, state));
  const pinned = Boolean(state.flags.pinned);
  const placed = allPlaced(story.slips.map((s) => s.id), state.slips);
  const total = story.slips.length;

  const choose = (c: (typeof open)[number]) => {
    if (c.id === 'slips.pin') {
      const result = pin(Object.fromEntries(story.slips!.map((s) => [s.id, s.origin])), state.slips);
      if (!result.ok) {
        setWrong(result.wrong);
        dispatch({ type: 'slip', id: result.wrong, stack: null, total });
        panel.current?.querySelector<HTMLButtonElement>(`[data-slip="${result.wrong}"] button`)?.focus();
        return;
      }
    }
    dispatch({ type: 'choose', choiceId: c.id, effects: c.effects ?? [], next: c.next });
  };

  return (
    <section className="slips-panel" aria-label="The message slips" ref={panel} tabIndex={-1}>
      <p>{view(node.narration, lens)}</p>
      <ol>
        {story.slips.map((s, i) => (
          <li key={s.id} data-slip={s.id} data-stack={state.slips[s.id]}>
            <p>{s.text}</p>
            {pinned
              ? <p className="muted">{STACKS.find(([k]) => k === state.slips[s.id])?.[1]}</p>
              : <div role="group" aria-label={`Slip ${i + 1}`}>
                  {STACKS.map(([stack, name]) => (
                    <Button key={stack} aria-pressed={state.slips[s.id] === stack}
                      onClick={() => { setWrong(null); dispatch({ type: 'slip', id: s.id, stack, total }); }}>{name}</Button>
                  ))}
                </div>}
          </li>
        ))}
      </ol>
      <p role="status">{wrong ? story.pinWrong : ''}</p>
      <div className="row">
        {open.filter((c) => c.id !== 'slips.pin' || placed).map((c) => (
          <Button key={c.id} className={c.id === 'slips.pin' ? 'primary' : 'quiet'} onClick={() => choose(c)}>{view(c.label, lens)}</Button>
        ))}
      </div>
    </section>
  );
}
