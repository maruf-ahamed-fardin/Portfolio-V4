'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { store } from '../store.js';
import { buildTimeline } from '../timeline.js';
import { initScroll, getScroll } from '../lib/scroll.js';
import Overlay from '../ui/Overlay.jsx';
import Cursor from '../ui/Cursor.jsx';
import Intro from '../ui/Intro.jsx';

// WebGL only exists in the browser: the 3D scene is never rendered on the server.
const loadScene = () => import('./Scene.jsx');
const Scene = dynamic(loadScene, { ssr: false });

const UNIT_VH = 58; // scroll length per timeline unit

// Scroll timing (segments, order, total length) is the same on phone and desktop;
// only camera positions differ. So the server can render the overlay and the
// page height from this, and the browser swaps in the device-specific timeline.
const TL = buildTimeline(false);

export default function App() {
  const rootRef = useRef(null);
  const [fonts, setFonts] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // start downloading the 3D bundle now, in parallel with the fonts (it mounts once fonts are in)
    loadScene();
    store.mobile = window.innerWidth < 760;
    store.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    store.tl = buildTimeline(store.mobile);

    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    document.documentElement.classList.add('locked');
    const l = initScroll();
    l.stop();
    store.onIntroDone = () => {
      document.documentElement.classList.remove('locked');
      getScroll()?.start();
      setReady(true);
    };
    const move = (e) => {
      if (e.pointerType === 'mouse') store.hasPointer = true;
      store.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      store.mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', move);
    const timeout = new Promise((r) => setTimeout(r, 2500));
    Promise.race([
      Promise.all([
        document.fonts.load('900 220px "Inter Tight"'),
        document.fonts.load('300 40px "Inter Tight"'),
        document.fonts.load('400 40px "Instrument Serif"'),
        document.fonts.load('italic 400 40px "Instrument Serif"'),
        document.fonts.load('500 20px "JetBrains Mono"'),
      ]),
      timeout,
    ]).then(() => setFonts(true));
    // rebuild on orientation / big resize
    let w = window.innerWidth;
    const onResize = () => {
      if ((w < 760) !== (window.innerWidth < 760)) window.location.reload();
      w = window.innerWidth;
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div id="root" ref={rootRef}>
      <div className="stage">{fonts && <Scene eventSource={rootRef} />}</div>
      <Overlay ready={ready} tl={TL} />
      <Intro />
      <Cursor />
      <div className="spacer" style={{ height: `${TL.total * UNIT_VH}vh` }} />
    </div>
  );
}
