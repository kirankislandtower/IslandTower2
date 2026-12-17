'use client';

import { useEffect, useRef, useState } from 'react';

// The hero's live scene: the pieces a chilled water network is built from
// (insulated pipe in white, Island Tower red, bare steel and black), as
// glossy 3D parts floating in a loose cloud. Each part is held to its place
// by a spring; the pointer (or a finger) pushes them aside and sets them
// spinning, and they settle back. The cloud leans towards the pointer and
// lifts away as the page scrolls. three.js loads only on the client, the
// loop stops while the hero is off screen, and with reduced motion it draws
// one still frame.

type Props = { reduce: boolean; dense: boolean; label: string };

// Small seeded random, so the cloud is the same on every visit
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

export default function PipeField({ reduce, dense, label }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    Promise.all([import('three'), import('three/examples/jsm/environments/RoomEnvironment.js')])
      .then(([THREE, { RoomEnvironment }]) => {
        if (disposed) return;
        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        } catch {
          return; // no WebGL: the hero stands on its type alone
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, dense ? 1.75 : 1.5));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        const canvas = renderer.domElement;
        canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
        el.appendChild(canvas);

        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;
        const key = new THREE.DirectionalLight(0xffffff, 1.4);
        key.position.set(4, 8, 6);
        scene.add(key);

        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
        camera.position.set(0, 0, 14);

        // --- materials ---
        const mats = {
          white: new THREE.MeshPhysicalMaterial({ color: 0xf3f3f1, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12 }),
          red: new THREE.MeshPhysicalMaterial({ color: 0xd61f1f, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 }),
          steel: new THREE.MeshPhysicalMaterial({ color: 0xc2c7cc, metalness: 1, roughness: 0.2 }),
          black: new THREE.MeshPhysicalMaterial({ color: 0x17181b, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15 }),
        };
        type MatKey = keyof typeof mats;

        // --- geometry: pipe radius 0.17, flanges a little wider ---
        const r = 0.17;
        const geos = {
          elbow: new THREE.TorusGeometry(0.55, r, 28, 56, Math.PI / 2),
          ubend: new THREE.TorusGeometry(0.46, r, 28, 64, Math.PI),
          straight: new THREE.CylinderGeometry(r, r, 1.7, 40, 1),
          flange: new THREE.TorusGeometry(0.22, 0.075, 18, 48),
          body: new THREE.CylinderGeometry(0.3, 0.3, 0.42, 40, 1),
          stem: new THREE.CylinderGeometry(0.045, 0.045, 0.5, 12, 1),
          wheel: new THREE.TorusGeometry(0.24, 0.035, 12, 40),
          ball: new THREE.SphereGeometry(0.36, 48, 32),
        };

        const flangeAt = (g: InstanceType<typeof THREE.Group>, m: MatKey, x: number, y: number, z: number, axis: 'x' | 'y') => {
          const f = new THREE.Mesh(geos.flange, mats[m]);
          f.position.set(x, y, z);
          if (axis === 'y') f.rotation.x = Math.PI / 2; // ring around a pipe running along y
          else f.rotation.y = Math.PI / 2; // ring around a pipe running along x
          g.add(f);
        };

        // One part of the network, centred on its own origin
        const make = (kind: number, body: MatKey, trim: MatKey) => {
          const g = new THREE.Group();
          if (kind === 0) {
            // elbow with flanges on both ends
            const m = new THREE.Mesh(geos.elbow, mats[body]);
            m.position.set(-0.28, -0.28, 0);
            g.add(m);
            flangeAt(g, trim, 0.27, -0.28, 0, 'y');
            flangeAt(g, trim, -0.28, 0.27, 0, 'x');
          } else if (kind === 1) {
            // U-bend
            const m = new THREE.Mesh(geos.ubend, mats[body]);
            m.position.y = -0.2;
            g.add(m);
            flangeAt(g, trim, 0.46, -0.2, 0, 'y');
            flangeAt(g, trim, -0.46, -0.2, 0, 'y');
          } else if (kind === 2) {
            // straight spool with flanged ends
            g.add(new THREE.Mesh(geos.straight, mats[body]));
            flangeAt(g, trim, 0, 0.85, 0, 'y');
            flangeAt(g, trim, 0, -0.85, 0, 'y');
          } else if (kind === 3) {
            // butterfly valve: body, stem and handwheel
            const b = new THREE.Mesh(geos.body, mats[body]);
            b.rotation.x = Math.PI / 2;
            g.add(b);
            const s = new THREE.Mesh(geos.stem, mats.steel);
            s.position.y = 0.5;
            g.add(s);
            const w = new THREE.Mesh(geos.wheel, mats[trim]);
            w.position.y = 0.74;
            w.rotation.x = Math.PI / 2;
            g.add(w);
          } else {
            // a glossy ball, the float in a strainer
            g.add(new THREE.Mesh(geos.ball, mats[body]));
          }
          return g;
        };

        // --- the cloud ---
        const rand = rng(2003);
        const count = dense ? 22 : 14;
        const KINDS = [0, 0, 0, 1, 1, 2, 2, 3, 4];
        const bodies: {
          obj: InstanceType<typeof THREE.Group>;
          home: InstanceType<typeof THREE.Vector3>;
          pos: InstanceType<typeof THREE.Vector3>;
          vel: InstanceType<typeof THREE.Vector3>;
          spin: InstanceType<typeof THREE.Vector3>;
          phase: number;
          scale: number;
        }[] = [];
        const cloud = new THREE.Group();
        scene.add(cloud);
        for (let i = 0; i < count; i++) {
          const kind = KINDS[Math.floor(rand() * KINDS.length)];
          const pick = rand();
          const body: MatKey = pick < 0.56 ? 'white' : pick < 0.74 ? 'red' : pick < 0.9 ? 'steel' : 'black';
          const trim: MatKey = body === 'steel' ? 'black' : 'steel';
          const obj = make(kind, body, trim);
          // Rejection-sample a home in an ellipsoid, keeping parts apart
          let home = new THREE.Vector3();
          for (let tries = 0; tries < 40; tries++) {
            const a = rand() * Math.PI * 2, u = rand() * 2 - 1, rr = Math.cbrt(rand());
            const s = Math.sqrt(1 - u * u);
            home = new THREE.Vector3(Math.cos(a) * s * rr * 6.6, u * rr * 2.0, Math.sin(a) * s * rr * 2.2);
            if (bodies.every((b) => b.home.distanceTo(home) > 1.35)) break;
          }
          const scale = 0.85 + rand() * 0.55;
          obj.scale.setScalar(scale);
          obj.rotation.set(rand() * 6.28, rand() * 6.28, rand() * 6.28);
          obj.position.copy(home);
          cloud.add(obj);
          bodies.push({
            obj,
            home,
            pos: home.clone(),
            vel: new THREE.Vector3(),
            spin: new THREE.Vector3((rand() - 0.5) * 0.3, (rand() - 0.5) * 0.3, (rand() - 0.5) * 0.3),
            phase: rand() * 10,
            scale,
          });
        }

        // --- size ---
        let w = 1, h = 1;
        const resize = () => {
          w = el.clientWidth || 1;
          h = el.clientHeight || 1;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          // Narrow screens pull back so the cloud still fits across
          camera.position.z = w / h < 1 ? 19 : 14;
          camera.updateProjectionMatrix();
          // The cloud sits in the upper part of the screen, the type below it
          cloud.position.y = w / h < 1 ? 2.2 : 1.5;
          if (reduce) renderer.render(scene, camera);
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(el);

        // --- pointer: a point on the z = 0 plane, and how fast it moves ---
        const ndc = new THREE.Vector2(9, 9);
        const lean = new THREE.Vector2();
        const pointer = new THREE.Vector3(99, 99, 0);
        const lastPointer = new THREE.Vector3(99, 99, 0);
        const ray = new THREE.Raycaster();
        const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
        let active = false;
        const setFrom = (cx: number, cy: number) => {
          const rect = el.getBoundingClientRect();
          ndc.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
          active = true;
        };
        const onMove = (e: PointerEvent) => setFrom(e.clientX, e.clientY);
        const onTouch = (e: TouchEvent) => { const t = e.touches[0]; if (t) setFrom(t.clientX, t.clientY); };
        const onLeave = () => { active = false; };
        let burst = 0;
        const onDown = () => { burst = 1; };
        window.addEventListener('pointermove', onMove, { passive: true });
        el.addEventListener('touchstart', onTouch, { passive: true });
        el.addEventListener('touchmove', onTouch, { passive: true });
        el.addEventListener('touchend', onLeave, { passive: true });
        el.addEventListener('pointerdown', onDown, { passive: true });
        document.addEventListener('mouseleave', onLeave);

        // --- loop ---
        let raf = 0;
        let visible = true;
        let last = performance.now();
        const clock0 = last;
        const tmp = new THREE.Vector3();
        const local = new THREE.Vector3();
        const io = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          if (visible && !raf && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); }
        });
        io.observe(el);

        let shown = false;
        function frame(now: number) {
          raf = 0;
          if (!visible) return;
          const dt = Math.min(0.033, (now - last) / 1000);
          last = now;
          const t = (now - clock0) / 1000;

          // where the pointer is, in the cloud's own space
          if (active) {
            ray.setFromCamera(ndc, camera);
            if (ray.ray.intersectPlane(plane, tmp)) {
              lastPointer.copy(pointer);
              pointer.copy(tmp);
            }
          } else {
            pointer.set(99, 99, 0);
          }
          local.copy(pointer);
          cloud.worldToLocal(local);
          const pv = Math.min(30, pointer.distanceTo(lastPointer) / Math.max(dt, 0.001));

          // the cloud leans after the pointer and lifts with the scroll
          const target = active ? ndc : new THREE.Vector2();
          lean.lerp(target, 0.04);
          const scroll = Math.min(1.5, window.scrollY / Math.max(1, window.innerHeight));
          cloud.rotation.y = lean.x * 0.28 + t * 0.03;
          cloud.rotation.x = -lean.y * 0.14 + scroll * 0.35;
          const baseY = w / h < 1 ? 2.2 : 1.5;
          cloud.position.y = baseY + scroll * 3.2;
          cloud.scale.setScalar(1 + scroll * 0.18);

          for (let i = 0; i < bodies.length; i++) {
            const b = bodies[i];
            // spring towards a gently bobbing home
            tmp.copy(b.home);
            tmp.y += Math.sin(t * 0.7 + b.phase) * 0.18;
            tmp.x += Math.cos(t * 0.5 + b.phase) * 0.1;
            tmp.sub(b.pos).multiplyScalar(2.4);
            b.vel.addScaledVector(tmp, dt);
            // pushed away by the pointer
            const dx = b.pos.x - local.x, dy = b.pos.y - local.y, dz = (b.pos.z - local.z) * 0.4;
            const d = Math.sqrt(dx * dx + dy * dy + dz * dz);
            const reach = 2.3;
            if (d < reach && d > 0.0001) {
              const f = ((reach - d) / reach) * (14 + pv * 0.9 + burst * 40);
              b.vel.x += (dx / d) * f * dt;
              b.vel.y += (dy / d) * f * dt;
              b.vel.z += (dz / d) * f * dt * 0.6;
              b.spin.x += (dy / d) * pv * 0.004;
              b.spin.y -= (dx / d) * pv * 0.004;
            }
            // parts nudge each other apart
            for (let j = i + 1; j < bodies.length; j++) {
              const o = bodies[j];
              const ex = b.pos.x - o.pos.x, ey = b.pos.y - o.pos.y, ez = b.pos.z - o.pos.z;
              const e = Math.sqrt(ex * ex + ey * ey + ez * ez);
              const min = 0.95 * (b.scale + o.scale);
              if (e < min && e > 0.0001) {
                const k = ((min - e) / e) * 6 * dt;
                b.vel.x += ex * k; b.vel.y += ey * k; b.vel.z += ez * k;
                o.vel.x -= ex * k; o.vel.y -= ey * k; o.vel.z -= ez * k;
              }
            }
            b.vel.multiplyScalar(Math.pow(0.12, dt)); // damping
            b.pos.addScaledVector(b.vel, dt);
            b.obj.position.copy(b.pos);
            // spin, easing back to a slow tumble
            b.spin.multiplyScalar(Math.pow(0.35, dt));
            b.obj.rotation.x += (b.spin.x + 0.06) * dt;
            b.obj.rotation.y += (b.spin.y + 0.08) * dt;
            b.obj.rotation.z += b.spin.z * dt;
          }
          burst = Math.max(0, burst - dt * 4);

          renderer.render(scene, camera);
          if (!shown) { shown = true; setReady(true); }
          raf = requestAnimationFrame(frame);
        }

        if (reduce) {
          renderer.render(scene, camera);
          setReady(true);
        } else {
          raf = requestAnimationFrame(frame);
        }

        cleanup = () => {
          cancelAnimationFrame(raf);
          io.disconnect();
          ro.disconnect();
          window.removeEventListener('pointermove', onMove);
          el.removeEventListener('touchstart', onTouch);
          el.removeEventListener('touchmove', onTouch);
          el.removeEventListener('touchend', onLeave);
          el.removeEventListener('pointerdown', onDown);
          document.removeEventListener('mouseleave', onLeave);
          Object.values(geos).forEach((g) => g.dispose());
          Object.values(mats).forEach((m) => m.dispose());
          envTex.dispose();
          pmrem.dispose();
          renderer.dispose();
          canvas.remove();
        };
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cleanup();
    };
  }, [reduce, dense]);

  return (
    <div
      ref={host}
      role="img"
      aria-label={label}
      className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${ready ? 'opacity-100' : 'opacity-0'}`}
    />
  );
}
