import { Monitor, Sprout, Terminal } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { chapter1 } from '../content/chapter1';
import { view } from '../engine/lens';
import { useGame } from '../state/GameProvider';
import { AtriumScene } from './AtriumScene';
import { Button } from './Button';
import { Conversation } from './Conversation';
import { EvidenceTray } from './EvidenceTray';
import { Footage } from './Footage';
import { Figure } from './Figure';

const ICONS: Record<string, typeof Monitor> = { screen: Monitor, terminal: Terminal, juno: Sprout };

export function Atrium({ onBoard }: { onBoard: () => void }) {
  const { state, lens, dispatch } = useGame();
  const margin = useRef<HTMLDivElement>(null);
  const wasTalking = useRef(false);
  const talking = Boolean(state?.nodeId);
  useEffect(() => {
    if (wasTalking.current && !talking) margin.current?.focus();
    wasTalking.current = talking;
  }, [talking]);
  if (!state) return null;
  const f = state.flags;
  const page = view(chapter1.frontPages, lens);
  // The view closes in on whoever is speaking. The narrator leaves it wide.
  const speaker = state.nodeId ? chapter1.nodes[state.nodeId].speaker : null;
  const focus = speaker === 'juno' || speaker === 'echo' ? speaker : undefined;
  const gathered = f['has-clip'] && f['has-repost'] && f['has-notice'];
  const canOpen = f['got-tag'] && f['got-log'] && f['asked-ilen'] && !f.account;

  const next = f.revisited ? 'Set your two front pages side by side when you are ready.'
    : f.account ? 'The Atrium reads differently now. Look at the viewscreen again.'
    : canOpen ? 'Three accounts of what you saw are waiting.'
    : f['got-tag'] && f['got-log'] ? 'Juno might tell you about Ilen.'
    : f['first-pass'] ? 'The planter and the terminal may have something new for you.'
    : gathered ? 'Open the evidence board and take a first position.'
    : f['has-clip'] ? 'Others are passing copies around, and the terminal has an answer ready.'
    : 'The viewscreen is playing something it should not be.';

  return (
    <div className="atrium">
      <header className="page-head">
        <p className="masthead">{page.masthead}</p>
        <h1>{page.headline}</h1>
        {lens === 'harmony' && <ol className="sections"><li>§1 Alarm F-7 raised 03:09.</li><li>§2 Door 7 sealed as designed.</li><li>§4 No further action is required.</li></ol>}
        {lens === 'witnesses' && <p className="edge">Left of frame: not recorded.</p>}
      </header>
      <div className="visor" data-focus={focus}>
        <div className="scene">
          <div className="stage">
          <div className="frame"><AtriumScene you={state.classId} node={state.nodeId} /></div>
          {chapter1.hotspots.map((h) => {
            const Icon = ICONS[h.id];
            return (
            <Button key={h.id} className={`hotspot hotspot-${h.id}`}
              disabled={state.lastCheck !== null}
              aria-current={state.nodeId?.split('.').includes(h.id) || undefined}
              onClick={() => dispatch({ type: 'open', nodeId: f.account ? h.revisit : h.node })}>
              <Icon aria-hidden /><span className="name">{h.label}</span>
            </Button>
            );
          })}
          </div>
        </div>
        {state.nodeId && chapter1.nodes[state.nodeId].still && (
          <Footage key={state.nodeId} lens={lens}
            variant={state.nodeId === 'screen.reposted' ? 'reposted' : state.nodeId === 'screen.jump' ? 'jump' : 'plain'} />
        )}
        <div className="band">
          {state.nodeId ? <Conversation key={state.nodeId} /> : (
            <div className="margin" ref={margin} tabIndex={-1}>
              <Figure who={state.classId} size={72} />
              <p>{next}</p>
              {canOpen && <Button className="primary" onClick={() => dispatch({ type: 'open', nodeId: chapter1.account })}>Open an account</Button>}
              {f.revisited && !f['chapter1-done'] && (
                <Button className="primary" onClick={() => dispatch({ type: 'choose', choiceId: 'end', effects: [{ type: 'flag', flag: 'chapter1-done' }], next: null })}>
                  See your two front pages
                </Button>
              )}
            </div>
          )}
        </div>
        <EvidenceTray onOpen={onBoard} />
      </div>
    </div>
  );
}
