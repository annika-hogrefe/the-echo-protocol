import { CHARACTERS, SHEET, type Who } from '../art/art';

/** A portrait: the character's approved drawing on a pale ground, so black ink stays legible. */
export function Figure({ who, size = 138 }: { who: Who; size?: number }) {
  const { url, box } = CHARACTERS[who];
  return (
    <svg className="figure" width={size} height={size} viewBox={box} aria-hidden="true">
      <image href={url} {...SHEET} />
    </svg>
  );
}
