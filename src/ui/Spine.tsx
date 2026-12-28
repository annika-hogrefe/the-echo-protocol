import { useGame } from '../state/GameProvider';
import { Button } from './Button';

export type View = 'cover' | 'create' | 'atrium' | 'board' | 'errata';

export function Spine({ view, go }: { view: View; go: (v: View) => void }) {
  const { state, dispatch } = useGame();
  if (!state) return null;
  const busy = state.lastCheck !== null;
  const tab = (to: View, label: string) => (
    <Button aria-current={view === to ? 'page' : undefined} onClick={() => go(to)}>{label}</Button>
  );
  return (
    <nav className="spine" aria-label="Sections">
      {tab('atrium', 'The Atrium')}
      {/* A roll on screen has to be finished before leaving it. */}
      {!busy && state.board.collected.length > 0 && tab('board', 'Evidence board')}
      {!busy && state.board.errata.length > 0 && tab('errata', `Errata (${state.board.errata.length})`)}
      <span>Second Looks: {state.secondLooks}</span>
      <Button aria-pressed={state.steady} onClick={() => dispatch({ type: 'setSteady', steady: !state.steady })}>
        Steady signal: {state.steady ? 'on' : 'off'}
      </Button>
      {!busy && tab('cover', 'Cover')}
    </nav>
  );
}
