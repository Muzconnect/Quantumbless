import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, Sparkles, Zap, Award, Star, CheckCircle2, 
  X, Volume2, Share2, Shield, Flame, Droplet, Lock, Crown,
  Hourglass, Orbit, Compass, Copy, Check
} from 'lucide-react';
import { QuantumCoherenceBadge } from '../types/quantumCoherenceBadges';
import { playSolfeggioTone } from '../utils/quantumCoherenceBadgesEngine';

export interface QuantumAchievementCelebrationModalProps {
  badge: QuantumCoherenceBadge | null;
  isOpen: boolean;
  onClose: () => void;
  onClaim: (badgeId: string) => void;
  isClaimed?: boolean;
}

const BADGE_ICONS: Record<string, React.ElementType> = {
  Droplet,
  Lock,
  Zap,
  Sparkles,
  Crown,
  Flame,
  Shield,
  Hourglass,
  Orbit,
  Compass,
  Award
};

export const QuantumAchievementCelebrationModal: React.FC<QuantumAchievementCelebrationModalProps> = ({
  badge,
  isOpen,
  onClose,
  onClaim,
  isClaimed = false
}) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen || !badge) return null;

  const IconComponent = BADGE_ICONS[badge.iconName] || Award;

  const handleShare = () => {
    const text = `🏆 Квантовое Достижение Разблокировано!\nЗначок: «${badge.title}» (${badge.subtitle})\nУсловие: ${badge.criteriaDescription}\nЧастота: ${badge.solfeggioHz} Гц | Награда: +${badge.quantaReward} ◈\nКвантовый Резонатор Сознания`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleShareToSocialFeed = () => {
    const socialBadge = {
      badgeId: badge.id,
      badgeName: badge.title,
      badgeIcon: badge.iconName === 'droplets' ? '💧' :
                 badge.iconName === 'lock' ? '🔒' :
                 badge.iconName === 'zap' ? '⚡' :
                 badge.iconName === 'gem' ? '💎' :
                 badge.iconName === 'crown' ? '👑' :
                 badge.iconName === 'shield' ? '🗿' :
                 badge.iconName === 'timer' ? '⏱️' :
                 badge.iconName === 'orbit' ? '🪐' : '✨',
      badgeCategory: badge.category,
      rarity: badge.tier as any,
      description: badge.description,
      source: 'field_resonator' as const,
      sourceLabel: 'Резонатор Квантового Поля',
      coherenceScore: badge.thresholdScore,
      sessionDurationSec: badge.requiredDurationSeconds,
      frequencyHz: badge.solfeggioHz,
      quantaReward: badge.quantaReward
    };
    window.dispatchEvent(new CustomEvent('quantum:shareBadge', { detail: { badge: socialBadge } }));
    onClose();
    const feedEl = document.getElementById('quantumSocialFeedSection');
    if (feedEl) {
      feedEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const getTierLabel = (tier: string) => {
    switch (tier) {
      case 'bronze': return 'Бронзовый Порог';
      case 'silver': return 'Серебряный Замок';
      case 'gold': return 'Золотой Резонанс';
      case 'platinum': return 'Платиновая Чистота';
      case 'diamond': return 'Трансцендентный Алмаз';
      default: return 'Квантовый Значок';
    }
  };

  return (
    <AnimatePresence>
      <div 
        id="quantumAchievementCelebrationBackdrop"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          id="quantumAchievementCelebrationCard"
          initial={{ opacity: 0, scale: 0.85, y: 25 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 15 }}
          transition={{ type: 'spring', damping: 24, stiffness: 320 }}
          className="relative w-full max-w-md p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden select-none"
          style={{
            boxShadow: `0 0 45px ${badge.glowRgba}`
          }}
          onClick={e => e.stopPropagation()}
        >
          {/* Ambient luminous particle aura */}
          <div 
            className="absolute -top-24 -left-24 w-60 h-60 rounded-full blur-3xl opacity-30 pointer-events-none transition-all duration-700"
            style={{ backgroundColor: badge.colorHex }}
          />
          <div 
            className="absolute -bottom-24 -right-24 w-60 h-60 rounded-full blur-3xl opacity-25 pointer-events-none transition-all duration-700"
            style={{ backgroundColor: badge.colorHex }}
          />

          {/* Close button */}
          <button
            type="button"
            id="closeCelebrationModalBtn"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-200 bg-slate-800/60 hover:bg-slate-800 transition cursor-pointer z-10"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Center Medallion Visual */}
          <div className="flex flex-col items-center text-center space-y-3 pt-2">
            <motion.div
              initial={{ rotate: -15, scale: 0.7 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', delay: 0.1, stiffness: 260 }}
              className="relative p-5 rounded-3xl border-2 shadow-2xl"
              style={{
                backgroundColor: `${badge.colorHex}18`,
                borderColor: badge.colorHex,
                boxShadow: `0 0 35px ${badge.glowRgba}`
              }}
            >
              <IconComponent 
                className="w-14 h-14" 
                style={{ color: badge.colorHex }} 
              />
              <div 
                className="absolute -bottom-2 -right-2 p-1.5 rounded-full bg-slate-950 border text-amber-400 shadow-md"
                style={{ borderColor: badge.colorHex }}
              >
                <Trophy className="w-4 h-4" />
              </div>
            </motion.div>

            {/* Header badges */}
            <div className="flex items-center gap-2">
              <span 
                className="text-[10px] font-mono font-black uppercase px-2.5 py-0.5 rounded-full border tracking-wider"
                style={{
                  backgroundColor: `${badge.colorHex}20`,
                  borderColor: `${badge.colorHex}50`,
                  color: badge.colorHex
                }}
              >
                {getTierLabel(badge.tier)}
              </span>
              <span className="text-[10px] font-mono text-amber-400 font-bold bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-full">
                +{badge.quantaReward} ◈ КВАНТОВ
              </span>
            </div>

            {/* Title & Subtitle */}
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-100 tracking-tight">
                {badge.title}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {badge.subtitle}
              </p>
            </div>

            {/* Criteria & Description Box */}
            <div className="w-full p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-left space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Условие квантового лока:</span>
                <span className="font-mono font-bold text-slate-200">
                  {badge.criteriaDescription}
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {badge.description}
              </p>

              <div className="pt-1.5 border-t border-slate-800/80 flex items-start gap-2 text-[11px] text-slate-400">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  <b className="text-slate-300">Нейро-эффект:</b> {badge.neuroAcousticBenefit}
                </span>
              </div>
            </div>

            {/* Actions: Sound preview & Claim / Share */}
            <div className="w-full grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                id="celebrationSoundBtn"
                onClick={() => playSolfeggioTone(badge.solfeggioHz, 1.4)}
                className="py-2.5 px-3 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs font-bold text-slate-300 hover:text-slate-100 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Volume2 className="w-4 h-4 text-cyan-400" />
                <span>Звук {badge.solfeggioHz} Гц</span>
              </button>

              <button
                type="button"
                id="celebrationSocialFeedBtn"
                onClick={handleShareToSocialFeed}
                className="py-2.5 px-3 rounded-2xl bg-gradient-to-r from-cyan-950 to-purple-950 border border-cyan-500/40 hover:border-cyan-400 text-xs font-bold text-cyan-300 hover:text-white transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
                title="Опубликовать в Quantum Social Feed"
              >
                <Share2 className="w-4 h-4 text-cyan-400" />
                <span>В Social Feed</span>
              </button>

              <button
                type="button"
                id="celebrationShareBtn"
                onClick={handleShare}
                className="py-2.5 px-3 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-xs font-bold text-slate-300 hover:text-slate-100 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
                <span>{copied ? 'Скопировано' : 'Текст'}</span>
              </button>
            </div>

            {/* Claim Reward Button */}
            <button
              type="button"
              id="celebrationClaimRewardBtn"
              onClick={() => {
                onClaim(badge.id);
                onClose();
              }}
              disabled={isClaimed}
              className={`w-full py-3.5 px-4 rounded-2xl font-bold text-sm tracking-wide transition cursor-pointer flex items-center justify-center gap-2 shadow-lg ${
                isClaimed
                  ? 'bg-slate-800 text-slate-400 cursor-not-allowed border border-slate-700'
                  : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black shadow-amber-500/25'
              }`}
            >
              {isClaimed ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Награда получена</span>
                </>
              ) : (
                <>
                  <Star className="w-4 h-4 fill-slate-950" />
                  <span>Забрать +{badge.quantaReward} ◈ Квантов</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
