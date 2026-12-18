import type { SVGProps } from 'react';

export function BrandMark({ size = 34, ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" {...props}>
      <defs>
        <linearGradient id="hexa-mark-gradient" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a9f4ff" />
          <stop offset="0.55" stopColor="#37d8ff" />
          <stop offset="1" stopColor="#7e63ff" />
        </linearGradient>
      </defs>
      <path d="M32 5.5 56 19.25v25.5L32 58.5 8 44.75v-25.5L32 5.5Z" stroke="url(#hexa-mark-gradient)" strokeWidth="2.4" />
      <path d="M32 12.5 50.2 23v18L32 51.5 13.8 41V23L32 12.5Z" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
      <path d="M23 24.5v15M41 24.5v15M23 32h18" stroke="url(#hexa-mark-gradient)" strokeWidth="3.6" strokeLinecap="round" />
      <circle cx="32" cy="32" r="3.2" fill="#f2fdff" />
    </svg>
  );
}

export function WordMark({ className = '' }: { className?: string }) {
  return (
    <span className={`wordmark ${className}`}>
      <BrandMark size={32} />
      <span className="wordmark-text">
        HEXA<span>CLOUDS</span>
      </span>
    </span>
  );
}
