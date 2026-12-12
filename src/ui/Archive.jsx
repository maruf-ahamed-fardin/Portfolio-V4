'use client';

import React, { useEffect, useRef } from 'react';
import { PROFILE, PROJECTS, CORE } from '../content.js';
import Screen from './Screens.jsx';

// What is behind the bento door at the end of the work carousel (sections/Work.jsx):
// every project in one grid. It grows out of the point the door was clicked at.

export const ARCHIVE_COUNT = PROJECTS.length + CORE.length;
const pad = (n) => String(n).padStart(2, '0');

// bento sizes for the project tiles, in carousel order
const SIZE = ['big', 'wide', '', '', 'wide'];

// The door's two leaves share this face: a small bento of blank tiles.
const FACE = ['a blue', 'b', 'c cream', 'd line', 'e purple', 'f'];
export function DoorFace() {
  return (
    <span className="door-face">
      {FACE.map((k) => (
        <i key={k} className={`df-${k}`} />
      ))}
    </span>
  );
}

export default function Archive({ open, x, y, onClose }) {
  const close = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    close.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <div
      className={`vault${open ? ' on' : ''}`}
      style={{ '--vx': `${x}px`, '--vy': `${y}px` }}
      role="dialog"
      aria-modal="true"
      aria-label="All projects"
      inert={!open}
      data-lenis-prevent
    >
      <div className="vault-in">
        <header className="vault-head">
          <div>
            <p className="mono">● The archive · {pad(ARCHIVE_COUNT)} builds</p>
            <h2>
              Every build, <em>one room.</em>
            </h2>
          </div>
          <button className="vault-close mono" onClick={onClose} ref={close}>
            Close <i>✕</i>
          </button>
        </header>

        <div className="vault-grid">
          {PROJECTS.map((p, i) => (
            <article className={`vt vt-shot ${SIZE[i] || ''}`} key={p.title + p.em} style={{ '--i': i }}>
              <div className="vt-media">
                <Screen index={i} />
              </div>
              <div className="vt-text">
                <p className="mono">
                  {pad(i + 1)} · {p.tag}
                </p>
                <h3>
                  {p.title} <em>{p.em}</em>
                </h3>
                <p className="vt-desc">{p.desc}</p>
                <p className="vt-stack mono">{p.stack.join(' · ')}</p>
              </div>
            </article>
          ))}
          {CORE.map((c, i) => (
            <article className={`vt vt-core vt-${c.mock}`} key={c.mock} style={{ '--i': PROJECTS.length + i }}>
              <span className="vt-glyph" aria-hidden="true">
                {Array.from({ length: 9 }, (_, j) => (
                  <i key={j} style={{ '--j': j }} />
                ))}
              </span>
              <div className="vt-text">
                <p className="mono">
                  {pad(PROJECTS.length + i + 1)} · {c.tag}
                </p>
                <h3>{c.title.join(' ')}</h3>
                <p className="vt-desc">{c.line}</p>
                <p className="vt-stack mono">{c.stack.join(' · ')}</p>
              </div>
            </article>
          ))}
          <a className="vt vt-more" href={PROFILE.links.github} target="_blank" rel="noreferrer" style={{ '--i': ARCHIVE_COUNT }}>
            <p className="mono">More code</p>
            <h3>
              The rest lives on <em>GitHub</em> <span>↗</span>
            </h3>
          </a>
        </div>
      </div>
    </div>
  );
}
