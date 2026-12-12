'use client';

import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { store } from '../store.js';
import World from '../world/World.jsx';

// Above ~1.5x the extra pixels are invisible behind bloom + SMAA, but cost up to 1.8x the GPU time.
const MAX_DPR = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1, 1.5);

export default function Scene({ eventSource }) {
  const [dpr, setDpr] = useState(MAX_DPR);
  return (
    <Canvas
      eventSource={eventSource}
      eventPrefix="client"
      dpr={dpr}
      gl={{ antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false }}
      camera={{ fov: store.mobile ? 54 : 40, near: 0.1, far: 420, position: [0, 0, 8] }}
    >
      {/* Slow device? Render fewer pixels instead of dropping frames; restore when it recovers. */}
      <PerformanceMonitor
        flipflops={4}
        onDecline={() => setDpr((d) => Math.max(1, +(d - 0.25).toFixed(2)))}
        onIncline={() => setDpr((d) => Math.min(MAX_DPR, +(d + 0.25).toFixed(2)))}
        onFallback={() => setDpr(1)}
      />
      <World />
    </Canvas>
  );
}
