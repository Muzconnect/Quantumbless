import { 
  QuantumCoherenceBadge, 
  UserBadgeProgress, 
  CoherenceSessionStreakState, 
  QuantumCoherenceBadgesSummary 
} from '../types/quantumCoherenceBadges';
import { engine } from '../quantumbless';

const STORAGE_KEY = 'quantumbless_coherence_badges_v1';
const LONGEST_STREAK_KEY = 'quantumbless_longest_streak_sec_v1';
const TOTAL_COHERENCE_SEC_KEY = 'quantumbless_total_coherence_sec_v1';

export const QUANTUM_COHERENCE_BADGES: QuantumCoherenceBadge[] = [
  {
    id: 'qcb_serenity_30s',
    title: 'Капля Спокойствия',
    subtitle: 'Первый фазовый порог',
    description: 'Удерживайте когерентность поля ≥ 85% непрерывно не менее 30 секунд.',
    neuroAcousticBenefit: 'Начало синхронизации таламокортикального цикла и снижение бета-шума.',
    tier: 'bronze',
    category: 'streak_hold',
    thresholdScore: 85,
    requiredDurationSeconds: 30,
    quantaReward: 35,
    solfeggioHz: 396,
    colorHex: '#38bdf8', // Cyan
    glowRgba: 'rgba(56, 189, 248, 0.45)',
    iconName: 'Droplet',
    criteriaDescription: '30 сек при Coherence ≥ 85%'
  },
  {
    id: 'qcb_phaselock_60s',
    title: 'Фазовый Замок',
    subtitle: 'Квантовая синхронизация',
    description: 'Удерживайте когерентность поля ≥ 90% непрерывно в течение 60 секунд (1 минута).',
    neuroAcousticBenefit: 'Стабилизация альфа-тета веретен, глубокое расслабление симпатической нервной системы.',
    tier: 'silver',
    category: 'streak_hold',
    thresholdScore: 90,
    requiredDurationSeconds: 60,
    quantaReward: 75,
    solfeggioHz: 432,
    colorHex: '#10b981', // Emerald
    glowRgba: 'rgba(16, 185, 129, 0.5)',
    iconName: 'Lock',
    criteriaDescription: '60 сек при Coherence ≥ 90%'
  },
  {
    id: 'qcb_flow_3m',
    title: 'Сверхпроводящий Поток',
    subtitle: 'Устойчивое состояние потока',
    description: 'Удерживайте когерентность поля ≥ 90% непрерывно в течение 3 минут (180 сек).',
    neuroAcousticBenefit: 'Устойчивое межполушарное фазовое сцепление (Hemi-Sync) и кардиореспираторный оптимум.',
    tier: 'gold',
    category: 'endurance',
    thresholdScore: 90,
    requiredDurationSeconds: 180,
    quantaReward: 150,
    solfeggioHz: 528,
    colorHex: '#f59e0b', // Amber/Gold
    glowRgba: 'rgba(245, 158, 11, 0.55)',
    iconName: 'Zap',
    criteriaDescription: '3 мин при Coherence ≥ 90%'
  },
  {
    id: 'qcb_crystal_2m',
    title: 'Хрустальная Сингулярность',
    subtitle: 'Сверхчистый резонанс',
    description: 'Удерживайте высочайшую когерентность ≥ 95% непрерывно в течение 2 минут (120 сек).',
    neuroAcousticBenefit: 'Квантовая энтропия мозга снижается до минимума; доступ к глубоким интуитивным прозрениям.',
    tier: 'platinum',
    category: 'mastery_peak',
    thresholdScore: 95,
    requiredDurationSeconds: 120,
    quantaReward: 250,
    solfeggioHz: 639,
    colorHex: '#a855f7', // Violet
    glowRgba: 'rgba(168, 85, 247, 0.6)',
    iconName: 'Sparkles',
    criteriaDescription: '2 мин при Coherence ≥ 95%'
  },
  {
    id: 'qcb_zen_5m',
    title: 'Абсолютный Дзен Поля',
    subtitle: 'Мастер квантового покоя',
    description: 'Удерживайте высочайшую когерентность ≥ 95% непрерывно в течение 5 минут (300 сек).',
    neuroAcousticBenefit: 'Глубокий самадхи-эффект; амплитуда дельта-тета осцилляций доминирует над сенсорным шумом.',
    tier: 'diamond',
    category: 'endurance',
    thresholdScore: 95,
    requiredDurationSeconds: 300,
    quantaReward: 500,
    solfeggioHz: 741,
    colorHex: '#ec4899', // Rose/Pink
    glowRgba: 'rgba(236, 72, 153, 0.65)',
    iconName: 'Crown',
    criteriaDescription: '5 мин при Coherence ≥ 95%'
  },
  {
    id: 'qcb_singularity_60s',
    title: 'Квантовый Олимп',
    subtitle: 'Пик сингулярности',
    description: 'Достигните и удержите абсолютный пик когерентности ≥ 98% в течение 60 секунд.',
    neuroAcousticBenefit: 'Полное фазовое слияние наблюдателя и звукового генератора; состояние нуль-вектора.',
    tier: 'diamond',
    category: 'mastery_peak',
    thresholdScore: 98,
    requiredDurationSeconds: 60,
    quantaReward: 600,
    solfeggioHz: 852,
    colorHex: '#e0e7ff', // Radiant Diamond
    glowRgba: 'rgba(224, 231, 255, 0.75)',
    iconName: 'Flame',
    criteriaDescription: '60 сек при Coherence ≥ 98%'
  },
  {
    id: 'qcb_zero_jitter_45s',
    title: 'Монолит Неподвижности',
    subtitle: 'Нулевой джиттер сенсоров',
    description: 'Удерживайте 100% соматическую неподвижность при когерентности ≥ 90% не менее 45 секунд.',
    neuroAcousticBenefit: 'Деактивация мышечного микротонуса шеи и вестибулярного лабиринта, стимуляция блуждающего нерва.',
    tier: 'silver',
    category: 'stability',
    thresholdScore: 90,
    requiredDurationSeconds: 45,
    quantaReward: 100,
    solfeggioHz: 528,
    colorHex: '#06b6d4', // Cyan
    glowRgba: 'rgba(6, 182, 212, 0.5)',
    iconName: 'Shield',
    criteriaDescription: '45 сек: Неподвижность 100% & Coherence ≥ 90%'
  },
  {
    id: 'qcb_deep_marathon_10m',
    title: 'Марафон Погружения',
    subtitle: 'Хранитель времени',
    description: 'Проведите в резонансном поле более 10 минут непрерывно (600 сек) с когерентностью выше 80%.',
    neuroAcousticBenefit: 'Глубокая нейропластическая консолидация и восстановление энергопотенциала клеток.',
    tier: 'gold',
    category: 'endurance',
    thresholdScore: 80,
    requiredDurationSeconds: 600,
    quantaReward: 300,
    solfeggioHz: 963,
    colorHex: '#fbbf24', // Sun Amber
    glowRgba: 'rgba(251, 191, 36, 0.6)',
    iconName: 'Hourglass',
    criteriaDescription: '10 мин непрерывно при Coherence ≥ 80%'
  },
  {
    id: 'qcb_torus_harmony_90s',
    title: 'Тороидальная Гармония',
    subtitle: 'Вихревой резонанс',
    description: 'Активируйте топологию «Тор» и удерживайте когерентность ≥ 92% в течение 90 секунд.',
    neuroAcousticBenefit: 'Гармонизация биоэлектромагнитного поля сердца и тороидальной ауры.',
    tier: 'silver',
    category: 'streak_hold',
    thresholdScore: 92,
    requiredDurationSeconds: 90,
    quantaReward: 120,
    solfeggioHz: 639,
    colorHex: '#3b82f6', // Blue
    glowRgba: 'rgba(59, 130, 246, 0.5)',
    iconName: 'Orbit',
    criteriaDescription: '90 сек при Тор & Coherence ≥ 92%',
    requiredTopology: 'torus'
  },
  {
    id: 'qcb_schumann_anchor_2m',
    title: 'Якорь Шумана',
    subtitle: 'Заземление биополя',
    description: 'Практикуйте на частоте Шумана 7.83 Гц с когерентностью ≥ 90% не менее 2 минут (120 сек).',
    neuroAcousticBenefit: 'Прямая синхронизация гиппокампа с ионосферным волноводом Земли.',
    tier: 'gold',
    category: 'stability',
    thresholdScore: 90,
    requiredDurationSeconds: 120,
    quantaReward: 180,
    solfeggioHz: 432,
    colorHex: '#14b8a6', // Teal
    glowRgba: 'rgba(20, 184, 166, 0.55)',
    iconName: 'Compass',
    criteriaDescription: '120 сек при Тета 7.83 Гц & Coherence ≥ 90%',
    requiredBinauralHz: 7.83
  }
];

export function getUserBadgeProgressMap(): Record<string, UserBadgeProgress> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (err) {
    console.warn('Error reading coherence badges storage:', err);
  }

  // Default initial empty progress map
  const initialMap: Record<string, UserBadgeProgress> = {};
  QUANTUM_COHERENCE_BADGES.forEach(badge => {
    initialMap[badge.id] = {
      badgeId: badge.id,
      currentProgressSeconds: 0,
      bestProgressSeconds: 0,
      isUnlocked: false,
      isClaimed: false
    };
  });
  return initialMap;
}

export function saveUserBadgeProgressMap(map: Record<string, UserBadgeProgress>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch (err) {
    console.warn('Error saving coherence badges:', err);
  }
}

export function playSolfeggioTone(freq: number, duration: number = 0.8) {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 1.5, now); // Fifth harmonic

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.2, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration);
    osc2.stop(now + duration);
  } catch {}
}

export function evaluateBadgesProgress(
  streakState: CoherenceSessionStreakState,
  activeTopology: string,
  binauralHz: number
): { newlyUnlocked: QuantumCoherenceBadge[]; updatedMap: Record<string, UserBadgeProgress> } {
  const map = getUserBadgeProgressMap();
  const newlyUnlocked: QuantumCoherenceBadge[] = [];

  // Update longest streak stored
  try {
    const currentLongest = parseInt(localStorage.getItem(LONGEST_STREAK_KEY) || '0', 10);
    if (streakState.streak90Sec > currentLongest) {
      localStorage.setItem(LONGEST_STREAK_KEY, String(streakState.streak90Sec));
    }

    const currentTotalSec = parseInt(localStorage.getItem(TOTAL_COHERENCE_SEC_KEY) || '0', 10);
    // Add delta (1 sec per tick if coherent >= 85%)
    if (streakState.currentScore >= 85) {
      localStorage.setItem(TOTAL_COHERENCE_SEC_KEY, String(currentTotalSec + 1));
    }
  } catch {}

  QUANTUM_COHERENCE_BADGES.forEach(badge => {
    let progress = map[badge.id] || {
      badgeId: badge.id,
      currentProgressSeconds: 0,
      bestProgressSeconds: 0,
      isUnlocked: false,
      isClaimed: false
    };

    // Calculate current seconds based on badge requirements
    let currentSec = 0;

    if (badge.id === 'qcb_serenity_30s') {
      currentSec = streakState.streak85Sec;
    } else if (badge.id === 'qcb_phaselock_60s' || badge.id === 'qcb_flow_3m') {
      currentSec = streakState.streak90Sec;
    } else if (badge.id === 'qcb_crystal_2m' || badge.id === 'qcb_zen_5m') {
      currentSec = streakState.streak95Sec;
    } else if (badge.id === 'qcb_singularity_60s') {
      currentSec = streakState.streak98Sec;
    } else if (badge.id === 'qcb_zero_jitter_45s') {
      currentSec = streakState.zeroJitterSec;
    } else if (badge.id === 'qcb_deep_marathon_10m') {
      currentSec = streakState.continuousSessionHighSec;
    } else if (badge.id === 'qcb_torus_harmony_90s') {
      currentSec = activeTopology === 'torus' ? streakState.streak90Sec : 0;
    } else if (badge.id === 'qcb_schumann_anchor_2m') {
      const isSchumann = Math.abs(binauralHz - 7.83) < 0.2 || binauralHz === 7.83;
      currentSec = isSchumann ? streakState.streak90Sec : 0;
    }

    progress.currentProgressSeconds = currentSec;
    if (currentSec > progress.bestProgressSeconds) {
      progress.bestProgressSeconds = currentSec;
    }

    // Check unlock
    if (!progress.isUnlocked && progress.bestProgressSeconds >= badge.requiredDurationSeconds) {
      progress.isUnlocked = true;
      progress.unlockedAt = Date.now();
      newlyUnlocked.push(badge);

      // Register in quantumbless engine
      try {
        engine.unlockAchievement(
          `badge_${badge.id}`,
          badge.title,
          badge.description,
          badge.quantaReward
        );
      } catch {}
    }

    map[badge.id] = progress;
  });

  saveUserBadgeProgressMap(map);
  return { newlyUnlocked, updatedMap: map };
}

export function claimBadgeReward(badgeId: string): { success: boolean; quanta: number } {
  const map = getUserBadgeProgressMap();
  const progress = map[badgeId];
  const badge = QUANTUM_COHERENCE_BADGES.find(b => b.id === badgeId);

  if (!progress || !badge || !progress.isUnlocked || progress.isClaimed) {
    return { success: false, quanta: 0 };
  }

  progress.isClaimed = true;
  progress.claimedAt = Date.now();
  map[badgeId] = progress;
  saveUserBadgeProgressMap(map);

  // Credit Quanta in game engine
  try {
    engine.addQuanta(badge.quantaReward);
    engine.toast(`✨ <b>Награда получена:</b> +${badge.quantaReward} ◈ за значок «${badge.title}»!`);
  } catch {}

  playSolfeggioTone(badge.solfeggioHz, 1.2);

  return { success: true, quanta: badge.quantaReward };
}

export function claimAllBadgeRewards(): { claimedCount: number; totalQuanta: number } {
  const map = getUserBadgeProgressMap();
  let claimedCount = 0;
  let totalQuanta = 0;

  QUANTUM_COHERENCE_BADGES.forEach(badge => {
    const p = map[badge.id];
    if (p && p.isUnlocked && !p.isClaimed) {
      p.isClaimed = true;
      p.claimedAt = Date.now();
      claimedCount++;
      totalQuanta += badge.quantaReward;
    }
  });

  if (claimedCount > 0) {
    saveUserBadgeProgressMap(map);
    try {
      engine.addQuanta(totalQuanta);
      engine.toast(`🎉 <b>Собраны все награды:</b> +${totalQuanta} ◈ за ${claimedCount} значков когерентности!`);
    } catch {}
    playSolfeggioTone(963, 1.5);
  }

  return { claimedCount, totalQuanta };
}

export function getBadgesSummary(): QuantumCoherenceBadgesSummary {
  const map = getUserBadgeProgressMap();
  const totalBadges = QUANTUM_COHERENCE_BADGES.length;
  let unlockedCount = 0;
  let claimedCount = 0;
  let unclaimedQuanta = 0;
  let totalQuantaEarned = 0;

  QUANTUM_COHERENCE_BADGES.forEach(badge => {
    const p = map[badge.id];
    if (p && p.isUnlocked) {
      unlockedCount++;
      totalQuantaEarned += badge.quantaReward;
      if (p.isClaimed) {
        claimedCount++;
      } else {
        unclaimedQuanta += badge.quantaReward;
      }
    }
  });

  let longestCoherenceStreakSec = 0;
  let totalCoherenceMinutes = 0;

  try {
    longestCoherenceStreakSec = parseInt(localStorage.getItem(LONGEST_STREAK_KEY) || '0', 10);
    const totalSec = parseInt(localStorage.getItem(TOTAL_COHERENCE_SEC_KEY) || '0', 10);
    totalCoherenceMinutes = Math.round(totalSec / 60);
  } catch {}

  return {
    totalBadges,
    unlockedCount,
    claimedCount,
    unclaimedQuanta,
    totalQuantaEarned,
    longestCoherenceStreakSec,
    totalCoherenceMinutes
  };
}
