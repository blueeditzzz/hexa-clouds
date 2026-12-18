'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SkipForward, Volume2, VolumeX } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';

/**
 * Cinematic opening sequence for the HexaClouds login-first entry.
 * Black atmosphere -> brand spark -> server monoliths rise -> name + tagline -> final logo reveal -> login page.
 * Total run time is about 5.6 seconds on desktop and faster on small screens.
 * Reduced-motion visitors skip it immediately. Sound is optional and starts only on a click.
 */
const PHASE_AT = [0, 500, 1750, 3100, 5100];
const LEAVE_AT = 6000;
const TOTAL = 6750;

const KEY_TIMES = PHASE_AT;
const KEY_LABELS = ['VOID', 'BRAND', 'INFRASTRUCTURE', 'IDENTITY', 'REVEAL'];

type AudioRig = {
  ctx: AudioContext;
  master: GainNode;
  nodes: AudioNode[];
  oscs: OscillatorNode[];
};

function prng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

export default function CinematicIntro({ replay = false }: { replay?: boolean }) {
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [sound, setSound] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timers = useRef<number[]>([]);
  const startRef = useRef(0);
  const speedRef = useRef(1);
  const leavingRef = useRef(false);
  const activeRef = useRef(false);
  const audioRef = useRef<AudioRig | null>(null);

  const stopSound = useCallback(() => {
    const rig = audioRef.current;
    audioRef.current = null;
    if (!rig) return;
    try {
      const now = rig.ctx.currentTime;
      rig.master.gain.cancelScheduledValues(now);
      rig.master.gain.setTargetAtTime(0, now, 0.08);
      rig.oscs.forEach((osc) => {
        try {
          osc.stop(now + 0.45);
        } catch {
          /* already stopped */
        }
      });
      window.setTimeout(() => {
        void rig.ctx.close().catch(() => undefined);
      }, 550);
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
        /* storage can be blocked; intro stays skippable next time */
      }
      setLeaving(true);
      stopSound();
      setSound(false);
      const timer = window.setTimeout(
        () => {
          activeRef.current = false;
          setActive(false);
          document.body.classList.remove('intro-lock');
        },
        instant ? 260 : 700,
      );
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
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    try {
      const ctx = new Ctor();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);

      // Deep cinematic drone with slow detune movement.
      const droneFreqs = [36, 54, 72.5, 108];
      const oscs: OscillatorNode[] = [];
      const nodes: AudioNode[] = [];
      droneFreqs.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 320;
        osc.type = index < 2 ? 'sawtooth' : 'triangle';
        osc.frequency.value = freq;
        osc.detune.value = index % 2 === 0 ? -6 : 5;
        gain.gain.value = index === 0 ? 0.28 : 0.2 / (index + 1);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(master);
        osc.start();
        oscs.push(osc);
        nodes.push(gain, filter);
      });

      // Rising airy sweep that peaks at the logo reveal.
      const sweep = ctx.createOscillator();
      const sweepGain = ctx.createGain();
      sweep.type = 'sine';
      sweep.frequency.setValueAtTime(120, ctx.currentTime);
      sweep.frequency.exponentialRampToValueAtTime(620, ctx.currentTime + 0.5);
      sweep.frequency.exponentialRampToValueAtTime(1100, ctx.currentTime + 3.6);
      sweepGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      sweepGain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 1.2);
      sweepGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 4.4);
      sweep.connect(sweepGain);
      sweepGain.connect(master);
      sweep.start();
      sweep.stop(ctx.currentTime + 4.6);
      oscs.push(sweep);
      nodes.push(sweepGain);

      // Impact boom at the final reveal.
      const boom = ctx.createOscillator();
      const boomGain = ctx.createGain();
      boom.type = 'sine';
      const impactAt = ctx.currentTime + 4.0 / speedRef.current;
      boom.frequency.setValueAtTime(96, impactAt);
      boom.frequency.exponentialRampToValueAtTime(34, impactAt + 1.1);
      boomGain.gain.setValueAtTime(0.0001, impactAt);
      boomGain.gain.exponentialRampToValueAtTime(0.32, impactAt + 0.04);
      boomGain.gain.exponentialRampToValueAtTime(0.0001, impactAt + 1.3);
      boom.connect(boomGain);
      boomGain.connect(master);
      boom.start(impactAt);
      boom.stop(impactAt + 1.4);
      oscs.push(boom);
      nodes.push(boomGain);

      master.gain.setTargetAtTime(0.075, ctx.currentTime, 0.6);
      audioRef.current = { ctx, master, nodes, oscs };
      setSound(true);
    } catch {
      setSound(false);
    }
  };

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem('hexa-intro-seen') === '1';
    } catch {
      seen = false;
    }
    if (reduced || (seen && !replay)) {
      setActive(false);
      try {
        window.sessionStorage.setItem('hexa-intro-seen', '1');
      } catch {
        /* ignore */
      }
      return undefined;
    }

    const speed = window.matchMedia('(max-width: 760px)').matches ? 1.18 : 1;
    speedRef.current = speed;
    startRef.current = performance.now();
    leavingRef.current = false;
    activeRef.current = true;
    setLeaving(false);
    setPhase(0);
    setActive(true);
    document.body.classList.add('intro-lock');

    KEY_TIMES.forEach((time, index) => {
      const timer = window.setTimeout(() => setPhase(index), time / speed);
      timers.current.push(timer);
    });
    const leaveTimer = window.setTimeout(() => finish(false), LEAVE_AT / speed);
    const endTimer = window.setTimeout(() => {
      activeRef.current = false;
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
        rig.oscs.forEach((osc) => {
          try {
            osc.stop();
          } catch {
            /* noop */
          }
        });
        void rig.ctx.close().catch(() => undefined);
      }
    };
  }, [finish, replay]);

  // 3D-inspired canvas: starfield, hex core, server monoliths, light floor and camera push.
  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;

    const rand = prng(90210);
    const mobile = window.matchMedia('(max-width: 760px)').matches;
    const stars = Array.from({ length: mobile ? 65 : 135 }, () => ({
      x: rand(),
      y: rand(),
      z: 0.2 + rand() * 1.3,
      s: 0.4 + rand() * 1.6,
      p: rand() * Math.PI * 2,
      c: rand() > 0.82 ? 2 : rand() > 0.4 ? 1 : 0,
    }));
    const racks = Array.from({ length: mobile ? 6 : 12 }, (_, i) => ({
      lane: i % 2 === 0 ? -1 : 1,
      road: Math.floor(i / 2),
      travel: rand(),
      height: 0.34 + rand() * 0.38,
      width: 0.055 + rand() * 0.05,
      seed: rand() * 50,
    }));

    let W = window.innerWidth;
    let H = window.innerHeight;
    let dpr = 1;
    let raf = 0;

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.25);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    };

    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const easeOut = (v: number) => 1 - Math.pow(1 - clamp(v), 3);
    const easeInOut = (v: number) => {
      const t = clamp(v);
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };

    const hexPoints = (cx: number, cy: number, radius: number, rot: number, squash: number) =>
      Array.from({ length: 6 }, (_, i) => {
        const a = rot + (i * Math.PI) / 3;
        return { x: cx + Math.cos(a) * radius, y: cy + Math.sin(a) * radius * squash };
      });

    const poly = (points: { x: number; y: number }[]) => {
      ctx.beginPath();
      points.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.closePath();
    };

    const draw = (now: number) => {
      const t = ((now - startRef.current) / 1000) * speedRef.current;
      const pBrand = easeOut((t - 0.45) / 1.1);
      const pRacks = easeOut((t - 1.15) / 1.6);
      const pCore = easeInOut((t - 0.2) / 1.4);
      const pReveal = easeOut((t - 3.55) / 0.9);
      const pExit = easeInOut((t - 4.25) / 0.9);
      const horiz = H * 0.64;
      const vx = W * 0.5;
      const cam = 1 + easeInOut(t / 4.7) * 0.16 - pExit * 0.04;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // Black cinematic base with layered radial lighting.
      ctx.fillStyle = '#010203';
      ctx.fillRect(0, 0, W, H);
      const halo = ctx.createRadialGradient(vx, horiz * 0.9, 8, vx, horiz * 0.9, Math.max(W, H) * 0.82);
      halo.addColorStop(0, `rgba(38, 142, 186, ${0.1 + pBrand * 0.24})`);
      halo.addColorStop(0.4, `rgba(12, 36, 58, ${0.18 + pRacks * 0.3})`);
      halo.addColorStop(1, 'rgba(1,2,3,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);

      // Starfield with depth parallax.
      stars.forEach((st) => {
        const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 1.6 + st.p));
        const drift = t * 10 * st.z;
        const x = (((st.x * W + drift * 0.3) % W) + W) % W;
        const y = (((st.y * H - drift * 0.22) % H) + H) % H;
        const alpha = tw * (0.18 + st.z * 0.36) * (0.35 + pBrand * 0.65) * (1 - pExit * 0.75);
        ctx.fillStyle = st.c === 2 ? `rgba(168,140,255,${alpha})` : st.c === 1 ? `rgba(117,231,255,${alpha})` : `rgba(240,250,255,${alpha * 0.85})`;
        ctx.beginPath();
        ctx.arc(x, y, st.s * st.z * (mobile ? 0.75 : 1), 0, Math.PI * 2);
        ctx.fill();
      });

      // Perspective light floor.
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(88, 214, 255, ${(0.04 + pRacks * 0.16) * (1 - pExit * 0.7)})`;
      const rows = mobile ? 11 : 16;
      for (let i = 0; i < rows; i += 1) {
        const u = (i + ((t * 0.32) % 1)) / rows;
        const y = horiz + Math.pow(u, 2.2) * (H - horiz) * 0.96;
        ctx.globalAlpha = 0.18 + u * 0.82;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      const cols = mobile ? 7 : 12;
      for (let i = -cols; i <= cols; i += 1) {
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(vx + i * W * 0.024, horiz);
        ctx.lineTo(vx + i * W * 0.19, H);
        ctx.stroke();
      }
      ctx.restore();

      // Horizon light bar.
      if (pBrand > 0.01) {
        const bar = ctx.createLinearGradient(vx - W * 0.42, 0, vx + W * 0.42, 0);
        bar.addColorStop(0, 'rgba(99,230,255,0)');
        bar.addColorStop(0.5, `rgba(150,240,255,${0.5 * pBrand * (1 - pExit)})`);
        bar.addColorStop(1, 'rgba(99,230,255,0)');
        ctx.fillStyle = bar;
        ctx.fillRect(vx - W * 0.42, horiz - 1, W * 0.84, 1.6);
      }

      // Server monoliths rushing toward the camera on both sides of the aisle.
      ctx.save();
      const maxDepth = mobile ? 3 : 5;
      racks.forEach((rack) => {
        const z = (((rack.travel + t * (0.2 + rack.road * 0.018)) % 1) + 1) % 1;
        const depth = 0.14 + z * z * 1.5;
        const rise = easeOut((t - 0.95 - rack.road * 0.09) / 1.35);
        const scale = mobile ? 0.7 : 1;
        const w = rack.width * W * scale * (0.42 + depth);
        const h = rack.height * H * rise * depth * (mobile ? 0.72 : 1);
        if (h < 2 || rise <= 0.01) return;
        const baseX = vx + rack.lane * (0.1 * W + depth * W * 0.36);
        const x = rack.lane < 0 ? baseX - w : baseX;
        const baseY = horiz + (H - horiz) * 0.52 * depth;
        const topY = baseY - h;
        const fade = Math.min(1, rise) * (1 - Math.max(0, pExit - 0.25)) * Math.max(0.25, 1 - z * 0.58);

        const body = ctx.createLinearGradient(x, 0, x + w, 0);
        if (rack.lane < 0) {
          body.addColorStop(0, `rgba(4,9,14,${0.9 * fade})`);
          body.addColorStop(0.7, `rgba(9,20,30,${0.92 * fade})`);
          body.addColorStop(1, `rgba(42,104,130,${0.55 * fade})`);
        } else {
          body.addColorStop(0, `rgba(42,104,130,${0.55 * fade})`);
          body.addColorStop(0.3, `rgba(9,20,30,${0.92 * fade})`);
          body.addColorStop(1, `rgba(4,9,14,${0.9 * fade})`);
        }
        ctx.fillStyle = body;
        ctx.fillRect(x, topY, w, h);

        // Edge light on the aisle side.
        ctx.strokeStyle = `rgba(102, 226, 255, ${0.38 * fade})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, topY + 0.5, w - 1, h - 1);
        const edgeX = rack.lane < 0 ? x + w - w * 0.6 : x + w * 0.56;
        ctx.fillStyle = `rgba(120, 232, 255, ${0.13 * fade})`;
        ctx.fillRect(edgeX, topY, w * 0.04, h);

        // Server LED strips and vents.
        const units = Math.max(3, Math.floor(h / (mobile ? 16 : 14)));
        for (let u = 0; u < units; u += 1) {
          const uy = topY + h * (0.08 + (u / units) * 0.84);
          const front = rack.lane < 0 ? x + w * 0.06 : x + w * 0.2;
          ctx.fillStyle = `rgba(132, 200, 224, ${0.08 * fade})`;
          ctx.fillRect(front, uy, w * 0.5, Math.max(1, h * 0.006));
          if (Math.sin(rack.seed + u * 3.7 + t * 5) > -0.2) {
            const lampX = rack.lane < 0 ? x + w * 0.86 : x + w * 0.1;
            const lamp = u % 5 === 0 ? 'rgba(163,136,255,0.9)' : u % 3 === 0 ? 'rgba(104,232,255,0.95)' : 'rgba(226,250,255,0.75)';
            ctx.fillStyle = lamp;
            ctx.globalAlpha = fade;
            ctx.fillRect(lampX, uy, Math.max(1.5, w * 0.05), Math.max(1.4, h * 0.011));
            ctx.globalAlpha = 1;
          }
        }
      });
      ctx.restore();

      // Central rotating hexagon core (3D-inspired double ring with projected depth).
      if (pCore > 0.01) {
        const cx = vx;
        const cy = H * 0.4;
        const radius = Math.min(W, H) * (mobile ? 0.16 : 0.148) * (0.5 + pCore * 0.5);
        const grow = 1 + pReveal * 0.35 + pExit * 0.12;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(grow, grow);
        ctx.globalAlpha = Math.min(1, pCore * 1.2) * (1 - pExit * 0.5);

        const rotA = t * 0.55;
        const rotB = -t * 0.38 + 0.5;
        const squash = 0.42 + 0.1 * Math.sin(t * 0.9);

        // Outer glow rings.
        for (let ring = 0; ring < 2; ring += 1) {
          const rr = radius * (2.15 + ring * 0.42) * (0.8 + pCore * 0.2);
          ctx.strokeStyle = `rgba(99, 230, 255, ${(0.12 - ring * 0.04) * pCore})`;
          ctx.lineWidth = 1;
          poly(hexPoints(0, 0, rr, rotB + ring * 0.4, squash + 0.28));
          ctx.stroke();
        }

        // Back prism face.
        const back = hexPoints(0, -radius * 0.22, radius, rotA, squash);
        ctx.fillStyle = 'rgba(16, 58, 82, 0.35)';
        poly(back);
        ctx.fill();
        ctx.strokeStyle = 'rgba(120, 224, 255, 0.4)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Connect front and back vertices for a prism look.
        const front = hexPoints(0, radius * 0.12, radius, rotA, squash);
        ctx.strokeStyle = 'rgba(99, 230, 255, 0.3)';
        ctx.lineWidth = 1;
        front.forEach((pt, i) => {
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(back[i].x, back[i].y);
          ctx.stroke();
        });

        // Front face with soft gradient fill.
        const face = ctx.createLinearGradient(-radius, -radius, radius, radius);
        face.addColorStop(0, `rgba(99, 230, 255, ${0.2 + pReveal * 0.25})`);
        face.addColorStop(0.5, 'rgba(8, 30, 44, 0.55)');
        face.addColorStop(1, `rgba(151, 130, 255, ${0.18 + pReveal * 0.25})`);
        ctx.fillStyle = face;
        poly(front);
        ctx.fill();
        // Soft halo drawn as two cheap strokes instead of a costly canvas shadow blur.
        ctx.strokeStyle = `rgba(99, 230, 255, ${0.1 + pReveal * 0.12})`;
        ctx.lineWidth = 7 + pReveal * 6;
        ctx.stroke();
        ctx.strokeStyle = `rgba(170, 240, 255, ${0.62 + pReveal * 0.3})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Inner hexagon wireframe.
        const inner = hexPoints(0, 0, radius * 0.56, -rotA * 1.3, squash);
        ctx.strokeStyle = `rgba(190, 246, 255, ${0.28 + pReveal * 0.34})`;
        ctx.lineWidth = 1;
        poly(inner);
        ctx.stroke();

        // Core spark.
        const spark = ctx.createRadialGradient(0, 0, 1, 0, 0, radius * 0.55);
        spark.addColorStop(0, `rgba(225, 252, 255, ${0.55 + pReveal * 0.4})`);
        spark.addColorStop(0.35, `rgba(99, 230, 255, ${0.22 + pReveal * 0.2})`);
        spark.addColorStop(1, 'rgba(99,230,255,0)');
        ctx.fillStyle = spark;
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Anamorphic flare at final logo reveal.
      if (pExit > 0.01) {
        const flare = ctx.createLinearGradient(0, H * 0.4, W, H * 0.4);
        flare.addColorStop(0, 'rgba(180,245,255,0)');
        flare.addColorStop(0.5, `rgba(190,248,255,${0.35 * pExit})`);
        flare.addColorStop(1, 'rgba(180,245,255,0)');
        ctx.fillStyle = flare;
        ctx.fillRect(0, H * 0.4 - 1, W, 2);
        ctx.fillStyle = `rgba(1, 2, 3, ${0.35 * pExit})`;
        ctx.fillRect(0, 0, W, H);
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

  return (
    <div className={`cine ${leaving ? 'is-leaving' : ''}`} data-phase={phase} role="dialog" aria-modal="true" aria-label="HexaClouds cinematic introduction">
      <canvas ref={canvasRef} className="cine-canvas" aria-hidden="true" />
      <div className="cine-photo" aria-hidden="true" />
      <div className="cine-vignette" aria-hidden="true" />
      <div className="cine-grain" aria-hidden="true" />
      <div className="cine-bars" aria-hidden="true">
        <span />
        <span />
      </div>

      <header className="cine-top">
        <div className="cine-brand">
          <BrandMark size={24} />
          <span>HEXACLOUDS</span>
          <em>INFRASTRUCTURE FILM</em>
        </div>
        <div className="cine-controls">
          <button type="button" className="cine-btn" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? 'Mute intro sound' : 'Play intro sound'}>
            {sound ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
            <span className="cine-btn-label">{sound ? 'Sound on' : 'Muted'}</span>
          </button>
          <button type="button" className="cine-btn cine-skip" onClick={() => finish(true)}>
            <span className="cine-btn-label">Skip</span>
            <SkipForward size={15} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="cine-stage" aria-hidden="true">
        <div className="cine-boot">
          <span className="cine-boot-line" />
          <p>EST. DELHI · MUMBAI · SINGAPORE</p>
        </div>

        <div className="cine-identity">
          <p className="cine-eyebrow">YOUR INFRASTRUCTURE. YOUR RULES.</p>
          <h1 className="cine-name" aria-label="HexaClouds">
            {'HEXACLOUDS'.split('').map((letter, i) => (
              <span key={`${letter}-${i}`} style={{ animationDelay: `${i * 48}ms` }}>
                {letter}
              </span>
            ))}
          </h1>
          <p className="cine-tagline">YOUR UNIVERSE.</p>
        </div>

        <div className="cine-final">
          <div className="cine-final-ring" />
          <div className="cine-final-ring cine-final-ring-2" />
          <BrandMark size={92} className="cine-final-mark" />
        </div>
      </div>

      <footer className="cine-foot" aria-hidden="true">
        <div className="cine-timeline">
          {KEY_LABELS.map((label, i) => (
            <div key={label} className={`cine-key ${i === phase ? 'is-active' : ''} ${i < phase ? 'is-done' : ''}`}>
              <span className="cine-key-bar"><i style={{ animationDuration: `${(i === KEY_LABELS.length - 1 ? (TOTAL - KEY_TIMES[i]) : KEY_TIMES[i + 1] - KEY_TIMES[i]) / speedRef.current}ms` }} /></span>
              <em>0{i + 1}</em>
              <span>{label}</span>
            </div>
          ))}
        </div>
        <p className="cine-foot-note">HEXACLOUDS // ENTERING SECURE CLIENT PORTAL</p>
      </footer>

      <div className="cine-wipe cine-wipe-a" aria-hidden="true" />
      <div className="cine-wipe cine-wipe-b" aria-hidden="true" />
    </div>
  );
}
