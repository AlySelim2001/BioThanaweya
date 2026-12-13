import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import { Capacitor } from '@capacitor/core';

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

/** True when running inside the native Android WebView shell (custom MainActivity). */
function isAndroidWebView(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const bridge =
    typeof window !== 'undefined'
      ? (window as unknown as { BioThanaweyaNative?: { isNativeAndroid?: () => boolean } }).BioThanaweyaNative
      : undefined;
  if (bridge && typeof bridge.isNativeAndroid === 'function') {
    try {
      if (bridge.isNativeAndroid() === true) return true;
    } catch {
      // Ignore bridge failures and fall back to UA sniffing.
    }
  }
  return /Android/i.test(ua) && /wv\b/i.test(ua);
}

/** Heuristic for constrained / low-power devices where WebGL is risky. */
function isLowPowerDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const cores = navigator.hardwareConcurrency;
  const memory = (navigator as unknown as { deviceMemory?: number }).deviceMemory;
  if (typeof cores === 'number' && cores <= 4) return true;
  if (typeof memory === 'number' && memory <= 4) return true;
  if (typeof window !== 'undefined' && window.innerWidth < 768) return true;
  return false;
}

/** Neon DNA-style particle cloud */
const DnaParticleCloud = ({ animate, count }: { animate: boolean; count: number }) => {
  const groupRef = useRef<THREE.Group>(null);

  const { positions, colors } = useMemo(() => {
    const safeCount = Math.max(0, Math.floor(count));
    const positions = new Float32Array(safeCount * 3);
    const colors = new Float32Array(safeCount * 3);

    const cyan = new THREE.Color(0x06b6d4);
    const emerald = new THREE.Color(0x10b981);
    const mixedColor = new THREE.Color();

    for (let i = 0; i < safeCount; i++) {
      const theta = (i / Math.max(safeCount, 1)) * Math.PI * 2;
      const radius = 1 + (i / Math.max(safeCount, 1)) * 2;
      const height = (Math.sin(i * 0.3) + 1) * 1.5 - 1.5;
      const mix = (Math.cos(i * 0.2) + 1) / 2;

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

  if (count <= 0) return null;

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
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handler = () => setIsVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', handler);
    return () => document.removeEventListener('visibilitychange', handler);
  }, []);

  // Never render the WebGL layer on native platforms or inside the Android WebView
  // shell: there it is the main source of compositor block/pixel corruption.
  if (Capacitor.isNativePlatform()) return null;
  if (isAndroidWebView()) return null;
  if (contextLost) return null;

  const isSmallViewport =
    typeof window !== 'undefined' && window.innerWidth < 768;
  const lowPower = isLowPowerDevice();
  const particleBudget = lowPower
    ? 200
    : isSmallViewport
      ? 320
      : 800;

  const frameloop = !isVisible
    ? 'never'
    : reduceMotion
      ? 'demand'
      : lowPower
        ? 'demand'
        : 'always';

  const dprMax = lowPower ? 1 : 1.25;

  return (
    <WebGLBoundary>
      <Canvas
        aria-hidden="true"
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const handleLost = (event: Event) => {
            event.preventDefault();
            setContextLost(true);
          };
          const handleRestored = () => {
            setContextLost(false);
          };
          canvas.addEventListener('webglcontextlost', handleLost, false);
          canvas.addEventListener('webglcontextrestored', handleRestored, false);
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
        dpr={[1, dprMax]}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: 'low-power',
          preserveDrawingBuffer: false,
        }}
        frameloop={frameloop}
        shadows={false}
        camera={{ position: [0, 0, 6], fov: 60 }}
      >
        <DnaParticleCloud animate={isVisible && !reduceMotion} count={particleBudget} />
      </Canvas>
    </WebGLBoundary>
  );
};
