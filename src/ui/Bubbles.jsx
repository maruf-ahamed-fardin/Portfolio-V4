'use client';

import React, { useEffect, useRef } from 'react';

// Skill bubbles with a small circle-physics loop: they fall in when `active`
// turns on, pile up, and can be pushed or dragged with the pointer.
export default function Bubbles({ items, active }) {
  const box = useRef(null);
  const els = useRef([]);

  useEffect(() => {
    const el = box.current;
    if (!active || !el) return;
    let W = el.clientWidth;
    let H = el.clientHeight;
    const scale = Math.max(0.5, Math.min(1.15, Math.sqrt((W * H) / (1300 * 700)) * 1.25));
    const bodies = items.map((it, i) => {
      const r = (it.kind === 'ghost' ? 34 : Math.min(60, 32 + it.w.length * 2.4)) * scale;
      const node = els.current[i];
      node.style.width = node.style.height = `${2 * r}px`;
      node.style.fontSize = `${Math.max(8.5, r * 0.3)}px`;
      return {
        x: r + Math.random() * Math.max(1, W - 2 * r),
        y: -r - Math.random() * H * 0.8 - i * 14,
        vx: (Math.random() - 0.5) * 160,
        vy: 0,
        r,
        node,
      };
    });
    const ptr = { x: -9999, y: -9999, vx: 0, vy: 0, grab: null };

    const local = (e) => {
      const b = el.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top];
    };
    const onMove = (e) => {
      const [x, y] = local(e);
      ptr.vx = (x - ptr.x) * 60;
      ptr.vy = (y - ptr.y) * 60;
      ptr.x = x;
      ptr.y = y;
    };
    const onDown = (e) => {
      const [x, y] = local(e);
      ptr.x = x;
      ptr.y = y;
      ptr.grab = bodies.find((b) => Math.hypot(b.x - x, b.y - y) < b.r) || null;
    };
    const onUp = () => {
      ptr.grab = null;
    };
    const onLeave = () => {
      ptr.grab = null;
      ptr.x = ptr.y = -9999;
    };
    const onResize = () => {
      W = el.clientWidth;
      H = el.clientHeight;
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', onResize);

    let raf;
    let prev = performance.now();
    const step = (now) => {
      raf = requestAnimationFrame(step);
      const SUB = 3;
      const dt = Math.min(0.032, (now - prev) / 1000) / SUB;
      prev = now;
      for (let k = 0; k < SUB; k++) {
        for (const b of bodies) {
          if (b === ptr.grab) {
            b.vx = (ptr.x - b.x) * 20;
            b.vy = (ptr.y - b.y) * 20;
          } else {
            b.vy += 2400 * dt;
            const dx = b.x - ptr.x;
            const dy = b.y - ptr.y;
            const d = Math.hypot(dx, dy);
            const R = b.r + 22;
            if (!ptr.grab && d < R && d > 0.01) {
              const n = R - d;
              b.x += (dx / d) * n;
              b.y += (dy / d) * n;
              b.vx += (dx / d) * n * 24 + ptr.vx * 0.25;
              b.vy += (dy / d) * n * 24 + ptr.vy * 0.25;
            }
          }
          b.vx *= 0.994;
          b.vy *= 0.994;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
        }
        for (let i = 0; i < bodies.length; i++) {
          const a = bodies[i];
          for (let j = i + 1; j < bodies.length; j++) {
            const b = bodies[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const min = a.r + b.r;
            const d2 = dx * dx + dy * dy;
            if (d2 >= min * min || d2 === 0) continue;
            const d = Math.sqrt(d2);
            const nx = dx / d;
            const ny = dy / d;
            const o = (min - d) / 2;
            a.x -= nx * o;
            a.y -= ny * o;
            b.x += nx * o;
            b.y += ny * o;
            const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rv < 0) {
              const imp = (-1.2 * rv) / 2;
              a.vx -= imp * nx;
              a.vy -= imp * ny;
              b.vx += imp * nx;
              b.vy += imp * ny;
            }
          }
        }
        for (const b of bodies) {
          if (b.x < b.r) {
            b.x = b.r;
            b.vx = Math.abs(b.vx) * 0.4;
          } else if (b.x > W - b.r) {
            b.x = W - b.r;
            b.vx = -Math.abs(b.vx) * 0.4;
          }
          if (b.y > H - b.r) {
            b.y = H - b.r;
            b.vy = -Math.abs(b.vy) * 0.25;
            b.vx *= 0.97;
          }
        }
      }
      ptr.vx *= 0.8;
      ptr.vy *= 0.8;
      for (const b of bodies) {
        b.node.style.transform = `translate3d(${(b.x - b.r).toFixed(1)}px, ${(b.y - b.r).toFixed(1)}px, 0)`;
      }
    };
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', onResize);
      for (const b of bodies) b.node.style.transform = 'translate3d(0, -200vh, 0)';
    };
  }, [active, items]);

  return (
    <div className="bubbles" ref={box}>
      {items.map((it, i) => (
        <span key={it.w} className={`bubble b-${it.kind}`} ref={(n) => (els.current[i] = n)}>
          {it.w}
        </span>
      ))}
    </div>
  );
}
