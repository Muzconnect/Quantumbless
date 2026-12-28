import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Sliders, X, Play, Square, ArrowLeftRight, Check, Sparkles, Volume2 } from 'lucide-react';
import { engine } from '../../quantumbless';

interface AudioABComparatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ComparisonPair {
  id: string;
  title: string;
  description: string;
  channelA: { name: string; freq: number; type: 'sine' | 'triangle' | 'noise'; noiseType?: string; sub: string };
  channelB: { name: string; freq: number; type: 'sine' | 'triangle' | 'noise'; noiseType?: string; sub: string };
}

const COMPARISON_PAIRS: ComparisonPair[] = [
  {
    id: 'pair_432_vs_440',
    title: '432 Гц (Верди / Природа) против 440 Гц (ISO Стандарт)',
    description: 'Сравните биологический резонанс воды и клеток (432 Гц) с современным индустриальным строем (440 Гц).',
    channelA: { name: '432 Гц Сакральный', freq: 432, type: 'sine', sub: 'Золотое сечение, сонастройка с биополем' },
    channelB: { name: '440 Гц Концертный', freq: 440, type: 'sine', sub: 'Стандартный строй оркестров с 1939 г.' }
  },
  {
    id: 'pair_schumann_vs_alpha',
    title: '7.83 Гц (Резонанс Шумана) против 10.0 Гц (Классическая Альфа)',
    description: 'Оцените разницу между пульсом электромагнитного поля Земли (7.83 Гц) и фокусом спокойного бодрствования (10 Гц).',
    channelA: { name: '7.83 Гц Шуман (Земля)', freq: 7.83, type: 'sine', sub: 'Ионосферный волновод Земли' },
    channelB: { name: '10.0 Гц Альфа-Поток', freq: 10.0, type: 'sine', sub: 'Релаксация с сохранением концентрации' }
  },
  {
    id: 'pair_solfeggio_528_639',
    title: '528 Гц (ДНК Трансформация) против 639 Гц (Сердечные Связи)',
    description: 'Сравнение частоты клеточного обновления (528 Гц) с частотой гармонизации межличностного резонанса (639 Гц).',
    channelA: { name: '528 Гц Сольфеджио (MI)', freq: 528, type: 'sine', sub: 'Частота чуда и регенерации теломер' },
    channelB: { name: '639 Гц Сольфеджио (FA)', freq: 639, type: 'sine', sub: 'Гармония отношений и открытие анахаты' }
  }
];

export const AudioABComparatorModal: React.FC<AudioABComparatorModalProps> = ({ isOpen, onClose }) => {
  const [activePairIndex, setActivePairIndex] = useState(0);
  const [activeChannel, setActiveChannel] = useState<'A' | 'B'>('A');
  const [isPlaying, setIsPlaying] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const pair = COMPARISON_PAIRS[activePairIndex];

  const stopSound = () => {
    try {
      if (oscRef.current) {
        oscRef.current.stop();
        oscRef.current.disconnect();
        oscRef.current = null;
      }
    } catch {}
    setIsPlaying(false);
  };

  const startSound = (channel: 'A' | 'B') => {
    stopSound();
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }

    const ctx = audioCtxRef.current;
    const currentTarget = channel === 'A' ? pair.channelA : pair.channelB;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = currentTarget.type === 'sine' ? 'sine' : 'triangle';
    // If it's a sub-audible beat like 7.83 Hz, synthesize a carrier at 200 Hz with that beat modulation
    if (currentTarget.freq < 20) {
      osc.frequency.setValueAtTime(200 + currentTarget.freq, ctx.currentTime);
    } else {
      osc.frequency.setValueAtTime(currentTarget.freq, ctx.currentTime);
    }

    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    oscRef.current = osc;
    gainRef.current = gain;
    setIsPlaying(true);
    setActiveChannel(channel);
  };

  // Switch between A and B instantly with smooth cross-frequency ramp
  const toggleChannel = (target: 'A' | 'B') => {
    setActiveChannel(target);
    if (!isPlaying) {
      startSound(target);
      return;
    }

    const ctx = audioCtxRef.current;
    const osc = oscRef.current;
    if (ctx && osc) {
      const currentTarget = target === 'A' ? pair.channelA : pair.channelB;
      const targetFreq = currentTarget.freq < 20 ? 200 + currentTarget.freq : currentTarget.freq;
      osc.frequency.cancelScheduledValues(ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(targetFreq, ctx.currentTime + 0.08);
      engine.addQuanta(5, `A/B тест: переключение на ${currentTarget.name}`);
    } else {
      startSound(target);
    }
  };

  useEffect(() => {
    return () => {
      stopSound();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-xl rounded-3xl bg-slate-950 border border-cyan-500/40 shadow-2xl p-6 sm:p-8 relative text-white space-y-6"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            stopSound();
            onClose();
          }}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-2">
            <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-400" />
            <span>Instant A/B Audio Comparator</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Звуковой A/B Компаратор Частот
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Развивайте слуховую чувствительность, сравнивая тонкие различия акустических спектров в реальном времени без задержек.
          </p>
        </div>

        {/* Pair Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {COMPARISON_PAIRS.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                stopSound();
                setActivePairIndex(idx);
                setActiveChannel('A');
              }}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                activePairIndex === idx
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {p.id === 'pair_432_vs_440' ? '432 vs 440 Гц' :
               p.id === 'pair_schumann_vs_alpha' ? 'Шуман vs Альфа' : '528 vs 639 Гц'}
            </button>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <h4 className="text-sm font-extrabold text-white">{pair.title}</h4>
          <p className="text-xs text-slate-400 mt-1">{pair.description}</p>
        </div>

        {/* Dual A / B Interactive Cards */}
        <div className="grid grid-cols-2 gap-4">
          {/* Card A */}
          <div
            onClick={() => toggleChannel('A')}
            className={`cursor-pointer p-5 rounded-3xl border-2 transition relative flex flex-col justify-between ${
              activeChannel === 'A' && isPlaying
                ? 'bg-cyan-950/40 border-cyan-400 shadow-xl shadow-cyan-500/20 scale-[1.02]'
                : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center font-mono font-black text-cyan-300 text-sm">
                  A
                </span>
                {activeChannel === 'A' && isPlaying && (
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500 text-slate-950 font-bold text-[10px] animate-pulse">
                    АКТИВЕН
                  </span>
                )}
              </div>
              <h5 className="text-sm font-bold text-white mt-3">{pair.channelA.name}</h5>
              <p className="text-[11px] text-slate-400 mt-1">{pair.channelA.sub}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs font-mono text-cyan-300">
              {pair.channelA.freq} Гц
            </div>
          </div>

          {/* Card B */}
          <div
            onClick={() => toggleChannel('B')}
            className={`cursor-pointer p-5 rounded-3xl border-2 transition relative flex flex-col justify-between ${
              activeChannel === 'B' && isPlaying
                ? 'bg-emerald-950/40 border-emerald-400 shadow-xl shadow-emerald-500/20 scale-[1.02]'
                : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center font-mono font-black text-emerald-300 text-sm">
                  B
                </span>
                {activeChannel === 'B' && isPlaying && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 font-bold text-[10px] animate-pulse">
                    АКТИВЕН
                  </span>
                )}
              </div>
              <h5 className="text-sm font-bold text-white mt-3">{pair.channelB.name}</h5>
              <p className="text-[11px] text-slate-400 mt-1">{pair.channelB.sub}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800/80 text-xs font-mono text-emerald-300">
              {pair.channelB.freq} Гц
            </div>
          </div>
        </div>

        {/* Global Play / Stop Switcher */}
        <div className="flex items-center gap-3">
          {!isPlaying ? (
            <button
              type="button"
              onClick={() => startSound(activeChannel)}
              className="flex-1 py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Запустить Сравнение (Слушать канал {activeChannel})</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopSound}
              className="flex-1 py-3 rounded-2xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 font-black text-xs transition flex items-center justify-center gap-2"
            >
              <Square className="w-4 h-4 fill-current" />
              <span>Остановить Воспроизведение</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => toggleChannel(activeChannel === 'A' ? 'B' : 'A')}
            className="px-5 py-3 rounded-2xl bg-slate-900 hover:bg-slate-850 text-white border border-slate-700 text-xs font-bold transition flex items-center gap-1.5"
            title="Быстро переключить A/B"
          >
            <ArrowLeftRight className="w-4 h-4 text-cyan-400" />
            <span>Переключить (A ↔ B)</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
};
