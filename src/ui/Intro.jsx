'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { store } from '../store.js';
import { PROFILE } from '../content.js';

/*
 * Particle preloader, in the same language as the 3D world (silver dust on obsidian).
 * Drifting dust gathers into a "KS" monogram as real loading progresses
 * (fonts, then the WebGL scene's first frame). When ready, the dust bursts
 * outward toward the viewer and the panel dissolves into the hero scene.
 */
const MIN_TIME = 2200; // ms: let the monogram form, never flash
const GIVE_UP_AFTER = 12000; // ms: open the site even if something stalls
const EXIT_TIME = 1.25; // s: burst duration
const MONOGRAM = 'KS';

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function makeSprite() {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(236,236,244,0.55)');
  grd.addColorStop(1, 'rgba(220,220,232,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 32, 32);
  return c;
}

// Sample N points inside the monogram glyphs, centred on (cx, cy).
function sampleGlyphs(n, size, cx, cy) {
  const w = Math.ceil(size * 1.6);
  const h = Math.ceil(size * 1.2);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `italic 400 ${size}px "Instrument Serif", Georgia, serif`;
  g.fillText(MONOGRAM, w / 2, h / 2 + size * 0.04);
  const data = g.getImageData(0, 0, w, h).data;
  const hits = [];
  const step = Math.max(1, Math.floor(size / 120));
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (data[(y * w + x) * 4 + 3] > 140) hits.push(x, y);
    }
  }
  const out = new Float32Array(n * 2);
  const count = hits.length / 2;
  for (let i = 0; i < n; i++) {
    const k = count ? Math.floor(Math.random() * count) : 0;
    out[i * 2] = count ? cx + hits[k * 2] - w / 2 + (Math.random() - 0.5) * step : cx;
    out[i * 2 + 1] = count ? cy + hits[k * 2 + 1] - h / 2 + (Math.random() - 0.5) * step : cy;
  }
  return out;
}

export default function Intro() {
  const [out, setOut] = useState(false);
  const [gone, setGone] = useState(false);
  const [status, setStatus] = useState('Initialising');

  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const countRef = useRef(null);
  const barRef = useRef(null);
  const ringRef = useRef(null);
  const finished = useRef(false);
  const exitAt = useRef(0);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    exitAt.current = performance.now();
    setStatus('Entering');
    if (countRef.current) countRef.current.textContent = '100';
    if (barRef.current) barRef.current.style.transform = 'scaleX(1)';
    // Let the burst lead, then hand over to the hero while the panel dissolves.
    setTimeout(() => {
      store.introDone = true;
      store.onIntroDone?.();
      setOut(true);
    }, 420);
    setTimeout(() => setGone(true), 1900);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const sprite = makeSprite();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mobile = window.innerWidth < 760;
    const N = mobile ? 900 : 1700;

    let W = 0;
    let H = 0;
    let cx = 0;
    let cy = 0;
    let glyphSize = 0;
    // per particle: x,y (current) | hx,hy (free drift anchor) | tx,ty (glyph target) | r (rand) | s (size)
    const px = new Float32Array(N);
    const py = new Float32Array(N);
    const hx = new Float32Array(N);
    const hy = new Float32Array(N);
    let targets = new Float32Array(N * 2);
    const rnd = new Float32Array(N);
    const sz = new Float32Array(N);
    const mouse = { x: -9999, y: -9999 };

    const layout = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      cx = W / 2;
      cy = H / 2 - Math.min(H * 0.03, 24);
      glyphSize = Math.min(W * (mobile ? 0.5 : 0.3), H * 0.42);
      targets = sampleGlyphs(N, glyphSize, cx, cy);
    };

    layout();
    for (let i = 0; i < N; i++) {
      // free dust sits on a wide ring around the centre, denser toward the middle
      const a = Math.random() * Math.PI * 2;
      const d = Math.pow(Math.random(), 0.7) * Math.hypot(W, H) * 0.55 + glyphSize * 0.2;
      hx[i] = Math.cos(a) * d;
      hy[i] = Math.sin(a) * d * 0.8;
      px[i] = cx + hx[i];
      py[i] = cy + hy[i];
      rnd[i] = Math.random();
      sz[i] = 0.6 + Math.pow(Math.random(), 3) * 2.2;
    }

    // Re-sample once the serif face is in, so the monogram uses the real font.
    let alive = true;
    Promise.race([
      document.fonts?.load(`italic 400 100px "Instrument Serif"`) ?? Promise.resolve(),
      new Promise((r) => setTimeout(r, 1500)),
    ]).then(() => alive && (targets = sampleGlyphs(N, glyphSize, cx, cy)));

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = mouse.y = -9999;
    };
    const onResize = () => layout();
    const onKey = (e) => e.key === 'Escape' && finish();
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);

    const born = performance.now();
    let shown = 0;
    let raf = 0;
    let lastStatus = '';
    const RING = 2 * Math.PI * 49;

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const age = now - born;
      const time = age / 1000;

      // ---- progress: real milestones set the ceiling, time fills between them ----
      if (!finished.current) {
        let target = Math.min(0.4, age / 3000);
        const fontsIn = document.fonts?.status === 'loaded';
        if (fontsIn) target = Math.max(target, 0.45);
        if (store.warming || store.warmP > 0) target = Math.max(target, 0.45 + 0.5 * store.warmP);
        if (store.sceneReady) target = 1;
        target = Math.min(target, age / MIN_TIME);
        shown += (target - shown) * (reduced ? 0.3 : 0.06);
        if (target === 1 && 1 - shown < 0.003) shown = 1;

        const label = store.sceneReady ? 'Ready' : store.warming ? 'Building the world' : fontsIn ? 'Preparing scene' : 'Loading assets';
        if (label !== lastStatus) {
          lastStatus = label;
          setStatus(label);
        }
        if (countRef.current) countRef.current.textContent = String(Math.round(shown * 100)).padStart(3, '0');
        if (barRef.current) barRef.current.style.transform = `scaleX(${shown.toFixed(4)})`;
        if (ringRef.current) ringRef.current.style.strokeDashoffset = (RING * (1 - shown)).toFixed(2);

        if (shown >= 1 || age > GIVE_UP_AFTER) finish();
      }

      // ---- particles ----
      const ex = finished.current ? Math.min(1, (now - exitAt.current) / 1000 / EXIT_TIME) : 0;
      if (ex >= 1) return;
      const burst = ex * ex;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';

      const form = reduced ? 1 : shown;
      for (let i = 0; i < N; i++) {
        const r = rnd[i];
        // each grain joins the monogram at its own moment as progress climbs
        const a = reduced ? 1 : smooth(r * 0.75, r * 0.75 + 0.25, form);

        // free drift: slow orbit + wander
        const ang = time * (0.05 + r * 0.08) * (r > 0.5 ? 1 : -1);
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const fx = cx + hx[i] * ca - hy[i] * sa + Math.sin(time * 0.7 + r * 40) * 14;
        const fy = cy + hx[i] * sa + hy[i] * ca + Math.cos(time * 0.6 + r * 27) * 14;

        // settled grains still shimmer
        const tx = targets[i * 2] + Math.sin(time * 2.1 + r * 60) * 0.9;
        const ty = targets[i * 2 + 1] + Math.cos(time * 1.7 + r * 50) * 0.9;

        let gx = fx + (tx - fx) * a;
        let gy = fy + (ty - fy) * a;

        // pointer repel
        const dx = gx - mouse.x;
        const dy = gy - mouse.y;
        const dd = dx * dx + dy * dy;
        if (dd < 12000) {
          const f = (1 - dd / 12000) * 26;
          const l = Math.sqrt(dd) || 1;
          gx += (dx / l) * f;
          gy += (dy / l) * f;
        }

        // ease toward goal (gives the gathering a fluid, trailing feel)
        const k = reduced ? 1 : 0.09 + a * 0.06;
        px[i] += (gx - px[i]) * k;
        py[i] += (gy - py[i]) * k;

        let x = px[i];
        let y = py[i];
        let s = sz[i] * (1 + a * 0.35);
        let alpha = (0.18 + 0.5 * a) * (0.6 + 0.4 * Math.sin(time * 2 + r * 80));

        if (ex > 0) {
          // burst toward the viewer: fly out from the centre, grow, fade
          const push = 1 + burst * (2.2 + r * 3.5);
          x = cx + (x - cx) * push;
          y = cy + (y - cy) * push - burst * 40 * r;
          s *= 1 + burst * 3;
          alpha *= 1 - ex;
        }

        const d = s * 5;
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, x - d / 2, y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
    };
    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
    };
  }, [finish]);

  if (gone) return null;

  return (
    <div ref={rootRef} className={`loader ${out ? 'out' : ''}`} role="status" aria-live="polite" aria-label="Loading">
      <div className="loader-glow" aria-hidden="true" />
      <canvas ref={canvasRef} className="loader-canvas" aria-hidden="true" />
      <div className="loader-grain" aria-hidden="true" />

      <div className="loader-top">
        <span className="loader-line">
          <span>{PROFILE.name}</span>
        </span>
        <span className="loader-line">
          <span>Portfolio &nbsp;©{new Date().getFullYear()}</span>
        </span>
      </div>

      <div className="loader-bottom">
        <div className="loader-meta">
          <span className="loader-line">
            <span>
              {PROFILE.roleAlt} · {PROFILE.focus}
            </span>
          </span>
          <span className="loader-status">
            <i />
            {status}
          </span>
        </div>
        <div className="loader-count">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="49" />
            <circle ref={ringRef} cx="50" cy="50" r="49" className="on" />
          </svg>
          <b ref={countRef}>000</b>
        </div>
      </div>

      <button type="button" className="loader-skip" onClick={finish}>
        Skip
      </button>

      <div className="loader-bar" aria-hidden="true">
        <i ref={barRef} />
      </div>
    </div>
  );
}
