import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { chapter1 } from '../content/chapter1';
import { fitsChapter } from '../content/fits';
import { lensFor } from '../engine/lens';
import type { ClassId, Lens } from '../engine/types';
import { newGame, reducer, type Action, type GameState } from './reducer';
import { loadGame, saveGame, type LoadResult } from './save';

/** Reading window.localStorage can itself throw when storage is blocked. */
const store = {
  getItem: (k: string) => window.localStorage.getItem(k),
  setItem: (k: string, v: string) => window.localStorage.setItem(k, v),
};

/** A save that names things this chapter no longer has counts as unreadable. */
function read(): LoadResult {
  const result = loadGame(store);
  return result.status === 'ok' && !fitsChapter(result.state, chapter1) ? { status: 'corrupt' } : result;
}

interface Game {
  state: GameState | null;
  lens: Lens;
  saved: LoadResult;
  saveFailed: boolean;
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

  useEffect(() => {
    if (state) setSaveFailed(!saveGame(store, state));
  }, [state]);

  const game: Game = {
    state,
    saved,
    saveFailed,
    lens: state ? lensFor(state.trust) : 'mixed',
    dispatch: (a) => setState((s) => (s ? reducer(s, a, chapter1.evidence) : s)),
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
