export type QuantumBadgeTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export type QuantumBadgeCategory = 'streak_hold' | 'mastery_peak' | 'endurance' | 'stability';

export interface QuantumCoherenceBadge {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  neuroAcousticBenefit: string;
  tier: QuantumBadgeTier;
  category: QuantumBadgeCategory;
  thresholdScore: number; // e.g. 85, 90, 95, 98
  requiredDurationSeconds: number; // seconds holding the threshold
  quantaReward: number;
  solfeggioHz: number;
  colorHex: string;
  glowRgba: string;
  iconName: string;
  criteriaDescription: string;
  requiredTopology?: string;
  requiredBinauralHz?: number;
}

export interface UserBadgeProgress {
  badgeId: string;
  currentProgressSeconds: number;
  bestProgressSeconds: number;
  isUnlocked: boolean;
  unlockedAt?: number; // timestamp
  isClaimed: boolean;
  claimedAt?: number;
}

export interface CoherenceSessionStreakState {
  currentScore: number;
  streak85Sec: number;
  streak90Sec: number;
  streak95Sec: number;
  streak98Sec: number;
  totalSessionSec: number;
  continuousSessionHighSec: number; // continuous time >= 80%
  zeroJitterSec: number; // stillness >= 98% AND coherence >= 90%
  bestStreak90Sec: number;
  bestStreak95Sec: number;
}

export interface QuantumCoherenceBadgesSummary {
  totalBadges: number;
  unlockedCount: number;
  claimedCount: number;
  unclaimedQuanta: number;
  totalQuantaEarned: number;
  longestCoherenceStreakSec: number;
  totalCoherenceMinutes: number;
}
