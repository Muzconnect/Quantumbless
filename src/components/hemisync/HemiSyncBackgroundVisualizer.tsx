import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Sparkles, Waves, Eye, EyeOff, Sliders, Orbit, Layers, Sun, Moon } from 'lucide-react';

export type HemiSyncVisualizerMode = 'aurora' | 'waves' | 'singularity';
export type VisualizerIntensity = 'subtle' | 'balanced' | 'vibrant' | 'off';

interface HemiSyncBackgroundVisualizerProps {
  isPlaying: boolean;
  carrierHz: number;
  beatHz: number;
  waveBand?: string;
  stageVisualColor?: string;
  coherencePercent?: number;
}

const STORAGE_MODE_KEY = 'qb_hemi_bg_vis_mode_v2';
const STORAGE_INTENSITY_KEY = 'qb_hemi_bg_vis_intensity_v2';

export const HemiSyncBackgroundVisualizer: React.FC<HemiSyncBackgroundVisualizerProps> = ({
  isPlaying,
  carrierHz,
  beatHz,
  waveBand = 'Alpha',
  stageVisualColor = '#38bdf8',
  coherencePercent = 82
}) => {
  // User Configuration State
  const [mode, setMode] = useState<HemiSyncVisualizerMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MODE_KEY) as HemiSyncVisualizerMode;
      if (saved && ['aurora', 'waves', 'singularity'].includes(saved)) return saved;
    } catch {}
    return 'aurora';
  });

  const [intensity, setIntensity] = useState<VisualizerIntensity>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_INTENSITY_KEY) as VisualizerIntensity;
      if (saved && ['subtle', 'balanced', 'vibrant', 'off'].includes(saved)) return saved;
    } catch {}
    return 'balanced';
  });

  const [isControlsOpen, setIsControlsOpen] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Smooth Color Interpolation Refs (LERP)
  const currentHue1Ref = useRef<number>(196);
  const currentHue2Ref = useRef<number>(152);
  const currentHue3Ref = useRef<number>(275);
  const currentAmpRef = useRef<number>(isPlaying ? 1.0 : 0.4);

  // Map Carrier & Beat to Chromatic Hues & Essence
  const chromaticMapping = useMemo(() => {
    let baseHue = 196; // default cyan
    let toneName = 'Кристальная Лазурь';

    if (carrierHz >= 960) {
      baseHue = 278; toneName = 'Самадхи Аметист (963 Гц)';
    } else if (carrierHz >= 800) {
      baseHue = 250; toneName = 'Интуитивный Индиго (852 Гц)';
    } else if (carrierHz >= 700) {
      baseHue = 228; toneName = 'Видение Ультрамарин (741 Гц)';
    } else if (carrierHz >= 600) {
      baseHue = 205; toneName = 'Сердечный Небесный (639 Гц)';
    } else if (carrierHz >= 500) {
      baseHue = 152; toneName = 'Изумруд Трансформации (528 Гц)';
    } else if (carrierHz >= 400) {
      baseHue = 192; toneName = 'Вердиев Природный Циан (432 Гц)';
    } else if (carrierHz >= 350) {
      baseHue = 45;  toneName = 'Солнечный Янтарь (396 Гц)';
    } else if (carrierHz >= 250) {
      baseHue = 26;  toneName = 'Огненная Прана (285 Гц)';
    } else if (carrierHz >= 130) {
      baseHue = 358; toneName = 'Коренной Рубин (174 Гц)';
    } else {
      // Sub-bass / vocal calibration
      if (beatHz >= 30) {
        baseHue = 285; toneName = 'Гамма Сверхсознание';
      } else if (beatHz >= 13) {
        baseHue = 42;  toneName = 'Бета Ясность';
      } else if (beatHz >= 8) {
        baseHue = 160; toneName = 'Альфа Спокойствие';
      } else if (beatHz >= 4) {
        baseHue = 198; toneName = 'Тета Погружение';
      } else {
        baseHue = 240; toneName = 'Дельта Безмолвие';
      }
    }

    const h1 = baseHue;
    const h2 = (baseHue + 42) % 360;
    const h3 = (baseHue - 38 + 360) % 360;

    return {
      h1,
      h2,
      h3,
      toneName,
      color1: `hsl(${h1}, 85%, 60%)`,
      color2: `hsl(${h2}, 88%, 62%)`,
      color3: `hsl(${h3}, 80%, 55%)`
    };
  }, [carrierHz, beatHz]);

  // Persist settings
  const handleSetMode = (nextMode: HemiSyncVisualizerMode) => {
    setMode(nextMode);
    try { localStorage.setItem(STORAGE_MODE_KEY, nextMode); } catch {}
  };

  const handleSetIntensity = (nextIntensity: VisualizerIntensity) => {
    setIntensity(nextIntensity);
    try { localStorage.setItem(STORAGE_INTENSITY_KEY, nextIntensity); } catch {}
  };

  // Main Canvas Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container || intensity === 'off') return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animId: number;
    let time = 0;

    // Handle high DPI
    const resize = () => {
      if (!canvas || !container) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = container.getBoundingClientRect();
      const w = Math.max(300, rect.width);
      const h = Math.max(300, rect.height);

      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    // Particle nodes for ambient dust
    const particlesCount = 28;
    const particles = Array.from({ length: particlesCount }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0004,
      vy: (Math.random() - 0.5) * 0.0004,
      size: Math.random() * 2.2 + 0.8,
      phase: Math.random() * Math.PI * 2
    }));

    const render = () => {
      time += 0.015;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Smoothly interpolate hues towards target
      const targetH1 = chromaticMapping.h1;
      const targetH2 = chromaticMapping.h2;
      const targetH3 = chromaticMapping.h3;

      currentHue1Ref.current += (targetH1 - currentHue1Ref.current) * 0.045;
      currentHue2Ref.current += (targetH2 - currentHue2Ref.current) * 0.045;
      currentHue3Ref.current += (targetH3 - currentHue3Ref.current) * 0.045;

      const targetAmp = isPlaying ? 1.0 : 0.42;
      currentAmpRef.current += (targetAmp - currentAmpRef.current) * 0.035;

      const amp = currentAmpRef.current;
      const h1 = currentHue1Ref.current;
      const h2 = currentHue2Ref.current;
      const h3 = currentHue3Ref.current;

      // Base intensity multiplier
      const alphaMult = intensity === 'vibrant' ? 1.4 : intensity === 'subtle' ? 0.65 : 1.0;

      // Pulse speed governed by binaural beat
      const beatSpeed = Math.min(2.5, Math.max(0.2, beatHz * 0.12));
      const beatPulse = Math.sin(time * beatSpeed) * 0.5 + 0.5;

      if (mode === 'aurora') {
        // --- 1. AURORA MESH (Harmonic Fluid Light Blobs) ---
        ctx.globalCompositeOperation = 'screen';

        // Blob 1: Upper Left-Center (Primary Hue)
        const b1X = w * (0.32 + 0.14 * Math.sin(time * 0.6));
        const b1Y = h * (0.28 + 0.12 * Math.cos(time * 0.45));
        const b1R = Math.min(w, h) * (0.48 + 0.08 * beatPulse * amp);

        const g1 = ctx.createRadialGradient(b1X, b1Y, 0, b1X, b1Y, b1R);
        g1.addColorStop(0, `hsla(${h1}, 85%, 62%, ${(0.22 * amp * alphaMult).toFixed(3)})`);
        g1.addColorStop(0.5, `hsla(${h1}, 80%, 45%, ${(0.10 * amp * alphaMult).toFixed(3)})`);
        g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g1;
        ctx.beginPath();
        ctx.arc(b1X, b1Y, b1R, 0, Math.PI * 2);
        ctx.fill();

        // Blob 2: Right-Center (Secondary Harmonic Hue)
        const b2X = w * (0.72 + 0.12 * Math.cos(time * 0.55));
        const b2Y = h * (0.58 + 0.14 * Math.sin(time * 0.5));
        const b2R = Math.min(w, h) * (0.52 + 0.10 * (1 - beatPulse) * amp);

        const g2 = ctx.createRadialGradient(b2X, b2Y, 0, b2X, b2Y, b2R);
        g2.addColorStop(0, `hsla(${h2}, 90%, 65%, ${(0.18 * amp * alphaMult).toFixed(3)})`);
        g2.addColorStop(0.55, `hsla(${h2}, 85%, 48%, ${(0.08 * amp * alphaMult).toFixed(3)})`);
        g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g2;
        ctx.beginPath();
        ctx.arc(b2X, b2Y, b2R, 0, Math.PI * 2);
        ctx.fill();

        // Blob 3: Center Bottom (Tertiary Accent Hue)
        const b3X = w * (0.5 + 0.18 * Math.sin(time * 0.4));
        const b3Y = h * (0.82 + 0.08 * Math.cos(time * 0.65));
        const b3R = Math.min(w, h) * (0.44 + 0.06 * beatPulse * amp);

        const g3 = ctx.createRadialGradient(b3X, b3Y, 0, b3X, b3Y, b3R);
        g3.addColorStop(0, `hsla(${h3}, 82%, 58%, ${(0.16 * amp * alphaMult).toFixed(3)})`);
        g3.addColorStop(0.6, `hsla(${h3}, 75%, 40%, ${(0.06 * amp * alphaMult).toFixed(3)})`);
        g3.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g3;
        ctx.beginPath();
        ctx.arc(b3X, b3Y, b3R, 0, Math.PI * 2);
        ctx.fill();

      } else if (mode === 'waves') {
        // --- 2. BINAURAL STANDING WAVE INTERFERENCE ---
        ctx.globalCompositeOperation = 'screen';

        const focusLeftX = w * 0.3;
        const focusRightX = w * 0.7;
        const focusY = h * 0.48;
        const ringsCount = 7;
        const maxRadius = Math.max(w, h) * 0.65;

        // Wave ripples from Left Ear Focus
        for (let i = 1; i <= ringsCount; i++) {
          const phase = (time * (carrierHz * 0.008) + i * 0.4) % ringsCount;
          const r = (phase / ringsCount) * maxRadius;
          const alpha = (1 - phase / ringsCount) * 0.09 * amp * alphaMult;

          ctx.beginPath();
          ctx.arc(focusLeftX, focusY, r, 0, Math.PI * 2);
          ctx.strokeStyle = `hsla(${h1}, 85%, 60%, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Wave ripples from Right Ear Focus
        for (let i = 1; i <= ringsCount; i++) {
          const phase = (time * (carrierHz * 0.008 + beatHz * 0.02) + i * 0.4) % ringsCount;
          const r = (phase / ringsCount) * maxRadius;
          const alpha = (1 - phase / ringsCount) * 0.09 * amp * alphaMult;

          ctx.beginPath();
          ctx.arc(focusRightX, focusY, r, 0, Math.PI * 2);
          ctx.strokeStyle = `hsla(${h2}, 88%, 62%, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Central Interference Zone Glow
        const centerX = w * 0.5;
        const centerGrad = ctx.createRadialGradient(centerX, focusY, 10, centerX, focusY, maxRadius * 0.5);
        centerGrad.addColorStop(0, `hsla(${h3}, 90%, 65%, ${(0.18 * amp * alphaMult).toFixed(3)})`);
        centerGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = centerGrad;
        ctx.beginPath();
        ctx.arc(centerX, focusY, maxRadius * 0.5, 0, Math.PI * 2);
        ctx.fill();

      } else {
        // --- 3. SINGULARITY RESONANCE (Radial Torus & Harmonic Rays) ---
        ctx.globalCompositeOperation = 'screen';
        const cx = w * 0.5;
        const cy = h * 0.5;
        const baseR = Math.min(w, h) * 0.32 * (1 + beatPulse * 0.15 * amp);

        // Radial Torus Gradient
        const torusGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, baseR * 1.6);
        torusGrad.addColorStop(0, `hsla(${h1}, 95%, 70%, ${(0.24 * amp * alphaMult).toFixed(3)})`);
        torusGrad.addColorStop(0.35, `hsla(${h2}, 85%, 55%, ${(0.14 * amp * alphaMult).toFixed(3)})`);
        torusGrad.addColorStop(0.75, `hsla(${h3}, 80%, 42%, ${(0.05 * amp * alphaMult).toFixed(3)})`);
        torusGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = torusGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, baseR * 1.6, 0, Math.PI * 2);
        ctx.fill();

        // Harmonic Octave Rings
        const ringSteps = 5;
        for (let r = 1; r <= ringSteps; r++) {
          const curR = (baseR / ringSteps) * r * (1 + 0.05 * Math.sin(time * 2 + r));
          ctx.beginPath();
          ctx.arc(cx, cy, curR, 0, Math.PI * 2);
          ctx.strokeStyle = `hsla(${h2}, 85%, 65%, ${(0.12 * (1 - r / (ringSteps + 1)) * amp * alphaMult).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }

      // --- Subtle Ambient Quantum Particles ---
      ctx.globalCompositeOperation = 'screen';
      for (let p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = 1;
        if (p.x > 1) p.x = 0;
        if (p.y < 0) p.y = 1;
        if (p.y > 1) p.y = 0;

        const px = p.x * w;
        const py = p.y * h;
        const pAlpha = (Math.sin(time * 1.2 + p.phase) * 0.5 + 0.5) * 0.35 * amp * alphaMult;

        ctx.fillStyle = `hsla(${h1}, 80%, 75%, ${pAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
    };
  }, [mode, intensity, chromaticMapping, isPlaying, carrierHz, beatHz]);

  if (intensity === 'off') {
    return null;
  }

  return (
    <div 
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-0 select-none"
      aria-hidden="true"
    >
      {/* 1. Dynamic Canvas Layer */}
      <canvas 
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block pointer-events-none"
      />

      {/* 2. Layered SVG Gradient Mesh & Harmonic Lattice */}
      <svg 
        className="absolute inset-0 w-full h-full pointer-events-none opacity-40 mix-blend-screen transition-opacity duration-1000"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
      >
        <defs>
          <radialGradient id="hemiDynamicRadialGrad" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor={chromaticMapping.color1} stopOpacity={isPlaying ? '0.14' : '0.06'} />
            <stop offset="50%" stopColor={chromaticMapping.color2} stopOpacity={isPlaying ? '0.07' : '0.03'} />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hemiDynamicLinearGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={chromaticMapping.color1} stopOpacity={isPlaying ? '0.08' : '0.03'} />
            <stop offset="50%" stopColor="transparent" stopOpacity="0" />
            <stop offset="100%" stopColor={chromaticMapping.color3} stopOpacity={isPlaying ? '0.06' : '0.02'} />
          </linearGradient>
        </defs>
        <rect width="100%" height="100%" fill="url(#hemiDynamicRadialGrad)" />
        <rect width="100%" height="100%" fill="url(#hemiDynamicLinearGrad)" />
      </svg>

      {/* 3. Interactive Floating HUD Control (Pointer events enabled for button only) */}
      <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 pointer-events-auto">
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsControlsOpen(prev => !prev)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/85 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-[10px] sm:text-xs font-mono text-slate-300 backdrop-blur-md shadow-lg transition-all cursor-pointer group"
            title="Настройка динамического фонового визуализатора Hemi-Sync"
          >
            <div 
              className="w-2.5 h-2.5 rounded-full transition-all duration-500 flex-shrink-0"
              style={{
                backgroundColor: chromaticMapping.color1,
                boxShadow: isPlaying ? `0 0 8px ${chromaticMapping.color1}` : 'none',
                transform: isPlaying ? 'scale(1.15)' : 'scale(1)'
              }}
            />
            <span className="hidden sm:inline text-slate-400">Фоновый Спектр:</span>
            <span className="font-bold text-white truncate max-w-[120px] sm:max-w-none">
              {carrierHz} Гц
            </span>
            <Sliders className="w-3 h-3 text-cyan-400 group-hover:rotate-45 transition-transform" />
          </button>

          {/* Settings Popup Menu */}
          {isControlsOpen && (
            <div 
              className="absolute right-0 mt-2 w-64 p-3 rounded-2xl bg-slate-950/95 border border-slate-800 shadow-2xl backdrop-blur-xl text-slate-200 z-50 animate-fadeIn space-y-3"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold font-display text-white">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Фоновый Визуализатор</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsControlsOpen(false)}
                  className="text-slate-400 hover:text-white text-xs px-1"
                >
                  ✕
                </button>
              </div>

              {/* Tone Details */}
              <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800/80 text-[10px] font-mono space-y-1">
                <div className="text-slate-400">Хроматический тон:</div>
                <div className="text-white font-bold truncate" style={{ color: chromaticMapping.color1 }}>
                  {chromaticMapping.toneName}
                </div>
                <div className="text-slate-400 flex items-center justify-between pt-0.5">
                  <span>Бинауральное биение:</span>
                  <span className="text-cyan-300 font-bold">{beatHz} Гц ({waveBand})</span>
                </div>
              </div>

              {/* Visualizer Modes */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Режим Визуализации:
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {[
                    { id: 'aurora', label: 'Аврора', icon: Sparkles },
                    { id: 'waves', label: 'Волны', icon: Waves },
                    { id: 'singularity', label: 'Торус', icon: Orbit }
                  ].map((item) => {
                    const isSelected = mode === item.id;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSetMode(item.id as HemiSyncVisualizerMode)}
                        className={`py-1.5 px-2 rounded-lg text-[10px] font-mono font-bold flex flex-col items-center gap-1 transition cursor-pointer border ${
                          isSelected
                            ? 'bg-cyan-500/20 text-cyan-200 border-cyan-500/60 shadow-sm'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Intensity Presets */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Интенсивность Свечения:
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {[
                    { id: 'subtle', label: 'Мягко' },
                    { id: 'balanced', label: 'Баланс' },
                    { id: 'vibrant', label: 'Ярко' },
                    { id: 'off', label: 'Выкл' }
                  ].map((lvl) => {
                    const isSelected = intensity === lvl.id;
                    return (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => handleSetIntensity(lvl.id as VisualizerIntensity)}
                        className={`py-1 px-1 rounded-md text-[9.5px] font-mono font-medium transition cursor-pointer border text-center ${
                          isSelected
                            ? 'bg-amber-500/20 text-amber-200 border-amber-500/50'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                        }`}
                      >
                        {lvl.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HemiSyncBackgroundVisualizer;
