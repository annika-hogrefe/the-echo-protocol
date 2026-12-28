import type { ClassId } from '../engine/types';

type Who = ClassId | 'juno' | 'echo';

/** Record portraits: each character's silhouette as a thin line drawing. */
const SHAPES: Record<Who, { body: string; accent: string }> = {
  auditor: { body: 'M22 136 L26 62 L18 52 L30 42 C28 16 38 6 46 6 C58 6 66 16 62 42 L74 52 L66 62 L70 136 L52 134 L46 100 L40 136 Z', accent: 'M40 46 L52 46 L48 96 Z' },
  mediator: { body: 'M6 136 L24 70 C18 62 24 50 32 46 C18 22 32 4 46 6 C64 6 74 24 60 46 C70 50 76 62 68 70 L88 136 Z', accent: 'M28 60 L66 60 L58 74 L34 72 Z' },
  splicer: { body: 'M20 136 L28 72 L6 66 L30 48 L22 20 L36 26 C42 6 58 8 62 24 L76 12 L66 46 L86 68 L64 72 L72 136 L54 132 L46 104 L38 136 Z', accent: 'M24 34 L70 30 L68 40 L26 44 Z' },
  drifter: { body: 'M12 136 L28 66 L14 58 L30 46 C24 24 34 10 48 8 L70 4 L64 24 C70 34 66 42 60 46 L80 60 L66 70 L84 130 L58 124 L48 96 L36 136 Z', accent: 'M30 46 L62 46 L40 80 Z' },
  juno: { body: 'M14 136 L22 70 L8 58 L27 46 C20 18 38 4 50 6 C70 6 76 28 66 46 L84 62 L70 74 L80 136 L58 130 L48 106 L40 134 Z', accent: 'M27 46 L66 46 L60 62 L34 60 Z' },
  echo: { body: 'M46 4 L82 40 L70 92 L88 136 L4 136 L22 92 L10 40 Z', accent: 'M30 84 L62 84 L46 112 Z' },
};

export function Figure({ who, size = 138 }: { who: Who; size?: number }) {
  const s = SHAPES[who];
  return (
    <svg className="figure" width={(size * 92) / 138} height={size} viewBox="0 0 92 138" aria-hidden="true">
      <path d={s.body} />
      <path className="accent" d={s.accent} />
      <ellipse cx="39" cy="28" rx="4" ry="6" />
      <ellipse cx="55" cy="27" rx="4" ry="6" />
    </svg>
  );
}
