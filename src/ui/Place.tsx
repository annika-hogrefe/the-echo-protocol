import { AudioLines, Cog, FileText, Layers, Megaphone, Store, User, Weight } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { stageOf, type LocationId, type Stage } from '../engine/rumour';
import type { ClassId } from '../engine/types';
import { useGame } from '../state/GameProvider';
import { Button } from './Button';
import { Conversation } from './Conversation';
import { EvidenceTray } from './EvidenceTray';
import { Figure } from './Figure';

const ICONS: Record<string, typeof Store> = { tam: Weight, dessa: Store, recorder: Cog, slips: Layers, oru: FileText, deck: AudioLines, notice: Megaphone, kai: User };

interface Props {
  location: LocationId;
  scene: (you: ClassId, node: string | null, stage: Stage) => ReactNode;
  /** What to try next, said under the look of the place. */
  next: string;
  leave: string;
  /** Something other than talk that a scene opens, in place of the conversation. */
  panel?: (nodeId: string) => ReactNode;
  onBoard: () => void;
}

/** The same composition as the Atrium: the place, then the voice, then what you carry. */
export function Place({ location, scene, next, leave, panel, onBoard }: Props) {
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
  const { name, looks } = story.map.places[location];
  const speaker = state.nodeId ? story.nodes[state.nodeId].speaker : 'narrator';
  const done = state.rumour.done.includes(location);
  // A roll on screen has to be finished before turning to anything else.
  const rolling = state.lastCheck !== null;
  const opened = state.nodeId ? panel?.(state.nodeId) : null;

  return (
    <div className={`atrium ${location}`} data-stage={stage}>
      <header className="page-head"><h1>{name}</h1></header>
      <div className="visor" data-focus={speaker !== 'narrator' ? speaker : undefined}>
        <div className="scene">
          <div className="stage">
            <div className="frame">{scene(state.classId, state.nodeId, stage)}</div>
            {story.hotspots.filter((h) => h.place === location).map((h) => {
              const Icon = ICONS[h.id];
              return (
                <Button key={h.id} className={`hotspot hotspot-${h.id}`} disabled={rolling}
                  aria-current={state.nodeId?.split('.')[0] === h.id || undefined}
                  onClick={() => dispatch({ type: 'open', nodeId: h.node })}>
                  <Icon aria-hidden /><span className="name">{h.label}</span>
                </Button>
              );
            })}
          </div>
        </div>
        <div className="band">
          {opened || (state.nodeId ? <Conversation key={state.nodeId} /> : (
            <div className="margin" ref={margin} tabIndex={-1}>
              <Figure who={state.classId} size={72} />
              <p>{looks![stage]} {next}</p>
            </div>
          ))}
          {!rolling && (
            <div className="way-out">
              <Button className={done && !state.nodeId ? 'primary' : 'quiet'} onClick={() => dispatch({ type: 'leave', location })}>{leave}</Button>
            </div>
          )}
        </div>
        <EvidenceTray onOpen={onBoard} />
      </div>
    </div>
  );
}
