'use client';

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { store } from '../store.js';
import World from '../world/World.jsx';

export default function Scene({ eventSource }) {
  return (
    <Canvas
      eventSource={eventSource}
      eventPrefix="client"
      dpr={[1, 2]}
      gl={{ antialias: false, powerPreference: 'high-performance', alpha: false }}
      camera={{ fov: store.mobile ? 54 : 40, near: 0.1, far: 420, position: [0, 0, 8] }}
      onCreated={() => requestAnimationFrame(() => (store.sceneReady = true))}
    >
      <World />
    </Canvas>
  );
}
