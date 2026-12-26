import * as T from 'three';
import { compileScene, quietShaders, studioLight } from '@/lib/studio-light';

export function mount(canvas: HTMLCanvasElement, kind: 'elbow' | 'fan' | 'joint') {
  // phones skip multisampling: the part is small and the GPU is shared with the page
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: !matchMedia('(pointer: coarse)').matches, powerPreference: 'low-power' });
  quietShaders(renderer);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 1, .1, 30);
  camera.position.z = 10;
  let env: T.WebGLRenderTarget | undefined;
  let disposed = false;
  const key = new T.DirectionalLight(0xfff4e2, 2.2);
  key.position.set(4, 6, 3);
  const rim = new T.DirectionalLight(0xafddff, 3);
  rim.position.set(-4, 2, -3);
  const root = new T.Group();
  const pivot = new T.Group();
  pivot.add(root);
  scene.add(pivot, key, rim);
  const metal = (color: number, metalness = .87, roughness = .27) =>
    new T.MeshStandardMaterial({ color, metalness, roughness, side: T.DoubleSide });
  const steel = metal(0xc5cdd2, .88, .34);
  const navy = metal(0x19374d, .66, .32);
  const red = metal(0xd51c25, .44);
  const graphite = metal(0x242932, .5, .46);
  const tau = Math.PI * 2;
  const bolt = new T.CylinderGeometry(.105, .105, .125, 6);
  function mesh(group: T.Group, shape: T.BufferGeometry, finish: T.Material, z = 0) {
    const part = new T.Mesh(shape, finish);
    part.position.z = z;
    group.add(part);
    return part;
  }
  function ring(group: T.Group, z: number, r: number, bore: number, length: number, finish: T.Material) {
    const h = length / 2, b = Math.min(.035, h * .4);
    const outline = [[bore,-h],[r-b,-h],[r,b-h],[r,h-b],[r-b,h],[bore,h],[bore,-h]];
    const points = outline.map(([x,y]) => new T.Vector2(x,y));
    mesh(group, new T.LatheGeometry(points, 64), finish, z).rotation.x = Math.PI / 2;
  }
  function flange(group: T.Group, z: number, sign: number) {
    ring(group, z, 1.38, .89, .24, steel);
    ring(group, z + sign * .15, 1.07, .89, .12, navy);
    for (let i = 0; i < 10; i++) {
      const a = tau * i / 10;
      const head = mesh(group, bolt, steel, z + sign * .18);
      head.position.x = 1.21 * Math.cos(a);
      head.position.y = 1.21 * Math.sin(a);
      head.rotation.x = Math.PI / 2;
    }
  }

  const rotor = new T.Group();
  root.add(rotor);
  const ends = [-1, 1].map(() => new T.Group());
  root.add(...ends);
  if (kind === 'joint') {
    ring(root, 0, 1.29, .9, .12, red);
    ends.forEach((end, i) => {
      const sign = i ? 1 : -1;
      flange(end, .18 * sign, sign);
      ring(end, .97 * sign, .99, .89, 1.33, navy);
      ring(end, 1.56 * sign, 1.015, .89, .17, steel);
      ring(end, .66 * sign, 1, .98, .065, red);
    });
  } else if (kind === 'fan') {
    ring(root, 0, 2.09, 1.91, 1.05, navy);
    for (const side of [-1, 1]) ring(root, side * .52, 2.17, 1.88, .11, steel);
    const blade = new T.Shape();
    blade.moveTo(.27, -.08);
    blade.bezierCurveTo(.7, -.31, 1.47, -.42, 1.8, -.14);
    blade.quadraticCurveTo(1.8, .19, 1.58, .53);
    blade.bezierCurveTo(1.19, .24, .64, .23, .27, .08);
    const foil = new T.ExtrudeGeometry(blade, { depth: .035, bevelThickness: .015, bevelSize: .018, bevelSegments: 2 });
    for (let i = 0; i < 8; i++) {
      const fin = mesh(rotor, foil, steel);
      fin.rotation.order = 'ZXY';
      fin.rotation.set(-.54, 0, tau * i / 8);
    }
    ring(rotor, .05, .52, .005, .78, graphite);
    ring(rotor, .46, .43, .005, .15, red);
    ring(rotor, .54, .32, .13, .045, steel);
    ring(rotor, .57, .24, .105, .04, graphite);
    mesh(rotor, bolt, steel, .56).rotation.x = Math.PI / 2;
  } else {
    // The tube bends in XY. Its open ends meet flanges at the two tangents.
    mesh(root, new T.TorusGeometry(1.84, .99, 36, 48, Math.PI / 2), navy);
    mesh(root, new T.TorusGeometry(1.84, .89, 36, 48, Math.PI / 2), graphite);
    ends[0].position.x = 1.84;
    ends[0].rotation.x = Math.PI / 2;
    ends[1].position.y = 1.84;
    ends[1].rotation.y = -Math.PI / 2;
    for (const end of ends) {
      flange(end, .42, -1);
      ring(end, .16, .99, .89, .32, navy);
      ring(end, .56, 1.09, .89, .055, red);
    }
    root.children.forEach(child => { child.position.x -= 1.3; child.position.y -= 1.3; });
  }

  // the studio light and every shader get ready in the background, so the
  // part never stalls the page when it first draws
  const ready = (async () => {
    env = await studioLight(renderer);
    if (disposed) return;
    scene.environment = env.texture;
    await compileScene(renderer, scene, camera);
  })();

  return {
    ready,
    render(width: number, t: number, x: number, y: number) {
      pivot.rotation.set(y * .36, x * .42, 0);
      const size = Math.min(850, Math.round(width * devicePixelRatio));
      if (canvas.width !== size || canvas.height !== size) renderer.setSize(size, size, false);
      if (kind === 'joint') {
        const gap = .85 * (1 - T.MathUtils.smoothstep(t, .12, .63));
        ends[0].position.z = -gap;
        ends[1].position.z = gap;
        root.rotation.set(.36, -.38 - t * .86, .15);
      } else if (kind === 'fan') {
        rotor.rotation.z = t * tau * .8;
        root.rotation.set(.26, -.7 + t * .88, .15);
      } else {
        root.rotation.set(-.51, .38 + t * .53, -.8 + t * .66);
      }
      renderer.render(scene, camera);
    },
    dispose() {
      disposed = true;
      // let any background compile finish before freeing what it reads
      ready.catch(() => {}).finally(() => {
        const geometries = new Set<T.BufferGeometry>([bolt]);
        root.traverse(obj => { if (obj instanceof T.Mesh) geometries.add(obj.geometry); });
        geometries.forEach(g => g.dispose());
        [steel, navy, red, graphite].forEach(m => m.dispose());
        env?.dispose();
        renderer.dispose();
      });
    },
  };
}
