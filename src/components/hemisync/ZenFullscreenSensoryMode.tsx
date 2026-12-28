import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Maximize2, Minimize2, Lock, Unlock, Moon, Volume2, VolumeX, 
  Wind, Clock, Sparkles, Activity, ShieldCheck, Eye, EyeOff
} from 'lucide-react';
import { ChladniLissajousVisualizer } from './ChladniLissajousVisualizer';
import { engine } from '../../quantumbless';

interface ZenFullscreenSensoryModeProps {
  isOpen: boolean;
  onClose: () => void;
  carrierHz?: number;
  beatHz?: number;
  title?: string;
  bandName?: string;
}

export const ZenFullscreenSensoryMode: React.FC<ZenFullscreenSensoryModeProps> = ({
  isOpen,
  onClose,
  carrierHz = 216,
  beatHz = 4.5,
  title = 'Focus 10: Ум Бодрствует, Тело Спит',
  bandName = 'THETA'
}) => {
  const [visualMode, setVisualMode] = useState<'lissajous' | 'chladni' | 'sacred_mandala'>('lissajous');
  const [isLocked, setIsLocked] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState<number | null>(30);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(30 * 60);
  const [breathePhase, setBreathePhase] = useState<'inhale' | 'hold1' | 'exhale' | 'hold2'>('inhale');
  const [breatheText, setBreatheText] = useState('Вдох (4с)');
  const [breatheSecondsLeft, setBreatheSecondsLeft] = useState(4);
  const [hudVisible, setHudVisible] = useState(true);
  const [unlockTouchCount, setUnlockTouchCount] = useState(0);

  // Fullscreen toggle
  useEffect(() => {
    if (!isOpen) return;

    // Try native fullscreen
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch {}

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isLocked) {
        onClose();
      }
      if (e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') {
        if (!isLocked) onClose();
      }
    };

    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
      } catch {}
    };
  }, [isOpen, isLocked, onClose]);

  // Breathing Cycle Timer (Coherent 4-4-4-4 box or 4-2-6-2 rhythm)
  useEffect(() => {
    if (!isOpen) return;

    let sec = 4;
    let phase: 'inhale' | 'hold1' | 'exhale' | 'hold2' = 'inhale';

    const interval = setInterval(() => {
      sec -= 1;
      if (sec <= 0) {
        if (phase === 'inhale') {
          phase = 'hold1';
          sec = 4;
          setBreatheText('Задержка (4с)');
        } else if (phase === 'hold1') {
          phase = 'exhale';
          sec = 6;
          setBreatheText('Глубокий выдох (6с)');
        } else if (phase === 'exhale') {
          phase = 'hold2';
          sec = 2;
          setBreatheText('Покой (2с)');
        } else {
          phase = 'inhale';
          sec = 4;
          setBreatheText('Мягкий вдох (4с)');
        }
        setBreathePhase(phase);
      }
      setBreatheSecondsLeft(sec);
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen]);

  // Fade-Out Sleep Timer
  useEffect(() => {
    if (!isOpen || remainingSeconds === null) return;

    const timer = setInterval(() => {
      setRemainingSeconds(prev => {
        if (prev === null) return null;
        if (prev <= 1) {
          // Timer finished
          engine.addQuanta(40, 'Завершена полная сессия глубокого транса');
          try {
            window.dispatchEvent(new CustomEvent('quantum:audioFadeOutComplete'));
          } catch {}
          return 0;
        }

        // In the final 2 minutes (120s), smooth logarithmic fade out signal
        if (prev <= 120 && prev % 15 === 0) {
          try {
            window.dispatchEvent(new CustomEvent('quantum:audioFadeOutStep', {
              detail: { factor: Math.max(0.05, prev / 120) }
            }));
          } catch {}
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, remainingSeconds]);

  if (!isOpen) return null;

  const formatTime = (secs: number | null) => {
    if (secs === null) return '--:--';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const handleScreenTouch = () => {
    if (isLocked) {
      setUnlockTouchCount(prev => {
        const next = prev + 1;
        if (next >= 3) {
          setIsLocked(false);
          return 0;
        }
        return next;
      });
    }
  };

  return (
    <div
      onClick={handleScreenTouch}
      className="fixed inset-0 z-[9999] bg-slate-950 text-white flex flex-col justify-between overflow-hidden select-none cursor-default"
      style={{ touchAction: isLocked ? 'none' : 'auto' }}
    >
      {/* Background Visualizer Canvas */}
      <div className="absolute inset-0 z-0">
        <ChladniLissajousVisualizer
          mode={visualMode}
          carrierHz={carrierHz}
          beatHz={beatHz}
          accentColor={
            bandName.toLowerCase().includes('delta') ? '#6366f1' :
            bandName.toLowerCase().includes('theta') ? '#38bdf8' :
            bandName.toLowerCase().includes('alpha') ? '#34d399' :
            bandName.toLowerCase().includes('gamma') ? '#f59e0b' : '#38bdf8'
          }
          isBreathing={true}
        />
      </div>

      {/* Screen Lock Overlay */}
      {isLocked && (
        <div className="absolute inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-900/90 border border-slate-700 flex items-center justify-center mb-4 text-cyan-400">
            <Lock className="w-8 h-8" />
          </div>
          <h4 className="text-xl font-bold">Экран Заблокирован</h4>
          <p className="text-sm text-slate-400 mt-2 max-w-sm">
            Защита от случайных касаний в глубокой медитации. Коснитесь экрана еще {3 - unlockTouchCount} раза, чтобы разблокировать.
          </p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsLocked(false);
              setUnlockTouchCount(0);
            }}
            className="mt-6 px-6 py-2.5 rounded-2xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/50 font-bold text-xs"
          >
            Снять Блокировку
          </button>
        </div>
      )}

      {/* TOP HUD BAR */}
      <AnimatePresence>
        {hudVisible && !isLocked && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="relative z-20 p-4 sm:p-6 flex items-center justify-between bg-gradient-to-b from-slate-950/80 to-transparent"
          >
            {/* Title & Frequencies */}
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
                  ZEN SENSORY PORTAL • {bandName}
                </span>
                <h2 className="text-base sm:text-lg font-black text-white">{title}</h2>
                <div className="text-xs font-mono text-cyan-300 flex items-center gap-2">
                  <span>Несущая: {carrierHz} Гц</span>
                  <span>•</span>
                  <span>Ритм: {beatHz} Гц</span>
                </div>
              </div>
            </div>

            {/* Top Right Controls */}
            <div className="flex items-center gap-2">
              {/* Visual Mode Selector */}
              <div className="hidden md:flex items-center gap-1 bg-slate-900/80 p-1 rounded-2xl border border-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => setVisualMode('lissajous')}
                  className={`px-3 py-1 rounded-xl transition ${visualMode === 'lissajous' ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-slate-400'}`}
                >
                  Лиссажу
                </button>
                <button
                  type="button"
                  onClick={() => setVisualMode('chladni')}
                  className={`px-3 py-1 rounded-xl transition ${visualMode === 'chladni' ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-slate-400'}`}
                >
                  Хладни
                </button>
                <button
                  type="button"
                  onClick={() => setVisualMode('sacred_mandala')}
                  className={`px-3 py-1 rounded-xl transition ${visualMode === 'sacred_mandala' ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-slate-400'}`}
                >
                  Мандала
                </button>
              </div>

              {/* Lock Button */}
              <button
                type="button"
                onClick={() => setIsLocked(true)}
                className="p-2.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-800 transition"
                title="Заблокировать экран от касаний"
              >
                <Lock className="w-4 h-4" />
              </button>

              {/* Toggle HUD Visibility */}
              <button
                type="button"
                onClick={() => setHudVisible(false)}
                className="p-2.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 border border-slate-800 transition"
                title="Скрыть интерфейс"
              >
                <EyeOff className="w-4 h-4" />
              </button>

              {/* Exit Zen Mode */}
              <button
                type="button"
                onClick={onClose}
                className="p-2.5 rounded-2xl bg-slate-900/80 hover:bg-rose-950 text-slate-300 hover:text-rose-400 border border-slate-800 transition"
                title="Выйти из Zen-режима (Esc / F)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CENTER: COHERENT BREATHING HALO */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto pointer-events-none">
        <motion.div
          animate={{
            scale:
              breathePhase === 'inhale' ? 1.35 :
              breathePhase === 'hold1' ? 1.35 :
              breathePhase === 'exhale' ? 0.9 : 0.9,
            opacity: [0.7, 1, 0.7]
          }}
          transition={{
            duration: breathePhase === 'inhale' ? 4 : breathePhase === 'exhale' ? 6 : 2,
            ease: 'easeInOut'
          }}
          className="w-48 h-48 sm:w-64 sm:h-64 rounded-full border border-cyan-500/40 bg-cyan-950/20 backdrop-blur-[2px] flex flex-col items-center justify-center shadow-2xl shadow-cyan-500/20"
        >
          <Wind className="w-6 h-6 text-cyan-400 mb-1 animate-pulse" />
          <div className="text-sm sm:text-base font-extrabold text-white text-center px-4">
            {breatheText}
          </div>
          <div className="text-2xl sm:text-3xl font-mono font-black text-cyan-300 mt-1">
            {breatheSecondsLeft}
          </div>
          <div className="text-[10px] font-mono text-slate-400 uppercase mt-1">
            Когерентность
          </div>
        </motion.div>
      </div>

      {/* BOTTOM HUD BAR: SLEEP TIMER & FADE-OUT */}
      <AnimatePresence>
        {hudVisible && !isLocked && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="relative z-20 p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 bg-gradient-to-t from-slate-950/90 to-transparent"
          >
            {/* Sleep Timer Preset Selector */}
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-mono text-slate-400">Таймер с угасанием (Fade-out):</span>
              {[15, 30, 45, 60].map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setTimerMinutes(m);
                    setRemainingSeconds(m * 60);
                  }}
                  className={`px-2.5 py-1 rounded-xl text-xs font-mono font-bold transition ${
                    timerMinutes === m
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {m}м
                </button>
              ))}
            </div>

            {/* Remaining Time & Status */}
            <div className="flex items-center gap-4">
              <div className="text-right font-mono">
                <div className="text-[10px] uppercase text-slate-400">Осталось до плавного завершения</div>
                <div className="text-lg font-black text-amber-300">{formatTime(remainingSeconds)}</div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition shadow-lg shadow-cyan-500/20"
              >
                Завершить Сессию
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bring HUD back if hidden */}
      {!hudVisible && !isLocked && (
        <button
          type="button"
          onClick={() => setHudVisible(true)}
          className="fixed top-6 right-6 z-30 p-3 rounded-full bg-slate-900/80 hover:bg-slate-800 text-cyan-300 border border-slate-700 shadow-xl"
          title="Показать элементы управления"
        >
          <Eye className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};
