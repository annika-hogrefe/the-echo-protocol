import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { chapter1 } from '../content/chapter1';
import { lensFor } from '../engine/lens';
import type { ClassId, Lens } from '../engine/types';
import { newGame, reducer, type Action, type GameState } from './reducer';
import { loadGame, saveGame, type LoadResult } from './save';

/** Reading window.localStorage can itself throw when storage is blocked. */
const store = {
  getItem: (k: string) => window.localStorage.getItem(k),
  setItem: (k: string, v: string) => window.localStorage.setItem(k, v),
};

interface Game {
  state: GameState | null;
  lens: Lens;
  saved: LoadResult;
  saveFailed: boolean;
  dispatch(a: Action): void;
  start(name: string, classId: ClassId): void;
  resume(): void;
}

const Context = createContext<Game | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [saved] = useState<LoadResult>(() => loadGame(store));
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
      const latest = loadGame(store);
      if (latest.status === 'ok') setState(latest.state);
    },
  };
  return <Context.Provider value={game}>{children}</Context.Provider>;
}

export function useGame(): Game {
  const game = useContext(Context);
  if (!game) throw new Error('useGame needs a GameProvider');
  return game;
}
