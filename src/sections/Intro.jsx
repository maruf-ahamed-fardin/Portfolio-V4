import React, { useEffect, useRef } from 'react';
import portrait from '../assets/portrait.webp';
import heroPortrait from '../assets/portrait-blazer.webp';
import { PROFILE, PROJECTS, HERO, WHY, HIGHLIGHTS, ABOUT } from '../content.js';
import { scrollToS } from '../lib/scroll.js';
import Screen from '../ui/Screens.jsx';

const src = portrait.src ?? portrait;
const heroSrc = heroPortrait.src ?? heroPortrait;

// Where each nav link lands on the timeline (see the ranges in components/App.jsx)
const NAV = [
  ['About', 5.95],
  ['Work', 9],
  ['Projects', 13.4],
  ['Skills', 19.6],
  ['Journey', 22],
  ['Contact', 32],
];

// Bends the hero strip into a curve: every card is placed by how far it sits from the
// centre, so the ones at the edges turn in, come forward and dip, like a curved screen.
function useCurvedStrip(ref) {
  useEffect(() => {
    const track = ref.current;
    if (!track) return;
    const cards = [...track.children];
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf;
    let last = performance.now();
    let offset = 0;
    const tick = (now) => {
      const dt = Math.min(now - last, 64);
      last = now;
      const w = cards[0].offsetWidth;
      const half = track.clientWidth / 2;
      const step = w * 1.1;
      const total = step * cards.length;
      if (!still) offset = (offset + dt * (step / 9600)) % total; // one card every ~9.6s
      cards.forEach((c, i) => {
        let x = (((i * step - offset) % total) + total) % total;
        if (x > total / 2) x -= total;
        const t = Math.max(-1.4, Math.min(1.4, x / half));
        const a = Math.abs(t);
        c.style.transform =
          `translate3d(${x.toFixed(1)}px, ${(a * a * 4.5).toFixed(2)}vh, ${(a * a * 9).toFixed(2)}vw) ` +
          `rotateY(${(-t * 30).toFixed(2)}deg) rotateZ(${(t * 4).toFixed(2)}deg)`;
        c.style.opacity = (1 - Math.max(0, a - 0.75) * 1.6).toFixed(3);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ref]);
}

export function Hero() {
  const strip = [...PROJECTS, ...PROJECTS];
  const trackRef = useRef(null);
  useCurvedStrip(trackRef);
  return (
    <section className="layer hero" data-from="0" data-to="1.3">
      <div className="hero-move">
        <nav className="nav">
          <button className="logo" onClick={() => scrollToS(0)}>
            {PROFILE.first.toLowerCase()}
            <i />
          </button>
          <div className="nav-links">
            {NAV.map(([label, s]) => (
              <button key={label} onClick={() => scrollToS(s)}>
                {label}
              </button>
            ))}
          </div>
          <a className="nav-resume" href={PROFILE.links.resume} target="_blank" rel="noreferrer">
            Resume ↗
          </a>
        </nav>

        <div className="strip" aria-hidden="true">
          <div className="strip-track" ref={trackRef}>
            {strip.map((p, i) => (
              <div className="strip-card" key={i}>
                <Screen index={i % PROJECTS.length} />
              </div>
            ))}
          </div>
        </div>

        <div className="hero-halo" />
        <img className="hero-portrait" src={heroSrc} alt={PROFILE.name} />

        <div className="hero-copy">
          <p className="mono">{HERO.hello}</p>
          <h1>
            {HERO.title.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </h1>
          <button className="pill" onClick={() => scrollToS(9)}>
            <i>→</i>
            <span>{HERO.cta}</span>
          </button>
        </div>

        <div className="hero-quote">
          <p>“{HERO.quote}”</p>
          <span className="sig">{PROFILE.name.split(' ')[0]}</span>
        </div>
      </div>
    </section>
  );
}

const fmt = (n) => n.toLocaleString('en-US');

// The front of the book. Used twice: on the card that opens into About,
// and on the cover that closes afterwards.
function CoverFace() {
  return (
    <>
      <i className="cover-deco" />
      <div className="why-inner">
        <p className="mono">● {WHY.label}</p>
        <h2>
          {WHY.title.map((l) => (
            <span key={l}>{l}</span>
          ))}
        </h2>
        <p className="why-text">{WHY.text}</p>
        <span className="sig">{PROFILE.name.split(' ')[0]}</span>
      </div>
      <p className="mono cover-foot">Vol. 01 · {PROFILE.name}</p>
      <i className="cover-shade" />
    </>
  );
}

export function Why() {
  return (
    <section className="layer why" data-from="0.1" data-to="4.4">
      <div className="why-bg" />
      <div className="stats">
        {HIGHLIGHTS.map((h, i) => (
          <div className={`stat stat-${i}`} key={h.label[0]}>
            <b>
              <span data-count={h.value}>{fmt(h.value)}</span>
              {h.suffix}
            </b>
            <p className="mono">
              {h.label[0]}
              <br />
              {h.label[1]}
            </p>
            <i />
          </div>
        ))}
      </div>
      <div className="why-card">
        <CoverFace />
      </div>
      <div className="why-back" />
      <p className="mono why-hint">{WHY.hint}</p>
    </section>
  );
}

export function About() {
  const words = ABOUT.lead.split(' ');
  return (
    <section className="layer about" data-from="4.25" data-to="7.5">
      <div className="about-grid">
        <figure className="about-photo">
          <img src={src} alt={PROFILE.name} />
          <figcaption className="mono">{ABOUT.caption}</figcaption>
        </figure>
        <div className="about-copy">
          <p className="mono about-label">● About me</p>
          <h2 className="about-lead">
            {words.map((w, i) => {
              const em = w.startsWith('*');
              const text = w.replaceAll('*', '');
              const style = { '--w': ((i / words.length) * 0.88).toFixed(3) };
              return (
                <React.Fragment key={i}>
                  {em ? <em style={style}>{text}</em> : <span style={style}>{text}</span>}{' '}
                </React.Fragment>
              );
            })}
          </h2>
          <div className="about-rest">
            <p>{ABOUT.text}</p>
            <dl>
              {ABOUT.facts.map((f) => (
                <div key={f.l}>
                  <dt>{f.v}</dt>
                  <dd className="mono">{f.l}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

// The About page shrinks back onto the book's page, then the cover swings shut
// over it before the work appears.
export function Book() {
  return (
    <section className="layer book" data-from="7.1" data-to="8.15">
      <div className="book-wrap">
        <div className="book-page" />
        <div className="book-cover">
          <CoverFace />
        </div>
      </div>
    </section>
  );
}
