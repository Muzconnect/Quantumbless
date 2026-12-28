export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';

export type BadgeCategory = 'streaks' | 'duration' | 'mastery' | 'seasonal' | 'circadian';

export interface QuantumBadgeSet {
  id: string;
  name: string;
  nameRu: string;
  desc: string;
  badgeIds: string[];
  bonusXp: number;
  bonusTitleRu: string;
  icon: string;
  gradient: string;
  borderColor: string;
  isCompleted: boolean;
}

export interface QuantumBreathBadge {
  id: string;
  name: string;
  category: BadgeCategory;
  tier: BadgeTier;
  icon: string;
  shortDesc: string;
  fullDesc: string;
  benefitRu: string; // Scientific / spiritual effect on nervous system
  targetValue: number;
  currentValue: number;
  unit: string;
  isUnlocked: boolean;
  unlockedAt?: string;
  isClaimed: boolean;
  xpReward: number;
  chakraColor: string;
  borderColor: string;
  glowColor: string;
  bgGradient: string;
  // Overcharge & Mastery Stars
  starLevel?: number; // 1-5 stars
  overchargeCount?: number; // Times mastered beyond target
  maxStars?: number;
  // Seasonal / Circadian properties
  timeConstraintRu?: string;
  isTimeActive?: boolean;
}

export interface BreathBadgesSummary {
  totalBadges: number;
  unlockedCount: number;
  claimedCount: number;
  unclaimedRewardsCount: number;
  totalXpEarned: number;
  currentStreak: number;
  longestStreak: number;
  totalMinutes: number;
  totalSessions: number;
  nextMilestoneBadge?: QuantumBreathBadge;
  pinnedBadgeIds: string[];
  activeSets: QuantumBadgeSet[];
  totalStarsEarned: number;
}
