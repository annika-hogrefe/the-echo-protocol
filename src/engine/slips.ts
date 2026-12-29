export type Stack = 'a' | 'b';

export const allPlaced = (ids: string[], at: Record<string, Stack>) => ids.every((id) => at[id]);

/** `wrong` is the first slip to pull down: one that is not a copy of the others in its stack. */
export function pin(origins: Record<string, string>, at: Record<string, Stack>): { ok: true } | { ok: false; wrong: string } {
  const ids = Object.keys(origins);
  // Right when two slips share a stack exactly when they share an origin.
  if (ids.every((x) => ids.every((y) => (at[x] === at[y]) === (origins[x] === origins[y])))) return { ok: true };
  const like = (id: string) => ids.filter((o) => at[o] === at[id] && origins[o] === origins[id]).length;
  const stacked = (id: string) => ids.filter((o) => at[o] === at[id]).length;
  const outnumbered = ids.find((id) => like(id) * 2 < stacked(id));
  return { ok: false, wrong: outnumbered ?? [...ids].sort((x, y) => like(x) - like(y))[0] };
}
