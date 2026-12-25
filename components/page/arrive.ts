// A short opacity and position entrance for below-fold content.
export const ARRIVE_Y = 52;
export const ARRIVE_S = 1.1;
export const ARRIVE_EASE: [number, number, number, number] = [.22, .68, .26, 1];
const EASING = `cubic-bezier(${ARRIVE_EASE.join(',')})`;

export function belowFold(el: Element) {
  return el.getBoundingClientRect().top >= window.innerHeight;
}

// Observe the block itself. A tall parent may arrive several screens
// before its children, so using it as a trigger can miss the visible fade.
type Entrance = { show: () => void; reset?: () => void; shown: boolean };
const pending = new Map<Element, Entrance>();
let observer: IntersectionObserver | undefined;
let resetObserver: IntersectionObserver | undefined;

export function whenArrives(el: Element, show: () => void, hide?: () => void): () => void {
  if (!('IntersectionObserver' in window)) { show(); return () => {}; }

  const io = observer ??= new IntersectionObserver((entries, source) => {
    for (const entry of entries) {
      const item = pending.get(entry.target);
      if (!item) continue;
      if (entry.isIntersecting && !item.shown) {
        item.shown = true;
        item.show();
        if (!item.reset) {
          source.unobserve(entry.target);
          pending.delete(entry.target);
        }
      }
    }
  });
  // Leave room for the entrance translation. Reset only after the block
  // is completely below the screen, never while the reader scrolls back up.
  const reset = resetObserver ??= new IntersectionObserver(entries => {
    for (const entry of entries) {
      const item = pending.get(entry.target);
      if (item?.shown && !entry.isIntersecting && entry.rootBounds &&
          entry.boundingClientRect.top >= entry.rootBounds.bottom) {
        item.shown = false;
        item.reset?.();
      }
    }
  }, {rootMargin: '0px 0px 80px'});
  pending.set(el, { show, reset: hide, shown: false });
  io.observe(el);
  if (hide) reset.observe(el);
  return () => {
    io.unobserve(el);
    reset.unobserve(el);
    pending.delete(el);
  };
}

// A pinned track can stop near the viewport edge. Use timed entrances
// there and at the end of the page where scroll distance is limited.
export function scrollRise(el: HTMLElement) {
  if (!CSS.supports('animation-timeline: view(block)') ||
      !CSS.supports('animation-range: cover 0% cover 38svh') ||
      el.closest('footer,form,[data-section="site"],.sticky,[data-scroll-rise]') ||
      (matchMedia('(min-width: 961px)').matches &&
       el.closest('[data-section="services"],[data-section="approach"]'))) return;
  el.dataset.scrollRise = '';
  return () => { delete el.dataset.scrollRise; };
}

// For plain elements: hide below the fold, rise in on arrival.
// `below` lets a caller that has already measured many elements skip the
// measurement here, so reads and writes don't alternate (one layout, not one
// per element).
export function arriveOnView(el: HTMLElement, delay = 0, below?: boolean): false | (() => void) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (!el.animate || !(below ?? belowFold(el))) return false;

  el.dataset.arrive = '';
  const detach = scrollRise(el);
  if (detach) return () => { detach(); delete el.dataset.arrive; };

  const photo = el.dataset.fade === 'photo';
  const image = photo ? el.querySelector('img') : null;
  // Preserve existing transforms on carousel panels and cropped images.
  const lift = matchMedia('(max-width: 960px)').matches ? 42 : ARRIVE_Y;
  const duration = photo ? 1150 : ARRIVE_S * 1000;
  let zoom: Animation | undefined;
  let anim: Animation | undefined;
  const hide = () => {
    zoom?.cancel();
    anim?.cancel();
    el.style.opacity = '0';
  };
  const clear = () => { el.style.opacity = ''; };
  hide();
  const stop = whenArrives(el, () => {
    clear();
    const timing = { duration, delay: delay * 1000, easing: EASING, fill: 'backwards' as const };
    zoom = image?.animate([{ scale: '1.055' }, { scale: '1' }], timing);
    anim = el.animate(
      [{ opacity: 0, translate: `0 ${lift}px` }, { opacity: 1, translate: '0 0' }],
      timing,
    );
  }, hide);
  return () => { stop(); zoom?.cancel(); anim?.cancel(); clear(); delete el.dataset.arrive; };
}
