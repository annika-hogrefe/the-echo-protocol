import { CHARACTERS, FACES, SHEET, type Speaker, type Who } from '../art/art';

/** A portrait: the character's approved drawing in a pale halo, so black ink stays legible. */
export function Figure({ who, size = 138 }: { who: Who; size?: number }) {
  const { url, box } = CHARACTERS[who];
  return (
    <svg className="figure" width={size} height={size} viewBox={box} aria-hidden="true">
      <image href={url} {...SHEET} />
    </svg>
  );
}

/** A close crop on whoever is talking, cut out with a pale edge. */
export function Portrait({ who }: { who: Speaker }) {
  return (
    <svg className="portrait" viewBox={FACES[who]} aria-hidden="true">
      <filter id="cut-out" filterUnits="userSpaceOnUse" {...SHEET}>
        <feMorphology in="SourceAlpha" operator="dilate" radius="3" result="grown" />
        <feFlood className="edge" />
        <feComposite in2="grown" operator="in" />
        <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <image href={CHARACTERS[who].url} {...SHEET} filter="url(#cut-out)" />
    </svg>
  );
}
