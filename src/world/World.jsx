import React, { Suspense, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom, Noise, Vignette, SMAA } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { store } from '../store.js';
import { sample } from '../timeline.js';
import Hero from './Hero.jsx';
import Gate from './Gate.jsx';
import Gallery from './Gallery.jsx';
import Constellation from './Constellation.jsx';
import Towers from './Towers.jsx';
import Corridor from './Corridor.jsx';
import CertOrbit from './CertOrbit.jsx';
import Horizon from './Horizon.jsx';
import { Floor, Dust, GroundMist } from './Environment.jsx';

function CameraRig() {
  const { camera } = useThree();
  const P = useMemo(() => new THREE.Vector3(), []);
  const Lk = useMemo(() => new THREE.Vector3(), []);
  const roll = useMemo(() => ({ v: 0 }), []);
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.05);
    store.off += (store.target - store.off) * (1 - Math.exp(-d * 4.2));
    store.smouse.x += (store.mouse.x - store.smouse.x) * (1 - Math.exp(-d * 3));
    store.smouse.y += (store.mouse.y - store.smouse.y) * (1 - Math.exp(-d * 3));
    const info = sample(store.tl, store.off, P, Lk);
    // parallax
    P.x += store.smouse.x * 0.35;
    P.y += -store.smouse.y * 0.18;
    camera.position.copy(P);
    // bank into lateral moves
    const targetRoll = info.travel ? Math.sin(info.t * Math.PI) * 0.06 * -info.dir : 0;
    roll.v += (targetRoll - roll.v) * (1 - Math.exp(-d * 3));
    camera.up.set(Math.sin(roll.v), Math.cos(roll.v), 0);
    camera.lookAt(Lk);
  });
  return null;
}

/*
 * Warm-up pass, hidden behind the preloader: fly the camera through the whole journey once.
 * Every section's materials, light setups, textures and buffers get compiled and uploaded now,
 * so scrolling later never freezes on a first-time shader compile.
 */
function Warmup() {
  useEffect(() => {
    let alive = true;
    const nextFrame = () => new Promise((r) => requestAnimationFrame(r));
    (async () => {
      const t0 = performance.now();
      while (alive && !store.ready && performance.now() - t0 < 3000) await nextFrame(); // hero particles
      store.warming = true;
      const steps = store.mobile ? 72 : 110; // fine enough to land inside every section's light setup
      for (let i = 0; i <= steps && alive && !store.introDone; i++) {
        store.off = store.target = i / steps;
        store.warmP = i / steps;
        await nextFrame();
      }
      store.off = store.target = 0;
      store.warming = false;
      store.warmP = 1;
      await nextFrame();
      await nextFrame();
      if (alive) store.sceneReady = true;
    })();
    return () => {
      alive = false;
      store.warming = false;
    };
  }, []);
  return null;
}

export default function World() {
  const mobile = store.mobile;
  return (
    <>
      <color attach="background" args={['#09090a']} />
      <fogExp2 attach="fog" args={['#09090a', 0.042]} />
      <ambientLight intensity={0.18} />
      <hemisphereLight args={['#c9c9d2', '#050505', 0.35]} />
      <CameraRig />
      <Warmup />
      <Suspense fallback={null}>
        <Hero />
      </Suspense>
      <Gate />
      <Gallery />
      <Constellation />
      <Towers />
      <Corridor />
      <CertOrbit />
      <Horizon />
      <Floor />
      <Dust />
      <GroundMist />
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={mobile ? 0.8 : 1.05} luminanceThreshold={0.62} luminanceSmoothing={0.25} radius={0.75} />
        <Noise opacity={0.16} blendFunction={BlendFunction.OVERLAY} />
        <Vignette offset={0.25} darkness={0.75} />
        <SMAA />
      </EffectComposer>
    </>
  );
}
