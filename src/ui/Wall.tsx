import { useGame } from '../state/GameProvider';
import { Place } from './Place';
import { SlipStacks } from './SlipStacks';
import { WallScene } from './WallScene';

export function Wall({ onBoard }: { onBoard: () => void }) {
  const { state } = useGame();
  if (!state?.rumour) return null;
  const next = !state.flags['slips-placed'] ? 'Somebody by the wall is holding a folded sheet. Some slips hang low enough to sort.'
    : !state.rumour.done.includes('wall') ? 'The one with the folded sheet has been watching you read.'
    : !state.flags.pinned ? 'Your stacks could go up where people can see them.'
    : 'Leave when you are ready.';
  return <Place location="wall" next={next} leave="Leave the wall" onBoard={onBoard}
    panel={(nodeId) => (nodeId === 'slips' ? <SlipStacks /> : null)}
    scene={(you, node, stage) => <WallScene you={you} node={node} stage={stage} />} />;
}
