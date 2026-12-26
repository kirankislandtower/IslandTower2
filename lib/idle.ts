// Resolve when the browser has a quiet moment (requestIdleCallback), or after
// `timeout` ms at most. Safari has no requestIdleCallback, so it falls back to
// a short timer. Used to start heavy 3D setup between frames, not inside them.
export function whenIdle(timeout = 1500): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(() => resolve(), { timeout });
    else window.setTimeout(resolve, 80);
  });
}

// Resolve after the browser has painted the current frame (two frames on).
export function afterPaint(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
}
