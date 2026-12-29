import { useGame } from '../state/GameProvider';
import { MarketScene } from './MarketScene';
import { Place } from './Place';

export function Market({ onBoard }: { onBoard: () => void }) {
  const { state } = useGame();
  if (!state?.rumour) return null;
  const next = !state.rumour.done.includes('market') ? 'Tam and Dessa are within earshot, and something is ticking beside the door.'
    : !state.flags['showed-strip'] ? 'You have something that was there when the door shut. Somebody here might want to see it.'
    : 'Leave when you are ready.';
  return <Place location="market" next={next} leave="Leave the market" onBoard={onBoard}
    scene={(you, node, stage) => <MarketScene you={you} node={node} stage={stage} />} />;
}
