export type BurstMatchType = 'peer_match' | 'group_match';

export interface ActivePeerNode {
  id: string;
  name: string;
  avatar: string;
  archetype: string;
  frequencyHz: number;
  coherenceScore: number;
  groupName?: string;
  isLocalUser?: boolean;
  status: 'active' | 'in_burst' | 'resonating';
  lastSeenMs: number;
}

export interface CoherenceGroupNode {
  id: string;
  name: string;
  icon: string;
  band: string;
  carrierHz: number;
  averageCoherence: number;
  activeMembersCount: number;
  intention: string;
  chamberCode: string;
}

export interface CoherenceBurst {
  id: string;
  type: BurstMatchType;
  timestamp: number;
  matchedScore: number;
  clientScore: number;
  phaseDelta: number; // Difference in %, e.g. 0.1%
  targetEntity: {
    id: string;
    name: string;
    avatar: string;
    archetype?: string;
    frequencyHz: number;
    type: 'peer' | 'group';
    memberCount?: number;
    intention?: string;
    chamberCode?: string;
  };
  quantaReward: number;
  resonanceHz: number;
  multiplier: number;
  durationSeconds: number;
  expiresAt: number;
  headline: string;
  description: string;
  isClaimed?: boolean;
}

export interface BurstNotification {
  id: string;
  burstId: string;
  type: BurstMatchType;
  title: string;
  subtitle: string;
  timestamp: number;
  matchedScore: number;
  avatar: string;
  entityName: string;
  isRead: boolean;
  quantaAwarded: number;
}

export interface CoherenceRadarState {
  userCoherence: number;
  nearestPeer: ActivePeerNode | null;
  nearestGroup: CoherenceGroupNode | null;
  peerDelta: number;
  groupDelta: number;
  isPhaseLocked: boolean;
  activeBurst: CoherenceBurst | null;
}

export type LeaderboardSortMetric = 'consistency' | 'bursts' | 'quanta' | 'streak';
export type LeaderboardTimeframe = 'week' | 'all_time';

export interface DayBurstActivity {
  day: string; // 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'
  active: boolean;
  burstsCount: number;
  avgCoherence: number;
}

export interface CoherenceBurstPerformer {
  id: string;
  rank: number;
  name: string;
  handle: string;
  avatar: string;
  archetype: string;
  consistencyScore: number; // e.g. 99.4%
  totalBurstsLastWeek: number; // e.g. 48
  consecutiveDays: number; // e.g. 7 out of 7
  dayActivity: DayBurstActivity[];
  quantaGenerated: number; // e.g. 2450
  peakCoherencePct: number; // e.g. 99.8
  dominantBand: string; // e.g. 'Gamma 40Hz'
  dominantFrequencyHz: number; // e.g. 639
  badge: {
    title: string;
    icon: string;
    tier: 'diamond' | 'legendary' | 'platinum' | 'gold' | 'silver';
  };
  lastBurstTimeAgo: string;
  isCurrentUser?: boolean;
}
