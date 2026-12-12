'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

// three.js only runs in the browser, and stays out of the first bundle
const Bot3D = dynamic(() => import('./Bot3D.jsx'), { ssr: false });

const NAME = "Khalid's Voice";
const HELLO = "Hi, I'm Khalid's Voice.";
const SOON = 'Voice chat is coming soon.';

// The mascot in the bottom-right corner. For now it only greets, watches the pointer
// and answers a click with a "coming soon" line; the conversation hooks in at onTalk().
// Emotes, game-style: each one is a short act the whole body performs
// (the motion itself is in ACTS in ui/Bot3D.jsx; ms here must match DURATION there)
// with a matching eye expression.
const EMOTES = {
  wave: { ms: 1500, mood: 'happy' },
  dab: { ms: 1900, mood: 'cool' },
  moonwalk: { ms: 3200, mood: 'cool', quiet: true }, // slides across where the bubble sits
  backflip: { ms: 1300, mood: 'wow' },
  floss: { ms: 2600, mood: 'happy' },
  robot: { ms: 3000, mood: 'talk' },
  headspin: { ms: 2800, mood: 'wow' },
  flex: { ms: 2200, mood: 'cool' },
  dj: { ms: 2600, mood: 'talk' },
  spin: { ms: 1200, mood: 'wow' },
};
const CLICK_CYCLE = ['dab', 'moonwalk', 'backflip', 'floss', 'robot', 'headspin', 'flex', 'dj'];
const IDLE_CYCLE = ['wave', 'floss', 'dab', 'robot', 'dj'];

export default function VoiceBot() {
  const root = useRef(null);
  const timers = useRef([]);
  const actTimer = useRef(0);
  const lineTimer = useRef(0);
  const lastMove = useRef(0);
  const asleep = useRef(false);
  const busy = useRef(false);
  const clicks = useRef(0);
  const look = useRef({ x: 0, y: 0 }); // pointer direction, -1..1
  const [shown, setShown] = useState(false); // slid in
  const [line, setLine] = useState(''); // speech bubble text, '' = hidden
  const [act, setAct] = useState(''); // emote being performed
  const [actId, setActId] = useState(0); // bumps on every start, so an emote can repeat
  const [mood, setMood] = useState(''); // eye expression, '' = normal eyes

  const later = (fn, ms) => {
    const id = setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  };

  // perform an emote, then go back to idling
  const emote = (name) => {
    const e = EMOTES[name];
    clearTimeout(actTimer.current);
    busy.current = true;
    setAct(name);
    setActId((n) => n + 1);
    setMood(e.mood);
    actTimer.current = later(() => {
      busy.current = false;
      setAct('');
      setMood('');
    }, e.ms);
  };

  const sleep = () => {
    asleep.current = true;
    setAct('');
    setMood('sleep');
  };

  const say = (text, ms) => {
    setLine(text);
    clearTimeout(lineTimer.current);
    lineTimer.current = later(() => setLine(''), ms);
  };

  useEffect(() => {
    later(() => setShown(true), 700);
    later(() => {
      say(HELLO, 4900);
      emote('wave');
    }, 1900);

    // eyes, head and body follow the pointer; moving it also wakes the robot up
    const el = root.current;
    lastMove.current = Date.now();
    const onMove = (e) => {
      lastMove.current = Date.now();
      if (asleep.current) {
        asleep.current = false;
        emote('spin');
      }
      const b = el.getBoundingClientRect();
      const dx = e.clientX - (b.left + b.width / 2);
      const dy = e.clientY - (b.top + b.height * 0.36);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 260);
      look.current.x = (dx / d) * k;
      look.current.y = (dy / d) * k;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    // left alone it falls asleep; otherwise it performs an emote now and then
    let n = 0;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const idle = setInterval(() => {
      if (calm) return;
      if (asleep.current || busy.current) return;
      if (Date.now() - lastMove.current > 30000) return sleep();
      emote(IDLE_CYCLE[n++ % IDLE_CYCLE.length]);
    }, 11000);

    const pending = timers.current;
    return () => {
      window.removeEventListener('pointermove', onMove);
      clearInterval(idle);
      pending.forEach(clearTimeout);
    };
  }, []);

  // The voice conversation will start here. For now each click plays the next emote.
  const onTalk = () => {
    asleep.current = false;
    lastMove.current = Date.now();
    const name = CLICK_CYCLE[clicks.current++ % CLICK_CYCLE.length];
    emote(name);
    if (EMOTES[name].quiet) say('', 0);
    else say(SOON, 3600);
  };

  const onHover = () => {
    if (!busy.current && !asleep.current) emote('wave');
  };

  const cls = ['bot', shown && 'is-in'].filter(Boolean).join(' ');

  return (
    <div className={cls} ref={root}>
      <div className="bot-stage" aria-hidden="true">
        <Bot3D act={act} actId={actId} mood={mood} look={look} />
      </div>
      <button className="bot-btn" onClick={onTalk} onPointerEnter={onHover} onFocus={onHover} aria-label={`${NAME}, voice assistant`} />

      <div className={`bot-bubble${line ? ' on' : ''}`} role="status" aria-live="polite">
        <p className="mono">
          <i />
          {NAME}
        </p>
        <p>{line || ' '}</p>
      </div>
    </div>
  );
}
