import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Sparkles, Eye, Compass, Layers, RotateCw, Sun, Moon, Maximize2, RefreshCw } from 'lucide-react';

export type SacredGeometryPattern = 
  | 'flower_of_life' 
  | 'metatron_cube' 
  | 'sri_yantra' 
  | 'quantum_torus' 
  | 'golden_spiral'
  | 'tree_of_life';

export interface SacredGeometryPatternDef {
  id: SacredGeometryPattern;
  name: string;
  nameRu: string;
  symbol: string;
  desc: string;
  chakra: string;
  frequencyHz: number;
}

export const SACRED_BREATH_PATTERNS: SacredGeometryPatternDef[] = [
  {
    id: 'flower_of_life',
    name: 'Flower of Life',
    nameRu: 'Цветок Жизни',
    symbol: '🌸',
    desc: 'Первичный голографический паттерн творения из 19 сфер, синхронизирующий клеточный ритм.',
    chakra: 'Анахата / Сердце',
    frequencyHz: 528
  },
  {
    id: 'metatron_cube',
    name: "Metatron's Cube & Merkaba",
    nameRu: 'Куб Метатрона & Меркаба',
    symbol: '💠',
    desc: '13 центров и 78 векторных связей, содержащих все 5 Платоновых тел и световое тело Меркаба.',
    chakra: 'Аджна / 3-й Глаз',
    frequencyHz: 741
  },
  {
    id: 'sri_yantra',
    name: 'Sri Yantra',
    nameRu: 'Шри Янтра & Бинду',
    symbol: '🔺',
    desc: '9 переплетённых треугольников творения с 16 лепестками лотоса и центральной точкой покоя.',
    chakra: 'Сахасрара / Венец',
    frequencyHz: 963
  },
  {
    id: 'quantum_torus',
    name: 'Quantum Torus Vortex',
    nameRu: 'Квантовый Торус',
    symbol: '🌀',
    desc: 'Самоподдерживающийся тороидальный вихрь праны — модель квантового поля человека.',
    chakra: 'Манипура / Солнечное сплетение',
    frequencyHz: 639
  },
  {
    id: 'golden_spiral',
    name: 'Golden Phi Spiral (1.618)',
    nameRu: 'Золотая Спираль Фибоначчи',
    symbol: '🐚',
    desc: 'Логарифмический космический вихрь золотого сечения, гармонизирующий дыхание с биоритмом Вселенной.',
    chakra: 'Свадхистана / Поток',
    frequencyHz: 432
  },
  {
    id: 'tree_of_life',
    name: 'Tree of Life (Kabbalah)',
    nameRu: 'Древо Жизни (Сефирот)',
    symbol: '✡️',
    desc: '10 световых центров (Сефирот) и 22 священных пути нисхождения и восхождения энергии.',
    chakra: 'Центральный столб Сушумна',
    frequencyHz: 852
  }
];

export type GeometryColorTheme = 'gold_cyan' | 'violet_emerald' | 'solar_amber' | 'prismatic_neon' | 'diamond_white';

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  glow: string;
  bgGradStart: string;
  bgGradEnd: string;
}

const THEME_PALETTES: Record<GeometryColorTheme, ThemeColors> = {
  gold_cyan: {
    primary: '#e8b45a',
    secondary: '#5cd6e8',
    accent: '#ffffff',
    glow: 'rgba(232, 180, 90, 0.45)',
    bgGradStart: 'rgba(11, 26, 48, 0.45)',
    bgGradEnd: 'rgba(4, 10, 24, 0.85)'
  },
  violet_emerald: {
    primary: '#b48ce8',
    secondary: '#46c39d',
    accent: '#ffffff',
    glow: 'rgba(180, 140, 232, 0.45)',
    bgGradStart: 'rgba(25, 12, 45, 0.45)',
    bgGradEnd: 'rgba(6, 15, 20, 0.85)'
  },
  solar_amber: {
    primary: '#f6ad55',
    secondary: '#fc8181',
    accent: '#fff5ea',
    glow: 'rgba(246, 173, 85, 0.45)',
    bgGradStart: 'rgba(40, 18, 10, 0.45)',
    bgGradEnd: 'rgba(20, 8, 8, 0.85)'
  },
  prismatic_neon: {
    primary: '#00f0ff',
    secondary: '#ff007f',
    accent: '#ffffff',
    glow: 'rgba(0, 240, 255, 0.5)',
    bgGradStart: 'rgba(5, 25, 45, 0.5)',
    bgGradEnd: 'rgba(20, 5, 30, 0.85)'
  },
  diamond_white: {
    primary: '#e2e8f0',
    secondary: '#94a3b8',
    accent: '#ffffff',
    glow: 'rgba(255, 255, 255, 0.4)',
    bgGradStart: 'rgba(15, 23, 42, 0.45)',
    bgGradEnd: 'rgba(2, 6, 23, 0.85)'
  }
};

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  maxAlpha: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface SacredGeometryBreathAnchorProps {
  children?: React.ReactNode;
}

export const SacredGeometryBreathAnchor: React.FC<SacredGeometryBreathAnchorProps> = ({ children }) => {
  const [pattern, setPattern] = useState<SacredGeometryPattern>(() => {
    try {
      const saved = localStorage.getItem('qb_sacred_breath_pattern');
      if (saved && SACRED_BREATH_PATTERNS.some(p => p.id === saved)) {
        return saved as SacredGeometryPattern;
      }
    } catch (_) {}
    return 'flower_of_life';
  });

  const [colorTheme, setColorTheme] = useState<GeometryColorTheme>(() => {
    try {
      const saved = localStorage.getItem('qb_sacred_breath_theme');
      if (saved && Object.keys(THEME_PALETTES).includes(saved)) {
        return saved as GeometryColorTheme;
      }
    } catch (_) {}
    return 'gold_cyan';
  });

  const [rotationEnabled, setRotationEnabled] = useState<boolean>(true);
  const [particlesEnabled, setParticlesEnabled] = useState<boolean>(true);
  const [glowIntensity, setGlowIntensity] = useState<number>(0.8);
  const [showControls, setShowControls] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Live observed state from Breathing Section DOM
  const [currentPhase, setCurrentPhase] = useState<string>('ГОТОВНОСТЬ');
  const [phaseColor, setPhaseColor] = useState<string>('#5cd6e8');
  const [breathScale, setBreathScale] = useState<number>(1.0);
  const [isSessionActive, setIsSessionActive] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fullscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const angleRef = useRef<number>(0);
  const pulseRef = useRef<number>(0);
  const targetScaleRef = useRef<number>(1.0);
  const currentRenderScaleRef = useRef<number>(1.0);
  const particlesRef = useRef<Particle[]>([]);

  // Save preferences
  useEffect(() => {
    try {
      localStorage.setItem('qb_sacred_breath_pattern', pattern);
    } catch (_) {}
  }, [pattern]);

  useEffect(() => {
    try {
      localStorage.setItem('qb_sacred_breath_theme', colorTheme);
    } catch (_) {}
  }, [colorTheme]);

  // Observer to track live breathing phases from DOM elements
  useEffect(() => {
    const elPhase = document.getElementById('breathPhaseBadge');
    const elRing = document.getElementById('breathExpandingRing');
    const btnStop = document.getElementById('btnStopBreath');

    const checkDomState = () => {
      if (elPhase) {
        const text = elPhase.innerText.trim();
        if (text && text !== currentPhase) {
          setCurrentPhase(text);
        }
        const col = window.getComputedStyle(elPhase).color;
        if (col && col !== phaseColor) {
          setPhaseColor(col);
        }
      }

      if (btnStop) {
        const active = window.getComputedStyle(btnStop).display !== 'none';
        setIsSessionActive(active);
      }

      if (elRing) {
        const transform = window.getComputedStyle(elRing).transform;
        if (transform && transform !== 'none') {
          // Parse scale from matrix: matrix(scaleX, skewY, skewX, scaleY, tx, ty)
          const match = transform.match(/matrix\(([^)]+)\)/);
          if (match && match[1]) {
            const values = match[1].split(',').map(v => parseFloat(v.trim()));
            if (!isNaN(values[0]) && values[0] > 0) {
              targetScaleRef.current = values[0];
              setBreathScale(values[0]);
            }
          }
        } else {
          targetScaleRef.current = 1.0;
        }
      }
    };

    const interval = setInterval(checkDomState, 150);

    // Also observe DOM mutations on breathPhaseBadge and breathExpandingRing
    const observer = new MutationObserver(checkDomState);
    if (elPhase) observer.observe(elPhase, { characterData: true, childList: true, attributes: true, subtree: true });
    if (elRing) observer.observe(elRing, { attributes: true, attributeFilter: ['style', 'class'] });

    return () => {
      clearInterval(interval);
      observer.disconnect();
    };
  }, [currentPhase, phaseColor]);

  // Initialize Particles
  const initParticles = useCallback((w: number, h: number) => {
    const particles: Particle[] = [];
    const count = 38;
    const palette = THEME_PALETTES[colorTheme];

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 20 + Math.random() * (w * 0.42);
      const speed = 0.2 + Math.random() * 0.6;
      particles.push({
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist,
        vx: Math.cos(angle + Math.PI / 2) * speed * (Math.random() > 0.5 ? 1 : -1),
        vy: Math.sin(angle + Math.PI / 2) * speed * (Math.random() > 0.5 ? 1 : -1),
        radius: 1 + Math.random() * 2.2,
        alpha: Math.random() * 0.8,
        maxAlpha: 0.4 + Math.random() * 0.5,
        life: Math.random() * 100,
        maxLife: 100 + Math.random() * 80,
        color: Math.random() > 0.4 ? palette.primary : palette.secondary
      });
    }
    particlesRef.current = particles;
  }, [colorTheme]);

  // Main Canvas Render Loop
  useEffect(() => {
    const canvas = isFullscreen ? fullscreenCanvasRef.current : canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width;
    let height = canvas.height;

    // Handle high DPI
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        width = canvas.width;
        height = canvas.height;
        initParticles(width, height);
      }
    };

    resizeCanvas();
    const resizeObs = new ResizeObserver(resizeCanvas);
    resizeObs.observe(canvas);

    const palette = THEME_PALETTES[colorTheme];

    const render = () => {
      if (!ctx || !canvas) return;

      const cx = width / 2;
      const cy = height / 2;

      // Update rotation
      if (rotationEnabled) {
        angleRef.current += 0.0035;
      }
      pulseRef.current += 0.025;

      // Smooth interpolation for breath scale
      const target = isSessionActive 
        ? targetScaleRef.current 
        : 1.0 + Math.sin(pulseRef.current * 0.6) * 0.08; // subtle resting breath when idle

      currentRenderScaleRef.current += (target - currentRenderScaleRef.current) * 0.08;
      const activeScale = currentRenderScaleRef.current;

      // Clear Canvas with gentle dark radial backdrop
      ctx.clearRect(0, 0, width, height);

      // Radial background halo
      const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, width * 0.5);
      bgGrad.addColorStop(0, palette.bgGradStart);
      bgGrad.addColorStop(0.7, palette.bgGradEnd);
      bgGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(cx, cy);

      // Render Floating Prana Dust Particles
      if (particlesEnabled) {
        const particles = particlesRef.current;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life++;

          if (p.life >= p.maxLife) {
            p.life = 0;
            const a = Math.random() * Math.PI * 2;
            const d = 15 + Math.random() * (width * 0.38);
            p.x = Math.cos(a) * d;
            p.y = Math.sin(a) * d;
          }

          const progress = p.life / p.maxLife;
          const currentAlpha = Math.sin(progress * Math.PI) * p.maxAlpha;

          ctx.save();
          ctx.beginPath();
          ctx.arc(p.x * activeScale, p.y * activeScale, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = currentAlpha * glowIntensity;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8 * glowIntensity;
          ctx.fill();
          ctx.restore();
        }
      }

      // Base radius calculation
      const baseRadius = Math.min(width, height) * 0.32 * activeScale;

      // Glow setup
      ctx.shadowColor = palette.glow;
      ctx.shadowBlur = 14 * glowIntensity;

      ctx.save();
      ctx.rotate(angleRef.current);

      // --- PROCEDURAL GEOMETRY RENDERERS ---
      if (pattern === 'flower_of_life') {
        drawFlowerOfLife(ctx, baseRadius, palette);
      } else if (pattern === 'metatron_cube') {
        drawMetatronCube(ctx, baseRadius, palette, angleRef.current);
      } else if (pattern === 'sri_yantra') {
        drawSriYantra(ctx, baseRadius, palette);
      } else if (pattern === 'quantum_torus') {
        drawQuantumTorus(ctx, baseRadius, palette, pulseRef.current);
      } else if (pattern === 'golden_spiral') {
        drawGoldenSpiral(ctx, baseRadius, palette);
      } else if (pattern === 'tree_of_life') {
        drawTreeOfLife(ctx, baseRadius, palette);
      }

      ctx.restore();

      // Outer Harmonic Energy Rings (Concentric Resonators)
      drawHarmonicRings(ctx, baseRadius, palette, pulseRef.current);

      ctx.restore();

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      resizeObs.disconnect();
    };
  }, [pattern, colorTheme, rotationEnabled, particlesEnabled, glowIntensity, isFullscreen, isSessionActive, initParticles]);

  // 1. FLOWER OF LIFE (Цветок Жизни)
  const drawFlowerOfLife = (ctx: CanvasRenderingContext2D, radius: number, palette: ThemeColors) => {
    const r = radius * 0.32;
    const rings = 3;

    ctx.lineWidth = 1.3;
    ctx.strokeStyle = palette.primary;

    // Center Sphere
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    // 19 Intersecting Spheres
    for (let layer = 1; layer <= rings; layer++) {
      const count = layer * 6;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const x = Math.cos(a) * (r * layer);
        const y = Math.sin(a) * (r * layer);

        ctx.strokeStyle = layer % 2 === 0 ? palette.secondary : palette.primary;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();

        // Node intersection sparkles
        if (layer === 2 && i % 2 === 0) {
          ctx.save();
          ctx.fillStyle = palette.accent;
          ctx.beginPath();
          ctx.arc(x, y, 2.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // Outer Dual Sacred Ring Enclosure
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * 3.1, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `${palette.primary}80`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r * 3.3, 0, Math.PI * 2);
    ctx.stroke();
  };

  // 2. METATRON'S CUBE & MERKABA (Куб Метатрона)
  const drawMetatronCube = (
    ctx: CanvasRenderingContext2D,
    radius: number,
    palette: ThemeColors,
    rotation: number
  ) => {
    const nodeRadius = radius * 0.09;
    const innerDist = radius * 0.48;
    const outerDist = radius * 0.95;

    const centers: { x: number; y: number }[] = [{ x: 0, y: 0 }];

    // Inner 6 Centers
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      centers.push({ x: Math.cos(a) * innerDist, y: Math.sin(a) * innerDist });
    }

    // Outer 6 Centers
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      centers.push({ x: Math.cos(a) * outerDist, y: Math.sin(a) * outerDist });
    }

    // Draw all 78 Vector Lines between centers
    ctx.lineWidth = 1;
    for (let i = 0; i < centers.length; i++) {
      for (let j = i + 1; j < centers.length; j++) {
        const isInner = i <= 6 && j <= 6;
        ctx.strokeStyle = isInner ? `${palette.primary}cc` : `${palette.secondary}55`;
        ctx.beginPath();
        ctx.moveTo(centers[i].x, centers[i].y);
        ctx.lineTo(centers[j].x, centers[j].y);
        ctx.stroke();
      }
    }

    // Rotating Star Tetrahedron (Merkaba Light Field)
    ctx.save();
    ctx.rotate(-rotation * 2);
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.6;

    // Upward Triangle
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * (radius * 0.9);
      const y = Math.sin(a) * (radius * 0.9);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();

    // Downward Triangle
    ctx.strokeStyle = palette.primary;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 2;
      const x = Math.cos(a) * (radius * 0.9);
      const y = Math.sin(a) * (radius * 0.9);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // 13 Sacred Spheres
    centers.forEach((c, idx) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(c.x, c.y, nodeRadius, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 0 ? palette.accent : idx <= 6 ? palette.primary : palette.secondary;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = idx === 0 ? '#ffffff' : `${palette.primary}33`;
      ctx.beginPath();
      ctx.arc(c.x, c.y, idx === 0 ? 4 : 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  };

  // 3. SRI YANTRA (Шри Янтра)
  const drawSriYantra = (ctx: CanvasRenderingContext2D, radius: number, palette: ThemeColors) => {
    const size = radius * 0.92;

    // 9 Interlocking Cosmic Triangles
    const configs = [
      { up: true, scale: 1.0, col: palette.primary, width: 1.5 },
      { up: false, scale: 0.92, col: palette.secondary, width: 1.4 },
      { up: true, scale: 0.82, col: palette.primary, width: 1.2 },
      { up: false, scale: 0.74, col: palette.secondary, width: 1.2 },
      { up: true, scale: 0.64, col: palette.primary, width: 1.2 },
      { up: false, scale: 0.54, col: palette.secondary, width: 1.1 },
      { up: true, scale: 0.44, col: palette.primary, width: 1.1 },
      { up: false, scale: 0.34, col: palette.secondary, width: 1.0 },
      { up: true, scale: 0.24, col: palette.accent, width: 1.3 }
    ];

    configs.forEach(cfg => {
      ctx.strokeStyle = cfg.col;
      ctx.lineWidth = cfg.width;
      ctx.beginPath();
      const s = size * cfg.scale;
      const h = s * (Math.sqrt(3) / 2);

      if (cfg.up) {
        ctx.moveTo(0, -h * 0.62);
        ctx.lineTo(-s / 2, h * 0.38);
        ctx.lineTo(s / 2, h * 0.38);
      } else {
        ctx.moveTo(0, h * 0.62);
        ctx.lineTo(-s / 2, -h * 0.38);
        ctx.lineTo(s / 2, -h * 0.38);
      }
      ctx.closePath();
      ctx.stroke();
    });

    // 16 Lotus Petals Outer Ring
    const petalCount = 16;
    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2;
      const px = Math.cos(a) * (size * 1.05);
      const py = Math.sin(a) * (size * 1.05);
      ctx.strokeStyle = `${palette.secondary}99`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(px, py, size * 0.12, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 8 Inner Lotus Petals
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = Math.cos(a) * (size * 0.78);
      const py = Math.sin(a) * (size * 0.78);
      ctx.strokeStyle = `${palette.primary}aa`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px, py, size * 0.1, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Bindu Cosmic Zero-Point
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = palette.primary;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // 4. QUANTUM TORUS (Тороид)
  const drawQuantumTorus = (
    ctx: CanvasRenderingContext2D,
    radius: number,
    palette: ThemeColors,
    pulse: number
  ) => {
    const loops = 32;
    const rMajor = radius * 0.75;
    const rMinor = radius * 0.38;

    for (let i = 0; i < loops; i++) {
      const u = (i / loops) * Math.PI * 2 + pulse * 0.15;
      const x = Math.cos(u) * rMajor;
      const y = Math.sin(u) * (rMajor * 0.48);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(u);

      ctx.strokeStyle = i % 2 === 0 ? palette.primary : palette.secondary;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 0, rMinor, rMinor * 0.42, u * 2, 0, Math.PI * 2);
      ctx.stroke();

      // Flowing Node particles along the vortex
      if (i % 4 === 0) {
        ctx.fillStyle = palette.accent;
        ctx.beginPath();
        ctx.arc(0, -rMinor * 0.4, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // Core zero-point vortex aperture
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.15, 0, Math.PI * 2);
    ctx.stroke();
  };

  // 5. GOLDEN SPIRAL (Золотая Спираль)
  const drawGoldenSpiral = (ctx: CanvasRenderingContext2D, radius: number, palette: ThemeColors) => {
    const a = radius * 0.012;
    const b = 0.30635; // Golden ratio spiral growth
    const arms = 4;

    for (let arm = 0; arm < arms; arm++) {
      const armOffset = (arm / arms) * Math.PI * 2;
      ctx.strokeStyle = arm % 2 === 0 ? palette.primary : palette.secondary;
      ctx.lineWidth = 1.4;
      ctx.beginPath();

      for (let theta = 0; theta < Math.PI * 5.5; theta += 0.04) {
        const r = a * Math.exp(b * theta);
        if (r > radius * 1.1) break;
        const x = r * Math.cos(theta + armOffset);
        const y = r * Math.sin(theta + armOffset);

        if (theta === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Fibonacci harmonic octave circles
    const fibRadii = [radius * 0.15, radius * 0.25, radius * 0.4, radius * 0.65, radius * 1.05];
    fibRadii.forEach((rad, idx) => {
      ctx.strokeStyle = idx % 2 === 0 ? `${palette.primary}50` : `${palette.secondary}40`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.stroke();
    });

    // 12-point Sacred Dodecahedron Stars
    const points = 12;
    ctx.strokeStyle = `${palette.accent}60`;
    ctx.beginPath();
    for (let i = 0; i < points; i++) {
      const angle = (i / points) * Math.PI * 2;
      const x = Math.cos(angle) * (radius * 0.85);
      const y = Math.sin(angle) * (radius * 0.85);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  };

  // 6. TREE OF LIFE (Древо Жизни)
  const drawTreeOfLife = (ctx: CanvasRenderingContext2D, radius: number, palette: ThemeColors) => {
    const scale = radius * 0.85;
    
    // 10 Sephirot coordinates (normalized to circle)
    const sephirot = [
      { name: 'Kether', x: 0, y: -scale * 0.95 },
      { name: 'Chokmah', x: scale * 0.55, y: -scale * 0.65 },
      { name: 'Binah', x: -scale * 0.55, y: -scale * 0.65 },
      { name: 'Chesed', x: scale * 0.55, y: -scale * 0.15 },
      { name: 'Geburah', x: -scale * 0.55, y: -scale * 0.15 },
      { name: 'Tiphareth', x: 0, y: -scale * 0.05 },
      { name: 'Netzach', x: scale * 0.55, y: scale * 0.35 },
      { name: 'Hod', x: -scale * 0.55, y: scale * 0.35 },
      { name: 'Yesod', x: 0, y: scale * 0.55 },
      { name: 'Malkuth', x: 0, y: scale * 0.95 }
    ];

    // 22 Sacred Connecting Paths
    const paths: [number, number][] = [
      [0, 1], [0, 2], [0, 5],
      [1, 2], [1, 3], [1, 5],
      [2, 4], [2, 5],
      [3, 4], [3, 5], [3, 6],
      [4, 5], [4, 7],
      [5, 6], [5, 7], [5, 8],
      [6, 7], [6, 8], [6, 9],
      [7, 8], [7, 9],
      [8, 9]
    ];

    // Draw Paths
    ctx.lineWidth = 1.3;
    paths.forEach(([from, to]) => {
      ctx.strokeStyle = `${palette.secondary}80`;
      ctx.beginPath();
      ctx.moveTo(sephirot[from].x, sephirot[from].y);
      ctx.lineTo(sephirot[to].x, sephirot[to].y);
      ctx.stroke();
    });

    // Outer Enclosing Circle
    ctx.strokeStyle = `${palette.primary}60`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, scale * 1.05, 0, Math.PI * 2);
    ctx.stroke();

    // Draw 10 Sephirot Spheres
    sephirot.forEach((s, idx) => {
      const isCrownOrHeart = idx === 0 || idx === 5 || idx === 9;
      const sRadius = radius * (isCrownOrHeart ? 0.09 : 0.07);

      ctx.save();
      ctx.strokeStyle = isCrownOrHeart ? palette.accent : palette.primary;
      ctx.lineWidth = 1.6;
      ctx.fillStyle = isCrownOrHeart ? 'rgba(255, 255, 255, 0.9)' : 'rgba(232, 180, 90, 0.2)';

      ctx.beginPath();
      ctx.arc(s.x, s.y, sRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  };

  // Outer Harmonic Rings
  const drawHarmonicRings = (
    ctx: CanvasRenderingContext2D,
    radius: number,
    palette: ThemeColors,
    pulse: number
  ) => {
    const ringRadius1 = radius * 1.08;
    const ringRadius2 = radius * 1.18;

    // Outer Dashed Geometric Ring (Counter-rotating)
    ctx.save();
    ctx.rotate(-pulse * 0.1);
    ctx.strokeStyle = `${palette.primary}50`;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, ringRadius1, 0, Math.PI * 2);
    ctx.stroke();

    // 12 Astrological / Solfeggio Cardinal ticks
    ctx.setLineDash([]);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const x1 = Math.cos(a) * ringRadius1;
      const y1 = Math.sin(a) * ringRadius1;
      const x2 = Math.cos(a) * (ringRadius1 + (i % 3 === 0 ? 8 : 4));
      const y2 = Math.sin(a) * (ringRadius1 + (i % 3 === 0 ? 8 : 4));

      ctx.strokeStyle = i % 3 === 0 ? palette.accent : `${palette.secondary}80`;
      ctx.lineWidth = i % 3 === 0 ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();

    // Subtle outer halo ring
    ctx.strokeStyle = `${palette.secondary}30`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, ringRadius2, 0, Math.PI * 2);
    ctx.stroke();
  };

  const currentPatternDef = useMemo(() => {
    return SACRED_BREATH_PATTERNS.find(p => p.id === pattern) || SACRED_BREATH_PATTERNS[0];
  }, [pattern]);

  return (
    <div className="sacred-geometry-breath-wrapper" style={{ position: 'relative', width: '100%' }}>
      {/* Pattern Selector Bar */}
      <div 
        className="sacred-anchor-toolbar"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          padding: '6px 12px',
          background: 'rgba(11, 22, 38, 0.75)',
          border: '1px solid rgba(232, 180, 90, 0.22)',
          borderRadius: '16px',
          marginBottom: '14px',
          backdropFilter: 'blur(10px)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '14px' }}>{currentPatternDef.symbol}</span>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--gold)', letterSpacing: '0.04em' }}>
              САКРАЛЬНАЯ ГЕОМЕТРИЯ: <span style={{ color: '#fff' }}>{currentPatternDef.nameRu}</span>
            </div>
            <div style={{ fontSize: '9.5px', color: 'var(--mut)' }}>
              Частота: {currentPatternDef.frequencyHz} Гц · {currentPatternDef.chakra}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setShowControls(!showControls)}
            title="Настройки сакрального якоря"
            style={{
              fontSize: '10.5px',
              padding: '3px 8px',
              borderColor: showControls ? 'var(--gold)' : 'var(--line)',
              color: showControls ? 'var(--gold)' : 'var(--txt-dim)'
            }}
          >
            <Compass size={12} style={{ marginRight: '4px' }} />
            {showControls ? 'Скрыть настройки' : 'Паттерны & Свечение'}
          </button>

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setIsFullscreen(true)}
            title="Полноэкранный сакральный якорь"
            style={{ fontSize: '10.5px', padding: '3px 8px' }}
          >
            <Maximize2 size={12} />
          </button>
        </div>
      </div>

      {/* Expandable Customization Settings Drawer */}
      {showControls && (
        <div
          style={{
            background: 'rgba(7, 15, 28, 0.9)',
            border: '1px solid rgba(92, 214, 232, 0.25)',
            borderRadius: '14px',
            padding: '12px',
            marginBottom: '14px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            animation: 'fadeIn 0.2s ease-out'
          }}
        >
          {/* Pattern Buttons */}
          <div>
            <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--gold2)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              1. Выбор сакральной структуры (Мандала-якорь):
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '6px' }}>
              {SACRED_BREATH_PATTERNS.map((p) => {
                const isActive = pattern === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPattern(p.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 8px',
                      fontSize: '11px',
                      borderRadius: '10px',
                      border: `1px solid ${isActive ? 'var(--gold)' : 'rgba(255, 255, 255, 0.1)'}`,
                      background: isActive ? 'rgba(232, 180, 90, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                      color: isActive ? 'var(--gold2)' : 'var(--txt)',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <span>{p.symbol}</span>
                    <span style={{ fontWeight: isActive ? 700 : 500, fontSize: '10.5px' }}>{p.nameRu.split('(')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Themes & Toggles */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '8px' }}>
            {/* Color Palette Chips */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '10.5px', color: 'var(--txt-dim)' }}>Аура:</span>
              {[
                { id: 'gold_cyan', label: 'Золото / Циан', color: '#e8b45a' },
                { id: 'violet_emerald', label: 'Аметист', color: '#b48ce8' },
                { id: 'solar_amber', label: 'Солнце', color: '#f6ad55' },
                { id: 'prismatic_neon', label: 'Неон', color: '#00f0ff' },
                { id: 'diamond_white', label: 'Эфир', color: '#e2e8f0' }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setColorTheme(t.id as GeometryColorTheme)}
                  style={{
                    padding: '2px 7px',
                    fontSize: '9.5px',
                    borderRadius: '8px',
                    border: `1px solid ${colorTheme === t.id ? t.color : 'rgba(255, 255, 255, 0.15)'}`,
                    background: colorTheme === t.id ? `${t.color}25` : 'transparent',
                    color: colorTheme === t.id ? '#fff' : 'var(--txt-dim)',
                    cursor: 'pointer'
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Quick Toggles */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10.5px', color: 'var(--txt)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={rotationEnabled}
                  onChange={(e) => setRotationEnabled(e.target.checked)}
                />
                <span>Вращение</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10.5px', color: 'var(--txt)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={particlesEnabled}
                  onChange={(e) => setParticlesEnabled(e.target.checked)}
                />
                <span>Прана-пыль</span>
              </label>

              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ fontSize: '10px', color: 'var(--txt-dim)' }}>Свечение:</span>
                <input
                  type="range"
                  min="0.2"
                  max="1.5"
                  step="0.1"
                  value={glowIntensity}
                  onChange={(e) => setGlowIntensity(parseFloat(e.target.value))}
                  style={{ width: '60px' }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Breathing Stage Container */}
      <div 
        className="breath-stage-visual-anchor"
        style={{
          position: 'relative',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '290px'
        }}
      >
        {/* Animated Sacred Geometry Canvas Anchor Layer */}
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            width: '320px',
            height: '320px',
            maxWidth: '100%',
            maxHeight: '100%',
            borderRadius: '50%',
            pointerEvents: 'none',
            zIndex: 1
          }}
        />

        {/* Existing Breathing Elements / Circle / Overlay children slot */}
        <div style={{ position: 'relative', zIndex: 4, width: '100%', display: 'flex', justifyContent: 'center' }}>
          {children}
        </div>
      </div>

      {/* Fullscreen Meditative Visual Anchor Modal */}
      {isFullscreen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            background: '#040813',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backdropFilter: 'blur(20px)'
          }}
        >
          {/* Header toolbar */}
          <div
            style={{
              position: 'absolute',
              top: '20px',
              left: '20px',
              right: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              zIndex: 10
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '22px' }}>{currentPatternDef.symbol}</span>
              <div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: 'var(--gold)', letterSpacing: '0.05em' }}>
                  {currentPatternDef.nameRu}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--mut)' }}>
                  {currentPatternDef.desc}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              {SACRED_BREATH_PATTERNS.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPattern(p.id)}
                  className={`btn btn-sm ${pattern === p.id ? 'gold' : ''}`}
                  style={{ fontSize: '11px' }}
                >
                  {p.symbol} {p.nameRu.split(' ')[0]}
                </button>
              ))}
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setIsFullscreen(false)}
                style={{ borderColor: 'var(--gold)', color: 'var(--gold)', padding: '6px 14px' }}
              >
                ✕ Закрыть
              </button>
            </div>
          </div>

          {/* Fullscreen Canvas */}
          <canvas
            ref={fullscreenCanvasRef}
            style={{
              width: '85vmin',
              height: '85vmin',
              borderRadius: '50%',
              boxShadow: `0 0 60px ${THEME_PALETTES[colorTheme].glow}`
            }}
          />

          {/* Center Phase Feedback in Fullscreen */}
          <div
            style={{
              position: 'absolute',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              pointerEvents: 'none',
              zIndex: 6
            }}
          >
            <div
              style={{
                fontFamily: 'JetBrains Mono, monospace',
                fontSize: '18px',
                fontWeight: 800,
                color: phaseColor,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                textShadow: `0 0 16px ${phaseColor}`
              }}
            >
              {currentPhase}
            </div>
            <div style={{ fontSize: '12px', color: 'var(--mut)', marginTop: '6px' }}>
              Следите за расширением и сжатием сакральной геометрии
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
