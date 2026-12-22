// The section reveal, after azemco.com: when a block of text reaches the
// screen, its label, heading, paragraph and link each fade in while rising
// 44px over 1.5s, whole (never split into lines or letters), started together
// and staggered by their delays.
//
// Only for blocks that start below the first screen. Anything visible when
// the page opens (the heroes) keeps its own entrance: callers check
// belowFold() first.
export const ARRIVE_Y = 44;
export const ARRIVE_S = 1.5;
export const ARRIVE_EASE: [number, number, number, number] = [0.25, 0.5, 0.3, 1];
const EASING = `cubic-bezier(${ARRIVE_EASE.join(',')})`;

export function belowFold(el: Element) {
  return el.getBoundingClientRect().top >= window.innerHeight;
}

// Plays show() whenever the element arrives: as soon as its group (its
// parent block) is 10% onto the screen, so a label, heading and paragraph
// start together, or when the element itself arrives if it is further down.
// Once the element has left the screen completely, hide() resets it, so the
// reveal plays again every time the visitor comes back to the section.
export function whenArrives(el: Element, show: () => void, hide?: () => void): () => void {
  if (!('IntersectionObserver' in window)) { show(); return () => {}; }
  let shown = false;
  const enter = new IntersectionObserver((entries) => {
    if (shown) return;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      if (e.target === el || el.getBoundingClientRect().top < window.innerHeight * 0.95) {
        shown = true; show(); return;
      }
    }
  }, { rootMargin: '0px 0px -10% 0px' });
  enter.observe(el);
  if (el.parentElement) enter.observe(el.parentElement);
  const leave = new IntersectionObserver((entries) => {
    if (!hide || !shown) return;
    if (entries.some((e) => !e.isIntersecting)) {
      shown = false; hide();
      // the group may still be on screen: watch it afresh
      enter.disconnect(); enter.observe(el); if (el.parentElement) enter.observe(el.parentElement);
    }
  });
  leave.observe(el);
  return () => { enter.disconnect(); leave.disconnect(); };
}

// For plain elements: hide below the fold, rise in on arrival.
// `below` lets a caller that has already measured many elements skip the
// measurement here, so reads and writes don't alternate (one layout, not one
// per element).
export function arriveOnView(el: HTMLElement, delay = 0, below?: boolean): false | (() => void) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (!el.animate || !(below ?? belowFold(el))) return false;

  el.dataset.arrive = '';
  let anim: Animation | undefined;
  const hide = () => {
    anim?.cancel();
    el.style.opacity = '0';
    el.style.transform = `translateY(${ARRIVE_Y}px)`;
  };
  const clear = () => { el.style.opacity = ''; el.style.transform = ''; };
  hide();
  const stop = whenArrives(el, () => {
    clear();
    anim = el.animate(
      [{ opacity: 0, transform: `translateY(${ARRIVE_Y}px)` }, { opacity: 1, transform: 'none' }],
      { duration: ARRIVE_S * 1000, delay: delay * 1000, easing: EASING, fill: 'backwards' },
    );
  }, hide);
  return () => { stop(); anim?.cancel(); clear(); delete el.dataset.arrive; };
}
