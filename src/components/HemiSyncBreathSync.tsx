import React, { useState, useEffect, useRef } from 'react';
import { Wind, Play, Pause, Activity, Heart, Sparkles, CheckCircle2 } from 'lucide-react';
import { engine } from '../quantumbless';

interface HemiSyncBreathSyncProps {
  isActive: boolean;
  onToggleActive: (active: boolean) => void;
  onBeatOffsetChange: (offsetHz: number) => void;
  baseBeatFreq: number;
}

type BreathPhase = 'inhale' | 'hold_in' | 'exhale' | 'hold_out';

const PHASE_CONFIG: Record<BreathPhase, { name: string; duration: number; deltaHz: number; instruction: string; color: string }> = {
  inhale: {
    name: 'Вдох',
    duration: 4.5,
    deltaHz: +1.5, // Climbs into alert, bright Alpha clarity
    instruction: 'Медленный глубокий вдох через нос. Наполнение кислородом.',
    color: '#38bdf8'
  },
  hold_in: {
    name: 'Задержка',
    duration: 2.0,
    deltaHz: +0.8,
    instruction: 'Мягкая пауза на вершине. Фиксация ясности сознания.',
    color: '#34d399'
  },
  exhale: {
    name: 'Выдох',
    duration: 5.5,
    deltaHz: -1.8, // Drops deep into Theta/Delta, activating parasympathetic vagus nerve
    instruction: 'Плавный теплый выдох через приоткрытый рот. Глубокий сброс тонуса мышц.',
    color: '#a855f7'
  },
  hold_out: {
    name: 'Покой',
    duration: 2.0,
    deltaHz: -1.0,
    instruction: 'Безмолвная пустота между мыслями. Точка сингулярности.',
    color: '#ec4899'
  }
};

export const HemiSyncBreathSync: React.FC<HemiSyncBreathSyncProps> = ({
  isActive,
  onToggleActive,
  onBeatOffsetChange,
  baseBeatFreq
}) => {
  const [currentPhase, setCurrentPhase] = useState<BreathPhase>('inhale');
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState<number>(PHASE_CONFIG.inhale.duration);
  const [completedCycles, setCompletedCycles] = useState<number>(0);
  const [vagalCoherence, setVagalCoherence] = useState<number>(84);

  useEffect(() => {
    if (!isActive) {
      onBeatOffsetChange(0);
      return;
    }

    let timer: NodeJS.Timeout | null = null;
    const intervalMs = 100;

    timer = setInterval(() => {
      setPhaseSecondsLeft((prev) => {
        const next = prev - 0.1;
        if (next <= 0) {
          // Transition to next breath phase
          let nextPhase: BreathPhase = 'inhale';
          if (currentPhase === 'inhale') nextPhase = 'hold_in';
          else if (currentPhase === 'hold_in') nextPhase = 'exhale';
          else if (currentPhase === 'exhale') nextPhase = 'hold_out';
          else if (currentPhase === 'hold_out') {
            nextPhase = 'inhale';
            setCompletedCycles(c => {
              const newC = c + 1;
              if (newC % 3 === 0) {
                engine.addQuanta(15, `3 дыхательных цикла в резонансе с Hemi-Sync (Вагус +10%)`);
                setVagalCoherence(v => Math.min(99, v + 2));
              }
              return newC;
            });
          }

          setCurrentPhase(nextPhase);
          onBeatOffsetChange(PHASE_CONFIG[nextPhase].deltaHz);
          return PHASE_CONFIG[nextPhase].duration;
        }
        return next;
      });
    }, intervalMs);

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isActive, currentPhase]);

  const cfg = PHASE_CONFIG[currentPhase];
  const progressPercent = Math.max(0, Math.min(100, ((cfg.duration - phaseSecondsLeft) / cfg.duration) * 100));

  // Dynamic visual scale for breathing circle
  let scale = 1.0;
  if (currentPhase === 'inhale') {
    scale = 1.0 + (progressPercent / 100) * 0.35;
  } else if (currentPhase === 'hold_in') {
    scale = 1.35;
  } else if (currentPhase === 'exhale') {
    scale = 1.35 - (progressPercent / 100) * 0.35;
  } else {
    scale = 1.0;
  }

  return (
    <div className="p-5 rounded-2xl bg-slate-900/90 border border-sky-500/30 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-sky-950/80 border border-sky-500/40 flex items-center justify-center text-sky-400">
            <Wind className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-sky-400 font-bold uppercase">
                Биодинамический Резонатор
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-950 text-sky-300 border border-sky-500/30">
                Nervus Vagus
              </span>
            </div>
            <h4 className="text-sm font-bold text-white mt-0.5">
              Двойная Синхронизация: Дыхание + Модуляция Частоты
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => onToggleActive(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sky-500"></div>
            <span className="ml-2 text-xs font-semibold text-white">
              {isActive ? 'АКТИВЕН' : 'ОТКЛЮЧЕН'}
            </span>
          </label>
        </div>
      </div>

      <p className="text-xs text-slate-300 leading-relaxed">
        На <strong className="text-sky-300">вдохе</strong> частота биения поднимается (+1.5 Гц) для притока кислорода и ясности. На <strong className="text-purple-300">выдохе</strong> частота опускается в глубокий дельта/тета-ритм (-1.8 Гц), мгновенно активируя блуждающий нерв и снимая спазмы диафрагмы.
      </p>

      {/* Breathing Sphere & Guide Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Visual Animated Breathing Sphere */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-4 rounded-xl bg-slate-950 border border-slate-800 min-h-[160px]">
          <div className="relative flex items-center justify-center w-28 h-28">
            {/* Outer Ring */}
            <div
              className="absolute inset-0 rounded-full border-2 border-dashed transition-all duration-300"
              style={{
                borderColor: cfg.color,
                transform: `scale(${scale * 1.1})`,
                opacity: isActive ? 0.8 : 0.25
              }}
            />

            {/* Glowing Breathing Core */}
            <div
              className="w-20 h-20 rounded-full flex flex-col items-center justify-center text-center transition-all duration-300 shadow-xl"
              style={{
                background: `radial-gradient(circle, ${cfg.color}55 0%, #020713 100%)`,
                borderColor: cfg.color,
                borderWidth: 2,
                transform: `scale(${scale})`,
                boxShadow: isActive ? `0 0 25px ${cfg.color}66` : 'none'
              }}
            >
              <span className="text-xs font-extrabold text-white tracking-wider uppercase">
                {cfg.name}
              </span>
              <span className="text-[11px] font-mono text-cyan-200 mt-0.5">
                {phaseSecondsLeft.toFixed(1)} с
              </span>
            </div>
          </div>

          <div className="text-[11px] text-center font-mono text-slate-400 mt-2">
            Циклов: <strong className="text-white">{completedCycles}</strong> | Вагусный тонус: <strong className="text-emerald-400">{vagalCoherence}%</strong>
          </div>
        </div>

        {/* Dynamic Readouts & Instructions */}
        <div className="md:col-span-7 space-y-2.5">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Текущая фаза:</span>
              <span className="font-bold text-sm" style={{ color: cfg.color }}>
                {cfg.name} ({cfg.duration} сек)
              </span>
            </div>
            <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
              {cfg.instruction}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-400">Смещение биения:</div>
              <div className="text-sm font-bold font-mono mt-0.5" style={{ color: cfg.color }}>
                {isActive ? (cfg.deltaHz > 0 ? `+${cfg.deltaHz} Гц` : `${cfg.deltaHz} Гц`) : '0.0 Гц (выкл)'}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
              <div className="text-[10px] text-slate-400">Итоговая частота:</div>
              <div className="text-sm font-bold text-white font-mono mt-0.5">
                {isActive ? +(baseBeatFreq + cfg.deltaHz).toFixed(1) : baseBeatFreq} Гц
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
