import React from 'react';
import { PROFILE, PROJECTS, CORE } from '../content.js';
import Screen from '../ui/Screens.jsx';
import { DoorFace, ARCHIVE_COUNT } from '../ui/Archive.jsx';

const pad = (n) => String(n).padStart(2, '0');

// The 3D carousel. Card transforms are written every frame by components/App.jsx;
// `active` only switches the caption underneath. The last card is a bento door:
// clicking it swings the leaves open and ui/Archive.jsx grows out of it.
export function Work({ active, doorOpen, onOpenDoor }) {
  const openDoor = (e) => {
    const b = e.currentTarget.getBoundingClientRect();
    onOpenDoor(b.left + b.width / 2, b.top + b.height / 2);
  };
  return (
    <section className="layer work" data-from="7.5" data-to="13.15">
      <div className="work-chrome">
        <p className="mono work-label">● Selected work</p>
        <p className="mono work-now">● Now screening</p>
        <p className="work-count">{pad(active + 1)}</p>
      </div>
      <div className="work-stage">
        <div className="work-floor" />
        <div className="work-track">
          {PROJECTS.map((p, i) => (
            <div className="wcard" key={p.title + p.em}>
              <Screen index={i} />
            </div>
          ))}
          <div className={`wcard wdoor${doorOpen ? ' is-open' : ''}`}>
            <button className="door" onClick={openDoor} aria-label={`Open the archive: all ${ARCHIVE_COUNT} projects`}>
              <span className="door-room">
                <b>{pad(ARCHIVE_COUNT)}</b>
                <small className="mono">builds inside</small>
              </span>
              <span className="door-leaf door-l">
                <DoorFace />
              </span>
              <span className="door-leaf door-r">
                <DoorFace />
              </span>
              <span className="door-plate mono">
                <i>→</i> Open the door
              </span>
            </button>
          </div>
        </div>
      </div>
      <div className="work-chrome work-caption">
        {PROJECTS.map((p, i) => (
          <div className={`work-item${i === active ? ' on' : ''}`} key={p.title + p.em}>
            <div>
              <p className="mono">{p.tag}</p>
              <h3>
                {p.title} {p.em}
              </h3>
            </div>
            <p className="work-desc">{p.desc}</p>
          </div>
        ))}
        <div className={`work-item${active === PROJECTS.length ? ' on' : ''}`}>
          <div>
            <p className="mono">Archive · {pad(ARCHIVE_COUNT)} builds</p>
            <h3>All projects</h3>
          </div>
          <p className="work-desc">Every build is behind this door, laid out in one grid. Click it to step inside.</p>
        </div>
        <a className="mono work-link" href={PROFILE.links.github} target="_blank" rel="noreferrer">
          View on GitHub ↗
        </a>
      </div>
    </section>
  );
}

function Mock({ kind, step }) {
  if (kind === 'voice') {
    return (
      <div className={`mock mock-voice step-${step}`}>
        <div className="mock-head">
          <i />
          <i />
          <i />
          <span>Incoming call</span>
        </div>
        <div className="mv-call">
          <b>+880 1••• ••••••</b>
          <small>01:24</small>
        </div>
        <div className="mv-wave">
          {Array.from({ length: 28 }, (_, i) => (
            <i key={i} style={{ '--i': i }} />
          ))}
        </div>
        <p className="mv-line s1">“আপনার অর্ডারটি আজ পাঠানো হবে।”</p>
        <p className="mv-line s1">“Your order ships today.”</p>
        <div className="mock-foot s2">
          <span>Call handled</span>
          <b>Order confirmed</b>
        </div>
      </div>
    );
  }
  if (kind === 'chat') {
    return (
      <div className={`mock mock-chat step-${step}`}>
        <div className="mock-head">
          <i />
          <i />
          <i />
          <span>XChat inbox</span>
        </div>
        <div className="mc-tabs">
          <b>WhatsApp</b>
          <span>Messenger</span>
          <span>Instagram</span>
        </div>
        <p className="mc-in">Do you deliver outside Dhaka?</p>
        <p className="mc-out s1">Yes. Delivery takes two to three days.</p>
        <p className="mc-in s1">দাম কত?</p>
        <p className="mc-out s2">৳1,250, ক্যাশ অন ডেলিভারি আছে।</p>
        <div className="mock-foot s2">
          <span>Answered by</span>
          <b>AI agent</b>
        </div>
      </div>
    );
  }
  return (
    <div className={`mock mock-commerce step-${step}`}>
      <div className="mock-head">
        <i />
        <i />
        <i />
        <span>Orders this week</span>
      </div>
      <div className="mm-grid">
        {Array.from({ length: 42 }, (_, i) => (
          <i key={i} style={{ '--i': i, '--v': ((i * 37) % 11) / 10 }} className={(i * 37) % 11 > 7 ? 'hot' : ''} />
        ))}
      </div>
      <div className="mm-rows s1">
        <span>#1042 · Pending</span>
        <span>#1041 · Shipped</span>
        <span>#1040 · Delivered</span>
      </div>
      <div className="mock-foot s2">
        <span>Store status</span>
        <b>All orders handled</b>
      </div>
    </div>
  );
}

// `step` runs 0..(CORE.length * 3 - 1): three steps per project
export function Core({ step }) {
  const active = Math.floor(step / 3);
  const sub = step % 3;
  return (
    <section className="layer core" data-from="12.5" data-to="18.55">
      <p className="mono core-label">● Core projects</p>
      <p className="mono core-count">{pad(active + 1)}</p>
      <div className="core-body">
        {CORE.map((c, i) => {
          const on = i === active;
          return (
            <div className={`core-item${on ? ' on' : ''}`} key={c.mock}>
              <div className="core-copy">
                <p className="mono core-tag">{c.tag}</p>
                <h3>
                  {c.title.map((l) => (
                    <span key={l}>{l}</span>
                  ))}
                </h3>
                <p className="core-line">{c.line}</p>
                <div className="core-steps">
                  {c.steps.map(([k, v], j) => (
                    <div className={on && j === sub ? 'on' : ''} key={k}>
                      <p className="mono">{k}</p>
                      <p>{v}</p>
                    </div>
                  ))}
                </div>
                <div className="core-dashes">
                  {c.steps.map(([k], j) => (
                    <i key={k} className={on && j <= sub ? 'on' : ''} />
                  ))}
                </div>
                <p className="mono core-stack">{c.stack.join(' · ')}</p>
                <a className="core-btn mono" href={PROFILE.links.github} target="_blank" rel="noreferrer">
                  View on GitHub <i>↗</i>
                </a>
              </div>
              <div className="core-mock">
                <Mock kind={c.mock} step={on ? sub : 0} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="core-tabs mono">
        {CORE.map((c, i) => (
          <span key={c.mock} className={i === active ? 'on' : ''}>
            {pad(i + 1)} {c.title.join(' ')}
          </span>
        ))}
      </div>
    </section>
  );
}
