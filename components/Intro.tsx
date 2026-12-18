'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SkipForward, Volume2, VolumeX } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { asset } from '@/lib/assets';

const SCENE_TIMES = [0, 950, 2050, 3350, 4450];
const LEAVE_AT = 4950;
const TOTAL = 5600;
const SCENE_COPY = [
  { index: '01', name: 'THE VOID', line: 'Before the first packet, there is silence.' },
  { index: '02', name: 'ENERGY FORMATION', line: 'Architecture takes shape in the dark.' },
  { index: '03', name: 'THE SIGNAL', line: 'HEXACLOUDS.' },
  { index: '04', name: 'THE DIGITAL WORLD', line: 'Enter the infrastructure.' },
  { index: '05', name: 'YOUR UNIVERSE', line: 'The next generation starts here.' },
];

type AudioRig = {
  ctx: AudioContext;
  master: GainNode;
  oscillators: OscillatorNode[];
};

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a * 1664525 + 1013904223) % 4294967296;
    return a / 4294967296;
  };
}

export default function Intro() {
  const [active, setActive] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [scene, setScene] = useState(0);
  const [sound, setSound] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timers = useRef<number[]>([]);
  const startRef = useRef(0);
  const speedRef = useRef(1);
  const leavingRef = useRef(false);
  const audioRef = useRef<AudioRig | null>(null);

  const stopSound = useCallback(() => {
    const rig = audioRef.current;
    audioRef.current = null;
    if (!rig) return;
    try {
      rig.master.gain.cancelScheduledValues(rig.ctx.currentTime);
      rig.master.gain.setTargetAtTime(0, rig.ctx.currentTime, 0.08);
      rig.oscillators.forEach((osc) => {
        try {
          osc.stop(rig.ctx.currentTime + 0.4);
        } catch {
          /* already stopped */
        }
      });
      window.setTimeout(() => {
        void rig.ctx.close().catch(() => undefined);
      }, 500);
    } catch {
      /* audio is optional */
    }
  }, []);

  const finish = useCallback(
    (instant = false) => {
      if (leavingRef.current) return;
      leavingRef.current = true;
      try {
        window.sessionStorage.setItem('hexa-intro-seen', '1');
      } catch {
        /* private mode: intro can replay, it is still skippable */
      }
      setLeaving(true);
      stopSound();
      setSound(false);
      const delay = instant ? 280 : 640;
      const timer = window.setTimeout(() => {
        setActive(false);
        document.body.classList.remove('intro-lock');
      }, delay);
      timers.current.push(timer);
    },
    [stopSound],
  );

  const toggleSound = () => {
    if (audioRef.current) {
      stopSound();
      setSound(false);
      return;
    }
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return;
    try {
      const ctx = new AudioCtor();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      const freqs = [48, 72, 96.5, 144];
      const oscillators = freqs.map((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = index % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        gain.gain.value = index === 0 ? 0.5 : 0.12 / (index + 1);
        osc.connect(gain);
        gain.connect(master);
        osc.start();
        return osc;
      });
      master.gain.setTargetAtTime(0.055, ctx.currentTime, 1.1);
      audioRef.current = { ctx, master, oscillators };
      setSound(true);
    } catch {
      setSound(false);
    }
  };

  // Start once per browser session. Reduced-motion visitors go straight to the site.
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem('hexa-intro-seen') === '1';
    } catch {
      seen = false;
    }

    // The seen flag is written only when the intro finishes or is skipped, so a
    // React Strict Mode remount restarts the sequence instead of skipping it.
    if (reduced || seen) {
      setActive(false);
      return undefined;
    }

    const speed = window.matchMedia('(max-width: 760px)').matches ? 1.28 : 1;
    speedRef.current = speed;
    startRef.current = performance.now();
    leavingRef.current = false;
    setLeaving(false);
    setScene(0);
    setActive(true);
    document.body.classList.add('intro-lock');

    SCENE_TIMES.forEach((time, index) => {
      const timer = window.setTimeout(() => setScene(index), time / speed);
      timers.current.push(timer);
    });
    const leaveTimer = window.setTimeout(() => finish(false), LEAVE_AT / speed);
    const endTimer = window.setTimeout(() => {
      setActive(false);
      document.body.classList.remove('intro-lock');
    }, TOTAL / speed);
    timers.current.push(leaveTimer, endTimer);

    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
      timers.current = [];
      document.body.classList.remove('intro-lock');
      const rig = audioRef.current;
      if (rig) {
        audioRef.current = null;
        rig.oscillators.forEach((osc) => {
          try {
            osc.stop();
          } catch {
            /* noop */
          }
        });
        void rig.ctx.close().catch(() => undefined);
      }
    };
  }, [finish]);

  // Procedural cinematic canvas: void, energy, architecture, digital world.
  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;

    const random = seeded(4242);
    const mobile = window.matchMedia('(max-width: 760px)').matches;
    const dust = Array.from({ length: mobile ? 70 : 150 }, () => ({
      x: random(),
      y: random(),
      z: 0.25 + random() * 1.2,
      size: 0.5 + random() * 1.8,
      phase: random() * Math.PI * 2,
      hue: random() > 0.8 ? 'violet' : random() > 0.45 ? 'cyan' : 'white',
    }));
    const racks = Array.from({ length: mobile ? 6 : 10 }, (_, index) => ({
      side: index % 2 === 0 ? -1 : 1,
      depth: Math.floor(index / 2),
      offset: random(),
      height: 0.3 + random() * 0.34,
      width: 0.05 + random() * 0.05,
      seed: random() * 100,
    }));

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = 1;
    let raf = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };

    const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
    const ease = (value: number) => 1 - Math.pow(1 - clamp01(value), 3);

    const lightning = (x1: number, y1: number, x2: number, y2: number, segments: number, jitter: number) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let i = 1; i < segments; i += 1) {
        const t = i / segments;
        const x = x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter;
        const y = y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter * 0.55;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    const draw = (now: number) => {
      const seconds = ((now - startRef.current) / 1000) * speedRef.current;
      const pVoid = ease(seconds / 0.9);
      const pEnergy = ease((seconds - 0.75) / 1.25);
      const pReveal = ease((seconds - 1.85) / 1.25);
      const pWorld = ease((seconds - 3.1) / 1.35);
      const pExit = ease((seconds - 4.55) / 0.9);
      const mobileNow = width < 760;
      const horizon = height * 0.6;
      const vx = width * 0.5;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Deep-space base
      const bg = ctx.createRadialGradient(vx, horizon, 10, vx, horizon, Math.max(width, height) * 0.78);
      bg.addColorStop(0, `rgba(18, 74, 98, ${0.25 + pEnergy * 0.3})`);
      bg.addColorStop(0.45, `rgba(8, 18, 34, ${0.55 + pEnergy * 0.2})`);
      bg.addColorStop(1, '#020304');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      // Energy haze
      const haze = ctx.createLinearGradient(0, horizon - height * 0.25, 0, height);
      haze.addColorStop(0, 'rgba(53, 180, 255, 0)');
      haze.addColorStop(0.55, `rgba(37, 150, 214, ${pEnergy * 0.12})`);
      haze.addColorStop(1, 'rgba(3, 6, 10, 0)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, width, height);

      // Dust / stars
      dust.forEach((particle) => {
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(seconds * 1.8 + particle.phase));
        const drift = seconds * 5 * particle.z;
        const x = ((particle.x * width + drift * 0.4) % width + width) % width;
        const y = ((particle.y * height - drift * 0.25) % height + height) % height;
        const alpha = pVoid * twinkle * (0.25 + particle.z * 0.4) * (1 - pExit * 0.5);
        ctx.fillStyle =
          particle.hue === 'violet'
            ? `rgba(154, 128, 255, ${alpha})`
            : particle.hue === 'cyan'
              ? `rgba(118, 231, 255, ${alpha})`
              : `rgba(240, 252, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, particle.size * particle.z * (mobileNow ? 0.75 : 1), 0, Math.PI * 2);
        ctx.fill();
      });

      // Floor grid
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(85, 215, 255, ${(0.05 + pEnergy * 0.17) * (1 - pExit * 0.6)})`;
      const floorTop = horizon;
      for (let i = 0; i < 15; i += 1) {
        const t = (i + ((seconds * 0.35) % 1)) / 15;
        const y = floorTop + Math.pow(t, 2.25) * (height - floorTop) * 0.95;
        ctx.globalAlpha = 0.2 + t * 0.8;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      for (let i = -12; i <= 12; i += 1) {
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(vx + i * width * 0.022, floorTop);
        ctx.lineTo(vx + i * width * 0.17, height);
        ctx.stroke();
      }
      ctx.restore();

      // Lightning arcs across the sky
      ctx.save();
      ctx.lineCap = 'round';
      const arcAlpha = Math.sin(Math.PI * clamp01((seconds - 0.75) / 2.2)) * 0.55 + pReveal * 0.2;
      if (arcAlpha > 0.02) {
        ctx.shadowColor = 'rgba(92, 224, 255, 0.8)';
        ctx.shadowBlur = 16;
        ctx.strokeStyle = `rgba(152, 238, 255, ${arcAlpha})`;
        ctx.lineWidth = 1.2;
        lightning(vx - width * 0.42, height * 0.18, vx - width * 0.08, horizon * 0.86, 12, width * 0.06);
        lightning(vx + width * 0.38, height * 0.12, vx + width * 0.1, horizon * 0.84, 12, width * 0.055);
        ctx.strokeStyle = `rgba(154, 128, 255, ${arcAlpha * 0.65})`;
        lightning(vx - width * 0.3, height * 0.34, vx + width * 0.24, height * 0.2, 15, width * 0.045);
      }
      ctx.restore();

      // Central light shaft
      if (pReveal > 0.01) {
        const beam = ctx.createLinearGradient(0, 0, 0, horizon);
        beam.addColorStop(0, 'rgba(120, 232, 255, 0)');
        beam.addColorStop(0.4, `rgba(120, 232, 255, ${0.16 * pReveal})`);
        beam.addColorStop(1, `rgba(160, 244, 255, ${0.03 * pReveal})`);
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(vx - width * (0.03 + pReveal * 0.02), 0);
        ctx.lineTo(vx + width * (0.03 + pReveal * 0.02), 0);
        ctx.lineTo(vx + width * 0.26, horizon);
        ctx.lineTo(vx - width * 0.26, horizon);
        ctx.closePath();
        ctx.fill();
      }

      // Server monoliths, growing from darkness and rushing toward the camera
      ctx.save();
      racks.forEach((rack) => {
        const rise = ease((seconds - 0.8 - rack.depth * 0.08) / 1.5);
        const zoomPhase = ((seconds * 0.23 + rack.offset) % 1 + 1) % 1;
        const perspective = 0.22 + zoomPhase * zoomPhase * 1.25;
        const scale = mobileNow ? 0.62 : 1;
        const w = rack.width * width * scale * (0.5 + perspective);
        const h = rack.height * height * rise * perspective;
        if (h < 2) return;
        const x = rack.side < 0 ? vx - width * 0.12 - perspective * width * 0.34 - w : vx + width * 0.12 + perspective * width * 0.34;
        const baseY = horizon + (height - horizon) * 0.45 * perspective;
        const topY = baseY - h;
        const shade = ctx.createLinearGradient(x, 0, x + w, 0);
        const bright = rack.side < 0 ? 0.1 : 0.05;
        shade.addColorStop(0, `rgba(9, 15, 22, ${0.82 * rise})`);
        shade.addColorStop(0.55, `rgba(12, 24, 34, ${0.9 * rise})`);
        shade.addColorStop(1, `rgba(${Math.round(32 + bright * 160)}, 74, 96, ${0.52 * rise})`);
        ctx.fillStyle = shade;
        ctx.fillRect(x, topY, w, h);
        ctx.strokeStyle = `rgba(96, 224, 255, ${0.32 * rise})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, topY + 0.5, w - 1, h - 1);

        const ledCount = mobileNow ? 5 : 8;
        const edgeX = rack.side < 0 ? x + w - w * 0.16 : x + w * 0.1;
        for (let l = 0; l < ledCount; l += 1) {
          if (Math.sin(rack.seed + l * 4.1 + seconds * 3.2) < -0.35) continue;
          const ly = topY + h * (0.12 + (l / ledCount) * 0.76);
          ctx.fillStyle = l % 3 === 0 ? 'rgba(160, 130, 255, 0.72)' : l % 3 === 1 ? 'rgba(101, 230, 255, 0.78)' : 'rgba(226, 251, 255, 0.6)';
          ctx.fillRect(edgeX, ly, w * 0.07, Math.max(1.5, h * 0.012));
        }
      });
      ctx.restore();

      // Speed lines for the digital-world fly-through
      if (pWorld > 0.02) {
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < (mobileNow ? 14 : 28); i += 1) {
          const angle = random() * Math.PI * 2;
          const radiusStart = 80 + random() * Math.max(width, height) * 0.25;
          const radiusEnd = radiusStart + 60 + random() * Math.max(width, height) * 0.42 * pWorld;
          const alpha = (0.06 + random() * 0.18) * pWorld * (1 - pExit * 0.6);
          ctx.strokeStyle = i % 5 === 0 ? `rgba(150, 126, 255, ${alpha})` : `rgba(124, 230, 255, ${alpha})`;
          ctx.lineWidth = 0.7 + random() * 1.2;
          ctx.beginPath();
          ctx.moveTo(vx + Math.cos(angle) * radiusStart, horizon + Math.sin(angle) * radiusStart * 0.62);
          ctx.lineTo(vx + Math.cos(angle) * radiusEnd, horizon + Math.sin(angle) * radiusEnd * 0.62);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Fade all canvas art as the curtains open
      if (pExit > 0.01) {
        ctx.fillStyle = `rgba(2, 3, 5, ${pExit * 0.5})`;
        ctx.fillRect(0, 0, width, height);
      }

      raf = window.requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    raf = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [active]);

  if (!active) return null;
  const copy = SCENE_COPY[scene] || SCENE_COPY[0];

  return (
    <div className={`intro scene-${scene} ${leaving ? 'is-leaving' : ''}`} role="dialog" aria-modal="true" aria-label="HexaClouds introduction">
      <canvas ref={canvasRef} className="intro-canvas" aria-hidden="true" />
      <div className="intro-photo" style={{ backgroundImage: "url('" + asset('/images/photos/server-racks.jpg') + "')" }} aria-hidden="true" />
      <div className="intro-vignette" aria-hidden="true" />
      <div className="intro-scan" aria-hidden="true" />

      <div className="intro-top">
        <div className="intro-wordmark">
          <BrandMark size={26} />
          <span>HEXACLOUDS</span>
          <em>SYSTEM BOOT</em>
        </div>
        <div className="intro-controls">
          <button type="button" className="intro-control" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? 'Turn intro sound off' : 'Turn intro sound on'}>
            {sound ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
            <span>SOUND {sound ? 'ON' : 'OFF'}</span>
          </button>
          <button type="button" className="intro-skip" onClick={() => finish(true)}>
            <span>Skip intro</span>
            <SkipForward size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="intro-reveal" aria-hidden="true">
        <div className="intro-reveal-glow" />
        <BrandMark size={78} className="intro-reveal-mark" />
        <div className="intro-reveal-title">
          {'HEXACLOUDS'.split('').map((letter, index) => (
            <span key={`${letter}-${index}`} style={{ transitionDelay: `${index * 55}ms` }}>
              {letter}
            </span>
          ))}
        </div>
        <p className="intro-reveal-tag">YOUR INFRASTRUCTURE. YOUR RULES. YOUR UNIVERSE.</p>
      </div>

      <div className="intro-bottom">
        <div className="intro-caption" aria-live="polite">
          <span className="intro-caption-index">{copy.index}</span>
          <div>
            <p className="intro-caption-name">{copy.name}</p>
            <p className="intro-caption-line">{copy.line}</p>
          </div>
        </div>
        <div className="intro-steps" aria-hidden="true">
          {SCENE_COPY.map((item, index) => (
            <div key={item.index} className={`intro-step ${index === scene ? 'is-active' : ''} ${index < scene ? 'is-done' : ''}`}>
              <span className="intro-step-bar" />
              <span className="intro-step-label">{item.index}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="intro-curtain intro-curtain-top" aria-hidden="true" />
      <div className="intro-curtain intro-curtain-bottom" aria-hidden="true" />
    </div>
  );
}
