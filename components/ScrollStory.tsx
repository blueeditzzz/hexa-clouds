'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const STEPS = [
  {
    index: '01',
    kicker: 'ENTER',
    title: 'Inside the corridor.',
    copy: 'Every request enters a low-latency edge location before it reaches your server. India and global routing keep players close to the metal.',
    tag: 'DELHI · MUMBAI · SINGAPORE',
  },
  {
    index: '02',
    kicker: 'COMPUTE',
    title: 'Assemble the cluster.',
    copy: 'High-clock Ryzen 9 and Intel Xeon Platinum nodes come online with Gen4 NVMe storage and isolated resources for your workload.',
    tag: 'AMD RYZEN 9 · INTEL XEON PLATINUM',
  },
  {
    index: '03',
    kicker: 'DEFEND',
    title: 'Shield every packet.',
    copy: 'Cloudflare Magic Transit absorbs volumetric attacks. Multi-layer game filtering drops L3, L4 and L7 floods before they touch your server.',
    tag: '1.2 TBPS ANYCAST · L3/L4/L7',
  },
  {
    index: '04',
    kicker: 'DEPLOY',
    title: 'Boot the panel.',
    copy: 'Automated Pterodactyl provisioning allocates ports, configures your runtime and boots your panel in seconds after payment.',
    tag: 'INSTANT PROVISIONING · PANEL.HEXACLOUDS.FUN',
  },
];

function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

export default function ScrollStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const smoothRef = useRef(0);
  const activeRef = useRef(0);
  const inViewRef = useRef(true);
  const reducedRef = useRef(false);
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reducedRef.current = reducedMotion;
    setReduced(reducedMotion);
    if (reducedMotion) progressRef.current = 0.52;

    let gsapContext: gsap.Context | null = null;
    if (!reducedMotion) {
      gsap.registerPlugin(ScrollTrigger);
      gsapContext = gsap.context(() => {
        ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressRef.current = self.progress;
            const index = Math.min(STEPS.length - 1, Math.floor(self.progress * STEPS.length + 0.08));
            if (index !== activeRef.current) {
              activeRef.current = index;
              setActive(index);
            }
          },
        });
      }, section);
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = 1;
    let raf = 0;
    const start = performance.now();

    const resize = () => {
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      const mobile = width < 760;
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.15 : 1.5);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      if (reducedRef.current) draw(performance.now());
    };

    const draw = (now: number) => {
      if (document.hidden || !inViewRef.current) return;
      const mobile = width < 760;
      const p = reducedRef.current ? progressRef.current : smoothRef.current;
      const time = (now - start) / 1000;
      const vx = width * 0.5;
      const vy = height * (mobile ? 0.44 : 0.46);
      const corridor = Math.min(width, height * 1.5);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Deep corridor gradient
      const bg = ctx.createRadialGradient(vx, vy, 4, vx, vy, Math.max(width, height) * 0.82);
      bg.addColorStop(0, 'rgba(38, 130, 168, 0.3)');
      bg.addColorStop(0.24, 'rgba(10, 30, 48, 0.76)');
      bg.addColorStop(0.6, 'rgba(5, 9, 15, 0.96)');
      bg.addColorStop(1, '#020304');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Vanishing point portal
      const portalR = corridor * (0.032 + p * 0.045);
      ctx.save();
      ctx.translate(vx, vy);
      const portalGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, portalR * 2.6);
      portalGlow.addColorStop(0, `rgba(165, 243, 255, ${0.5 + Math.sin(time * 1.4) * 0.08})`);
      portalGlow.addColorStop(0.35, 'rgba(75, 206, 255, 0.24)');
      portalGlow.addColorStop(1, 'rgba(20, 90, 130, 0)');
      ctx.fillStyle = portalGlow;
      ctx.beginPath();
      ctx.arc(0, 0, portalR * 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(140, 236, 255, 0.72)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, portalR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(137, 112, 255, 0.55)';
      ctx.beginPath();
      ctx.arc(0, 0, portalR * 1.42, time * 0.3, time * 0.3 + Math.PI * 1.2);
      ctx.stroke();
      ctx.restore();

      // Ceiling and floor rails converging to the vanishing point
      ctx.save();
      ctx.lineWidth = 1;
      for (let i = -7; i <= 7; i += 1) {
        ctx.strokeStyle = `rgba(90, 208, 245, ${0.08 + p * 0.08})`;
        ctx.beginPath();
        ctx.moveTo(vx + i * width * 0.012, vy);
        ctx.lineTo(vx + i * width * 0.19, height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(vx + i * width * 0.012, vy);
        ctx.lineTo(vx + i * width * 0.19, 0);
        ctx.stroke();
      }
      for (let j = 0; j < 10; j += 1) {
        const t = ((j / 10 + p * 1.45 + time * 0.035) % 1 + 1) % 1;
        const yFloor = vy + Math.pow(t, 2) * (height - vy) * 1.08;
        const yCeil = vy - Math.pow(t, 2) * vy * 1.04;
        ctx.strokeStyle = `rgba(90, 208, 245, ${0.04 + t * 0.12})`;
        ctx.beginPath();
        ctx.moveTo(0, yFloor);
        ctx.lineTo(width, yFloor);
        ctx.stroke();
        ctx.strokeStyle = `rgba(123, 111, 255, ${0.03 + t * 0.07})`;
        ctx.beginPath();
        ctx.moveTo(0, yCeil);
        ctx.lineTo(width, yCeil);
        ctx.stroke();
      }
      ctx.restore();

      // Server towers on both sides
      const perSide = mobile ? 5 : 7;
      for (let sideIndex = 0; sideIndex < 2; sideIndex += 1) {
        const side = sideIndex === 0 ? -1 : 1;
        for (let i = 0; i < perSide; i += 1) {
          const depth = ((i / perSide + p * 1.55) % 1 + 1) % 1;
          const t = 0.08 + depth * 0.95;
          const z = Math.pow(t, 1.62);
          const rackW = corridor * (0.1 + z * 0.5);
          const rackX = vx + side * (corridor * (0.055 + z * 0.57) + rackW * 0.5);
          const topY = vy - corridor * (0.03 + z * 0.47);
          const bottomY = vy + corridor * (0.06 + z * 0.5);
          const rackH = bottomY - topY;
          const alpha = Math.min(1, depth * 5) * Math.min(1, (1 - depth) * 4.5);
          if (alpha <= 0.01) continue;

          const grad = ctx.createLinearGradient(rackX - rackW, 0, rackX + rackW, 0);
          grad.addColorStop(0, `rgba(8, 13, 20, ${0.94 * alpha})`);
          grad.addColorStop(0.65, `rgba(13, 23, 34, ${0.95 * alpha})`);
          grad.addColorStop(1, `rgba(29, 59, 78, ${0.8 * alpha})`);
          ctx.fillStyle = grad;
          roundRect(ctx, rackX, topY, rackW, rackH, Math.max(2, z * 9));
          ctx.fill();

          ctx.strokeStyle = `rgba(100, 224, 255, ${(0.24 + z * 0.32) * alpha})`;
          ctx.lineWidth = Math.max(1, z * 1.6);
          roundRect(ctx, rackX, topY, rackW, rackH, Math.max(2, z * 9));
          ctx.stroke();

          // inner face toward the corridor
          const faceX = side < 0 ? rackX + rackW * 0.84 : rackX + rackW * 0.08;
          const faceW = rackW * 0.1;
          const rows = mobile ? 6 : 9;
          for (let r = 0; r < rows; r += 1) {
            const ry = topY + rackH * (0.09 + (r / rows) * 0.82);
            ctx.fillStyle = `rgba(7, 12, 18, ${0.8 * alpha})`;
            ctx.fillRect(faceX, ry, faceW, Math.max(1.5, rackH * 0.028));
            const blink = Math.sin(time * 2.3 + r * 1.7 + side * 2.1 + i * 1.3);
            if (blink > -0.2) {
              const c = (r + i) % 4 === 0 ? '154, 128, 255' : (r + i) % 3 === 0 ? '180, 245, 255' : '84, 228, 255';
              ctx.fillStyle = `rgba(${c}, ${(0.5 + (blink + 1) * 0.2) * alpha})`;
              ctx.fillRect(faceX + faceW * 0.22, ry + Math.max(0.5, rackH * 0.01), faceW * 0.56, Math.max(1.2, rackH * 0.012));
            }
          }

          // top status strip
          if (z > 0.2) {
            ctx.fillStyle = `rgba(122, 234, 255, ${0.5 * alpha})`;
            ctx.fillRect(rackX + rackW * 0.08, topY + Math.max(2, rackH * 0.028), rackW * 0.84, Math.max(1, rackH * 0.006));
          }
        }
      }

      // Data streams rushing through the corridor
      ctx.save();
      ctx.lineCap = 'round';
      const streamCount = mobile ? 16 : 32;
      for (let i = 0; i < streamCount; i += 1) {
        const lane = ((i * 0.618033 + 0.11) % 1) * 2 - 1;
        const phase = ((p * 2.1 + time * 0.07 + i * 0.137) % 1 + 1) % 1;
        const tNear = 0.1 + phase * 0.9;
        const tFar = Math.max(0.06, tNear - 0.075 - (i % 4) * 0.012);
        const nearX = vx + lane * corridor * 0.65 * Math.pow(tNear, 1.55);
        const nearY = vy + lane * 0.72 * corridor * 0.45 * Math.pow(tNear, 1.55) * (i % 3 === 0 ? -0.55 : 0.65);
        const farX = vx + lane * corridor * 0.65 * Math.pow(tFar, 1.55);
        const farY = vy + lane * 0.72 * corridor * 0.45 * Math.pow(tFar, 1.55) * (i % 3 === 0 ? -0.55 : 0.65);
        const alpha = Math.sin(Math.PI * phase) * 0.62;
        ctx.strokeStyle = i % 5 === 0 ? `rgba(159, 131, 255, ${alpha})` : `rgba(122, 231, 255, ${alpha})`;
        ctx.lineWidth = 0.8 + Math.pow(phase, 3) * 2.4;
        ctx.beginPath();
        ctx.moveTo(farX, farY);
        ctx.lineTo(nearX, nearY);
        ctx.stroke();
      }
      ctx.restore();

      // Bottom fade for overlay readability
      const fade = ctx.createLinearGradient(0, height * 0.42, 0, height);
      fade.addColorStop(0, 'rgba(3, 5, 8, 0)');
      fade.addColorStop(0.7, 'rgba(3, 5, 8, 0.78)');
      fade.addColorStop(1, 'rgba(3, 5, 8, 0.96)');
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, width, height);
    };

    const loop = (now: number) => {
      if (!reducedRef.current) {
        smoothRef.current += (progressRef.current - smoothRef.current) * 0.075;
        draw(now);
      }
      raf = window.requestAnimationFrame(loop);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    window.addEventListener('resize', resize);
    resize();

    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? true;
      });
      io.observe(section);
    }

    raf = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      io?.disconnect();
      window.removeEventListener('resize', resize);
      gsapContext?.revert();
    };
  }, []);

  return (
    <section id="story" ref={sectionRef} className={`story ${reduced ? 'is-static' : ''}`} data-atmosphere="infra" aria-labelledby="story-heading">
      <div className="story-sticky">
        <canvas ref={canvasRef} className="story-canvas" aria-hidden="true" />
        <div className="story-shade" aria-hidden="true" />

        <div className="story-hud container" aria-hidden="true">
          <span>
            <i className="signal-dot" /> INSIDE THE NETWORK
          </span>
          <span>{reduced ? 'STATIC VIEW' : `${STEPS[active].index} / 04`}</span>
        </div>

        <div className="story-content container">
          <div className="story-intro">
            <p className="eyebrow">THE HEXACLOUDS UNIVERSE</p>
            <h2 id="story-heading" className="story-title">
              Travel through
              <br />
              <span>the infrastructure.</span>
            </h2>
          </div>

          <ol className="story-steps">
            {STEPS.map((step, index) => (
              <li key={step.index} className={`story-step ${index === active ? 'is-active' : ''}`}>
                <span className="story-step-number">{step.index}</span>
                <div className="story-step-body">
                  <p className="story-step-kicker">{step.kicker}</p>
                  <h3>{step.title}</h3>
                  <p className="story-step-copy">{step.copy}</p>
                  <p className="story-step-tag">{step.tag}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="story-progress container" aria-hidden="true">
          <div className="story-progress-track">
            <div className="story-progress-fill" style={{ transform: `scaleX(${(active + 1) / STEPS.length})` }} />
          </div>
          <span>SCROLL TO TRAVERSE</span>
        </div>
      </div>
    </section>
  );
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}
