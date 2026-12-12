import Lenis from 'lenis';

// The whole page is one pinned stage; END is its length in timeline units
// (one unit is roughly one screen of scrolling). Sections read `s` in 0..END.
export const END = 32;

let lenis = null;

export function initScroll() {
  if (lenis) return lenis;
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, touchMultiplier: 1.3, smoothWheel: true });
  const raf = (t) => {
    lenis.raf(t);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
  return lenis;
}

// Freeze the page while an overlay is open (elements marked data-lenis-prevent still scroll).
export function lockScroll(on) {
  if (!lenis) return;
  if (on) lenis.stop();
  else lenis.start();
}

export function getS() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return max > 0 ? Math.min(END, Math.max(0, (window.scrollY / max) * END)) : 0;
}

export function scrollToS(s) {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const y = (s / END) * max;
  if (lenis) lenis.scrollTo(y, { duration: 2.2 });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}
