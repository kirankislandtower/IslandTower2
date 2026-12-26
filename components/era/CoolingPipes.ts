import * as T from 'three';
import { compileScene, quietShaders, studioLight } from '@/lib/studio-light';
import { whenIdle } from '@/lib/idle';

// onShown: called once the first live frame is on the canvas, so the page can
// fade the 3D in over its still picture.
export function mountPipes(canvas: HTMLCanvasElement, progress: () => number, onShown?: () => void) {
  const startSide = canvas.closest('[dir]')?.getAttribute('dir') === 'rtl' ? 1 : -1;
  const lite = matchMedia('(pointer: coarse), (max-width: 767px)').matches;
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: !lite, powerPreference: 'low-power' });
  quietShaders(renderer);
  // Roll off bright reflections on polished steel.
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .84;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 20);
  camera.position.z = 6;
  let environment: T.WebGLRenderTarget | undefined;
  const key = new T.DirectionalLight(0xffffff, 2);
  key.position.set(-2, 4, 3);
  const rim = new T.DirectionalLight(0xffffff, 3);
  rim.position.set(2, -4, -2);
  const pipes = new T.Group();
  scene.add(pipes, key, rim);
  const finish = (color: number, metalness: number, roughness: number) =>
    new T.MeshStandardMaterial({color, metalness, roughness});
  const enamel = finish(0xbcbcbc, .86, .39);
  const steel = finish(0xd4d4d4, .87, .32);
  const bolt = finish(0xf8f8f8, .81, .26);
  const gasket = finish(0x484848, .4, .46);
  const band = finish(0xe2e2e2, .86, .29);
  const finishes = [enamel, steel, bolt, gasket, band];
  // Repeated hardware shares geometry, material and a single draw call.
  function repeat(parent: T.Group, geometry: T.BufferGeometry, material: T.Material,
    count: number, pose: (part: T.Object3D, i: number) => void) {
    const batch = new T.InstancedMesh(geometry, material, count);
    const part = new T.Object3D();
    for (let i = 0; i < count; i++) {
      pose(part, i);
      part.updateMatrix();
      batch.setMatrixAt(i, part.matrix);
    }
    parent.add(batch);
  }

  function clearPipes() {
    const shapes = new Set<T.BufferGeometry>();
    pipes.traverse(obj => { if (obj instanceof T.InstancedMesh) obj.dispose(); if (obj instanceof T.Mesh) shapes.add(obj.geometry); });
    shapes.forEach(shape => shape.dispose());
    pipes.clear();
  }

  // Axial ventilation fan with pitched vanes and a rolled housing.
  const fan = new T.Group(), rotor = new T.Group(), bridge = new T.Group();
  scene.add(fan, bridge);
  fan.add(rotor);
  function ring(parent: T.Group, outer: number, inner: number, z: number, depth: number, mat: T.Material) {
    const profile = [[inner,0],[outer-.012,0],[outer,.012],[outer,depth-.012],[outer-.012,depth],[inner,depth],[inner,0]];
    const mesh = new T.Mesh(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),lite ? 64 : 96),mat);
    mesh.rotation.x = Math.PI/2;
    mesh.position.z = z;
    parent.add(mesh);
  }
  ring(fan, .98,.87,-.33,.58,enamel);
  ring(fan, 1,.86,.24,.055,steel);
  ring(fan, .99,.87,-.36,.045,steel);
  ring(fan, .992,.97,.15,.035,band);
  ring(rotor,.25,.001,-.24,.48,enamel);
  ring(rotor,.21,.001,.24,.036,steel);
  ring(rotor,.13,.001,.276,.028,band);
  const blade = new T.Shape();
  blade.moveTo(.18,-.06);
  blade.bezierCurveTo(.48,-.25,.72,-.19,.84,-.08);
  blade.quadraticCurveTo(.855,.11,.78,.29);
  blade.bezierCurveTo(.55,.16,.45,.065,.18,.06);
  const foil = new T.ExtrudeGeometry(blade,{depth:.018,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:lite ? 7 : 12});
  repeat(rotor, foil, steel, 9, (vane,i) => {
    vane.rotation.set(-.59,0,i*Math.PI*2/9,'ZXY');
  });
  const screw = new T.CylinderGeometry(.026,.026,.03,6);
  repeat(fan, screw, bolt, 18, (head,i) => {
    const a = i*Math.PI/9;
    head.rotation.x = Math.PI/2;
    head.position.set(.93*Math.cos(a),.93*Math.sin(a),.3);
  });

  // Cable-stayed road crossing. Both cable planes meet the deck at its edges.
  // Batch repeated beams, markings and cables by finish.
  const box = new T.BoxGeometry();
  const batches = new Map<T.Material, T.Matrix4[]>();
  function addInstance(mesh: T.Mesh<T.BufferGeometry,T.Material>) {
    mesh.updateMatrix();
    const matrices = batches.get(mesh.material) ?? [];
    matrices.push(mesh.matrix);
    batches.set(mesh.material, matrices);
  }
  function beam(x:number,y:number,z:number,w:number,h:number,d:number,mat:T.Material) {
    const part = new T.Mesh(box,mat);
    part.position.set(x,y,z);
    part.scale.set(w,h,d);
    addInstance(part);
  }
  beam(0,0,0,9,.095,.62,enamel);
  beam(0,.05,0,9,.015,.58,gasket);
  const cable = new T.CylinderGeometry(.004,.004,1,6);
  const wireFinish = bolt.clone();
  finishes.push(wireFinish);
  const up = new T.Vector3(0,1,0);
  for(const side of [-1,1]) {
    beam(0,.08,side*.30,9,.065,.026,steel);
    beam(0,-.025,side*.311,9,.014,.008,band);
    for(let i=-16;i<16;i++) beam(i*.21,.059,side*.14,.12,.004,.009,bolt);
    const x = side*1.08;
    beam(x,-1.55,0,.2,3,.49,steel);
    beam(x,-.11,0,.31,.12,.61,steel);
    for(const z of [-.28,.28]) {
      beam(x,.49,z,.08,1.1,.07,steel);
      for(const dir of [-1,1]) for(let i=1;i<=9;i++) {
        const start = new T.Vector3(x,.46+i*.058,z);
        const end = new T.Vector3(x+dir*(.08+i*.105),.1,z);
        const wire = new T.Mesh(cable,wireFinish);
        wire.position.lerpVectors(start,end,.5);
        wire.scale.y = start.distanceTo(end);
        wire.quaternion.setFromUnitVectors(up,end.sub(start).normalize());
        addInstance(wire);
      }
    }
    beam(x,.94,0,.075,.08,.56,steel);
  }

  batches.forEach((matrices, material) => {
    const group = new T.InstancedMesh(material === wireFinish ? cable : box, material, matrices.length);
    matrices.forEach((mat,i) => group.setMatrixAt(i,mat));
    bridge.add(group);
  });
  batches.clear();
  function build(aspect: number) {
    clearPipes();
    const radius = Math.min(.12, aspect * .134);
    const path = new T.CubicBezierCurve3(
      new T.Vector3(-aspect * 1.65, .48, -.85),
      new T.Vector3(-aspect * .26, .87, .55),
      new T.Vector3(aspect * .71, .31, .58),
      new T.Vector3(aspect * .68, 1.65, -.52)
    );
    const line = new T.Group();
    line.add(new T.Mesh(new T.TubeGeometry(path, lite ? 90 : 150, radius, lite ? 36 : 56, false), enamel));
    const up = new T.Vector3(0,1,0);
    function fitting(t: number) {
      const g = new T.Group();
      g.position.copy(path.getPointAt(t));
      g.quaternion.setFromUnitVectors(up, path.getTangentAt(t));
      g.scale.setScalar(radius);
      line.add(g);
      return g;
    }
    const joint = fitting(aspect > 1 ? .49 : .365);
    function collar(group: T.Group, y: number, r: number, depth: number, material: T.Material) {
      const bevel = Math.min(.024, depth*.3);
      const h = depth*.5;
      const points = [[.94,-h],[r-bevel,-h],[r,bevel-h],[r,h-bevel],[r-bevel,h],[.94,h]];
      const mesh = new T.Mesh(new T.LatheGeometry(points.map(([x,y]) => new T.Vector2(x,y)),lite ? 48 : 72),material);
      mesh.position.y = y;
      group.add(mesh);
    }
    collar(joint,0,1.33,.08,gasket);
    const head = new T.CylinderGeometry(.105,.105,.13,6);
    for (const side of [-1,1]) {
      collar(joint,side*.13,1.4,.2,steel);
      collar(joint,side*.3,1.09,.16,steel);
      collar(joint,side*.52,1.018,.046,band);
    }
    repeat(joint, head, bolt, 28, (nut,i) => {
      const theta = Math.PI*2*(i%14)/14;
      nut.position.set(1.23*Math.cos(theta), i < 14 ? -.29 : .29, 1.23*Math.sin(theta));
      nut.rotation.y = -theta;
    });
    for (const t of [.66,.81]) collar(fitting(t),0,1.018,.045,steel);
    pipes.add(line);
  }

  let phone = false;
  function pose(t: number) {
    pipes.rotation.set(.085*Math.sin(t), .22*Math.cos(t*.8), .034*Math.sin(t*.7));
    const p = motion.matches ? 0 : progress();
    const enter = T.MathUtils.smoothstep(p,0,.46);
    const exit = T.MathUtils.smoothstep(p,.55,.98);
    const aspect = camera.right;
    const narrow = aspect < 1;
    // starts a little low so the top run and its flange clear the menu bar
    pipes.position.y = -.15 + enter*1.09 - (phone ? .05*(1-enter) : 0);
    pipes.visible = enter < 1;
    if (narrow) {
      // Stay beside the projects card until the opening headline fades.
      const travel = T.MathUtils.smoothstep(p,.21,.46);
      fan.scale.setScalar(T.MathUtils.lerp(Math.min(.18,aspect*.34), Math.min(.30,aspect*.52), travel));
      fan.position.set(startSide*.5*aspect*(1-travel), T.MathUtils.lerp(phone ? -.54 : -.61, phone ? -.14 : -.2, travel)+2*exit, 0);
    } else {
      fan.scale.setScalar(Math.min(.54,aspect*.28));
      fan.position.set(aspect*(-.34-.23*enter), -1.19+1.19*enter+2*exit, 0);
    }
    fan.rotation.set(.2*(1-enter),-.78+.5*enter+.12*Math.sin(t),-.35);
    rotor.rotation.z = -t*1.4-p*5;
    fan.visible = exit < 1;
    bridge.visible = exit > 0;
    bridge.scale.setScalar(Math.min(.75,aspect*.62));
    bridge.position.y = -2.3+exit*(phone ? 2.06 : narrow ? 2 : 1.63);
    bridge.rotation.set(.24,.58-.29*exit+.065*Math.sin(t*.6),.045);
    key.position.x = 3*Math.sin(t*.9);
  }
  let frame = 0, previous = 0, angle = 0;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let firstFrame = true, prepared = false, disposed = false;
  function render() {
    renderer.render(scene, camera);
    if (firstFrame) {
      firstFrame = false;
      onShown?.();
    }
  }
  function draw(time: number) {
    if (previous && time - previous < 32) { frame = requestAnimationFrame(draw); return; }
    if (previous) angle += Math.min(70, time - previous) * .00043;
    previous = time;
    pose(angle);
    render();
    frame = requestAnimationFrame(draw);
  }
  let visible = false;
  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (!prepared || !visible || document.hidden || document.documentElement.dataset.menu) return;
    if (!motion.matches) frame = requestAnimationFrame(draw);
    else {
      pose(angle);
      render();
    }
  }
  let measured: () => void;
  const sized = new Promise<void>((resolve) => { measured = resolve; });
  const resize = new ResizeObserver(() => {
    const {clientWidth: w, clientHeight: h} = canvas;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio, lite ? 1.6 : Infinity, (lite ? 1440 : 1920)/Math.max(w,h));
    renderer.setSize(w*ratio,h*ratio,false);
    phone = w < h && w < 768;
    camera.right = w/h;
    camera.left = -camera.right;
    camera.top = camera.right*h/w;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    build(w/h);
    pose(angle);
    measured();
    // a rebuilt pipe has new shapes but the same finishes, already compiled
    sync();
  });
  const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  const menu = new MutationObserver(sync);
  menu.observe(document.documentElement,{attributeFilter:['data-menu']});
  resize.observe(canvas);
  view.observe(canvas);
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',sync);
  // In stages, between frames: the studio light, then every finish compiled
  // in the background, then the first frame. Nothing here waits on the GPU.
  const ready = (async () => {
    environment = await studioLight(renderer);
    if (disposed) return;
    scene.environment = environment.texture;
    await sized;
    await whenIdle(600);
    if (disposed) return;
    await compileScene(renderer, scene, camera);
    if (disposed) return;
    prepared = true;
    pose(angle);
    sync();
  })();
  return () => {
    disposed = true;
    measured();
    menu.disconnect();
    view.disconnect();
    resize.disconnect();
    document.removeEventListener('visibilitychange',sync);
    motion.removeEventListener('change',sync);
    cancelAnimationFrame(frame);
    // let a background compile finish before freeing what it reads
    ready.catch(() => {}).finally(() => {
      clearPipes();
      const resources = new Set<T.BufferGeometry>();
      scene.traverse(obj => { if (obj instanceof T.Mesh) resources.add(obj.geometry); });
      scene.traverse(obj => { if (obj instanceof T.InstancedMesh) obj.dispose(); });
      resources.forEach(shape => shape.dispose());
      finishes.forEach(m => m.dispose());
      environment?.dispose();
      renderer.dispose();
    });
  };
}
