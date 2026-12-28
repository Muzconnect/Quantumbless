import React, { useRef, useEffect, useState } from 'react';
import { RotateCcw, Sparkles, Eye, Compass, Maximize2, Layers, Sun, Zap } from 'lucide-react';
import { bioacousticEngine } from '../utils/quantumBioacoustics';

export type Sacred3DGeometry = 'merkaba' | 'icosahedron' | 'dodecahedron' | 'metatron_torus' | 'fibonacci_vortex';

interface Point3D {
  x: number;
  y: number;
  z: number;
}

export const HoloMandala3D: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [geometry, setGeometry] = useState<Sacred3DGeometry>('merkaba');
  const [rotationSpeed, setRotationSpeed] = useState(0.012);
  const [colorTheme, setColorTheme] = useState<'cyan' | 'gold' | 'violet' | 'emerald'>('gold');
  const [particleCount, setParticleCount] = useState(70);
  const [breathSync, setBreathSync] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDraggingRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });
  const rotRef = useRef({ x: 0.3, y: 0.4, z: 0 });

  // Color mappings
  const themeColors = {
    cyan: { primary: '#5cd6e8', secondary: '#00f0ff', glow: 'rgba(92, 214, 232, 0.4)', text: 'Квантовый Неон' },
    gold: { primary: '#e8b45a', secondary: '#f6ad55', glow: 'rgba(232, 180, 90, 0.4)', text: 'Золотое Сечение' },
    violet: { primary: '#b794f4', secondary: '#9b51e0', glow: 'rgba(183, 148, 244, 0.4)', text: 'Коронный Свет' },
    emerald: { primary: '#48bb78', secondary: '#68d391', glow: 'rgba(72, 187, 120, 0.4)', text: 'Анахата / Изумруд' }
  };

  // Generate 3D Vertices and Edges based on selected Sacred Geometry
  const getGeometryData = (type: Sacred3DGeometry) => {
    let vertices: Point3D[] = [];
    let edges: [number, number][] = [];

    const scale = 110;

    if (type === 'merkaba') {
      // Dual interlocking tetrahedrons (Merkaba)
      // Top tetrahedron
      const h = scale * 1.1;
      const r = scale * 0.9;
      vertices = [
        { x: 0, y: -h, z: 0 },
        { x: r * Math.cos(0), y: h * 0.4, z: r * Math.sin(0) },
        { x: r * Math.cos(2 * Math.PI / 3), y: h * 0.4, z: r * Math.sin(2 * Math.PI / 3) },
        { x: r * Math.cos(4 * Math.PI / 3), y: h * 0.4, z: r * Math.sin(4 * Math.PI / 3) },
        // Inverted bottom tetrahedron
        { x: 0, y: h, z: 0 },
        { x: r * Math.cos(Math.PI / 3), y: -h * 0.4, z: r * Math.sin(Math.PI / 3) },
        { x: r * Math.cos(Math.PI), y: -h * 0.4, z: r * Math.sin(Math.PI) },
        { x: r * Math.cos(5 * Math.PI / 3), y: -h * 0.4, z: r * Math.sin(5 * Math.PI / 3) }
      ];
      edges = [
        // Top pyramid
        [0, 1], [0, 2], [0, 3], [1, 2], [2, 3], [3, 1],
        // Bottom pyramid
        [4, 5], [4, 6], [4, 7], [5, 6], [6, 7], [7, 5],
        // Interlocking links
        [1, 5], [2, 6], [3, 7]
      ];
    } else if (type === 'icosahedron') {
      // Golden Ratio icosahedron
      const phi = (1 + Math.sqrt(5)) / 2;
      const a = scale * 0.7;
      const b = scale * 0.7 * phi;

      vertices = [
        { x: -a, y: b, z: 0 }, { x: a, y: b, z: 0 }, { x: -a, y: -b, z: 0 }, { x: a, y: -b, z: 0 },
        { x: 0, y: -a, z: b }, { x: 0, y: a, z: b }, { x: 0, y: -a, z: -b }, { x: 0, y: a, z: -b },
        { x: b, y: 0, z: -a }, { x: b, y: 0, z: a }, { x: -b, y: 0, z: -a }, { x: -b, y: 0, z: a }
      ];
      edges = [
        [0, 11], [0, 5], [0, 1], [0, 7], [0, 10],
        [1, 5], [1, 7], [1, 8], [1, 9],
        [2, 11], [2, 4], [2, 3], [2, 6], [2, 10],
        [3, 4], [3, 6], [3, 8], [3, 9],
        [4, 5], [4, 9], [4, 11],
        [5, 9], [5, 11],
        [6, 7], [6, 8], [6, 10],
        [7, 8], [7, 10],
        [8, 9], [10, 11]
      ];
    } else if (type === 'dodecahedron') {
      // 12-faced Dodecahedron
      const phi = (1 + Math.sqrt(5)) / 2;
      const invPhi = 1 / phi;
      const s = scale * 0.65;

      vertices = [
        { x: -s, y: -s, z: -s }, { x: -s, y: -s, z: s }, { x: -s, y: s, z: -s }, { x: -s, y: s, z: s },
        { x: s, y: -s, z: -s }, { x: s, y: -s, z: s }, { x: s, y: s, z: -s }, { x: s, y: s, z: s },
        { x: 0, y: -s * invPhi, z: -s * phi }, { x: 0, y: -s * invPhi, z: s * phi },
        { x: 0, y: s * invPhi, z: -s * phi }, { x: 0, y: s * invPhi, z: s * phi },
        { x: -s * invPhi, y: -s * phi, z: 0 }, { x: -s * invPhi, y: s * phi, z: 0 },
        { x: s * invPhi, y: -s * phi, z: 0 }, { x: s * invPhi, y: s * phi, z: 0 },
        { x: -s * phi, y: 0, z: -s * invPhi }, { x: -s * phi, y: 0, z: s * invPhi },
        { x: s * phi, y: 0, z: -s * invPhi }, { x: s * phi, y: 0, z: s * invPhi }
      ];
      edges = [
        [0, 8], [8, 10], [10, 2], [2, 16], [16, 0],
        [1, 9], [9, 11], [11, 3], [3, 17], [17, 1],
        [4, 8], [10, 6], [6, 18], [18, 4],
        [5, 9], [11, 7], [7, 19], [19, 5],
        [0, 12], [12, 14], [14, 4],
        [2, 13], [13, 15], [15, 6],
        [1, 12], [14, 5],
        [3, 13], [15, 7],
        [16, 17], [18, 19]
      ];
    } else if (type === 'metatron_torus') {
      // Sacred Torus & Metatron rings
      const rings = 6;
      const ptsPerRing = 12;
      const R = scale * 0.9;
      const r = scale * 0.45;

      for (let u = 0; u < rings; u++) {
        const theta = (u / rings) * Math.PI * 2;
        for (let v = 0; v < ptsPerRing; v++) {
          const phi = (v / ptsPerRing) * Math.PI * 2;
          const x = (R + r * Math.cos(phi)) * Math.cos(theta);
          const y = (R + r * Math.cos(phi)) * Math.sin(theta);
          const z = r * Math.sin(phi);
          vertices.push({ x, y, z });
        }
      }
      for (let u = 0; u < rings; u++) {
        for (let v = 0; v < ptsPerRing; v++) {
          const i = u * ptsPerRing + v;
          const nextV = u * ptsPerRing + ((v + 1) % ptsPerRing);
          const nextU = ((u + 1) % rings) * ptsPerRing + v;
          edges.push([i, nextV]);
          edges.push([i, nextU]);
        }
      }
    } else {
      // Fibonacci Light Vortex Spiral
      const totalPts = 48;
      for (let i = 0; i < totalPts; i++) {
        const t = i / totalPts;
        const rad = scale * Math.sqrt(t) * 1.2;
        const theta = i * 2.39996; // Golden angle 137.5 deg in rads
        const z = (t - 0.5) * scale * 1.6;
        vertices.push({
          x: rad * Math.cos(theta),
          y: rad * Math.sin(theta),
          z
        });
        if (i > 0) edges.push([i - 1, i]);
        if (i > 4) edges.push([i - 4, i]);
      }
    }

    return { vertices, edges };
  };

  // 3D Canvas Projection Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let breathPhase = 0;

    // Generate orbiting space quantum particles
    const particles: { x: number; y: number; z: number; speed: number; size: number; alpha: number }[] = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: (Math.random() - 0.5) * 300,
        y: (Math.random() - 0.5) * 300,
        z: (Math.random() - 0.5) * 300,
        speed: 0.005 + Math.random() * 0.01,
        size: 1 + Math.random() * 2,
        alpha: 0.2 + Math.random() * 0.7
      });
    }

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;

      ctx.clearRect(0, 0, width, height);

      // Auto rotation
      if (!isDraggingRef.current) {
        rotRef.current.y += rotationSpeed;
        rotRef.current.x += rotationSpeed * 0.5;
      }

      // Breath scale modulation
      breathPhase += 0.025;
      const breathScale = breathSync ? 1.0 + Math.sin(breathPhase) * 0.08 : 1.0;

      const currentTheme = themeColors[colorTheme];
      const { vertices, edges } = getGeometryData(geometry);

      // 3D Rotation Matrix Calculations
      const rx = rotRef.current.x;
      const ry = rotRef.current.y;
      const rz = rotRef.current.z;

      const cosX = Math.cos(rx), sinX = Math.sin(rx);
      const cosY = Math.cos(ry), sinY = Math.sin(ry);
      const cosZ = Math.cos(rz), sinZ = Math.sin(rz);

      const project = (p: Point3D): { x: number; y: number; z: number } => {
        // Scale by breath
        let x = p.x * breathScale;
        let y = p.y * breathScale;
        let z = p.z * breathScale;

        // Rotate Y
        const x1 = x * cosY + z * sinY;
        const z1 = -x * sinY + z * cosY;

        // Rotate X
        const y2 = y * cosX - z1 * sinX;
        const z2 = y * sinX + z1 * cosX;

        // Rotate Z
        const x3 = x1 * cosZ - y2 * sinZ;
        const y3 = x1 * sinZ + y2 * cosZ;

        // Perspective projection
        const fov = 400;
        const distance = 420;
        const scaleFactor = fov / (fov + z2 + distance);

        return {
          x: centerX + x3 * scaleFactor,
          y: centerY + y3 * scaleFactor,
          z: z2
        };
      };

      // 1. Draw floating ambient quantum particles
      particles.forEach(pt => {
        pt.y -= pt.speed * 20;
        if (pt.y < -150) pt.y = 150;

        const proj = project(pt);
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, pt.size, 0, Math.PI * 2);
        ctx.fillStyle = currentTheme.primary;
        ctx.globalAlpha = pt.alpha * (0.4 + Math.sin(breathPhase + pt.x) * 0.3);
        ctx.shadowColor = currentTheme.primary;
        ctx.shadowBlur = 6;
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;
      ctx.shadowBlur = 0;

      // Project vertices
      const projected = vertices.map(v => project(v));

      // 2. Draw Edges
      edges.forEach(([i, j]) => {
        const p1 = projected[i];
        const p2 = projected[j];
        if (!p1 || !p2) return;

        const avgZ = (p1.z + p2.z) / 2;
        const alpha = Math.max(0.2, Math.min(1.0, (avgZ + 150) / 300));

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = currentTheme.primary;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 1.6;
        ctx.shadowColor = currentTheme.primary;
        ctx.shadowBlur = 8;
        ctx.stroke();
      });
      ctx.globalAlpha = 1.0;
      ctx.shadowBlur = 0;

      // 3. Draw Nodes / Vertices
      projected.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.shadowColor = currentTheme.secondary;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.strokeStyle = currentTheme.secondary;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
      ctx.shadowBlur = 0;

      // 4. Center Glowing Quantum Singularity Core
      ctx.beginPath();
      ctx.arc(centerX, centerY, 5 * breathScale, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.shadowColor = currentTheme.primary;
      ctx.shadowBlur = 16;
      ctx.fill();
      ctx.shadowBlur = 0;

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [geometry, rotationSpeed, colorTheme, particleCount, breathSync]);

  // Mouse & Touch Orbit Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastMousePosRef.current.x;
    const dy = e.clientY - lastMousePosRef.current.y;
    rotRef.current.y += dx * 0.008;
    rotRef.current.x += dy * 0.008;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      isDraggingRef.current = true;
      lastMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDraggingRef.current || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - lastMousePosRef.current.x;
    const dy = e.touches[0].clientY - lastMousePosRef.current.y;
    rotRef.current.y += dx * 0.008;
    rotRef.current.x += dy * 0.008;
    lastMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {/* 3D Canvas Stage */}
      <div 
        style={{ 
          position: 'relative', 
          width: '100%', 
          maxWidth: compact ? '280px' : '420px', 
          cursor: 'grab' 
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
      >
        <canvas
          ref={canvasRef}
          width={400}
          height={320}
          style={{
            width: '100%',
            height: compact ? '220px' : '300px',
            borderRadius: '16px',
            background: 'radial-gradient(circle at center, rgba(16, 26, 50, 0.6) 0%, rgba(4, 8, 18, 0.95) 100%)',
            border: `1px solid ${themeColors[colorTheme].primary}33`,
            display: 'block'
          }}
        />

        {/* Orbit hint overlay */}
        <div style={{
          position: 'absolute',
          bottom: '10px',
          left: '12px',
          fontSize: '10px',
          color: 'var(--txt-dim)',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          pointerEvents: 'none'
        }}>
          <Compass size={12} />
          <span>Вращайте жестом мышью / тачем (3D Orbit)</span>
        </div>
      </div>

      {/* Controls Bar */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', marginTop: '14px' }}>
        {[
          { id: 'merkaba', label: '✡️ Меркаба' },
          { id: 'icosahedron', label: '🔷 Икосаэдр' },
          { id: 'dodecahedron', label: '🔮 Додекаэдр' },
          { id: 'metatron_torus', label: '🌀 Тор Метатрона' },
          { id: 'fibonacci_vortex', label: '✨ Спираль Фибоначчи' }
        ].map(item => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setGeometry(item.id as Sacred3DGeometry);
              bioacousticEngine.playInsightChime(528);
            }}
            style={{
              padding: '5px 10px',
              borderRadius: '6px',
              border: geometry === item.id ? `1px solid ${themeColors[colorTheme].primary}` : '1px solid var(--line2)',
              background: geometry === item.id ? `${themeColors[colorTheme].primary}22` : 'rgba(255,255,255,0.02)',
              color: geometry === item.id ? '#fff' : 'var(--txt-dim)',
              fontSize: '11px',
              cursor: 'pointer'
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Color Themes */}
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '10px' }}>
        <span style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>Цветовой Луч:</span>
        {(['gold', 'cyan', 'violet', 'emerald'] as const).map(color => (
          <button
            key={color}
            type="button"
            onClick={() => setColorTheme(color)}
            style={{
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              background: themeColors[color].primary,
              border: colorTheme === color ? '2px solid #fff' : 'none',
              cursor: 'pointer',
              boxShadow: colorTheme === color ? `0 0 10px ${themeColors[color].primary}` : 'none'
            }}
            title={themeColors[color].text}
          />
        ))}
      </div>
    </div>
  );
};
