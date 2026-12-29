import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { storyFor } from '../content/chapters';
import { fitsChapter } from '../content/fits';
import type { Chapter } from '../content/types';
import { lensFor } from '../engine/lens';
import type { ClassId, Lens } from '../engine/types';
import { newGame, reducer, type Action, type GameState } from './reducer';
import { loadGame, saveGame, type LoadResult } from './save';

/** Reading window.localStorage can itself throw when storage is blocked. */
const store = {
  getItem: (k: string) => window.localStorage.getItem(k),
  setItem: (k: string, v: string) => window.localStorage.setItem(k, v),
};

/** A save that names things the story no longer has counts as unreadable. */
function read(): LoadResult {
  const result = loadGame(store);
  return result.status === 'ok' && !fitsChapter(result.state, storyFor(result.state.chapter)) ? { status: 'corrupt' } : result;
}

const lessMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)');
const watchMotion = (changed: () => void) => {
  const query = lessMotion();
  query.addEventListener('change', changed);
  return () => query.removeEventListener('change', changed);
};

interface Game {
  state: GameState | null;
  /** The chapter being played, with what was carried into it. */
  story: Chapter;
  lens: Lens;
  saved: LoadResult;
  saveFailed: boolean;
  /** Hold everything still: the player's choice, or the device's until they make one. */
  calm: boolean;
  dispatch(a: Action): void;
  start(name: string, classId: ClassId): void;
  /** False when the stored save can no longer be read. */
  resume(): boolean;
}

const Context = createContext<Game | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<LoadResult>(() => read());
  const [state, setState] = useState<GameState | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);

  const deviceCalm = useSyncExternalStore(watchMotion, () => lessMotion().matches);

  useEffect(() => {
    if (state) setSaveFailed(!saveGame(store, state));
  }, [state]);

  const game: Game = {
    state,
    story: storyFor(state?.chapter ?? 1),
    saved,
    saveFailed,
    calm: state?.steady ?? deviceCalm,
    lens: state ? lensFor(state.trust) : 'mixed',
    dispatch: (a) => setState((s) => (s ? reducer(s, a, storyFor(s.chapter).evidence) : s)),
    start: (name, classId) => setState(newGame(name, classId)),
    // The most recent save is the one in storage, which may be newer than the one first loaded.
    resume: () => {
      const latest = read();
      if (latest.status === 'ok') setState(latest.state);
      else setSaved(latest);
      return latest.status === 'ok';
    },
  };
  return <Context.Provider value={game}>{children}</Context.Provider>;
}

export function useGame(): Game {
  const game = useContext(Context);
  if (!game) throw new Error('useGame needs a GameProvider');
  return game;
}
