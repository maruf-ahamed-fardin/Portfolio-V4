'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { store, clamp } from '../store.js';

/*
 * Photorealistic opening preloader featuring Khalid in his real office:
 * - If `public/intro-office.mp4` exists, plays the full-motion `<video>` directly.
 * - Otherwise runs a 60fps photorealistic 4-shot cinema sequence (wooden door opening ->
 *   entering the sunlit office -> Khalid turning his silver MacBook around -> diving straight
 *   into the pitch-dark MacBook screen into the 3D Hero world).
 */
const GIVE_UP_AFTER = 8000; // ms failsafe: open the site even if media stalls
const CINEMA_DURATION = 9.6; // seconds for the 4-shot cinema sequence

const SHOTS = [
  {
    src: '/intro/frame-1-door.jpg',
    alt: 'Office doorway opening into Khalid Saifullah workspace',
    start: 0.0,
    end: 2.85,
    fadeIn: 0.0,
    fadeOut: 0.75,
    scaleFrom: 1.0,
    scaleTo: 1.42,
    origin: '50% 52%',
    sway: 1.0,
    panY: [0, -0.9],
    dive: false,
  },
  {
    src: '/intro/frame-2-office.jpg',
    alt: 'Khalid Saifullah working on his silver MacBook at his desk',
    start: 2.1,
    end: 5.15,
    fadeIn: 0.75,
    fadeOut: 0.75,
    scaleFrom: 1.0,
    scaleTo: 1.24,
    origin: '50% 56%',
    sway: 0.72,
    panY: [0.5, -0.5],
    dive: false,
  },
  {
    src: '/intro/frame-3-turn.jpg',
    alt: 'Khalid Saifullah smiling and turning his MacBook toward the camera',
    start: 4.4,
    end: 7.45,
    fadeIn: 0.75,
    fadeOut: 0.75,
    scaleFrom: 1.0,
    scaleTo: 1.18,
    origin: '50% 64%',
    sway: 0.32,
    panY: [0.35, -0.35],
    dive: false,
  },
  {
    src: '/intro/frame-4-screen.jpg',
    alt: 'Close-up of MacBook displaying Khalid Saifullah portfolio homepage',
    start: 6.7,
    end: CINEMA_DURATION,
    fadeIn: 0.75,
    fadeOut: 0.0,
    scaleFrom: 1.0,
    scaleTo: 2.38,
    origin: '50% 61%',
    sway: 0.06,
    panY: [0, 0],
    dive: true,
  },
];

const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeInQuad = (x) => x * x;

export default function Intro({ hasVideo = false }) {
  const [useVideo, setUseVideo] = useState(hasVideo);
  const [out, setOut] = useState(false);
  const [gone, setGone] = useState(false);

  const coverRef = useRef(null);
  const barRef = useRef(null);
  const videoRef = useRef(null);
  const frameRefs = useRef([]);
  const finished = useRef(false);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    if (coverRef.current) {
      coverRef.current.style.transition = 'opacity .35s ease';
      coverRef.current.style.opacity = '1';
    }
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.removeAttribute('src');
        videoRef.current.load();
      }
      store.introDone = true;
      store.onIntroDone?.();
      setOut(true);
      setTimeout(() => setGone(true), 950);
    }, 360);
  }, []);

  // Reduced-motion & Escape shortcut
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish();
      return;
    }
    const onKey = (e) => {
      if (e.key === 'Escape') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finish]);

  // Mode A: Real `<video>` playback when `public/intro-office.mp4` is present
  useEffect(() => {
    if (!useVideo || finished.current) return;
    const vid = videoRef.current;
    if (!vid) return;

    let raf = 0;
    const born = performance.now();
    let started = false;

    const tryPlay = () => {
      const p = vid.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // Autoplay blocked or unsupported codec: fall back seamlessly to cinema sequence
          if (!finished.current) setUseVideo(false);
        });
      }
    };

    tryPlay();

    const tick = (now) => {
      if (finished.current) return;
      raf = requestAnimationFrame(tick);

      const dur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 10;
      const t = vid.currentTime || 0;
      if (t > 0.02 || vid.readyState >= 2) started = true;

      if (!started) {
        if (now - born > GIVE_UP_AFTER) finish();
        return;
      }

      store.intro.started = true;
      store.intro.dur = dur;
      store.intro.t = t;

      const fadeInCover = 1 - t / 0.55;
      const fadeOutCover = clamp((t - (dur - 0.6)) / 0.5);
      if (coverRef.current) {
        coverRef.current.style.opacity = clamp(Math.max(fadeInCover, fadeOutCover)).toFixed(3);
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${clamp(t / dur)})`;
      }
      if (vid.ended || (dur > 1 && t >= dur - 0.06)) finish();
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [useVideo, finish]);

  // Mode B: Photorealistic 4-shot 60fps cinema dolly sequence (Free Plan default + fallback)
  useEffect(() => {
    if (useVideo || finished.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let alive = true;
    let raf = 0;
    let t0 = 0;
    let started = false;
    const born = performance.now();

    // Preload and decode frames so transitions never stutter or flash
    const preload = (src) =>
      new Promise((resolve) => {
        const img = new Image();
        img.src = src;
        if (img.decode) {
          img.decode().then(resolve).catch(resolve);
        } else {
          img.onload = resolve;
          img.onerror = resolve;
        }
      });

    // Wait for first two frames (with a short cap) while remaining frames warm in background
    Promise.race([
      Promise.all([preload(SHOTS[0].src), preload(SHOTS[1].src)]),
      new Promise((r) => setTimeout(r, 2500)),
    ]).then(() => {
      if (!alive || finished.current) return;
      started = true;
      t0 = performance.now();
      store.intro.started = true;
      store.intro.dur = CINEMA_DURATION;
    });
    preload(SHOTS[2].src);
    preload(SHOTS[3].src);

    const tick = (now) => {
      if (!alive || finished.current) return;
      raf = requestAnimationFrame(tick);

      if (!started) {
        if (now - born > GIVE_UP_AFTER) finish();
        return;
      }

      const t = Math.min(CINEMA_DURATION, (now - t0) / 1000);
      store.intro.t = t;

      // Update each photorealistic shot layer on GPU compositor (transform + opacity only)
      for (let i = 0; i < SHOTS.length; i++) {
        const el = frameRefs.current[i];
        if (!el) continue;
        const sh = SHOTS[i];
        const span = sh.end - sh.start;
        const p = clamp((t - sh.start) / span);

        let alpha = 0;
        if (t >= sh.start && t <= sh.end) {
          const inA = sh.fadeIn > 0 ? easeInOutCubic(clamp((t - sh.start) / sh.fadeIn)) : 1;
          const outA = sh.fadeOut > 0 ? easeInOutCubic(clamp((sh.end - t) / sh.fadeOut)) : 1;
          alpha = Math.min(inA, outA);
        } else if (i === SHOTS.length - 1 && t > sh.end) {
          alpha = 1;
        }

        el.style.opacity = alpha.toFixed(3);
        if (alpha <= 0.002) continue;

        let sc;
        if (sh.dive) {
          // Hold steadily on Khalid + crisp MacBook screen, then smoothly accelerate into the display
          const holdPhase = clamp(p / 0.42);
          const divePhase = easeInQuad(clamp((p - 0.36) / 0.64));
          sc = sh.scaleFrom + holdPhase * 0.07 + divePhase * (sh.scaleTo - sh.scaleFrom - 0.07);
        } else {
          sc = sh.scaleFrom + (sh.scaleTo - sh.scaleFrom) * p;
        }

        // Subtle organic handheld walking sway (settles cleanly as we approach the screen)
        const swayAmp = sh.sway * (1 - clamp((t - 6.8) / 1.5));
        const dx = Math.sin(t * 1.9 + i * 1.3) * 0.38 * swayAmp;
        const dy = Math.sin(t * 2.8 + i * 0.7) * 0.28 * swayAmp + (sh.panY[0] + (sh.panY[1] - sh.panY[0]) * p);

        el.style.transformOrigin = sh.origin;
        el.style.transform = `translate3d(${dx.toFixed(2)}%, ${dy.toFixed(2)}%, 0) scale(${sc.toFixed(4)})`;
      }

      // Fade up from obsidian black at start, dive cleanly into obsidian black at the end
      const fadeInCover = 1 - t / 0.65;
      const fadeOutCover = easeInQuad(clamp((t - (CINEMA_DURATION - 0.65)) / 0.55));
      if (coverRef.current) {
        coverRef.current.style.opacity = clamp(Math.max(fadeInCover, fadeOutCover)).toFixed(3);
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${clamp(t / CINEMA_DURATION)})`;
      }

      if (t >= CINEMA_DURATION) finish();
    };

    raf = requestAnimationFrame(tick);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
    };
  }, [useVideo, finish]);

  if (gone) return null;

  return (
    <div className={`intro ${out ? 'out' : ''}`} aria-label="Opening scene">
      <div className="intro-stage">
        {useVideo ? (
          <video
            ref={videoRef}
            className="intro-video"
            src="/intro-office.mp4"
            poster="/intro/frame-1-door.jpg"
            autoPlay
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            disableRemotePlayback
            onEnded={finish}
            onError={() => setUseVideo(false)}
          />
        ) : (
          SHOTS.map((shot, i) => (
            <img
              key={shot.src}
              ref={(el) => {
                frameRefs.current[i] = el;
              }}
              src={shot.src}
              alt={shot.alt}
              className="intro-frame"
              decoding="async"
              fetchPriority={i < 2 ? 'high' : 'auto'}
              draggable={false}
            />
          ))
        )}
        <div className="intro-vignette" aria-hidden="true" />
        <div className="intro-grain" aria-hidden="true" />
      </div>

      <div className="intro-cover" ref={coverRef} />

      <button type="button" className="intro-skip" onClick={finish}>
        Skip intro
      </button>

      <div className="intro-bar" aria-hidden="true">
        <i ref={barRef} />
      </div>
    </div>
  );
}
