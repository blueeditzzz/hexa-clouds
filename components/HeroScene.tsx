'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function HeroScene({ className = '' }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setFailed(true);
      return;
    }

    const isMobile = window.matchMedia('(max-width: 760px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = mulberry32(7950);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.7));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x03060a, 0.026);
    const camera = new THREE.PerspectiveCamera(52, Math.max(mount.clientWidth, 1) / Math.max(mount.clientHeight, 1), 0.1, 130);
    camera.position.set(0, 1.25, isMobile ? 15.5 : 11.6);

    const world = new THREE.Group();
    world.position.x = isMobile ? 0 : 3.1;
    scene.add(world);

    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x0c1118, metalness: 0.92, roughness: 0.3, emissive: 0x03090d, emissiveIntensity: 0.8 });
    const midMetal = new THREE.MeshStandardMaterial({ color: 0x17222e, metalness: 0.88, roughness: 0.26, emissive: 0x061a23, emissiveIntensity: 0.9 });
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a2736,
      metalness: 0.55,
      roughness: 0.1,
      emissive: 0x0b7c9b,
      emissiveIntensity: 1.15,
      flatShading: true,
      transparent: true,
      opacity: 0.96,
    });
    const cyanGlow = new THREE.MeshBasicMaterial({ color: 0x64eaff, toneMapped: false });
    const iceGlow = new THREE.MeshBasicMaterial({ color: 0xd7f9ff, toneMapped: false });
    const violetGlow = new THREE.MeshBasicMaterial({ color: 0x8d70ff, toneMapped: false });
    const softCyan = new THREE.MeshBasicMaterial({ color: 0x3ad7f5, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const softViolet = new THREE.MeshBasicMaterial({ color: 0x7358ff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const wireMat = new THREE.MeshBasicMaterial({ color: 0x5fe8ff, wireframe: true, transparent: true, opacity: 0.16, toneMapped: false });
    const stripMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });

    // Lights
    scene.add(new THREE.HemisphereLight(0x8fdcff, 0x05070b, 0.85));
    const key = new THREE.DirectionalLight(0xa9e6ff, 2.3);
    key.position.set(4, 9, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x7a63ff, 1.5);
    rim.position.set(-7, 3, -6);
    scene.add(rim);
    const coreLight = new THREE.PointLight(0x3cd9ff, 85, 24, 2);
    coreLight.position.set(0, 1.2, 0.6);
    world.add(coreLight);
    const violetLight = new THREE.PointLight(0x7757ff, 55, 22, 2);
    violetLight.position.set(-3.8, 2.2, -2);
    world.add(violetLight);

    // Ground grid
    const grid = new THREE.GridHelper(90, 72, 0x1b7f9f, 0x0a1f2b);
    (grid.material as THREE.Material).transparent = true;
    (grid.material as THREE.Material).opacity = 0.32;
    grid.position.y = -5.4;
    grid.position.z = -10;
    world.add(grid);

    // Floating core platform
    const baseGroup = new THREE.Group();
    world.add(baseGroup);
    const slabA = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 3.25, 0.34, 6), darkMetal);
    slabA.position.y = -0.42;
    baseGroup.add(slabA);
    const slabB = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.6, 0.42, 6), midMetal);
    slabB.position.y = -0.86;
    baseGroup.add(slabB);
    const slabEdge = new THREE.Mesh(new THREE.TorusGeometry(2.93, 0.035, 8, 6), cyanGlow);
    slabEdge.rotation.x = Math.PI / 2;
    slabEdge.rotation.z = Math.PI / 6;
    slabEdge.position.y = -0.25;
    baseGroup.add(slabEdge);
    const keel = new THREE.Mesh(new THREE.CylinderGeometry(2.05, 0.2, 4.2, 6, 1, true), darkMetal);
    keel.position.y = -3.1;
    baseGroup.add(keel);
    const keelGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.32, 4.3, 6, 1, true), softCyan);
    keelGlow.position.y = -3.1;
    baseGroup.add(keelGlow);

    // Rings
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.03, 8, 120), cyanGlow);
    ringA.rotation.x = Math.PI / 2;
    ringA.position.y = -0.05;
    baseGroup.add(ringA);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(4.15, 0.018, 6, 140), violetGlow);
    ringB.rotation.set(Math.PI / 2 + 0.22, 0.12, 0.28);
    ringB.position.y = 0.25;
    baseGroup.add(ringB);
    const ringC = new THREE.Mesh(new THREE.TorusGeometry(5.1, 0.012, 6, 160, Math.PI * 0.62), cyanGlow);
    ringC.rotation.set(Math.PI / 2 - 0.16, -0.2, 0.7);
    ringC.position.y = 0.9;
    baseGroup.add(ringC);

    // Crystal core
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.05, 0), coreMat);
    crystal.scale.set(0.92, 1.55, 0.92);
    crystal.position.y = 1.05;
    baseGroup.add(crystal);
    const crystalWire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.36, 1), wireMat);
    crystalWire.position.y = 1.05;
    baseGroup.add(crystalWire);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(1.72, 24, 18), new THREE.MeshBasicMaterial({ color: 0x21b8e2, transparent: true, opacity: 0.055, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    halo.position.y = 1.05;
    baseGroup.add(halo);

    const beamTop = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.16, 8, 6, 1, true), softCyan);
    beamTop.position.y = 5.6;
    world.add(beamTop);
    const beamBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.32, 4.2, 6, 1, true), softViolet);
    beamBase.position.y = 2.9;
    world.add(beamBase);

    // Floating hexagonal satellites forming a cloud-like cluster
    const satellites: { mesh: THREE.Mesh; base: THREE.Vector3; speed: number; phase: number; amp: number }[] = [];
    const satGeos = [new THREE.CylinderGeometry(0.3, 0.3, 0.16, 6), new THREE.CylinderGeometry(0.2, 0.2, 0.12, 6)];
    const satMats = [midMetal, darkMetal, new THREE.MeshStandardMaterial({ color: 0x0b2331, metalness: 0.8, roughness: 0.2, emissive: 0x0c6a86, emissiveIntensity: 0.85 })];
    const satCount = isMobile ? 16 : 28;
    for (let i = 0; i < satCount; i += 1) {
      const a = i * 2.399 + rand() * 0.5;
      const r = 1.9 + rand() * 2.8;
      const mesh = new THREE.Mesh(satGeos[i % 2], satMats[i % 3]);
      const base = new THREE.Vector3(Math.cos(a) * r, 0.9 + rand() * 2.7, Math.sin(a) * r * 0.72 - 0.4);
      mesh.position.copy(base);
      mesh.rotation.set(rand() * 0.8, rand() * Math.PI, rand() * 0.6);
      mesh.scale.setScalar(0.75 + rand() * 1.15);
      baseGroup.add(mesh);
      if (i % 4 === 0) {
        const edge = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.018, 5, 6), i % 8 === 0 ? violetGlow : cyanGlow);
        edge.rotation.x = Math.PI / 2;
        edge.position.set(0, 0.1, 0);
        mesh.add(edge);
      }
      satellites.push({ mesh, base, speed: 0.25 + rand() * 0.45, phase: rand() * Math.PI * 2, amp: 0.12 + rand() * 0.2 });
    }

    // Server towers: instanced rack bodies and light strips
    const rackCount = isMobile ? 30 : 62;
    const racks = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), darkMetal, rackCount);
    const stripsPerRack = 7;
    const strips = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), stripMat, rackCount * stripsPerRack);
    racks.frustumCulled = false;
    strips.frustumCulled = false;
    const dummy = new THREE.Object3D();
    const palette = [new THREE.Color(0x53e6ff), new THREE.Color(0x2b9fff), new THREE.Color(0x8a70ff), new THREE.Color(0xcff8ff), new THREE.Color(0x3cd6c0)];
    let stripIndex = 0;
    for (let i = 0; i < rackCount; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const row = Math.floor(i / 2);
      const z = 4.5 - row * (isMobile ? 3.4 : 2.35) + (rand() - 0.5) * 0.8;
      const x = side * (5.0 + rand() * 3.4);
      const h = 3.4 + rand() * 5.8;
      const w = 1.0 + rand() * 0.55;
      const d = 1.15 + rand() * 0.75;
      dummy.position.set(x, -5.2 + h / 2, z);
      dummy.scale.set(w, h, d);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      racks.setMatrixAt(i, dummy.matrix);
      for (let s = 0; s < stripsPerRack; s += 1) {
        const stripY = -5.2 + h * (0.16 + (s / stripsPerRack) * 0.72) + 0.08;
        const innerX = x - side * (w / 2 + 0.018);
        dummy.position.set(innerX, stripY, z + (rand() - 0.5) * d * 0.35);
        dummy.scale.set(0.04, 0.11 + rand() * 0.1, d * (0.22 + rand() * 0.22));
        dummy.updateMatrix();
        strips.setMatrixAt(stripIndex, dummy.matrix);
        strips.setColorAt(stripIndex, palette[Math.floor(rand() * palette.length)]);
        stripIndex += 1;
      }
    }
    racks.instanceMatrix.needsUpdate = true;
    strips.instanceMatrix.needsUpdate = true;
    if (strips.instanceColor) strips.instanceColor.needsUpdate = true;
    world.add(racks, strips);

    // Suspended platforms
    for (let i = 0; i < (isMobile ? 3 : 6); i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const platform = new THREE.Mesh(new THREE.BoxGeometry(2.6 + rand() * 2.2, 0.16, 1.3 + rand() * 0.7), midMetal);
      platform.position.set(side * (4.2 + rand() * 2.6), 2.5 + rand() * 3.8, -2 - i * 3.7);
      world.add(platform);
      const lip = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.025, 0.06), i % 2 === 0 ? cyanGlow : violetGlow);
      lip.position.set(platform.position.x, platform.position.y - 0.09, platform.position.z + 0.7);
      world.add(lip);
    }

    // Far megastructure portal
    const portal = new THREE.Mesh(new THREE.TorusGeometry(9.5, 0.12, 6, 110), new THREE.MeshBasicMaterial({ color: 0x2c9dff, transparent: true, opacity: 0.24, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    portal.position.set(0, 2.2, -39);
    world.add(portal);
    const portalInner = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.05, 6, 96), new THREE.MeshBasicMaterial({ color: 0x8b6bff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    portalInner.position.set(0, 2.2, -37);
    world.add(portalInner);
    const spireGeo = new THREE.BoxGeometry(1, 1, 1);
    for (let i = 0; i < 10; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const h = 7 + rand() * 12;
      const spire = new THREE.Mesh(spireGeo, darkMetal);
      spire.position.set(side * (7 + rand() * 5), -5.2 + h / 2, -34 - rand() * 8);
      spire.scale.set(1.6 + rand(), h, 1.5);
      world.add(spire);
    }

    // Particle field
    const particleCount = isMobile ? 700 : 1500;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const pCyan = new THREE.Color(0x7fe9ff);
    const pViolet = new THREE.Color(0x957cff);
    const pWhite = new THREE.Color(0xe7fbff);
    for (let i = 0; i < particleCount; i += 1) {
      pPositions[i * 3] = (rand() - 0.5) * 42;
      pPositions[i * 3 + 1] = -5 + rand() * 20;
      pPositions[i * 3 + 2] = -40 + rand() * 50;
      const c = rand() > 0.82 ? pViolet : rand() > 0.45 ? pCyan : pWhite;
      pColors[i * 3] = c.r;
      pColors[i * 3 + 1] = c.g;
      pColors[i * 3 + 2] = c.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const pMat = new THREE.PointsMaterial({ size: isMobile ? 0.085 : 0.065, vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true });
    const particles = new THREE.Points(pGeo, pMat);
    world.add(particles);

    // Data stream packets
    const streamCyan = new THREE.MeshBasicMaterial({ color: 0x68ebff, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const streamViolet = new THREE.MeshBasicMaterial({ color: 0x8e74ff, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const streamGeo = new THREE.BoxGeometry(0.035, 0.035, 1);
    const streams: { mesh: THREE.Mesh; speed: number; offset: number }[] = [];
    const streamCount = isMobile ? 16 : 34;
    for (let i = 0; i < streamCount; i += 1) {
      const mesh = new THREE.Mesh(streamGeo, i % 3 === 0 ? streamViolet : streamCyan);
      const sx = (rand() - 0.5) * 11;
      const sy = -4.6 + rand() * 9.8;
      const sz = (rand() - 0.5) * 5.5;
      const visible = Math.abs(sx) > 3.8 || Math.abs(sy) > 3.5;
      mesh.position.set(sx, sy, sz);
      if (!visible) mesh.position.y += 3.2;
      mesh.scale.set(1, 1, 0.7 + rand() * 2.4);
      world.add(mesh);
      streams.push({ mesh, speed: 4.5 + rand() * 8, offset: rand() * 44 });
    }

    // Interaction state
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollProgress = 0;
    let scrollTarget = 0;
    let raf = 0;
    let inView = true;
    let running = true;
    const clock = new THREE.Clock();

    const resize = () => {
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      if (reduced) renderer.render(scene, camera);
    };

    const onPointer = (event: PointerEvent) => {
      pointer.tx = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.ty = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
      const h = Math.max(window.innerHeight, 1);
      scrollTarget = Math.min(1, Math.max(0, window.scrollY / (h * 1.15)));
    };

    const renderFrame = () => {
      if (document.hidden || !inView) return;
      const t = clock.getElapsedTime();
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;
      scrollProgress += (scrollTarget - scrollProgress) * 0.06;

      const mobile = mount.clientWidth < 760;
      const baseZ = mobile ? 15.5 : 11.6;
      camera.position.x = pointer.x * 0.85;
      camera.position.y = 1.25 - pointer.y * 0.55 + scrollProgress * 1.15 + Math.sin(t * 0.18) * 0.08;
      camera.position.z = baseZ - scrollProgress * 2.4;
      camera.lookAt(pointer.x * 0.25, 0.95 + scrollProgress * 0.55, 0);

      world.rotation.y = Math.sin(t * 0.085) * 0.035 - scrollProgress * 0.09 + pointer.x * 0.025;
      world.position.x = (mobile ? 0 : 3.1) + pointer.x * 0.18 - scrollProgress * 0.4;

      baseGroup.rotation.y = t * 0.055;
      crystal.rotation.y = -t * 0.24;
      crystalWire.rotation.y = t * 0.11;
      crystalWire.rotation.x = Math.sin(t * 0.22) * 0.2;
      crystal.position.y = 1.05 + Math.sin(t * 0.8) * 0.08;
      crystalWire.position.y = crystal.position.y;
      halo.scale.setScalar(1 + Math.sin(t * 0.9) * 0.035);
      ringB.rotation.z = 0.28 + t * 0.08;
      ringC.rotation.y = -0.2 + t * 0.06;
      ringC.rotation.z = 0.7 + Math.sin(t * 0.2) * 0.14;
      portal.rotation.z = t * 0.025;
      portalInner.rotation.z = -t * 0.04;
      particles.rotation.y = t * 0.008;
      particles.position.y = Math.sin(t * 0.13) * 0.25;

      satellites.forEach((sat) => {
        const orbit = t * sat.speed + sat.phase;
        sat.mesh.position.x = sat.base.x * Math.cos(orbit * 0.16) - sat.base.z * Math.sin(orbit * 0.16);
        sat.mesh.position.z = sat.base.z * Math.cos(orbit * 0.16) + sat.base.x * Math.sin(orbit * 0.16);
        sat.mesh.position.y = sat.base.y + Math.sin(orbit) * sat.amp;
        sat.mesh.rotation.y += 0.0025;
      });

      streams.forEach((stream) => {
        const z = ((stream.offset + t * stream.speed) % 46) - 38;
        stream.mesh.position.z = z;
        const fade = Math.min(1, (z + 38) / 9) * Math.min(1, Math.max(0, (8 - z) / 8));
        stream.mesh.visible = fade > 0.02;
      });

      coreLight.intensity = 80 + Math.sin(t * 1.3) * 10;
      renderer.render(scene, camera);
    };

    const loop = () => {
      if (!running) return;
      renderFrame();
      raf = window.requestAnimationFrame(loop);
    };

    resize();
    onScroll();
    scrollProgress = scrollTarget;

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    let io: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          inView = entries[0]?.isIntersecting ?? true;
        },
        { rootMargin: '120px' },
      );
      io.observe(mount);
    }

    if (reduced) {
      renderFrame();
    } else {
      window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('scroll', onScroll, { passive: true });
      raf = window.requestAnimationFrame(loop);
    }

    const onVisibility = () => {
      if (!document.hidden) clock.getDelta();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      running = false;
      window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      io?.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibility);
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((item) => item.dispose());
        else if (material) material.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, []);

  if (failed) {
    return (
      <div className={`hero-scene hero-fallback ${className}`} aria-hidden="true">
        <div className="fallback-core">
          <div className="fallback-ring fallback-ring-1" />
          <div className="fallback-ring fallback-ring-2" />
          <div className="fallback-gem" />
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className={`hero-scene ${className}`} aria-hidden="true" />;
}
