'use client';

import { useEffect, useRef, useState } from 'react';
import type { MotionValue } from 'framer-motion';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// District cooling in 3D, told by the scroll (the same four steps as the
// flat drawing it replaces on screens that can show it): a cut-away block of
// city, the road and towers on top and the ground cut open at the front to
// show the mains in their trench.
// 1 the central plant rises, its cooling-tower fans turning;
// 2 the blue chilled-water main grows along the trench, water running in it;
// 3 a branch and an energy transfer station (ETS) appear at each plot;
// 4 the towers rise and turn cool while the red return runs back to the plant.
// The camera turns slowly round the block as the page moves. Labels are plain
// HTML laid over the canvas at points projected from the scene.

type Legend = { out: string; back: string; scope: string };

const WIN: [number, number][] = [[0.02, 0.2], [0.27, 0.45], [0.52, 0.7], [0.77, 0.95]];
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const local = (p: number, [a, b]: [number, number]) => clamp((p - a) / (b - a));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const BLUE = 0x2f7fc1;
const RED = 0xdc2626;

// Ground and pipe levels (the road surface is at y = 0)
const FRONT = 2.1; // z of the cut face
const PIPE_Z = 1.75;
const SUPPLY_Y = -0.62;
const RETURN_Y = -1.0;
const PLANT_X = -4.7;
const END_X = 5.4;

const TOWERS = [
  { x: -2.5, w: 1.0, d: 1.1, h: 2.2, slim: false },
  { x: -0.9, w: 0.7, d: 0.7, h: 3.9, slim: true },
  { x: 0.9, w: 1.25, d: 1.1, h: 2.6, slim: false },
  { x: 2.75, w: 1.0, d: 1.0, h: 3.1, slim: false },
  { x: 4.4, w: 0.95, d: 1.0, h: 1.9, slim: false },
];

// Small textures drawn once to a canvas, so the scene needs no image files
function canvasTex(size: number, draw: (g: CanvasRenderingContext2D, n: number) => void) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d')!, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// A seeded random so the textures come out the same every visit
function rand(seed: number) {
  let x = seed;
  return () => {
    x = (x * 16807) % 2147483647;
    return (x - 1) / 2147483646;
  };
}

// Grainy surface: a base colour with fine speckles (soil, asphalt, paving)
function grain(base: string, light: string, dark: string, seed: number, tiles = 0) {
  const r = rand(seed);
  return canvasTex(256, (g, n) => {
    g.fillStyle = base; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = r() > 0.5 ? light : dark;
      g.globalAlpha = 0.18 + r() * 0.3;
      const s = 0.6 + r() * 1.8;
      g.fillRect(r() * n, r() * n, s, s);
    }
    g.globalAlpha = 1;
    if (tiles) {
      g.strokeStyle = 'rgba(0,0,0,0.08)';
      g.lineWidth = 1;
      for (let i = 0; i <= n; i += n / tiles) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i, n); g.stroke();
        g.beginPath(); g.moveTo(0, i); g.lineTo(n, i); g.stroke();
      }
    }
  });
}

// A curtain-wall facade: glass panes between mullions and floor bands.
// Returns the facade and a matching glow map of the panes lit warm inside.
function facade(glass: string, frame: string, seed: number) {
  const r = rand(seed);
  const lit: [number, number][] = [];
  const cols = 4, rows = 8;
  const map = canvasTex(256, (g, n) => {
    g.fillStyle = frame; g.fillRect(0, 0, n, n);
    const cw = n / cols, rh = n / rows;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const grad = g.createLinearGradient(0, y * rh, 0, y * rh + rh);
        grad.addColorStop(0, glass);
        grad.addColorStop(1, '#22384a');
        g.fillStyle = grad;
        g.fillRect(x * cw + 3, y * rh + 5, cw - 6, rh - 9);
        const v = r();
        if (v > 0.78) {
          lit.push([x, y]);
          g.fillStyle = 'rgba(255, 214, 150, 0.7)';
          g.fillRect(x * cw + 3, y * rh + 5, cw - 6, rh - 9);
        } else if (v > 0.5) {
          g.fillStyle = 'rgba(255,255,255,0.14)';
          g.fillRect(x * cw + 3, y * rh + 5, (cw - 6) * 0.45, rh - 9);
        }
      }
    }
  });
  const glow = canvasTex(256, (g, n) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, n, n);
    const cw = n / cols, rh = n / rows;
    g.fillStyle = '#ffbf73';
    lit.forEach(([x, y]) => g.fillRect(x * cw + 3, y * rh + 5, cw - 6, rh - 9));
  });
  return { map, glow };
}

// A soft round spot (the shadow under the block, puffs of steam)
function softSpot(inner: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// A pipe as a path of straight runs with short rounded bends
function pipePath(pts: [number, number, number][]) {
  const path = new THREE.CurvePath<THREE.Vector3>();
  const v = pts.map((p) => new THREE.Vector3(...p));
  for (let i = 0; i < v.length - 1; i++) path.add(new THREE.LineCurve3(v[i], v[i + 1]));
  return path;
}

export default function DistrictScene3D({ p, labels, legend }: { p: MotionValue<number>; labels: string[]; legend: Legend }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tags = useRef<(HTMLSpanElement | null)[]>([]);
  const [legendOn, setLegendOn] = useState([false, false, false]);

  useEffect(() => {
    const host = wrap.current;
    const el = canvas.current;
    if (!host || !el) return;

    // Phones and small tablets get a lighter scene: lower resolution, no
    // edge smoothing, a smaller plain shadow and 30 frames a second, so the
    // page keeps scrolling smoothly around it
    const lite =
      window.matchMedia('(pointer: coarse)').matches ||
      window.innerWidth < 768 ||
      (navigator.hardwareConcurrency || 8) <= 4;
    const renderer = new THREE.WebGLRenderer({ canvas: el, antialias: !lite, alpha: true, powerPreference: lite ? 'default' : 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, lite ? 1.5 : 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = lite ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.9;

    const scene = new THREE.Scene();
    // A soft studio environment for real reflections on glass and metal
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
    scene.environment = envTex;
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

    // Light: soft sky over warm ground, one low sun casting shadows
    scene.add(new THREE.HemisphereLight(0xeaf2f8, 0xd8c3a0, 0.55));
    const sun = new THREE.DirectionalLight(0xfff1dc, 2.1);
    sun.position.set(-6, 10, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(lite ? 1024 : 2048, lite ? 1024 : 2048);
    sun.shadow.radius = 4;
    Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 7, bottom: -5, near: 1, far: 30 });
    sun.shadow.bias = -0.0008;
    scene.add(sun);

    const disposables: { dispose: () => void }[] = [];
    const mat = (o: THREE.MeshStandardMaterialParameters) => {
      const m = new THREE.MeshStandardMaterial(o);
      disposables.push(m);
      return m;
    };
    const box = (w: number, h: number, d: number) => {
      const g = new THREE.BoxGeometry(w, h, d);
      disposables.push(g);
      return g;
    };

    const block = new THREE.Group();
    scene.add(block);
    const spotTex = softSpot('rgba(40,32,20,0.45)');
    disposables.push(spotTex);
    const spotG = new THREE.PlaneGeometry(17, 9);
    disposables.push(spotG);
    const under = new THREE.Mesh(spotG, new THREE.MeshBasicMaterial({ map: spotTex, transparent: true, depthWrite: false }));
    disposables.push(under.material as THREE.Material);
    under.rotation.x = -Math.PI / 2;
    under.position.set(0, -1.62, -0.4);
    block.add(under);

    // Ground: soil cut open at the front, pavement on top, the road along the front
    const soilTex = grain('#c9ab7c', '#e2cba0', '#8f714a', 7);
    soilTex.repeat.set(5, 1);
    const asphaltTex = grain('#2c2c29', '#4a4a45', '#1a1a18', 11);
    asphaltTex.repeat.set(10, 1);
    const paveTex = grain('#e8e1d1', '#f6f1e6', '#cbbfa6', 13, 4);
    paveTex.repeat.set(12, 4);
    disposables.push(soilTex, asphaltTex, paveTex);
    const soil = new THREE.Mesh(box(12.4, 1.6, 5.2), mat({ map: soilTex, roughness: 1, envMapIntensity: 0.3 }));
    soil.position.set(0, -0.8, FRONT - 2.6 - 0.6);
    soil.receiveShadow = true;
    block.add(soil);
    const trenchFloor = new THREE.Mesh(box(12.4, 0.06, 0.62), mat({ color: 0xf1e6cf, roughness: 1 }));
    trenchFloor.position.set(0, -1.32, PIPE_Z);
    trenchFloor.receiveShadow = true;
    block.add(trenchFloor);
    const trenchBack = new THREE.Mesh(box(12.4, 1.3, 0.04), mat({ color: 0xd9c49e, roughness: 1 }));
    trenchBack.position.set(0, -0.68, PIPE_Z - 0.32);
    trenchBack.receiveShadow = true;
    block.add(trenchBack);
    const pavement = new THREE.Mesh(box(12.4, 0.1, 4.6), mat({ map: paveTex, roughness: 0.85, envMapIntensity: 0.5 }));
    pavement.position.set(0, -0.05, -1.0);
    pavement.receiveShadow = true;
    block.add(pavement);
    const road = new THREE.Mesh(box(12.4, 0.12, 0.95), mat({ map: asphaltTex, roughness: 0.9, envMapIntensity: 0.3 }));
    // Kerb between road and pavement
    const kerb = new THREE.Mesh(box(12.4, 0.07, 0.08), mat({ color: 0xd8d2c4, roughness: 0.7 }));
    kerb.position.set(0, 0.005, FRONT - 0.98);
    kerb.castShadow = true;
    block.add(kerb);
    road.position.set(0, -0.04, FRONT - 0.48);
    road.receiveShadow = true;
    block.add(road);
    // Road markings: yellow edge lines (as on UAE roads), white lane dashes,
    // a zebra crossing in front of the plant
    const whiteMat = mat({ color: 0xf4f3ea, roughness: 0.6 });
    const yellowMat = mat({ color: 0xe8b923, roughness: 0.6 });
    [FRONT - 0.08, FRONT - 0.88].forEach((z) => {
      const e = new THREE.Mesh(box(12.3, 0.008, 0.025), yellowMat);
      e.position.set(0, 0.024, z);
      block.add(e);
    });
    for (let i = 0; i < 18; i++) {
      const x = -5.9 + i * 0.7;
      if (x > -3.95 && x < -3.0) continue;
      const d = new THREE.Mesh(box(0.32, 0.008, 0.022), whiteMat);
      d.position.set(x, 0.024, FRONT - 0.48);
      block.add(d);
    }
    for (let i = 0; i < 7; i++) {
      const z = new THREE.Mesh(box(0.5, 0.008, 0.06), whiteMat);
      z.position.set(-3.5, 0.025, FRONT - 0.82 + i * 0.12);
      block.add(z);
    }

    // Street lights along the pavement
    const poleG = new THREE.CylinderGeometry(0.012, 0.016, 0.72, 8);
    poleG.translate(0, 0.36, 0);
    const armG = new THREE.BoxGeometry(0.018, 0.018, 0.22);
    armG.translate(0, 0.71, 0.1);
    const lampG = new THREE.BoxGeometry(0.05, 0.02, 0.09);
    lampG.translate(0, 0.7, 0.2);
    disposables.push(poleG, armG, lampG);
    const poleMat = mat({ color: 0x8c949a, metalness: 0.7, roughness: 0.35 });
    const lampMat = mat({ color: 0xfff6e0, emissive: 0xfff1cc, emissiveIntensity: 0.8 });
    [-4.4, -2.6, -0.25, 2.3, 4.95].forEach((x) => {
      const pole = new THREE.Group();
      pole.add(new THREE.Mesh(poleG, poleMat), new THREE.Mesh(armG, poleMat), new THREE.Mesh(lampG, lampMat));
      pole.children.forEach((c) => { c.castShadow = true; });
      pole.position.set(x, 0, FRONT - 1.1);
      block.add(pole);
    });

    // Palm trees along the pavement edge: a gently curved trunk, drooping
    // fronds and a cluster of dates
    const trunkMat = mat({ color: 0x8a6d4a, roughness: 0.95 });
    const frondMat = new THREE.MeshStandardMaterial({ color: 0x4d7a35, roughness: 0.65, side: THREE.DoubleSide });
    disposables.push(frondMat);
    const leaf = new THREE.Shape();
    leaf.moveTo(0, 0);
    leaf.quadraticCurveTo(0.22, 0.055, 0.5, 0);
    leaf.quadraticCurveTo(0.22, -0.055, 0, 0);
    const frondG = new THREE.ShapeGeometry(leaf, 8);
    // Lay it flat and let it droop towards the tip
    frondG.rotateX(-Math.PI / 2);
    const fp = frondG.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < fp.count; i++) {
      const x = fp.getX(i);
      fp.setY(i, -1.1 * x * x + 0.12 * x);
    }
    frondG.computeVertexNormals();
    const dateG = new THREE.SphereGeometry(0.03, 8, 6);
    const dateMat = mat({ color: 0x8a5a2b, roughness: 0.7 });
    disposables.push(frondG, dateG);
    [-3.55, -1.7, 0.0, 1.85, 3.6, 5.3].forEach((x, k) => {
      const palm = new THREE.Group();
      const lean = (k % 2 ? 1 : -1) * 0.12;
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 0.2, 0.5, 0), new THREE.Vector3(lean, 0.95, 0));
      const trunkG = new THREE.TubeGeometry(curve, 12, 0.032, 8, false);
      disposables.push(trunkG);
      const trunk = new THREE.Mesh(trunkG, trunkMat);
      trunk.castShadow = true;
      palm.add(trunk);
      const crown = new THREE.Group();
      crown.position.set(lean, 0.95, 0);
      for (let f = 0; f < 9; f++) {
        const fr = new THREE.Mesh(frondG, frondMat);
        fr.rotation.y = (f / 9) * Math.PI * 2 + k * 0.7;
        fr.rotation.z = 0.15 + (f % 3) * 0.08;
        fr.castShadow = true;
        crown.add(fr);
      }
      for (let d = 0; d < 3; d++) {
        const dt = new THREE.Mesh(dateG, dateMat);
        dt.position.set(Math.cos(d * 2.1) * 0.035, -0.05, Math.sin(d * 2.1) * 0.035);
        crown.add(dt);
      }
      palm.add(crown);
      palm.position.set(x, 0, FRONT - 1.18);
      palm.scale.setScalar(0.92 + (k % 3) * 0.08);
      block.add(palm);
    });

    // A few cars running along the road, both ways: a body with bonnet and
    // boot, a glass cabin, four wheels, head and tail lights
    const side = new THREE.Shape();
    side.moveTo(-0.2, 0.035);
    side.lineTo(0.2, 0.035);
    side.lineTo(0.205, 0.095);
    side.quadraticCurveTo(0.19, 0.115, 0.12, 0.118);
    side.lineTo(0.065, 0.178);
    side.lineTo(-0.1, 0.18);
    side.lineTo(-0.16, 0.125);
    side.quadraticCurveTo(-0.2, 0.12, -0.205, 0.1);
    side.lineTo(-0.2, 0.035);
    const carBodyG = new THREE.ExtrudeGeometry(side, { depth: 0.15, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2, curveSegments: 6 });
    carBodyG.translate(0, 0, -0.075);
    const cabin = new THREE.Shape();
    cabin.moveTo(0.112, 0.121);
    cabin.lineTo(0.06, 0.172);
    cabin.lineTo(-0.095, 0.174);
    cabin.lineTo(-0.15, 0.126);
    cabin.lineTo(0.112, 0.121);
    const glassG = new THREE.ExtrudeGeometry(cabin, { depth: 0.178, bevelEnabled: false });
    glassG.translate(0, 0.002, -0.089);
    const wheelG = new THREE.CylinderGeometry(0.034, 0.034, 0.03, 14);
    wheelG.rotateX(Math.PI / 2);
    const lightG = new THREE.BoxGeometry(0.01, 0.018, 0.04);
    disposables.push(carBodyG, glassG, wheelG, lightG);
    const glassMat = mat({ color: 0x1d2a33, roughness: 0.08, metalness: 0.8 });
    const tyreMat = mat({ color: 0x1b1b1a, roughness: 0.8 });
    const headMat = mat({ color: 0xffffff, emissive: 0xfff3d6, emissiveIntensity: 0.9 });
    const tailMat = mat({ color: 0xb01818, emissive: 0xd42020, emissiveIntensity: 0.7 });
    const cars = [
      { c: 0xf4f3ea, lane: FRONT - 0.68, dir: 1, o: 0 },
      { c: 0x22303a, lane: FRONT - 0.68, dir: 1, o: 0.45 },
      { c: 0xb9bec2, lane: FRONT - 0.29, dir: -1, o: 0.2 },
      { c: 0xc0392b, lane: FRONT - 0.29, dir: -1, o: 0.7 },
    ].map((cd) => {
      const car = new THREE.Group();
      const body = new THREE.Mesh(carBodyG, mat({ color: cd.c, roughness: 0.25, metalness: 0.55 }));
      body.castShadow = true;
      car.add(body, new THREE.Mesh(glassG, glassMat));
      [[0.12, 0.085], [0.12, -0.085], [-0.12, 0.085], [-0.12, -0.085]].forEach(([x, z]) => {
        const w = new THREE.Mesh(wheelG, tyreMat);
        w.position.set(x, 0.034, z);
        car.add(w);
      });
      [[0.212, 0.05], [0.212, -0.05]].forEach(([x, z]) => {
        const l = new THREE.Mesh(lightG, headMat);
        l.position.set(x, 0.08, z);
        car.add(l);
        const t2 = new THREE.Mesh(lightG, tailMat);
        t2.position.set(-x, 0.085, z);
        car.add(t2);
      });
      car.scale.setScalar(0.95);
      car.position.set(0, 0.018, cd.lane);
      if (cd.dir < 0) car.rotation.y = Math.PI;
      block.add(car);
      return { car, ...cd };
    });

    // 1 The central plant, its two cooling towers and their fans
    const plant = new THREE.Group();
    plant.position.set(PLANT_X, 0, 0.2);
    const hallTex = grain('#eeeeea', '#ffffff', '#cfcfc8', 17);
    disposables.push(hallTex);
    const hall = new THREE.Mesh(box(1.9, 1.15, 1.7), mat({ map: hallTex, roughness: 0.55 }));
    hall.position.y = 0.575;
    hall.castShadow = hall.receiveShadow = true;
    plant.add(hall);
    const door = new THREE.Mesh(box(0.34, 0.5, 0.02), mat({ color: RED, roughness: 0.5 }));
    door.position.set(0, 0.25, 0.86);
    plant.add(door);
    const fans: THREE.Mesh[] = [];
    [-0.47, 0.47].forEach((x) => {
      const cyl = new THREE.CylinderGeometry(0.36, 0.42, 0.5, 28);
      disposables.push(cyl);
      const tower = new THREE.Mesh(cyl, mat({ color: 0xdfe8ee, roughness: 0.5, metalness: 0.1 }));
      tower.position.set(x, 1.4, 0);
      tower.castShadow = true;
      plant.add(tower);
      const discG = new THREE.CylinderGeometry(0.3, 0.3, 0.02, 28);
      disposables.push(discG);
      const disc = new THREE.Mesh(discG, mat({ color: 0x2b2d2f, roughness: 0.6 }));
      disc.position.set(x, 1.655, 0);
      plant.add(disc);
      const bladeG = new THREE.BoxGeometry(0.5, 0.012, 0.045);
      disposables.push(bladeG);
      const bladeMat = mat({ color: 0x9aa4ab, metalness: 0.5, roughness: 0.35 });
      const fan = new THREE.Group();
      for (let k = 0; k < 3; k++) {
        const b = new THREE.Mesh(bladeG, bladeMat);
        b.rotation.y = (k * Math.PI) / 3;
        fan.add(b);
      }
      fan.position.set(x, 1.675, 0);
      plant.add(fan);
      fans.push(fan as unknown as THREE.Mesh);
    });
    block.add(plant);
    // 2 and 4 The mains: supply out from the plant, return back to it
    const supplyPath = pipePath([[PLANT_X + 0.5, 0.2, 0.2 + 0.85], [PLANT_X + 0.5, SUPPLY_Y, PIPE_Z], [END_X, SUPPLY_Y, PIPE_Z]]);
    const returnPath = pipePath([[END_X, SUPPLY_Y, PIPE_Z], [END_X, RETURN_Y, PIPE_Z], [PLANT_X - 0.2, RETURN_Y, PIPE_Z], [PLANT_X - 0.2, 0.2, 0.2 + 0.85]]);
    const tube = (path: THREE.CurvePath<THREE.Vector3>, r: number, color: number) => {
      const g = new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, 320, r, 14, false);
      disposables.push(g);
      const pm = new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 0.35, emissive: color, emissiveIntensity: 0.12 });
      disposables.push(pm);
      const m = new THREE.Mesh(g, pm);
      m.castShadow = true;
      block.add(m);
      return m;
    };
    const supply = tube(supplyPath, 0.1, BLUE);
    const ret = tube(returnPath, 0.085, RED);
    const supplyCount = (supply.geometry.index?.count ?? 0);
    const returnCount = (ret.geometry.index?.count ?? 0);

    // Water running along each main once it is laid
    const dropG = new THREE.SphereGeometry(0.05, 10, 8);
    disposables.push(dropG);
    const DROPS = 34;
    const makeDrops = (color: number) => {
      const m = new THREE.InstancedMesh(dropG, mat({ color: 0xffffff, emissive: color, emissiveIntensity: 0.9, roughness: 0.3 }), DROPS);
      m.visible = false;
      block.add(m);
      return m;
    };
    const supplyDrops = makeDrops(BLUE);
    const returnDrops = makeDrops(RED);

    // 3 and 4 A branch, an ETS and a tower at each plot
    const glassTones = ['#7fa3bd', '#6f95b3', '#8aaec6', '#7198b4', '#86a9c0'];
    const plots = TOWERS.map((t, ti) => {
      const g = new THREE.Group();
      g.position.set(t.x, 0, 0);
      // Branch up from the supply, back down to the return
      const up = pipePath([[t.x - 0.08, SUPPLY_Y, PIPE_Z], [t.x - 0.08, -0.26, PIPE_Z]]);
      const down = pipePath([[t.x + 0.08, -0.26, PIPE_Z], [t.x + 0.08, RETURN_Y, PIPE_Z]]);
      const bUp = tube(up, 0.035, BLUE);
      const bDown = tube(down, 0.032, RED);
      bUp.visible = bDown.visible = false;
      const etsG = box(0.34, 0.2, 0.26);
      const ets = new THREE.Mesh(etsG, mat({ color: 0xffffff, roughness: 0.5, emissive: RED, emissiveIntensity: 0 }));
      ets.position.set(t.x, -0.2, PIPE_Z);
      ets.castShadow = true;
      const etsEdge = new THREE.LineSegments(new THREE.EdgesGeometry(etsG), new THREE.LineBasicMaterial({ color: RED }));
      disposables.push(etsEdge.geometry, etsEdge.material as THREE.Material);
      ets.add(etsEdge);
      ets.scale.setScalar(0.001);
      block.add(ets);

      // The tower, its base on the pavement so it rises from the ground
      const fc = facade(glassTones[ti % glassTones.length], ti % 2 ? '#e9ebec' : '#d7dde1', 101 + ti * 13);
      const rep = [Math.max(1, Math.round(t.w * 1.6)), Math.max(1, Math.round(t.h * 0.9))];
      fc.map.repeat.set(rep[0], rep[1]);
      fc.glow.repeat.set(rep[0], rep[1]);
      disposables.push(fc.map, fc.glow);
      const tMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: fc.map, emissive: 0xffffff, emissiveMap: fc.glow, emissiveIntensity: 0.35, roughness: 0.16, metalness: 0.4, clearcoat: 0.7, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
      disposables.push(tMat);
      const bodyG = new RoundedBoxGeometry(t.w, t.h, t.d, 2, 0.03);
      bodyG.translate(0, t.h / 2, 0);
      disposables.push(bodyG);
      const body = new THREE.Mesh(bodyG, tMat);
      body.castShadow = body.receiveShadow = true;
      g.add(body);
      // A dark glass lobby at street level
      const lobbyG = new RoundedBoxGeometry(t.w + 0.05, 0.3, t.d + 0.05, 2, 0.02);
      lobbyG.translate(0, 0.15, 0);
      disposables.push(lobbyG);
      const lobby = new THREE.Mesh(lobbyG, mat({ color: 0x24323c, roughness: 0.12, metalness: 0.6 }));
      lobby.castShadow = true;
      g.add(lobby);
      const trimMat = mat({ color: 0xe6e3dc, roughness: 0.6 });
      if (t.slim) {
        const capG = new THREE.ConeGeometry(t.w * 0.42, 1.1, 4);
        capG.translate(0, t.h + 0.55, 0);
        capG.rotateY(Math.PI / 4);
        disposables.push(capG);
        const cap = new THREE.Mesh(capG, mat({ color: 0xe9eef2, roughness: 0.3, metalness: 0.4 }));
        cap.castShadow = true;
        g.add(cap);
      } else {
        // Setback on the wider towers: a smaller block on top in the same glass
        if (ti === 2 || ti === 3) {
          const upG = new RoundedBoxGeometry(t.w * 0.72, 0.5, t.d * 0.72, 2, 0.025);
          upG.translate(0, t.h + 0.25, 0);
          disposables.push(upG);
          const up = new THREE.Mesh(upG, tMat);
          up.castShadow = true;
          g.add(up);
        }
        const top = t.h + (ti === 2 || ti === 3 ? 0.5 : 0);
        // Crown frame round the roof edge
        const fw = (ti === 2 || ti === 3 ? 0.72 : 1) * t.w;
        const fd = (ti === 2 || ti === 3 ? 0.72 : 1) * t.d;
        [[0, fd / 2, fw, 0.03], [0, -fd / 2, fw, 0.03], [fw / 2, 0, 0.03, fd], [-fw / 2, 0, 0.03, fd]].forEach(([x, z, w, d]) => {
          const bar = new THREE.Mesh(box(w, 0.12, d), trimMat);
          bar.position.set(x, top + 0.06, z);
          bar.castShadow = true;
          g.add(bar);
        });
        // Rooftop AC units
        for (let u = 0; u < 3; u++) {
          const ac = new THREE.Mesh(box(0.14, 0.07, 0.12), mat({ color: 0xcfd3d6, roughness: 0.5, metalness: 0.3 }));
          ac.position.set(-fw * 0.25 + u * fw * 0.25, top + 0.035, (u % 2 ? 1 : -1) * fd * 0.15);
          ac.castShadow = true;
          g.add(ac);
        }
      }
      g.scale.set(1, 0.001, 1);
      block.add(g);
      return { t, g, ets, bUp, bDown, tMat };
    });

    // Points the HTML labels follow
    const anchors = [
      new THREE.Vector3(PLANT_X, 2.0, 0.2),
      new THREE.Vector3(0, SUPPLY_Y - 0.15, FRONT),
      new THREE.Vector3(TOWERS[0].x, -0.05, FRONT),
      new THREE.Vector3(TOWERS[1].x, TOWERS[1].h + 1.3, 0),
    ];

    let narrow = false;
    const fit = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = 29;
      narrow = w < 520;
      camera.updateProjectionMatrix();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(host);


    const tmp = new THREE.Object3D();
    const v = new THREE.Vector3();
    const coolColor = new THREE.Color(0xd3e6f5);
    const white = new THREE.Color(0xffffff);
    let raf = 0;
    let last = performance.now();
    let flow = 0;
    let shown = '';
    let smooth = p.get();

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      // 30 fps on lite devices
      if (lite && now - last < 30) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      flow += dt;
      // Follow the scroll with a little lag so it glides
      smooth += (p.get() - smooth) * Math.min(1, dt * 6);
      const s = smooth;

      // Camera turns slowly round the block with the scroll
      const ang = -0.5 + s * 0.62;
      const dist = (narrow ? 19 : 17.2) - s * 0.8;
      const lookY = 0.1 + ease(local(s, WIN[3])) * 1.0;
      camera.position.set(Math.sin(ang) * dist, 4.6 + lookY * 0.6, Math.cos(ang) * dist);
      camera.lookAt(0, lookY, 0.2);

      // 1 plant
      const s1 = ease(local(s, WIN[0]));
      plant.scale.set(1, Math.max(0.001, s1), 1);
      fans.forEach((f) => { f.rotation.y += dt * 6 * s1; });
      cars.forEach((cd) => {
        const u = (flow * 0.05 + cd.o) % 1;
        cd.car.position.x = cd.dir > 0 ? -6 + u * 12 : 6 - u * 12;
      });

      // 2 supply
      const s2 = local(s, WIN[1]);
      supply.geometry.setDrawRange(0, Math.floor((supplyCount * clamp(s2 / 0.9)) / 6) * 6);
      supply.visible = s2 > 0;
      supplyDrops.visible = s2 >= 0.9;

      // 3 branches and ETS
      const s3 = local(s, WIN[2]);
      plots.forEach((pl, i) => {
        const k = clamp((s3 - i * 0.1) / 0.5);
        pl.bUp.visible = pl.bDown.visible = k > 0;
        pl.ets.scale.setScalar(Math.max(0.001, ease(clamp((k - 0.4) / 0.6))));
      });

      // 4 towers rise and cool, the return runs back
      const s4 = local(s, WIN[3]);
      plots.forEach((pl, i) => {
        const k = ease(clamp((s4 - i * 0.08) / 0.5));
        pl.g.scale.set(1, Math.max(0.001, k), 1);
        const c = clamp((s4 - i * 0.08 - 0.4) / 0.35);
        pl.tMat.color.copy(white).lerp(coolColor, c);
        (pl.ets.material as THREE.MeshStandardMaterial).emissiveIntensity = c * 0.25;
      });
      const r4 = clamp((s4 - 0.35) / 0.6);
      ret.geometry.setDrawRange(0, Math.floor((returnCount * r4) / 6) * 6);
      ret.visible = r4 > 0;
      returnDrops.visible = r4 >= 0.99;

      // Water running along the mains
      for (let i = 0; i < DROPS; i++) {
        const u = (i / DROPS + flow * 0.06) % 1;
        if (supplyDrops.visible) {
          supplyPath.getPointAt(u, v);
          tmp.position.copy(v);
          tmp.updateMatrix();
          supplyDrops.setMatrixAt(i, tmp.matrix);
        }
        if (returnDrops.visible) {
          returnPath.getPointAt(u, v);
          tmp.position.copy(v);
          tmp.updateMatrix();
          returnDrops.setMatrixAt(i, tmp.matrix);
        }
      }
      supplyDrops.instanceMatrix.needsUpdate = true;
      returnDrops.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      // Labels follow their points; each shows from its step on
      const on = [s1 > 0.4, s2 > 0.5, s3 > 0.5, s4 > 0.4];
      const w = host.clientWidth;
      const h = host.clientHeight;
      anchors.forEach((a, i) => {
        const tag = tags.current[i];
        if (!tag) return;
        v.copy(a).project(camera);
        tag.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px) translate(-50%, -50%)`;
        tag.style.opacity = on[i] ? '1' : '0';
      });
      const key = `${s2 >= 0.9}${r4 >= 0.99}${s4 > 0.85}`;
      if (key !== shown) {
        shown = key;
        setLegendOn([s2 >= 0.9, r4 >= 0.99, s4 > 0.85]);
      }
    };
    // Prepare the materials while the browser is idle (the scene mounts long
    // before it is scrolled to), so the page does not stall when it first
    // shows. compileAsync is avoided: in three 0.160 it throws on some programs.
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf && !disposed) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    let disposed = false;
    const start = () => {
      if (disposed) return;
      try { renderer.compile(scene, camera); } catch { /* the first render compiles instead */ }
      io.observe(host);
    };
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (ric) ric(start, { timeout: 1500 });
    else window.setTimeout(start, 200);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      disposables.forEach((d) => d.dispose());
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [p]);

  const chip = 'absolute left-0 top-0 inline-flex items-center gap-2 h-7 px-3 rounded-full bg-white/90 backdrop-blur-sm border border-foreground/10 shadow-sm text-[10.5px] md:text-[11px] font-mono tracking-[0.06em] uppercase text-foreground whitespace-nowrap transition-opacity duration-500 pointer-events-none';

  return (
    <div>
    <div
      ref={wrap}
      className="relative aspect-[3/2] md:aspect-[16/10]"
    >
      <canvas ref={canvas} className="absolute inset-0 w-full h-full" aria-label={labels.join(', ')} role="img" />
      {labels.map((l, i) => i === 1 ? null : (
        <span key={l} ref={(n) => { tags.current[i] = n; }} className={`${chip} max-sm:hidden`} style={{ opacity: 0 }}>
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: i === 1 ? '#2f7fc1' : i === 2 ? '#dc2626' : '#1a1a17' }} />
          {l}
        </span>
      ))}
    </div>
      {/* Legend and our part of it */}
      <div className="mt-3 md:mt-4 flex flex-wrap items-center gap-2">
        {[
          { t: legend.out, c: '#2f7fc1', on: legendOn[0] },
          { t: legend.back, c: '#dc2626', on: legendOn[1] },
        ].map((x) => (
          <span key={x.t} className="inline-flex items-center gap-2 h-7 px-3 rounded-full bg-white/90 border border-foreground/10 text-[10.5px] md:text-[11px] font-mono tracking-[0.06em] uppercase text-foreground transition-opacity duration-500" style={{ opacity: x.on ? 1 : 0 }}>
            <span className="w-4 h-[3px] rounded-full" style={{ background: x.c }} />
            {x.t}
          </span>
        ))}
        <span className="ms-auto inline-flex items-center gap-2 h-7 px-3 rounded-full bg-accent text-white text-[10.5px] md:text-[11px] font-mono tracking-[0.06em] uppercase transition-opacity duration-500" style={{ opacity: legendOn[2] ? 1 : 0 }}>
          <span className="w-1.5 h-1.5 rounded-full bg-white" />
          {legend.scope}
        </span>
      </div>
    </div>
  );
}
