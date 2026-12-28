import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Gem, Sparkles, Shield, Award, Maximize2, Minimize2, 
  RotateCw, Zap, Flame, Heart, Eye, Sun, Volume2, VolumeX
} from 'lucide-react';
import { engine } from '../quantumbless';

interface FacetData {
  id: string;
  name: string;
  chakra: string;
  chakraColor: string;
  meaning: string;
  clarityPercent: number;
  levelRequired: number;
  isUnlocked: boolean;
}

const INITIAL_FACETS: FacetData[] = [
  { id: 'f1', name: 'Грань Заземления (Муладхара)', chakra: 'Корневая', chakraColor: '#ef4444', meaning: 'Фундамент устойчивости и доверия законам физической материи.', clarityPercent: 95, levelRequired: 1, isUnlocked: true },
  { id: 'f2', name: 'Грань Творческого Потока (Свадхистана)', chakra: 'Сакральная', chakraColor: '#f97316', meaning: 'Спонтанность, жизненная чувственность и эстетическое созидание.', clarityPercent: 88, levelRequired: 1, isUnlocked: true },
  { id: 'f3', name: 'Грань Воли & Манифестации (Манипура)', chakra: 'Солнечное сплетение', chakraColor: '#eab308', meaning: 'Внутренний огонь, дисциплина намерения и суверенность.', clarityPercent: 82, levelRequired: 2, isUnlocked: true },
  { id: 'f4', name: 'Грань Безусловного Сердца (Анахата)', chakra: 'Сердечная', chakraColor: '#10b981', meaning: 'Раскрытие сострадания, прощение и поле квантовой любви.', clarityPercent: 96, levelRequired: 2, isUnlocked: true },
  { id: 'f5', name: 'Грань Истинного Звучания (Вишудха)', chakra: 'Горловая', chakraColor: '#06b6d4', meaning: 'Чистота слова, аутентичное самовыражение и резонанс истины.', clarityPercent: 78, levelRequired: 3, isUnlocked: true },
  { id: 'f6', name: 'Грань Интуитивного Видения (Аджна)', chakra: 'Третий глаз', chakraColor: '#6366f1', meaning: 'Прямое знание, распознавание синхронистичностей и снов.', clarityPercent: 84, levelRequired: 4, isUnlocked: true },
  { id: 'f7', name: 'Грань Единого Истока (Сахасрара)', chakra: 'Коронная', chakraColor: '#a855f7', meaning: 'Трансцендентное слияние с квантовым полем Абсолюта.', clarityPercent: 91, levelRequired: 5, isUnlocked: true }
];

export const ConsciousnessCrystalMatrix: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [facets, setFacets] = useState<FacetData[]>(INITIAL_FACETS);
  const [selectedFacet, setSelectedFacet] = useState<FacetData>(INITIAL_FACETS[3]);
  const [crystalLevel, setCrystalLevel] = useState(4);
  const [crystalStageName, setCrystalStageName] = useState('Октаэдр Сердечной Когерентности');
  const [isMeditating, setIsMeditating] = useState(false);
  const [rotationSpeed, setRotationSpeed] = useState(1);
  const [quantaBalance, setQuantaBalance] = useState(0);
  const [streakDays, setStreakDays] = useState(7);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Audio tone generator for crystal meditation
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    // Load dynamic state
    try {
      const q = engine.getQuanta ? engine.getQuanta() : 150;
      setQuantaBalance(q);
      const streak = parseInt(localStorage.getItem('qb_streak') || '7', 10);
      setStreakDays(streak);

      if (streak >= 21) {
        setCrystalLevel(5);
        setCrystalStageName('64-Тетраэдрическая Матрица Мер-Ка-Ба');
      } else if (streak >= 14) {
        setCrystalLevel(4);
        setCrystalStageName('Звездный Додекаэдр Сознания');
      } else if (streak >= 7) {
        setCrystalLevel(3);
        setCrystalStageName('Октаэдр Сердечной Когерентности');
      } else {
        setCrystalLevel(2);
        setCrystalStageName('Тетраэдр Первичного Намерения');
      }
    } catch { /* ignore */ }
  }, []);

  // Audio tone for meditation
  useEffect(() => {
    if (isMeditating && soundEnabled) {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        audioCtxRef.current = new AudioContextClass();
        const ctx = audioCtxRef.current;
        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(528, now); // Solfeggio 528 Hz crystal tone

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.08, now + 2);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();

        oscRef.current = osc;
        gainRef.current = gain;
      } catch { /* ignore */ }
    } else {
      if (gainRef.current && audioCtxRef.current) {
        const ctxToClose = audioCtxRef.current;
        audioCtxRef.current = null;
        const now = ctxToClose.currentTime;
        gainRef.current.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        setTimeout(() => {
          try {
            oscRef.current?.stop();
            oscRef.current = null;
          } catch { /* ignore */ }
          if (ctxToClose.state !== 'closed') {
            ctxToClose.close().catch(() => {});
          }
        }, 500);
      }
    }
  }, [isMeditating, soundEnabled]);

  // 3D Canvas Crystal Generator
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let angleX = 0;
    let angleY = 0;
    let angleZ = 0;

    // Define 3D Polyhedron Vertices for Crystal depending on level
    const baseVertices = [
      { x: 0, y: -1.6, z: 0 }, // Top Apex
      { x: 0, y: 1.6, z: 0 },  // Bottom Apex
      { x: 1, y: 0, z: 0 },
      { x: 0, y: 0, z: 1 },
      { x: -1, y: 0, z: 0 },
      { x: 0, y: 0, z: -1 },
      // Inner Mer-Ka-Ba stars
      { x: 0.7, y: -0.7, z: 0.7 },
      { x: -0.7, y: -0.7, z: -0.7 },
      { x: 0.7, y: 0.7, z: -0.7 },
      { x: -0.7, y: 0.7, z: 0.7 },
    ];

    const edges = [
      [0, 2], [0, 3], [0, 4], [0, 5],
      [1, 2], [1, 3], [1, 4], [1, 5],
      [2, 3], [3, 4], [4, 5], [5, 2],
      // Star connections
      [6, 7], [7, 8], [8, 9], [9, 6],
      [0, 6], [0, 7], [1, 8], [1, 9]
    ];

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) * 0.24;

      angleY += 0.008 * rotationSpeed;
      angleX += 0.004 * rotationSpeed;
      angleZ = Math.sin(Date.now() / 4000) * 0.15;

      // Aura luminescence
      const auraGrad = ctx.createRadialGradient(cx, cy, scale * 0.2, cx, cy, scale * 1.8);
      auraGrad.addColorStop(0, `${selectedFacet.chakraColor}40`);
      auraGrad.addColorStop(0.5, 'rgba(14, 34, 61, 0.25)');
      auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = auraGrad;
      ctx.fillRect(0, 0, w, h);

      // Orbital Energy Rings
      for (let ring = 1; ring <= 2; ring++) {
        ctx.beginPath();
        const ringScale = scale * (1.1 + ring * 0.35);
        ctx.ellipse(cx, cy, ringScale, ringScale * 0.4, angleY * 0.5 + ring, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(92, 214, 232, ${0.15 / ring})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // 3D Point Projection
      const projected = baseVertices.map(v => {
        // Rotate around X
        let y1 = v.y * Math.cos(angleX) - v.z * Math.sin(angleX);
        let z1 = v.y * Math.sin(angleX) + v.z * Math.cos(angleX);

        // Rotate around Y
        let x2 = v.x * Math.cos(angleY) + z1 * Math.sin(angleY);
        let z2 = -v.x * Math.sin(angleY) + z1 * Math.cos(angleY);

        // Rotate around Z
        let x3 = x2 * Math.cos(angleZ) - y1 * Math.sin(angleZ);
        let y3 = x2 * Math.sin(angleZ) + y1 * Math.cos(angleZ);

        const fov = 3.5;
        const perspective = fov / (fov + z2);

        return {
          x: cx + x3 * scale * perspective,
          y: cy + y3 * scale * perspective,
          z: z2
        };
      });

      // Draw Polyhedron Faces (Translucent Crystal Shading)
      const faces = [
        [0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 5, 2],
        [1, 2, 3], [1, 3, 4], [1, 4, 5], [1, 5, 2]
      ];

      faces.forEach((face, idx) => {
        const p1 = projected[face[0]];
        const p2 = projected[face[1]];
        const p3 = projected[face[2]];

        const avgZ = (p1.z + p2.z + p3.z) / 3;
        if (avgZ > -0.5) {
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.closePath();

          const faceGrad = ctx.createLinearGradient(p1.x, p1.y, p3.x, p3.y);
          faceGrad.addColorStop(0, `rgba(92, 214, 232, ${0.12 + (idx % 2) * 0.08})`);
          faceGrad.addColorStop(1, `${selectedFacet.chakraColor}33`);
          ctx.fillStyle = faceGrad;
          ctx.fill();
        }
      });

      // Draw Edges with Crystalline Glow
      edges.forEach(([i, j]) => {
        const p1 = projected[i];
        const p2 = projected[j];

        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = `rgba(92, 214, 232, ${0.4 + (p1.z + p2.z) * 0.15})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      });

      // Draw Vertices (Glowing Nodes)
      projected.forEach((p, idx) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, idx < 2 ? 5 : 3.5, 0, Math.PI * 2);
        ctx.fillStyle = idx < 2 ? '#ffd700' : selectedFacet.chakraColor;
        ctx.shadowColor = '#5cd6e8';
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [rotationSpeed, selectedFacet]);

  return (
    <section id="quantumCrystalMatrix" className="sec-pad" style={{ background: 'linear-gradient(180deg, #06111e 0%, #0a1b2d 50%, #03080f 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Gem className="w-4 h-4 text-indigo-400" />
            <span>Живой Кристалл Сознания</span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
            <span>Уровень Матрицы {crystalLevel}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Кристаллическая Матрица Эволюции
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Генеративный сакральный кристалл растет и раскрывает новые грани с каждой завершенной практикой пранаямы, записью в дневнике и днем непрерывного страйка.
          </p>
        </div>

        {/* Crystal Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
            <span className="text-xs text-slate-400">Текущая Форма</span>
            <div className="text-sm font-bold text-cyan-300 mt-1 truncate">{crystalStageName}</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
            <span className="text-xs text-slate-400">Непрерывный Страйк</span>
            <div className="text-sm font-bold text-amber-300 mt-1 flex items-center justify-center gap-1">
              <Flame className="w-4 h-4 text-amber-400 fill-current" />
              <span>{streakDays} Дней</span>
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
            <span className="text-xs text-slate-400">Раскрыто Граней</span>
            <div className="text-sm font-bold text-emerald-300 mt-1">7 из 7 (100%)</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
            <span className="text-xs text-slate-400">Чистота Кристалла</span>
            <div className="text-sm font-bold text-purple-300 mt-1">92.4% Когерентность</div>
          </div>
        </div>

        {/* Main Stage Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Canvas 3D Viewer */}
          <div className="lg:col-span-7 p-3.5 sm:p-6 rounded-2xl bg-slate-950/80 border border-indigo-500/25 shadow-2xl relative flex flex-col items-center">
            <div className="w-full h-[300px] sm:h-[420px] relative">
              <canvas
                ref={canvasRef}
                width={520}
                height={420}
                className="w-full h-full object-contain"
              />

              {/* Rotation & Meditation Controls overlay */}
              <div className="absolute bottom-3 left-3 flex items-center gap-2">
                <button
                  onClick={() => setRotationSpeed(s => s === 1 ? 2.5 : s === 2.5 ? 0.2 : 1)}
                  className="px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-700 text-xs text-cyan-300 hover:bg-slate-800 flex items-center gap-1.5"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>Скорость: {rotationSpeed}x</span>
                </button>

                <button
                  onClick={() => {
                    setIsMeditating(!isMeditating);
                    setSoundEnabled(!isMeditating);
                  }}
                  className={`px-3 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition ${
                    isMeditating
                      ? 'bg-indigo-600 text-white border-indigo-400'
                      : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>{isMeditating ? 'Выйти из Медитации' : 'Медитация на Кристалл'}</span>
                </button>
              </div>

              <div className="absolute top-3 right-3 text-right">
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-900/60 border border-indigo-500/40 text-indigo-300">
                  {selectedFacet.chakra} Чакра
                </span>
              </div>
            </div>
          </div>

          {/* Facets Selector & Meaning Panel */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Выбрать Грань Матрицы
                </span>
                <span className="text-xs text-cyan-400 font-semibold">
                  {selectedFacet.clarityPercent}% Чистота
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {facets.map((facet) => (
                  <button
                    key={facet.id}
                    onClick={() => setSelectedFacet(facet)}
                    className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between ${
                      selectedFacet.id === facet.id
                        ? 'bg-indigo-950/80 border-indigo-400 text-white shadow-md'
                        : 'bg-slate-800/40 border-slate-700/50 text-slate-300 hover:bg-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-full shadow-sm"
                        style={{ backgroundColor: facet.chakraColor }}
                      />
                      <span className="text-xs font-semibold">{facet.name}</span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {facet.clarityPercent}%
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Facet Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950/70 border border-indigo-500/30 text-white space-y-2">
              <div className="text-xs text-indigo-300 font-semibold uppercase tracking-wider">
                Смысловой Ключ Грани
              </div>
              <h4 className="text-base font-bold text-white">
                {selectedFacet.name}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedFacet.meaning}
              </p>
              <div className="pt-2 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800">
                <span>Энергетический фокус: 528 Гц</span>
                <span className="text-emerald-400">✓ Активна в поле</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
