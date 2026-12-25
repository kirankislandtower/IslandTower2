// The swoosh from the Island Tower letterhead, redrawn as vectors: a thin red
// line, a black wedge and a red wedge sweeping down to the corner. The top
// one sits at the top right as on the letter; `bottom` turns it round for
// the bottom left. Meant to be laid faintly behind a section.
export default function LetterheadSwoosh({ bottom = false, className = '' }: { bottom?: boolean; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 600 160" preserveAspectRatio="none" className={`${className} ${bottom ? 'rotate-180' : ''}`}>
      <path d="M40 0 H150 L600 50 V56 Z" fill="#ED1C25" />
      <path d="M230 0 H600 V84 Z" fill="#1A1A17" />
      <path d="M360 50 L600 70 V122 Z" fill="#ED1C25" />
      <path d="M470 98 L600 112 V116 Z" fill="#1A1A17" />
    </svg>
  );
}
