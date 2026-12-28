import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Flame,
  Zap,
  Trophy,
  Award,
  Crown,
  Sparkles,
  ChevronRight,
  Info,
  CheckCircle2,
  Lock,
  Gift,
  X,
  ShieldCheck
} from 'lucide-react';
import {
  QuantumRank,
  QUANTUM_RANKS,
  StreakMilestone,
  STREAK_MILESTONES,
  getStreakMultiplier,
  calculateRankDetails
} from '../types/quantumLevelTypes';
import { bioacousticEngine } from '../utils/quantumBioacoustics';
import { engine } from '../quantumbless';

interface QuantumLevelProgressProps {
  totalQXP: number;
  consecutiveDays: number;
  claimedMilestones: string[];
  onClaimMilestone: (milestone: StreakMilestone) => void;
  onOpenInfo?: () => void;
}

export const QuantumLevelProgress: React.FC<QuantumLevelProgressProps> = ({
  totalQXP,
  consecutiveDays,
  claimedMilestones,
  onClaimMilestone
}) => {
  const [showRanksModal, setShowRanksModal] = useState(false);
  const [showMilestonesModal, setShowMilestonesModal] = useState(false);

  const { rank, nextRank, currentLevel, xpInLevel, xpRequired, progressPercent, xpToNext } =
    calculateRankDetails(totalQXP);

  const streakInfo = getStreakMultiplier(consecutiveDays);

  return (
    <>
      {/* Level Progression Main Card */}
      <div
        id="quantumLevelProgressionCard"
        style={{
          marginBottom: '20px',
          padding: '18px 20px',
          borderRadius: '14px',
          background: 'linear-gradient(135deg, rgba(16, 28, 52, 0.95) 0%, rgba(9, 18, 36, 0.98) 100%)',
          border: '1px solid rgba(232, 180, 90, 0.35)',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Subtle Ambient Ray */}
        <div
          style={{
            position: 'absolute',
            top: '-50px',
            right: '10%',
            width: '200px',
            height: '140px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(232, 180, 90, 0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
            filter: 'blur(20px)'
          }}
        />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px'
          }}
        >
          {/* Rank Badge & Title Info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '52px',
                height: '52px',
                borderRadius: '12px',
                background: rank.badgeBg,
                border: `1.5px solid ${rank.badgeColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '26px',
                boxShadow: `0 0 16px ${rank.badgeColor}44`,
                position: 'relative'
              }}
            >
              <span>{rank.badgeIcon}</span>
              <span
                style={{
                  position: 'absolute',
                  bottom: '-6px',
                  right: '-6px',
                  background: 'var(--gold)',
                  color: '#0b111e',
                  fontSize: '9.5px',
                  fontWeight: 900,
                  padding: '1px 5px',
                  borderRadius: '10px',
                  border: '1px solid #fff'
                }}
              >
                L{currentLevel}
              </span>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    color: 'var(--txt-dim)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em'
                  }}
                >
                  Уровень {currentLevel} • {rank.title}
                </span>
                <span
                  style={{
                    fontSize: '9.5px',
                    padding: '2px 7px',
                    borderRadius: '10px',
                    background: 'rgba(232, 180, 90, 0.15)',
                    color: 'var(--gold)',
                    border: '1px solid rgba(232, 180, 90, 0.3)',
                    fontWeight: 700
                  }}
                >
                  {totalQXP} QXP
                </span>
              </div>

              <div style={{ fontSize: '12px', color: '#cbd5e0', marginTop: '2px' }}>
                {rank.subtitle}
              </div>

              <div
                style={{
                  fontSize: '10.5px',
                  color: 'var(--cyan)',
                  marginTop: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <Sparkles size={12} color="var(--cyan)" />
                <span>{rank.perkDescription}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons: Ranks Ladder & Milestone Drawer */}
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Consecutive Days Streak Multiplier Badge */}
            <div
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                background:
                  consecutiveDays >= 2
                    ? 'linear-gradient(135deg, rgba(232, 180, 90, 0.2) 0%, rgba(246, 173, 85, 0.15) 100%)'
                    : 'rgba(255, 255, 255, 0.04)',
                border:
                  consecutiveDays >= 2
                    ? '1px solid var(--gold)'
                    : '1px solid var(--line2)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Flame size={16} color={consecutiveDays >= 2 ? 'var(--gold)' : 'var(--txt-dim)'} />
              <div>
                <div style={{ fontSize: '10px', color: 'var(--txt-dim)', textTransform: 'uppercase' }}>
                  Стрик Практики
                </div>
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: 800,
                    color: consecutiveDays >= 2 ? 'var(--gold)' : '#fff'
                  }}
                >
                  {consecutiveDays} дн. ({streakInfo.multiplier > 1 ? `x${streakInfo.multiplier} QXP` : 'x1.00'})
                </div>
              </div>
            </div>

            {/* Open Ranks Modal */}
            <button
              type="button"
              id="btn-quantum-ranks-ladder"
              onClick={() => {
                bioacousticEngine.playTone(639, 0.2);
                setShowRanksModal(true);
              }}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                background: 'rgba(92, 214, 232, 0.12)',
                border: '1px solid rgba(92, 214, 232, 0.4)',
                color: 'var(--cyan)',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                transition: 'all 0.15s ease'
              }}
            >
              <Crown size={14} />
              <span>Шкала Рангов (10)</span>
            </button>

            {/* Open Milestones */}
            <button
              type="button"
              id="btn-quantum-milestones"
              onClick={() => {
                bioacousticEngine.playTone(528, 0.2);
                setShowMilestonesModal(true);
              }}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                background: 'rgba(232, 180, 90, 0.15)',
                border: '1px solid var(--gold)',
                color: 'var(--gold)',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                transition: 'all 0.15s ease'
              }}
            >
              <Gift size={14} />
              <span>Награды Стрика</span>
            </button>
          </div>
        </div>

        {/* Progress Bar & Next Level Info */}
        <div style={{ marginTop: '16px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '11px',
              marginBottom: '6px'
            }}
          >
            <span style={{ color: 'var(--txt-dim)' }}>
              Прогресс Уровня {currentLevel}: <strong style={{ color: '#fff' }}>{xpInLevel} / {xpRequired} QXP ({progressPercent}%)</strong>
            </span>
            <span style={{ color: nextRank ? 'var(--gold)' : 'var(--cyan)', fontWeight: 600 }}>
              {nextRank
                ? `Осталось ${xpToNext} QXP до «${nextRank.title}»`
                : 'Максимальный Ранг Достигнут!'}
            </span>
          </div>

          <div
            style={{
              width: '100%',
              height: '8px',
              borderRadius: '6px',
              background: 'rgba(0, 0, 0, 0.6)',
              border: '1px solid var(--line2)',
              overflow: 'hidden',
              position: 'relative'
            }}
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              style={{
                height: '100%',
                borderRadius: '6px',
                background:
                  'linear-gradient(90deg, #5cd6e8 0%, #b794f4 50%, #ffd700 100%)',
                boxShadow: '0 0 10px rgba(232, 180, 90, 0.6)'
              }}
            />
          </div>
        </div>

        {/* Fast Milestone Bar Preview */}
        <div
          style={{
            marginTop: '14px',
            paddingTop: '12px',
            borderTop: '1px solid rgba(255, 255, 255, 0.05)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px'
          }}
        >
          <div style={{ fontSize: '11px', color: 'var(--txt-dim)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Zap size={13} color="var(--gold)" />
            <span>
              <strong>Множитель Стрика:</strong> {streakInfo.tierName} (x{streakInfo.multiplier} QXP • +{streakInfo.bonusPercent}% бонус за непрерывность)
            </span>
          </div>

          {/* Quick claimable notifications */}
          <div style={{ display: 'flex', gap: '6px' }}>
            {STREAK_MILESTONES.map(m => {
              const isEligible = consecutiveDays >= m.daysRequired;
              const isClaimed = claimedMilestones.includes(m.id);

              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    if (isEligible && !isClaimed) {
                      onClaimMilestone(m);
                    } else {
                      setShowMilestonesModal(true);
                    }
                  }}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '6px',
                    background: isClaimed
                      ? 'rgba(255,255,255,0.03)'
                      : isEligible
                      ? 'linear-gradient(135deg, rgba(232, 180, 90, 0.3) 0%, rgba(92, 214, 232, 0.3) 100%)'
                      : 'rgba(0,0,0,0.3)',
                    border: isClaimed
                      ? '1px solid rgba(255,255,255,0.08)'
                      : isEligible
                      ? '1px solid var(--gold)'
                      : '1px solid var(--line2)',
                    color: isClaimed
                      ? 'var(--txt-dim)'
                      : isEligible
                      ? 'var(--gold)'
                      : 'var(--txt-dim)',
                    fontSize: '10px',
                    fontWeight: isEligible && !isClaimed ? 800 : 500,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    animation: isEligible && !isClaimed ? 'pulse 2s infinite' : 'none'
                  }}
                  title={m.title}
                >
                  <span>{m.icon}</span>
                  <span>{m.daysRequired}д</span>
                  {isClaimed ? (
                    <CheckCircle2 size={11} color="#46c39d" />
                  ) : isEligible ? (
                    <span style={{ fontSize: '9px', background: 'var(--gold)', color: '#0b111e', fontWeight: 800, padding: '0 4px', borderRadius: '3px' }}>ЗАБРАТЬ</span>
                  ) : (
                    <Lock size={10} />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Ranks Ladder Modal */}
      <AnimatePresence>
        {showRanksModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.85)',
              backdropFilter: 'blur(8px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}
            onClick={() => setShowRanksModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              onClick={e => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '680px',
                maxHeight: '85vh',
                background: 'linear-gradient(180deg, #0e192d 0%, #060e1a 100%)',
                borderRadius: '16px',
                border: '1px solid var(--gold)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.9), 0 0 30px rgba(232,180,90,0.2)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
              }}
            >
              {/* Modal Header */}
              <div
                style={{
                  padding: '16px 20px',
                  borderBottom: '1px solid var(--line2)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Crown size={20} color="var(--gold)" />
                  <div>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--gold)' }}>
                      ИЕРАРХИЯ КВАНТОВЫХ РАНГОВ & ПЕРКИ
                    </h3>
                    <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--txt-dim)' }}>
                      Ваш текущий баланс: <strong style={{ color: '#fff' }}>{totalQXP} QXP</strong> • Уровень {currentLevel}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowRanksModal(false)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--txt-dim)',
                    cursor: 'pointer',
                    padding: '4px'
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Ranks List */}
              <div
                style={{
                  padding: '16px 20px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                {QUANTUM_RANKS.map(r => {
                  const isCurrent = r.level === currentLevel;
                  const isUnlocked = totalQXP >= r.minQXP;

                  return (
                    <div
                      key={r.level}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        background: isCurrent
                          ? 'rgba(232, 180, 90, 0.12)'
                          : isUnlocked
                          ? 'rgba(255, 255, 255, 0.03)'
                          : 'rgba(0, 0, 0, 0.4)',
                        border: isCurrent
                          ? '1.5px solid var(--gold)'
                          : isUnlocked
                          ? '1px solid rgba(255, 255, 255, 0.1)'
                          : '1px solid var(--line2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        position: 'relative'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '10px',
                            background: r.badgeBg,
                            border: `1px solid ${r.badgeColor}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '20px'
                          }}
                        >
                          {r.badgeIcon}
                        </div>

                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <strong style={{ fontSize: '13px', color: isUnlocked ? '#fff' : 'var(--txt-dim)' }}>
                              Уровень {r.level}: {r.title}
                            </strong>
                            {isCurrent && (
                              <span
                                style={{
                                  fontSize: '9px',
                                  padding: '1px 6px',
                                  borderRadius: '4px',
                                  background: 'var(--gold)',
                                  color: '#0b111e',
                                  fontWeight: 900
                                }}
                              >
                                ТЕКУЩИЙ
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                            {r.subtitle}
                          </div>
                          <div style={{ fontSize: '10.5px', color: isUnlocked ? 'var(--cyan)' : 'var(--txt-dim)', marginTop: '3px' }}>
                            ✨ {r.perkDescription}
                          </div>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right', minWidth: '100px' }}>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: isUnlocked ? 'var(--gold)' : 'var(--txt-dim)' }}>
                          {r.minQXP} QXP
                        </div>
                        <div style={{ fontSize: '9.5px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                          {r.streakMultiplierText}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Milestones Rewards Modal */}
      <AnimatePresence>
        {showMilestonesModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.85)',
              backdropFilter: 'blur(8px)',
              zIndex: 9999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}
            onClick={() => setShowMilestonesModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              onClick={e => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '620px',
                maxHeight: '85vh',
                background: 'linear-gradient(180deg, #0e192d 0%, #060e1a 100%)',
                borderRadius: '16px',
                border: '1px solid var(--gold)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.9)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
              }}
            >
              {/* Header */}
              <div
                style={{
                  padding: '16px 20px',
                  borderBottom: '1px solid var(--line2)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Gift size={20} color="var(--gold)" />
                  <div>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: 'var(--gold)' }}>
                      НАГРАДЫ ЗА СТРИК ПОСЛЕДОВАТЕЛЬНОСТИ
                    </h3>
                    <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--txt-dim)' }}>
                      Текущий непрерывный стрик практики: <strong style={{ color: 'var(--gold)' }}>{consecutiveDays} дней подряд</strong>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowMilestonesModal(false)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--txt-dim)',
                    cursor: 'pointer',
                    padding: '4px'
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Milestones List */}
              <div
                style={{
                  padding: '16px 20px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                {STREAK_MILESTONES.map(m => {
                  const isEligible = consecutiveDays >= m.daysRequired;
                  const isClaimed = claimedMilestones.includes(m.id);

                  return (
                    <div
                      key={m.id}
                      style={{
                        padding: '14px 16px',
                        borderRadius: '10px',
                        background: isClaimed
                          ? 'rgba(255, 255, 255, 0.02)'
                          : isEligible
                          ? 'rgba(232, 180, 90, 0.12)'
                          : 'rgba(0, 0, 0, 0.4)',
                        border: isClaimed
                          ? '1px solid var(--line2)'
                          : isEligible
                          ? '1.5px solid var(--gold)'
                          : '1px solid var(--line2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '14px'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '10px',
                            background: 'rgba(232, 180, 90, 0.15)',
                            border: '1px solid var(--gold)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '22px'
                          }}
                        >
                          {m.icon}
                        </div>

                        <div>
                          <strong style={{ fontSize: '13.5px', color: '#fff' }}>
                            {m.title}
                          </strong>
                          <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                            {m.description}
                          </div>
                          <div
                            style={{
                              fontSize: '11px',
                              color: 'var(--gold)',
                              fontWeight: 700,
                              marginTop: '4px',
                              display: 'flex',
                              gap: '10px'
                            }}
                          >
                            <span>⚡ +{m.rewardQXP} QXP</span>
                            <span>💎 +{m.rewardQuanta} Квантов</span>
                          </div>
                        </div>
                      </div>

                      {/* Claim or Status Button */}
                      <div>
                        {isClaimed ? (
                          <div
                            style={{
                              fontSize: '11px',
                              color: '#46c39d',
                              fontWeight: 700,
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                          >
                            <CheckCircle2 size={15} />
                            <span>Получено</span>
                          </div>
                        ) : isEligible ? (
                          <button
                            type="button"
                            onClick={() => onClaimMilestone(m)}
                            style={{
                              padding: '8px 14px',
                              borderRadius: '8px',
                              background: 'linear-gradient(135deg, #ffd700 0%, #e8b45a 100%)',
                              border: 'none',
                              color: '#0b111e',
                              fontSize: '11.5px',
                              fontWeight: 900,
                              cursor: 'pointer',
                              boxShadow: '0 0 15px rgba(232,180,90,0.5)'
                            }}
                          >
                            Забрать
                          </button>
                        ) : (
                          <div
                            style={{
                              fontSize: '11px',
                              color: 'var(--txt-dim)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                          >
                            <Lock size={13} />
                            <span>{consecutiveDays}/{m.daysRequired} дн.</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
