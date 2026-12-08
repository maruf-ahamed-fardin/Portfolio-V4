import React, { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import portraitImg from '../assets/portrait.webp';
import { store, clamp, ease } from '../store.js';
import { PROFILE } from '../content.js';

/*
 * Opening scene, modelled on Khalid's office: the wooden door opens, we walk in,
 * he is at his desk, the camera pushes in, the Mac turns round and we dive into
 * its screen. It lives far above the scroll world and is removed once it is over.
 */
const ROOM = new THREE.Vector3(0, 40, 60);
const SCREEN = new THREE.Vector3(0, 0.854, -1.078); // centre of the Mac's screen after the turn

// time, camera position, look-at (room coordinates, metres)
const KEYS = [
  [0, [0, 1.5, 6.7], [0, 1.45, 4.5]],
  [1.8, [0, 1.5, 6.6], [0, 1.45, 4.5]],
  [3.4, [0, 1.5, 5.2], [0, 1.3, 0]],
  [5.6, [0.15, 1.45, 2.3], [0, 1.1, -2]],
  [9.0, [0, 1.22, 0.55], [0, 0.98, -1.7]],
  [10.8, [0, 1.08, 0.05], [0, 0.86, -1.07]],
  [12.6, [0, 0.885, -0.9], [SCREEN.x, SCREEN.y, SCREEN.z]],
];
const posCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k[1])), false, 'catmullrom', 0.5);
const lookCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => new THREE.Vector3(...k[2])), false, 'catmullrom', 0.5);
const paramAt = (t) => {
  const n = KEYS.length;
  if (t <= 0) return 0;
  for (let i = 0; i < n - 1; i++) {
    const a = KEYS[i][0];
    const b = KEYS[i + 1][0];
    if (t <= b) return (i + (t - a) / (b - a)) / (n - 1);
  }
  return 1;
};

function wallpaper() {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  g.fillStyle = '#1b2a55';
  g.fillRect(0, 0, s, s);
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 1400; i++) {
    const gold = rnd() < 0.45;
    g.fillStyle = gold ? `rgba(196,168,104,${0.05 + rnd() * 0.12})` : `rgba(64,96,190,${0.06 + rnd() * 0.14})`;
    const r = 3 + rnd() * 16;
    g.beginPath();
    g.ellipse(rnd() * s, rnd() * s, r, r * (0.4 + rnd() * 0.8), rnd() * 3.14, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 1.3);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function screenTexture() {
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 800;
  const g = c.getContext('2d');
  g.fillStyle = '#09090a';
  g.fillRect(0, 0, 1280, 800);
  g.fillStyle = '#ededef';
  g.font = 'italic 400 44px "Instrument Serif"';
  g.fillText('K.', 56, 84);
  g.font = '400 22px "Inter Tight"';
  g.textAlign = 'right';
  g.fillText('Work     Skills     Journey     Contact', 1224, 78);
  g.textAlign = 'center';
  g.font = '900 104px "Inter Tight"';
  g.fillText(PROFILE.name.toUpperCase(), 640, 420);
  g.fillStyle = 'rgba(255,255,255,.6)';
  g.font = 'italic 400 44px "Instrument Serif"';
  g.fillText(PROFILE.role, 640, 492);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export default function Room() {
  const [over, setOver] = useState(store.introDone);
  const door = useRef();
  const mac = useRef();
  const khalid = useRef();
  const frames = useRef(0);
  const t0 = useRef(0);
  const P = useMemo(() => new THREE.Vector3(), []);
  const Lk = useMemo(() => new THREE.Vector3(), []);
  const portrait = useTexture(portraitImg.src ?? portraitImg);
  portrait.colorSpace = THREE.SRGBColorSpace;
  const wall = useMemo(wallpaper, []);
  const screen = useMemo(screenTexture, []);

  useFrame((s) => {
    if (over) return;
    if (store.introDone) {
      setOver(true);
      return;
    }
    // start the clock once a couple of frames have really been drawn
    if (frames.current < 3) {
      frames.current++;
      t0.current = performance.now();
      store.intro.started = frames.current === 3;
    }
    const t = Math.min(store.intro.dur, (performance.now() - t0.current) / 1000);
    store.intro.t = t;
    const time = s.clock.elapsedTime;

    door.current.rotation.y = ease(clamp((t - 0.8) / 2.2)) * 1.75;
    const turn = ease(clamp((t - 9.0) / 1.8));
    mac.current.rotation.y = turn * Math.PI;
    mac.current.position.y = 0.75 + Math.sin(turn * Math.PI) * 0.015;
    khalid.current.position.y = 1.02 + Math.sin(time * 1.1) * 0.004;

    const u = paramAt(t);
    posCurve.getPoint(u, P);
    lookCurve.getPoint(u, Lk);
    // a little life in the hand-held walk, gone by the time we reach the screen
    const sway = 1 - clamp((t - 9) / 2);
    P.x += Math.sin(time * 1.7) * 0.012 * sway;
    P.y += Math.sin(time * 2.3) * 0.008 * sway;
    s.camera.position.copy(P).add(ROOM);
    s.camera.up.set(0, 1, 0);
    s.camera.lookAt(Lk.add(ROOM));
  });

  if (over) return null;
  const slats = Array.from({ length: 15 });
  return (
    <group position={ROOM}>
      {/* lights */}
      <pointLight position={[2.7, 1.9, -2]} intensity={60} distance={16} color="#fff1dc" />
      <pointLight position={[-0.6, 2.6, 0.2]} intensity={16} distance={10} color="#d9deff" />
      <pointLight position={[0.5, 2.2, 6.3]} intensity={3.2} distance={6} color="#ffd9b0" />

      {/* shell */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.5]}>
        <planeGeometry args={[7, 8]} />
        <meshStandardMaterial color="#0c3a2b" roughness={0.45} metalness={0.1} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3, 0.5]}>
        <planeGeometry args={[7, 8]} />
        <meshStandardMaterial color="#8d8a84" roughness={1} />
      </mesh>
      <mesh position={[0, 1.5, -3.5]}>
        <planeGeometry args={[7, 3]} />
        <meshStandardMaterial map={wall} roughness={0.9} />
      </mesh>
      <mesh position={[-3.5, 1.5, 0.5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[8, 3]} />
        <meshStandardMaterial map={wall} roughness={0.9} />
      </mesh>
      <mesh position={[3.5, 1.5, 0.5]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[8, 3]} />
        <meshStandardMaterial map={wall} roughness={0.9} />
      </mesh>
      {/* door wall, with the doorway cut out */}
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * 1.9875, 1.5, 4.5]}>
          <boxGeometry args={[3.025, 3, 0.12]} />
          <meshStandardMaterial map={wall} roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 2.55, 4.5]}>
        <boxGeometry args={[0.95, 0.9, 0.12]} />
        <meshStandardMaterial map={wall} roughness={0.9} />
      </mesh>
      {/* corridor outside */}
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * 16.5, 5, 4.5]}>
          <boxGeometry args={[26, 30, 0.1]} />
          <meshStandardMaterial color="#0b0b0d" roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 16.5, 4.5]}>
        <boxGeometry args={[7, 27, 0.1]} />
        <meshStandardMaterial color="#0b0b0d" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 7.5]}>
        <planeGeometry args={[60, 6]} />
        <meshStandardMaterial color="#0d0d0f" roughness={0.8} />
      </mesh>

      {/* the door */}
      <group ref={door} position={[-0.475, 0, 4.5]}>
        <mesh position={[0.475, 1.05, 0]}>
          <boxGeometry args={[0.95, 2.1, 0.045]} />
          <meshStandardMaterial color="#a8642b" roughness={0.55} />
        </mesh>
        {[1, -1].map((sz) => (
          <mesh key={sz} position={[0.86, 1.0, sz * 0.05]}>
            <sphereGeometry args={[0.034, 20, 14]} />
            <meshStandardMaterial color="#c9c9cf" metalness={0.9} roughness={0.25} />
          </mesh>
        ))}
      </group>

      {/* window: the bright one on the right */}
      <mesh position={[3.46, 1.75, -2]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.7, 1.35]} />
        <meshBasicMaterial color={[2.6, 2.5, 2.3]} toneMapped={false} />
      </mesh>
      {[-0.42, 0, 0.42].map((dz) => (
        <mesh key={dz} position={[3.44, 1.75, -2 + dz]}>
          <boxGeometry args={[0.02, 1.35, 0.03]} />
          <meshBasicMaterial color="#1a1a1c" />
        </mesh>
      ))}
      {[-0.34, 0, 0.34].map((dy) => (
        <mesh key={dy} position={[3.44, 1.75 + dy, -2]}>
          <boxGeometry args={[0.02, 0.025, 1.7]} />
          <meshBasicMaterial color="#1a1a1c" />
        </mesh>
      ))}

      {/* zebra blinds on the back wall */}
      {slats.map((_, i) => (
        <mesh key={i} position={[0, 0.95 + i * 0.115, -3.45]}>
          <boxGeometry args={[3.3, 0.115, 0.03]} />
          <meshStandardMaterial color={i % 2 ? '#2a376b' : '#121937'} roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 2.72, -3.42]}>
        <boxGeometry args={[3.4, 0.07, 0.08]} />
        <meshStandardMaterial color="#d8d8da" roughness={0.5} />
      </mesh>

      {/* desk */}
      <mesh position={[0, 0.725, -1.2]}>
        <boxGeometry args={[2.2, 0.05, 1.0]} />
        <meshPhysicalMaterial color="#2a1c1a" roughness={0.22} metalness={0.2} clearcoat={1} clearcoatRoughness={0.1} />
      </mesh>
      <mesh position={[0, 0.35, -0.74]}>
        <boxGeometry args={[2.2, 0.7, 0.04]} />
        <meshStandardMaterial color="#33221d" roughness={0.5} />
      </mesh>
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * 1.08, 0.35, -1.2]}>
          <boxGeometry args={[0.04, 0.7, 1.0]} />
          <meshStandardMaterial color="#33221d" roughness={0.5} />
        </mesh>
      ))}
      {/* notebook, side monitor */}
      <mesh position={[0.42, 0.757, -1.02]} rotation={[0, 0.2, 0]}>
        <boxGeometry args={[0.2, 0.012, 0.27]} />
        <meshStandardMaterial color="#e9e9ec" roughness={0.8} />
      </mesh>
      <group position={[0.82, 0.75, -1.45]} rotation={[0, -0.55, 0]}>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.58, 0.36, 0.02]} />
          <meshStandardMaterial color="#0c0c0e" roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.07, -0.02]}>
          <boxGeometry args={[0.05, 0.14, 0.03]} />
          <meshStandardMaterial color="#9a9ca2" metalness={0.8} roughness={0.35} />
        </mesh>
      </group>

      {/* chair + Khalid */}
      <mesh position={[0, 0.86, -2.2]}>
        <boxGeometry args={[0.66, 0.62, 0.1]} />
        <meshStandardMaterial color="#17171a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.27, -2.2]}>
        <boxGeometry args={[0.34, 0.16, 0.09]} />
        <meshStandardMaterial color="#17171a" roughness={0.6} />
      </mesh>
      <mesh ref={khalid} position={[0, 1.02, -1.95]}>
        <planeGeometry args={[0.6, 0.64]} />
        <meshBasicMaterial map={portrait} transparent alphaTest={0.4} color="#c9c9c9" />
      </mesh>
      {/* visitor chairs */}
      {[-1.7, -2.5].map((x, i) => (
        <group key={i} position={[x, 0, 0.7 + i * 0.2]} rotation={[0, 0.9, 0]}>
          <mesh position={[0, 0.45, 0]}>
            <boxGeometry args={[0.5, 0.08, 0.5]} />
            <meshStandardMaterial color="#111114" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.8, -0.23]}>
            <boxGeometry args={[0.5, 0.62, 0.06]} />
            <meshStandardMaterial color="#111114" roughness={0.8} />
          </mesh>
        </group>
      ))}

      {/* the Mac: lid towards us first, then it turns round */}
      <group ref={mac} position={[0, 0.75, -0.95]}>
        <mesh position={[0, 0.006, 0]}>
          <boxGeometry args={[0.32, 0.012, 0.22]} />
          <meshStandardMaterial color="#b9bcc2" metalness={0.85} roughness={0.32} />
        </mesh>
        <group position={[0, 0.012, 0.11]} rotation={[0.17, 0, 0]}>
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[0.32, 0.2, 0.008]} />
            <meshStandardMaterial color="#b9bcc2" metalness={0.85} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.1, 0.0046]}>
            <circleGeometry args={[0.017, 32]} />
            <meshBasicMaterial color={[1.7, 1.7, 1.7]} toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.1, -0.0046]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.3, 0.185]} />
            <meshBasicMaterial map={screen} toneMapped={false} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
