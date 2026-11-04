const words = [
  "React",
  "Next.js",
  "TypeScript",
  "Tailwind CSS",
  "Motion",
  "Node.js",
  "Accessibility",
  "Lighthouse",
];

export function Ticker() {
  const line = [...words, ...words];

  return (
    <div
      className="overflow-hidden border-y border-line bg-paper-2/50 py-3"
      aria-hidden="true"
    >
      <div className="ticker">
        {line.map((word, index) => (
          <span
            key={`${word}-${index}`}
            className="flex shrink-0 items-center gap-6 pr-6 font-mono text-[0.66rem] tracking-[0.16em] text-ink-muted uppercase"
          >
            {word}
            <span className="size-1 rounded-full bg-signal-text" />
          </span>
        ))}
      </div>
    </div>
  );
}
