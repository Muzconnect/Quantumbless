import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Flame, Award, Sparkles, Zap, Shield, Calendar, 
  CheckCircle2, Clock, Trophy, Star, ChevronRight, 
  RotateCcw, ArrowUpRight, TrendingUp, Heart, Brain,
  Target, Lock, Unlock, HelpCircle, Share2, Info
} from 'lucide-react';
import { engine } from '../quantumbless';
import { StreakEnergyRing } from './StreakEnergyRing';
import { 
  StreakMilestoneCelebrationModal, 
  StreakMilestoneDay, 
  StreakMilestoneInfo, 
  STREAK_MILESTONES_DATA 
} from './StreakMilestoneCelebrationModal';
import { StreakMilestonesShowcase } from './StreakMilestonesShowcase';

export interface ResonanceBadge {
  id: string;
  name: string;
  category: 'streak' | 'frequency' | 'mastery' | 'phenomenology';
  description: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  icon: string;
  xpReward: number;
  quantaReward: number;
  isUnlocked: boolean;
  unlockedAt?: number;
  progressCurrent: number;
  progressTarget: number;
}

export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  quantaReward: number;
  completed: boolean;
  targetCount: number;
  currentCount: number;
  type: 'session' | 'journal' | 'duration';
}

export interface StreakTrackerState {
  currentStreakDays: number;
  bestStreakDays: number;
  lastPracticeDateStr: string; // YYYY-MM-DD
  historyDates: string[]; // list of completed date strings
  quantumResonanceXp: number;
  unlockedBadgeIds: string[];
  unlockedMilestoneDays?: number[]; // [7, 30, 100]
  streakShieldCount: number; // Shields protecting streak if a day is missed
  dailyQuests: DailyQuest[];
  lastQuestsDateStr: string;
}

const STORAGE_KEY = 'quantum_hemisync_streak_tracker_v2';

const RESONANCE_TIERS = [
  { level: 1, name: 'Инициат Бинаурала', minXp: 0, maxXp: 250, color: '#38bdf8' },
  { level: 2, name: 'Альфа-Гармонизатор', minXp: 250, maxXp: 600, color: '#0ea5e9' },
  { level: 3, name: 'Тета-Сновидец Focus 10', minXp: 600, maxXp: 1200, color: '#34d399' },
  { level: 4, name: 'Гамма-Сингуляр', minXp: 1200, maxXp: 2000, color: '#a855f7' },
  { level: 5, name: 'Мастер Когерентности Монро', minXp: 2000, maxXp: 3200, color: '#ec4899' },
  { level: 6, name: 'Квантовый Архитектор Поля', minXp: 3200, maxXp: 5000, color: '#f59e0b' }
];

const INITIAL_BADGES: ResonanceBadge[] = [
  {
    id: 'first_pulse',
    name: 'Первый Импульс',
    category: 'streak',
    description: 'Завершите свою первую сессию бинауральной нейро-модуляции.',
    rarity: 'common',
    icon: '🎧',
    xpReward: 100,
    quantaReward: 30,
    isUnlocked: true,
    unlockedAt: Date.now() - 1000 * 60 * 60 * 24 * 3,
    progressCurrent: 1,
    progressTarget: 1
  },
  {
    id: 'streak_3_days',
    name: 'Три Дня в Потоке',
    category: 'streak',
    description: 'Удерживайте непрерывный ежедневный стрик практики 3 дня подряд.',
    rarity: 'common',
    icon: '🔥',
    xpReward: 150,
    quantaReward: 50,
    isUnlocked: true,
    unlockedAt: Date.now() - 1000 * 60 * 60 * 24 * 1,
    progressCurrent: 3,
    progressTarget: 3
  },
  {
    id: 'streak_7_days',
    name: 'Семидневная Когерентность',
    category: 'streak',
    description: 'Удерживайте непрерывную практику 7 дней подряд без единого пропуска.',
    rarity: 'rare',
    icon: '⚡',
    xpReward: 350,
    quantaReward: 100,
    isUnlocked: false,
    progressCurrent: 3,
    progressTarget: 7
  },
  {
    id: 'streak_14_days',
    name: 'Квантовый Нейро-Мастер',
    category: 'streak',
    description: 'Достигните монументального стрика 14 дней глубокого погружения.',
    rarity: 'epic',
    icon: '👑',
    xpReward: 800,
    quantaReward: 250,
    isUnlocked: false,
    progressCurrent: 3,
    progressTarget: 14
  },
  {
    id: 'streak_30_days',
    name: 'Лунная Трансценденция Monroe',
    category: 'streak',
    description: 'Закрепите 30-дневный нейропластический каркас без единого пропуска.',
    rarity: 'epic',
    icon: '🌙',
    xpReward: 1500,
    quantaReward: 450,
    isUnlocked: false,
    progressCurrent: 3,
    progressTarget: 30
  },
  {
    id: 'streak_100_days',
    name: 'Век Квантового Мастерства',
    category: 'streak',
    description: 'Достигните легендарного рубежа 100 дней непрерывной когерентности.',
    rarity: 'legendary',
    icon: '👑',
    xpReward: 5000,
    quantaReward: 1500,
    isUnlocked: false,
    progressCurrent: 3,
    progressTarget: 100
  },
  {
    id: 'theta_explorer_60m',
    name: 'Глубоководный Тета-Оператор',
    category: 'frequency',
    description: 'Проведите в сумме более 60 минут в тета-диапазоне (4 - 7.5 Гц).',
    rarity: 'rare',
    icon: '🌊',
    xpReward: 250,
    quantaReward: 75,
    isUnlocked: false,
    progressCurrent: 35,
    progressTarget: 60
  },
  {
    id: 'gamma_epiphany_40hz',
    name: 'Гамма-Сверхсознание (40 Гц)',
    category: 'frequency',
    description: 'Успешно завершите протокол 40 Гц Самадхи или Квантового Гипер-Фокуса.',
    rarity: 'epic',
    icon: '🔮',
    xpReward: 300,
    quantaReward: 90,
    isUnlocked: false,
    progressCurrent: 0,
    progressTarget: 1
  },
  {
    id: 'vocal_monroe_attunement',
    name: 'Резонанс Голосовых Связок',
    category: 'mastery',
    description: 'Выполните вокальную калибровку через микрофон и перестройте несущую частоту.',
    rarity: 'common',
    icon: '🎙️',
    xpReward: 120,
    quantaReward: 40,
    isUnlocked: true,
    unlockedAt: Date.now() - 1000 * 60 * 60 * 12,
    progressCurrent: 1,
    progressTarget: 1
  },
  {
    id: 'spatial_cocoon_adept',
    name: 'Властелин 3D Сферы HRTF',
    category: 'mastery',
    description: 'Активируйте 3D HRTF пространственное вращение фазы с коронарным парением (+60°).',
    rarity: 'rare',
    icon: '🌐',
    xpReward: 200,
    quantaReward: 60,
    isUnlocked: false,
    progressCurrent: 0,
    progressTarget: 1
  },
  {
    id: 'phenomenology_chronicler',
    name: 'Хронист Феноменологии',
    category: 'phenomenology',
    description: 'Зафиксируйте 3 и более осознанных рефлексии в Дневнике Нейро-Модуляции.',
    rarity: 'rare',
    icon: '📓',
    xpReward: 220,
    quantaReward: 80,
    isUnlocked: true,
    unlockedAt: Date.now() - 1000 * 60 * 60 * 2,
    progressCurrent: 3,
    progressTarget: 3
  },
  {
    id: 'focus_10_singularity',
    name: 'Сингулярность Focus 10',
    category: 'phenomenology',
    description: 'Зафиксируйте в дневнике феномен «Mind Awake / Body Asleep».',
    rarity: 'legendary',
    icon: '💎',
    xpReward: 500,
    quantaReward: 200,
    isUnlocked: true,
    unlockedAt: Date.now() - 1000 * 60 * 60 * 26,
    progressCurrent: 1,
    progressTarget: 1
  }
];

const GENERATE_DAILY_QUESTS = (): DailyQuest[] => [
  {
    id: 'quest_daily_session',
    title: 'Ежедневное Погружение',
    description: 'Пройдите любую сессию Hemi-Sync длительностью от 10 минут.',
    xpReward: 100,
    quantaReward: 25,
    completed: true,
    targetCount: 1,
    currentCount: 1,
    type: 'session'
  },
  {
    id: 'quest_vocal_tune',
    title: 'Калибровка Голоса',
    description: 'Настройте частоту несущей волны через вокальный тюнер микрофона.',
    xpReward: 80,
    quantaReward: 20,
    completed: true,
    targetCount: 1,
    currentCount: 1,
    type: 'session'
  },
  {
    id: 'quest_journal_reflection',
    title: 'Фиксация Состояния',
    description: 'Запишите субъективные ощущения в Дневник Нейро-Модуляции.',
    xpReward: 90,
    quantaReward: 30,
    completed: false,
    targetCount: 1,
    currentCount: 0,
    type: 'journal'
  }
];

const getTodayDateStr = (): string => {
  const d = new Date();
  return d.toISOString().split('T')[0];
};

const getPastDatesList = (count: number): string[] => {
  const list: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    list.push(d.toISOString().split('T')[0]);
  }
  return list;
};

export const HemiSyncStreakTracker: React.FC = () => {
  const todayStr = getTodayDateStr();

  const [state, setState] = useState<StreakTrackerState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return parsed;
      }
    } catch {
      // ignore
    }

    // Default seeded realistic state with a 3-day active streak
    const pastDates = getPastDatesList(4);
    return {
      currentStreakDays: 3,
      bestStreakDays: 5,
      lastPracticeDateStr: pastDates[pastDates.length - 1], // today
      historyDates: pastDates.slice(0, pastDates.length),
      quantumResonanceXp: 820, // Level 3 Theta Dreamer
      unlockedBadgeIds: ['first_pulse', 'streak_3_days', 'vocal_monroe_attunement', 'phenomenology_chronicler', 'focus_10_singularity'],
      streakShieldCount: 1,
      dailyQuests: GENERATE_DAILY_QUESTS(),
      lastQuestsDateStr: todayStr
    };
  });

  const [badges, setBadges] = useState<ResonanceBadge[]>(() => {
    return INITIAL_BADGES.map(b => ({
      ...b,
      isUnlocked: state.unlockedBadgeIds.includes(b.id)
    }));
  });

  const [selectedBadge, setSelectedBadge] = useState<ResonanceBadge | null>(null);
  const [badgeCategoryFilter, setBadgeCategoryFilter] = useState<'all' | 'streak' | 'frequency' | 'mastery' | 'phenomenology'>('all');
  const [showCelebration, setShowCelebration] = useState<{ title: string; xp: number; quanta: number } | null>(null);
  const [celebratingMilestone, setCelebratingMilestone] = useState<StreakMilestoneDay | null>(null);
  const [chargeSurgeTrigger, setChargeSurgeTrigger] = useState(0);

  // Sync state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  // Sync badges unlock status when state changes
  useEffect(() => {
    setBadges(prev => prev.map(b => ({
      ...b,
      isUnlocked: state.unlockedBadgeIds.includes(b.id)
    })));
  }, [state.unlockedBadgeIds]);

  // Listen to cross-component triggers from Audio Library & Journal
  useEffect(() => {
    const handleSessionCompleted = () => {
      handleManualCheckIn();
    };

    const handleJournalLogged = () => {
      handleCompleteQuest('quest_journal_reflection');
      addXp(40, 'Запись рефлексии в Дневник');
    };

    window.addEventListener('hemisync-session-completed', handleSessionCompleted);
    window.addEventListener('hemisync-journal-logged', handleJournalLogged);
    return () => {
      window.removeEventListener('hemisync-session-completed', handleSessionCompleted);
      window.removeEventListener('hemisync-journal-logged', handleJournalLogged);
    };
  }, [state]);

  // Current tier calculation
  const currentTier = useMemo(() => {
    const xp = state.quantumResonanceXp;
    for (let i = RESONANCE_TIERS.length - 1; i >= 0; i--) {
      if (xp >= RESONANCE_TIERS[i].minXp) {
        return RESONANCE_TIERS[i];
      }
    }
    return RESONANCE_TIERS[0];
  }, [state.quantumResonanceXp]);

  const nextTier = useMemo(() => {
    const idx = RESONANCE_TIERS.findIndex(t => t.level === currentTier.level);
    if (idx < RESONANCE_TIERS.length - 1) {
      return RESONANCE_TIERS[idx + 1];
    }
    return null;
  }, [currentTier]);

  const tierProgressPercent = useMemo(() => {
    if (!nextTier) return 100;
    const range = nextTier.minXp - currentTier.minXp;
    const progress = state.quantumResonanceXp - currentTier.minXp;
    return Math.min(100, Math.max(0, (progress / range) * 100));
  }, [state.quantumResonanceXp, currentTier, nextTier]);

  // Multiplier based on streak
  const streakMultiplier = useMemo(() => {
    const days = state.currentStreakDays;
    if (days >= 14) return 3.0;
    if (days >= 7) return 2.0;
    if (days >= 3) return 1.5;
    if (days >= 1) return 1.25;
    return 1.0;
  }, [state.currentStreakDays]);

  // Check-in action (adds today to streak if not present)
  const handleManualCheckIn = () => {
    const isAlreadyCheckedIn = state.historyDates.includes(todayStr);
    
    if (isAlreadyCheckedIn) {
      engine.addQuanta(15, 'Дополнительная сессия Hemi-Sync за сегодня');
      addXp(30, 'Резонансная практика');
      return;
    }

    // New check-in for today
    const newStreak = state.currentStreakDays + 1;
    const newBest = Math.max(newStreak, state.bestStreakDays);
    const newHistory = Array.from(new Set([...state.historyDates, todayStr]));
    const baseBonusXp = 100;
    const multipliedXp = Math.round(baseBonusXp * streakMultiplier);

    setState(prev => ({
      ...prev,
      currentStreakDays: newStreak,
      bestStreakDays: newBest,
      lastPracticeDateStr: todayStr,
      historyDates: newHistory,
      quantumResonanceXp: prev.quantumResonanceXp + multipliedXp
    }));

    // Award quanta to global engine
    const quantaBonus = Math.round(35 * streakMultiplier);
    engine.addQuanta(quantaBonus, `Ежедневный Стрик Hemi-Sync (${newStreak} дн подряд)`);
    try {
      engine.playTone(639, 0.6, 'sine');
    } catch {
      // ignore
    }

    // Trigger visual energy ring surge animation
    setChargeSurgeTrigger(Date.now());

    // Check for badge unlocks
    checkBadgesProgress(newStreak);

    // Check for milestone unlocks (7, 30, 100 days)
    if (newStreak === 7 || newStreak === 30 || newStreak === 100) {
      setCelebratingMilestone(newStreak as StreakMilestoneDay);
    } else {
      setShowCelebration({
        title: `Стрик продлён: ${newStreak} день подряд!`,
        xp: multipliedXp,
        quanta: quantaBonus
      });
    }
  };

  const addXp = (amount: number, reason: string) => {
    setState(prev => ({
      ...prev,
      quantumResonanceXp: prev.quantumResonanceXp + amount
    }));
    engine.addQuanta(Math.round(amount / 3), reason);
  };

  const checkBadgesProgress = (streakDays: number) => {
    setState(prev => {
      const newUnlocked = [...prev.unlockedBadgeIds];

      if (streakDays >= 7 && !newUnlocked.includes('streak_7_days')) {
        newUnlocked.push('streak_7_days');
        engine.addQuanta(100, 'Разблокирован бейдж: Семидневная Когерентность');
      }
      if (streakDays >= 14 && !newUnlocked.includes('streak_14_days')) {
        newUnlocked.push('streak_14_days');
        engine.addQuanta(250, 'Разблокирован бейдж: Квантовый Нейро-Мастер');
      }
      if (streakDays >= 30 && !newUnlocked.includes('streak_30_days')) {
        newUnlocked.push('streak_30_days');
        engine.addQuanta(450, 'Разблокирован бейдж: Лунная Трансценденция Monroe');
      }
      if (streakDays >= 100 && !newUnlocked.includes('streak_100_days')) {
        newUnlocked.push('streak_100_days');
        engine.addQuanta(1500, 'Разблокирован бейдж: Век Квантового Мастерства');
      }

      return {
        ...prev,
        unlockedBadgeIds: newUnlocked
      };
    });
  };

  // Claim milestone rewards from StreakMilestoneCelebrationModal
  const handleClaimMilestoneRewards = (milestone: StreakMilestoneInfo) => {
    setState(prev => {
      const alreadyUnlocked = prev.unlockedMilestoneDays || [];
      const updatedMilestones = Array.from(new Set([...alreadyUnlocked, milestone.days]));
      const extraShields = milestone.days === 100 ? 5 : milestone.days === 30 ? 2 : 1;

      const newBadgeIds = [...prev.unlockedBadgeIds];
      const badgeId = milestone.days === 100 ? 'streak_100_days' : milestone.days === 30 ? 'streak_30_days' : 'streak_7_days';
      if (!newBadgeIds.includes(badgeId)) {
        newBadgeIds.push(badgeId);
      }

      return {
        ...prev,
        quantumResonanceXp: prev.quantumResonanceXp + milestone.xpBonus,
        streakShieldCount: prev.streakShieldCount + extraShields,
        unlockedMilestoneDays: updatedMilestones,
        unlockedBadgeIds: newBadgeIds
      };
    });

    engine.addQuanta(milestone.quantaBonus, `Монументальный Рубеж Стрика (${milestone.days} дней): ${milestone.title}`);
  };

  // Simulate setting streak days to test milestones immediately
  const handleSimulateStreak = (targetDays: number) => {
    const pastDates = getPastDatesList(targetDays);
    setState(prev => ({
      ...prev,
      currentStreakDays: targetDays,
      bestStreakDays: Math.max(prev.bestStreakDays, targetDays),
      lastPracticeDateStr: todayStr,
      historyDates: pastDates
    }));

    setChargeSurgeTrigger(Date.now());
    checkBadgesProgress(targetDays);

    if (targetDays === 7 || targetDays === 30 || targetDays === 100) {
      setCelebratingMilestone(targetDays as StreakMilestoneDay);
    }
  };

  // Complete a daily quest
  const handleCompleteQuest = (questId: string) => {
    setState(prev => {
      const updated = prev.dailyQuests.map(q => {
        if (q.id === questId && !q.completed) {
          engine.addQuanta(q.quantaReward, `Квест завершен: ${q.title}`);
          return { ...q, completed: true, currentCount: q.targetCount };
        }
        return q;
      });

      const targetQuest = prev.dailyQuests.find(q => q.id === questId);
      const xp = targetQuest ? targetQuest.xpReward : 50;

      return {
        ...prev,
        dailyQuests: updated,
        quantumResonanceXp: prev.quantumResonanceXp + xp
      };
    });

    try {
      engine.playTone(528, 0.5, 'triangle');
    } catch {
      // ignore
    }
  };

  // Purchase Streak Shield with Quanta
  const handleBuyShield = () => {
    if (engine.state.quanta < 100) {
      alert('Недостаточно квантов осознанности. Требуется 100 ◈ для Квантового Щита Когерентности.');
      return;
    }
    engine.addQuanta(-100, 'Активация Квантового Щита Когерентности');
    setState(prev => ({
      ...prev,
      streakShieldCount: prev.streakShieldCount + 1
    }));
  };

  // Filtered badges
  const filteredBadges = useMemo(() => {
    if (badgeCategoryFilter === 'all') return badges;
    return badges.filter(b => b.category === badgeCategoryFilter);
  }, [badges, badgeCategoryFilter]);

  // Generate 14-day calendar view
  const calendar14Days = useMemo(() => {
    const dates = getPastDatesList(14);
    return dates.map(dStr => {
      const isCompleted = state.historyDates.includes(dStr);
      const isToday = dStr === todayStr;
      const dateObj = new Date(dStr);
      const dayNum = dateObj.getDate();
      const weekday = dateObj.toLocaleDateString('ru-RU', { weekday: 'short' });
      return { dateStr: dStr, dayNum, weekday, isCompleted, isToday };
    });
  }, [state.historyDates, todayStr]);

  return (
    <section id="hemiSyncStreakSection" className="sec-pad" style={{ background: 'linear-gradient(180deg, #030814 0%, #091428 50%, #020713 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 space-y-8">
        
        {/* --- HEADER --- */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <Flame className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              <span>Геймификация & Квантовый Резонанс</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
              <span>Streak & Badges Hub</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Стрик Нейро-Практики & Резонансный Опыт
            </h2>
            <p className="mt-2 text-sm text-slate-300 max-w-2xl leading-relaxed">
              Регулярная синхронизация полушарий формирует устойчивые синаптические мосты. Закрепляйте ежедневную привычку, получайте очки резонанса (XP), открывайте редкие артефакты и повышайте свой ранг оператора.
            </p>
          </div>

          {/* Quick Check-in Button */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleManualCheckIn}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2.5 transition shadow-xl shadow-amber-500/25 active:scale-95"
            >
              <Flame className="w-5 h-5 text-slate-950 fill-current" />
              <span>{state.historyDates.includes(todayStr) ? 'Практика Сегодня Зачтена ✓' : 'Отметить Сессию Сегодня (+XP)'}</span>
            </button>
          </div>
        </div>

        {/* --- TOP ROW: STREAK CARD & RESONANCE TIER PROGRESS --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* 1. CURRENT STREAK ENERGY RING & VISUAL ENERGY FILL */}
          <StreakEnergyRing
            currentStreakDays={state.currentStreakDays}
            bestStreakDays={state.bestStreakDays}
            streakMultiplier={streakMultiplier}
            todayCompleted={state.historyDates.includes(todayStr)}
            streakShieldCount={state.streakShieldCount}
            chargeSurgeTrigger={chargeSurgeTrigger}
            onCheckIn={handleManualCheckIn}
            onBuyShield={handleBuyShield}
            onSelectMilestone={(milestoneDay) => setCelebratingMilestone(milestoneDay)}
          />

          {/* 2. RESONANCE TIER & XP CARD */}
          <div className="lg:col-span-2 p-6 rounded-3xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl relative overflow-hidden flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                    <Brain className="w-4 h-4 text-cyan-400" />
                    <span>Ранг Квантового Резонанса</span>
                  </div>
                  <h3 className="text-2xl font-black text-white mt-1 flex items-center gap-2">
                    <span style={{ color: currentTier.color }}>Уровень {currentTier.level}: {currentTier.name}</span>
                  </h3>
                </div>

                <div className="text-right">
                  <div className="text-xs font-mono text-slate-400">Очки Резонанса (XP)</div>
                  <div className="text-xl font-extrabold text-cyan-300 font-mono">
                    {state.quantumResonanceXp} <span className="text-xs text-slate-500">XP</span>
                  </div>
                </div>
              </div>

              {/* Progress Bar to next Tier */}
              <div className="mt-6 space-y-2">
                <div className="flex justify-between text-xs font-mono text-slate-400">
                  <span>Текущий ранг: {currentTier.name}</span>
                  <span>{nextTier ? `До ранга «${nextTier.name}»: ${nextTier.minXp - state.quantumResonanceXp} XP` : 'Максимальный Ранг Достигнут!'}</span>
                </div>

                <div className="w-full h-3 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${tierProgressPercent}%`,
                      background: `linear-gradient(90deg, #06b6d4, ${currentTier.color})`
                    }}
                  />
                </div>
              </div>

              {/* Tiers Roadmap */}
              <div className="mt-5 grid grid-cols-3 sm:grid-cols-6 gap-2 text-[10px] font-mono text-center">
                {RESONANCE_TIERS.map(t => {
                  const isCurrent = t.level === currentTier.level;
                  const isPassed = state.quantumResonanceXp >= t.maxXp;
                  return (
                    <div 
                      key={t.level}
                      className={`p-2 rounded-xl border transition ${
                        isCurrent 
                          ? 'bg-slate-800 border-cyan-400 shadow-md font-bold' 
                          : isPassed 
                          ? 'bg-slate-950/60 border-emerald-500/40 text-emerald-400' 
                          : 'bg-slate-950/40 border-slate-850 text-slate-500'
                      }`}
                    >
                      <div>Ур. {t.level}</div>
                      <div className="truncate text-slate-300">{t.name.split(' ')[0]}</div>
                      <div className="text-[9px] text-slate-500">{t.minXp} XP</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* --- 7, 30, 100 DAYS MILESTONES SYSTEM SHOWCASE --- */}
        <StreakMilestonesShowcase
          currentStreakDays={state.currentStreakDays}
          unlockedMilestoneDays={state.unlockedMilestoneDays || []}
          onOpenMilestoneModal={(milestoneDay) => setCelebratingMilestone(milestoneDay)}
          onSimulateStreak={handleSimulateStreak}
        />

        {/* --- 14-DAY CALENDAR HEATMAP MATRIX --- */}
        <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-400" />
              <span>Матрица Сессий (Последние 14 дней):</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">
              Выполнено <strong className="text-emerald-400">{calendar14Days.filter(d => d.isCompleted).length}</strong> из 14 дней
            </span>
          </div>

          <div className="grid grid-cols-7 sm:grid-cols-14 gap-2">
            {calendar14Days.map((item, idx) => (
              <div
                key={item.dateStr}
                className={`p-3 rounded-2xl border text-center transition flex flex-col justify-between items-center ${
                  item.isCompleted
                    ? 'bg-gradient-to-b from-amber-500/20 to-orange-500/10 border-amber-500/50 shadow-md shadow-amber-500/10'
                    : item.isToday
                    ? 'bg-slate-850 border-cyan-400 ring-1 ring-cyan-400'
                    : 'bg-slate-950/70 border-slate-850 opacity-60'
                }`}
              >
                <div className="text-[10px] uppercase font-mono text-slate-400">
                  {item.weekday}
                </div>
                <div className="text-base font-extrabold text-white my-1 font-mono">
                  {item.dayNum}
                </div>
                <div>
                  {item.isCompleted ? (
                    <Flame className="w-4 h-4 text-amber-400 fill-current mx-auto animate-pulse" />
                  ) : item.isToday ? (
                    <span className="text-[10px] font-mono text-cyan-300 font-bold">Сегодня</span>
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-slate-700 block mx-auto"></span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* --- DAILY RESONANCE QUESTS --- */}
        <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-400" />
              <span>Ежедневные Испытания Резонанса (Daily Quests):</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">
              Сброс через: <strong className="text-white">10 ч 25 мин</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {state.dailyQuests.map(quest => (
              <div
                key={quest.id}
                className={`p-4 rounded-2xl border transition flex flex-col justify-between ${
                  quest.completed
                    ? 'bg-emerald-950/30 border-emerald-500/40 shadow-sm'
                    : 'bg-slate-950 border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono font-bold text-emerald-400 uppercase">
                      +{quest.xpReward} XP • +{quest.quantaReward} ◈
                    </span>
                    {quest.completed && (
                      <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Выполнено</span>
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-white">
                    {quest.title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {quest.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-500">
                    {quest.currentCount} / {quest.targetCount}
                  </span>

                  {!quest.completed ? (
                    <button
                      type="button"
                      onClick={() => handleCompleteQuest(quest.id)}
                      className="px-3 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-bold border border-emerald-500/40 transition"
                    >
                      Завершить
                    </button>
                  ) : (
                    <span className="text-xs text-slate-500 font-mono">Награда получена</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* --- UNLOCKABLE BADGES & ARTIFACTS GALLERY --- */}
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                <span>Зал Славы: Разблокируемые Бейджи & Достижения</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Открыто {badges.filter(b => b.isUnlocked).length} из {badges.length} нейро-артефактов
              </p>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs">
              {[
                { id: 'all', label: 'Все' },
                { id: 'streak', label: 'Стрик' },
                { id: 'frequency', label: 'Частоты' },
                { id: 'mastery', label: 'Мастерство' },
                { id: 'phenomenology', label: 'Феноменология' }
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setBadgeCategoryFilter(tab.id as any)}
                  className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                    badgeCategoryFilter === tab.id
                      ? 'bg-amber-500 text-slate-950 font-bold shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Badges Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {filteredBadges.map(badge => {
              const rarityColor = 
                badge.rarity === 'legendary' ? '#f59e0b' :
                badge.rarity === 'epic' ? '#a855f7' :
                badge.rarity === 'rare' ? '#38bdf8' : '#34d399';

              return (
                <div
                  key={badge.id}
                  onClick={() => setSelectedBadge(badge)}
                  className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between text-center relative ${
                    badge.isUnlocked
                      ? 'bg-slate-950 border-slate-700 hover:border-amber-400/80 shadow-lg'
                      : 'bg-slate-950/40 border-slate-850 opacity-60 hover:opacity-80'
                  }`}
                >
                  {/* Lock Indicator */}
                  {!badge.isUnlocked && (
                    <div className="absolute top-3 right-3 text-slate-600">
                      <Lock className="w-3.5 h-3.5" />
                    </div>
                  )}

                  <div>
                    <div 
                      className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center text-2xl shadow-xl mb-3 ${
                        badge.isUnlocked
                          ? 'bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700'
                          : 'bg-slate-900/50 border border-slate-800 grayscale'
                      }`}
                      style={{ boxShadow: badge.isUnlocked ? `0 4px 20px ${rarityColor}25` : 'none' }}
                    >
                      {badge.icon}
                    </div>

                    <div className="text-[10px] font-mono uppercase font-bold tracking-wider" style={{ color: rarityColor }}>
                      {badge.rarity}
                    </div>

                    <h4 className="text-xs font-extrabold text-white mt-1 leading-snug line-clamp-1">
                      {badge.name}
                    </h4>

                    <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {badge.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-850 text-[10px] font-mono flex items-center justify-between text-slate-400">
                    <span className="text-amber-300 font-bold">+{badge.xpReward} XP</span>
                    <span>{badge.isUnlocked ? 'Открыт ✓' : `${badge.progressCurrent}/${badge.progressTarget}`}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* --- DETAIL MODAL FOR SELECTED BADGE --- */}
        <AnimatePresence>
          {selectedBadge && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
              <div 
                className="relative w-full max-w-md p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl text-center space-y-4"
                onClick={e => e.stopPropagation()}
              >
                <div className="w-20 h-20 mx-auto rounded-3xl bg-slate-950 border border-amber-500/40 flex items-center justify-center text-4xl shadow-xl shadow-amber-500/10">
                  {selectedBadge.icon}
                </div>

                <div>
                  <span className="text-[11px] font-mono uppercase font-bold text-amber-400">
                    {selectedBadge.rarity} артефакт
                  </span>
                  <h3 className="text-xl font-extrabold text-white mt-1">
                    {selectedBadge.name}
                  </h3>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    {selectedBadge.description}
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 grid grid-cols-2 gap-2 text-xs font-mono">
                  <div>
                    <div className="text-slate-500 text-[10px] uppercase">Награда XP</div>
                    <div className="text-amber-300 font-bold text-sm mt-0.5">+{selectedBadge.xpReward} XP</div>
                  </div>
                  <div>
                    <div className="text-slate-500 text-[10px] uppercase">Кванты</div>
                    <div className="text-emerald-300 font-bold text-sm mt-0.5">+{selectedBadge.quantaReward} ◈</div>
                  </div>
                </div>

                <div className="text-xs text-slate-400 font-mono">
                  {selectedBadge.isUnlocked ? (
                    <span className="text-emerald-400 flex items-center justify-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Артефакт разблокирован в вашем профиле</span>
                    </span>
                  ) : (
                    <span>Прогресс: {selectedBadge.progressCurrent} / {selectedBadge.progressTarget}</span>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  {selectedBadge.isUnlocked && (
                    <button
                      type="button"
                      onClick={() => {
                        const socialBadge = {
                          badgeId: selectedBadge.id,
                          badgeName: selectedBadge.name,
                          badgeIcon: selectedBadge.icon,
                          badgeCategory: selectedBadge.category,
                          rarity: selectedBadge.rarity as any,
                          description: selectedBadge.description,
                          source: 'streak_tracker' as const,
                          sourceLabel: 'HemiSync Стрик-Трекер',
                          streakDays: state.currentStreakDays,
                          quantaReward: selectedBadge.quantaReward
                        };
                        window.dispatchEvent(new CustomEvent('quantum:shareBadge', { detail: { badge: socialBadge } }));
                        setSelectedBadge(null);
                        const feedEl = document.getElementById('quantumSocialFeedSection');
                        if (feedEl) {
                          feedEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-cyan-500 hover:from-amber-400 hover:to-cyan-400 text-slate-950 font-black text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-cyan-950/40"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>В Social Feed (+20 ◈)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setSelectedBadge(null)}
                    className={`py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition cursor-pointer ${
                      selectedBadge.isUnlocked ? 'px-4' : 'w-full'
                    }`}
                  >
                    Закрыть
                  </button>
                </div>
              </div>
            </div>
          )}
        </AnimatePresence>

        {/* --- CELEBRATION MODAL --- */}
        <AnimatePresence>
          {showCelebration && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
              <div className="relative w-full max-w-md p-6 rounded-3xl bg-slate-900 border border-amber-500/40 shadow-2xl text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-amber-950/80 border border-amber-500/40 flex items-center justify-center text-amber-400 mx-auto text-3xl">
                  🔥
                </div>

                <h3 className="text-xl font-black text-white">
                  {showCelebration.title}
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Ваша нейронная когерентность укрепляется с каждым днём. Квантовый множитель начисляет дополнительные награды!
                </p>

                <div className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-500/30 text-amber-300 font-mono text-sm font-bold flex items-center justify-center gap-4">
                  <span>+{showCelebration.xp} XP</span>
                  <span>•</span>
                  <span>+{showCelebration.quanta} ◈ Квантов</span>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCelebration(null)}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs transition"
                >
                  Продолжить Эволюцию
                </button>
              </div>
            </div>
          )}
        </AnimatePresence>

        {/* --- 7 / 30 / 100 DAY STREAK MILESTONE CELEBRATION MODAL --- */}
        {celebratingMilestone !== null && (
          <StreakMilestoneCelebrationModal
            milestoneDay={celebratingMilestone}
            currentStreakDays={state.currentStreakDays}
            isOpen={celebratingMilestone !== null}
            onClose={() => setCelebratingMilestone(null)}
            onClaimRewards={handleClaimMilestoneRewards}
          />
        )}

      </div>
    </section>
  );
};
