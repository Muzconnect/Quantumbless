export type SocialBadgeSource = 
  | 'streak_tracker' 
  | 'coherence_arena' 
  | 'field_resonator' 
  | 'quantum_quest';

export type BadgeRarity = 'bronze' | 'silver' | 'gold' | 'platinum' | 'legendary' | 'diamond';

export interface SocialBadgeData {
  badgeId: string;
  badgeName: string;
  badgeIcon: string;
  badgeCategory: string;
  rarity: BadgeRarity;
  description: string;
  source: SocialBadgeSource;
  sourceLabel: string;
  coherenceScore?: number;
  streakDays?: number;
  sessionDurationSec?: number;
  bandName?: string;
  frequencyHz?: number;
  quantaReward?: number;
}

export type FeedReactionType = 
  | 'coherenceBoost'   // ⚡
  | 'heartResonance'   // 💖
  | 'streakFlame'      // 🔥
  | 'synchroEcho'      // 🧘
  | 'quantaBless';     // ✨

export interface FeedPostReaction {
  coherenceBoost: number;
  heartResonance: number;
  streakFlame: number;
  synchroEcho: number;
  quantaBless: number;
}

export interface FeedComment {
  id: string;
  authorName: string;
  authorAvatar: string;
  authorArchetype?: string;
  authorFrequencyHz: number;
  text: string;
  timestamp: number;
  likes: number;
}

export interface SocialFeedPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorArchetype: string;
  authorFrequencyHz: number;
  badge: SocialBadgeData;
  reflectionText: string;
  intentionTag: string;
  reactions: FeedPostReaction;
  userReactions: Partial<Record<FeedReactionType, boolean>>;
  comments: FeedComment[];
  timestamp: number;
  isPinned?: boolean;
  isUserPost?: boolean;
  locationOrChamber?: string;
}

export interface FeedFilterOptions {
  source: 'all' | SocialBadgeSource | 'my_posts';
  sortBy: 'newest' | 'top_reactions' | 'coherence';
  searchQuery: string;
}
