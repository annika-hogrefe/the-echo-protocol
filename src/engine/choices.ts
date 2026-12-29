import type { ClassId } from './types';

interface Gated { id: string; requires?: string[]; unless?: string; check?: unknown; forClass?: ClassId }
interface Player { classId: ClassId; flags: Record<string, true>; usedChoices: Record<string, true> }

export const isOpen = (c: Gated, p: Player) =>
  (!c.forClass || c.forClass === p.classId) &&
  (c.requires ?? []).every((f) => p.flags[f]) &&
  !(c.unless && p.flags[c.unless]) &&
  !(c.check && p.usedChoices[c.id]);
