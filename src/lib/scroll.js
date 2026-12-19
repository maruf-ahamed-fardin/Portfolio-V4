import Lenis from 'lenis';

// The whole page is one pinned stage; END is its length in timeline units
// (one unit is roughly one screen of scrolling). Sections read `s` in 0..END.
export const END = 32;

let lenis = null;

// Stops the page rests on: one wheel flick between two of them plays the whole
// stretch to the next (or previous) stop instead of following the wheel.
// 0 hero -> 1.45 the full blue "Why me" panel -> 3.25 the closed book with its stats
// (on "Scroll to open the book"). Past the last stop the wheel scrubs again.
const STOPS = [0, 1.45, 3.25];
const GATE_TIME = 1.9; // seconds per stretch
const COOLDOWN = 450; // ms of trackpad inertia swallowed after a stop is reached

const sToY = (s) => (s / END) * (document.documentElement.scrollHeight - window.innerHeight);
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
let playing = false;
let quietUntil = 0;

function gate({ deltaY, event }) {
  if (!(event instanceof WheelEvent) || !deltaY) return true; // touch keeps scrubbing
  if (playing || performance.now() < quietUntil) return false;
  const s = getS();
  const eps = 0.02;
  const last = STOPS[STOPS.length - 1];
  if (s > last + eps) return true;
  const to = deltaY > 0 ? STOPS.find((x) => x > s + eps) : [...STOPS].reverse().find((x) => x < s - eps);
  if (to === undefined) return true;
  playing = true;
  lenis.scrollTo(sToY(to), {
    duration: GATE_TIME,
    easing: inOut,
    lock: true,
    onComplete: () => {
      playing = false;
      quietUntil = performance.now() + COOLDOWN;
    },
  });
  return false;
}

export function initScroll() {
  if (lenis) return lenis;
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9, touchMultiplier: 1.3, smoothWheel: true, virtualScroll: gate });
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
  const y = sToY(s);
  if (lenis) lenis.scrollTo(y, { duration: 2.2 });
  else window.scrollTo({ top: y, behavior: 'smooth' });
}
