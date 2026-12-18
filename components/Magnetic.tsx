'use client';

import Link from 'next/link';
import { useRef, type PointerEvent, type ReactNode } from 'react';

interface MagneticProps {
  href: string;
  children: ReactNode;
  className?: string;
  external?: boolean;
  ariaLabel?: string;
  id?: string;
}

export default function Magnetic({ href, children, className = '', external = false, ariaLabel, id }: MagneticProps) {
  const ref = useRef<HTMLAnchorElement>(null);

  const onMove = (event: PointerEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const rect = el.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) / rect.width;
    const dy = (event.clientY - (rect.top + rect.height / 2)) / rect.height;
    el.style.transform = `translate3d(${dx * 10}px, ${dy * 7}px, 0)`;
    el.style.setProperty('--mx', `${((event.clientX - rect.left) / rect.width) * 100}%`);
    el.style.setProperty('--my', `${((event.clientY - rect.top) / rect.height) * 100}%`);
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transform = '';
  };

  const cls = `btn magnetic ${className}`.trim();

  if (external) {
    return (
      <a
        ref={ref}
        id={id}
        href={href}
        className={cls}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
      >
        <span className="btn-label">{children}</span>
      </a>
    );
  }

  return (
    <Link
      ref={ref}
      id={id}
      href={href}
      className={cls}
      aria-label={ariaLabel}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <span className="btn-label">{children}</span>
    </Link>
  );
}
