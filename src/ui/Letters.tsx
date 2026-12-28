/** Letters that drift a little, each in its own time. Name the heading with aria-label, as these are hidden. */
export function Letters({ text }: { text: string }) {
  let n = 0;
  return (
    <span className="letters" aria-hidden="true">
      {text.split(' ').map((word, i) => (
        <span key={i}>{i > 0 && ' '}{[...word].map((ch, j) => <span key={j} style={{ animationDelay: `${-0.37 * n++}s` }}>{ch}</span>)}</span>
      ))}
    </span>
  );
}
