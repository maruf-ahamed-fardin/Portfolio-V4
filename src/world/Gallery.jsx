import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { L, FLOOR } from '../timeline.js';
import { store } from '../store.js';

const SW = 512;
const SH = 900;
const RES = 1.6; // supersampled screens

function header(g, left, right) {
  g.fillStyle = '#0b0b0c';
  g.fillRect(0, 0, SW, SH);
  g.font = '500 18px "JetBrains Mono"';
  g.fillStyle = 'rgba(255,255,255,.45)';
  g.textAlign = 'left';
  g.fillText(left, 48, 70);
  g.textAlign = 'right';
  g.fillText(right, SW - 48, 70);
  g.textAlign = 'left';
}

// SeloraX: AI agent on a call and in the chat inbox
function drawAgents(g, t) {
  header(g, 'SELORAX  AGENTS', '● LIVE');
  // voice waveform
  g.fillStyle = 'rgba(255,255,255,.45)';
  g.font = '500 13px "JetBrains Mono"';
  g.fillText('VOICE · INBOUND CALL', 48, 130);
  const bars = 36, bw = (SW - 96) / bars;
  for (let i = 0; i < bars; i++) {
    const a = Math.abs(Math.sin(i * 0.55 + t * 3.1) * Math.cos(i * 0.21 - t * 1.7));
    const h = 8 + a * 90;
    g.fillStyle = `rgba(255,255,255,${0.25 + a * 0.7})`;
    g.fillRect(48 + i * bw + 2, 215 - h / 2, bw - 4, h);
  }
  // chat bubbles, appearing one by one
  const msgs = [
    [0, 'Order kobe ashbe?'],
    [1, 'Tomorrow, via Pathao.'],
    [0, 'COD possible?'],
    [1, 'Yes. Order confirmed ✓'],
  ];
  const shown = Math.floor((t % 8) / 1.4) + 1;
  g.font = '400 22px "Inter Tight"';
  msgs.slice(0, Math.min(shown, msgs.length)).forEach(([me, txt], i) => {
    const y = 320 + i * 92;
    const w = g.measureText(txt).width + 44;
    const x = me ? SW - 48 - w : 48;
    g.fillStyle = me ? '#f2f2f4' : '#17171a';
    g.fillRect(x, y, w, 58);
    g.fillStyle = me ? '#0b0b0c' : 'rgba(255,255,255,.85)';
    g.fillText(txt, x + 22, y + 37);
  });
  g.font = '300 50px "Inter Tight"';
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.fillText('700+', SW / 2, 790);
  g.font = '500 13px "JetBrains Mono"';
  g.fillStyle = 'rgba(255,255,255,.45)';
  g.fillText('BUSINESSES · BANGLA & ENGLISH', SW / 2, 828);
  g.textAlign = 'left';
}

// KS Dekto: video call grid
function drawCall(g, t) {
  header(g, 'KS  DEKTO', 'CHANNEL #01');
  const pad = 48, gap = 12, cw = (SW - pad * 2 - gap) / 2, ch = 170;
  const speaker = Math.floor(t / 2.2) % 6;
  for (let i = 0; i < 6; i++) {
    const x = pad + (i % 2) * (cw + gap);
    const y = 110 + Math.floor(i / 2) * (ch + gap);
    g.fillStyle = '#141416';
    g.fillRect(x, y, cw, ch);
    // head + shoulders
    g.fillStyle = 'rgba(255,255,255,.16)';
    g.beginPath();
    g.arc(x + cw / 2, y + 70, 26, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(x + cw / 2, y + ch + 10, 58, 52, 0, Math.PI, 0);
    g.fill();
    if (i === speaker) {
      g.strokeStyle = 'rgba(255,255,255,.9)';
      g.lineWidth = 3;
      g.strokeRect(x + 1.5, y + 1.5, cw - 3, ch - 3);
      const lvl = 0.4 + Math.abs(Math.sin(t * 9)) * 0.6;
      for (let k = 0; k < 3; k++) {
        g.fillStyle = '#fff';
        const h = 6 + lvl * (k === 1 ? 16 : 10);
        g.fillRect(x + 16 + k * 7, y + ch - 16 - h, 4, h);
      }
    }
  }
  // controls
  const cy = 760;
  [-90, 0, 90].forEach((dx, k) => {
    g.fillStyle = k === 1 ? '#f2f2f4' : 'rgba(255,255,255,.12)';
    g.beginPath();
    g.arc(SW / 2 + dx, cy, 30, 0, Math.PI * 2);
    g.fill();
  });
  g.fillStyle = '#0b0b0c';
  g.fillRect(SW / 2 - 12, cy - 4, 24, 8);
  g.font = '500 13px "JetBrains Mono"';
  g.fillStyle = 'rgba(255,255,255,.45)';
  g.textAlign = 'center';
  g.fillText('VIDEO · AUDIO · AGORA RTC', SW / 2, 850);
  g.textAlign = 'left';
}

// Uber clone: car moving along a route
function drawRide(g, t) {
  header(g, 'UBER  CLONE', 'REACT NATIVE');
  const mx = 48, my = 110, mw = SW - 96, mh = 560;
  g.fillStyle = '#111113';
  g.fillRect(mx, my, mw, mh);
  g.save();
  g.beginPath();
  g.rect(mx, my, mw, mh);
  g.clip();
  // street grid
  g.strokeStyle = 'rgba(255,255,255,.07)';
  g.lineWidth = 10;
  for (let k = 0; k < 6; k++) {
    g.beginPath();
    g.moveTo(mx, my + 50 + k * 100);
    g.lineTo(mx + mw, my + 20 + k * 100);
    g.stroke();
    g.beginPath();
    g.moveTo(mx + 40 + k * 80, my);
    g.lineTo(mx + 70 + k * 80, my + mh);
    g.stroke();
  }
  // route
  const pts = [
    [mx + 60, my + mh - 50], [mx + 120, my + 400], [mx + 300, my + 340], [mx + 270, my + 200], [mx + mw - 60, my + 80],
  ];
  g.strokeStyle = 'rgba(255,255,255,.85)';
  g.lineWidth = 4;
  g.setLineDash([2, 10]);
  g.lineCap = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.setLineDash([]);
  // car position along route
  const k = (t * 0.12) % 1;
  const seg = Math.min(pts.length - 2, Math.floor(k * (pts.length - 1)));
  const f = k * (pts.length - 1) - seg;
  const cx = pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * f;
  const cy = pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * f;
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, 34);
  gr.addColorStop(0, 'rgba(255,255,255,.9)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(cx - 34, cy - 34, 68, 68);
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(cx, cy, 8, 0, Math.PI * 2);
  g.fill();
  // pickup + drop
  [pts[0], pts[pts.length - 1]].forEach(([x, y], i) => {
    g.strokeStyle = '#fff';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, i ? 12 : 9, 0, Math.PI * 2);
    g.stroke();
  });
  g.restore();
  // trip card
  const eta = Math.max(1, Math.ceil((1 - k) * 9));
  g.fillStyle = '#f2f2f4';
  g.font = '300 52px "Inter Tight"';
  g.fillText(`${eta} min`, 48, 760);
  g.font = 'italic 400 34px "Instrument Serif"';
  g.fillStyle = 'rgba(255,255,255,.6)';
  g.fillText('driver on the way', 48, 806);
  g.font = '500 13px "JetBrains Mono"';
  g.fillStyle = 'rgba(255,255,255,.4)';
  g.fillText('GOOGLE MAPS · DISTANCE MATRIX', 48, 860);
}

// Uber Eats clone: restaurants, cart, checkout
function drawEats(g, t) {
  header(g, 'UBER  EATS', 'CLONE');
  const items = ['Kacchi House', 'Burger Lab', 'Sushi Bar', 'Pizza Co'];
  const pick = Math.floor(t / 1.8) % items.length;
  items.forEach((name, i) => {
    const y = 110 + i * 118;
    g.fillStyle = '#141416';
    g.fillRect(48, y, SW - 96, 100);
    g.fillStyle = `rgba(255,255,255,${i === pick ? 0.55 : 0.14})`;
    g.fillRect(48, y, 100, 100);
    g.font = '400 24px "Inter Tight"';
    g.fillStyle = i === pick ? '#fff' : 'rgba(255,255,255,.6)';
    g.fillText(name, 168, y + 44);
    g.font = '500 13px "JetBrains Mono"';
    g.fillStyle = 'rgba(255,255,255,.4)';
    g.fillText(`★ 4.${8 - i}  ·  ${20 + i * 5} MIN`, 168, y + 74);
    if (i === pick) {
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(SW - 84, y + 50, 16, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#0b0b0c';
      g.fillRect(SW - 92, y + 48, 16, 4);
      g.fillRect(SW - 86, y + 42, 4, 16);
    }
  });
  // checkout button
  const p = (t % 1.8) / 1.8;
  g.fillStyle = '#f2f2f4';
  g.fillRect(48, 640, SW - 96, 76);
  g.fillStyle = 'rgba(11,11,12,.12)';
  g.fillRect(48, 640, (SW - 96) * p, 76);
  g.fillStyle = '#0b0b0c';
  g.font = '500 22px "Inter Tight"';
  g.textAlign = 'center';
  g.fillText(`Checkout · ${pick + 1} item${pick ? 's' : ''}`, SW / 2, 686);
  g.font = 'italic 400 32px "Instrument Serif"';
  g.fillStyle = 'rgba(255,255,255,.6)';
  g.fillText('paid with Stripe', SW / 2, 790);
  g.font = '500 13px "JetBrains Mono"';
  g.fillStyle = 'rgba(255,255,255,.4)';
  g.fillText('YELP API · FIREBASE', SW / 2, 850);
  g.textAlign = 'left';
}

// Airbnb clone: map with price pins + listing card
function drawStays(g, t) {
  header(g, 'AIRBNB  CLONE', 'NEXT.JS');
  const mx = 48, my = 110, mw = SW - 96, mh = 470;
  g.fillStyle = '#111113';
  g.fillRect(mx, my, mw, mh);
  g.strokeStyle = 'rgba(255,255,255,.06)';
  g.lineWidth = 1;
  for (let k = 0; k < 12; k++) {
    g.beginPath();
    g.moveTo(mx, my + k * 40 + 10);
    g.bezierCurveTo(mx + 120, my + k * 40 - 20, mx + 260, my + k * 40 + 40, mx + mw, my + k * 40);
    g.stroke();
  }
  const pins = [[110, 170, 84], [300, 140, 120], [210, 300, 65], [350, 380, 99], [120, 420, 140]];
  const act = Math.floor(t / 1.6) % pins.length;
  pins.forEach(([x, y, price], i) => {
    const on = i === act;
    const lift = on ? Math.sin(Math.min(1, (t % 1.6) / 0.4) * Math.PI / 2) * 8 : 0;
    g.font = '500 17px "JetBrains Mono"';
    const label = `$${price}`;
    const w = g.measureText(label).width + 26;
    g.fillStyle = on ? '#f2f2f4' : '#1d1d20';
    g.fillRect(mx + x - w / 2, my + y - 18 - lift, w, 36);
    g.fillStyle = on ? '#0b0b0c' : 'rgba(255,255,255,.8)';
    g.textAlign = 'center';
    g.fillText(label, mx + x, my + y + 6 - lift);
    g.textAlign = 'left';
  });
  // listing card
  g.fillStyle = '#141416';
  g.fillRect(48, 610, SW - 96, 150);
  g.fillStyle = 'rgba(255,255,255,.22)';
  g.fillRect(48, 610, 150, 150);
  g.font = '400 24px "Inter Tight"';
  g.fillStyle = '#fff';
  g.fillText('Lakeside loft', 220, 660);
  g.font = '500 13px "JetBrains Mono"';
  g.fillStyle = 'rgba(255,255,255,.45)';
  g.fillText('12 — 16 DEC · 2 GUESTS', 220, 694);
  g.font = '300 30px "Inter Tight"';
  g.fillStyle = '#f2f2f4';
  g.fillText(`$${pins[act][2]} / night`, 220, 738);
  g.font = 'italic 400 30px "Instrument Serif"';
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.textAlign = 'center';
  g.fillText('search, dates, live map', SW / 2, 850);
  g.textAlign = 'left';
}

const DRAW = [drawAgents, drawCall, drawRide, drawEats, drawStays];

function Monolith({ i, pos }) {
  const root = useRef();
  const body = useRef();
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = SW * RES;
    c.height = SH * RES;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return { canvas: c, tex: t };
  }, []);
  const ctx = useMemo(() => {
    const g = canvas.getContext('2d');
    g.setTransform(RES, 0, 0, RES, 0, 0);
    return g;
  }, [canvas]);
  const shot = useMemo(() => store.tl.shots[store.tl.index[`work${i}`]], [i]);
  const yaw = useMemo(() => Math.atan2(shot.pos.x - pos.x, shot.pos.z - pos.z), [shot, pos]);
  const beamMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: { uO: { value: 0.0 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
        fragmentShader:
          'varying vec2 vUv; uniform float uO; void main(){ float a = pow(vUv.y,2.2)*0.13*uO; a*= 0.6+0.4*sin(vUv.x*6.2832*3.0); gl_FragColor=vec4(vec3(1.0),a);} ',
      }),
    []
  );
  const lastDraw = useRef(-1);

  useFrame((s) => {
    const d = Math.abs(s.camera.position.z - pos.z);
    root.current.visible = d < 50;
    if (!root.current.visible) return;
    const t = s.clock.elapsedTime;
    // screen UI redraws at 30 fps by the clock (was every other frame: 60-72 uploads/s on 120-144 Hz screens)
    if (d < 32 && t - lastDraw.current >= 1 / 30 - 0.002) {
      lastDraw.current = t;
      DRAW[i](ctx, t);
      tex.needsUpdate = true;
    }
    body.current.position.y = Math.sin(t * 0.7 + i) * 0.06;
    body.current.rotation.y = yaw + Math.sin(t * 0.35 + i) * 0.05;
    beamMat.uniforms.uO.value = THREE.MathUtils.clamp(1.4 - d / 18, 0.15, 1);
  });

  const W = 2.5, H = 4.3, D = 0.22;
  return (
    <group ref={root} position={[pos.x, 0, pos.z]}>
      <group ref={body}>
        <mesh>
          <boxGeometry args={[W, H, D]} />
          <meshPhysicalMaterial color="#0d0d0f" metalness={0.9} roughness={0.22} clearcoat={1} clearcoatRoughness={0.15} />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[new THREE.BoxGeometry(W, H, D)]} />
          <lineBasicMaterial color="#cfcfd6" transparent opacity={0.55} />
        </lineSegments>
        <mesh position={[0, 0, D / 2 + 0.004]}>
          <planeGeometry args={[W - 0.16, H - 0.16]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
      {/* light shaft from above */}
      <mesh position={[0, FLOOR + 6.5, 0]} material={beamMat}>
        <cylinderGeometry args={[0.35, 2.6, 13, 32, 1, true]} />
      </mesh>
      <spotLight position={[0, 7, 1.5]} angle={0.45} penumbra={0.9} intensity={60} distance={16} color="#e6e6ee" />
    </group>
  );
}

export default function Gallery() {
  return (
    <>
      {L.m.map((p, i) => (
        <Monolith key={i} i={i} pos={p} />
      ))}
    </>
  );
}
