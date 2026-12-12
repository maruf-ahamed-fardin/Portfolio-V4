'use client';

import React, { useEffect, useState } from 'react';
import { PROFILE, GROUPS, SKILLS, SKILL_KINDS, JOURNEY, NEXT_STEP, STATS, CERTS, CONTACT } from '../content.js';
import { scrollToS } from '../lib/scroll.js';
import Bubbles from '../ui/Bubbles.jsx';

const pad = (n) => String(n).padStart(2, '0');

const BUBBLES = SKILLS.map((s) => ({ w: s.w, kind: SKILL_KINDS[s.g] || 'ghost' }));

export function Skills({ active }) {
  return (
    <section className="layer skills dome" data-from="17.5" data-to="21.65" style={{ '--d': 'var(--dome1)' }}>
      <p className="mono skills-label">● Skills</p>
      <ul className="mono skills-legend">
        {Object.keys(GROUPS).map((g) => (
          <li key={g} className={`k-${SKILL_KINDS[g]}`}>
            {g}
          </li>
        ))}
        <li className="hint">Push them around, or pick one up</li>
      </ul>
      <h2>
        The stack, <em>in your hands</em>
      </h2>
      <Bubbles items={BUBBLES} active={active} />
    </section>
  );
}

// ---- Journey dial ----
export const STEPS = [...JOURNEY, NEXT_STEP];
const C = 200; // dial centre in its 400x400 viewBox
const R = 150;
const SWEEP = 300;
export const stepAngle = (i) => -SWEEP / 2 + (SWEEP * i) / (STEPS.length - 1);
const polar = (deg, r) => {
  const a = (deg * Math.PI) / 180;
  return [C + r * Math.sin(a), C - r * Math.cos(a)];
};
const [ax, ay] = polar(-SWEEP / 2, R);
const [bx, by] = polar(SWEEP / 2, R);
const ARC = `M${ax} ${ay} A${R} ${R} 0 1 1 ${bx} ${by}`;

export function Journey({ active }) {
  return (
    <section className="layer journey dome" data-from="20.6" data-to="27.55" style={{ '--d': 'var(--dome2)' }}>
      <div className="journey-grid">
        <div className="dial">
          <svg viewBox="0 0 400 400" aria-hidden="true">
            <path d={ARC} className="dial-base" />
            <path d={ARC} className="dial-fill" pathLength="1" />
            {STEPS.map((st, i) => {
              const a = stepAngle(i);
              const [x1, y1] = polar(a, R + 12);
              const [x2, y2] = polar(a, R + 24);
              const [lx, ly] = polar(a, R + 42);
              const [dx, dy] = polar(a, R);
              const first = i === 0 || STEPS[i - 1].year !== st.year;
              return (
                <g key={i}>
                  <line x1={x1} y1={y1} x2={x2} y2={y2} className="dial-tick" />
                  {first && (
                    <text x={lx} y={ly} className="dial-year">
                      {st.year}
                    </text>
                  )}
                  <circle cx={dx} cy={dy} r="4" className="dial-dot" />
                </g>
              );
            })}
            <g className="dial-hand">
              <line x1={C} y1={C - R} x2={C} y2={C - R + 46} />
              <circle cx={C} cy={C - R} r="7" />
            </g>
          </svg>
          <div className="dial-center">
            <b key={STEPS[active].year}>{STEPS[active].year}</b>
            <span className="mono">
              {pad(active + 1)} / {pad(STEPS.length)}
            </span>
          </div>
        </div>
        <div className="journey-copy">
          <p className="mono">● Journey</p>
          <h2>
            Roles and <em>experience</em>
          </h2>
          <div className="journey-items">
            {STEPS.map((st, i) => {
              const [when, ...rest] = st.note.split(' · ');
              return (
                <div className={i === active ? 'on' : ''} key={i}>
                  <p className="mono">{when}</p>
                  <h3>{st.role}</h3>
                  <b>{st.place}</b>
                  <p>{rest.join(' · ')}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Recognition({ active }) {
  const s = STATS[active];
  return (
    <section className="layer recog dome" data-from="26.5" data-to="31.7" style={{ '--d': 'var(--dome3)' }}>
      <div className="recog-move">
        <h2>
          The numbers, <em>and the people</em>
        </h2>
        <div className="recog-left">
          <p className="mono recog-label">● Recognition</p>
          <p className="mono recog-count">
            {pad(active + 1)} / {pad(STATS.length)} · Achievements
          </p>
          <div className="recog-num" key={active}>
            {s.value.toLocaleString('en-US')}
            <sup>{s.suffix}</sup>
          </div>
          <p className="recog-cap" key={`c${active}`}>
            {s.label}
          </p>
          <div className="recog-bar">
            <i style={{ width: `${((active + 1) / STATS.length) * 100}%` }} />
          </div>
        </div>
        <div className="recog-list">
          <p className="mono">Companies and clients</p>
          <ol>
            {CERTS.map(([company, role], i) => (
              <li key={company} style={{ '--i': i }}>
                <span className="mono">{pad(i + 1)}</span>
                <b>{company}</b>
                <small className="mono">{role}</small>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function useDhakaTime() {
  const [t, setT] = useState('');
  useEffect(() => {
    const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 20000);
    return () => clearInterval(id);
  }, []);
  return t;
}

export function Contact() {
  const time = useDhakaTime();
  const L = PROFILE.links;
  return (
    <section className="layer contact" data-from="30.5" data-to="32.1">
      <p className="mono contact-label">● Contact</p>
      <h2>
        <span>{CONTACT.title[0]}</span>
        <span>
          {CONTACT.title[1]} <em>{CONTACT.em}</em>
        </span>
      </h2>
      <a className="pill pill-light" href={`mailto:${PROFILE.email}`}>
        <i>→</i>
        <span>{PROFILE.email}</span>
      </a>
      <div className="mono contact-links">
        <a href={L.github} target="_blank" rel="noreferrer">GitHub ↗</a>
        <a href={L.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
        <a href={L.youtube} target="_blank" rel="noreferrer">YouTube ↗</a>
        <a href={L.resume} target="_blank" rel="noreferrer">Resume ↗</a>
      </div>
      <span className="sig">{PROFILE.name.split(' ')[0]}</span>
      <p className="mono contact-time">Local time {time} · Dhaka</p>
      <p className="mono contact-foot">● {PROFILE.name} · {PROFILE.location}</p>
      <button className="mono contact-top" onClick={() => scrollToS(0)}>
        Back to top ↑
      </button>
    </section>
  );
}
