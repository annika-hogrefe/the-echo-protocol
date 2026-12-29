import { BookOpenText, Disc3, Map, Network, ScanEye, UserRound, Waves } from 'lucide-react';
import type { ReactNode } from 'react';
import { useGame } from '../state/GameProvider';
import { Button } from './Button';
import { SoundButton } from './SoundButton';

export type View = 'cover' | 'create' | 'atrium' | 'dossier' | 'board' | 'errata';

export function Spine({ view, go }: { view: View; go: (v: View) => void }) {
  const { state, calm, dispatch } = useGame();
  if (!state) return null;
  const busy = state.lastCheck !== null;
  const tab = (to: View, label: ReactNode, icon: ReactNode) => (
    <Button aria-current={view === to ? 'page' : undefined} onClick={() => go(to)}>{icon}{label}</Button>
  );
  return (
    <header className="system">
      <span className="readout">NOVA-9 / Investigator {state.name}</span>
      <nav className="spine" aria-label="Sections">
        {tab('atrium', <><span className="long">The </span>{state.chapter === 2 ? 'Undercurrent' : 'Atrium'}</>, <Map aria-hidden />)}
        {/* A roll on screen has to be finished before leaving it. */}
        {!busy && (
          <Button className="utility" aria-current={view === 'dossier' ? 'page' : undefined} onClick={() => go('dossier')}>
            <UserRound aria-hidden /><span className="label">Investigator</span>
          </Button>
        )}
        {!busy && state.board.collected.length > 0 && tab('board', <><span className="long">Evidence </span><span className="cap">board</span></>, <Network aria-hidden />)}
        {!busy && state.board.errata.length > 0 && tab('errata', `Errata (${state.board.errata.length})`, <BookOpenText aria-hidden />)}
        <span className="tokens"><ScanEye aria-hidden /><span className="label">Second Looks: </span><b>{state.secondLooks}</b></span>
        <Button className="utility" aria-pressed={calm} onClick={() => dispatch({ type: 'setSteady', steady: !calm })}>
          <Waves aria-hidden /><span className="label">Steady signal: {calm ? 'on' : 'off'}</span>
        </Button>
        <SoundButton />
        {!busy && (
          <Button className="utility" aria-current={view === 'cover' ? 'page' : undefined} onClick={() => go('cover')}>
            <Disc3 aria-hidden /><span className="label">Cover</span>
          </Button>
        )}
      </nav>
    </header>
  );
}
