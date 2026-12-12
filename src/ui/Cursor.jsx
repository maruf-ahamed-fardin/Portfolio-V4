import React, { useEffect, useRef } from 'react';
import { store } from '../store.js';

export default function Cursor() {
  const dot = useRef(null);
  const ring = useRef(null);
  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!fine) return;
    document.documentElement.classList.add('has-cursor');
    let x = -100, y = -100, rx = -100, ry = -100, hover = false, lx = null, lh = null;
    const move = (e) => {
      x = e.clientX;
      y = e.clientY;
      hover = !!e.target.closest?.('button, a');
    };
    window.addEventListener('pointermove', move);
    let raf;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const h = hover || store.hover3d;
      // at rest: no DOM writes at all
      if (Math.abs(x - rx) < 0.05 && Math.abs(y - ry) < 0.05 && x === lx && h === lh) return;
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      if (Math.abs(x - rx) < 0.05) rx = x;
      if (Math.abs(y - ry) < 0.05) ry = y;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (ring.current) {
        ring.current.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;
        if (h !== lh) ring.current.classList.toggle('is-hover', h);
      }
      lx = x;
      lh = h;
    };
    tick();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
    };
  }, []);
  return (
    <>
      <div className="cursor-dot" ref={dot} />
      <div className="cursor-ring" ref={ring} />
    </>
  );
}
