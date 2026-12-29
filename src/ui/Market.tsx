import { Cog, Store, Weight } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { stageOf } from '../engine/rumour';
import { useGame } from '../state/GameProvider';
import { Button } from './Button';
import { Conversation } from './Conversation';
import { EvidenceTray } from './EvidenceTray';
import { Figure } from './Figure';
import { MarketScene } from './MarketScene';

const ICONS: Record<string, typeof Store> = { tam: Weight, dessa: Store, recorder: Cog };

/** The same composition as the Atrium: the place, then the voice, then what you carry. */
export function Market({ onBoard }: { onBoard: () => void }) {
  const { state, story, dispatch } = useGame();
  const margin = useRef<HTMLDivElement>(null);
  const wasTalking = useRef(false);
  const talking = Boolean(state?.nodeId);
  useEffect(() => {
    if (wasTalking.current && !talking) margin.current?.focus();
    wasTalking.current = talking;
  }, [talking]);
  if (!state?.rumour || !story.map) return null;
  const stage = stageOf(state.rumour);
  const speaker = state.nodeId ? story.nodes[state.nodeId].speaker : null;
  const done = state.rumour.done.includes('market');
  const next = !done ? 'Tam and Dessa are within earshot, and something is ticking beside the door.'
    : !state.flags['showed-strip'] ? 'You have something that was there when the door shut. Somebody here might want to see it.'
    : 'Leave when you are ready.';

  return (
    <div className="atrium market" data-stage={stage}>
      <header className="page-head"><h1>The market</h1></header>
      <div className="visor" data-focus={speaker === 'tam' || speaker === 'dessa' ? speaker : undefined}>
        <div className="scene">
          <div className="stage">
            <div className="frame"><MarketScene you={state.classId} node={state.nodeId} stage={stage} /></div>
            {story.hotspots.map((h) => {
              const Icon = ICONS[h.id];
              return (
                <Button key={h.id} className={`hotspot hotspot-${h.id}`}
                  aria-current={state.nodeId?.split('.')[0] === h.id || undefined}
                  onClick={() => dispatch({ type: 'open', nodeId: h.node })}>
                  <Icon aria-hidden /><span className="name">{h.label}</span>
                </Button>
              );
            })}
          </div>
        </div>
        <div className="band">
          {state.nodeId ? <Conversation key={state.nodeId} /> : (
            <div className="margin" ref={margin} tabIndex={-1}>
              <Figure who={state.classId} size={72} />
              <p>{story.map.places.market.looks![stage]} {next}</p>
            </div>
          )}
          <div className="way-out">
            <Button className={done && !state.nodeId ? 'primary' : 'quiet'} onClick={() => dispatch({ type: 'leave', location: 'market' })}>Leave the market</Button>
          </div>
        </div>
        <EvidenceTray onOpen={onBoard} />
      </div>
    </div>
  );
}
