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
  // Otherwise the least-supported slip, but never one whose whole stack shares its origin.
  const mixed = ids.filter((id) => like(id) < stacked(id));
  return { ok: false, wrong: outnumbered ?? mixed.sort((x, y) => like(x) - like(y))[0] };
}
