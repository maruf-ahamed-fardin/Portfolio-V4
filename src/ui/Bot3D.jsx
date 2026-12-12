'use client';

import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// The mascot as a real 3D model built from primitives, so turns, flips and spins
// show its sides and back. ui/VoiceBot.jsx owns the behaviour and passes:
//   act / actId  emote to perform (actId changes on every start, so one can repeat)
//   mood         eye expression
//   look         ref of { x, y } in -1..1, the pointer direction

// Canvas box in CSS px (see .bot-stage). The camera renders the left part of a wider
// virtual view centred on the robot, so the robot is seen straight-on although it
// stands near the right edge of the canvas.
const VIEW = { w: 300, h: 260, fullW: 484, fullH: 380 };
const PX_PER_UNIT = 43;
const CAM = [0, 2.7, 11];
const TARGET_Y = 1.2;

const TAU = Math.PI * 2;
const ss = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const pulse = (t, a, b, e = 0.15) => ss((t - a) / e) * (1 - ss((t - b) / e));

const rest = () => ({
  // whole robot, applied directly
  x: 0, y: 0, yaw: 0, flipX: 0, flipZ: 0, squash: 1,
  // joints, eased towards these
  lean: 0, pitch: 0, bx: 0, byaw: 0,
  hx: 0, hy: 0, hz: 0,
  arx: 0, arz: 0, alx: 0, alz: 0,
  llx: 0, lrx: 0, llz: 0, lrz: 0,
});

// Emotes. Each writes a pose for time t (seconds since it started); d is its length
// and must match the durations in ui/VoiceBot.jsx.
const ACTS = {
  wave(p, t) {
    const e = pulse(t, 0, 1.3, 0.2);
    p.arz = e * (2.35 + Math.sin(t * 11) * 0.35);
    p.arx = 0.55 * e;
    p.lean = -0.08 * e;
    p.hz = -0.12 * e;
  },
  dab(p, t) {
    const w = pulse(t, 0.1, 0.75, 0.1) + pulse(t, 1.0, 1.65, 0.1);
    p.lean = -0.24 * w;
    p.arz = 2.15 * w;
    p.arx = 0.45 * w;
    p.alz = 1.8 * w;
    p.alx = -0.75 * w;
    p.hz = -0.3 * w;
    p.hx = 0.38 * w;
    p.hy = -0.35 * w;
    p.byaw = 0.3 * w;
  },
  moonwalk(p, t, d) {
    const a = t / d;
    // glide out backwards facing right, spin, glide back facing left, face front
    p.x = -1.75 * (ss(a / 0.44) - ss((a - 0.56) / 0.38));
    p.yaw = (Math.PI / 2) * ss(a / 0.07) + 3 * Math.PI * ss((a - 0.44) / 0.12) + (Math.PI / 2) * ss((a - 0.94) / 0.06);
    const g = pulse(a, 0.03, 0.44, 0.04) + pulse(a, 0.56, 0.94, 0.04);
    const s = Math.sin(t * 10);
    p.llx = s * 0.55 * g;
    p.lrx = -s * 0.55 * g;
    p.arx = -s * 0.45 * g;
    p.alx = s * 0.45 * g;
    p.pitch = 0.16 * g;
    p.hx = -0.1 * g;
  },
  backflip(p, t, d) {
    const a = t / d;
    const u = Math.min(1, Math.max(0, (a - 0.18) / 0.6));
    p.squash = 1 - 0.16 * pulse(a, 0.02, 0.16, 0.08) - 0.14 * pulse(a, 0.78, 0.86, 0.06);
    p.y = 1.5 * 4 * u * (1 - u);
    p.flipX = -TAU * ss(u);
    const e = pulse(a, 0.1, 0.8, 0.1);
    p.arz = 2.6 * e;
    p.alz = -2.6 * e;
    p.llx = p.lrx = -0.9 * Math.sin(Math.PI * u);
  },
  floss(p, t, d) {
    const e = pulse(t, 0, d - 0.2, 0.2);
    const s = Math.sin(t * 9.5);
    p.bx = s * 0.12 * e;
    p.lean = s * 0.12 * e;
    p.hz = -s * 0.1 * e;
    p.arz = (0.25 - s * 0.85) * e;
    p.alz = (-0.25 - s * 0.85) * e;
    p.arx = p.alx = -Math.sin(t * 4.75) * 0.75 * e;
    p.llz = s * 0.1 * e;
    p.lrz = s * 0.1 * e;
  },
  robot(p, t, d) {
    if (t > d - 0.15) return;
    const k = Math.floor(t / 0.375) % 4;
    const Q = Math.PI / 2;
    if (k === 0) Object.assign(p, { arx: -Q, hy: 0.5, byaw: 0.3 });
    if (k === 1) Object.assign(p, { arx: -Q, alx: -Q, hy: -0.5, byaw: -0.3 });
    if (k === 2) Object.assign(p, { arz: Q, alz: -Q, lean: 0.12 });
    if (k === 3) Object.assign(p, { arx: -Q, alz: -Q, hy: 0.5, lean: -0.12 });
  },
  headspin(p, t, d) {
    const a = t / d;
    const inv = ss(a / 0.14) - ss((a - 0.86) / 0.14); // 1 while upside down
    p.flipZ = Math.PI * ss(a / 0.14) + Math.PI * ss((a - 0.86) / 0.14);
    p.y = 0.25 * inv + 0.5 * (pulse(a, 0, 0.14, 0.07) + pulse(a, 0.86, 1, 0.07));
    p.yaw = 3 * TAU * ss((a - 0.14) / 0.7);
    const s = Math.sin(t * 12);
    p.llz = s * 0.55 * inv;
    p.lrz = s * 0.55 * inv;
    p.llx = s * 0.4 * inv;
    p.lrx = -s * 0.4 * inv;
    p.arz = 2.7 * inv;
    p.alz = -2.7 * inv;
  },
  flex(p, t, d) {
    const e = pulse(t, 0, d - 0.25, 0.2);
    const b = Math.sin(t * 10) * 0.12;
    p.arz = (2.2 + b) * e;
    p.alz = -(2.2 + b) * e;
    p.arx = p.alx = 0.6 * e;
    p.yaw = Math.sin(t * 3) * 0.55 * e;
    p.squash = 1 + 0.04 * Math.sin(t * 10) * e;
    p.hx = -0.15 * e;
  },
  dj(p, t, d) {
    const e = pulse(t, 0, d - 0.25, 0.2);
    p.arz = 2.55 * e;
    p.alz = -2.55 * e;
    p.arx = p.alx = 0.75 * e;
    p.hx = (0.12 + Math.sin(t * 14) * 0.12) * e;
    p.y = Math.abs(Math.sin(t * 7)) * 0.07 * e;
    p.byaw = Math.sin(t * 3.5) * 0.25 * e;
  },
  spin(p, t, d) {
    const a = t / d;
    p.yaw = 2 * TAU * ss(a);
    p.y = Math.sin(Math.PI * Math.min(1, a)) * 0.5;
    const e = pulse(a, 0, 0.9, 0.15);
    p.arz = 1.5 * e;
    p.alz = -1.5 * e;
  },
};
const DURATION = { wave: 1.5, dab: 1.9, moonwalk: 3.2, backflip: 1.3, floss: 2.6, robot: 3, headspin: 2.8, flex: 2.2, dj: 2.6, spin: 1.2 };

function Rig() {
  const camera = useThree((s) => s.camera);
  useLayoutEffect(() => {
    camera.position.set(...CAM);
    camera.lookAt(0, TARGET_Y, 0);
    const dist = Math.hypot(CAM[1] - TARGET_Y, CAM[2]);
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(VIEW.fullH / PX_PER_UNIT / 2 / dist));
    camera.setViewOffset(VIEW.fullW, VIEW.fullH, 0, 0, VIEW.w, VIEW.h);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

function Robot({ act, actId, mood, look }) {
  const root = useRef();
  const flip = useRef();
  const upper = useRef();
  const head = useRef();
  const armR = useRef();
  const armL = useRef();
  const legR = useRef();
  const legL = useRef();
  const shadow = useRef();
  const eyes = useRef();
  const bars = useRef();
  const ears = useRef();
  const state = useRef({ id: -1, start: 0, cur: rest() });

  const mat = useMemo(
    () => ({
      shell: new THREE.MeshStandardMaterial({ color: '#f4f2ff', roughness: 0.3, metalness: 0.05 }),
      dark: new THREE.MeshStandardMaterial({ color: '#23277a', roughness: 0.4, metalness: 0.3 }),
      visor: new THREE.MeshPhysicalMaterial({ color: '#0a0628', roughness: 0.1, metalness: 0.5, clearcoat: 1, clearcoatRoughness: 0.1 }),
      scarf: new THREE.MeshStandardMaterial({ color: '#2a72f0', roughness: 0.6 }),
      blue: new THREE.MeshBasicMaterial({ color: '#6fd0ff', toneMapped: false }),
      eye: new THREE.MeshBasicMaterial({ color: '#cf93ff', toneMapped: false }),
      shadow: new THREE.MeshBasicMaterial({ color: '#03041a', transparent: true, opacity: 0.4, depthWrite: false }),
    }),
    []
  );

  useFrame(({ clock }, dt) => {
    const st = state.current;
    const now = clock.elapsedTime;
    if (st.id !== actId) {
      st.id = actId;
      st.start = now;
    }
    const p = rest();
    const lx = look.current.x;
    const ly = look.current.y;

    // idle: breathe, sway, follow the pointer
    const asleep = mood === 'sleep';
    const breath = Math.sin(now * (asleep ? 1.1 : 1.9));
    p.y = 0.03 + breath * 0.03;
    p.arz = 0.14 + breath * 0.05;
    p.alz = -0.14 - breath * 0.05;
    if (asleep) {
      p.hx = 0.42;
      p.hz = 0.14;
    } else {
      p.hy = lx * 0.55;
      p.hx = ly * 0.3;
      p.byaw = lx * 0.28;
    }

    const fn = act && ACTS[act];
    if (fn) fn(p, now - st.start, DURATION[act]);

    // joints ease to the pose; the robot's own position and turns are exact
    const c = st.cur;
    const k = 1 - Math.exp(-(act === 'robot' ? 26 : 15) * Math.min(dt, 0.05));
    for (const key of ['lean', 'pitch', 'bx', 'byaw', 'hx', 'hy', 'hz', 'arx', 'arz', 'alx', 'alz', 'llx', 'lrx', 'llz', 'lrz']) {
      c[key] += (p[key] - c[key]) * k;
    }

    root.current.position.set(p.x, p.y, 0);
    root.current.rotation.y = p.yaw;
    root.current.scale.set(2 - p.squash, p.squash, 2 - p.squash);
    flip.current.rotation.set(p.flipX, 0, p.flipZ);
    upper.current.rotation.set(c.pitch, c.byaw, c.lean);
    upper.current.position.x = c.bx;
    head.current.rotation.set(c.hx, c.hy, c.hz);
    armR.current.rotation.set(c.arx, 0, c.arz);
    armL.current.rotation.set(c.alx, 0, c.alz);
    legR.current.rotation.set(c.lrx, 0, c.lrz);
    legL.current.rotation.set(c.llx, 0, c.llz);

    const lift = Math.max(0, p.y);
    shadow.current.position.x = p.x;
    shadow.current.scale.setScalar(1 / (1 + lift * 0.9));
    mat.shadow.opacity = 0.4 / (1 + lift * 1.5);

    // face
    const blink = now % 4.3 < 0.12 ? 0.1 : 1;
    eyes.current.scale.y = blink;
    if (bars.current) {
      bars.current.children.forEach((b, i) => {
        b.scale.y = 0.35 + 0.65 * Math.abs(Math.sin(now * 9 + i * 1.3));
      });
    }
    const glow = 0.75 + 0.25 * Math.sin(now * (act === 'dj' ? 20 : 3));
    ears.current.children.forEach((e) => e.scale.setScalar(glow));
  });

  const is = (m) => mood === m;

  return (
    <>
      <mesh ref={shadow} rotation-x={-Math.PI / 2} position-y={0.01} material={mat.shadow}>
        <circleGeometry args={[0.62, 32]} />
      </mesh>

      <group ref={root}>
        {/* flips turn around the middle of the body */}
        <group ref={flip} position-y={1.15}>
          <group position-y={-1.15}>
            {/* legs */}
            {[
              [legL, -0.2],
              [legR, 0.2],
            ].map(([ref, x]) => (
              <group key={x} ref={ref} position={[x, 0.5, 0]}>
                <mesh position-y={-0.2} material={mat.dark}>
                  <capsuleGeometry args={[0.12, 0.22, 6, 14]} />
                </mesh>
                <mesh position={[0, -0.4, 0.06]} scale={[1, 0.62, 1.35]} material={mat.shell}>
                  <sphereGeometry args={[0.17, 20, 14]} />
                </mesh>
              </group>
            ))}

            <group ref={upper} position-y={0.45}>
              {/* body */}
              <mesh position-y={0.36} scale={[1, 1.02, 0.86]} material={mat.shell}>
                <sphereGeometry args={[0.47, 32, 24]} />
              </mesh>
              <mesh position={[0, 0.33, 0.3]} scale={[1, 0.72, 0.4]} material={mat.dark}>
                <sphereGeometry args={[0.28, 24, 16]} />
              </mesh>
              <mesh position={[0, 0.33, 0.4]} material={mat.blue}>
                <sphereGeometry args={[0.075, 16, 12]} />
              </mesh>
              {/* backpack, so the back reads when it turns */}
              <mesh position={[0, 0.4, -0.36]} material={mat.dark}>
                <capsuleGeometry args={[0.17, 0.2, 6, 14]} />
              </mesh>
              <mesh position={[0, 0.5, -0.53]} material={mat.blue}>
                <sphereGeometry args={[0.045, 12, 10]} />
              </mesh>

              {/* scarf */}
              <mesh position-y={0.73} rotation-x={Math.PI / 2} scale={[1, 0.9, 1]} material={mat.scarf}>
                <torusGeometry args={[0.34, 0.1, 14, 32]} />
              </mesh>
              <mesh position={[0.26, 0.52, 0.36]} rotation={[0.25, 0, -0.3]} material={mat.scarf}>
                <boxGeometry args={[0.17, 0.34, 0.06]} />
              </mesh>

              {/* arms */}
              {[
                [armL, -0.54],
                [armR, 0.54],
              ].map(([ref, x]) => (
                <group key={x} ref={ref} position={[x, 0.6, 0]}>
                  <mesh position-y={-0.22} material={mat.shell}>
                    <capsuleGeometry args={[0.105, 0.26, 6, 14]} />
                  </mesh>
                  <mesh position-y={-0.47} material={mat.dark}>
                    <sphereGeometry args={[0.125, 18, 14]} />
                  </mesh>
                </group>
              ))}

              {/* head */}
              <group ref={head} position-y={0.78}>
                <mesh position-y={0.64} scale={[1.02, 0.92, 0.95]} material={mat.shell}>
                  <sphereGeometry args={[0.7, 40, 30]} />
                </mesh>
                <mesh position={[0, 0.6, 0.34]} scale={[0.56, 0.36, 0.4]} material={mat.visor}>
                  <sphereGeometry args={[1, 40, 28]} />
                </mesh>
                {/* headphone band and cups */}
                <mesh position-y={0.64} scale={[1, 0.96, 1]} material={mat.shell}>
                  <torusGeometry args={[0.74, 0.055, 10, 40, Math.PI]} />
                </mesh>
                {[-1, 1].map((s) => (
                  <mesh key={s} position={[s * 0.72, 0.6, 0]} rotation-z={Math.PI / 2} material={mat.shell}>
                    <cylinderGeometry args={[0.19, 0.19, 0.16, 28]} />
                  </mesh>
                ))}
                <group ref={ears}>
                  {[-1, 1].map((s) => (
                    <mesh key={s} position={[s * 0.79, 0.6, 0]} rotation-z={Math.PI / 2} material={mat.blue}>
                      <cylinderGeometry args={[0.11, 0.11, 0.06, 24]} />
                    </mesh>
                  ))}
                </group>
                {/* antenna and a rear light */}
                <mesh position={[0, 1.34, 0]} material={mat.dark}>
                  <cylinderGeometry args={[0.02, 0.02, 0.16, 8]} />
                </mesh>
                <mesh position={[0, 1.45, 0]} material={mat.blue}>
                  <sphereGeometry args={[0.05, 12, 10]} />
                </mesh>
                <mesh position={[0, 0.62, -0.665]} scale={[1, 0.45, 0.3]} material={mat.eye}>
                  <sphereGeometry args={[0.16, 16, 10]} />
                </mesh>

                {/* face: one expression at a time */}
                <group position={[0, 0.6, 0]}>
                  <group ref={eyes} visible={!mood}>
                    {[-1, 1].map((s) => (
                      <mesh key={s} position={[s * 0.2, 0, 0.72]} scale={[1, 1, 0.4]} material={mat.eye}>
                        <capsuleGeometry args={[0.07, 0.13, 6, 14]} />
                      </mesh>
                    ))}
                  </group>
                  <group visible={is('happy') || is('wink')}>
                    <mesh position={[-0.2, -0.05, 0.72]} material={mat.eye}>
                      <torusGeometry args={[0.095, 0.034, 8, 18, Math.PI]} />
                    </mesh>
                    <mesh position={[0.2, -0.05, 0.72]} visible={is('happy')} material={mat.eye}>
                      <torusGeometry args={[0.095, 0.034, 8, 18, Math.PI]} />
                    </mesh>
                    <mesh position={[0.2, 0, 0.72]} scale={[1, 1, 0.4]} visible={is('wink')} material={mat.eye}>
                      <capsuleGeometry args={[0.07, 0.13, 6, 14]} />
                    </mesh>
                  </group>
                  <group visible={is('sleep')}>
                    {[-1, 1].map((s) => (
                      <mesh key={s} position={[s * 0.2, -0.03, 0.72]} material={mat.eye}>
                        <boxGeometry args={[0.2, 0.04, 0.03]} />
                      </mesh>
                    ))}
                  </group>
                  <group visible={is('wow')}>
                    {[-1, 1].map((s) => (
                      <mesh key={s} position={[s * 0.2, 0, 0.71]} scale={[1, 1, 0.35]} material={mat.eye}>
                        <sphereGeometry args={[0.12, 20, 14]} />
                      </mesh>
                    ))}
                  </group>
                  {/* shades */}
                  <group visible={is('cool')} position-z={0.74}>
                    <mesh position-y={0.07} material={mat.eye}>
                      <boxGeometry args={[0.66, 0.05, 0.04]} />
                    </mesh>
                    {[-1, 1].map((s) => (
                      <mesh key={s} position={[s * 0.18, -0.01, -0.01]} material={mat.eye}>
                        <boxGeometry args={[0.25, 0.17, 0.04]} />
                      </mesh>
                    ))}
                  </group>
                  {/* equaliser */}
                  <group ref={bars} visible={is('talk')} position-z={0.74}>
                    {[-2, -1, 0, 1, 2].map((i) => (
                      <mesh key={i} position-x={i * 0.105} material={mat.eye}>
                        <boxGeometry args={[0.055, 0.26, 0.03]} />
                      </mesh>
                    ))}
                  </group>
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </>
  );
}

export default function Bot3D(props) {
  return (
    <Canvas
      flat
      dpr={[1, 2]}
      gl={{ alpha: true, antialias: true }}
      camera={{ manual: true, near: 1, far: 40 }}
      style={{ pointerEvents: 'none' }}
    >
      <Rig />
      <hemisphereLight args={['#ffffff', '#4a3fc0', 1.05]} />
      <directionalLight position={[-4, 6, 7]} intensity={1.7} />
      <directionalLight position={[5, 3, -6]} intensity={2.2} color="#9a7bff" />
      <pointLight position={[0, 0.4, 3]} intensity={3} color="#4d8dff" distance={6} />
      <Robot {...props} />
    </Canvas>
  );
}
