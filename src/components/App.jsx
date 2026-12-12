'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { initScroll, getS, lockScroll } from '../lib/scroll.js';
import { PROJECTS, CORE, STATS } from '../content.js';
import { Hero, Why, About, Book } from '../sections/Intro.jsx';
import { Work, Core } from '../sections/Work.jsx';
import VoiceBot from '../ui/VoiceBot.jsx';
import Archive from '../ui/Archive.jsx';
import { Skills, Journey, Recognition, Contact, STEPS, stepAngle } from '../sections/Finale.jsx';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const out = (t) => 1 - Math.pow(1 - t, 3);
// eases inside each whole step, so stepped things settle on an item instead of drifting
const snap = (x) => Math.floor(x) + ease(x - Math.floor(x));

// One pinned stage. Scroll position becomes `s` (0..END, about one unit per screen),
// and every frame `apply(s)` turns it into CSS variables that styles.css animates from.
// Each section is visible only inside its data-from / data-to range.
export default function App() {
  const root = useRef(null);
  const [work, setWork] = useState(0);
  const [vault, setVault] = useState({ open: false, x: 0, y: 0 }); // the archive behind the door
  const openVault = useCallback((x, y) => setVault({ open: true, x, y }), []);
  const closeVault = useCallback(() => setVault((v) => ({ ...v, open: false })), []);
  useEffect(() => {
    lockScroll(vault.open);
  }, [vault.open]);
  const [core, setCore] = useState(0);
  const [skills, setSkills] = useState(false);
  const [jour, setJour] = useState(0);
  const [rec, setRec] = useState(0);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    initScroll();

    const el = root.current;
    const layers = [...el.querySelectorAll('[data-from]')].map((n) => ({ n, a: +n.dataset.from, b: +n.dataset.to, on: null }));
    const counts = [...el.querySelectorAll('[data-count]')].map((n) => ({ n, v: +n.dataset.count, last: '' }));
    const cards = [...el.querySelectorAll('.wcard')];

    const vars = {};
    const set = (k, v) => {
      const t = v.toFixed(4);
      if (vars[k] !== t) {
        vars[k] = t;
        el.style.setProperty(k, t);
      }
    };
    const seen = {};
    const once = (k, v, fn) => {
      if (seen[k] !== v) {
        seen[k] = v;
        fn(v);
      }
    };

    const apply = (s) => {
      const r = (a, b) => clamp((s - a) / (b - a));
      for (const L of layers) {
        const on = s >= L.a && s <= L.b;
        if (L.on !== on) {
          L.on = on;
          L.n.style.visibility = on ? 'visible' : 'hidden';
        }
      }

      // hero -> blue panel -> arch card with stats
      set('--heroOut', r(0.1, 1.25));
      set('--whyIn', ease(r(0.15, 1.2)));
      set('--whyBg', s >= 1.2 ? 1 : 0);
      set('--shrink', ease(r(1.7, 2.5)));
      set('--stats', r(2.3, 2.9) * (1 - r(3.4, 3.75)));
      const c = out(r(2.3, 3.3));
      for (const k of counts) {
        const t = Math.round(k.v * c).toLocaleString('en-US');
        if (t !== k.last) {
          k.last = t;
          k.n.textContent = t;
        }
      }
      set('--hint', r(2.9, 3.2) * (1 - r(3.35, 3.55)));

      // the card is a book: its cover swings open on the left edge, and the page
      // underneath opens into About
      set('--flip', ease(r(3.5, 4.2)));
      set('--coverO', 1 - r(4.25, 4.4));
      set('--closed', s < 5.8 ? 1 - ease(r(4.35, 5.15)) : ease(r(6.4, 7.2)));
      set('--aboutO', r(4.25, 4.4) * (1 - r(7.3, 7.42)));
      set('--fill', r(4.75, 5.7));
      set('--rest', r(5.35, 5.85));

      // About shrinks back onto the page, the cover closes, the first work card comes forward
      set('--bookO', r(7.15, 7.3));
      set('--bookClose', ease(r(7.3, 7.8)));
      set('--bookOut', ease(r(7.85, 8.15)));
      set('--workIn', out(r(7.8, 8.6)));
      set('--workChrome', r(8.4, 8.75));
      set('--workOut', ease(r(12.4, 13.1)));
      const a = snap(r(8.7, 12.3) * PROJECTS.length); // one extra stop: the archive door
      if (s > 7.4 && s < 13.2) {
        cards.forEach((n, i) => {
          const d = i - a;
          const ad = Math.abs(d);
          n.style.transform = `translate3d(${(d * 66).toFixed(2)}%, 0, ${(-Math.min(ad, 3) * 240).toFixed(1)}px) rotateY(${(clamp(d, -1, 1) * -36).toFixed(2)}deg)`;
          n.style.opacity = clamp(2.6 - ad).toFixed(3);
          n.style.zIndex = 100 - Math.round(ad * 10);
          n.style.filter = `brightness(${(1 - Math.min(ad, 1) * 0.5).toFixed(3)})`;
        });
      }
      once('work', Math.round(a), setWork);

      // core projects: three steps per project
      set('--coreIn', out(r(12.5, 13.2)));
      const nCore = CORE.length * 3;
      once('core', Math.min(nCore - 1, Math.floor(r(13.3, 17.4) * nCore)), setCore);

      // dome wipes into skills, journey and recognition
      set('--dome1', r(17.5, 18.5));
      once('skills', s > 18.05 && s < 21.6, setSkills);
      set('--dome2', r(20.6, 21.6));
      const j = snap(r(21.9, 26.3) * (STEPS.length - 1));
      set('--ja', stepAngle(j));
      set('--jp', j / (STEPS.length - 1));
      once('jour', Math.round(j), setJour);
      set('--dome3', r(26.5, 27.5));
      once('rec', Math.min(STATS.length - 1, Math.floor(r(27.7, 30.3) * STATS.length)), setRec);
      set('--recogList', r(27.5, 29.6));

      set('--recogOut', ease(r(30.5, 31.3)));
      set('--contactIn', ease(r(30.8, 31.7)));
    };

    let last = -1;
    let raf;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const s = getS();
      if (Math.abs(s - last) < 0.0004) return;
      last = s;
      apply(s);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div id="root" className="site" ref={root}>
      <div className="stage">
        <Hero />
        <Why />
        <About />
        <Book />
        <Work active={work} doorOpen={vault.open} onOpenDoor={openVault} />
        <Core step={core} />
        <Skills active={skills} />
        <Journey active={jour} />
        <Recognition active={rec} />
        <Contact />
      </div>
      <VoiceBot />
      <Archive open={vault.open} x={vault.x} y={vault.y} onClose={closeVault} />
      <div className="spacer" />
    </div>
  );
}
