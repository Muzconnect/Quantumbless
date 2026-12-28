// Quantum Manifestation, Pin Security, Multi-Spread, & Quest State Manager

export interface TimeCapsule {
  id: string;
  targetUnlockDate: string; // ISO date
  createdDate: string;
  title: string;
  sealedIntention: string;
  sealedCards?: string[];
  sealedScore: number;
  isUnlocked: boolean;
  unlockedAt?: string;
  reflectionOnUnlock?: string;
}

export interface QuantumStreakData {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string; // YYYY-MM-DD
  totalReflections: number;
  morningReflections: number;
  eveningReflections: number;
  questsCompleted: number;
  currentRank: string;
  rankBadge: string;
  nextRankThreshold: number;
}

export interface DailyQuest {
  id: string;
  title: string;
  category: 'shadow' | 'gratitude' | 'breath' | 'action' | 'silence';
  desc: string;
  quantaReward: number;
  completed: boolean;
  completedAt?: string;
  icon: string;
}

export const QUANTUM_RANKS = [
  { threshold: 0, title: 'Искатель Суперпозиции', badge: '🌱', level: 1 },
  { threshold: 3, title: 'Практик Когерентности', badge: '🌊', level: 2 },
  { threshold: 7, title: 'Мастер 528 Гц Поля', badge: '✨', level: 3 },
  { threshold: 14, title: 'Архитектор Ведической Матрицы', badge: '🔮', level: 4 },
  { threshold: 30, title: 'Квантовый Аватар Мудрости', badge: '👑', level: 5 },
  { threshold: 60, title: 'Трансцендентный Проводник', badge: '🌌', level: 6 }
];

export const DAILY_QUEST_POOL: DailyQuest[] = [
  {
    id: 'quest_witness',
    title: 'Практика Нейтрального Свидетеля',
    category: 'silence',
    desc: 'Зафиксируйте в дневнике 1 триггерную ситуацию, описав её без единого осуждения — только факты и ощущения тела.',
    quantaReward: 35,
    completed: false,
    icon: '👁️'
  },
  {
    id: 'quest_shadow_transmute',
    title: 'Трансформация Тени в Золото',
    category: 'shadow',
    desc: 'Выберите 1 теневой аспект карты дня и запишите, какой скрытый дар или ресурс он в себе содержит.',
    quantaReward: 40,
    completed: false,
    icon: '🔥'
  },
  {
    id: 'quest_micro_gratitude',
    title: '5 Микро-Благодарностей',
    category: 'gratitude',
    desc: 'Поблагодарите 5 неочевидных явлений дня (глоток воды, тишину, сложный диалог, воздух, гравитацию).',
    quantaReward: 30,
    completed: false,
    icon: '🪷'
  },
  {
    id: 'quest_quantum_action',
    title: 'Материализация 24ч Шага',
    category: 'action',
    desc: 'Выполните и отметьте выполненным запланированный квантовый шаг из записи дневника.',
    quantaReward: 50,
    completed: false,
    icon: '🗝️'
  },
  {
    id: 'quest_pranayama_align',
    title: '5 Минут Квантового Дыхания',
    category: 'breath',
    desc: 'Проведите дыхательную сессию 4-7-8 или Самавритти под бинауральный звук 528 Гц.',
    quantaReward: 35,
    completed: false,
    icon: '🫁'
  }
];

const STREAK_STORAGE_KEY = 'quantumbless_streak_v2';
const CAPSULE_STORAGE_KEY = 'quantumbless_capsules_v1';
const QUESTS_STORAGE_KEY = 'quantumbless_quests_today';
const PIN_STORAGE_KEY = 'quantumbless_vault_pin';

export class QuantumRitualsManager {
  public static getStreakData(): QuantumStreakData {
    try {
      const raw = localStorage.getItem(STREAK_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch {
      // fallback
    }
    return {
      currentStreak: 1,
      longestStreak: 1,
      lastActiveDate: new Date().toISOString().slice(0, 10),
      totalReflections: 1,
      morningReflections: 1,
      eveningReflections: 0,
      questsCompleted: 0,
      currentRank: 'Искатель Суперпозиции',
      rankBadge: '🌱',
      nextRankThreshold: 3
    };
  }

  public static recordReflectionActivity(): QuantumStreakData {
    const data = this.getStreakData();
    const today = new Date().toISOString().slice(0, 10);
    const hour = new Date().getHours();

    if (data.lastActiveDate !== today) {
      const lastDate = new Date(data.lastActiveDate);
      const currentDate = new Date(today);
      const diffDays = Math.round((currentDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        data.currentStreak += 1;
        if (data.currentStreak > data.longestStreak) {
          data.longestStreak = data.currentStreak;
        }
      } else if (diffDays > 1) {
        data.currentStreak = 1;
      }
      data.lastActiveDate = today;
    }

    data.totalReflections += 1;
    if (hour >= 5 && hour < 14) {
      data.morningReflections += 1;
    } else {
      data.eveningReflections += 1;
    }

    // Determine Rank
    let rank = QUANTUM_RANKS[0];
    for (const r of QUANTUM_RANKS) {
      if (data.currentStreak >= r.threshold) {
        rank = r;
      }
    }
    data.currentRank = rank.title;
    data.rankBadge = rank.badge;

    const nextRank = QUANTUM_RANKS.find(r => r.threshold > data.currentStreak);
    data.nextRankThreshold = nextRank ? nextRank.threshold : data.currentStreak;

    localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(data));
    return data;
  }

  // Time Capsules
  public static getCapsules(): TimeCapsule[] {
    try {
      const raw = localStorage.getItem(CAPSULE_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // fallback
    }
    return [];
  }

  public static saveCapsule(capsule: Omit<TimeCapsule, 'id' | 'isUnlocked'>): TimeCapsule {
    const list = this.getCapsules();
    const newCap: TimeCapsule = {
      ...capsule,
      id: `cap_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      isUnlocked: false
    };
    list.unshift(newCap);
    localStorage.setItem(CAPSULE_STORAGE_KEY, JSON.stringify(list));
    return newCap;
  }

  public static unlockCapsule(id: string, reflection?: string): TimeCapsule | null {
    const list = this.getCapsules();
    const target = list.find(c => c.id === id);
    if (!target) return null;
    target.isUnlocked = true;
    target.unlockedAt = new Date().toISOString();
    if (reflection) target.reflectionOnUnlock = reflection;
    localStorage.setItem(CAPSULE_STORAGE_KEY, JSON.stringify(list));
    return target;
  }

  // Daily Quests
  public static getDailyQuests(): DailyQuest[] {
    const today = new Date().toISOString().slice(0, 10);
    try {
      const raw = localStorage.getItem(`${QUESTS_STORAGE_KEY}_${today}`);
      if (raw) return JSON.parse(raw);
    } catch {
      // fallback
    }
    // Seed fresh 3 quests for today based on date seed
    const quests = [...DAILY_QUEST_POOL].slice(0, 3);
    localStorage.setItem(`${QUESTS_STORAGE_KEY}_${today}`, JSON.stringify(quests));
    return quests;
  }

  public static completeQuest(questId: string): DailyQuest[] {
    const today = new Date().toISOString().slice(0, 10);
    const quests = this.getDailyQuests();
    const q = quests.find(item => item.id === questId);
    if (q && !q.completed) {
      q.completed = true;
      q.completedAt = new Date().toISOString();
      localStorage.setItem(`${QUESTS_STORAGE_KEY}_${today}`, JSON.stringify(quests));

      // Bump streak quests count
      const streak = this.getStreakData();
      streak.questsCompleted += 1;
      localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(streak));
    }
    return quests;
  }

  // Vault PIN Security
  public static getVaultPin(): string | null {
    return localStorage.getItem(PIN_STORAGE_KEY);
  }

  public static setVaultPin(pin: string): void {
    if (!pin) {
      localStorage.removeItem(PIN_STORAGE_KEY);
    } else {
      localStorage.setItem(PIN_STORAGE_KEY, pin);
    }
  }

  public static verifyVaultPin(entered: string): boolean {
    const stored = this.getVaultPin();
    if (!stored) return true; // No pin set
    return stored === entered;
  }
}
