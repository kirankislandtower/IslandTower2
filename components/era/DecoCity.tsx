'use client';

import { useEffect, useRef, useState } from 'react';
import type { MotionValue } from 'framer-motion';

// The opening scene: a skyline of stepped towers drawn in copper light on
// the navy night, rising out of the ground as the page loads. Under the
// streets, the chilled water network: a plant, supply and return mains
// along the roads and risers up into each tower, with cold pulses running
// through them. Scrolling the opening takes the camera down through the
// street to the network. The pointer turns the view a little. three.js
// loads on the client only; off screen the loop stops; with reduced motion
// it draws the finished scene once.

type Props = { progress: MotionValue<number>; reduce: boolean; label: string };

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function DecoCity({ progress, reduce, label }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};
    const phone = window.innerWidth < 768;

    // Fetch and build the scene when the page has a moment to spare, so it
    // never holds up the first screen's text and controls
    const idle = new Promise<void>((done) => (typeof window.requestIdleCallback === 'function'
      ? window.requestIdleCallback(() => done(), { timeout: 1200 }) : setTimeout(done, 0)));
    idle.then(() => Promise.all([
      import('three'),
      phone ? null : import('three/examples/jsm/postprocessing/EffectComposer.js'),
      phone ? null : import('three/examples/jsm/postprocessing/RenderPass.js'),
      phone ? null : import('three/examples/jsm/postprocessing/UnrealBloomPass.js'),
    ]))
      .then(([THREE, effects, passes, glow]) => {
        if (disposed) return;
        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          // No antialias: the bloom composer draws through its own (non-MSAA)
          // buffers, so it only cost memory and fill rate
          renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: phone ? 'low-power' : 'high-performance' });
        } catch {
          return;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, phone ? 1 : 1.25));
        // Colours here are written as the screen should show them: no colour
        // management, so the navy and copper reach the screen unchanged
        THREE.ColorManagement.enabled = false;
        renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
        renderer.setClearColor(0x060607, 1);
        const canvas = renderer.domElement;
        canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
        el.appendChild(canvas);

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x060607, 0.04);
        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);

        const rand = rng(2003);
        const towerSegs: number[] = [];
        const farSegs: number[] = [];
        const push = (arr: number[], a: number[], b: number[]) => arr.push(a[0], a[1], a[2], b[0], b[1], b[2]);

        // A stepped Deco tower as line segments: tiers that set back as they
        // rise, a floor line every storey band, fins up each face, a spire
        const tower = (arr: number[], x: number, z: number, w: number, d: number, h: number, tiers: number) => {
          let y0 = 0;
          let tw = w, td = d;
          for (let t = 0; t < tiers; t++) {
            const th = t === tiers - 1 ? h - y0 : (h - y0) * (0.55 + rand() * 0.15);
            const x0 = x - tw / 2, x1 = x + tw / 2, z0 = z - td / 2, z1 = z + td / 2;
            const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
            for (let i = 0; i < 4; i++) push(arr, [c[i][0], y0, c[i][1]], [c[i][0], y0 + th, c[i][1]]);
            const bands = Math.max(2, Math.round(th / 2.2));
            for (let k = 0; k <= bands; k++) {
              const y = y0 + (th * k) / bands;
              for (let i = 0; i < 4; i++) push(arr, [c[i][0], y, c[i][1]], [c[(i + 1) % 4][0], y, c[(i + 1) % 4][1]]);
            }
            // fins on the front and side faces
            for (let f = 1; f < 4; f++) {
              const fx = x0 + (tw * f) / 4, fz = z0 + (td * f) / 4;
              push(arr, [fx, y0, z1], [fx, y0 + th, z1]);
              push(arr, [x1, y0, fz], [x1, y0 + th, fz]);
            }
            y0 += th;
            tw *= 0.72; td *= 0.72;
          }
          push(arr, [x, y0, z], [x, y0 + h * 0.12, z]);
        };

        // Blocks on a street grid; the tall ones in the middle
        const bases: [number, number][] = [];
        for (let gx = -5; gx <= 5; gx++) {
          for (let gz = -4; gz <= 2; gz++) {
            if (rand() < 0.5) continue;
            const x = gx * 4.2 + (rand() - 0.5) * 0.8;
            const z = gz * 4.2 + (rand() - 0.5) * 0.8;
            const centre = 1 - Math.min(1, Math.hypot(gx * 0.8, gz + 1) / 6);
            const h = 3 + rand() * 6 + centre * 14;
            const w = 1.6 + rand() * 1.2;
            const near = gz >= -1 && Math.abs(gx) <= 3;
            tower(near ? towerSegs : farSegs, x, z, w, w * (0.8 + rand() * 0.4), h, h > 10 ? 3 : 2);
            if (near) bases.push([x, z]);
          }
        }

        const lineGeo = (pts: number[]) => {
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
          return g;
        };
        const copper = new THREE.LineBasicMaterial({ color: 0xed1c25, transparent: true, opacity: 0.9 });
        const copperFar = new THREE.LineBasicMaterial({ color: 0x7a1015, transparent: true, opacity: 0.6 });
        const city = new THREE.Group();
        city.add(new THREE.LineSegments(lineGeo(towerSegs), copper));
        city.add(new THREE.LineSegments(lineGeo(farSegs), copperFar));
        scene.add(city);

        // The street: a faint grid on the ground
        const grid = new THREE.GridHelper(64, 32, 0x2a2a2e, 0x161618);
        (grid.material as InstanceType<typeof THREE.Material>).transparent = true;
        (grid.material as InstanceType<typeof THREE.Material>).opacity = 0.6;
        scene.add(grid);

        // --- under the street: the network ---
        const DEPTH = -3;
        const netSegs: number[] = [];
        const paths: number[][][] = [];
        const plant: [number, number] = [0, -6];
        // the plant, a long low box
        const px0 = plant[0] - 2.2, px1 = plant[0] + 2.2, pz0 = plant[1] - 1, pz1 = plant[1] + 1;
        const pc = [[px0, pz0], [px1, pz0], [px1, pz1], [px0, pz1]];
        for (let i = 0; i < 4; i++) {
          push(netSegs, [pc[i][0], DEPTH - 0.6, pc[i][1]], [pc[(i + 1) % 4][0], DEPTH - 0.6, pc[(i + 1) % 4][1]]);
          push(netSegs, [pc[i][0], DEPTH + 0.6, pc[i][1]], [pc[(i + 1) % 4][0], DEPTH + 0.6, pc[(i + 1) % 4][1]]);
          push(netSegs, [pc[i][0], DEPTH - 0.6, pc[i][1]], [pc[i][0], DEPTH + 0.6, pc[i][1]]);
        }
        // a main to each tower along the roads (z first, then x), supply and
        // return side by side, and a riser up to the tower's foot
        bases.forEach(([bx, bz], i) => {
          const road = Math.round(bz / 4.2) * 4.2 + 2.1;
          for (const off of [-0.14, 0.14]) {
            const pts = [
              [plant[0] + off, DEPTH, plant[1]],
              [plant[0] + off, DEPTH, road + off],
              [bx + off, DEPTH, road + off],
              [bx + off, DEPTH, bz],
              [bx + off, 0, bz],
            ];
            for (let k = 0; k < pts.length - 1; k++) push(netSegs, pts[k], pts[k + 1]);
            if (off < 0) paths.push(pts);
          }
        });
        const ice = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false });
        scene.add(new THREE.LineSegments(lineGeo(netSegs), ice));

        // cold pulses running out along the mains
        const pulseCount = phone ? 40 : 90;
        const pulsePos = new Float32Array(pulseCount * 3);
        const pulses = Array.from({ length: pulseCount }, () => ({ path: Math.floor(rand() * paths.length), t: rand(), v: 0.05 + rand() * 0.06 }));
        const lens = paths.map((p) => {
          const seg: number[] = [];
          let total = 0;
          for (let k = 0; k < p.length - 1; k++) {
            const l = Math.hypot(p[k + 1][0] - p[k][0], p[k + 1][1] - p[k][1], p[k + 1][2] - p[k][2]);
            seg.push(l);
            total += l;
          }
          return { seg, total };
        });
        const pulseGeo = new THREE.BufferGeometry();
        pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
        const pulseMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.18, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
        scene.add(new THREE.Points(pulseGeo, pulseMat));
        const placePulses = () => {
          pulses.forEach((pu, i) => {
            const p = paths[pu.path], L = lens[pu.path];
            let d = pu.t * L.total, k = 0;
            while (k < L.seg.length - 1 && d > L.seg[k]) { d -= L.seg[k]; k++; }
            const f = L.seg[k] ? Math.min(1, d / L.seg[k]) : 0;
            pulsePos[i * 3] = p[k][0] + (p[k + 1][0] - p[k][0]) * f;
            pulsePos[i * 3 + 1] = p[k][1] + (p[k + 1][1] - p[k][1]) * f;
            pulsePos[i * 3 + 2] = p[k][2] + (p[k + 1][2] - p[k][2]) * f;
          });
          pulseGeo.attributes.position.needsUpdate = true;
        };
        placePulses();

        // dust in the air, catching the light
        const dustN = phone ? 260 : 600;
        const dust = new Float32Array(dustN * 3);
        for (let i = 0; i < dustN; i++) {
          dust[i * 3] = (rand() - 0.5) * 50;
          dust[i * 3 + 1] = rand() * 22 - 2;
          dust[i * 3 + 2] = (rand() - 0.5) * 34;
        }
        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute('position', new THREE.BufferAttribute(dust, 3));
        const dustMat = new THREE.PointsMaterial({ color: 0xff9a9e, size: 0.05, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false });
        const dustPts = new THREE.Points(dustGeo, dustMat);
        scene.add(dustPts);

        // On phones draw the same moving geometry in a single pass.
        const composer = effects && passes && glow ? new effects.EffectComposer(renderer) : null;
        if (composer && passes && glow) {
          composer.addPass(new passes.RenderPass(scene, camera));
          composer.addPass(new glow.UnrealBloomPass(new THREE.Vector2(256, 256), 0.9, 0.5, 0.22));
        }

        const resize = () => {
          const w = el.clientWidth || 1, h = el.clientHeight || 1;
          renderer.setSize(w, h, false);
          composer?.setSize(w, h);
          camera.aspect = w / h;
          camera.fov = w / h < 1 ? 60 : 42;
          camera.updateProjectionMatrix();
          if (reduce) draw(1, 0);
        };

        const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
        const onMove = (e: PointerEvent) => {
          mouse.tx = e.clientX / window.innerWidth - 0.5;
          mouse.ty = e.clientY / window.innerHeight - 0.5;
        };
        window.addEventListener('pointermove', onMove, { passive: true });

        // p: scroll through the opening (0 street level, 1 down at the network)
        // rise: how far the towers have risen on load (0..1)
        const look = new THREE.Vector3();
        function draw(rise: number, t: number) {
          const p = reduce ? 0.35 : Math.min(1, Math.max(0, progress.get()));
          const e = p * p * (3 - 2 * p);
          city.scale.y = Math.max(0.001, rise);
          const orbit = reduce ? 0 : Math.sin(t * 0.06) * 3;
          camera.position.set(orbit + mouse.x * 3, 2.2 - e * 4.4, 27 - e * 9);
          look.set(mouse.x * 2, 8 - e * 11, -4);
          camera.lookAt(look);
          ice.opacity = 0.14 + e * 0.3;
          pulseMat.opacity = 0.45 + e * 0.45;
          if (composer) composer.render();
          else renderer.render(scene, camera);
        }

        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(el);

        let raf = 0, visible = true;
        const t0 = performance.now();
        let last = t0;
        const io = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          if (visible && !raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); }
        });
        io.observe(el);

        let shown = false;
        function frame(now: number) {
          raf = 0;
          if (!visible) return;
          // While the menu covers the scene, or a page change is under way,
          // skip drawing so the click and the next page get the main thread
          if (document.documentElement.dataset.menu) { last = now; raf = requestAnimationFrame(frame); return; }
          if (phone && now - last < 32) { raf = requestAnimationFrame(frame); return; }
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          const t = (now - t0) / 1000;
          const k = Math.min(1, t / 2.6);
          const rise = 1 - Math.pow(1 - k, 3);
          mouse.x += (mouse.tx - mouse.x) * 0.04;
          mouse.y += (mouse.ty - mouse.y) * 0.04;
          pulses.forEach((pu) => { pu.t = (pu.t + pu.v * dt) % 1; });
          placePulses();
          dustPts.rotation.y += dt * 0.01;
          draw(rise, t);
          if (!shown) { shown = true; setReady(true); }
          raf = requestAnimationFrame(frame);
        }

        if (reduce) { draw(1, 0); setReady(true); }
        else raf = requestAnimationFrame(frame);

        cleanup = () => {
          cancelAnimationFrame(raf);
          io.disconnect();
          ro.disconnect();
          window.removeEventListener('pointermove', onMove);
          scene.traverse((o) => {
            const m = o as unknown as { geometry?: { dispose: () => void }; material?: { dispose: () => void } };
            m.geometry?.dispose();
            m.material?.dispose();
          });
          composer?.passes.forEach(pass => pass.dispose());
          composer?.dispose();
          renderer.dispose();
          canvas.remove();
        };
      })
      .catch(() => {});

    return () => { disposed = true; cleanup(); };
  }, [progress, reduce]);

  return (
    <div
      ref={host}
      role="img"
      aria-label={label}
      className={`absolute inset-0 transition-opacity duration-[1600ms] ${ready ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}
