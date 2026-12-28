import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Sparkles, Zap, Shield, Check, Lock, ArrowUpRight, Award, RotateCw } from 'lucide-react';
import { engine } from '../quantumbless';

export interface StreakEnergyRingProps {
  currentStreakDays: number;
  bestStreakDays: number;
  streakMultiplier: number;
  todayCompleted: boolean;
  streakShieldCount?: number;
  chargeSurgeTrigger?: number;
  onCheckIn?: () => void;
  onBuyShield?: () => void;
  onSelectMilestone?: (days: 7 | 30 | 100) => void;
}

interface MilestoneStep {
  days: number;
  label: string;
  multiplier: string;
  desc: string;
  isSpecialMilestone?: boolean;
}

const STREAK_MILESTONES: MilestoneStep[] = [
  { days: 1, label: 'Импульс', multiplier: '1.25x', desc: 'Первая активация синаптического моста' },
  { days: 3, label: 'Поток', multiplier: '1.5x', desc: 'Устойчивая стабилизация альфа-ритма' },
  { days: 7, label: 'Когерентность', multiplier: '2.0x', desc: 'Семидневная гармонизация полушарий', isSpecialMilestone: true },
  { days: 14, label: 'Мастерство', multiplier: '2.5x', desc: 'Двойной циркадный цикл Monroe Focus' },
  { days: 30, label: 'Сингулярность', multiplier: '3.0x', desc: 'Лунная трансценденция и нейропластика', isSpecialMilestone: true },
  { days: 100, label: 'Век Мастера', multiplier: '3.5x', desc: 'Квантовая сверхпроводимость сознания', isSpecialMilestone: true }
];

export const StreakEnergyRing: React.FC<StreakEnergyRingProps> = ({
  currentStreakDays,
  bestStreakDays,
  streakMultiplier,
  todayCompleted,
  streakShieldCount = 0,
  chargeSurgeTrigger,
  onCheckIn,
  onBuyShield,
  onSelectMilestone
}) => {
  const [viewMode, setViewMode] = useState<'cycle' | 'habit'>('cycle');
  const [isSurging, setIsSurging] = useState(false);
  const [showSurgeNotice, setShowSurgeNotice] = useState(false);

  // 1. Calculate next and previous milestone
  const { nextMilestone, prevMilestone, nextStep } = useMemo(() => {
    const next = STREAK_MILESTONES.find(m => m.days > currentStreakDays) || {
      days: currentStreakDays + 7,
      label: 'Квантовый Горизонт',
      multiplier: `${(streakMultiplier + 0.5).toFixed(1)}x`,
      desc: 'Расширение поля сверхсознания'
    };

    const prevList = [...STREAK_MILESTONES].reverse();
    const prev = prevList.find(m => m.days <= currentStreakDays) || {
      days: 0,
      label: 'Старт',
      multiplier: '1.0x',
      desc: 'Поле в ожидании импульса'
    };

    return {
      nextMilestone: next.days,
      prevMilestone: prev.days,
      nextStep: next
    };
  }, [currentStreakDays, streakMultiplier]);

  // 2. Cycle-based energy fill (percentage towards next milestone)
  const cycleEnergyPercent = useMemo(() => {
    if (currentStreakDays === 0) return 0;
    const range = nextMilestone - prevMilestone;
    const progress = currentStreakDays - prevMilestone;
    if (range <= 0) return 100;
    // Base floor so even 1 day shows a visible plasma charge
    const rawPct = Math.round((progress / range) * 100);
    return Math.min(100, Math.max(12, rawPct));
  }, [currentStreakDays, nextMilestone, prevMilestone]);

  // 3. Overall 21-day neuroplasticity energy fill (canonical habit threshold)
  const habitEnergyPercent = useMemo(() => {
    if (currentStreakDays === 0) return 0;
    return Math.min(100, Math.round((currentStreakDays / 21) * 100));
  }, [currentStreakDays]);

  // The target active energy fill percentage displayed by the ring and fluid core
  const targetEnergyPercent = viewMode === 'cycle' ? cycleEnergyPercent : habitEnergyPercent;

  // Dynamic state for smooth CSS animated fill-up
  const [displayedPercent, setDisplayedPercent] = useState<number>(0);
  const [counterValue, setCounterValue] = useState<number>(0);
  const prevTargetRef = useRef<number>(targetEnergyPercent);

  // Trigger surge animation
  const triggerSurgeAnimation = (isTest = false) => {
    setIsSurging(true);
    setShowSurgeNotice(true);

    try {
      engine.playTone(528, 0.4, 'triangle');
      engine.triggerQuantumFlash();
    } catch {
      // ignore
    }

    // Set starting point to previous or lower value so the user sees the smooth rise
    const startVal = Math.max(0, targetEnergyPercent - (isTest ? 35 : 25));
    setDisplayedPercent(startVal);
    setCounterValue(startVal);

    const timer1 = setTimeout(() => {
      setDisplayedPercent(targetEnergyPercent);
    }, 80);

    const timer2 = setTimeout(() => {
      setIsSurging(false);
    }, 2600);

    const timer3 = setTimeout(() => {
      setShowSurgeNotice(false);
    }, 3800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  };

  // Initial mount smooth fill animation
  useEffect(() => {
    const mountTimer = setTimeout(() => {
      setDisplayedPercent(targetEnergyPercent);
      setCounterValue(targetEnergyPercent);
    }, 150);
    return () => clearTimeout(mountTimer);
  }, []);

  // Update whenever targetEnergyPercent or viewMode changes
  useEffect(() => {
    if (prevTargetRef.current !== targetEnergyPercent) {
      prevTargetRef.current = targetEnergyPercent;
      setDisplayedPercent(targetEnergyPercent);
    }
  }, [targetEnergyPercent]);

  // Listen to chargeSurgeTrigger prop (from manual check-in or parent)
  useEffect(() => {
    if (chargeSurgeTrigger && chargeSurgeTrigger > 0) {
      triggerSurgeAnimation(false);
    }
  }, [chargeSurgeTrigger]);

  // Also listen directly to window event for cross-component neuro-modulation session completion
  useEffect(() => {
    const handleGlobalSessionComplete = () => {
      triggerSurgeAnimation(false);
    };

    window.addEventListener('hemisync-session-completed', handleGlobalSessionComplete);
    return () => {
      window.removeEventListener('hemisync-session-completed', handleGlobalSessionComplete);
    };
  }, [targetEnergyPercent]);

  // Smooth counter animation ticking up in sync with CSS transition
  useEffect(() => {
    let startTimestamp: number | null = null;
    const startVal = counterValue;
    const endVal = displayedPercent;
    if (startVal === endVal) return;

    const duration = 2000; // 2 seconds matching the CSS curve

    let animFrame: number;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min(1, (timestamp - startTimestamp) / duration);
      // Cubic bezier ease-out approximation: 1 - Math.pow(1 - progress, 3)
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (endVal - startVal) * easeProgress);
      setCounterValue(current);

      if (progress < 1) {
        animFrame = requestAnimationFrame(step);
      } else {
        setCounterValue(endVal);
      }
    };

    animFrame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animFrame);
  }, [displayedPercent]);

  // 4. Color theme & state title based on streak depth
  const energyStatus = useMemo(() => {
    if (currentStreakDays === 0) {
      return {
        title: 'Поле Разряжено',
        subtitle: 'Требуется первая сессия синхронизации',
        color: '#64748b',
        glowColor: 'rgba(100, 116, 139, 0.2)',
        gradient: 'from-slate-700 to-slate-900',
        badgeColor: 'text-slate-400 bg-slate-800/80 border-slate-700'
      };
    }
    if (currentStreakDays < 3) {
      return {
        title: 'Ионизация Поля',
        subtitle: 'Зарождение альфа-когерентности',
        color: '#38bdf8',
        glowColor: 'rgba(56, 189, 248, 0.45)',
        gradient: 'from-cyan-500 to-blue-600',
        badgeColor: 'text-cyan-300 bg-cyan-950/80 border-cyan-500/40'
      };
    }
    if (currentStreakDays < 7) {
      return {
        title: 'Устойчивый Поток',
        subtitle: `Стабилизация ритма (${currentStreakDays}/7 дн)`,
        color: '#f59e0b',
        glowColor: 'rgba(245, 158, 11, 0.55)',
        gradient: 'from-amber-400 via-orange-500 to-red-500',
        badgeColor: 'text-amber-300 bg-amber-950/80 border-amber-500/40'
      };
    }
    if (currentStreakDays < 14) {
      return {
        title: 'Семидневная Когерентность',
        subtitle: 'Глубокая фазовая синхронизация',
        color: '#10b981',
        glowColor: 'rgba(16, 185, 129, 0.55)',
        gradient: 'from-emerald-400 to-cyan-500',
        badgeColor: 'text-emerald-300 bg-emerald-950/80 border-emerald-500/40'
      };
    }
    if (currentStreakDays < 21) {
      return {
        title: 'Синаптический Мост',
        subtitle: 'Укоренение нейронной архитектуры',
        color: '#a855f7',
        glowColor: 'rgba(168, 85, 247, 0.65)',
        gradient: 'from-purple-500 via-pink-500 to-amber-400',
        badgeColor: 'text-purple-300 bg-purple-950/80 border-purple-500/40'
      };
    }
    return {
      title: 'Квантовая Сверхпроводимость',
      subtitle: 'Нейропластическая трансформация закреплена',
      color: '#ec4899',
      glowColor: 'rgba(236, 72, 153, 0.7)',
      gradient: 'from-pink-500 via-amber-400 to-cyan-400',
      badgeColor: 'text-pink-300 bg-pink-950/80 border-pink-500/40'
    };
  }, [currentStreakDays]);

  // Geometry calculations for SVG progress ring
  const ringSize = 176;
  const strokeWidth = 9;
  const radius = (ringSize - strokeWidth) / 2; // 83.5
  const circumference = 2 * Math.PI * radius; // ~524.64
  const strokeDashoffset = circumference - (circumference * displayedPercent) / 100;

  // Liquid energy fill height (clamped inside inner radius)
  const innerRadius = radius - strokeWidth - 4; // ~70.5
  const fillHeight = (2 * innerRadius * displayedPercent) / 100;
  const fillY = ringSize / 2 + innerRadius - fillHeight;

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/90 border border-amber-500/30 shadow-2xl relative overflow-hidden flex flex-col justify-between select-none">
      {/* --- EMBEDDED DEDICATED CSS ANIMATIONS --- */}
      <style>{`
        /* Smooth CSS Transition for Progress Ring Stroke */
        .energy-ring-progress-stroke {
          transition: stroke-dashoffset 2.2s cubic-bezier(0.16, 1, 0.3, 1), stroke 1s ease;
          will-change: stroke-dashoffset;
        }

        /* Smooth CSS Transition for Liquid Mass Height */
        .energy-ring-liquid-mass {
          transition: y 2.2s cubic-bezier(0.16, 1, 0.3, 1), height 2.2s cubic-bezier(0.16, 1, 0.3, 1);
          will-change: y, height;
        }

        /* Wave crest sloshing animation */
        @keyframes energyWaveSlosh {
          0%, 100% {
            transform: translateX(-8px) scaleY(1);
          }
          50% {
            transform: translateX(8px) scaleY(1.4);
          }
        }
        .energy-wave-slosh {
          animation: energyWaveSlosh 3.2s ease-in-out infinite;
          transform-origin: center;
        }

        /* Ring Surge Glow Pulse */
        @keyframes energySurgePulse {
          0% {
            filter: drop-shadow(0 0 6px rgba(245, 158, 11, 0.6));
            transform: scale(1);
          }
          25% {
            filter: drop-shadow(0 0 24px rgba(251, 191, 36, 1)) drop-shadow(0 0 45px rgba(6, 182, 212, 0.85));
            transform: scale(1.035);
          }
          50% {
            filter: drop-shadow(0 0 18px rgba(245, 158, 11, 0.9)) drop-shadow(0 0 32px rgba(168, 85, 247, 0.7));
            transform: scale(1.02);
          }
          100% {
            filter: drop-shadow(0 0 8px rgba(245, 158, 11, 0.6));
            transform: scale(1);
          }
        }
        .energy-surging {
          animation: energySurgePulse 2.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        /* Concentric Energy Shockwave */
        @keyframes energyShockwavePulse {
          0% {
            r: 32px;
            opacity: 0.95;
            stroke-width: 4.5px;
          }
          50% {
            opacity: 0.65;
          }
          100% {
            r: 88px;
            opacity: 0;
            stroke-width: 0.5px;
          }
        }
        .energy-shockwave-active {
          animation: energyShockwavePulse 2.0s cubic-bezier(0.1, 0.8, 0.3, 1) forwards;
        }

        /* Flame Ignition Pulse */
        @keyframes flameIgnitePulse {
          0%, 100% { transform: scale(1); }
          20% { transform: scale(1.45) rotate(-10deg); filter: brightness(1.6); }
          40% { transform: scale(1.25) rotate(8deg); }
          60% { transform: scale(1.35) rotate(-5deg); }
          80% { transform: scale(1.15) rotate(3deg); }
        }
        .flame-igniting {
          animation: flameIgnitePulse 2.2s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        /* Light Shimmer Sweep Along Ring */
        @keyframes strokeShimmerTravel {
          0% {
            stroke-dashoffset: 524;
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          85% {
            opacity: 0.9;
          }
          100% {
            stroke-dashoffset: 0;
            opacity: 0;
          }
        }
        .stroke-shimmer-sweep {
          animation: strokeShimmerTravel 2.2s cubic-bezier(0.2, 0.8, 0.25, 1) forwards;
        }

        /* Rising Quantum Micro-Sparks */
        @keyframes sparkAscend {
          0% {
            transform: translateY(30px) scale(0);
            opacity: 0;
          }
          30% {
            opacity: 1;
            transform: translateY(8px) scale(1.3);
          }
          100% {
            transform: translateY(-45px) scale(0.2);
            opacity: 0;
          }
        }
        .spark-1 { animation: sparkAscend 2.0s cubic-bezier(0.25, 1, 0.5, 1) 0.1s infinite; }
        .spark-2 { animation: sparkAscend 2.2s cubic-bezier(0.25, 1, 0.5, 1) 0.4s infinite; }
        .spark-3 { animation: sparkAscend 1.8s cubic-bezier(0.25, 1, 0.5, 1) 0.7s infinite; }
      `}</style>

      {/* Background radial atmosphere blur */}
      <div 
        className="absolute top-0 right-0 w-48 h-48 rounded-full blur-3xl pointer-events-none transition-all duration-700 opacity-20"
        style={{ background: energyStatus.color }}
      />

      <div>
        {/* Top bar: label and best record */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
            <Flame className={`w-4 h-4 text-amber-400 fill-current ${isSurging ? 'flame-igniting' : 'animate-pulse'}`} />
            <span>Индикатор Энергии Стрика</span>
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono text-slate-400">
              Рекорд: <strong className="text-white font-bold">{bestStreakDays} дн</strong>
            </span>
          </div>
        </div>

        {/* Surge Notification Pill Toast */}
        <AnimatePresence>
          {showSurgeNotice && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              className="mt-2.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-cyan-500/20 border border-amber-400/60 text-amber-200 text-xs font-bold text-center flex items-center justify-center gap-2 shadow-lg shadow-amber-950/40"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
              <span>Сессия Зачтена! Поле заряжено +{counterValue}%</span>
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- MAIN VISUAL PROGRESS RING & ENERGY FILL CHAMBER --- */}
        <div className="my-5 flex flex-col items-center">
          <div 
            onClick={() => triggerSurgeAnimation(true)}
            className={`relative w-[176px] h-[176px] flex items-center justify-center cursor-pointer transition-transform duration-300 ${
              isSurging ? 'energy-surging' : 'hover:scale-[1.02]'
            }`}
            title="Нажмите, чтобы просмотреть эффект зарядки энергии поля"
          >
            {/* Ambient pulsed glow behind the ring */}
            <div 
              className="absolute inset-2 rounded-full pointer-events-none transition-opacity duration-700 blur-xl"
              style={{ 
                background: energyStatus.glowColor,
                opacity: isSurging ? 0.9 : 0.25 + (displayedPercent / 100) * 0.45 
              }}
            />

            {/* SVG Ring and Liquid Plasma Chamber */}
            <svg 
              className="w-full h-full transform -rotate-90"
              viewBox={`0 0 ${ringSize} ${ringSize}`}
            >
              <defs>
                {/* Stroke Gradient */}
                <linearGradient id="streakProgressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="50%" stopColor="#f97316" />
                  <stop offset="100%" stopColor={energyStatus.color} />
                </linearGradient>

                {/* Shimmer Sweep Gradient */}
                <linearGradient id="shimmerSweepGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="50%" stopColor="#ffffff" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                </linearGradient>

                {/* Plasma Wave Gradient for internal fluid fill */}
                <linearGradient id="plasmaLiquidGrad" x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#0f172a" stopOpacity="0.9" />
                  <stop offset="40%" stopColor="#78350f" stopOpacity="0.65" />
                  <stop offset="85%" stopColor="#f59e0b" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.95" />
                </linearGradient>

                {/* Wave crest highlight */}
                <linearGradient id="waveCrestGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.3" />
                  <stop offset="50%" stopColor="#fef08a" stopOpacity="1" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.3" />
                </linearGradient>

                {/* Inner circular clipping mask for fluid */}
                <clipPath id="innerEnergyCircleClip">
                  <circle cx={ringSize / 2} cy={ringSize / 2} r={innerRadius} />
                </clipPath>
              </defs>

              {/* 1. Background Track */}
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                className="stroke-slate-950/90"
                strokeWidth={strokeWidth}
                fill="#050a15"
              />

              {/* 2. Calibration Ticks (12 Radial divisions representing cosmic/circadian hours) */}
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i * 30 * Math.PI) / 180;
                const r1 = radius - strokeWidth / 2 - 2;
                const r2 = radius + strokeWidth / 2 + 2;
                const x1 = ringSize / 2 + r1 * Math.cos(angle);
                const y1 = ringSize / 2 + r1 * Math.sin(angle);
                const x2 = ringSize / 2 + r2 * Math.cos(angle);
                const y2 = ringSize / 2 + r2 * Math.sin(angle);
                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#1e293b"
                    strokeWidth="1.5"
                  />
                );
              })}

              {/* 3. Liquid Energy Fill (Clipped inside the inner circle) */}
              <g clipPath="url(#innerEnergyCircleClip)">
                {/* Fluid Background Base */}
                <rect
                  x="0"
                  y="0"
                  width={ringSize}
                  height={ringSize}
                  fill="#030712"
                />

                {/* Rising Fluid Mass (Smooth CSS animated height & y) */}
                {displayedPercent > 0 && (
                  <>
                    <rect
                      x="0"
                      y={fillY}
                      width={ringSize}
                      height={ringSize}
                      fill="url(#plasmaLiquidGrad)"
                      className="energy-ring-liquid-mass"
                    />

                    {/* Wave Crest Line with slosh animation */}
                    <g className="energy-wave-slosh">
                      <line
                        x1="0"
                        y1={fillY}
                        x2={ringSize}
                        y2={fillY}
                        stroke="url(#waveCrestGrad)"
                        strokeWidth={isSurging ? '4' : '2.5'}
                        className="energy-ring-liquid-mass"
                      />
                    </g>

                    {/* Rising Quantum Micro-Sparks */}
                    {displayedPercent > 15 && (
                      <g className="pointer-events-none">
                        <circle cx={ringSize / 2 - 18} cy={fillY + 15} r="1.5" fill="#fef08a" className="spark-1" />
                        <circle cx={ringSize / 2 + 14} cy={fillY + 22} r="1.8" fill="#38bdf8" className="spark-2" />
                        <circle cx={ringSize / 2} cy={fillY + 10} r="1.2" fill="#fb923c" className="spark-3" />
                      </g>
                    )}
                  </>
                )}

                {/* Ambient Core Glow */}
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={innerRadius * 0.7}
                  fill={energyStatus.color}
                  opacity={0.08 + (displayedPercent / 100) * 0.22}
                  className="transition-opacity duration-700"
                />
              </g>

              {/* 4. Foreground Progress Stroke (The Active Energy Ring with CSS transition) */}
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={radius}
                stroke="url(#streakProgressGrad)"
                strokeWidth={strokeWidth}
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="energy-ring-progress-stroke"
                style={{
                  filter: `drop-shadow(0 0 ${isSurging ? '14px' : '6px'} ${energyStatus.color})`
                }}
              />

              {/* 5. Sweeping Shimmer Beam during surge */}
              {isSurging && (
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  stroke="url(#shimmerSweepGrad)"
                  strokeWidth={strokeWidth + 2}
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="stroke-shimmer-sweep pointer-events-none"
                />
              )}

              {/* 6. Concentric Expanding Shockwave on Session Completion */}
              {isSurging && (
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r="30"
                  fill="none"
                  stroke="#fbbf24"
                  className="energy-shockwave-active pointer-events-none"
                />
              )}
            </svg>

            {/* --- FOREGROUND CENTER METRICS OVERLAY --- */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none p-2 z-10">
              {/* Flame Sparkle icon */}
              <div className="flex items-center gap-1 mb-0.5">
                <Flame 
                  className={`w-4 h-4 transition-colors duration-500 ${isSurging ? 'flame-igniting' : 'animate-pulse'}`}
                  style={{ color: energyStatus.color, fill: energyStatus.color }} 
                />
              </div>

              {/* Massive Streak Days Number */}
              <div className="flex items-baseline justify-center">
                <span className="text-4xl sm:text-5xl font-black font-mono text-white tracking-tight drop-shadow-md">
                  {currentStreakDays}
                </span>
              </div>

              {/* Days Label */}
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-200 mt-0.5 font-mono drop-shadow">
                {currentStreakDays === 1 ? 'день' : currentStreakDays < 5 ? 'дня' : 'дней'}
              </span>

              {/* Energy Charge Fill Badge with Counter */}
              <div className={`mt-1 px-2.5 py-0.5 rounded-full border text-[10px] font-mono font-bold transition-all duration-300 ${
                isSurging 
                  ? 'bg-amber-400 text-slate-950 border-amber-300 scale-105 shadow-md shadow-amber-400/50' 
                  : 'bg-slate-950/80 border-amber-500/40 text-amber-300 backdrop-blur-xs shadow-sm'
              }`}>
                ⚡ {counterValue}% Заряд
              </div>
            </div>
          </div>

          {/* Energy Status Headline & Subtitle */}
          <div className="mt-3 text-center">
            <h4 className="text-sm font-extrabold text-white flex items-center justify-center gap-1.5">
              <span>{energyStatus.title}</span>
            </h4>
            <p className="text-xs text-slate-400 mt-0.5">
              {energyStatus.subtitle}
            </p>
          </div>
        </div>

        {/* --- VIEW MODE TOGGLE (Current Cycle vs 21-Day Habit) --- */}
        <div className="p-1 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center text-xs mb-4">
          <button
            type="button"
            onClick={() => setViewMode('cycle')}
            className={`flex-1 py-1.5 rounded-lg font-bold transition text-center cursor-pointer ${
              viewMode === 'cycle'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Рубеж ({nextMilestone} дн)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('habit')}
            className={`flex-1 py-1.5 rounded-lg font-bold transition text-center cursor-pointer ${
              viewMode === 'habit'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Привычка 21д
          </button>
        </div>

        {/* --- MILESTONES STEPPER TRACK --- */}
        <div className="space-y-2 pt-1 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-[11px] font-mono">
            <span className="text-slate-400">Цель цикла: {nextStep.label}</span>
            <span className="text-amber-400 font-bold">
              {currentStreakDays >= nextMilestone 
                ? 'Достигнуто!' 
                : `Осталось ${nextMilestone - currentStreakDays} дн`}
            </span>
          </div>

          {/* Milestone Ticks Bar */}
          <div className="grid grid-cols-6 gap-1">
            {STREAK_MILESTONES.map((step) => {
              const isPassed = currentStreakDays >= step.days;
              const isCurrentTarget = nextMilestone === step.days && !isPassed;
              const isSpecial = step.days === 7 || step.days === 30 || step.days === 100;

              return (
                <div
                  key={step.days}
                  onClick={() => {
                    if (isSpecial && onSelectMilestone) {
                      onSelectMilestone(step.days as 7 | 30 | 100);
                    }
                  }}
                  className={`p-1 rounded-lg text-center border transition-all ${
                    isSpecial ? 'cursor-pointer hover:scale-105 active:scale-95' : ''
                  } ${
                    isPassed
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                      : isCurrentTarget
                      ? 'bg-slate-800/90 border-cyan-400/60 text-cyan-300 ring-1 ring-cyan-400/40 shadow-sm'
                      : 'bg-slate-950/60 border-slate-800 text-slate-500'
                  }`}
                  title={`${step.label} (${step.days} дн): ${step.desc}${isSpecial ? ' (Нажмите для просмотра рубежа)' : ''}`}
                >
                  <div className="text-[10px] font-mono font-bold flex items-center justify-center gap-0.5">
                    <span>{step.days}д</span>
                    {isSpecial && <span className="text-[8px] text-amber-400">★</span>}
                  </div>
                  <div className="text-[9px] text-slate-400 truncate">
                    {isPassed ? '✓' : step.multiplier}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Multiplier and Quanta Bonus Box */}
        <div className="mt-4 p-3 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-amber-300 font-mono block">
                {streakMultiplier}x Множитель Квантов
              </span>
              <span className="text-[11px] text-slate-400">
                Ускоренное накопление XP и наград
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* --- BOTTOM ROW: STREAK SHIELD & CHECK-IN / TEST SURGE --- */}
      <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs gap-2">
        <div className="flex items-center gap-1.5 text-slate-300">
          <Shield className="w-4 h-4 text-cyan-400" />
          <span className="text-[11px]">
            Щиты: <strong className="text-white">{streakShieldCount}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onBuyShield && (
            <button
              type="button"
              onClick={onBuyShield}
              className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px] font-mono transition cursor-pointer"
              title="Защитить стрик от случайного пропуска за 100 ◈"
            >
              + Щит (100 ◈)
            </button>
          )}

          {/* Test Surge Button (available when already checked in) */}
          {todayCompleted && (
            <button
              type="button"
              onClick={() => triggerSurgeAnimation(true)}
              className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-amber-950/80 border border-slate-700 hover:border-amber-500/50 text-slate-300 hover:text-amber-300 text-[11px] font-mono transition flex items-center gap-1 cursor-pointer"
              title="Проиграть плавную CSS анимацию заполнения энергией"
            >
              <Zap className="w-3 h-3 text-amber-400" />
              <span>Тест Зарядки</span>
            </button>
          )}

          {/* Practice Check-in Button (when today is not yet checked in) */}
          {onCheckIn && !todayCompleted && (
            <button
              type="button"
              onClick={() => {
                triggerSurgeAnimation(false);
                onCheckIn();
              }}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-[11px] transition shadow-md shadow-amber-950/40 cursor-pointer flex items-center gap-1"
            >
              <Flame className="w-3.5 h-3.5 fill-current" />
              <span>Зарядить Поле</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
