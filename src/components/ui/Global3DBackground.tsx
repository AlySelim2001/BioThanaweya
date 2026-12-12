import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import { Capacitor } from '@capacitor/core';

const particleCount = 800;

/** A background must never take the app down when WebGL is unavailable. */
class WebGLBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Neon DNA-style particle cloud */
const DnaParticleCloud = ({ animate, count }: { animate: boolean; count: number }) => {
  const groupRef = useRef<THREE.Group>(null);

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const cyan = new THREE.Color(0x06b6d4);
    const emerald = new THREE.Color(0x10b981);
    const mixedColor = new THREE.Color();

    for (let i = 0; i < count; i++) {
      // Create rotating DNA-inspired spiral structure
      const theta = (i / particleCount) * Math.PI * 2;
      const radius = 1 + (i / particleCount) * 2;
      // Offset by half the height range so the cloud is centred in the viewport
      const height = (Math.sin(i * 0.3) + 1) * 1.5 - 1.5;
      const mix = (Math.cos(i * 0.2) + 1) / 2; // 0 to 1

      // Neon Cyan: #06b6d4, Neon Green: #10b981
      mixedColor.copy(cyan).lerp(emerald, mix);

      positions[i * 3 + 0] = radius * Math.cos(theta) * Math.cos(i * 0.1);
      positions[i * 3 + 1] = height;
      positions[i * 3 + 2] = radius * Math.sin(theta) * Math.cos(i * 0.1);

      colors[i * 3 + 0] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;
    }

    return { positions, colors };
  }, [count]);

  useFrame((_, delta) => {
    if (animate && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.08;
    }
  });

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.08}
          sizeAttenuation
          transparent
          opacity={0.9}
          vertexColors
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};

export const Global3DBackground = () => {
  const reduceMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handler = () => setIsVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, []);

  if (Capacitor.isNativePlatform()) return null;

  // Scope the particle budget to the viewport so low-power / small screens
  // do less GPU work. Native shells already return null above.
  const isSmallViewport =
    typeof window !== 'undefined' && window.innerWidth < 768;
  const particleBudget = isSmallViewport ? 320 : 800;

  const frameloop = !isVisible
    ? 'never'
    : reduceMotion
      ? 'demand'
      : 'always';

  return (
    <WebGLBoundary>
      <Canvas
        aria-hidden="true"
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          canvas.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
          }, false);
        }}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          zIndex: -1,
          pointerEvents: 'none',
        }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
        frameloop={frameloop}
        shadows={false}
        camera={{ position: [0, 0, 6], fov: 60 }}
      >
        <DnaParticleCloud animate={isVisible && !reduceMotion} count={particleBudget} />
      </Canvas>
    </WebGLBoundary>
  );
};