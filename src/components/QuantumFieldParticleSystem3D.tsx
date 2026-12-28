import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import { 
  Eye, RotateCcw, Zap, Sparkles, Orbit, 
  Layers, Waves, Activity, Disc, Compass, Maximize2 
} from 'lucide-react';
import { BrainwaveBand } from './QuantumFieldResonator';

export type QuantumFieldTopology = 'torus' | 'bloch_sphere' | 'dual_helix' | 'schumann_wave';

export interface ParticleSystemTelemetry {
  particleCount: number;
  kineticEnergy: number; // 0 - 100
  expansionRadius: number; // average spread
  vortexSpeed: number; // relative angular speed
  turbulence: number; // 0 - 1
  singularityPulse: number; // 0 - 1
  isPurging: boolean;
  topology: QuantumFieldTopology;
}

export interface QuantumFieldParticleSystem3DProps {
  // Quantum Field Audio & Resonance Data
  binauralHz: number;
  currentBand: BrainwaveBand;
  selectedCarrier: number;
  isPlaying: boolean;

  // Spatial & Gyro Steering Data
  effectivePitch: number; // Degrees -60 to +60
  effectiveRoll: number;  // Degrees -45 to +45
  rawYaw: number;         // Degrees 0 to 360

  // Coherence & Physical Data
  hemisphericCoherence: number; // 50 - 100%
  stillnessCoherence: number;   // 0 - 100%
  jitter: number;               // m/s^2
  isPurgingField: boolean;      // Shake purge event

  // Density Tier & Topology Controls
  selectedDensity?: 'sparse' | 'standard' | 'dense' | 'ultra';
  onSelectDensity?: (tier: 'sparse' | 'standard' | 'dense' | 'ultra') => void;
  topology?: QuantumFieldTopology;
  onSelectTopology?: (topology: QuantumFieldTopology) => void;

  // Steering Mode & Virtual Drag
  steeringMode?: 'sensor' | 'virtual' | 'autopilot';
  onVirtualSteer?: (pitch: number, roll: number) => void;

  // Real-time Sonification & Telemetry callback
  onTelemetryUpdate?: (telemetry: ParticleSystemTelemetry) => void;

  // Interactive controls
  className?: string;
  onInteracted?: () => void;
}

// Helper: Generate circular glow texture for particles procedurally
function createParticleTexture(): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.85)');
    gradient.addColorStop(0.45, 'rgba(255, 255, 255, 0.4)');
    gradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.12)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export const QuantumFieldParticleSystem3D: React.FC<QuantumFieldParticleSystem3DProps> = ({
  binauralHz,
  currentBand,
  selectedCarrier,
  isPlaying,
  effectivePitch,
  effectiveRoll,
  rawYaw,
  hemisphericCoherence,
  stillnessCoherence,
  jitter,
  isPurgingField,
  selectedDensity,
  onSelectDensity,
  topology: externalTopology,
  onSelectTopology,
  steeringMode = 'sensor',
  onVirtualSteer,
  onTelemetryUpdate,
  className = '',
  onInteracted
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onTelemetryUpdateRef = useRef(onTelemetryUpdate);
  onTelemetryUpdateRef.current = onTelemetryUpdate;
  const frameCountRef = useRef(0);

  // Selected visual topology for the field (controlled or internal)
  const [internalTopology, setInternalTopology] = useState<QuantumFieldTopology>('torus');
  const topology = externalTopology ?? internalTopology;
  const setTopology = (newTop: QuantumFieldTopology) => {
    setInternalTopology(newTop);
    if (onSelectTopology) onSelectTopology(newTop);
  };

  const [cameraAutoRotate, setCameraAutoRotate] = useState(true);
  const [dragMode, setDragMode] = useState<'orbit' | 'steer'>(steeringMode === 'virtual' ? 'steer' : 'orbit');

  // Sync dragMode when steeringMode changes
  useEffect(() => {
    if (steeringMode === 'virtual') {
      setDragMode('steer');
    }
  }, [steeringMode]);

  // References to Three.js instances to avoid re-creating scene
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const particleGeometryRef = useRef<THREE.BufferGeometry | null>(null);
  const particleMaterialRef = useRef<THREE.PointsMaterial | null>(null);
  const singularityMeshRef = useRef<THREE.Mesh | null>(null);
  const fluxRingsGroupRef = useRef<THREE.Group | null>(null);
  const fieldOrientationGroupRef = useRef<THREE.Group | null>(null);

  // Particle data buffers
  const originalPositionsRef = useRef<Float32Array | null>(null);
  const currentPositionsRef = useRef<Float32Array | null>(null);
  const velocitiesRef = useRef<Float32Array | null>(null);
  const phasesRef = useRef<Float32Array | null>(null);
  const hemisphereIndicesRef = useRef<Float32Array | null>(null); // 0 = left, 1 = right, 0.5 = bridge

  // Mouse / Touch orbit interaction state
  const isPointerDownRef = useRef(false);
  const pointerStartRef = useRef({ x: 0, y: 0 });
  const cameraOrbitRef = useRef({ theta: 0, phi: Math.PI / 4, radius: 26 });
  const targetOrbitRef = useRef({ theta: 0, phi: Math.PI / 4, radius: 26 });

  // Animation frame and timing references
  const animFrameIdRef = useRef<number | null>(null);
  const clockRef = useRef(new THREE.Clock());
  const purgeShockwaveRef = useRef(0);

  // Particle count based on selected density tier
  const densityTier = selectedDensity ?? 'standard';
  const particleCount = useMemo(() => {
    switch (densityTier) {
      case 'sparse': return 1400;
      case 'standard': return 2400;
      case 'dense': return 3600;
      case 'ultra': return 5000;
      default: return 2400;
    }
  }, [densityTier]);

  // -----------------------------------------------------------------
  // 1. GENERATE TOPOLOGICAL TARGET POSITIONS
  // -----------------------------------------------------------------
  const generatePositionsForTopology = useCallback((top: QuantumFieldTopology, count: number) => {
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const hemispheres = new Float32Array(count);

    const goldenRatio = (1 + Math.sqrt(5)) / 2;

    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      phases[i] = Math.random() * Math.PI * 2;
      
      // Assign hemisphere: first half left (0), second half right (1)
      const isLeft = i < count / 2;
      hemispheres[i] = isLeft ? 0 : 1;

      if (top === 'torus') {
        // Quantum Torus Flux (North-to-South vortex recirculation)
        const u = Math.random() * Math.PI * 2;
        const v = Math.random() * Math.PI * 2;
        const majorR = 9.5;
        const minorR = 3.8 + (Math.random() - 0.5) * 1.5;

        // Torus coordinate equations
        positions[idx] = (majorR + minorR * Math.cos(v)) * Math.cos(u);
        positions[idx + 1] = minorR * Math.sin(v) * 1.4; // Slightly elongated vertically
        positions[idx + 2] = (majorR + minorR * Math.cos(v)) * Math.sin(u);

      } else if (top === 'bloch_sphere') {
        // Quantum Bloch Sphere (Fibonacci spherical distribution with inner quantum core)
        const isCore = i < count * 0.25;
        const radius = isCore ? 3.5 * Math.cbrt(Math.random()) : 10.5 + (Math.random() - 0.5) * 1.8;

        const theta = 2 * Math.PI * i / goldenRatio;
        const phi = Math.acos(1 - 2 * (i + 0.5) / count);

        positions[idx] = radius * Math.sin(phi) * Math.cos(theta);
        positions[idx + 1] = radius * Math.cos(phi);
        positions[idx + 2] = radius * Math.sin(phi) * Math.sin(theta);

      } else if (top === 'dual_helix') {
        // Dual Coherence Helices (Left and Right hemispheric channels)
        const t = (i / count) * Math.PI * 8 - Math.PI * 4; // Height span
        const helixRadius = 7.0 + Math.sin(t * 0.4) * 2.0;
        const sign = isLeft ? 1 : -1;
        const phaseOffset = isLeft ? 0 : Math.PI;

        const angle = t * 1.5 + phaseOffset;
        const dispersion = (Math.random() - 0.5) * 1.4;

        positions[idx] = Math.cos(angle) * (helixRadius + dispersion) + (sign * 1.2);
        positions[idx + 1] = t * 1.8;
        positions[idx + 2] = Math.sin(angle) * (helixRadius + dispersion);

      } else {
        // Schumann Wavefield (Concentric resonant wave shells)
        const shell = (i % 6) + 1;
        const shellRadius = shell * 2.2 + (Math.random() - 0.5) * 0.8;
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.5) * Math.PI * 0.85;

        positions[idx] = shellRadius * Math.cos(phi) * Math.cos(theta);
        positions[idx + 1] = shellRadius * Math.sin(phi) * 0.65;
        positions[idx + 2] = shellRadius * Math.cos(phi) * Math.sin(theta);
      }
    }

    return { positions, phases, hemispheres };
  }, []);

  // -----------------------------------------------------------------
  // 2. INITIALIZE THREE.JS SCENE, CAMERA, LIGHTS, RENDERER
  // -----------------------------------------------------------------
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 380;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 1000);
    camera.position.set(0, 4, 26);
    cameraRef.current = camera;

    // 3. Renderer with high performance & transparency
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;

    // 4. Master Orientation Group (Oriented by gyro Pitch, Roll, Yaw)
    const orientationGroup = new THREE.Group();
    scene.add(orientationGroup);
    fieldOrientationGroupRef.current = orientationGroup;

    // 5. Central Singularity Core (Zero-Point Field Node)
    const singularityGeo = new THREE.SphereGeometry(1.4, 24, 24);
    const singularityMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(currentBand.color),
      wireframe: true,
      transparent: true,
      opacity: 0.75
    });
    const singularityMesh = new THREE.Mesh(singularityGeo, singularityMat);
    orientationGroup.add(singularityMesh);
    singularityMeshRef.current = singularityMesh;

    // 6. Magnetic Flux Rings Group
    const fluxRingsGroup = new THREE.Group();
    orientationGroup.add(fluxRingsGroup);
    fluxRingsGroupRef.current = fluxRingsGroup;

    // Create 3 concentric orbital resonant rings
    for (let r = 0; r < 3; r++) {
      const ringGeo = new THREE.RingGeometry(6 + r * 3.5, 6.08 + r * 3.5, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(r === 1 ? '#f59e0b' : currentBand.color),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.28 - r * 0.06
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2 + (r * 0.2);
      ringMesh.rotation.y = r * 0.35;
      fluxRingsGroup.add(ringMesh);
    }

    // 7. Initialize 3D Quantum Particles
    const { positions, phases, hemispheres } = generatePositionsForTopology(topology, particleCount);
    originalPositionsRef.current = new Float32Array(positions);
    currentPositionsRef.current = new Float32Array(positions);
    velocitiesRef.current = new Float32Array(particleCount * 3);
    phasesRef.current = phases;
    hemisphereIndicesRef.current = hemispheres;

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(currentPositionsRef.current, 3));

    // Color buffer: Left hemisphere (cyan/sky), Right hemisphere (violet/magenta), Core (currentBand)
    const colors = new Float32Array(particleCount * 3);
    const baseColor = new THREE.Color(currentBand.color);
    const leftColor = new THREE.Color('#38bdf8'); // Cyan
    const rightColor = new THREE.Color('#c084fc'); // Violet

    for (let i = 0; i < particleCount; i++) {
      const isLeft = hemispheres[i] === 0;
      const col = isLeft ? leftColor : rightColor;
      // Blend 35% with currentBand color for harmony
      const blended = col.clone().lerp(baseColor, 0.45);
      colors[i * 3] = blended.r;
      colors[i * 3 + 1] = blended.g;
      colors[i * 3 + 2] = blended.b;
    }
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    particleGeometryRef.current = particleGeometry;

    // Particle Material with additive glow blending
    const texture = createParticleTexture();
    const particleMaterial = new THREE.PointsMaterial({
      size: 1.15,
      map: texture,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    particleMaterialRef.current = particleMaterial;

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    orientationGroup.add(particles);
    particlesRef.current = particles;

    // 8. Resize Observer to auto-adapt container size dynamically
    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width: newW, height: newH } = entry.contentRect;
        if (newW > 0 && newH > 0 && cameraRef.current && rendererRef.current) {
          cameraRef.current.aspect = newW / newH;
          cameraRef.current.updateProjectionMatrix();
          rendererRef.current.setSize(newW, newH);
        }
      }
    });
    resizeObserver.observe(container);

    // Cleanup on unmount
    return () => {
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
      resizeObserver.disconnect();
      singularityGeo.dispose();
      singularityMat.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      texture.dispose();
      renderer.dispose();
    };
  }, [topology, particleCount, generatePositionsForTopology]);

  // -----------------------------------------------------------------
  // 3. COLOR PALETTE UPDATE ON BRAINWAVE BAND CHANGE
  // -----------------------------------------------------------------
  useEffect(() => {
    if (!particleGeometryRef.current) return;
    const colorsAttr = particleGeometryRef.current.getAttribute('color') as THREE.BufferAttribute;
    if (!colorsAttr) return;

    const baseColor = new THREE.Color(currentBand.color);
    const leftColor = new THREE.Color('#38bdf8');
    const rightColor = new THREE.Color('#c084fc');
    const hemispheres = hemisphereIndicesRef.current;

    for (let i = 0; i < particleCount; i++) {
      const isLeft = hemispheres ? hemispheres[i] === 0 : i % 2 === 0;
      const targetCol = isLeft ? leftColor : rightColor;
      const blended = targetCol.clone().lerp(baseColor, 0.45);
      colorsAttr.setXYZ(i, blended.r, blended.g, blended.b);
    }
    colorsAttr.needsUpdate = true;

    if (singularityMeshRef.current) {
      const mat = singularityMeshRef.current.material as THREE.MeshBasicMaterial;
      if (mat) {
        mat.color = baseColor;
      }
    }
  }, [currentBand, particleCount]);

  // -----------------------------------------------------------------
  // 4. PURGE SHOCKWAVE TRIGGER (ON SHAKE OR PURGE BUTTON)
  // -----------------------------------------------------------------
  useEffect(() => {
    if (isPurgingField) {
      purgeShockwaveRef.current = 1.0;
    }
  }, [isPurgingField]);

  // -----------------------------------------------------------------
  // 5. MAIN RENDER & PHYSICS LOOP (QUANTUM FIELD DYNAMICS)
  // -----------------------------------------------------------------
  useEffect(() => {
    let animId: number;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      const delta = clockRef.current.getDelta();
      const time = clockRef.current.getElapsedTime();

      // 1. UPDATE GYRO PHYSICAL ORIENTATION ON THREE.JS GROUP
      if (fieldOrientationGroupRef.current) {
        const targetRotX = (-effectivePitch * Math.PI) / 180;
        const targetRotZ = (-effectiveRoll * Math.PI) / 180;
        const targetRotY = (rawYaw * Math.PI) / 180;

        // Smoothly slerp orientation to prevent sudden jumps
        fieldOrientationGroupRef.current.rotation.x += (targetRotX - fieldOrientationGroupRef.current.rotation.x) * 0.12;
        fieldOrientationGroupRef.current.rotation.z += (targetRotZ - fieldOrientationGroupRef.current.rotation.z) * 0.12;
        fieldOrientationGroupRef.current.rotation.y += (targetRotY - fieldOrientationGroupRef.current.rotation.y) * 0.08;
      }

      // 2. CAMERA ORBIT & AUTO-ROTATION
      if (cameraRef.current) {
        if (cameraAutoRotate && !isPointerDownRef.current) {
          targetOrbitRef.current.theta += delta * 0.28;
        }

        // Smooth damp camera orbit angles
        cameraOrbitRef.current.theta += (targetOrbitRef.current.theta - cameraOrbitRef.current.theta) * 0.08;
        cameraOrbitRef.current.phi += (targetOrbitRef.current.phi - cameraOrbitRef.current.phi) * 0.08;
        cameraOrbitRef.current.radius += (targetOrbitRef.current.radius - cameraOrbitRef.current.radius) * 0.08;

        const { theta, phi, radius } = cameraOrbitRef.current;
        const camX = radius * Math.sin(phi) * Math.sin(theta);
        const camY = radius * Math.cos(phi);
        const camZ = radius * Math.sin(phi) * Math.cos(theta);

        cameraRef.current.position.set(camX, camY, camZ);
        cameraRef.current.lookAt(0, 0, 0);
      }

      // 3. SINGULARITY CORE & FLUX RINGS ANIMATION
      if (singularityMeshRef.current) {
        // Core pulses at the exact frequency of the Binaural Beat!
        const beatFrequencyHz = Math.max(0.5, binauralHz);
        const pulseSpeed = isPlaying ? beatFrequencyHz * 2 * Math.PI : 1.2;
        const pulseScale = 1.0 + Math.sin(time * pulseSpeed) * 0.22;
        singularityMeshRef.current.scale.set(pulseScale, pulseScale, pulseScale);
        singularityMeshRef.current.rotation.y += delta * (0.8 + beatFrequencyHz * 0.05);
        singularityMeshRef.current.rotation.x += delta * 0.4;
      }

      if (fluxRingsGroupRef.current) {
        fluxRingsGroupRef.current.rotation.y += delta * 0.2;
        fluxRingsGroupRef.current.rotation.z = Math.sin(time * 0.5) * 0.15;
      }

      // Field velocity and excitation based on Binaural Hz, Carrier Hz, and Stillness
      const speedMultiplier = isPlaying ? 0.45 + (binauralHz / 25) * 0.8 : 0.2;
      const coherenceRatio = hemisphericCoherence / 100; // 0.5 to 1.0
      const stillnessRatio = stillnessCoherence / 100;   // 0.0 to 1.0
      const turbulence = (1 - stillnessRatio) * 0.4 + jitter * 0.08;

      // 4. PARTICLE PHYSICS SIMULATION (TANGIBLE QUANTUM FIELD FLUX)
      if (
        particleGeometryRef.current &&
        originalPositionsRef.current &&
        currentPositionsRef.current &&
        phasesRef.current
      ) {
        const positions = currentPositionsRef.current;
        const originals = originalPositionsRef.current;
        const phases = phasesRef.current;
        const hemispheres = hemisphereIndicesRef.current;

        // Decay purge shockwave
        if (purgeShockwaveRef.current > 0.01) {
          purgeShockwaveRef.current *= 0.93;
        } else {
          purgeShockwaveRef.current = 0;
        }

        const shockwaveMag = purgeShockwaveRef.current * 18.0;

        for (let i = 0; i < particleCount; i++) {
          const idx = i * 3;
          const origX = originals[idx];
          const origY = originals[idx + 1];
          const origZ = originals[idx + 2];
          const pPhase = phases[i];
          const isLeft = hemispheres ? hemispheres[i] === 0 : i % 2 === 0;

          // Carrier Wave Standing Ripple (e.g. 432 Hz nodal harmonic)
          const carrierWave = Math.sin(time * 3.5 + pPhase + (selectedCarrier % 108) * 0.1) * (0.28 + (1 - coherenceRatio) * 0.4);

          // Hemispheric drift: if coherence is lower, left and right push away from each other
          const lateralSeparation = (1 - coherenceRatio) * (isLeft ? -2.2 : 2.2);

          // Orbital circulation around Y axis
          const r = Math.sqrt(origX * origX + origZ * origZ);
          const currentAngle = Math.atan2(origZ, origX);
          const circulationDirection = isLeft ? 1 : (coherenceRatio > 0.88 ? 1 : -1);
          const angularSpeed = (0.5 / (r + 0.5)) * speedMultiplier * circulationDirection;
          const newAngle = currentAngle + time * angularSpeed;

          // Shockwave radial displacement
          const distFromCenter = Math.sqrt(origX * origX + origY * origY + origZ * origZ) + 0.1;
          const shockDispX = (origX / distFromCenter) * shockwaveMag;
          const shockDispY = (origY / distFromCenter) * shockwaveMag;
          const shockDispZ = (origZ / distFromCenter) * shockwaveMag;

          // Jitter / Brownian quantum thermal noise
          const noiseX = (Math.sin(time * 8 + i) * turbulence);
          const noiseY = (Math.cos(time * 8 + i * 1.5) * turbulence);
          const noiseZ = (Math.sin(time * 9 + i * 2) * turbulence);

          // Re-calculate target positions based on topology dynamics
          if (topology === 'torus') {
            // Toroidal recirculation: particles spiral around the torus surface
            positions[idx] = Math.cos(newAngle) * r + shockDispX + noiseX + lateralSeparation;
            positions[idx + 1] = origY + Math.sin(time * (speedMultiplier * 2.2) + pPhase) * 0.6 + carrierWave + shockDispY + noiseY;
            positions[idx + 2] = Math.sin(newAngle) * r + shockDispZ + noiseZ;
          } else if (topology === 'bloch_sphere') {
            // Quantum state superposition breathing
            const breathing = 1.0 + Math.sin(time * speedMultiplier * 2 + pPhase) * 0.12;
            positions[idx] = origX * breathing + shockDispX + noiseX + lateralSeparation;
            positions[idx + 1] = origY * breathing + shockDispY + noiseY;
            positions[idx + 2] = origZ * breathing + shockDispZ + noiseZ;
          } else if (topology === 'dual_helix') {
            // Helical vertical upward flow
            const flowY = ((origY + time * speedMultiplier * 4 + 16) % 32) - 16;
            positions[idx] = Math.cos(newAngle) * r + shockDispX + noiseX + lateralSeparation;
            positions[idx + 1] = flowY + shockDispY + noiseY;
            positions[idx + 2] = Math.sin(newAngle) * r + shockDispZ + noiseZ;
          } else {
            // Schumann wavefield expansion pulses
            const pulseR = 1.0 + Math.sin(time * 2.5 - r * 0.4) * 0.15;
            positions[idx] = origX * pulseR + shockDispX + noiseX;
            positions[idx + 1] = origY + carrierWave + shockDispY + noiseY;
            positions[idx + 2] = origZ * pulseR + shockDispZ + noiseZ;
          }
        }

        const posAttr = particleGeometryRef.current.getAttribute('position') as THREE.BufferAttribute;
        if (posAttr) {
          posAttr.needsUpdate = true;
        }
      }

      // 5. RENDER SCENE
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }

      // 6. DISPATCH REAL-TIME PARTICLE TELEMETRY FOR SONIFICATION (Throttled every 8 frames)
      frameCountRef.current = (frameCountRef.current + 1) % 8;
      if (frameCountRef.current === 0 && onTelemetryUpdateRef.current) {
        onTelemetryUpdateRef.current({
          particleCount,
          kineticEnergy: Math.min(100, Math.round(speedMultiplier * 55 + turbulence * 45)),
          expansionRadius: 16,
          vortexSpeed: Math.round(speedMultiplier * 100) / 100,
          turbulence: Math.min(1, Math.round(turbulence * 100) / 100),
          singularityPulse: Math.round((Math.sin(time * 2) * 0.5 + 0.5) * 100) / 100,
          isPurging: purgeShockwaveRef.current > 0.05,
          topology
        });
      }
    };

    animId = requestAnimationFrame(animate);
    animFrameIdRef.current = animId;

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [
    binauralHz,
    effectivePitch,
    effectiveRoll,
    rawYaw,
    hemisphericCoherence,
    stillnessCoherence,
    jitter,
    selectedCarrier,
    isPlaying,
    cameraAutoRotate,
    particleCount,
    topology
  ]);

  // -----------------------------------------------------------------
  // 6. INTERACTIVE POINTER CONTROLS (ORBIT, PAN, ZOOM, STEER)
  // -----------------------------------------------------------------
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isPointerDownRef.current = true;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    if (onInteracted) onInteracted();

    if (dragMode === 'steer' && onVirtualSteer && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const normX = Math.max(-1, Math.min(1, x / (rect.width / 2)));
      const normY = Math.max(-1, Math.min(1, y / (rect.height / 2)));
      onVirtualSteer(Math.round(-normY * 60), Math.round(normX * 45));
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current) return;

    if (dragMode === 'steer' && onVirtualSteer && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const normX = Math.max(-1, Math.min(1, x / (rect.width / 2)));
      const normY = Math.max(-1, Math.min(1, y / (rect.height / 2)));
      onVirtualSteer(Math.round(-normY * 60), Math.round(normX * 45));
      return;
    }

    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    pointerStartRef.current = { x: e.clientX, y: e.clientY };

    // Orbit sensitivity
    targetOrbitRef.current.theta -= dx * 0.012;
    targetOrbitRef.current.phi = Math.max(0.15, Math.min(Math.PI - 0.15, targetOrbitRef.current.phi - dy * 0.012));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    isPointerDownRef.current = false;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    targetOrbitRef.current.radius = Math.max(12, Math.min(45, targetOrbitRef.current.radius + e.deltaY * 0.02));
  };

  const resetCamera = () => {
    targetOrbitRef.current = { theta: 0, phi: Math.PI / 4, radius: 26 };
  };

  return (
    <div 
      ref={containerRef}
      id="quantumFieldThreeContainer"
      className={`relative w-full aspect-square max-h-[380px] mx-auto rounded-2xl overflow-hidden border border-slate-800/90 bg-slate-950 flex items-center justify-center select-none ${className}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
      title="3D Квантовое Поле (Three.js): Зажмите и вращайте курсором/пальцем, колесо мыши для зума"
    >
      {/* THREE.JS WEBGL CANVAS */}
      <canvas 
        ref={canvasRef} 
        id="quantumFieldThreeCanvas"
        className="w-full h-full object-contain cursor-grab active:cursor-grabbing"
      />

      {/* TOP FLOATING TOPOLOGY SELECTOR & STATS HUD */}
      <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1 pointer-events-none z-10">
        {/* Topology Selector Pills */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/80 border border-slate-800/90 backdrop-blur-md pointer-events-auto">
          <button
            type="button"
            id="topologyTorusBtn"
            onClick={() => setTopology('torus')}
            className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer flex items-center gap-1 ${
              topology === 'torus'
                ? 'bg-purple-500/30 text-purple-200 border border-purple-500/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Тороидальный Вихрь Квантового Поля"
          >
            <Orbit className="w-3 h-3 text-purple-400" />
            <span>Тор</span>
          </button>

          <button
            type="button"
            id="topologyBlochBtn"
            onClick={() => setTopology('bloch_sphere')}
            className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer flex items-center gap-1 ${
              topology === 'bloch_sphere'
                ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-500/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Сфера Блоха: Суперпозиция квантовых состояний"
          >
            <Disc className="w-3 h-3 text-cyan-400" />
            <span>Блох</span>
          </button>

          <button
            type="button"
            id="topologyHelixBtn"
            onClick={() => setTopology('dual_helix')}
            className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer flex items-center gap-1 ${
              topology === 'dual_helix'
                ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-500/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Двойная Спираль Полушарной Когерентности"
          >
            <Activity className="w-3 h-3 text-emerald-400" />
            <span>Спираль</span>
          </button>

          <button
            type="button"
            id="topologySchumannBtn"
            onClick={() => setTopology('schumann_wave')}
            className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer flex items-center gap-1 ${
              topology === 'schumann_wave'
                ? 'bg-amber-500/30 text-amber-200 border border-amber-500/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            title="Резонансное Волновое Поле Шумана"
          >
            <Waves className="w-3 h-3 text-amber-400" />
            <span>Волна</span>
          </button>
        </div>

        {/* Camera auto-rotate & reset tools */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-950/80 border border-slate-800/90 backdrop-blur-md pointer-events-auto">
          {steeringMode === 'virtual' && (
            <button
              type="button"
              id="threeDragModeToggleBtn"
              onClick={() => setDragMode(dragMode === 'steer' ? 'orbit' : 'steer')}
              className={`px-1.5 py-0.5 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer flex items-center gap-1 ${
                dragMode === 'steer'
                  ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-500/40'
                  : 'bg-purple-500/30 text-purple-200 border border-purple-500/40'
              }`}
              title={dragMode === 'steer' ? 'Режим: Штурвал (тяните для наклона поля)' : 'Режим: Вращение камеры Three.js'}
            >
              {dragMode === 'steer' ? '🕹️ Наклон' : '🔄 Ракурс'}
            </button>
          )}

          <button
            type="button"
            id="threeAutoRotateBtn"
            onClick={() => setCameraAutoRotate(!cameraAutoRotate)}
            className={`p-1 rounded-lg text-[10px] transition cursor-pointer ${
              cameraAutoRotate ? 'text-cyan-300 bg-cyan-950/60' : 'text-slate-500 hover:text-slate-300'
            }`}
            title={cameraAutoRotate ? 'Остановить авто-вращение камеры' : 'Включить авто-вращение камеры'}
          >
            <Orbit className="w-3 h-3" />
          </button>

          <button
            type="button"
            id="threeResetCameraBtn"
            onClick={resetCamera}
            className="p-1 rounded-lg text-[10px] text-slate-400 hover:text-slate-200 transition cursor-pointer"
            title="Сбросить ракурс камеры Three.js"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* BOTTOM FLOATING TANGIBLE FIELD METRICS HUD */}
      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between pointer-events-none z-10 text-[10px] font-mono">
        {/* Left: Particle count & State */}
        <div className="px-2 py-1 rounded-lg bg-slate-950/85 border border-slate-800/80 backdrop-blur-md flex items-center gap-2 text-slate-300">
          <div className="flex items-center gap-1">
            <span 
              className={`w-1.5 h-1.5 rounded-full ${isPlaying ? 'bg-cyan-400 animate-ping' : 'bg-slate-500'}`}
              style={{ backgroundColor: isPlaying ? currentBand.color : undefined }}
            />
            <span className="text-slate-400">{particleCount} частиц</span>
          </div>
          <span className="text-slate-600">|</span>
          <span style={{ color: currentBand.color }} className="font-bold">
            {binauralHz.toFixed(1)} Гц
          </span>
        </div>

        {/* Right: Tangible Quantum Field Flux index */}
        <div className="px-2 py-1 rounded-lg bg-slate-950/85 border border-slate-800/80 backdrop-blur-md flex items-center gap-2 text-slate-300">
          <span className="text-slate-400">Когерентность:</span>
          <span className={`font-bold ${hemisphericCoherence > 90 ? 'text-emerald-400' : 'text-amber-400'}`}>
            {hemisphericCoherence.toFixed(0)}%
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-cyan-400 font-bold">{selectedCarrier} Гц f₀</span>
        </div>
      </div>

      {/* CENTER WATERMARK GUIDANCE HINT (Fades after interaction) */}
      {!isPlaying && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none text-center px-4 py-2 rounded-xl bg-slate-950/70 border border-slate-800/80 backdrop-blur-xs text-[11px] text-slate-400 max-w-[240px]">
          <Sparkles className="w-4 h-4 text-cyan-400 mx-auto mb-1 animate-pulse" />
          <span>Квантовое поле Three.js готово. Запустите резонатор для активации вихря.</span>
        </div>
      )}
    </div>
  );
};
