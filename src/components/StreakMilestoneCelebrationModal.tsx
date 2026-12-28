import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, Sparkles, Flame, Zap, Shield, Crown, 
  CheckCircle2, Share2, X, Star, Copy, Check, ArrowRight, Award
} from 'lucide-react';
import { engine } from '../quantumbless';

export type StreakMilestoneDay = 7 | 30 | 100;

export interface StreakMilestoneInfo {
  days: StreakMilestoneDay;
  title: string;
  stageName: string;
  rarity: 'rare' | 'epic' | 'legendary';
  icon: string;
  xpBonus: number;
  quantaBonus: number;
  quote: string;
  neuroDescription: string;
  perks: string[];
  themeColor: string;
  accentGlow: string;
}

export const STREAK_MILESTONES_DATA: Record<StreakMilestoneDay, StreakMilestoneInfo> = {
  7: {
    days: 7,
    title: 'Семидневная Когерентность',
    stageName: 'Фазовая Синхронизация Полушарий (Phase Coherence 1.0)',
    rarity: 'rare',
    icon: '⚡',
    xpBonus: 500,
    quantaBonus: 150,
    quote: '«Мозг больше не работает как два разрозненных органа. Мозолистое тело проводит импульсы с минимальным фазовым сопротивлением.»',
    neuroDescription: 'Завершен полный 7-дневный циркадный цикл нейромодуляции. Достигнута устойчивая синхрония альфа/тета ритмов, снижен фоновый уровень стресса, устранены межполушарные задержки.',
    perks: [
      'Постоянный множитель 2.0x к получаемым квантам осознанности',
      'Квантовый Щит Когерентности (+1 бесплатный щит)',
      'Редкий артефакт в профиль: «Семидневная Когерентность»'
    ],
    themeColor: '#10b981',
    accentGlow: 'rgba(16, 185, 129, 0.6)'
  },
  30: {
    days: 30,
    title: 'Лунная Трансценденция Monroe Focus',
    stageName: 'Закрепление Нейропластического Каркаса (Neuroplastic Lock)',
    rarity: 'epic',
    icon: '🌙',
    xpBonus: 1500,
    quantaBonus: 450,
    quote: '«Вы перешагнули порог механического усилия. Синхронизация стала естественной операционной системой вашего восприятия.»',
    neuroDescription: 'Полный 30-дневный лунный цикл перестройки нейросетей. Плотность миелиновой оболочки новых синаптических мостов достигла максимума. Вход в глубокие состояния Focus 10/12 осуществляется за секунды.',
    perks: [
      'Множитель наград повышен до 3.0x',
      'Статус «Архитектор Поля» и доступ к 40 Гц Гамма-протоколам',
      '2 подарочных Квантовых Щита Когерентности',
      'Эпический артефакт в коллекцию артефактов сознания'
    ],
    themeColor: '#a855f7',
    accentGlow: 'rgba(168, 85, 247, 0.7)'
  },
  100: {
    days: 100,
    title: 'Век Квантового Мастерства',
    stageName: 'Квантовая Сверхпроводимость Сознания (Singularity Tier)',
    rarity: 'legendary',
    icon: '👑',
    xpBonus: 5000,
    quantaBonus: 1500,
    quote: '«100 дней непрерывной когерентности. Вы вошли в 0.01% практиков, перестроивших свою биологическую антенну для прямого резонанса с полем.»',
    neuroDescription: 'Монументальный триумф нейромодуляции. Абсолютное подавление дефолт-системы мозга (DMN) по волевому импульсу, стабильный доступ к феномену «Mind Awake / Body Asleep» и внетелесному резонансу.',
    perks: [
      'Максимальный постоянный множитель 3.5x для всех сессий',
      'Золотая Корона Мастера Hemi-Sync в глобальной Coherence Arena',
      'Легендарный артефакт «Квантовый Вектор 100»',
      'Полный иммунитет стрика (+5 защитных щитов)'
    ],
    themeColor: '#f59e0b',
    accentGlow: 'rgba(245, 158, 11, 0.85)'
  }
};

export interface StreakMilestoneCelebrationModalProps {
  milestoneDay: StreakMilestoneDay | null;
  onClose: () => void;
  onClaimRewards?: (milestone: StreakMilestoneInfo) => void;
}

export const StreakMilestoneCelebrationModal: React.FC<StreakMilestoneCelebrationModalProps> = ({
  milestoneDay,
  onClose,
  onClaimRewards
}) => {
  const [copiedCertificate, setCopiedCertificate] = useState(false);

  const milestone = milestoneDay ? STREAK_MILESTONES_DATA[milestoneDay] : null;

  // Trigger celebration harmonics audio cascade & flash on open
  useEffect(() => {
    if (!milestone) return;

    try {
      engine.triggerQuantumFlash();
      
      // Harmonic chord sequence
      const baseFreq = milestone.days === 100 ? 528 : milestone.days === 30 ? 639 : 432;
      engine.playTone(baseFreq, 0.4, 'sine');
      setTimeout(() => engine.playTone(baseFreq * 1.25, 0.5, 'sine'), 160);
      setTimeout(() => engine.playTone(baseFreq * 1.5, 0.6, 'sine'), 320);
      setTimeout(() => engine.playTone(baseFreq * 2.0, 0.8, 'triangle'), 500);
    } catch {
      // ignore
    }
  }, [milestone]);

  if (!milestone) return null;

  const handleClaim = () => {
    try {
      engine.playTone(852, 0.5, 'triangle');
      engine.triggerQuantumFlash();
    } catch {
      // ignore
    }
    if (onClaimRewards) {
      onClaimRewards(milestone);
    }
    onClose();
  };

  const handleCopyCertificate = () => {
    const certText = `🏆 СЕРТИФИКАТ КВАНТОВОГО РЕЗОНАНСА HEMI-SYNC
Рубеж: ${milestone.days} Дней Непрерывной Практики
Титул: ${milestone.title}
Статус: ${milestone.stageName}
Награда: +${milestone.xpBonus} XP | +${milestone.quantaBonus} ◈ Квантов
Код верификации: QUANTUM-${milestone.days}D-${Date.now().toString(36).toUpperCase()}`;

    navigator.clipboard.writeText(certText).then(() => {
      setCopiedCertificate(true);
      setTimeout(() => setCopiedCertificate(false), 3000);
    });
  };

  return (
    <AnimatePresence>
      <div 
        id="milestoneCelebrationModalBackdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto"
      >
        {/* Animated Background Confetti & Sparks */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 32 }).map((_, i) => {
            const left = (i * 3.125) % 100;
            const delay = (i * 0.12) % 3;
            const duration = 2.5 + ((i * 0.3) % 2.5);
            const size = 6 + (i % 8);
            const isGold = i % 3 === 0;
            const isTheme = i % 3 === 1;

            return (
              <div
                key={i}
                className="absolute rounded-full opacity-80 animate-fall"
                style={{
                  left: `${left}%`,
                  top: '-20px',
                  width: `${size}px`,
                  height: `${size}px`,
                  backgroundColor: isGold ? '#fbbf24' : isTheme ? milestone.themeColor : '#38bdf8',
                  boxShadow: `0 0 10px ${isGold ? '#fbbf24' : milestone.themeColor}`,
                  animation: `confettiFall ${duration}s linear ${delay}s infinite`
                }}
              />
            );
          })}
        </div>

        <style>{`
          @keyframes confettiFall {
            0% {
              transform: translateY(-20px) rotate(0deg) scale(0.8);
              opacity: 0;
            }
            15% {
              opacity: 1;
            }
            85% {
              opacity: 0.9;
            }
            100% {
              transform: translateY(105vh) rotate(720deg) scale(1.1);
              opacity: 0;
            }
          }

          @keyframes mandalaRotate {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          .mandala-spinning {
            animation: mandalaRotate 28s linear infinite;
          }

          @keyframes milestonePulseGlow {
            0%, 100% { transform: scale(1); filter: drop-shadow(0 0 16px ${milestone.accentGlow}); }
            50% { transform: scale(1.06); filter: drop-shadow(0 0 35px ${milestone.accentGlow}); }
          }
          .milestone-trophy-pulse {
            animation: milestonePulseGlow 3s ease-in-out infinite;
          }
        `}</style>

        {/* Modal Container */}
        <motion.div
          id="milestoneCelebrationCard"
          initial={{ opacity: 0, scale: 0.88, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.88, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-lg rounded-3xl bg-slate-900/95 border border-slate-700/80 shadow-2xl p-6 sm:p-8 text-center overflow-hidden my-auto"
          style={{
            borderColor: milestone.themeColor,
            boxShadow: `0 0 50px -10px ${milestone.accentGlow}`
          }}
        >
          {/* Close Button */}
          <button
            type="button"
            id="closeMilestoneModalBtn"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition z-20 cursor-pointer"
            title="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Background Rotating Sacred Mandala */}
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-80 h-80 pointer-events-none opacity-20">
            <svg 
              className="w-full h-full mandala-spinning" 
              viewBox="0 0 200 200"
              fill="none" 
              stroke={milestone.themeColor} 
              strokeWidth="0.8"
            >
              <circle cx="100" cy="100" r="90" strokeDasharray="3 3" />
              <circle cx="100" cy="100" r="70" />
              <circle cx="100" cy="100" r="50" strokeDasharray="5 5" />
              <polygon points="100,15 175,145 25,145" />
              <polygon points="100,185 175,55 25,55" />
            </svg>
          </div>

          {/* Top Milestone Eyebrow Pill */}
          <div className="relative z-10 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-950/80 border text-xs font-mono font-bold uppercase tracking-wider mb-4 shadow-md"
               style={{ borderColor: milestone.themeColor, color: milestone.themeColor }}>
            <Sparkles className="w-3.5 h-3.5" />
            <span>Монументальный Рубеж: {milestone.days} Дней Стрика</span>
            <Sparkles className="w-3.5 h-3.5" />
          </div>

          {/* Trophy / Icon Showcase */}
          <div className="relative z-10 my-4 flex items-center justify-center">
            <div 
              className="relative w-28 h-28 rounded-3xl flex items-center justify-center text-6xl shadow-2xl milestone-trophy-pulse"
              style={{ 
                background: `linear-gradient(135deg, #0f172a 0%, ${milestone.themeColor}22 100%)`,
                border: `2px solid ${milestone.themeColor}`
              }}
            >
              {milestone.icon}

              {/* Day count ribbon */}
              <div 
                className="absolute -bottom-3 px-3 py-0.5 rounded-full text-slate-950 font-black text-xs font-mono uppercase tracking-wider shadow-lg"
                style={{ background: milestone.themeColor }}
              >
                {milestone.days} ДНЕЙ
              </div>
            </div>
          </div>

          {/* Milestone Title & Stage */}
          <div className="relative z-10 mt-5 space-y-1">
            <div className="text-xs font-mono uppercase tracking-widest text-slate-400">
              {milestone.rarity === 'legendary' ? 'Легендарная Квантовая Ступень' : milestone.rarity === 'epic' ? 'Эпический Прорыв' : 'Редкое Достижение'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {milestone.title}
            </h2>
            <p className="text-xs font-mono font-semibold" style={{ color: milestone.themeColor }}>
              {milestone.stageName}
            </p>
          </div>

          {/* Quote */}
          <div className="relative z-10 mt-3 p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-xs italic text-slate-300 leading-relaxed max-w-md mx-auto">
            {milestone.quote}
          </div>

          {/* Neuro-biological description */}
          <p className="relative z-10 mt-3 text-xs text-slate-300 leading-relaxed text-left sm:text-center px-1">
            {milestone.neuroDescription}
          </p>

          {/* Rewards Grid */}
          <div className="relative z-10 mt-4 p-4 rounded-2xl bg-slate-950/90 border border-slate-800 grid grid-cols-2 gap-3 text-left">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-mono text-slate-400 uppercase">Очки Резонанса</div>
                <div className="text-base font-extrabold text-amber-300 font-mono">
                  +{milestone.xpBonus} XP
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-mono text-slate-400 uppercase">Кванты Осознанности</div>
                <div className="text-base font-extrabold text-cyan-300 font-mono">
                  +{milestone.quantaBonus} ◈
                </div>
              </div>
            </div>
          </div>

          {/* Unlocked Perks List */}
          <div className="relative z-10 mt-4 text-left p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-2">
            <div className="text-[11px] font-mono uppercase font-bold text-slate-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>Разблокированные Привилегии:</span>
            </div>
            {milestone.perks.map((perk, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{perk}</span>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="relative z-10 mt-6 flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              id="claimMilestoneRewardBtn"
              onClick={handleClaim}
              className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl font-black text-xs sm:text-sm transition shadow-xl cursor-pointer flex items-center justify-center gap-2 select-none active:scale-95 text-slate-950"
              style={{
                background: `linear-gradient(90deg, #f59e0b 0%, ${milestone.themeColor} 100%)`,
                boxShadow: `0 10px 25px -5px ${milestone.accentGlow}`
              }}
            >
              <Flame className="w-4 h-4 fill-current text-slate-950" />
              <span>Зафиксировать Рубеж & Забрать Награду</span>
            </button>

            <button
              type="button"
              id="copyMilestoneCertBtn"
              onClick={handleCopyCertificate}
              className="w-full sm:w-auto py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-mono font-bold transition flex items-center justify-center gap-2 cursor-pointer"
              title="Скопировать верификационный сертификат"
            >
              {copiedCertificate ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300">Скопировано!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-400" />
                  <span>Сертификат</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
