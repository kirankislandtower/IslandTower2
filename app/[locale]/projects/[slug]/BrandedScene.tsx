import Image from 'next/image';
import { useId } from 'react';
import { BRAND_LOGO } from '@/components/era/kit';
import type { ProjectIllustration } from '@/lib/projects';

// The five 1672 × 941 illustrations share three helmet angles.
// Cover the printed artwork in the shell's local tint, then place the header logo.
const helmets = {
  profile: {
    cover: 'M121 104 Q134 -20 230 33 L290 105 L126 158 Z',
    transform: 'translate(124 101) rotate(-18) skewX(-8)',
    colors: ['#d4beb6', '#bdafb3'],
  },
  tilted: {
    cover: 'M221 133 Q225 5 318 34 L395 110 L229 183 Z',
    transform: 'translate(224 126) rotate(-24) skewX(-10)',
    colors: ['#dcc0b4', '#c4adb0'],
  },
  front: {
    cover: 'M39 161 Q74 28 205 174 L43 207 Z',
    transform: 'translate(43 154) rotate(-12) skewX(-4)',
    colors: ['#d5c3bf', '#c2bfd0'],
  },
};

export default function BrandedScene({ scene, alt }: { scene: ProjectIllustration; alt: string }) {
  const id = useId();
  const { cover, transform, colors } = helmets[scene.helmet];
  return (
    <div className="relative overflow-hidden rounded-[10px]" dir="ltr">
      <Image src={scene.src} alt={alt} width={1672} height={941} sizes="(min-width: 768px) 45vw, 100vw" className="block w-full h-auto" />
      <svg aria-hidden="true" viewBox="0 0 1672 941" className="absolute inset-0 w-full h-full pointer-events-none">
        <defs>
          <linearGradient id={id} x1="0" y1="1" x2="0.22" y2="0">
            <stop stopColor={colors[0]} />
            <stop offset="1" stopColor={colors[1]} />
          </linearGradient>
          <filter id={id + '-edge'}><feGaussianBlur stdDeviation="4" /></filter>
        </defs>
        <g transform="translate(1120 0)">
          <path d={cover} fill={`url(#${id})`} filter={`url(#${id}-edge)`} />
          <image href={BRAND_LOGO} width="158" height="23" transform={transform} />
        </g>
      </svg>
    </div>
  );
}
