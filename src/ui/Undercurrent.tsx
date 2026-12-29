import { useGame } from '../state/GameProvider';
import { Conversation } from './Conversation';
import { Door } from './Door';
import { EvidenceTray } from './EvidenceTray';
import { Hideout } from './Hideout';
import { Market } from './Market';
import { Placeholder } from './Placeholder';
import { RumourMap } from './RumourMap';
import { Wall } from './Wall';

/** Chapter 2: the arrival, the map, and whichever place you are in. */
export function Undercurrent({ onBoard }: { onBoard: () => void }) {
  const { state } = useGame();
  if (!state) return null;
  if (state.place === 'door') return <Door onBoard={onBoard} />;
  if (state.place === 'map') return <RumourMap onBoard={onBoard} />;
  if (state.place === 'wall') return <Wall onBoard={onBoard} />;
  if (state.place === 'hideout') return <Hideout onBoard={onBoard} />;
  if (state.place === 'market') return <Market onBoard={onBoard} />;
  return (
    <div className="under">
      <header className="page-head"><h1>The Undercurrent</h1></header>
      <Placeholder className="under-art" label="The lift opening onto the Undercurrent" />
      {state.nodeId && <div className="under-talk"><Conversation key={state.nodeId} /></div>}
      <EvidenceTray onOpen={onBoard} />
    </div>
  );
}
