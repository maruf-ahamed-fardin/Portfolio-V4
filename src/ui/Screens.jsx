import React from 'react';

// Drawn stand-ins for project screenshots. Each one is sized in container units
// (cqw), so the same markup works as a small hero card and a large carousel card.
// Swap a case for <img src=... /> when real screenshots exist.

function SeloraX() {
  return (
    <div className="sc sc-selorax">
      <div className="sc-bar">
        <b>selorax</b>
        <span>Agents</span>
        <span>Commerce</span>
        <i>Start</i>
      </div>
      <div className="sc-sx-body">
        <div>
          <h4>
            AI agents that <em>answer.</em>
          </h4>
          <p>Calls, WhatsApp, Messenger and Instagram, in Bangla and English.</p>
          <div className="sc-pill">700+ businesses</div>
        </div>
        <div className="sc-chat">
          <span>Is my order on the way?</span>
          <span className="me">Yes, it ships today.</span>
          <span>Thank you!</span>
        </div>
      </div>
    </div>
  );
}

function Dekto() {
  return (
    <div className="sc sc-dekto">
      <div className="sc-bar">
        <b>KS Dekto</b>
        <span>Channel · design-review</span>
      </div>
      <div className="sc-dk-grid">
        {['#e0533d', '#3d6be0', '#7a4be0', '#1f9d7a'].map((c, i) => (
          <div key={c} style={{ '--c': c }}>
            <u />
            <small>{['You', 'Rafi', 'Nadia', 'Sam'][i]}</small>
          </div>
        ))}
      </div>
      <div className="sc-dk-ctl">
        <i />
        <i />
        <i className="end" />
        <i />
      </div>
    </div>
  );
}

function Ride() {
  return (
    <div className="sc sc-ride">
      <svg viewBox="0 0 160 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 22H160M0 58H160M0 84H160M28 0V100M74 0V100M122 0V100" stroke="#d9dde4" strokeWidth="5" />
        <path d="M28 84V58H74V22H122" fill="none" stroke="#111" strokeWidth="1.6" />
        <circle cx="28" cy="84" r="3" fill="#111" />
        <rect x="119" y="19" width="6" height="6" fill="#111" />
      </svg>
      <div className="sc-rd-sheet">
        <h4>Where to?</h4>
        <div>
          <span>Gulshan 2</span>
          <b>৳180</b>
        </div>
        <div>
          <span>Airport Terminal 1</span>
          <b>৳420</b>
        </div>
      </div>
    </div>
  );
}

function Eats() {
  return (
    <div className="sc sc-eats">
      <h4>
        Hungry?
        <br />
        It's on the way.
      </h4>
      <div className="sc-et-row">
        {['Kacchi House', 'Burger Lab', 'Noodle Bar'].map((n, i) => (
          <div key={n}>
            <u style={{ '--h': 18 + i * 22 }} />
            <b>{n}</b>
            <small>{20 + i * 5} min</small>
          </div>
        ))}
      </div>
      <div className="sc-et-cart">Cart · 3 items</div>
    </div>
  );
}

function Stays() {
  return (
    <div className="sc sc-stays">
      <div className="sc-st-search">
        <span>Anywhere</span>
        <span>Any week</span>
        <span>2 guests</span>
        <i />
      </div>
      <div className="sc-st-body">
        <div className="sc-st-list">
          {[0, 1, 2, 3].map((i) => (
            <div key={i}>
              <u style={{ '--h': 200 + i * 28 }} />
              <b>{['Lake cabin', 'City loft', 'Hill house', 'Sea room'][i]}</b>
              <small>${68 + i * 21} night</small>
            </div>
          ))}
        </div>
        <div className="sc-st-map">
          <i style={{ left: '22%', top: '30%' }}>$68</i>
          <i style={{ left: '55%', top: '52%' }}>$89</i>
          <i style={{ left: '34%', top: '72%' }}>$110</i>
        </div>
      </div>
    </div>
  );
}

const MAP = [SeloraX, Dekto, Ride, Eats, Stays];

export default function Screen({ index }) {
  const C = MAP[index % MAP.length];
  return (
    <div className="screen">
      <C />
    </div>
  );
}
