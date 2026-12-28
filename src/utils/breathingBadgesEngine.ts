import { QuantumBreathBadge, BadgeCategory, BadgeTier, BreathBadgesSummary, QuantumBadgeSet } from '../types/breathingBadges';
import { BreathLogEntry } from '../components/BreathingHistory';
import { bioacousticEngine } from './quantumBioacoustics';
import { engine } from '../quantumbless';

const STORAGE_CLAIMED_KEY = 'qb_claimed_breath_badges';
const STORAGE_UNLOCKED_TIMESTAMPS_KEY = 'qb_unlocked_breath_badges_dates';
const STORAGE_PINNED_BADGES_KEY = 'qb_pinned_breath_badges';

export const QUANTUM_BADGE_SETS: QuantumBadgeSet[] = [
  {
    id: 'set_elements',
    name: 'Four Elements of Breath',
    nameRu: 'Четыре Стихии Дыхания',
    desc: 'Освойте вариативность ритмов, стабильность ритма и пиковый резонанс сердца.',
    badgeIds: ['streak_3', 'preset_explorer', 'coherence_master'],
    bonusXp: 450,
    bonusTitleRu: 'Аура Стихий (Прана +15%)',
    icon: '🌪️',
    gradient: 'linear-gradient(135deg, rgba(79, 209, 197, 0.25) 0%, rgba(92, 214, 232, 0.15) 100%)',
    borderColor: '#4fd1c5',
    isCompleted: false
  },
  {
    id: 'set_circadian',
    name: 'Celestial Circadian Rhythm',
    nameRu: 'Небесный Биоциркадный Цикл',
    desc: 'Гармонизируйте дыхание со сменой суток: утро, сумерки, день и ночь.',
    badgeIds: ['morning_sun', 'night_moon', 'circadian_dawn', 'circadian_dusk'],
    bonusXp: 650,
    bonusTitleRu: 'Хронобиологический Щит',
    icon: '☀️',
    gradient: 'linear-gradient(135deg, rgba(246, 173, 85, 0.25) 0%, rgba(159, 122, 234, 0.15) 100%)',
    borderColor: '#f6ad55',
    isCompleted: false
  },
  {
    id: 'set_ascension',
    name: 'Master of Time & Space',
    nameRu: 'Великое Восхождение Мастера',
    desc: 'Высшая ступень интеграции: непрерывная дисциплина и часы глубокого самадхи.',
    badgeIds: ['streak_21', 'time_60m', 'streak_30', 'time_300m'],
    bonusXp: 1800,
    bonusTitleRu: 'Платиновый Ореол Самадхи',
    icon: '👑',
    gradient: 'linear-gradient(135deg, rgba(232, 180, 90, 0.3) 0%, rgba(183, 148, 244, 0.2) 100%)',
    borderColor: '#e8b45a',
    isCompleted: false
  }
];

export const BADGE_DEFINITIONS: Array<Omit<QuantumBreathBadge, 'currentValue' | 'isUnlocked' | 'unlockedAt' | 'isClaimed'>> = [
  // --- 1. STREAKS & DAILY CONSISTENCY ---
  {
    id: 'streak_1',
    name: 'Инициация Праны',
    category: 'streaks',
    tier: 'bronze',
    icon: '🌱',
    shortDesc: '1 день осознанной дыхательной практики',
    fullDesc: 'Ваш первый осознанный шаг в квантовое поле пранаямы. Создано первичное намерение балансировки ума.',
    benefitRu: 'Снижает уровень острого стресса и запускает базовую активацию парасимпатического отдела блуждающего нерва.',
    targetValue: 1,
    unit: 'дн.',
    xpReward: 50,
    chakraColor: '#4fd1c5',
    borderColor: '#4fd1c5',
    glowColor: 'rgba(79, 209, 197, 0.4)',
    bgGradient: 'linear-gradient(135deg, rgba(14, 34, 48, 0.9) 0%, rgba(7, 20, 32, 0.95) 100%)'
  },
  {
    id: 'streak_3',
    name: 'Ритм Тримурти',
    category: 'streaks',
    tier: 'bronze',
    icon: '🔥',
    shortDesc: '3 дня практики подряд',
    fullDesc: 'Трехдневная последовательность создает устойчивый импульс. Тело начинает предвкушать ежедневный покой.',
    benefitRu: 'Стабилизирует вариабельность сердечного ритма (HRV) и нормализует фазы засыпания.',
    targetValue: 3,
    unit: 'дн.',
    xpReward: 100,
    chakraColor: '#f6ad55',
    borderColor: '#f6ad55',
    glowColor: 'rgba(246, 173, 85, 0.4)',
    bgGradient: 'linear-gradient(135deg, rgba(38, 26, 14, 0.9) 0%, rgba(20, 14, 8, 0.95) 100%)'
  },
  {
    id: 'streak_7',
    name: 'Священная Семидневка',
    category: 'streaks',
    tier: 'silver',
    icon: '✨',
    shortDesc: '7 дней ежедневного дыхания',
    fullDesc: 'Полный недельный планетарный цикл. Ритмы дыхания синхронизированы с циркадными часами организма.',
    benefitRu: 'Значительное снижение уровня кортизола в крови, улучшение концентрации внимания и ясности мышления.',
    targetValue: 7,
    unit: 'дн.',
    xpReward: 250,
    chakraColor: '#63b3ed',
    borderColor: '#63b3ed',
    glowColor: 'rgba(99, 179, 237, 0.45)',
    bgGradient: 'linear-gradient(135deg, rgba(16, 30, 56, 0.9) 0%, rgba(8, 16, 32, 0.95) 100%)'
  },
  {
    id: 'streak_14',
    name: 'Нейронный Сдвиг',
    category: 'streaks',
    tier: 'silver',
    icon: '🧠',
    shortDesc: '14 дней непрерывной практики',
    fullDesc: 'Две недели непрерывности. Нейропластичность перестраивает реакцию мозга на внешние триггеры.',
    benefitRu: 'Укрепляет префронтальную кору, снижает гиперреактивность миндалевидного тела (амигдалы).',
    targetValue: 14,
    unit: 'дн.',
    xpReward: 500,
    chakraColor: '#9f7aea',
    borderColor: '#9f7aea',
    glowColor: 'rgba(159, 122, 234, 0.45)',
    bgGradient: 'linear-gradient(135deg, rgba(30, 18, 52, 0.9) 0%, rgba(16, 10, 30, 0.95) 100%)'
  },
  {
    id: 'streak_21',
    name: 'Мастер Привычки',
    category: 'streaks',
    tier: 'gold',
    icon: '🏆',
    shortDesc: '21 день постоянного потока',
    fullDesc: 'Классический рубеж формирования автоматической привычки. Дыхание становится естественным якорем осознанности.',
    benefitRu: 'Глубокая трансформация вегетативной нервной системы, устойчивый рост когерентности сердца и мозга.',
    targetValue: 21,
    unit: 'дн.',
    xpReward: 800,
    chakraColor: '#e8b45a',
    borderColor: '#e8b45a',
    glowColor: 'rgba(232, 180, 90, 0.55)',
    bgGradient: 'linear-gradient(135deg, rgba(46, 34, 14, 0.95) 0%, rgba(22, 16, 6, 0.98) 100%)'
  },
  {
    id: 'streak_30',
    name: 'Квантовая Сфера',
    category: 'streaks',
    tier: 'gold',
    icon: '🌐',
    shortDesc: '30 дней непрерывности (1 месяц)',
    fullDesc: 'Целый месяц непрерывного присутствия. Создан мощный щит психоэмоциональной устойчивости.',
    benefitRu: 'Оптимизирует насыщение тканей кислородом за счет эффекта Бора и нормализации углекислого баланса.',
    targetValue: 30,
    unit: 'дн.',
    xpReward: 1200,
    chakraColor: '#ed8936',
    borderColor: '#ed8936',
    glowColor: 'rgba(237, 137, 54, 0.55)',
    bgGradient: 'linear-gradient(135deg, rgba(48, 22, 10, 0.95) 0%, rgba(24, 12, 6, 0.98) 100%)'
  },
  {
    id: 'streak_60',
    name: 'Хранитель Поля Дзен',
    category: 'streaks',
    tier: 'platinum',
    icon: '🪷',
    shortDesc: '60 дней ежедневного дыхания',
    fullDesc: 'Высшая дисциплина и абсолютная верность пути самопознания. Ваше присутствие гармонизирует пространство.',
    benefitRu: 'Увеличение плотности серого вещества в зонах саморегуляции, омоложение клеточных структур.',
    targetValue: 60,
    unit: 'дн.',
    xpReward: 2000,
    chakraColor: '#b794f4',
    borderColor: '#b794f4',
    glowColor: 'rgba(183, 148, 244, 0.6)',
    bgGradient: 'linear-gradient(135deg, rgba(34, 18, 56, 0.95) 0%, rgba(18, 8, 32, 0.98) 100%)'
  },
  {
    id: 'streak_108',
    name: 'Сакральный Маха-Ритм',
    category: 'streaks',
    tier: 'diamond',
    icon: '👑',
    shortDesc: '108 дней священного дыхания',
    fullDesc: '108 сакральных узлов Нади. Абсолютный статус духовной стойкости и единения с Космосом.',
    benefitRu: 'Квантовая когерентность всех физиологических систем, полное раскрытие потенциала пранического тела.',
    targetValue: 108,
    unit: 'дн.',
    xpReward: 5000,
    chakraColor: '#5cd6e8',
    borderColor: '#e8b45a',
    glowColor: 'rgba(92, 214, 232, 0.8)',
    bgGradient: 'linear-gradient(135deg, rgba(20, 48, 70, 0.98) 0%, rgba(10, 22, 38, 1) 100%)'
  },

  // --- 2. DURATION & PRACTICE VOLUME ---
  {
    id: 'time_10m',
    name: 'Первый Источник',
    category: 'duration',
    tier: 'bronze',
    icon: '⏳',
    shortDesc: '10 минут суммарной практики',
    fullDesc: 'Первые 600 секунд глубокой тишины и контакта со своим дыханием.',
    benefitRu: 'Снижает артериальное давление и снимает мышечные зажимы в плечевом поясе.',
    targetValue: 10,
    unit: 'мин',
    xpReward: 60,
    chakraColor: '#4fd1c5',
    borderColor: '#4fd1c5',
    glowColor: 'rgba(79, 209, 197, 0.4)',
    bgGradient: 'linear-gradient(135deg, rgba(14, 34, 48, 0.9) 0%, rgba(7, 20, 32, 0.95) 100%)'
  },
  {
    id: 'time_30m',
    name: 'Осознанный Океан',
    category: 'duration',
    tier: 'bronze',
    icon: '🌊',
    shortDesc: '30 минут суммарной практики',
    fullDesc: 'Накопленные полчаса глубокого клеточного дыхания.',
    benefitRu: 'Улучшает микроциркуляцию крови и снабжение кислородом фронтальных долей мозга.',
    targetValue: 30,
    unit: 'мин',
    xpReward: 150,
    chakraColor: '#4299e1',
    borderColor: '#4299e1',
    glowColor: 'rgba(66, 153, 225, 0.4)',
    bgGradient: 'linear-gradient(135deg, rgba(12, 28, 54, 0.9) 0%, rgba(6, 14, 28, 0.95) 100%)'
  },
  {
    id: 'time_60m',
    name: 'Час Присутствия',
    category: 'duration',
    tier: 'silver',
    icon: '⌛',
    shortDesc: '60 минут (1 час) в потоке дыхания',
    fullDesc: 'Целый час чистого осознания и гармонизации тонких энергетических каналов.',
    benefitRu: 'Глубокая перезагрузка биоритмов, стимуляция лимфатического оттока и детоксикации.',
    targetValue: 60,
    unit: 'мин',
    xpReward: 300,
    chakraColor: '#38b2ac',
    borderColor: '#38b2ac',
    glowColor: 'rgba(56, 178, 172, 0.45)',
    bgGradient: 'linear-gradient(135deg, rgba(10, 38, 44, 0.9) 0%, rgba(6, 20, 24, 0.95) 100%)'
  },
  {
    id: 'time_300m',
    name: 'Золотой Резервуар',
    category: 'duration',
    tier: 'gold',
    icon: '🏺',
    shortDesc: '300 минут (5 часов) дыхания',
    fullDesc: '5 часов накопленной праны. Ваше тело знает, как мгновенно возвращаться в состояние покоя.',
    benefitRu: 'Устойчивое повышение базового уровня нейротрофического фактора мозга (BDNF).',
    targetValue: 300,
    unit: 'мин',
    xpReward: 1000,
    chakraColor: '#d69e2e',
    borderColor: '#d69e2e',
    glowColor: 'rgba(214, 158, 46, 0.55)',
    bgGradient: 'linear-gradient(135deg, rgba(44, 32, 12, 0.95) 0%, rgba(22, 16, 6, 0.98) 100%)'
  },
  {
    id: 'time_1000m',
    name: 'Океан Самадхи',
    category: 'duration',
    tier: 'diamond',
    icon: '🌌',
    shortDesc: '1000 минут квантового дыхания',
    fullDesc: 'Более 16 часов чистого транса, безмолвия и высочайшей биокогерентности.',
    benefitRu: 'Полная интеграция симпатической и парасимпатической систем, состояние непрерывного потока.',
    targetValue: 1000,
    unit: 'мин',
    xpReward: 3500,
    chakraColor: '#9f7aea',
    borderColor: '#e8b45a',
    glowColor: 'rgba(159, 122, 234, 0.75)',
    bgGradient: 'linear-gradient(135deg, rgba(32, 18, 58, 0.98) 0%, rgba(14, 8, 30, 1) 100%)'
  },

  // --- 3. MASTERY & BIOHARMONICS ---
  {
    id: 'coherence_master',
    name: 'Сердечный Резонанс',
    category: 'mastery',
    tier: 'gold',
    icon: '❤️',
    shortDesc: 'Пиковая когерентность 90%+',
    fullDesc: 'Достижение высшего уровня гармонии между дыханием и вариабельностью сердечного ритма.',
    benefitRu: 'Генерация электромагнитного поля сердца максимальной регулярности, гармонизирующего нервную систему.',
    targetValue: 1,
    unit: 'сесс',
    xpReward: 200,
    chakraColor: '#e53e3e',
    borderColor: '#e53e3e',
    glowColor: 'rgba(229, 62, 62, 0.5)',
    bgGradient: 'linear-gradient(135deg, rgba(46, 16, 20, 0.92) 0%, rgba(24, 8, 10, 0.96) 100%)'
  },
  {
    id: 'morning_sun',
    name: 'Сурья Намаскар',
    category: 'mastery',
    tier: 'silver',
    icon: '🌅',
    shortDesc: '3 утренние сессии (до 09:00)',
    fullDesc: 'Приветствие рассвета осознанным дыханием для настройки солнечной энергии и тонуса на день.',
    benefitRu: 'Естественный подъем кортизолового пробуждающего ответа без кофеина, ясность ума с первых минут.',
    targetValue: 3,
    unit: 'сесс',
    xpReward: 220,
    chakraColor: '#dd6b20',
    borderColor: '#dd6b20',
    glowColor: 'rgba(221, 107, 32, 0.5)',
    bgGradient: 'linear-gradient(135deg, rgba(42, 22, 10, 0.92) 0%, rgba(22, 12, 6, 0.96) 100%)'
  },
  {
    id: 'night_moon',
    name: 'Лунная Сома',
    category: 'mastery',
    tier: 'silver',
    icon: '🌙',
    shortDesc: '3 вечерние релакс-сессии (после 21:00)',
    fullDesc: 'Мягкий вечерний выдох для растворения дневной усталости и подготовки к целебному сну.',
    benefitRu: 'Активация синтеза эндогенного мелатонина, быстрое погружение в фазу глубокого дельта-сна.',
    targetValue: 3,
    unit: 'сесс',
    xpReward: 220,
    chakraColor: '#805ad5',
    borderColor: '#805ad5',
    glowColor: 'rgba(128, 90, 213, 0.5)',
    bgGradient: 'linear-gradient(135deg, rgba(26, 18, 48, 0.92) 0%, rgba(12, 8, 26, 0.96) 100%)'
  },
  {
    id: 'preset_explorer',
    name: 'Исследователь Ритмов',
    category: 'mastery',
    tier: 'gold',
    icon: '🧭',
    shortDesc: 'Опробовано 4+ разных пресета дыхания',
    fullDesc: 'Исследование богатого спектра техник: Квадрат, 4-7-8, Когерентность, Вагус, Пранаяма.',
    benefitRu: 'Развитие нейро-вегетативной гибкости: способность легко переключаться между тонусом и глубоким релаксом.',
    targetValue: 4,
    unit: 'техн.',
    xpReward: 350,
    chakraColor: '#319795',
    borderColor: '#319795',
    glowColor: 'rgba(49, 151, 149, 0.5)',
    bgGradient: 'linear-gradient(135deg, rgba(12, 34, 38, 0.92) 0%, rgba(6, 18, 20, 0.96) 100%)'
  },
  {
    id: 'session_century',
    name: 'Мастер Ста Сессий',
    category: 'mastery',
    tier: 'platinum',
    icon: '💎',
    shortDesc: '50+ завершенных сессий дыхания',
    fullDesc: 'Внушительный опыт регулярной практики. Дыхание стало вашей второй натурой и источником силы.',
    benefitRu: 'Фундаментальная синхронизация ритмов сердца, дыхания и медленных волн артериального давления (волны Майера).',
    targetValue: 50,
    unit: 'сесс',
    xpReward: 1500,
    chakraColor: '#38a169',
    borderColor: '#38a169',
    glowColor: 'rgba(56, 161, 105, 0.55)',
    bgGradient: 'linear-gradient(135deg, rgba(14, 38, 22, 0.95) 0%, rgba(6, 20, 10, 0.98) 100%)'
  },

  // --- 4. CIRCADIAN & SEASONAL QUESTS ---
  {
    id: 'circadian_dawn',
    name: 'Пранаяма Рассвета',
    category: 'circadian',
    tier: 'gold',
    icon: '🌄',
    shortDesc: 'Сессия на рассвете (05:00 — 08:00)',
    fullDesc: 'Дыхание в золотой час рассвета. Заряжает эфирное тело праническим импульсом пробуждения природы.',
    benefitRu: 'Синхронизация генов биологических часов (CLOCK/BMAL1), устойчивый прилив серотонина.',
    targetValue: 2,
    unit: 'сесс',
    xpReward: 320,
    chakraColor: '#ecc94b',
    borderColor: '#ecc94b',
    glowColor: 'rgba(236, 201, 75, 0.55)',
    bgGradient: 'linear-gradient(135deg, rgba(46, 38, 12, 0.92) 0%, rgba(22, 18, 6, 0.96) 100%)',
    timeConstraintRu: 'Активно с 05:00 до 08:00 утра'
  },
  {
    id: 'circadian_dusk',
    name: 'Сумеречный Вагус',
    category: 'circadian',
    tier: 'silver',
    icon: '🌆',
    shortDesc: 'Сессия на закате (18:00 — 21:00)',
    fullDesc: 'Плавный переход от активности к созерцанию. Снятие накопленного за день напряжения.',
    benefitRu: 'Мягкий переключатель с симпатической доминанты на парасимпатическое исцеление.',
    targetValue: 2,
    unit: 'сесс',
    xpReward: 260,
    chakraColor: '#ed64a6',
    borderColor: '#ed64a6',
    glowColor: 'rgba(237, 100, 166, 0.5)',
    bgGradient: 'linear-gradient(135deg, rgba(44, 14, 30, 0.92) 0%, rgba(20, 6, 14, 0.96) 100%)',
    timeConstraintRu: 'Активно с 18:00 до 21:00 вечера'
  },
  {
    id: 'circadian_midnight',
    name: 'Таинство Полуночи',
    category: 'circadian',
    tier: 'platinum',
    icon: '🌌',
    shortDesc: 'Ночная сессия глубокой тишины (23:00 — 03:00)',
    fullDesc: 'Практика в час абсолютного космического безмолвия, открывающая врата в глубинные слои подсознания.',
    benefitRu: 'Максимальная стимуляция шишковидной железы и глубочайший вегетативный покой.',
    targetValue: 1,
    unit: 'сесс',
    xpReward: 500,
    chakraColor: '#805ad5',
    borderColor: '#b794f4',
    glowColor: 'rgba(183, 148, 244, 0.65)',
    bgGradient: 'linear-gradient(135deg, rgba(24, 10, 48, 0.95) 0%, rgba(10, 4, 24, 0.98) 100%)',
    timeConstraintRu: 'Активно с 23:00 до 03:00 ночи'
  },
  {
    id: 'seasonal_equinox',
    name: 'Квантовое Солнцестояние',
    category: 'seasonal',
    tier: 'diamond',
    icon: '☀️',
    shortDesc: 'Длительная сессия 15+ минут непрерывного дыхания',
    fullDesc: 'Глубокое погружение без прерываний. Мощный резонанс с планетарной сеткой Земли.',
    benefitRu: 'Полное растворение стрессовых паттернов, восстановление вариабельности ритма сердца до пиковых значений.',
    targetValue: 15,
    unit: 'мин',
    xpReward: 1500,
    chakraColor: '#4fd1c5',
    borderColor: '#e8b45a',
    glowColor: 'rgba(232, 180, 90, 0.8)',
    bgGradient: 'linear-gradient(135deg, rgba(20, 42, 60, 0.98) 0%, rgba(8, 18, 30, 1) 100%)',
    timeConstraintRu: 'Требует непрерывной сессии от 15 минут'
  }
];

export function getClaimedBadges(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_CLAIMED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function getUnlockedTimestamps(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_UNLOCKED_TIMESTAMPS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveUnlockedTimestamp(badgeId: string): void {
  try {
    const map = getUnlockedTimestamps();
    if (!map[badgeId]) {
      map[badgeId] = new Date().toISOString();
      localStorage.setItem(STORAGE_UNLOCKED_TIMESTAMPS_KEY, JSON.stringify(map));
    }
  } catch (e) {
    console.error(e);
  }
}

export function getPinnedBadges(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_PINNED_BADGES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function togglePinBadge(badgeId: string): boolean {
  try {
    const pinned = getPinnedBadges();
    const idx = pinned.indexOf(badgeId);
    let nextPinned: string[];
    if (idx >= 0) {
      nextPinned = pinned.filter(id => id !== badgeId);
    } else {
      if (pinned.length >= 3) {
        nextPinned = [...pinned.slice(1), badgeId];
      } else {
        nextPinned = [...pinned, badgeId];
      }
    }
    localStorage.setItem(STORAGE_PINNED_BADGES_KEY, JSON.stringify(nextPinned));
    window.dispatchEvent(new CustomEvent('quantum:stateChanged'));
    return true;
  } catch (e) {
    console.error('Failed to toggle pin badge:', e);
    return false;
  }
}

export function computeBreathingBadges(
  logs: BreathLogEntry[],
  currentStreak: number,
  longestStreak: number
): { badges: QuantumBreathBadge[]; summary: BreathBadgesSummary } {
  const claimedList = getClaimedBadges();
  const unlockDates = getUnlockedTimestamps();
  const pinnedList = getPinnedBadges();

  // 1. Calculate stats from logs
  let totalSeconds = 0;
  let totalSessions = 0;
  let highCoherenceCount = 0;
  let morningCount = 0;
  let nightCount = 0;
  let dawnCount = 0;
  let duskCount = 0;
  let midnightCount = 0;
  let maxSingleSessionMinutes = 0;
  const presetsSet = new Set<string>();

  const currentHour = new Date().getHours();

  logs.forEach((log) => {
    const durSec = log.durationSeconds || 0;
    totalSeconds += durSec;
    const durMin = durSec / 60;
    if (durMin > maxSingleSessionMinutes) {
      maxSingleSessionMinutes = durMin;
    }

    if (log.type === 'session') totalSessions++;
    if (log.presetName) presetsSet.add(log.presetName.toLowerCase().trim());
    
    if (log.coherenceScore && log.coherenceScore >= 90) {
      highCoherenceCount++;
    }

    try {
      const date = new Date(log.timestamp);
      const hour = date.getHours();
      if (hour >= 4 && hour <= 9) morningCount++;
      if (hour >= 21 || hour < 4) nightCount++;
      if (hour >= 5 && hour <= 8) dawnCount++;
      if (hour >= 18 && hour <= 21) duskCount++;
      if (hour >= 23 || hour <= 3) midnightCount++;
    } catch (_) {}
  });

  const totalMinutes = Math.round((totalSeconds / 60) * 10) / 10;
  const effectiveStreak = Math.max(currentStreak, longestStreak);

  // 2. Build badge list with live progress & Stars Overcharge calculation
  let unlockedCount = 0;
  let claimedCount = 0;
  let totalXpEarned = 0;
  let totalStarsEarned = 0;
  let nextMilestoneBadge: QuantumBreathBadge | undefined;

  const badges: QuantumBreathBadge[] = BADGE_DEFINITIONS.map((def) => {
    let currentValue = 0;
    let isTimeActive = false;

    switch (def.id) {
      case 'streak_1':
      case 'streak_3':
      case 'streak_7':
      case 'streak_14':
      case 'streak_21':
      case 'streak_30':
      case 'streak_60':
      case 'streak_108':
        currentValue = effectiveStreak;
        break;

      case 'time_10m':
      case 'time_30m':
      case 'time_60m':
      case 'time_300m':
      case 'time_1000m':
        currentValue = totalMinutes;
        break;

      case 'coherence_master':
        currentValue = highCoherenceCount;
        break;

      case 'morning_sun':
        currentValue = morningCount;
        isTimeActive = currentHour >= 4 && currentHour <= 9;
        break;

      case 'night_moon':
        currentValue = nightCount;
        isTimeActive = currentHour >= 21 || currentHour <= 4;
        break;

      case 'preset_explorer':
        currentValue = presetsSet.size;
        break;

      case 'session_century':
        currentValue = totalSessions;
        break;

      case 'circadian_dawn':
        currentValue = dawnCount;
        isTimeActive = currentHour >= 5 && currentHour <= 8;
        break;

      case 'circadian_dusk':
        currentValue = duskCount;
        isTimeActive = currentHour >= 18 && currentHour <= 21;
        break;

      case 'circadian_midnight':
        currentValue = midnightCount;
        isTimeActive = currentHour >= 23 || currentHour <= 3;
        break;

      case 'seasonal_equinox':
        currentValue = Math.round(maxSingleSessionMinutes);
        break;

      default:
        currentValue = 0;
    }

    const isUnlocked = currentValue >= def.targetValue;
    const isClaimed = claimedList.includes(def.id);

    // Overcharge Star Rating (1 - 5 stars)
    let starLevel = 0;
    let overchargeCount = 0;
    if (isUnlocked && def.targetValue > 0) {
      const ratio = currentValue / def.targetValue;
      if (ratio >= 5) {
        starLevel = 5;
        overchargeCount = Math.floor(ratio);
      } else if (ratio >= 3) {
        starLevel = 4;
        overchargeCount = Math.floor(ratio);
      } else if (ratio >= 2) {
        starLevel = 3;
        overchargeCount = Math.floor(ratio);
      } else if (ratio >= 1.5) {
        starLevel = 2;
        overchargeCount = 1;
      } else {
        starLevel = 1;
        overchargeCount = 0;
      }
      totalStarsEarned += starLevel;
    }

    if (isUnlocked) {
      unlockedCount++;
      if (!unlockDates[def.id]) {
        saveUnlockedTimestamp(def.id);
      }
    }

    if (isClaimed) {
      claimedCount++;
      totalXpEarned += def.xpReward;
    }

    const badge: QuantumBreathBadge = {
      ...def,
      currentValue,
      isUnlocked,
      unlockedAt: unlockDates[def.id] || (isUnlocked ? new Date().toISOString() : undefined),
      isClaimed,
      starLevel,
      overchargeCount,
      maxStars: 5,
      isTimeActive
    };

    if (!isUnlocked && !nextMilestoneBadge) {
      nextMilestoneBadge = badge;
    }

    return badge;
  });

  // Calculate Sets completion
  const activeSets: QuantumBadgeSet[] = QUANTUM_BADGE_SETS.map(set => {
    const isCompleted = set.badgeIds.every(id => {
      const b = badges.find(x => x.id === id);
      return b && b.isUnlocked;
    });
    return {
      ...set,
      isCompleted
    };
  });

  const unclaimedRewardsCount = badges.filter((b) => b.isUnlocked && !b.isClaimed).length;

  const summary: BreathBadgesSummary = {
    totalBadges: badges.length,
    unlockedCount,
    claimedCount,
    unclaimedRewardsCount,
    totalXpEarned,
    currentStreak,
    longestStreak,
    totalMinutes,
    totalSessions,
    nextMilestoneBadge,
    pinnedBadgeIds: pinnedList,
    activeSets,
    totalStarsEarned
  };

  return { badges, summary };
}

export function claimBadgeReward(badge: QuantumBreathBadge): boolean {
  try {
    const claimedList = getClaimedBadges();
    if (claimedList.includes(badge.id)) return false;

    claimedList.push(badge.id);
    localStorage.setItem(STORAGE_CLAIMED_KEY, JSON.stringify(claimedList));

    try {
      if (engine && typeof (engine as any).addQuanta === 'function') {
        (engine as any).addQuanta(badge.xpReward, `Квантовый бейдж: ${badge.name}`);
      } else if (engine && typeof (engine as any).saveState === 'function') {
        (engine as any).saveState();
      }
    } catch (_) {}

    bioacousticEngine.playSingingBowl(528);

    window.dispatchEvent(
      new CustomEvent('quantum:badgeClaimed', {
        detail: {
          badgeId: badge.id,
          name: badge.name,
          xpReward: badge.xpReward
        }
      })
    );

    window.dispatchEvent(new CustomEvent('quantum:stateChanged'));
    return true;
  } catch (e) {
    console.error('Failed to claim badge reward:', e);
    return false;
  }
}

export function claimAllUnlockedRewards(badges: QuantumBreathBadge[]): number {
  const eligible = badges.filter((b) => b.isUnlocked && !b.isClaimed);
  if (eligible.length === 0) return 0;

  const claimedList = getClaimedBadges();
  let totalReward = 0;

  eligible.forEach((badge) => {
    if (!claimedList.includes(badge.id)) {
      claimedList.push(badge.id);
      totalReward += badge.xpReward;
    }
  });

  localStorage.setItem(STORAGE_CLAIMED_KEY, JSON.stringify(claimedList));

  try {
    if (engine && typeof (engine as any).addQuanta === 'function') {
      (engine as any).addQuanta(totalReward, `Квантовые бейджи: собраны награды (${eligible.length})`);
    } else if (engine && typeof (engine as any).saveState === 'function') {
      (engine as any).saveState();
    }
  } catch (_) {}

  bioacousticEngine.playInsightChime(741);

  window.dispatchEvent(
    new CustomEvent('quantum:badgeClaimed', {
      detail: {
        badgeId: 'all_claimed',
        name: `Все награды (${eligible.length})`,
        xpReward: totalReward
      }
    })
  );

  window.dispatchEvent(new CustomEvent('quantum:stateChanged'));
  return totalReward;
}

// --- DATA BACKUP & EXPORT HELPERS ---

export function exportBreathingBackupJSON(): string {
  const data = {
    version: '2.0',
    exportDate: new Date().toISOString(),
    logs: JSON.parse(localStorage.getItem('qb_breath_logs') || '[]'),
    stats: JSON.parse(localStorage.getItem('qb_breath_stats') || '{}'),
    claimedBadges: getClaimedBadges(),
    unlockedDates: getUnlockedTimestamps(),
    pinnedBadges: getPinnedBadges(),
    customPresets: JSON.parse(localStorage.getItem('qb_custom_breath_presets') || '[]'),
    boltHistory: JSON.parse(localStorage.getItem('qb_bolt_tests_history') || '[]'),
    reminders: JSON.parse(localStorage.getItem('qb_breath_reminders_cfg') || '{}')
  };
  return JSON.stringify(data, null, 2);
}

export function exportBreathingCSV(logs: BreathLogEntry[]): string {
  const headers = ['Timestamp', 'Type', 'Preset', 'Duration(s)', 'Cycles', 'Coherence(%)', 'AvgBPM', 'AvgHRV', 'Notes'];
  const rows = logs.map(l => [
    `"${l.timestamp}"`,
    `"${l.type || 'session'}"`,
    `"${l.presetName || 'default'}"`,
    l.durationSeconds || 0,
    l.totalCycles || l.cycleNumber || 0,
    l.coherenceScore || 0,
    l.avgHeartRate || '',
    l.hrvRmssd || '',
    `"${(l.notes || '').replace(/"/g, '""')}"`
  ]);
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
}

export function importBreathingBackupJSON(jsonStr: string): { success: boolean; message: string; count?: number } {
  try {
    const data = JSON.parse(jsonStr);
    if (!data || typeof data !== 'object') {
      return { success: false, message: 'Некорректный формат JSON резервной копии.' };
    }

    if (Array.isArray(data.logs)) {
      localStorage.setItem('qb_breath_logs', JSON.stringify(data.logs));
    }
    if (data.stats && typeof data.stats === 'object') {
      localStorage.setItem('qb_breath_stats', JSON.stringify(data.stats));
    }
    if (Array.isArray(data.claimedBadges)) {
      localStorage.setItem(STORAGE_CLAIMED_KEY, JSON.stringify(data.claimedBadges));
    }
    if (data.unlockedDates && typeof data.unlockedDates === 'object') {
      localStorage.setItem(STORAGE_UNLOCKED_TIMESTAMPS_KEY, JSON.stringify(data.unlockedDates));
    }
    if (Array.isArray(data.pinnedBadges)) {
      localStorage.setItem(STORAGE_PINNED_BADGES_KEY, JSON.stringify(data.pinnedBadges));
    }
    if (Array.isArray(data.customPresets)) {
      localStorage.setItem('qb_custom_breath_presets', JSON.stringify(data.customPresets));
    }
    if (Array.isArray(data.boltHistory)) {
      localStorage.setItem('qb_bolt_tests_history', JSON.stringify(data.boltHistory));
    }

    window.dispatchEvent(new CustomEvent('quantum:stateChanged'));
    return { 
      success: true, 
      message: `Успешно восстановлено: ${data.logs?.length || 0} сессий, ${data.claimedBadges?.length || 0} бейджей!`,
      count: data.logs?.length || 0 
    };
  } catch (e: any) {
    return { success: false, message: `Ошибка парсинга файла: ${e?.message || 'Неизвестная ошибка'}` };
  }
}
