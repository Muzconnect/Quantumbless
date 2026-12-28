import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  Circle,
  Flame,
  Sparkles,
  Plus,
  Trash2,
  Trophy,
  Activity,
  Zap,
  Calendar,
  RotateCcw,
  Star,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Award,
  Clock,
  HeartHandshake,
  BarChart3,
  LineChart as LineChartIcon,
  Layers,
  Sparkle
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import { bioacousticEngine } from '../utils/quantumBioacoustics';
import { engine } from '../quantumbless';
import { QuantumLevelProgress } from './QuantumLevelProgress';
import {
  StreakMilestone,
  STREAK_MILESTONES,
  getStreakMultiplier,
  calculateRankDetails
} from '../types/quantumLevelTypes';

export type QuantumHabitCategory = 'mind' | 'energy' | 'spirit' | 'body' | 'intention';

export interface QuantumHabit {
  id: string;
  title: string;
  category: QuantumHabitCategory;
  alignmentPillar: 'gratitude' | 'affirmation' | 'breath' | 'intention' | 'deeds';
  icon: string;
  frequencyHz: number;
  quantaReward: number;
  description: string;
  history: Record<string, boolean>; // key: YYYY-MM-DD
  createdAt: string;
  targetDaysPerWeek: number;
  custom?: boolean;
}

const DEFAULT_HABITS: QuantumHabit[] = [
  {
    id: 'habit-pranayama',
    title: 'Утренняя Пранаяма 5.5s (Когерентность)',
    category: 'energy',
    alignmentPillar: 'breath',
    icon: '🫁',
    frequencyHz: 528,
    quantaReward: 15,
    description: '10 минут синхронизации сердечного ритма с частотой ДНК 528 Гц',
    history: {},
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    targetDaysPerWeek: 7
  },
  {
    id: 'habit-gratitude',
    title: 'Полив 3 Лотосов Благодарности',
    category: 'mind',
    alignmentPillar: 'gratitude',
    icon: '🪷',
    frequencyHz: 639,
    quantaReward: 12,
    description: 'Фиксация трех искренних синхроничностей и благодарений дня',
    history: {},
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    targetDaysPerWeek: 7
  },
  {
    id: 'habit-affirmation',
    title: 'Произнесение Кода Силы (Аффирмация)',
    category: 'spirit',
    alignmentPillar: 'affirmation',
    icon: '🔮',
    frequencyHz: 741,
    quantaReward: 10,
    description: 'Голосовая сонастройка с сакральным кодом Дня Манифестации',
    history: {},
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    targetDaysPerWeek: 6
  },
  {
    id: 'habit-intention-bridge',
    title: 'Квантовый Мост Намерения',
    category: 'intention',
    alignmentPillar: 'intention',
    icon: '⚡',
    frequencyHz: 852,
    quantaReward: 20,
    description: 'Фокусировка на главном квантовом скачке дня и 3 микро-действиях',
    history: {},
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    targetDaysPerWeek: 5
  },
  {
    id: 'habit-deeds',
    title: 'Бескорыстное Деяние (Дхарма)',
    category: 'body',
    alignmentPillar: 'deeds',
    icon: '🤝',
    frequencyHz: 432,
    quantaReward: 18,
    description: 'Осознанная помощь, вдохновение ближнего или вклад в Поле',
    history: {},
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    targetDaysPerWeek: 5
  },
  {
    id: 'habit-chronicle',
    title: 'Вечерняя Летопись & МАК-Озарение',
    category: 'spirit',
    alignmentPillar: 'intention',
    icon: '📜',
    frequencyHz: 963,
    quantaReward: 15,
    description: 'Запись ключевого инсайта в Квантовый Дневник Хроник',
    history: {},
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    targetDaysPerWeek: 7
  }
];

const CATEGORY_MAP: Record<QuantumHabitCategory, { label: string; color: string; bg: string; border: string }> = {
  mind: { label: 'Разум & Ментал', color: 'var(--cyan)', bg: 'rgba(92,214,232,0.12)', border: 'rgba(92,214,232,0.3)' },
  energy: { label: 'Прана & Энергия', color: '#46c39d', bg: 'rgba(70,195,157,0.12)', border: 'rgba(70,195,157,0.3)' },
  spirit: { label: 'Дух & Архетипы', color: '#b794f4', bg: 'rgba(183,148,244,0.12)', border: 'rgba(183,148,244,0.3)' },
  body: { label: 'Тело & Деяния', color: '#f6ad55', bg: 'rgba(246,173,85,0.12)', border: 'rgba(246,173,85,0.3)' },
  intention: { label: 'Воля & Мост', color: 'var(--gold)', bg: 'rgba(232,180,90,0.12)', border: 'rgba(232,180,90,0.3)' }
};

const STORAGE_KEY = 'qb_quantum_habits_v1';

export const QuantumHabits: React.FC = () => {
  const [habits, setHabits] = useState<QuantumHabit[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to load quantum habits from localStorage', e);
    }
    // Pre-populate realistic historical mock dates so streaks look alive
    const today = new Date();
    const init = DEFAULT_HABITS.map(h => {
      const history: Record<string, boolean> = {};
      for (let i = 1; i <= 21; i++) {
        const d = new Date();
        d.setDate(today.getDate() - i);
        const key = d.toISOString().slice(0, 10);
        // high probability for historical streak
        if (Math.random() > 0.25) {
          history[key] = true;
        }
      }
      return { ...h, history };
    });
    return init;
  });

  const [selectedCategory, setSelectedCategory] = useState<QuantumHabitCategory | 'all'>('all');
  const [viewMode, setViewMode] = useState<'matrix' | 'analytics' | 'both'>('both');
  const [chartMetric, setChartMetric] = useState<'coherence' | 'categories' | 'quanta'>('coherence');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<QuantumHabitCategory>('energy');
  const [newIcon, setNewIcon] = useState('✨');
  const [newQuanta, setNewQuanta] = useState(10);
  const [newDescription, setNewDescription] = useState('');
  const [weekOffset, setWeekOffset] = useState<number>(0); // 0 = current week, -1 = last week
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const MILESTONES_STORAGE_KEY = 'qb_quantum_claimed_milestones_v1';
  const [claimedMilestones, setClaimedMilestones] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(MILESTONES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Failed to load claimed milestones', e);
    }
    return [];
  });

  // Save to storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    } catch (e) {
      console.error('Failed to save habits', e);
    }
  }, [habits]);

  useEffect(() => {
    try {
      localStorage.setItem(MILESTONES_STORAGE_KEY, JSON.stringify(claimedMilestones));
    } catch (e) {
      console.error('Failed to save claimed milestones', e);
    }
  }, [claimedMilestones]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  }, []);

  // Compute 7 days for the displayed week window
  const weekDays = useMemo(() => {
    const days: { date: Date; key: string; dayName: string; dayNumber: number; isToday: boolean }[] = [];
    const today = new Date();
    const todayKey = today.toISOString().slice(0, 10);

    // Find Monday of current displayed week
    const currentMonday = new Date(today);
    const dayOfWeek = currentMonday.getDay(); // 0 is Sunday, 1 is Monday
    const diff = (dayOfWeek === 0 ? -6 : 1) - dayOfWeek + (weekOffset * 7);
    currentMonday.setDate(currentMonday.getDate() + diff);

    for (let i = 0; i < 7; i++) {
      const d = new Date(currentMonday);
      d.setDate(currentMonday.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      const dayName = d.toLocaleDateString('ru-RU', { weekday: 'short' });
      const dayNumber = d.getDate();
      days.push({
        date: d,
        key,
        dayName: dayName.toUpperCase(),
        dayNumber,
        isToday: key === todayKey
      });
    }
    return days;
  }, [weekOffset]);

  // Today key
  const todayKey = useMemo(() => new Date().toISOString().slice(0, 10), []);

  // Calculate streaks for a given habit
  const calculateStreak = useCallback((history: Record<string, boolean>) => {
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    const today = new Date();
    const todayKey = today.toISOString().slice(0, 10);
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const yesterdayKey = yesterday.toISOString().slice(0, 10);

    // Check if current streak is alive (completed today or yesterday)
    let checkDate = new Date(today);
    if (!history[todayKey]) {
      checkDate = yesterday;
    }

    if (history[checkDate.toISOString().slice(0, 10)]) {
      while (true) {
        const k = checkDate.toISOString().slice(0, 10);
        if (history[k]) {
          currentStreak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    }

    // Longest streak across 60 days
    const scanDate = new Date();
    for (let i = 0; i < 60; i++) {
      const k = scanDate.toISOString().slice(0, 10);
      if (history[k]) {
        tempStreak++;
        if (tempStreak > longestStreak) longestStreak = tempStreak;
      } else {
        tempStreak = 0;
      }
      scanDate.setDate(scanDate.getDate() - 1);
    }

    return { currentStreak, longestStreak };
  }, []);

  // Overall continuous daily practice streak across habits
  const consecutiveActiveDays = useMemo(() => {
    const today = new Date();
    const todayK = today.toISOString().slice(0, 10);
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);
    const yesterdayK = yesterday.toISOString().slice(0, 10);

    const anyToday = habits.some(h => !!h.history[todayK]);
    const anyYesterday = habits.some(h => !!h.history[yesterdayK]);

    let checkDate = new Date(today);
    if (!anyToday) {
      if (!anyYesterday) return 0;
      checkDate = yesterday;
    }

    let streak = 0;
    while (true) {
      const k = checkDate.toISOString().slice(0, 10);
      const anyDone = habits.some(h => !!h.history[k]);
      if (anyDone) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [habits]);

  // Total Quantum Experience (QXP) derived from completions, streak multipliers, and milestones
  const totalQXP = useMemo(() => {
    let xp = 0;
    habits.forEach(h => {
      const completionCount = Object.values(h.history).filter(Boolean).length;
      xp += completionCount * 25; // 25 QXP base per habit completion
    });

    // Consecutive streak bonus points
    const streakInfo = getStreakMultiplier(consecutiveActiveDays);
    const streakBonus = Math.round(consecutiveActiveDays * 20 * streakInfo.multiplier);
    xp += streakBonus;

    // Claimed milestones bonus
    claimedMilestones.forEach(mId => {
      const m = STREAK_MILESTONES.find(item => item.id === mId);
      if (m) xp += m.rewardQXP;
    });

    return xp;
  }, [habits, consecutiveActiveDays, claimedMilestones]);

  const rankDetails = useMemo(() => calculateRankDetails(totalQXP), [totalQXP]);

  // Overall statistics
  const stats = useMemo(() => {
    let totalCompletedToday = 0;
    let totalPossibleToday = habits.length;
    let maxCurrentStreak = 0;
    let totalAllTimeCompletions = 0;

    habits.forEach(h => {
      if (h.history[todayKey]) totalCompletedToday++;
      const { currentStreak } = calculateStreak(h.history);
      if (currentStreak > maxCurrentStreak) maxCurrentStreak = currentStreak;
      totalAllTimeCompletions += Object.values(h.history).filter(Boolean).length;
    });

    const completionRateToday = totalPossibleToday > 0
      ? Math.round((totalCompletedToday / totalPossibleToday) * 100)
      : 0;

    return {
      totalCompletedToday,
      totalPossibleToday,
      completionRateToday,
      maxCurrentStreak,
      totalAllTimeCompletions,
      consecutiveActiveDays,
      totalQXP,
      currentLevel: rankDetails.currentLevel,
      currentRank: rankDetails.rank
    };
  }, [habits, todayKey, calculateStreak, consecutiveActiveDays, totalQXP, rankDetails]);

  // 30 Days Growth Analytics Calculation for Recharts
  const growthAnalytics = useMemo(() => {
    const rawData: Array<{
      dateKey: string;
      dayLabel: string;
      fullDateLabel: string;
      completedCount: number;
      totalHabits: number;
      completionRate: number;
      coherenceScore: number;
      quantaEarned: number;
      mind: number;
      energy: number;
      spirit: number;
      body: number;
      intention: number;
      movingAvg: number;
      isToday: boolean;
    }> = [];

    const today = new Date();
    const totalHabitsCount = habits.length || 1;

    let totalQuanta30 = 0;
    let sumRate30 = 0;
    let bestDayObj = { date: '', rate: 0, completed: 0 };
    let first15SumRate = 0;
    let second15SumRate = 0;

    const catTotals = {
      mind: 0,
      energy: 0,
      spirit: 0,
      body: 0,
      intention: 0
    };

    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateKey = d.toISOString().slice(0, 10);
      const dayLabel = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
      const fullDateLabel = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', weekday: 'short' });

      let completedCount = 0;
      let mindCount = 0;
      let energyCount = 0;
      let spiritCount = 0;
      let bodyCount = 0;
      let intentionCount = 0;
      let quantaEarned = 0;

      habits.forEach(h => {
        if (h.history[dateKey]) {
          completedCount++;
          quantaEarned += h.quantaReward || 10;
          if (h.category === 'mind') mindCount++;
          else if (h.category === 'energy') energyCount++;
          else if (h.category === 'spirit') spiritCount++;
          else if (h.category === 'body') bodyCount++;
          else if (h.category === 'intention') intentionCount++;
        }
      });

      catTotals.mind += mindCount;
      catTotals.energy += energyCount;
      catTotals.spirit += spiritCount;
      catTotals.body += bodyCount;
      catTotals.intention += intentionCount;

      const completionRate = Math.min(100, Math.round((completedCount / totalHabitsCount) * 100));

      // Coherence calculation: completion rate + synergy bonus for touching multiple pillars
      const activePillars = [mindCount, energyCount, spiritCount, bodyCount, intentionCount].filter(c => c > 0).length;
      const synergyBonus = activePillars > 0 ? (activePillars / 5) * 20 : 0;
      const coherenceScore = Math.min(100, Math.round((completionRate * 0.8) + synergyBonus));

      totalQuanta30 += quantaEarned;
      sumRate30 += completionRate;

      if (i >= 15) {
        first15SumRate += completionRate;
      } else {
        second15SumRate += completionRate;
      }

      if (completionRate >= bestDayObj.rate) {
        bestDayObj = { date: dayLabel, rate: completionRate, completed: completedCount };
      }

      rawData.push({
        dateKey,
        dayLabel,
        fullDateLabel,
        completedCount,
        totalHabits: totalHabitsCount,
        completionRate,
        coherenceScore,
        quantaEarned,
        mind: mindCount,
        energy: energyCount,
        spirit: spiritCount,
        body: bodyCount,
        intention: intentionCount,
        movingAvg: completionRate, // will smooth below
        isToday: i === 0
      });
    }

    // Calculate 5-day moving average
    const smoothedData = rawData.map((item, idx, arr) => {
      const windowStart = Math.max(0, idx - 4);
      const windowSlice = arr.slice(windowStart, idx + 1);
      const avg = Math.round(windowSlice.reduce((acc, curr) => acc + curr.completionRate, 0) / windowSlice.length);
      return { ...item, movingAvg: avg };
    });

    const avgRate30 = Math.round(sumRate30 / 30);
    const avgFirst15 = first15SumRate / 15;
    const avgSecond15 = second15SumRate / 15;
    const momentumDelta = Math.round(avgSecond15 - avgFirst15);

    // Top active pillar
    let topCat: QuantumHabitCategory = 'energy';
    let topCount = 0;
    (Object.keys(catTotals) as QuantumHabitCategory[]).forEach(k => {
      if (catTotals[k] > topCount) {
        topCount = catTotals[k];
        topCat = k;
      }
    });

    return {
      data: smoothedData,
      avgRate30,
      totalQuanta30,
      bestDay: bestDayObj,
      momentumDelta,
      catTotals,
      topCat
    };
  }, [habits]);

  // Claim Streak Milestone
  const handleClaimMilestone = useCallback((milestone: StreakMilestone) => {
    if (claimedMilestones.includes(milestone.id)) return;
    setClaimedMilestones(prev => [...prev, milestone.id]);
    try {
      engine.addQuanta(milestone.rewardQuanta);
      window.dispatchEvent(new CustomEvent('quantum:stateChanged'));
    } catch (e) {
      console.warn('Engine add quanta error', e);
    }
    bioacousticEngine.playSingingBowl(528);
    bioacousticEngine.playInsightChime(852);
    showToast(`🎉 Награда «${milestone.title}» получена: +${milestone.rewardQXP} QXP и +${milestone.rewardQuanta} Квантов!`);
  }, [claimedMilestones, showToast]);

  // Toggle habit for a day
  const handleToggleDay = (habitId: string, dayKey: string) => {
    setHabits(prev =>
      prev.map(h => {
        if (h.id !== habitId) return h;
        const currentVal = !!h.history[dayKey];
        const nextVal = !currentVal;
        const nextHistory = { ...h.history, [dayKey]: nextVal };

        if (nextVal) {
          // Play bioacoustic chime & grant quanta
          bioacousticEngine.playInsightChime(h.frequencyHz || 528);
          try {
            engine.addQuanta(h.quantaReward || 10);
            window.dispatchEvent(new CustomEvent('quantum:stateChanged'));
          } catch (e) {
            console.warn('Engine quanta add error', e);
          }

          const streakInfo = getStreakMultiplier(consecutiveActiveDays + 1);
          const bonusXPText = streakInfo.multiplier > 1 ? ` (+${streakInfo.bonusPercent}% за стрик)` : '';

          if (dayKey === todayKey) {
            showToast(`✨ +${h.quantaReward} Q • +25 QXP${bonusXPText}! «${h.title}» зафиксирована!`);
          }
        }

        return { ...h, history: nextHistory };
      })
    );
  };

  // Add new custom habit
  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newHabit: QuantumHabit = {
      id: `custom-habit-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      alignmentPillar: newCategory === 'mind' ? 'gratitude' : newCategory === 'energy' ? 'breath' : newCategory === 'spirit' ? 'affirmation' : newCategory === 'body' ? 'deeds' : 'intention',
      icon: newIcon || '✨',
      frequencyHz: 528,
      quantaReward: Number(newQuanta) || 10,
      description: newDescription.trim() || 'Персональная квантовая микро-цель',
      history: { [todayKey]: true },
      createdAt: new Date().toISOString(),
      targetDaysPerWeek: 7,
      custom: true
    };

    setHabits(prev => [newHabit, ...prev]);
    setIsAddingNew(false);
    setNewTitle('');
    setNewDescription('');
    bioacousticEngine.playInsightChime(741);
    showToast(`🌟 Квантовая привычка «${newHabit.title}» создана и сонастроена!`);
  };

  // Delete custom habit
  const handleDeleteHabit = (id: string, title: string) => {
    if (window.confirm(`Удалить квантовую микро-цель «${title}»?`)) {
      setHabits(prev => prev.filter(h => h.id !== id));
      showToast(`Привычка «${title}» удалена из матрицы.`);
    }
  };

  // Filtered habits
  const filteredHabits = useMemo(() => {
    if (selectedCategory === 'all') return habits;
    return habits.filter(h => h.category === selectedCategory);
  }, [habits, selectedCategory]);

  return (
    <section
      id="quantumHabitsSection"
      aria-label="Quantum Habits and Micro-goals"
      style={{
        width: '100%',
        maxWidth: '1200px',
        margin: '28px auto 0 auto',
        borderRadius: '16px',
        background: 'linear-gradient(180deg, rgba(14, 25, 45, 0.95) 0%, rgba(6, 14, 26, 0.98) 100%)',
        border: '1px solid var(--line)',
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        padding: '24px',
        color: '#e2e8f0',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Background Ambient Glow */}
      <div
        style={{
          position: 'absolute',
          top: '-80px',
          right: '-80px',
          width: '260px',
          height: '260px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(232, 180, 90, 0.15) 0%, transparent 70%)',
          pointerEvents: 'none',
          filter: 'blur(30px)'
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-80px',
          left: '-80px',
          width: '260px',
          height: '260px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(92, 214, 232, 0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
          filter: 'blur(30px)'
        }}
      />

      {/* Header & Quick Intro */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px' }}>⚡</span>
            <h2
              style={{
                fontSize: '18px',
                fontWeight: 800,
                color: 'var(--gold)',
                letterSpacing: '0.04em',
                margin: 0,
                textTransform: 'uppercase'
              }}
            >
              Квантовые Привычки & Стрик-Матрица
            </h2>
            <span
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                padding: '3px 8px',
                borderRadius: '12px',
                background: 'rgba(232, 180, 90, 0.15)',
                color: 'var(--gold)',
                border: '1px solid rgba(232, 180, 90, 0.4)'
              }}
            >
              Когерентность Дня: {stats.completionRateToday}%
            </span>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--txt-dim)', margin: '4px 0 0 0', maxWidth: '650px', lineHeight: 1.5 }}>
            Интерактивный трекер квантовых микро-действий. Фиксируйте ежедневные ритуалы, формируйте синаптические стрики и получайте кванты за непрерывность поля.
          </p>
        </div>

        {/* Action Controls & View Switchers */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Mode Switchers */}
          <div
            style={{
              display: 'flex',
              gap: '4px',
              background: 'rgba(0, 0, 0, 0.45)',
              padding: '3px',
              borderRadius: '8px',
              border: '1px solid var(--line2)'
            }}
          >
            <button
              type="button"
              onClick={() => setViewMode('both')}
              style={{
                padding: '6px 10px',
                borderRadius: '6px',
                background: viewMode === 'both' ? 'linear-gradient(135deg, rgba(232, 180, 90, 0.25) 0%, rgba(92, 214, 232, 0.25) 100%)' : 'transparent',
                border: viewMode === 'both' ? '1px solid var(--gold)' : '1px solid transparent',
                color: viewMode === 'both' ? 'var(--gold)' : 'var(--txt-dim)',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                transition: 'all 0.2s ease'
              }}
            >
              <Layers size={13} />
              <span>Комбо-обзор</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('matrix')}
              style={{
                padding: '6px 10px',
                borderRadius: '6px',
                background: viewMode === 'matrix' ? 'rgba(232, 180, 90, 0.2)' : 'transparent',
                border: viewMode === 'matrix' ? '1px solid var(--gold)' : '1px solid transparent',
                color: viewMode === 'matrix' ? 'var(--gold)' : 'var(--txt-dim)',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                transition: 'all 0.2s ease'
              }}
            >
              <Calendar size={13} />
              <span>Сетка Привычек</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('analytics')}
              style={{
                padding: '6px 10px',
                borderRadius: '6px',
                background: viewMode === 'analytics' ? 'rgba(92, 214, 232, 0.2)' : 'transparent',
                border: viewMode === 'analytics' ? '1px solid var(--cyan)' : '1px solid transparent',
                color: viewMode === 'analytics' ? 'var(--cyan)' : 'var(--txt-dim)',
                fontSize: '11px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                transition: 'all 0.2s ease'
              }}
            >
              <TrendingUp size={13} />
              <span>График Роста (30д)</span>
            </button>
          </div>

          <button
            type="button"
            id="btn-add-quantum-habit"
            onClick={() => setIsAddingNew(prev => !prev)}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              background: isAddingNew ? 'rgba(232, 180, 90, 0.2)' : 'linear-gradient(135deg, rgba(232, 180, 90, 0.2) 0%, rgba(92, 214, 232, 0.2) 100%)',
              border: '1px solid var(--gold)',
              color: 'var(--gold)',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease'
            }}
          >
            <Plus size={14} />
            <span>{isAddingNew ? 'Закрыть форму' : 'Создать микро-цель'}</span>
          </button>
        </div>
      </div>

      {/* Quantum Level & Experience Progression Engine */}
      <QuantumLevelProgress
        totalQXP={totalQXP}
        consecutiveDays={consecutiveActiveDays}
        claimedMilestones={claimedMilestones}
        onClaimMilestone={handleClaimMilestone}
      />

      {/* Overall KPI Dashboard Ribbon */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '12px',
          marginBottom: '20px'
        }}
      >
        {/* Metric 1: Today Progress */}
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '10px',
            background: 'rgba(0, 0, 0, 0.4)',
            border: '1px solid var(--line2)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '8px',
              background: 'rgba(92, 214, 232, 0.15)',
              border: '1px solid var(--cyan)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--cyan)'
            }}
          >
            <Activity size={20} />
          </div>
          <div>
            <div style={{ fontSize: '10.5px', color: 'var(--txt-dim)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Выполнено Сегодня
            </div>
            <div style={{ fontSize: '17px', fontWeight: 800, color: '#fff', marginTop: '2px' }}>
              {stats.totalCompletedToday} <span style={{ fontSize: '12px', color: 'var(--txt-dim)' }}>/ {stats.totalPossibleToday}</span>
            </div>
          </div>
        </div>

        {/* Metric 2: Max Active Streak */}
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '10px',
            background: 'rgba(0, 0, 0, 0.4)',
            border: '1px solid var(--line2)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '8px',
              background: 'rgba(232, 180, 90, 0.15)',
              border: '1px solid var(--gold)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--gold)'
            }}
          >
            <Flame size={20} />
          </div>
          <div>
            <div style={{ fontSize: '10.5px', color: 'var(--txt-dim)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Лучший Текущий Стрик
            </div>
            <div style={{ fontSize: '17px', fontWeight: 800, color: 'var(--gold)', marginTop: '2px' }}>
              {stats.maxCurrentStreak} <span style={{ fontSize: '12px', color: 'var(--txt-dim)' }}>дней подряд</span>
            </div>
          </div>
        </div>

        {/* Metric 3: Total Completions */}
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '10px',
            background: 'rgba(0, 0, 0, 0.4)',
            border: '1px solid var(--line2)',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '8px',
              background: 'rgba(70, 195, 157, 0.15)',
              border: '1px solid #46c39d',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#46c39d'
            }}
          >
            <Trophy size={20} />
          </div>
          <div>
            <div style={{ fontSize: '10.5px', color: 'var(--txt-dim)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Всего Квантовых Скачков
            </div>
            <div style={{ fontSize: '17px', fontWeight: 800, color: '#46c39d', marginTop: '2px' }}>
              {stats.totalAllTimeCompletions} <span style={{ fontSize: '12px', color: 'var(--txt-dim)' }}>фиксаций</span>
            </div>
          </div>
        </div>
      </div>

      {/* Add New Habit Form Dropdown */}
      <AnimatePresence>
        {isAddingNew && (
          <motion.form
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleCreateHabit}
            style={{
              padding: '16px',
              borderRadius: '10px',
              background: 'rgba(0, 0, 0, 0.65)',
              border: '1px solid var(--gold)',
              marginBottom: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              overflow: 'hidden'
            }}
          >
            <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--gold)' }}>
              ✨ СОЗДАНИЕ КВАНТОВОЙ МИКРО-ЦЕЛИ
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
              <div>
                <label style={{ fontSize: '11px', color: 'var(--txt-dim)', display: 'block', marginBottom: '4px' }}>
                  Название привычки / ритуала *
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  placeholder="Например: 15 минут чтения священных текстов..."
                  required
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--line2)',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '11px', color: 'var(--txt-dim)', display: 'block', marginBottom: '4px' }}>
                  Категория & Сфера
                </label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value as any)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    background: '#0d1527',
                    border: '1px solid var(--line2)',
                    color: '#fff',
                    fontSize: '12px'
                  }}
                >
                  <option value="energy">🫁 Прана & Энергия (Дыхание)</option>
                  <option value="mind">🪷 Разум & Ментал (Благодарность)</option>
                  <option value="spirit">🔮 Дух & Архетипы (Аффирмации)</option>
                  <option value="body">🤝 Тело & Деяния (Дхарма)</option>
                  <option value="intention">⚡ Воля & Мост (Намерение)</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '11px', color: 'var(--txt-dim)', display: 'block', marginBottom: '4px' }}>
                  Эмодзи-Символ & Награда (Кванты)
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={newIcon}
                    onChange={e => setNewIcon(e.target.value)}
                    style={{
                      width: '60px',
                      textAlign: 'center',
                      padding: '8px',
                      borderRadius: '6px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid var(--line2)',
                      color: '#fff',
                      fontSize: '14px'
                    }}
                  />
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={newQuanta}
                    onChange={e => setNewQuanta(Number(e.target.value))}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: '6px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid var(--line2)',
                      color: 'var(--gold)',
                      fontWeight: 700,
                      fontSize: '12px'
                    }}
                  />
                </div>
              </div>
            </div>

            <div>
              <label style={{ fontSize: '11px', color: 'var(--txt-dim)', display: 'block', marginBottom: '4px' }}>
                Описание и сакральный смысл микро-действия
              </label>
              <input
                type="text"
                value={newDescription}
                onChange={e => setNewDescription(e.target.value)}
                placeholder="Зачем вы практикуете это действие и как оно питает ваше поле..."
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--line2)',
                  color: '#cbd5e0',
                  fontSize: '12px'
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '6px',
                  background: 'transparent',
                  border: '1px solid var(--line2)',
                  color: 'var(--txt-dim)',
                  fontSize: '11.5px',
                  cursor: 'pointer'
                }}
              >
                Отмена
              </button>
              <button
                type="submit"
                style={{
                  padding: '6px 16px',
                  borderRadius: '6px',
                  background: 'linear-gradient(135deg, #ffd700 0%, #e8b45a 100%)',
                  color: '#0b111e',
                  border: 'none',
                  fontWeight: 800,
                  fontSize: '11.5px',
                  cursor: 'pointer'
                }}
              >
                Активировать Привычку
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Growth Analytics Section (30 Days) */}
      {(viewMode === 'analytics' || viewMode === 'both') && (
        <div
          id="quantumGrowthAnalytics"
          style={{
            marginBottom: '20px',
            padding: '18px 20px',
            borderRadius: '12px',
            background: 'rgba(0, 0, 0, 0.45)',
            border: '1px solid var(--line2)',
            position: 'relative',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)'
          }}
        >
          {/* Analytics Header & Metric Switcher */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '16px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: 'rgba(92, 214, 232, 0.15)',
                  border: '1px solid rgba(92, 214, 232, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--cyan)'
                }}
              >
                <TrendingUp size={16} />
              </div>
              <div>
                <h3
                  style={{
                    fontSize: '14px',
                    fontWeight: 800,
                    color: '#fff',
                    margin: 0,
                    letterSpacing: '0.02em',
                    textTransform: 'uppercase'
                  }}
                >
                  График Роста & Аналитика (30 Дней)
                </h3>
                <p style={{ fontSize: '11px', color: 'var(--txt-dim)', margin: '2px 0 0 0' }}>
                  Динамика непрерывности поля, синаптические стрики и энергетический поток квантов
                </p>
              </div>
            </div>

            {/* Metric Mode Tabs */}
            <div
              style={{
                display: 'flex',
                gap: '4px',
                background: 'rgba(255, 255, 255, 0.03)',
                padding: '3px',
                borderRadius: '8px',
                border: '1px solid var(--line2)'
              }}
            >
              <button
                type="button"
                onClick={() => setChartMetric('coherence')}
                style={{
                  padding: '5px 10px',
                  borderRadius: '6px',
                  background: chartMetric === 'coherence' ? 'rgba(92, 214, 232, 0.2)' : 'transparent',
                  border: chartMetric === 'coherence' ? '1px solid var(--cyan)' : '1px solid transparent',
                  color: chartMetric === 'coherence' ? 'var(--cyan)' : 'var(--txt-dim)',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  transition: 'all 0.15s ease'
                }}
              >
                <Activity size={13} />
                <span>Когерентность & %</span>
              </button>

              <button
                type="button"
                onClick={() => setChartMetric('categories')}
                style={{
                  padding: '5px 10px',
                  borderRadius: '6px',
                  background: chartMetric === 'categories' ? 'rgba(183, 148, 244, 0.2)' : 'transparent',
                  border: chartMetric === 'categories' ? '1px solid #b794f4' : '1px solid transparent',
                  color: chartMetric === 'categories' ? '#b794f4' : 'var(--txt-dim)',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  transition: 'all 0.15s ease'
                }}
              >
                <BarChart3 size={13} />
                <span>5 Сфер Поля</span>
              </button>

              <button
                type="button"
                onClick={() => setChartMetric('quanta')}
                style={{
                  padding: '5px 10px',
                  borderRadius: '6px',
                  background: chartMetric === 'quanta' ? 'rgba(232, 180, 90, 0.2)' : 'transparent',
                  border: chartMetric === 'quanta' ? '1px solid var(--gold)' : '1px solid transparent',
                  color: chartMetric === 'quanta' ? 'var(--gold)' : 'var(--txt-dim)',
                  fontSize: '11px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  transition: 'all 0.15s ease'
                }}
              >
                <Zap size={13} />
                <span>Поток Квантов (Q)</span>
              </button>
            </div>
          </div>

          {/* 30-Day Growth Metric Highlights */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: '10px',
              marginBottom: '16px'
            }}
          >
            {/* KPI 1: 30-day Average */}
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--line2)'
              }}
            >
              <div style={{ fontSize: '10px', color: 'var(--txt-dim)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Средняя Когерентность 30д
              </div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--cyan)', marginTop: '2px' }}>
                {growthAnalytics.avgRate30}%
              </div>
              <div style={{ fontSize: '9.5px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                по всем микро-целям
              </div>
            </div>

            {/* KPI 2: Momentum */}
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--line2)'
              }}
            >
              <div style={{ fontSize: '10px', color: 'var(--txt-dim)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Импульс Роста (15д vs 15д)
              </div>
              <div
                style={{
                  fontSize: '18px',
                  fontWeight: 800,
                  color: growthAnalytics.momentumDelta >= 0 ? '#46c39d' : '#f56565',
                  marginTop: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <span>{growthAnalytics.momentumDelta > 0 ? `+${growthAnalytics.momentumDelta}%` : `${growthAnalytics.momentumDelta}%`}</span>
                <span style={{ fontSize: '11px' }}>{growthAnalytics.momentumDelta >= 0 ? '↗' : '↘'}</span>
              </div>
              <div style={{ fontSize: '9.5px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                {growthAnalytics.momentumDelta >= 0 ? 'положительный тренд' : 'требуется фокус'}
              </div>
            </div>

            {/* KPI 3: Total Quanta 30d */}
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--line2)'
              }}
            >
              <div style={{ fontSize: '10px', color: 'var(--txt-dim)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Квантовый Поток 30д
              </div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--gold)', marginTop: '2px' }}>
                +{growthAnalytics.totalQuanta30} Q
              </div>
              <div style={{ fontSize: '9.5px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                получено за привычки
              </div>
            </div>

            {/* KPI 4: Best Day */}
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--line2)'
              }}
            >
              <div style={{ fontSize: '10px', color: 'var(--txt-dim)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Пиковый День Цикла
              </div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#fff', marginTop: '2px' }}>
                {growthAnalytics.bestDay.date || '—'}
              </div>
              <div style={{ fontSize: '9.5px', color: 'var(--gold)', marginTop: '2px' }}>
                {growthAnalytics.bestDay.rate}% выполнения
              </div>
            </div>

            {/* KPI 5: Leading Pillar */}
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--line2)'
              }}
            >
              <div style={{ fontSize: '10px', color: 'var(--txt-dim)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Ведущая Сфера
              </div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: CATEGORY_MAP[growthAnalytics.topCat]?.color || '#fff', marginTop: '2px' }}>
                {CATEGORY_MAP[growthAnalytics.topCat]?.icon} {CATEGORY_MAP[growthAnalytics.topCat]?.label}
              </div>
              <div style={{ fontSize: '9.5px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                {growthAnalytics.catTotals[growthAnalytics.topCat]} фиксаций
              </div>
            </div>
          </div>

          {/* Recharts Canvas */}
          <div style={{ width: '100%', height: 260, position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              {chartMetric === 'coherence' ? (
                <AreaChart
                  data={growthAnalytics.data}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--gold)" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="var(--gold)" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="cyanGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--cyan)" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="var(--cyan)" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.06)" />
                  <XAxis
                    dataKey="dayLabel"
                    stroke="rgba(255, 255, 255, 0.35)"
                    fontSize={10.5}
                    tickLine={false}
                    interval={2}
                  />
                  <YAxis
                    stroke="rgba(255, 255, 255, 0.35)"
                    fontSize={10.5}
                    tickLine={false}
                    domain={[0, 100]}
                    unit="%"
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div
                            style={{
                              background: 'rgba(10, 20, 38, 0.96)',
                              border: '1px solid var(--gold)',
                              boxShadow: '0 8px 30px rgba(0,0,0,0.8), 0 0 15px rgba(232,180,90,0.25)',
                              borderRadius: '10px',
                              padding: '10px 14px',
                              color: '#e2e8f0',
                              fontSize: '11.5px',
                              backdropFilter: 'blur(10px)',
                              minWidth: '200px'
                            }}
                          >
                            <div style={{ color: 'var(--gold)', fontWeight: 800, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '4px', marginBottom: '6px', display: 'flex', justifyContent: 'space-between' }}>
                              <span>📅 {data.fullDateLabel}</span>
                              {data.isToday && <span style={{ color: 'var(--cyan)', fontSize: '9px' }}>СЕГОДНЯ</span>}
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', margin: '3px 0' }}>
                              <span style={{ color: 'var(--txt-dim)' }}>Выполнено:</span>
                              <strong style={{ color: '#fff' }}>{data.completedCount} из {data.totalHabits} ({data.completionRate}%)</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', margin: '3px 0' }}>
                              <span style={{ color: 'var(--cyan)' }}>Когерентность:</span>
                              <strong style={{ color: 'var(--cyan)' }}>{data.coherenceScore}%</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', margin: '3px 0' }}>
                              <span style={{ color: '#b794f4' }}>Скользящее (5д):</span>
                              <strong style={{ color: '#b794f4' }}>{data.movingAvg}%</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', margin: '3px 0' }}>
                              <span style={{ color: 'var(--gold)' }}>Энергия:</span>
                              <strong style={{ color: 'var(--gold)' }}>+{data.quantaEarned} Q</strong>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="coherenceScore"
                    name="Когерентность Поля (%)"
                    stroke="var(--cyan)"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#cyanGradient)"
                  />
                  <Area
                    type="monotone"
                    dataKey="completionRate"
                    name="Выполнение Привычек (%)"
                    stroke="var(--gold)"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#goldGradient)"
                  />
                  <Line
                    type="monotone"
                    dataKey="movingAvg"
                    name="Скользящий Тренд (5д)"
                    stroke="#b794f4"
                    strokeWidth={1.8}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </AreaChart>
              ) : chartMetric === 'categories' ? (
                <BarChart
                  data={growthAnalytics.data}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.06)" />
                  <XAxis
                    dataKey="dayLabel"
                    stroke="rgba(255, 255, 255, 0.35)"
                    fontSize={10.5}
                    tickLine={false}
                    interval={2}
                  />
                  <YAxis
                    stroke="rgba(255, 255, 255, 0.35)"
                    fontSize={10.5}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div
                            style={{
                              background: 'rgba(10, 20, 38, 0.96)',
                              border: '1px solid #b794f4',
                              boxShadow: '0 8px 30px rgba(0,0,0,0.8)',
                              borderRadius: '10px',
                              padding: '10px 14px',
                              color: '#e2e8f0',
                              fontSize: '11.5px',
                              backdropFilter: 'blur(10px)',
                              minWidth: '190px'
                            }}
                          >
                            <div style={{ color: '#b794f4', fontWeight: 800, borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '4px', marginBottom: '6px' }}>
                              📅 {data.fullDateLabel}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '3px', fontSize: '11px' }}>
                              <span style={{ color: '#46c39d' }}>🫁 Энергия (Прана): {data.energy}</span>
                              <span style={{ color: 'var(--cyan)' }}>🪷 Разум (Благодарность): {data.mind}</span>
                              <span style={{ color: '#b794f4' }}>🔮 Дух (Аффирмации): {data.spirit}</span>
                              <span style={{ color: '#f6ad55' }}>🤝 Тело (Действия): {data.body}</span>
                              <span style={{ color: 'var(--gold)' }}>⚡ Воля (Намерения): {data.intention}</span>
                            </div>
                            <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontWeight: 700 }}>
                              Всего: {data.completedCount} ритуалов
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="energy" name="Энергия" stackId="a" fill="#46c39d" />
                  <Bar dataKey="mind" name="Разум" stackId="a" fill="var(--cyan)" />
                  <Bar dataKey="spirit" name="Дух" stackId="a" fill="#b794f4" />
                  <Bar dataKey="body" name="Тело" stackId="a" fill="#f6ad55" />
                  <Bar dataKey="intention" name="Намерение" stackId="a" fill="var(--gold)" />
                </BarChart>
              ) : (
                <BarChart
                  data={growthAnalytics.data}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="quantaBarFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--gold)" stopOpacity={0.9} />
                      <stop offset="100%" stopColor="rgba(232, 180, 90, 0.2)" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.06)" />
                  <XAxis
                    dataKey="dayLabel"
                    stroke="rgba(255, 255, 255, 0.35)"
                    fontSize={10.5}
                    tickLine={false}
                    interval={2}
                  />
                  <YAxis
                    stroke="rgba(255, 255, 255, 0.35)"
                    fontSize={10.5}
                    tickLine={false}
                    unit=" Q"
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div
                            style={{
                              background: 'rgba(10, 20, 38, 0.96)',
                              border: '1px solid var(--gold)',
                              boxShadow: '0 8px 30px rgba(0,0,0,0.8)',
                              borderRadius: '10px',
                              padding: '10px 14px',
                              color: '#e2e8f0',
                              fontSize: '11.5px',
                              backdropFilter: 'blur(10px)'
                            }}
                          >
                            <div style={{ color: 'var(--gold)', fontWeight: 800, marginBottom: '4px' }}>
                              📅 {data.fullDateLabel}
                            </div>
                            <div style={{ color: '#fff', fontSize: '13px', fontWeight: 700 }}>
                              ⚡ +{data.quantaEarned} Квантов энергии
                            </div>
                            <div style={{ color: 'var(--txt-dim)', fontSize: '11px', marginTop: '2px' }}>
                              За {data.completedCount} выполненных микро-целей
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="quantaEarned" name="Кванты энергии (Q)" fill="url(#quantaBarFill)" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Chart Sub-legend indicator */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '16px',
              marginTop: '10px',
              fontSize: '11px',
              color: 'var(--txt-dim)'
            }}
          >
            {chartMetric === 'coherence' ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--gold)' }} />
                  <span style={{ color: '#fff' }}>Выполнение привычек (%)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--cyan)' }} />
                  <span style={{ color: '#fff' }}>Когерентность поля (%)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ width: '12px', height: '2px', background: '#b794f4', display: 'inline-block' }} />
                  <span style={{ color: '#b794f4' }}>Скользящее среднее (5д)</span>
                </div>
              </>
            ) : chartMetric === 'categories' ? (
              <>
                <span style={{ color: '#46c39d' }}>● Прана (Энергия)</span>
                <span style={{ color: 'var(--cyan)' }}>● Разум (Мысли)</span>
                <span style={{ color: '#b794f4' }}>● Дух (Аффирмации)</span>
                <span style={{ color: '#f6ad55' }}>● Тело (Действия)</span>
                <span style={{ color: 'var(--gold)' }}>● Воля (Намерения)</span>
              </>
            ) : (
              <span style={{ color: 'var(--gold)' }}>⚡ Суммарная генерация квантовой энергии по дням</span>
            )}
          </div>
        </div>
      )}

      {/* Habit Matrix Controls & Table */}
      {(viewMode === 'matrix' || viewMode === 'both') && (
        <>
          {/* Category Tabs and Week Navigator */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '16px',
              paddingBottom: '12px',
              borderBottom: '1px solid var(--line2)'
            }}
          >
            {/* Category Filters */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                style={{
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  fontWeight: selectedCategory === 'all' ? 700 : 500,
                  background: selectedCategory === 'all' ? 'rgba(232, 180, 90, 0.2)' : 'rgba(255,255,255,0.03)',
                  border: selectedCategory === 'all' ? '1px solid var(--gold)' : '1px solid var(--line2)',
                  color: selectedCategory === 'all' ? 'var(--gold)' : 'var(--txt-dim)',
                  cursor: 'pointer'
                }}
              >
                Все сферы ({habits.length})
              </button>
              {(Object.keys(CATEGORY_MAP) as QuantumHabitCategory[]).map(catKey => {
                const cfg = CATEGORY_MAP[catKey];
                const isSelected = selectedCategory === catKey;
                const count = habits.filter(h => h.category === catKey).length;
                return (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => setSelectedCategory(catKey)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      fontWeight: isSelected ? 700 : 500,
                      background: isSelected ? cfg.bg : 'rgba(255,255,255,0.03)',
                      border: isSelected ? `1px solid ${cfg.color}` : '1px solid var(--line2)',
                      color: isSelected ? cfg.color : 'var(--txt-dim)',
                      cursor: 'pointer'
                    }}
                  >
                    {cfg.label} ({count})
                  </button>
                );
              })}
            </div>

            {/* Week Navigator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                type="button"
                onClick={() => setWeekOffset(prev => prev - 1)}
                style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid var(--line2)',
                  color: 'var(--txt-dim)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
                title="Предыдущая неделя"
              >
                <ChevronLeft size={14} />
              </button>

              <span style={{ fontSize: '11.5px', color: '#cbd5e0', fontWeight: 600 }}>
                {weekOffset === 0 ? 'Текущая неделя' : weekOffset === -1 ? 'Прошлая неделя' : `${Math.abs(weekOffset)} нед. назад`}
              </span>

              {weekOffset !== 0 && (
                <button
                  type="button"
                  onClick={() => setWeekOffset(0)}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '4px',
                    background: 'rgba(92, 214, 232, 0.15)',
                    border: '1px solid var(--cyan)',
                    color: 'var(--cyan)',
                    fontSize: '10.5px',
                    cursor: 'pointer'
                  }}
                >
                  К текущей
                </button>
              )}

              <button
                type="button"
                disabled={weekOffset >= 0}
                onClick={() => setWeekOffset(prev => Math.min(0, prev + 1))}
                style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid var(--line2)',
                  color: weekOffset >= 0 ? 'rgba(255,255,255,0.15)' : 'var(--txt-dim)',
                  cursor: weekOffset >= 0 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center'
                }}
                title="Следующая неделя"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {/* Checkbox Grid Matrix Table */}
          <div
            style={{
              overflowX: 'auto',
              borderRadius: '10px',
              background: 'rgba(0, 0, 0, 0.35)',
              border: '1px solid var(--line2)'
            }}
          >
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--line2)' }}>
                  <th style={{ padding: '12px 14px', textAlign: 'left', fontSize: '11px', color: 'var(--txt-dim)', fontWeight: 700, width: '38%' }}>
                    КВАНТОВЫЙ РИТУАЛ
                  </th>
                  {weekDays.map(d => (
                    <th
                      key={d.key}
                      style={{
                        padding: '8px 4px',
                        textAlign: 'center',
                        fontSize: '10.5px',
                        color: d.isToday ? 'var(--gold)' : 'var(--txt-dim)',
                        fontWeight: d.isToday ? 800 : 600,
                        width: '6.5%',
                        background: d.isToday ? 'rgba(232, 180, 90, 0.08)' : 'transparent'
                      }}
                    >
                      <div>{d.dayName}</div>
                      <div style={{ fontSize: '12px', color: d.isToday ? '#fff' : 'inherit', marginTop: '2px' }}>
                        {d.dayNumber}
                      </div>
                    </th>
                  ))}
                  <th style={{ padding: '12px 14px', textAlign: 'center', fontSize: '11px', color: 'var(--txt-dim)', fontWeight: 700, width: '16%' }}>
                    СТРИК & КВАНТЫ
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredHabits.length === 0 ? (
                  <tr>
                    <td colSpan={9} style={{ padding: '24px', textAlign: 'center', color: 'var(--txt-dim)', fontSize: '12px' }}>
                      В данной сфере пока нет квантовых привычек. Нажмите «Создать микро-цель», чтобы начать!
                    </td>
                  </tr>
                ) : (
                  filteredHabits.map((habit, idx) => {
                    const catCfg = CATEGORY_MAP[habit.category] || CATEGORY_MAP.mind;
                    const { currentStreak, longestStreak } = calculateStreak(habit.history);
                    const isCompletedToday = !!habit.history[todayKey];

                    return (
                      <tr
                        key={habit.id}
                        style={{
                          borderBottom: idx < filteredHabits.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                          transition: 'background 0.15s ease'
                        }}
                      >
                        {/* Habit Info Column */}
                        <td style={{ padding: '12px 14px', verticalAlign: 'middle' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span style={{ fontSize: '20px', lineHeight: 1 }}>{habit.icon}</span>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <strong style={{ fontSize: '12.5px', color: '#fff', fontWeight: 700 }}>
                                  {habit.title}
                                </strong>
                                <span
                                  style={{
                                    fontSize: '9px',
                                    padding: '1px 6px',
                                    borderRadius: '4px',
                                    background: catCfg.bg,
                                    color: catCfg.color,
                                    border: `1px solid ${catCfg.border}`,
                                    whiteSpace: 'nowrap'
                                  }}
                                >
                                  {catCfg.label}
                                </span>
                                {habit.custom && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteHabit(habit.id, habit.title)}
                                    style={{
                                      background: 'transparent',
                                      border: 'none',
                                      color: 'rgba(255,100,100,0.6)',
                                      cursor: 'pointer',
                                      padding: 0,
                                      display: 'flex',
                                      alignItems: 'center'
                                    }}
                                    title="Удалить привычку"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                )}
                              </div>
                              <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px', lineHeight: 1.3 }}>
                                {habit.description}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* 7 Days Visual Checkbox Cells */}
                        {weekDays.map(d => {
                          const isChecked = !!habit.history[d.key];
                          return (
                            <td
                              key={d.key}
                              style={{
                                padding: '6px 2px',
                                textAlign: 'center',
                                verticalAlign: 'middle',
                                background: d.isToday ? 'rgba(232, 180, 90, 0.04)' : 'transparent'
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => handleToggleDay(habit.id, d.key)}
                                style={{
                                  width: '28px',
                                  height: '28px',
                                  borderRadius: '6px',
                                  background: isChecked ? 'rgba(232, 180, 90, 0.2)' : 'rgba(255,255,255,0.03)',
                                  border: isChecked ? '1.5px solid var(--gold)' : '1px solid var(--line2)',
                                  color: isChecked ? 'var(--gold)' : 'rgba(255,255,255,0.15)',
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
                                  boxShadow: isChecked ? '0 0 10px rgba(232,180,90,0.35)' : 'none'
                                }}
                                title={`${habit.title} — ${d.key}: ${isChecked ? 'Выполнено' : 'Нажмите, чтобы отметить'}`}
                              >
                                {isChecked ? (
                                  <CheckCircle2 size={16} />
                                ) : (
                                  <Circle size={14} />
                                )}
                              </button>
                            </td>
                          );
                        })}

                        {/* Streak & Quanta Reward Badge Column */}
                        <td style={{ padding: '12px 14px', textAlign: 'center', verticalAlign: 'middle' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                            {/* Streak Pill */}
                            <div
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '3px 8px',
                                borderRadius: '12px',
                                background: currentStreak > 0 ? 'rgba(232, 180, 90, 0.15)' : 'rgba(255,255,255,0.04)',
                                border: currentStreak > 0 ? '1px solid rgba(232, 180, 90, 0.5)' : '1px solid var(--line2)',
                                color: currentStreak > 0 ? 'var(--gold)' : 'var(--txt-dim)',
                                fontSize: '11px',
                                fontWeight: 700
                              }}
                            >
                              <Flame size={12} color={currentStreak > 0 ? 'var(--gold)' : 'gray'} />
                              <span>{currentStreak} дн.</span>
                              {currentStreak >= 2 && (
                                <span style={{ fontSize: '9px', color: '#5cd6e8', fontWeight: 800 }}>
                                  x{getStreakMultiplier(currentStreak).multiplier}
                                </span>
                              )}
                            </div>

                            <div style={{ fontSize: '9.5px', color: 'var(--txt-dim)', display: 'flex', gap: '4px', alignItems: 'center' }}>
                              <span style={{ color: 'var(--gold)', fontWeight: 600 }}>+{habit.quantaReward} Q</span>
                              <span>•</span>
                              <span style={{ color: '#5cd6e8' }}>+25 QXP</span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Footer Motivation Banner */}
      <div
        style={{
          marginTop: '16px',
          padding: '12px 16px',
          borderRadius: '10px',
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid var(--line2)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11.5px', color: '#cbd5e0' }}>
          <Sparkles size={14} color="var(--gold)" />
          <span>
            <strong>Закон Накопительного Эффекта:</strong> 21 день регулярной фиксации микро-цели перестраивает нейронный контур и стабилизирует вектор когерентности.
          </span>
        </div>

        <div style={{ fontSize: '11px', color: 'var(--cyan)' }}>
          🔄 Все фиксации мгновенно сонастраиваются с локальным энерго-полем
        </div>
      </div>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 15, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            style={{
              position: 'absolute',
              bottom: '16px',
              right: '16px',
              padding: '10px 16px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, rgba(14, 25, 45, 0.98) 0%, rgba(6, 14, 26, 0.98) 100%)',
              border: '1px solid var(--gold)',
              boxShadow: '0 8px 30px rgba(0,0,0,0.8), 0 0 15px rgba(232,180,90,0.3)',
              color: '#fff',
              fontSize: '12px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              zIndex: 100
            }}
          >
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
