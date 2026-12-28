import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Zap, Award, Bell, Volume2, Eye, ShieldCheck, X, CheckCircle2 } from 'lucide-react';

export interface CoherenceThresholdInfo {
  threshold: number;
  levelTitle: string;
  badge: string;
  colorHex: string;
  glowRgba: string;
  bonusQuanta: number;
  description: string;
  chimeFrequencies: number[];
}

export const COHERENCE_THRESHOLDS: Record<number, CoherenceThresholdInfo> = {
  85: {
    threshold: 85,
    levelTitle: 'Гармонический Прорыв',
    badge: 'HARMONIC FLOW',
    colorHex: '#06b6d4', // Cyan
    glowRgba: 'rgba(6, 182, 212, 0.35)',
    bonusQuanta: 25,
    description: 'Ламинарная орбитальная циркуляция. Поле вошло в фазовое равновесие.',
    chimeFrequencies: [432, 648]
  },
  90: {
    threshold: 90,
    levelTitle: 'Квантовая Синхронизация',
    badge: 'QUANTUM LOCK',
    colorHex: '#10b981', // Emerald
    glowRgba: 'rgba(16, 185, 129, 0.40)',
    bonusQuanta: 50,
    description: 'Идеальный полушарный баланс. Сингулярность сжата до нулевой точки.',
    chimeFrequencies: [528, 792]
  },
  95: {
    threshold: 95,
    levelTitle: 'Сверхпроводимость Сознания',
    badge: 'SUPERCONDUCTING',
    colorHex: '#a855f7', // Purple/Violet
    glowRgba: 'rgba(168, 85, 247, 0.45)',
    bonusQuanta: 100,
    description: 'Сверхпроводящий резонанс. Квантовая энтропия минимальна.',
    chimeFrequencies: [639, 958.5, 1278]
  },
  98: {
    threshold: 98,
    levelTitle: 'Абсолютный Резонанс',
    badge: 'SINGULARITY PEAK',
    colorHex: '#f59e0b', // Amber/Gold
    glowRgba: 'rgba(245, 158, 11, 0.55)',
    bonusQuanta: 250,
    description: 'Абсолютный пик когерентности. Полное слияние наблюдателя и поля.',
    chimeFrequencies: [852, 1056, 1704]
  }
};

export interface CoherenceAlertConfig {
  enabled: boolean;
  enableVisualFlash: boolean;
  enableNotificationToast: boolean;
  enableAudioChime: boolean;
  enableVibration: boolean;
  minThreshold: 85 | 90 | 95;
}

export interface ActiveCoherenceAlert {
  id: string;
  threshold: number;
  score: number;
  info: CoherenceThresholdInfo;
  timestamp: number;
}

interface QuantumFieldCoherenceAlertProps {
  activeAlert: ActiveCoherenceAlert | null;
  onDismissAlert: () => void;
  isVisualFlashActive: boolean;
  flashColor?: string;
  config: CoherenceAlertConfig;
  className?: string;
}

export const QuantumFieldCoherenceAlert: React.FC<QuantumFieldCoherenceAlertProps> = ({
  activeAlert,
  onDismissAlert,
  isVisualFlashActive,
  flashColor = '#10b981',
  config,
  className = ''
}) => {
  // -------------------------------------------------------------
  // 1. GENTLE VISUAL FLASH (AMBIENT AURORA VIGNETTE & RADIAL PULSE)
  // -------------------------------------------------------------
  return (
    <>
      {/* Gentle Visual Flash Overlay (Calm Aurora vignette glow) */}
      <AnimatePresence>
        {isVisualFlashActive && config.enableVisualFlash && (
          <motion.div
            key="visual-coherence-flash"
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: [0, 0.85, 0.3, 0.65, 0],
              transition: { duration: 2.2, ease: 'easeInOut' } 
            }}
            exit={{ opacity: 0, transition: { duration: 0.8 } }}
            className="absolute inset-0 pointer-events-none z-30 overflow-hidden rounded-3xl"
            style={{
              boxShadow: `inset 0 0 80px 20px ${flashColor}40, inset 0 0 160px 40px ${flashColor}20`
            }}
          >
            {/* Ambient Radial Flare Center */}
            <div 
              className="absolute inset-0 opacity-40 blur-2xl pointer-events-none"
              style={{
                background: `radial-gradient(circle at 50% 50%, ${flashColor}50 0%, ${flashColor}15 45%, transparent 75%)`
              }}
            />
            {/* Top & Bottom Resonant Ethereal Horizon Lines */}
            <div 
              className="absolute top-0 inset-x-0 h-1 blur-xs"
              style={{ backgroundColor: flashColor, boxShadow: `0 0 16px ${flashColor}` }}
            />
            <div 
              className="absolute bottom-0 inset-x-0 h-1 blur-xs"
              style={{ backgroundColor: flashColor, boxShadow: `0 0 16px ${flashColor}` }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. FLOATING UI NOTIFICATION TOAST (HIGH-VALUE THRESHOLD ACHIEVEMENT) */}
      <AnimatePresence>
        {activeAlert && config.enableNotificationToast && (
          <motion.div
            key={`coherence-toast-${activeAlert.id}`}
            initial={{ opacity: 0, y: -24, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            className={`absolute top-4 inset-x-3 sm:inset-x-8 z-40 flex justify-center pointer-events-auto ${className}`}
          >
            <div 
              className="relative max-w-lg w-full p-4 rounded-2xl bg-slate-950/95 border backdrop-blur-xl shadow-2xl overflow-hidden flex items-start gap-3.5"
              style={{
                borderColor: `${activeAlert.info.colorHex}70`,
                boxShadow: `0 12px 35px -8px ${activeAlert.info.colorHex}45, 0 0 20px 0 ${activeAlert.info.colorHex}25`
              }}
            >
              {/* Subtle top indicator bar */}
              <div 
                className="absolute top-0 inset-x-0 h-1"
                style={{ backgroundColor: activeAlert.info.colorHex }}
              />

              {/* Milestone Glowing Badge Icon */}
              <div 
                className="p-2.5 rounded-xl flex-shrink-0 flex items-center justify-center relative mt-0.5"
                style={{ 
                  backgroundColor: `${activeAlert.info.colorHex}25`,
                  border: `1px solid ${activeAlert.info.colorHex}60`
                }}
              >
                <Sparkles 
                  className="w-5 h-5 animate-pulse"
                  style={{ color: activeAlert.info.colorHex }}
                />
                <span 
                  className="absolute -top-1 -right-1 flex h-2.5 w-2.5"
                >
                  <span 
                    className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                    style={{ backgroundColor: activeAlert.info.colorHex }}
                  />
                  <span 
                    className="relative inline-flex rounded-full h-2.5 w-2.5"
                    style={{ backgroundColor: activeAlert.info.colorHex }}
                  />
                </span>
              </div>

              {/* Alert Content */}
              <div className="flex-1 min-w-0 pr-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span 
                    className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider"
                    style={{ 
                      backgroundColor: `${activeAlert.info.colorHex}20`,
                      color: activeAlert.info.colorHex,
                      border: `1px solid ${activeAlert.info.colorHex}40`
                    }}
                  >
                    {activeAlert.info.badge} • {activeAlert.threshold}%
                  </span>

                  <span className="text-xs font-mono font-black text-slate-100 flex items-center gap-1">
                    <span>Счёт:</span>
                    <span style={{ color: activeAlert.info.colorHex }}>
                      {activeAlert.score.toFixed(1)}%
                    </span>
                  </span>

                  {activeAlert.info.bonusQuanta > 0 && (
                    <span className="text-[11px] font-mono font-bold text-amber-300 flex items-center gap-0.5 bg-amber-500/15 px-1.5 py-0.5 rounded-md border border-amber-500/30">
                      <Zap className="w-3 h-3 text-amber-400" />
                      +{activeAlert.info.bonusQuanta} Квантов
                    </span>
                  )}
                </div>

                <h4 className="text-sm font-bold text-slate-100 mt-1 flex items-center gap-1.5">
                  <span>{activeAlert.info.levelTitle}</span>
                </h4>

                <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
                  {activeAlert.info.description}
                </p>
              </div>

              {/* Dismiss Button */}
              <button
                type="button"
                id="dismissCoherenceAlertBtn"
                onClick={onDismissAlert}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 transition cursor-pointer flex-shrink-0"
                title="Закрыть уведомление"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
