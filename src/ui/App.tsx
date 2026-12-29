import { useEffect, useRef, useState } from 'react';
import { GameProvider, useGame } from '../state/GameProvider';
import { Atrium } from './Atrium';
import { Board } from './board/Board';
import { Errata } from './board/Errata';
import { Guard } from './Guard';
import { ChapterEnd } from './ChapterEnd';
import { Cover, CreateCharacter } from './Cover';
import { Dossier } from './Dossier';
import { listenForSound, play } from './sound';
import { Spine, type View } from './Spine';
import { Undercurrent } from './Undercurrent';

function Game() {
  const { state, lens, saved, saveFailed, start, resume, calm } = useGame();
  const [view, setView] = useState<View>('cover');
  const done = state?.flags['chapter1-done'] === true;
  const canResume = state !== null || saved.status === 'ok';

  useEffect(listenForSound, []);
  // A short chime when something new is added to the evidence, though the tray shows it too.
  const held = state?.board.collected.length ?? 0;
  const before = useRef(held);
  useEffect(() => {
    if (held > before.current) play('collect');
    before.current = held;
  }, [held]);

  const main = useRef<HTMLElement>(null);
  const first = useRef(true);
  const place = state?.place;
  useEffect(() => {
    window.scrollTo(0, 0);
    // A new screen takes focus, but not the very first paint.
    if (first.current) first.current = false;
    else main.current?.focus();
  }, [view, done, place]);

  return (
    <div className="root" data-lens={view === 'cover' || view === 'create' ? 'mixed' : lens} data-steady={calm}>
      {saveFailed && <p className="notice" role="alert">Progress is not being saved in this browser. You can still play.</p>}
      {view !== 'cover' && view !== 'create' && <Spine view={view} go={setView} />}
      <main key={lens} ref={main} tabIndex={-1}>
        {view === 'cover' && <Cover canResume={canResume} onNew={() => setView('create')}
          onResume={() => { if (state || resume()) setView('atrium'); }} />}
        {view === 'create' && <CreateCharacter onStart={(n, c) => { start(n, c); setView('atrium'); }} />}
        {view === 'atrium' && state && (state.chapter === 2 ? <Undercurrent onBoard={() => setView('board')} />
          : done ? <ChapterEnd /> : <Atrium onBoard={() => setView('board')} />)}
        {view === 'dossier' && state && <Dossier />}
        {view === 'board' && state && <Board onDone={() => setView('atrium')} />}
        {view === 'errata' && state && <Errata />}
      </main>
    </div>
  );
}

export function App() {
  return <Guard><GameProvider><Game /></GameProvider></Guard>;
}
