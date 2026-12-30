import { Fragment } from 'react';

/** Letters that drift a little, each in its own time. Name the heading with aria-label, as these are hidden. */
export function Letters({ text }: { text: string }) {
  let n = 0;
  return (
    <span className="letters" aria-hidden="true">
      {text.split(' ').map((word, i) => (
        <Fragment key={i}>{i > 0 && ' '}<span>{[...word].map((ch, j) => <span key={j} style={{ animationDelay: `${-0.37 * n++}s` }}>{ch}</span>)}</span></Fragment>
      ))}
    </span>
  );
}
