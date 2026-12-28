import React, { useState, useMemo } from 'react';
import { 
  Trophy, Award, Star, Lock, Sparkles, CheckCircle2, 
  Flame, Zap, Shield, Droplet, Crown, Hourglass, Orbit, 
  Compass, Volume2, ArrowUpRight, Gift, Filter, Clock,
  ChevronRight, RefreshCw, Layers, ShieldCheck, Share2
} from 'lucide-react';
import { 
  QuantumCoherenceBadge, 
  UserBadgeProgress, 
  CoherenceSessionStreakState,
  QuantumBadgeTier 
} from '../types/quantumCoherenceBadges';
import { 
  QUANTUM_COHERENCE_BADGES, 
  claimBadgeReward, 
  claimAllBadgeRewards, 
  playSolfeggioTone,
  getBadgesSummary 
} from '../utils/quantumCoherenceBadgesEngine';
import { QuantumAchievementCelebrationModal } from './QuantumAchievementCelebrationModal';

export interface QuantumFieldAchievementsProps {
  streakState: CoherenceSessionStreakState;
  badgeProgressMap: Record<string, UserBadgeProgress>;
  onRefreshBadges?: () => void;
  className?: string;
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

const TIER_COLORS: Record<QuantumBadgeTier, { label: string; border: string; bg: string; text: string }> = {
  bronze: { label: 'Бронза', border: '#cd7f32', bg: 'rgba(205, 127, 50, 0.12)', text: '#f97316' },
  silver: { label: 'Серебро', border: '#94a3b8', bg: 'rgba(148, 163, 184, 0.12)', text: '#cbd5e1' },
  gold: { label: 'Золото', border: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)', text: '#fbbf24' },
  platinum: { label: 'Платина', border: '#a855f7', bg: 'rgba(168, 85, 247, 0.18)', text: '#c084fc' },
  diamond: { label: 'Алмаз', border: '#38bdf8', bg: 'rgba(56, 189, 248, 0.20)', text: '#38bdf8' }
};

export const QuantumFieldAchievements: React.FC<QuantumFieldAchievementsProps> = ({
  streakState,
  badgeProgressMap,
  onRefreshBadges,
  className = ''
}) => {
  const [filter, setFilter] = useState<'all' | 'unlocked' | 'progress' | 'claimed'>('all');
  const [inspectedBadge, setInspectedBadge] = useState<QuantumCoherenceBadge | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Compute summary stats
  const summary = useMemo(() => {
    return getBadgesSummary();
  }, [badgeProgressMap]);

  // Find the next badge closest to unlocking
  const nextTargetBadge = useMemo(() => {
    const lockedBadges = QUANTUM_COHERENCE_BADGES.filter(b => {
      const p = badgeProgressMap[b.id];
      return !p || !p.isUnlocked;
    });

    if (lockedBadges.length === 0) return null;

    return lockedBadges.reduce((closest, current) => {
      const pCurrent = badgeProgressMap[current.id];
      const pClosest = badgeProgressMap[closest.id];
      const currentPct = pCurrent ? (pCurrent.bestProgressSeconds / current.requiredDurationSeconds) : 0;
      const closestPct = pClosest ? (pClosest.bestProgressSeconds / closest.requiredDurationSeconds) : 0;
      return currentPct > closestPct ? current : closest;
    }, lockedBadges[0]);
  }, [badgeProgressMap]);

  // Filtered badges list
  const filteredBadges = useMemo(() => {
    return QUANTUM_COHERENCE_BADGES.filter(badge => {
      const progress = badgeProgressMap[badge.id];
      const isUnlocked = progress?.isUnlocked || false;
      const isClaimed = progress?.isClaimed || false;

      if (filter === 'unlocked') return isUnlocked;
      if (filter === 'progress') return !isUnlocked;
      if (filter === 'claimed') return isClaimed;
      return true;
    });
  }, [badgeProgressMap, filter]);

  const handleClaim = (badgeId: string) => {
    claimBadgeReward(badgeId);
    if (onRefreshBadges) onRefreshBadges();
  };

  const handleClaimAll = () => {
    claimAllBadgeRewards();
    if (onRefreshBadges) onRefreshBadges();
  };

  const formatSeconds = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins > 0 ? `${mins}м ` : ''}${s}с`;
  };

  return (
    <div 
      id="quantumAchievementsCard"
      className={`p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-5 relative overflow-hidden select-none ${className}`}
    >
      {/* Background radial glow */}
      <div className="absolute -top-16 -right-16 w-52 h-52 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 shadow-lg">
            <Trophy className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-black tracking-wider text-slate-100 uppercase flex items-center gap-1.5">
                <span>Квантовые Достижения и Значки</span>
              </h3>
              <span className="text-[10px] px-2 py-0.5 rounded-full font-bold font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40">
                {summary.unlockedCount} / {summary.totalBadges} РАЗБЛОКИРОВАНО
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Награды за непрерывное удержание высокой когерентности поля (≥85%, 90%, 95%, 98%)
            </p>
          </div>
        </div>

        {/* Claim All & Total Quanta Button */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Social Feed Shortcut Button */}
          <button
            type="button"
            onClick={() => {
              const feedEl = document.getElementById('quantumSocialFeedSection');
              if (feedEl) {
                feedEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-cyan-500/30 hover:border-cyan-400 text-cyan-300 text-[11px] font-bold transition cursor-pointer flex items-center gap-1.5"
            title="Перейти к Quantum Social Feed"
          >
            <Share2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Social Feed</span>
          </button>

          {summary.unclaimedQuanta > 0 ? (
            <button
              type="button"
              id="claimAllCoherenceRewardsBtn"
              onClick={handleClaimAll}
              className="px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-slate-950 shadow-md shadow-amber-500/20"
            >
              <Gift className="w-4 h-4 fill-slate-950" />
              <span>Забрать всё (+{summary.unclaimedQuanta} ◈)</span>
            </button>
          ) : (
            <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-amber-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Всего: +{summary.totalQuantaEarned} ◈</span>
            </div>
          )}
        </div>
      </div>

      {/* ACTIVE REAL-TIME COHERENCE STREAK HUD & NEXT BADGE TRACKER */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Active Phase Lock (≥90%) */}
        <div className="p-3 rounded-2xl bg-slate-950/80 border border-emerald-500/30 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-emerald-400 font-bold">
              <Lock className="w-3.5 h-3.5" />
              <span>Фазовый Замок (≥90%)</span>
            </span>
            <span className="font-mono text-emerald-300 font-bold">
              {formatSeconds(streakState.streak90Sec)}
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-400 transition-all duration-300 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]"
              style={{ width: `${Math.min(100, (streakState.streak90Sec / 60) * 100)}%` }}
            />
          </div>
          <div className="text-[10px] text-slate-400 flex justify-between">
            <span>Рекорд сессии:</span>
            <span className="font-mono text-slate-300">{formatSeconds(streakState.bestStreak90Sec)}</span>
          </div>
        </div>

        {/* Singularity Hold (≥95%) */}
        <div className="p-3 rounded-2xl bg-slate-950/80 border border-purple-500/30 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-purple-400 font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Сингулярность (≥95%)</span>
            </span>
            <span className="font-mono text-purple-300 font-bold">
              {formatSeconds(streakState.streak95Sec)}
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
            <div 
              className="h-full bg-purple-400 transition-all duration-300 rounded-full shadow-[0_0_8px_rgba(168,85,247,0.8)]"
              style={{ width: `${Math.min(100, (streakState.streak95Sec / 120) * 100)}%` }}
            />
          </div>
          <div className="text-[10px] text-slate-400 flex justify-between">
            <span>Рекорд сессии:</span>
            <span className="font-mono text-slate-300">{formatSeconds(streakState.bestStreak95Sec)}</span>
          </div>
        </div>

        {/* Somatic Stillness Lock */}
        <div className="p-3 rounded-2xl bg-slate-950/80 border border-cyan-500/30 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-cyan-400 font-bold">
              <Shield className="w-3.5 h-3.5" />
              <span>Покой (100% Stillness)</span>
            </span>
            <span className="font-mono text-cyan-300 font-bold">
              {formatSeconds(streakState.zeroJitterSec)}
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
            <div 
              className="h-full bg-cyan-400 transition-all duration-300 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.8)]"
              style={{ width: `${Math.min(100, (streakState.zeroJitterSec / 45) * 100)}%` }}
            />
          </div>
          <div className="text-[10px] text-slate-400 flex justify-between">
            <span>Порог значка:</span>
            <span className="font-mono text-slate-300">45 сек</span>
          </div>
        </div>

        {/* Total Time in Field */}
        <div className="p-3 rounded-2xl bg-slate-950/80 border border-amber-500/30 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1 text-amber-400 font-bold">
              <Clock className="w-3.5 h-3.5" />
              <span>Время в Поле (≥80%)</span>
            </span>
            <span className="font-mono text-amber-300 font-bold">
              {formatSeconds(streakState.continuousSessionHighSec)}
            </span>
          </div>
          <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
            <div 
              className="h-full bg-amber-400 transition-all duration-300 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.8)]"
              style={{ width: `${Math.min(100, (streakState.continuousSessionHighSec / 600) * 100)}%` }}
            />
          </div>
          <div className="text-[10px] text-slate-400 flex justify-between">
            <span>Цель марафона:</span>
            <span className="font-mono text-slate-300">10 мин (600с)</span>
          </div>
        </div>
      </div>

      {/* NEAREST TARGET MILESTONE BANNER (IF ANY) */}
      {nextTargetBadge && (
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div 
              className="p-2 rounded-xl border shrink-0"
              style={{
                backgroundColor: `${nextTargetBadge.colorHex}15`,
                borderColor: `${nextTargetBadge.colorHex}40`,
                color: nextTargetBadge.colorHex
              }}
            >
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-200">
                  Ближайший значок: «{nextTargetBadge.title}»
                </span>
                <span className="text-[10px] font-mono text-amber-400 font-bold">
                  +{nextTargetBadge.quantaReward} ◈
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {nextTargetBadge.criteriaDescription}
              </p>
            </div>
          </div>

          {/* Mini progress bar */}
          <div className="flex items-center gap-3 w-full sm:w-48">
            <div className="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
              <div 
                className="h-full transition-all duration-500 rounded-full"
                style={{
                  backgroundColor: nextTargetBadge.colorHex,
                  width: `${Math.min(100, ((badgeProgressMap[nextTargetBadge.id]?.bestProgressSeconds || 0) / nextTargetBadge.requiredDurationSeconds) * 100)}%`
                }}
              />
            </div>
            <span className="text-[10px] font-mono text-slate-300 font-bold shrink-0">
              {badgeProgressMap[nextTargetBadge.id]?.bestProgressSeconds || 0} / {nextTargetBadge.requiredDurationSeconds}с
            </span>
          </div>
        </div>
      )}

      {/* FILTER TABS */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 text-xs">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            id="badgeFilterAllBtn"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer border ${
              filter === 'all'
                ? 'bg-slate-800 text-slate-100 border-slate-700'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            Все ({QUANTUM_COHERENCE_BADGES.length})
          </button>

          <button
            type="button"
            id="badgeFilterUnlockedBtn"
            onClick={() => setFilter('unlocked')}
            className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer border ${
              filter === 'unlocked'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            Полученные ({summary.unlockedCount})
          </button>

          <button
            type="button"
            id="badgeFilterProgressBtn"
            onClick={() => setFilter('progress')}
            className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer border ${
              filter === 'progress'
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            В процессе ({QUANTUM_COHERENCE_BADGES.length - summary.unlockedCount})
          </button>
        </div>

        <div className="text-[11px] font-mono text-slate-400">
          Абсолютный рекорд: <b className="text-emerald-400">{formatSeconds(summary.longestCoherenceStreakSec)}</b>
        </div>
      </div>

      {/* BADGES GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredBadges.map(badge => {
          const progress = badgeProgressMap[badge.id] || {
            badgeId: badge.id,
            currentProgressSeconds: 0,
            bestProgressSeconds: 0,
            isUnlocked: false,
            isClaimed: false
          };

          const isUnlocked = progress.isUnlocked;
          const isClaimed = progress.isClaimed;
          const pct = Math.min(100, Math.round((progress.bestProgressSeconds / badge.requiredDurationSeconds) * 100));
          const IconComp = BADGE_ICONS[badge.iconName] || Award;
          const tier = TIER_COLORS[badge.tier];

          return (
            <div
              key={badge.id}
              id={`badgeCard_${badge.id}`}
              onClick={() => {
                setInspectedBadge(badge);
                setModalOpen(true);
              }}
              className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                isUnlocked
                  ? 'bg-slate-950/90 hover:bg-slate-950 shadow-lg'
                  : 'bg-slate-950/50 border-slate-800/80 opacity-80 hover:opacity-100 hover:border-slate-700'
              }`}
              style={{
                borderColor: isUnlocked ? badge.colorHex : undefined,
                boxShadow: isUnlocked ? `0 0 20px ${badge.glowRgba}` : undefined
              }}
            >
              {/* Card Top: Medallion, Title & Tier */}
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <div 
                      className="p-2.5 rounded-2xl border transition shadow-md"
                      style={{
                        backgroundColor: isUnlocked ? `${badge.colorHex}25` : 'rgba(30, 41, 59, 0.4)',
                        borderColor: isUnlocked ? badge.colorHex : 'rgba(71, 85, 105, 0.4)',
                        color: isUnlocked ? badge.colorHex : '#64748b'
                      }}
                    >
                      <IconComp className="w-5 h-5" />
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-xs font-bold ${isUnlocked ? 'text-slate-100' : 'text-slate-300'}`}>
                          {badge.title}
                        </span>
                        {isUnlocked && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {badge.subtitle}
                      </div>
                    </div>
                  </div>

                  {/* Tier Tag */}
                  <span 
                    className="text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border shrink-0"
                    style={{
                      backgroundColor: tier.bg,
                      borderColor: `${tier.border}50`,
                      color: tier.text
                    }}
                  >
                    {tier.label}
                  </span>
                </div>

                {/* Criteria description */}
                <p className="text-[11px] text-slate-300 line-clamp-2 my-2 leading-relaxed">
                  {badge.description}
                </p>
              </div>

              {/* Progress Bar & Footer */}
              <div className="pt-2 border-t border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono">
                  <span className="text-slate-400 font-sans">
                    {isUnlocked ? '✓ Условие выполнено' : badge.criteriaDescription}
                  </span>
                  <span className={isUnlocked ? 'text-emerald-400 font-bold' : 'text-slate-300'}>
                    {progress.bestProgressSeconds}c / {badge.requiredDurationSeconds}c ({pct}%)
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: isUnlocked ? '#10b981' : badge.colorHex
                    }}
                  />
                </div>

                {/* Action Row: Solfeggio sound preview & Claim or Inspect */}
                <div className="flex items-center justify-between pt-1 gap-2">
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      playSolfeggioTone(badge.solfeggioHz, 1.0);
                    }}
                    className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[10px] text-slate-400 hover:text-cyan-300 transition cursor-pointer flex items-center gap-1"
                    title={`Прослушать частоту ${badge.solfeggioHz} Гц`}
                  >
                    <Volume2 className="w-3 h-3 text-cyan-400" />
                    <span>{badge.solfeggioHz} Гц</span>
                  </button>

                  {isUnlocked ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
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
                          const feedEl = document.getElementById('quantumSocialFeedSection');
                          if (feedEl) {
                            feedEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }
                        }}
                        className="p-1.5 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 hover:text-white transition cursor-pointer"
                        title="Поделиться этим значком в Social Feed"
                      >
                        <Share2 className="w-3 h-3 text-cyan-400" />
                      </button>

                      {isClaimed ? (
                        <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          <span>+{badge.quantaReward} ◈</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          id={`claimBadgeBtn_${badge.id}`}
                          onClick={e => {
                            e.stopPropagation();
                            handleClaim(badge.id);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[10px] font-black transition cursor-pointer flex items-center gap-1 shadow-md shadow-amber-500/20"
                        >
                          <Gift className="w-3 h-3 fill-slate-950" />
                          <span>Забрать +{badge.quantaReward} ◈</span>
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="text-[10px] font-mono text-amber-400/90 font-bold flex items-center gap-1">
                      <Star className="w-3 h-3 text-amber-400" />
                      <span>+{badge.quantaReward} ◈</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL INSPECTION / CELEBRATION */}
      {inspectedBadge && (
        <QuantumAchievementCelebrationModal
          badge={inspectedBadge}
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onClaim={handleClaim}
          isClaimed={badgeProgressMap[inspectedBadge.id]?.isClaimed || false}
        />
      )}
    </div>
  );
};
