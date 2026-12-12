'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { store } from '../store.js';
import { PROFILE } from '../content.js';

/*
 * Minimal, professional preloader.
 * The counter follows real readiness (fonts, then the WebGL scene's first frame),
 * holds for a short minimum so it never flashes, and gives up after a failsafe.
 * Exit: content fades up and out, then the panel lifts away like a curtain.
 */
const MIN_TIME = 1400; // ms: never flash the loader
const GIVE_UP_AFTER = 8000; // ms: open the site even if something stalls

export default function Intro() {
  const [out, setOut] = useState(false);
  const [gone, setGone] = useState(false);
  const countRef = useRef(null);
  const barRef = useRef(null);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    if (countRef.current) countRef.current.textContent = '100';
    if (barRef.current) barRef.current.style.transform = 'scaleX(1)';
    setTimeout(() => {
      store.introDone = true;
      store.onIntroDone?.();
      setOut(true);
      setTimeout(() => setGone(true), 1300);
    }, 260);
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const id = setInterval(() => {
        if (store.sceneReady) {
          clearInterval(id);
          finish();
        }
      }, 100);
      const cap = setTimeout(finish, GIVE_UP_AFTER);
      return () => {
        clearInterval(id);
        clearTimeout(cap);
      };
    }

    let raf = 0;
    let shown = 0;
    const born = performance.now();

    const tick = (now) => {
      if (finished.current) return;
      raf = requestAnimationFrame(tick);
      const age = now - born;

      // Real milestones set the ceiling; time fills the gaps between them.
      let target = Math.min(0.6, age / 2500);
      if (document.fonts?.status === 'loaded') target = Math.max(target, 0.6);
      if (store.sceneReady) target = 1;
      if (age < MIN_TIME) target = Math.min(target, age / MIN_TIME);

      shown += (target - shown) * 0.08;
      if (target === 1 && 1 - shown < 0.004) shown = 1;

      if (countRef.current) countRef.current.textContent = String(Math.round(shown * 100)).padStart(3, '0');
      if (barRef.current) barRef.current.style.transform = `scaleX(${shown.toFixed(4)})`;

      if (shown >= 1 || age > GIVE_UP_AFTER) finish();
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [finish]);

  if (gone) return null;

  return (
    <div className={`loader ${out ? 'out' : ''}`} role="status" aria-live="polite" aria-label="Loading">
      <div className="loader-top">
        <span>Portfolio</span>
        <span>{PROFILE.location}</span>
      </div>

      <div className="loader-center">
        <h1 className="loader-name">
          <span>{PROFILE.name}</span>
        </h1>
        <p className="loader-role">
          <span>
            {PROFILE.roleAlt} &nbsp;·&nbsp; {PROFILE.focus}
          </span>
        </p>
      </div>

      <div className="loader-bottom">
        <span className="loader-label">Loading experience</span>
        <span className="loader-count">
          <b ref={countRef}>000</b>
          <small>%</small>
        </span>
      </div>

      <div className="loader-bar" aria-hidden="true">
        <i ref={barRef} />
      </div>
    </div>
  );
}
