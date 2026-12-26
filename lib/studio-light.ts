import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// The soft studio reflections the metal parts use, built without stalling the
// page: the studio's shaders are compiled in the background first (against an
// off-screen target, as the generator draws them), so the generator only
// draws. Then the scene itself compiles in the background with `compileScene`.

export async function studioLight(renderer: T.WebGLRenderer) {
  const studio = new RoomEnvironment();
  const target = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType });
  const previous = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  try {
    await renderer.compileAsync(studio, new T.PerspectiveCamera(90, 1, .1, 100));
  } finally {
    renderer.setRenderTarget(previous);
    target.dispose();
  }
  const generator = new T.PMREMGenerator(renderer);
  const environment = generator.fromScene(studio, .04);
  studio.dispose();
  generator.dispose();
  return environment;
}

// Compile every part of a scene in the background, hidden parts included, so
// none of them compiles later in the middle of a scroll.
export async function compileScene(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera) {
  const hidden: T.Object3D[] = [];
  scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } });
  try {
    await renderer.compileAsync(scene, camera);
  } finally {
    hidden.forEach((o) => { o.visible = false; });
  }
}

// three reads back every shader's error log by default, which makes the page
// wait for each compile. Keep that check in development only.
export function quietShaders(renderer: T.WebGLRenderer) {
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
}
