import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function mountValve(canvas: HTMLCanvasElement) {
  // phones skip multisampling: the part is small and the GPU is shared with the page
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: !matchMedia('(pointer: coarse)').matches, powerPreference: 'low-power' });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 1, .1, 40);
  camera.position.z = 11;
  const room = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(room, .035);
  scene.environment = env.texture;
  room.dispose();
  pmrem.dispose();
  const key = new T.DirectionalLight(0xfff2df, 2.4);
  key.position.set(-4, 6, 4);
  const rim = new T.DirectionalLight(0xb4dcff, 3);
  rim.position.set(3, 2, -4);
  const valve = new T.Group();
  scene.add(key, rim, valve);
  const material = (color: number, metalness: number, roughness: number) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide });
  const steel = material(0xc0c9cf, .92, .28);
  const blue = material(0x134c78, .52, .32);
  const red = material(0xdd171c, .34, .27);
  const seat = material(0x161b20, .15, .58);
  const brass = material(0xc69045, .82, .31);
  function part(geometry: T.BufferGeometry, finish: T.Material, x: number, y: number, z: number, parent = valve) {
    const mesh = new T.Mesh(geometry, finish);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  const cylinder = (radius: number, height: number, sides = 48) =>
    new T.CylinderGeometry(radius, radius, height, sides);
  // Revolve a bevelled cross-section about the bore, keeping the pipe open.
  function sleeve(z: number, length: number, outer: number, inner: number, finish: T.Material) {
    const h = length / 2, b = Math.min(.025, h / 3);
    const profile = [[inner,-h],[outer-b,-h],[outer,-h+b],[outer,h-b],[outer-b,h],[inner,h],[inner,-h]];
    part(new T.LatheGeometry(profile.map(([r, y]) => new T.Vector2(r, y)), 72), finish, 0, 0, z).rotation.x = Math.PI / 2;
  }
  sleeve(0, .64, 1.27, .85, blue);
  sleeve(0, .7, .91, .79, seat);
  const bolt = cylinder(.093, .115, 6);
  const washer = cylinder(.115, .035, 24);
  for (const side of [-1, 1]) {
    sleeve(side * .46, .23, 1.29, .85, steel);
    sleeve(side * .34, .035, 1.24, .84, seat);
    sleeve(side * 1.08, 1.02, .94, .85, steel);
    sleeve(side * 1.55, .1, .97, .85, steel);
    sleeve(side * .66, .16, 1, .85, steel);
    for (let i = 0; i < 12; i++) {
      const angle = (i + .5) * Math.PI / 6;
      const x = 1.13 * Math.cos(angle), y = 1.13 * Math.sin(angle);
      part(washer, seat, x, y, side * .59).rotation.x = Math.PI / 2;
      part(bolt, steel, x, y, side * .66).rotation.x = Math.PI / 2;
    }
  }
  const disc = part(cylinder(.79, .08, 64), brass, 0, 0, 0);
  disc.rotation.order = 'YXZ';
  disc.rotation.x = Math.PI / 2;
  part(cylinder(.075, 3), steel, 0, .4, 0);
  part(cylinder(.23, .55), blue, 0, 1.4, 0);
  part(cylinder(.33, .1), steel, 0, 1.63, 0);
  part(cylinder(.18, .18, 6), brass, 0, 1.76, 0);
  const wheel = new T.Group();
  wheel.position.y = 1.99;
  valve.add(wheel);
  part(new T.TorusGeometry(.89, .075, 14, 72), red, 0, 0, 0, wheel).rotation.x = Math.PI / 2;
  part(cylinder(.18, .2), red, 0, 0, 0, wheel);
  part(bolt, steel, 0, .12, 0, wheel);
  for (let i = 0; i < 3; i++) {
    const spoke = part(new T.BoxGeometry(1.75, .07, .095), red, 0, 0, 0, wheel);
    spoke.rotation.y = i * Math.PI / 3;
  }

  return {
    draw(size: number, angle: number) {
      const pixels = Math.min(1000, Math.round(size * devicePixelRatio));
      if (canvas.width !== pixels) renderer.setSize(pixels, pixels, false);
      valve.position.y = -.34;
      valve.rotation.set(.32, angle, -.14);
      wheel.rotation.y = angle * 2;
      disc.rotation.y = Math.sin(angle * 2) * 1.45;
      renderer.render(scene, camera);
    },
    dispose() {
      const geometries = new Set<T.BufferGeometry>();
      valve.traverse(obj => { if (obj instanceof T.Mesh) geometries.add(obj.geometry); });
      geometries.forEach(g => g.dispose());
      [steel, blue, red, seat, brass].forEach(m => m.dispose());
      env.dispose();
      renderer.dispose();
    },
  };
}
