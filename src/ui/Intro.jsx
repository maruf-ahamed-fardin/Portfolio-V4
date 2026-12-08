'use client';

import React, { useEffect, useRef, useState } from 'react';
import { store, clamp } from '../store.js';

/*
 * The opening itself is 3D (world/Room.jsx). This is the thin layer over it:
 * a black cover while the scene loads and for the cut into the site,
 * the Skip button and the progress line.
 */
const GIVE_UP_AFTER = 10000; // ms without a first 3D frame: open the site anyway

export default function Intro() {
  const [out, setOut] = useState(false);
  const [gone, setGone] = useState(false);
  const cover = useRef(null);
  const bar = useRef(null);
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    if (cover.current) {
      cover.current.style.transition = 'opacity .35s ease';
      cover.current.style.opacity = 1;
    }
    setTimeout(() => {
      store.introDone = true;
      store.onIntroDone?.();
      setOut(true);
      setTimeout(() => setGone(true), 1000);
    }, 380);
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    const born = performance.now();
    let raf;
    const tick = (now) => {
      if (finished.current) return;
      raf = requestAnimationFrame(tick);
      const it = store.intro;
      if (!it.started) {
        if (now - born > GIVE_UP_AFTER) finish();
        return;
      }
      const t = it.t;
      // fade up from black, fade back to black as we enter the screen
      const o = Math.max(1 - t / 0.7, clamp((t - (it.dur - 0.55)) / 0.45));
      cover.current.style.opacity = clamp(o).toFixed(3);
      bar.current.style.transform = `scaleX(${clamp(t / it.dur)})`;
      if (t >= it.dur) finish();
    };
    raf = requestAnimationFrame(tick);
    const key = (e) => e.key === 'Escape' && finish();
    window.addEventListener('keydown', key);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', key);
    };
  }, []);

  if (gone) return null;
  return (
    <div className={`intro ${out ? 'out' : ''}`}>
      <div className="intro-cover" ref={cover} />
      <button type="button" className="intro-skip" onClick={finish}>
        Skip intro
      </button>
      <div className="intro-bar">
        <i ref={bar} />
      </div>
    </div>
  );
}
