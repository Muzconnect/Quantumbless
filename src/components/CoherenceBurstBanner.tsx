import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, Sparkles, Volume2, Share2, X, Users, ArrowRight, ShieldCheck, Flame } from 'lucide-react';
import { CoherenceBurst } from '../types/coherenceBurst';
import { coherenceBurstService } from '../utils/coherenceBurstService';

interface CoherenceBurstBannerProps {
  burst: CoherenceBurst | null;
  onOpenDetails: (burst: CoherenceBurst) => void;
  onDismiss: () => void;
}

export const CoherenceBurstBanner: React.FC<CoherenceBurstBannerProps> = ({
  burst,
  onOpenDetails,
  onDismiss
}) => {
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);

  useEffect(() => {
    if (!burst) return;

    const updateTimer = () => {
      const remainingMs = Math.max(0, (burst.expiresAt || burst.timestamp + 60000) - Date.now());
      const sec = Math.ceil(remainingMs / 1000);
      setTimeLeft(sec);
      if (sec <= 0) {
        onDismiss();
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [burst, onDismiss]);

  if (!burst) return null;

  const isGroup = burst.type === 'group_match';
  const entity = burst.targetEntity;
  const progressPct = Math.min(100, Math.max(0, (timeLeft / (burst.durationSeconds || 60)) * 100));

  const handleQuickPublish = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPublishing(true);
    await coherenceBurstService.celebrateBurstInFeed(burst);
    setIsPublishing(false);
    onDismiss();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -15, scale: 0.95 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="relative overflow-hidden rounded-3xl border border-cyan-400/60 bg-gradient-to-r from-cyan-950/90 via-purple-950/90 to-amber-950/90 p-4 sm:p-5 shadow-2xl shadow-cyan-500/20 backdrop-blur-xl"
      style={{
        boxShadow: '0 0 35px rgba(6, 182, 212, 0.25), inset 0 0 20px rgba(168, 85, 247, 0.15)'
      }}
    >
      {/* Background Animated Harmonic Glow */}
      <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full bg-cyan-400/15 blur-2xl pointer-events-none animate-pulse" />
      <div className="absolute -left-8 -bottom-8 w-44 h-44 rounded-full bg-amber-400/15 blur-2xl pointer-events-none animate-pulse" />

      {/* Progress countdown strip */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-slate-800/80 overflow-hidden">
        <motion.div 
          className="h-full bg-gradient-to-r from-cyan-400 via-purple-400 to-amber-400"
          style={{ width: `${progressPct}%` }}
          transition={{ duration: 1, ease: 'linear' }}
        />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Left Side: Avatar + Badge + Title */}
        <div className="flex items-start sm:items-center gap-3.5">
          {/* Dual Phase Lock Halo Avatars */}
          <div className="relative flex items-center flex-shrink-0">
            <div className="w-12 h-12 rounded-2xl bg-cyan-950/90 border border-cyan-400/80 flex items-center justify-center text-2xl shadow-lg relative z-10 animate-bounce">
              {entity.avatar || (isGroup ? '🌐' : '🧘')}
            </div>
            <div className="w-9 h-9 -ml-4 rounded-xl bg-purple-950/90 border border-purple-400/80 flex items-center justify-center text-lg shadow-md -z-0">
              ⚡
            </div>
            <span className="absolute -bottom-1 -right-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-400 text-[9px] font-black text-slate-950 items-center justify-center">
                !
              </span>
            </span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 font-mono text-[10px] font-black tracking-wider uppercase flex items-center gap-1">
                <Zap className="w-3 h-3 text-cyan-400 animate-pulse" />
                <span>COHERENCE BURST</span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-bold">
                Фазовый замок {burst.matchedScore}% (Δ{burst.phaseDelta}%)
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                Осталось: <strong className="text-amber-300">{timeLeft}с</strong>
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
              <span>{burst.headline}</span>
            </h3>

            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              {isGroup 
                ? `Групповой синхрон с «${entity.name}» (${entity.memberCount || 18} операторов). Несущая ${burst.resonanceHz} Гц!`
                : `Вы синхронизировались с оператором ${entity.name} (${entity.archetype || 'Резонатор'}). Квантовое усиление x${burst.multiplier}!`
              }
            </p>
          </div>
        </div>

        {/* Right Side: Rewards & Actions */}
        <div className="flex items-center gap-2.5 flex-wrap sm:flex-nowrap justify-end">
          {/* Quanta reward indicator */}
          <div className="px-3.5 py-2 rounded-2xl bg-slate-950/80 border border-amber-500/40 text-center font-mono">
            <div className="text-[9px] uppercase text-slate-400">Награда Всплеска</div>
            <div className="text-sm font-black text-amber-300 flex items-center justify-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>+{burst.quantaReward} ◈</span>
            </div>
          </div>

          {/* Quick Publish to Social Feed */}
          <button
            type="button"
            onClick={handleQuickPublish}
            disabled={isPublishing}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-amber-950/60 transition cursor-pointer disabled:opacity-50"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{isPublishing ? 'Публикация...' : 'В Ленту (+◈)'}</span>
          </button>

          {/* Open Full Details Modal */}
          <button
            type="button"
            onClick={() => onOpenDetails(burst)}
            className="px-3.5 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-300 hover:text-cyan-200 font-bold text-xs flex items-center gap-1 transition cursor-pointer"
          >
            <span>Детали</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Close / Dismiss */}
          <button
            type="button"
            onClick={onDismiss}
            className="p-2 rounded-xl bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition border border-slate-800 cursor-pointer"
            title="Свернуть уведомление"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
