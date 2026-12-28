import { CoherenceBurstPerformer } from '../types/coherenceBurst';

export const INITIAL_TOP_PERFORMERS: CoherenceBurstPerformer[] = [
  {
    id: 'performer_aria_sol',
    rank: 1,
    name: 'Ария Солнечная',
    handle: '@aria_sol',
    avatar: '💎',
    archetype: 'Гармонизатор Арены (Гамма-Мастер)',
    consistencyScore: 99.4,
    totalBurstsLastWeek: 48,
    consecutiveDays: 7,
    dayActivity: [
      { day: 'Пн', active: true, burstsCount: 7, avgCoherence: 99.2 },
      { day: 'Вт', active: true, burstsCount: 6, avgCoherence: 99.5 },
      { day: 'Ср', active: true, burstsCount: 8, avgCoherence: 99.8 },
      { day: 'Чт', active: true, burstsCount: 7, avgCoherence: 99.3 },
      { day: 'Пт', active: true, burstsCount: 6, avgCoherence: 99.6 },
      { day: 'Сб', active: true, burstsCount: 7, avgCoherence: 99.1 },
      { day: 'Вс', active: true, burstsCount: 7, avgCoherence: 99.7 }
    ],
    quantaGenerated: 2840,
    peakCoherencePct: 99.8,
    dominantBand: 'Gamma 40Hz',
    dominantFrequencyHz: 963,
    badge: {
      title: 'Абсолютный Фазовый Замок',
      icon: '👑',
      tier: 'diamond'
    },
    lastBurstTimeAgo: '8 мин назад'
  },
  {
    id: 'performer_kairos',
    rank: 2,
    name: 'Kairos',
    handle: '@kairos_field',
    avatar: '🌐',
    archetype: 'Планетарный Резонатор Шумана',
    consistencyScore: 98.7,
    totalBurstsLastWeek: 42,
    consecutiveDays: 7,
    dayActivity: [
      { day: 'Пн', active: true, burstsCount: 6, avgCoherence: 98.4 },
      { day: 'Вт', active: true, burstsCount: 6, avgCoherence: 98.9 },
      { day: 'Ср', active: true, burstsCount: 5, avgCoherence: 98.6 },
      { day: 'Чт', active: true, burstsCount: 7, avgCoherence: 99.1 },
      { day: 'Пт', active: true, burstsCount: 6, avgCoherence: 98.7 },
      { day: 'Сб', active: true, burstsCount: 6, avgCoherence: 98.5 },
      { day: 'Вс', active: true, burstsCount: 6, avgCoherence: 99.0 }
    ],
    quantaGenerated: 2420,
    peakCoherencePct: 99.2,
    dominantBand: 'Earth Sync 7.83Hz',
    dominantFrequencyHz: 432,
    badge: {
      title: 'Геомагнитный Синхрон',
      icon: '🌍',
      tier: 'legendary'
    },
    lastBurstTimeAgo: '24 мин назад'
  },
  {
    id: 'performer_elena_v',
    rank: 3,
    name: 'Елена В.',
    handle: '@elena_quantum',
    avatar: '🌌',
    archetype: 'Тета-Навигатор Focus 10',
    consistencyScore: 97.9,
    totalBurstsLastWeek: 37,
    consecutiveDays: 7,
    dayActivity: [
      { day: 'Пн', active: true, burstsCount: 5, avgCoherence: 97.5 },
      { day: 'Вт', active: true, burstsCount: 5, avgCoherence: 97.8 },
      { day: 'Ср', active: true, burstsCount: 6, avgCoherence: 98.2 },
      { day: 'Чт', active: true, burstsCount: 5, avgCoherence: 98.0 },
      { day: 'Пт', active: true, burstsCount: 5, avgCoherence: 97.6 },
      { day: 'Сб', active: true, burstsCount: 6, avgCoherence: 98.1 },
      { day: 'Вс', active: true, burstsCount: 5, avgCoherence: 98.4 }
    ],
    quantaGenerated: 1980,
    peakCoherencePct: 98.5,
    dominantBand: 'Theta 4.5Hz',
    dominantFrequencyHz: 528,
    badge: {
      title: 'Кристальный Фокус',
      icon: '🧘',
      tier: 'platinum'
    },
    lastBurstTimeAgo: '42 мин назад'
  },
  {
    id: 'performer_current_user',
    rank: 4,
    name: 'Вы (Оператор Поля)',
    handle: '@operator_you',
    avatar: '⚡',
    archetype: 'Сердечный Синхронизатор',
    consistencyScore: 96.2,
    totalBurstsLastWeek: 29,
    consecutiveDays: 6,
    dayActivity: [
      { day: 'Пн', active: true, burstsCount: 4, avgCoherence: 95.8 },
      { day: 'Вт', active: true, burstsCount: 5, avgCoherence: 96.4 },
      { day: 'Ср', active: true, burstsCount: 5, avgCoherence: 96.7 },
      { day: 'Чт', active: false, burstsCount: 0, avgCoherence: 0 },
      { day: 'Пт', active: true, burstsCount: 5, avgCoherence: 96.2 },
      { day: 'Сб', active: true, burstsCount: 5, avgCoherence: 96.9 },
      { day: 'Вс', active: true, burstsCount: 5, avgCoherence: 97.1 }
    ],
    quantaGenerated: 1650,
    peakCoherencePct: 97.4,
    dominantBand: 'Alpha 10Hz',
    dominantFrequencyHz: 528,
    badge: {
      title: 'Мастер Сердечного Поля',
      icon: '💖',
      tier: 'gold'
    },
    lastBurstTimeAgo: 'Прямо сейчас',
    isCurrentUser: true
  },
  {
    id: 'performer_mikhail_g',
    rank: 5,
    name: 'Михаил Г.',
    handle: '@mikhail_flame',
    avatar: '🔥',
    archetype: 'Хранитель Огненного Стрика',
    consistencyScore: 95.8,
    totalBurstsLastWeek: 27,
    consecutiveDays: 6,
    dayActivity: [
      { day: 'Пн', active: true, burstsCount: 4, avgCoherence: 95.2 },
      { day: 'Вт', active: true, burstsCount: 5, avgCoherence: 95.9 },
      { day: 'Ср', active: true, burstsCount: 4, avgCoherence: 95.6 },
      { day: 'Чт', active: true, burstsCount: 5, avgCoherence: 96.2 },
      { day: 'Пт', active: true, burstsCount: 5, avgCoherence: 96.0 },
      { day: 'Сб', active: true, burstsCount: 4, avgCoherence: 95.8 },
      { day: 'Вс', active: false, burstsCount: 0, avgCoherence: 0 }
    ],
    quantaGenerated: 1540,
    peakCoherencePct: 96.6,
    dominantBand: 'Beta/Alpha Sync',
    dominantFrequencyHz: 639,
    badge: {
      title: 'Неукротимый Стрик',
      icon: '🔥',
      tier: 'gold'
    },
    lastBurstTimeAgo: '1 час назад'
  },
  {
    id: 'performer_maya_shanti',
    rank: 6,
    name: 'Майя Шанти',
    handle: '@maya_shanti',
    avatar: '🪷',
    archetype: 'Хранитель Тишины и Анахаты',
    consistencyScore: 94.6,
    totalBurstsLastWeek: 24,
    consecutiveDays: 5,
    dayActivity: [
      { day: 'Пн', active: true, burstsCount: 5, avgCoherence: 94.2 },
      { day: 'Вт', active: true, burstsCount: 5, avgCoherence: 94.8 },
      { day: 'Ср', active: false, burstsCount: 0, avgCoherence: 0 },
      { day: 'Чт', active: true, burstsCount: 4, avgCoherence: 95.1 },
      { day: 'Пт', active: true, burstsCount: 5, avgCoherence: 94.5 },
      { day: 'Сб', active: false, burstsCount: 0, avgCoherence: 0 },
      { day: 'Вс', active: true, burstsCount: 5, avgCoherence: 94.9 }
    ],
    quantaGenerated: 1320,
    peakCoherencePct: 95.5,
    dominantBand: 'Alpha 10Hz',
    dominantFrequencyHz: 528,
    badge: {
      title: 'Лотос Присутствия',
      icon: '🪷',
      tier: 'silver'
    },
    lastBurstTimeAgo: '2 часа назад'
  },
  {
    id: 'performer_dr_quantum',
    rank: 7,
    name: 'Dr. Quantum',
    handle: '@dr_quantum',
    avatar: '🔭',
    archetype: 'Квантовый Архитектор',
    consistencyScore: 93.9,
    totalBurstsLastWeek: 21,
    consecutiveDays: 5,
    dayActivity: [
      { day: 'Пн', active: true, burstsCount: 4, avgCoherence: 93.5 },
      { day: 'Вт', active: false, burstsCount: 0, avgCoherence: 0 },
      { day: 'Ср', active: true, burstsCount: 4, avgCoherence: 94.0 },
      { day: 'Чт', active: true, burstsCount: 5, avgCoherence: 94.4 },
      { day: 'Пт', active: true, burstsCount: 4, avgCoherence: 93.8 },
      { day: 'Сб', active: true, burstsCount: 4, avgCoherence: 94.2 },
      { day: 'Вс', active: false, burstsCount: 0, avgCoherence: 0 }
    ],
    quantaGenerated: 1180,
    peakCoherencePct: 94.8,
    dominantBand: 'Delta/Theta Wave',
    dominantFrequencyHz: 741,
    badge: {
      title: 'Архитектор Поля',
      icon: '📐',
      tier: 'silver'
    },
    lastBurstTimeAgo: '3 часа назад'
  },
  {
    id: 'performer_sophia_nexus',
    rank: 8,
    name: 'София Нексус',
    handle: '@sophia_nexus',
    avatar: '✨',
    archetype: 'Эхо-Гармонизатор',
    consistencyScore: 92.5,
    totalBurstsLastWeek: 18,
    consecutiveDays: 4,
    dayActivity: [
      { day: 'Пн', active: true, burstsCount: 4, avgCoherence: 92.1 },
      { day: 'Вт', active: true, burstsCount: 5, avgCoherence: 92.8 },
      { day: 'Ср', active: false, burstsCount: 0, avgCoherence: 0 },
      { day: 'Чт', active: false, burstsCount: 0, avgCoherence: 0 },
      { day: 'Пт', active: true, burstsCount: 4, avgCoherence: 92.5 },
      { day: 'Сб', active: true, burstsCount: 5, avgCoherence: 93.0 },
      { day: 'Вс', active: false, burstsCount: 0, avgCoherence: 0 }
    ],
    quantaGenerated: 990,
    peakCoherencePct: 93.4,
    dominantBand: 'Theta 6Hz',
    dominantFrequencyHz: 432,
    badge: {
      title: 'Волна Синергии',
      icon: '🌊',
      tier: 'silver'
    },
    lastBurstTimeAgo: '5 часов назад'
  }
];

const LEADERBOARD_STORAGE_KEY = 'quantum_coherence_burst_leaderboard_v1';

export function getLeaderboardPerformers(): CoherenceBurstPerformer[] {
  try {
    const saved = localStorage.getItem(LEADERBOARD_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {}
  return INITIAL_TOP_PERFORMERS;
}

export function saveLeaderboardPerformers(performers: CoherenceBurstPerformer[]): void {
  try {
    localStorage.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(performers));
  } catch {}
}

export function recordUserBurstInLeaderboard(matchedScore: number): void {
  const list = getLeaderboardPerformers();
  const updated = list.map(p => {
    if (p.isCurrentUser) {
      const newBursts = p.totalBurstsLastWeek + 1;
      const newQuanta = p.quantaGenerated + 45;
      const newPeak = Math.max(p.peakCoherencePct, matchedScore);
      const newConsistency = Math.min(99.9, Number(((p.consistencyScore * 0.9) + (matchedScore * 0.1)).toFixed(1)));
      
      const newDayActivity = [...p.dayActivity];
      // Increment last day (Sunday / current day)
      const lastDay = newDayActivity[newDayActivity.length - 1];
      if (lastDay) {
        lastDay.active = true;
        lastDay.burstsCount += 1;
        lastDay.avgCoherence = Number(((lastDay.avgCoherence || matchedScore) * 0.5 + matchedScore * 0.5).toFixed(1));
      }

      return {
        ...p,
        totalBurstsLastWeek: newBursts,
        quantaGenerated: newQuanta,
        peakCoherencePct: newPeak,
        consistencyScore: newConsistency,
        dayActivity: newDayActivity,
        lastBurstTimeAgo: 'Только что'
      };
    }
    return p;
  });

  // Re-sort and recalculate ranks
  updated.sort((a, b) => b.consistencyScore - a.consistencyScore);
  updated.forEach((p, idx) => {
    p.rank = idx + 1;
  });

  saveLeaderboardPerformers(updated);
}
