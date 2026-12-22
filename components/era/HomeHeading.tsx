'use client';

import { useEffect, useRef } from 'react';
import { arriveOnView } from '../page/arrive';

// Homepage sections enter as whole headings, without the SplitText bundle.
export default function HomeHeading({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (ref.current) return arriveOnView(ref.current, 0.08) || undefined;
  }, [text]);
  return <span ref={ref} className="block">{text}</span>;
}
