'use client';

import { useEffect, useRef } from 'react';

const PALETTES: Record<string, [string, string]> = {
  core: ['rgba(40, 190, 235, 0.16)', 'rgba(110, 78, 255, 0.11)'],
  plans: ['rgba(26, 170, 220, 0.14)', 'rgba(118, 72, 255, 0.13)'],
  infra: ['rgba(64, 210, 245, 0.13)', 'rgba(45, 92, 255, 0.11)'],
  status: ['rgba(40, 210, 170, 0.11)', 'rgba(62, 110, 255, 0.10)'],
  community: ['rgba(110, 86, 255, 0.15)', 'rgba(38, 180, 230, 0.10)'],
  final: ['rgba(47, 207, 250, 0.17)', 'rgba(128, 86, 255, 0.14)'],
  about: ['rgba(45, 170, 215, 0.12)', 'rgba(110, 82, 255, 0.10)'],
};

export default function Atmosphere() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const apply = (key: string | undefined) => {
      const palette = PALETTES[key || 'core'] || PALETTES.core;
      root.style.setProperty('--atmo-a', palette[0]);
      root.style.setProperty('--atmo-b', palette[1]);
    };
    apply('core');

    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-atmosphere]'));
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) apply((visible.target as HTMLElement).dataset.atmosphere);
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: [0, 0.15, 0.4, 0.7] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="atmosphere" ref={ref} aria-hidden="true">
      <div className="atmosphere-glow atmosphere-glow-a" />
      <div className="atmosphere-glow atmosphere-glow-b" />
      <div className="atmosphere-grid" />
    </div>
  );
}
