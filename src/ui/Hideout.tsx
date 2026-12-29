import { useEffect } from 'react';
import { useGame } from '../state/GameProvider';
import { HideoutScene } from './HideoutScene';
import { Place } from './Place';
import { play } from './sound';

export function Hideout({ onBoard }: { onBoard: () => void }) {
  const { state } = useGame();
  const heard = state?.nodeId === 'deck.heard';
  useEffect(() => { if (heard) play('oldAudio'); }, [heard]);
  if (!state?.rumour) return null;
  const next = !state.rumour.done.includes('hideout') ? 'A recording is cued on the deck, and a notice hangs where he can ignore it.'
    : !state.flags['kai-answered'] ? 'You have heard it. He is waiting to see what you do with that.'
    : 'Leave when you are ready.';
  return <Place location="hideout" next={next} leave="Leave the hideout" onBoard={onBoard}
    scene={(you, node, stage) => <HideoutScene you={you} node={node} stage={stage} />} />;
}
