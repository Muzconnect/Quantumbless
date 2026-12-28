// Quantum Experience (QXP) and Level Progression System Models

export interface QuantumRank {
  level: number;
  title: string;
  subtitle: string;
  minQXP: number;
  maxQXP: number;
  badgeIcon: string;
  badgeColor: string;
  badgeBg: string;
  perkDescription: string;
  streakMultiplierText: string;
  bonusMultiplier: number;
}

export const QUANTUM_RANKS: QuantumRank[] = [
  {
    level: 1,
    title: 'Инициат Поля',
    subtitle: 'Первое пробуждение квантовой осознанности',
    minQXP: 0,
    maxQXP: 200,
    badgeIcon: '🌱',
    badgeColor: '#a0aec0',
    badgeBg: 'rgba(160, 174, 192, 0.15)',
    perkDescription: 'Базовое начисление 25 QXP за каждую выполненную микро-цель',
    streakMultiplierText: 'x1.00 базовый резонанс',
    bonusMultiplier: 1.0
  },
  {
    level: 2,
    title: 'Искатель Резонанса',
    subtitle: 'Синхронизация первых синаптических путей',
    minQXP: 200,
    maxQXP: 500,
    badgeIcon: '⚡',
    badgeColor: '#63b3ed',
    badgeBg: 'rgba(99, 179, 237, 0.15)',
    perkDescription: '+15% бонус QXP за серии от 2 дней подряд, сонастройка утренней праны',
    streakMultiplierText: 'x1.15 при стрике 2+ дней',
    bonusMultiplier: 1.15
  },
  {
    level: 3,
    title: 'Практик Когерентности',
    subtitle: 'Устойчивый баланс биоритмов и фокуса',
    minQXP: 500,
    maxQXP: 950,
    badgeIcon: '🪷',
    badgeColor: '#5cd6e8',
    badgeBg: 'rgba(92, 214, 232, 0.15)',
    perkDescription: '+30 QXP бонус за гармонию 3+ сфер в день, частотный отклик 528 Гц',
    streakMultiplierText: 'x1.30 при стрике 4+ дней',
    bonusMultiplier: 1.3
  },
  {
    level: 4,
    title: 'Хранитель Частоты',
    subtitle: 'Квантовый стержень непрерывного внимания',
    minQXP: 950,
    maxQXP: 1550,
    badgeIcon: '🔮',
    badgeColor: '#b794f4',
    badgeBg: 'rgba(183, 148, 244, 0.15)',
    perkDescription: '+45% ускорение QXP, синергетический резонанс с инсайтами хроник',
    streakMultiplierText: 'x1.45 при стрике 6+ дней',
    bonusMultiplier: 1.45
  },
  {
    level: 5,
    title: 'Архитектор Намерения',
    subtitle: 'Осознанное управление плотностью квантовых событий',
    minQXP: 1550,
    maxQXP: 2300,
    badgeIcon: '🛡️',
    badgeColor: '#46c39d',
    badgeBg: 'rgba(70, 195, 157, 0.15)',
    perkDescription: '+50 QXP за 100% закрытие дня, золотой нимб в стрик-матрице',
    streakMultiplierText: 'x1.60 при стрике 8+ дней',
    bonusMultiplier: 1.6
  },
  {
    level: 6,
    title: 'Квантовый Адепт',
    subtitle: 'Устойчивая суперпозиция привычек и высокой энергии',
    minQXP: 2300,
    maxQXP: 3200,
    badgeIcon: '🔥',
    badgeColor: '#f6ad55',
    badgeBg: 'rgba(246, 173, 85, 0.15)',
    perkDescription: '+75% бонус за стрики 10+ дней, акустическая активация 741 Гц',
    streakMultiplierText: 'x1.75 при стрике 10+ дней',
    bonusMultiplier: 1.75
  },
  {
    level: 7,
    title: 'Мастер Синапсов',
    subtitle: 'Нейропластическая трансформация привычек в естество',
    minQXP: 3200,
    maxQXP: 4300,
    badgeIcon: '🌀',
    badgeColor: '#f687b3',
    badgeBg: 'rgba(246, 135, 179, 0.15)',
    perkDescription: 'Удвоение квантовой отдачи, щит непрерывности поля',
    streakMultiplierText: 'x2.00 при стрике 14+ дней',
    bonusMultiplier: 2.0
  },
  {
    level: 8,
    title: 'Проводник Света',
    subtitle: 'Генерация мощного квантового поля и вдохновение других',
    minQXP: 4300,
    maxQXP: 5600,
    badgeIcon: '✨',
    badgeColor: '#e8b45a',
    badgeBg: 'rgba(232, 180, 90, 0.18)',
    perkDescription: '+100 QXP за каждую 7-дневную непрерывную волну всех 5 сфер',
    streakMultiplierText: 'x2.25 при стрике 21+ дней',
    bonusMultiplier: 2.25
  },
  {
    level: 9,
    title: 'Алхимик Сознания',
    subtitle: 'Абсолютная внутренняя алхимия мысли, праны и действия',
    minQXP: 5600,
    maxQXP: 7200,
    badgeIcon: '👑',
    badgeColor: '#ffd700',
    badgeBg: 'rgba(255, 215, 0, 0.2)',
    perkDescription: '+150% к получаемым QXP, сияющая аура профиля, сакральный звон 963 Гц',
    streakMultiplierText: 'x2.50 при стрике 28+ дней',
    bonusMultiplier: 2.5
  },
  {
    level: 10,
    title: 'Квантовый Аватар',
    subtitle: 'Единение со световой матрицей Вселенной',
    minQXP: 7200,
    maxQXP: 10000,
    badgeIcon: '🌌',
    badgeColor: '#b794f4',
    badgeBg: 'radial-gradient(circle, rgba(232, 180, 90, 0.3) 0%, rgba(183, 148, 244, 0.3) 100%)',
    perkDescription: 'Максимальный статус Просветления, бесконечный приток квантов x3.00',
    streakMultiplierText: 'x3.00 абсолютная сингулярность',
    bonusMultiplier: 3.0
  }
];

export interface StreakMilestone {
  id: string;
  daysRequired: number;
  title: string;
  rewardQXP: number;
  rewardQuanta: number;
  icon: string;
  description: string;
}

export const STREAK_MILESTONES: StreakMilestone[] = [
  {
    id: 'streak-3',
    daysRequired: 3,
    title: 'Зажигание Искры (3 Дня)',
    rewardQXP: 75,
    rewardQuanta: 25,
    icon: '⚡',
    description: '3 дня непрерывной практики — пробит первый барьер инерции'
  },
  {
    id: 'streak-7',
    daysRequired: 7,
    title: 'Квантовая Волна (7 Дней)',
    rewardQXP: 180,
    rewardQuanta: 50,
    icon: '🌊',
    description: 'Полная неделя без единого пропуска — синаптическая цепь закреплена'
  },
  {
    id: 'streak-14',
    daysRequired: 14,
    title: 'Мост Непрерывности (14 Дней)',
    rewardQXP: 350,
    rewardQuanta: 100,
    icon: '🌉',
    description: '2 недели в потоке — квантовая когерентность становится стилем жизни'
  },
  {
    id: 'streak-21',
    daysRequired: 21,
    title: 'Нейро-Генезис (21 День)',
    rewardQXP: 600,
    rewardQuanta: 200,
    icon: '🧬',
    description: '21 день — фундаментальная перестройка нейронных путей'
  },
  {
    id: 'streak-30',
    daysRequired: 30,
    title: 'Мастер Светового Поля (30 Дней)',
    rewardQXP: 1200,
    rewardQuanta: 400,
    icon: '👑',
    description: 'Месяц абсолютной преданности практике — высший квантовый триумф'
  }
];

/**
 * Calculates current streak multiplier based on consecutive days count
 */
export function getStreakMultiplier(consecutiveDays: number): {
  multiplier: number;
  bonusPercent: number;
  tierName: string;
} {
  if (consecutiveDays >= 30) return { multiplier: 2.5, bonusPercent: 150, tierName: 'Абсолютная Сингулярность' };
  if (consecutiveDays >= 21) return { multiplier: 2.0, bonusPercent: 100, tierName: 'Квантовая Сингулярность' };
  if (consecutiveDays >= 14) return { multiplier: 1.75, bonusPercent: 75, tierName: 'Полевая Непрерывность' };
  if (consecutiveDays >= 7) return { multiplier: 1.5, bonusPercent: 50, tierName: 'Синаптический Сдвиг' };
  if (consecutiveDays >= 4) return { multiplier: 1.3, bonusPercent: 30, tierName: 'Гармонический Резонанс' };
  if (consecutiveDays >= 2) return { multiplier: 1.15, bonusPercent: 15, tierName: 'Импульс Практики' };
  return { multiplier: 1.0, bonusPercent: 0, tierName: 'Базовый Поток' };
}

/**
 * Computes level progression details from total QXP
 */
export function calculateRankDetails(totalQXP: number): {
  rank: QuantumRank;
  nextRank: QuantumRank | null;
  currentLevel: number;
  xpInLevel: number;
  xpRequired: number;
  progressPercent: number;
  xpToNext: number;
} {
  const currentRank =
    QUANTUM_RANKS.slice().reverse().find(r => totalQXP >= r.minQXP) || QUANTUM_RANKS[0];
  const nextRank = QUANTUM_RANKS.find(r => r.level === currentRank.level + 1) || null;

  const xpInLevel = totalQXP - currentRank.minQXP;
  const xpRequired = currentRank.maxQXP - currentRank.minQXP;
  const progressPercent = Math.min(100, Math.max(0, Math.round((xpInLevel / xpRequired) * 100)));
  const xpToNext = Math.max(0, currentRank.maxQXP - totalQXP);

  return {
    rank: currentRank,
    nextRank,
    currentLevel: currentRank.level,
    xpInLevel,
    xpRequired,
    progressPercent,
    xpToNext
  };
}
