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

// Health Hero: weekly step tracker
function drawSteps(g, t) {
  header(g, 'STEP  TRACKER', '● LIVE');
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const base = [0.55, 0.72, 0.48, 0.86, 0.64, 0.95, 0.4];
  const px = 48, top = 140, bh = 380, gap = 14;
  const bw = (SW - px * 2 - gap * 6) / 7;
  const grow = Math.min(1, (t % 7) / 1.6);
  const e = 1 - Math.pow(1 - grow, 3);
  const active = Math.floor(t * 0.8) % 7;
  for (let i = 0; i < 7; i++) {
    const h = bh * base[i] * e;
    const x = px + i * (bw + gap);
    g.fillStyle = 'rgba(255,255,255,.06)';
    g.fillRect(x, top, bw, bh);
    g.fillStyle = i === active ? '#f2f2f4' : 'rgba(255,255,255,.32)';
    g.fillRect(x, top + bh - h, bw, h);
    g.font = '500 14px "JetBrains Mono"';
    g.fillStyle = 'rgba(255,255,255,.4)';
    g.textAlign = 'center';
    g.fillText(days[i], x + bw / 2, top + bh + 30);
  }
  // goal ring
  const cx = SW / 2, cy = 735, r = 74;
  const v = 0.82 * e;
  g.lineWidth = 8;
  g.strokeStyle = 'rgba(255,255,255,.08)';
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = '#f2f2f4';
  g.lineCap = 'round';
  g.beginPath();
  g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + v * Math.PI * 2);
  g.stroke();
  g.fillStyle = '#fff';
  g.font = '300 46px "Inter Tight"';
  g.fillText((2.5 * e).toFixed(1) + 'M', cx, cy + 14);
  g.font = '500 13px "JetBrains Mono"';
  g.fillStyle = 'rgba(255,255,255,.45)';
  g.fillText('STEPS / WEEK', cx, cy + 40);
  g.fillText('+35% ENGAGEMENT', cx, 860);
  g.textAlign = 'left';
}

// Egoo: rider app, car moving along a route
function drawRide(g, t) {
  header(g, 'EGOO  RIDER', 'DRIVER APP');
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
  g.fillText('REACT NATIVE · SERVERLESS', 48, 860);
}

// eSomaz: social feed
function drawFeed(g, t) {
  header(g, 'eSOMAZ', '20K+ USERS');
  const scroll = (t * 26) % 150;
  g.save();
  g.beginPath();
  g.rect(0, 100, SW, 600);
  g.clip();
  for (let i = -1; i < 6; i++) {
    const y = 110 + i * 150 - scroll + 150;
    const n = (i + Math.floor((t * 26) / 150)) % 5;
    g.fillStyle = '#121214';
    g.fillRect(48, y, SW - 96, 130);
    g.fillStyle = 'rgba(255,255,255,.75)';
    g.beginPath();
    g.arc(86, y + 38, 18, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,.5)';
    g.fillRect(116, y + 28, 120 + ((n * 37) % 80), 8);
    g.fillStyle = 'rgba(255,255,255,.18)';
    g.fillRect(116, y + 44, 70, 6);
    g.fillRect(70, y + 76, SW - 160 - ((n * 53) % 90), 7);
    g.fillRect(70, y + 92, SW - 220 - ((n * 29) % 70), 7);
    const liked = (n + Math.floor(t)) % 3 === 0;
    g.fillStyle = liked ? '#fff' : 'rgba(255,255,255,.3)';
    g.font = '500 14px "JetBrains Mono"';
    g.fillText(`♥ ${120 + n * 47 + (liked ? 1 : 0)}`, 70, y + 120);
  }
  g.restore();
  const fade = g.createLinearGradient(0, 640, 0, 700);
  fade.addColorStop(0, 'rgba(11,11,12,0)');
  fade.addColorStop(1, 'rgba(11,11,12,1)');
  g.fillStyle = fade;
  g.fillRect(0, 640, SW, 60);
  // VS Code extension chip
  g.strokeStyle = 'rgba(255,255,255,.25)';
  g.lineWidth = 1.5;
  g.strokeRect(48.5, 730.5, SW - 97, 70);
  g.font = '500 15px "JetBrains Mono"';
  g.fillStyle = 'rgba(255,255,255,.8)';
  g.fillText('{ }  VS CODE EXTENSION', 72, 772);
  g.font = 'italic 400 32px "Instrument Serif"';
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.textAlign = 'center';
  g.fillText('connecting programmers', SW / 2, 860);
  g.textAlign = 'left';
}

const DRAW = [drawSteps, drawRide, drawFeed];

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
  let frame = 0;

  useFrame((s) => {
    const d = Math.abs(s.camera.position.z - pos.z);
    root.current.visible = d < 50;
    if (!root.current.visible) return;
    const t = s.clock.elapsedTime;
    if (d < 32 && frame++ % 2 === 0) {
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
