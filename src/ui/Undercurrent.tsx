import { useGame } from '../state/GameProvider';
import { Button } from './Button';
import { Conversation } from './Conversation';
import { EvidenceTray } from './EvidenceTray';
import { Placeholder } from './Placeholder';
import { RumourMap } from './RumourMap';

/** Chapter 2: the arrival, the map, and whichever place you are in. */
export function Undercurrent({ onBoard }: { onBoard: () => void }) {
  const { state, dispatch } = useGame();
  if (!state) return null;
  if (state.place === 'map') return <RumourMap onBoard={onBoard} />;
  return (
    <div className="under">
      <header className="page-head"><h1>{state.place === 'market' ? 'The market' : 'The Undercurrent'}</h1></header>
      <Placeholder className="under-art" label={state.place === 'market' ? 'The market under hanging lamps' : 'The lift opening onto the Undercurrent'} />
      {state.nodeId && <div className="under-talk"><Conversation key={state.nodeId} /></div>}
      {state.place === 'market' && <Button className="quiet" onClick={() => dispatch({ type: 'leave', location: 'market' })}>Leave the market</Button>}
      <EvidenceTray onOpen={onBoard} />
    </div>
  );
}
