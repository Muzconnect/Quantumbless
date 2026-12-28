import { 
  SocialFeedPost, 
  SocialBadgeData, 
  FeedReactionType, 
  FeedComment,
  BadgeRarity
} from '../types/quantumSocialFeed';
import { engine } from '../quantumbless';
import { QUANTUM_COHERENCE_BADGES } from './quantumCoherenceBadgesEngine';

const STORAGE_KEY = 'quantum_social_feed_posts_v2';

// Harmonic audio frequencies for community encouragement reactions
const REACTION_FREQUENCIES: Record<FeedReactionType, number> = {
  coherenceBoost: 528,  // Miracle / Transformation
  heartResonance: 639,  // Anahata / Connection
  streakFlame: 432,     // Natural harmonic ground
  synchroEcho: 741,     // Intuition / Mental Phase Lock
  quantaBless: 963      // Crown / Unity / Transcendent
};

export const INITIAL_COMMUNITY_POSTS: SocialFeedPost[] = [
  {
    id: 'post_seed_1',
    authorId: 'operator_elena_v',
    authorName: 'Елена В.',
    authorAvatar: '🌌',
    authorArchetype: 'Тета-Навигатор',
    authorFrequencyHz: 432,
    badge: {
      badgeId: 'badge_focus10_master',
      badgeName: 'Тета-Сновидец Focus 10',
      badgeIcon: '🧘',
      badgeCategory: 'Focus Levels',
      rarity: 'gold',
      description: 'Достижение стабильного состояния Mind Awake / Body Asleep с когерентностью свыше 92%.',
      source: 'streak_tracker',
      sourceLabel: 'HemiSync Стрик-Трекер',
      coherenceScore: 94.8,
      streakDays: 28,
      sessionDurationSec: 1500,
      bandName: 'Theta Focus 10',
      frequencyHz: 4.5,
      quantaReward: 150
    },
    reflectionText: 'Впервые почувствовала полный Mind Awake / Body Asleep без соскальзывания в сон. Физическое тело ощущается невесомым монолитом, а восприятие кристально ясное. Благодарю всех операторов, кто держал синхронное поле в этот час!',
    intentionTag: '#Focus10',
    reactions: {
      coherenceBoost: 42,
      heartResonance: 68,
      streakFlame: 35,
      synchroEcho: 29,
      quantaBless: 51
    },
    userReactions: {},
    comments: [
      {
        id: 'c1_1',
        authorName: 'Алексей М.',
        authorAvatar: '⚡',
        authorFrequencyHz: 528,
        text: 'Поздравляю! Focus 10 — это ключевой портал. Дальше в Focus 12 расширение будет еще мощнее.',
        timestamp: Date.now() - 3600000 * 3,
        likes: 12
      },
      {
        id: 'c1_2',
        authorName: 'София Л.',
        authorAvatar: '🌸',
        authorFrequencyHz: 639,
        text: 'Держала с вами синхрон в 19:00 по МСК. Энергетическая волна ощущалась невероятно тепло!',
        timestamp: Date.now() - 3600000 * 2,
        likes: 8
      }
    ],
    timestamp: Date.now() - 3600000 * 4,
    isPinned: true,
    locationOrChamber: 'Глобальный Круг Монро Focus 10'
  },
  {
    id: 'post_seed_2',
    authorId: 'operator_kairos',
    authorName: 'Kairos',
    authorAvatar: '🌐',
    authorArchetype: 'Планетарный Резонатор',
    authorFrequencyHz: 528,
    badge: {
      badgeId: 'schumann_anchor',
      badgeName: 'Якорь Шумана',
      badgeIcon: '🌍',
      badgeCategory: 'stability',
      rarity: 'gold',
      description: 'Удержание когерентности ≥ 90% в течение 2 минут на геомагнитной частоте 7.83 Гц.',
      source: 'field_resonator',
      sourceLabel: 'Резонатор Квантового Поля',
      coherenceScore: 97.2,
      streakDays: 14,
      sessionDurationSec: 720,
      bandName: 'Theta / Earth Sync',
      frequencyHz: 7.83,
      quantaReward: 180
    },
    reflectionText: 'Фазовый замок на 7.83 Гц во время пиковой планетарной сессии в Арене. Вся биоэлектрическая сеть вошла в ламинарный резонанс. Пульс сердца и частота дыхания синхронизировались в идеальную гармонику.',
    intentionTag: '#SchumannResonance',
    reactions: {
      coherenceBoost: 59,
      heartResonance: 44,
      streakFlame: 28,
      synchroEcho: 53,
      quantaBless: 64
    },
    userReactions: {},
    comments: [
      {
        id: 'c2_1',
        authorName: 'Dr. Quantum',
        authorAvatar: '🔭',
        authorFrequencyHz: 741,
        text: 'Идеальная синусоида ЭЭГ! Модели подтверждают глобальный кластерный отклик при таких значениях.',
        timestamp: Date.now() - 3600000 * 6,
        likes: 15
      }
    ],
    timestamp: Date.now() - 3600000 * 7,
    locationOrChamber: 'Планетарный Портал 7.83 Hz'
  },
  {
    id: 'post_seed_3',
    authorId: 'operator_mikhail_g',
    authorName: 'Михаил Г.',
    authorAvatar: '🔥',
    authorArchetype: 'Мастер Стрика',
    authorFrequencyHz: 639,
    badge: {
      badgeId: 'zero_jitter_master',
      badgeName: 'Монолит Неподвижности',
      badgeIcon: '🗿',
      badgeCategory: 'stability',
      rarity: 'platinum',
      description: '45 секунд непрерывного соматического покоя (100% Stillness) при когерентности ≥ 90%.',
      source: 'field_resonator',
      sourceLabel: 'Резонатор Квантового Поля',
      coherenceScore: 96.1,
      streakDays: 42,
      sessionDurationSec: 1200,
      bandName: 'Alpha Stillness',
      frequencyHz: 10.0,
      quantaReward: 250
    },
    reflectionText: '42 дня подряд без пропусков практики! Внутренний диалог замолкает за 30 секунд после надевания наушников. Соматический датчик акселерометра показал нулевую девиацию. Дисциплина — это истинная алхимия.',
    intentionTag: '#StreakWarrior',
    reactions: {
      coherenceBoost: 88,
      heartResonance: 71,
      streakFlame: 114,
      synchroEcho: 39,
      quantaBless: 92
    },
    userReactions: {},
    comments: [
      {
        id: 'c3_1',
        authorName: 'Мария К.',
        authorAvatar: '✨',
        authorFrequencyHz: 528,
        text: '42 дня — невероятное вдохновение для всех нас! Иду за вами, сегодня 16-й день 🔥',
        timestamp: Date.now() - 3600000 * 10,
        likes: 21
      }
    ],
    timestamp: Date.now() - 3600000 * 12,
    locationOrChamber: 'Одиночный Храм Когерентности'
  },
  {
    id: 'post_seed_4',
    authorId: 'operator_aria_sol',
    authorName: 'Ария Солнечная',
    authorAvatar: '💎',
    authorArchetype: 'Гармонизатор Арены',
    authorFrequencyHz: 963,
    badge: {
      badgeId: 'arena_superconducting_circle',
      badgeName: 'Сверхпроводящий Круг Арены',
      badgeIcon: '🛡️',
      badgeCategory: 'Arena Collective',
      rarity: 'legendary',
      description: 'Участие в коллективной сессии Арены с синхронизацией поля свыше 98% с более чем 30 операторами.',
      source: 'coherence_arena',
      sourceLabel: 'HemiSync Coherence Arena',
      coherenceScore: 98.6,
      streakDays: 21,
      sessionDurationSec: 1800,
      bandName: 'Gamma Samadhi 40Hz',
      frequencyHz: 40.0,
      quantaReward: 350
    },
    reflectionText: 'Вчерашняя коллективная сессия в Арене Когерентности собрала 54 оператора на несущей 639 Гц. Когда общее поле перевалило за 98%, по коже пробежала волна мурашек абсолютного единства. Мы не разделены!',
    intentionTag: '#CoherenceArena',
    reactions: {
      coherenceBoost: 95,
      heartResonance: 120,
      streakFlame: 46,
      synchroEcho: 84,
      quantaBless: 130
    },
    userReactions: {},
    comments: [
      {
        id: 'c4_1',
        authorName: 'Игорь Т.',
        authorAvatar: '🌊',
        authorFrequencyHz: 432,
        text: 'Я был в этой сессии! Эффект резонанса чувствовался физически. Жду следующий общий сбор.',
        timestamp: Date.now() - 3600000 * 14,
        likes: 19
      }
    ],
    timestamp: Date.now() - 3600000 * 16,
    locationOrChamber: 'Синхронная Камера #ALPHA-777'
  }
];

// Play generative tone feedback on reaction / blessing
export function playReactionAudioFeedback(reactionType: FeedReactionType) {
  try {
    const hz = REACTION_FREQUENCIES[reactionType] || 528;
    engine.playTone(hz, 0.22, 'sine');
  } catch (err) {
    console.debug('Web Audio not available or restricted', err);
  }
}

// Retrieve posts from localStorage, initializing if empty
export function getFeedPosts(): SocialFeedPost[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Error reading quantum social feed:', err);
  }

  // Seed default posts
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_COMMUNITY_POSTS));
  } catch {}
  return INITIAL_COMMUNITY_POSTS;
}

// Save posts to localStorage
export function saveFeedPosts(posts: SocialFeedPost[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
  } catch (err) {
    console.warn('Error saving quantum social feed:', err);
  }
}

// Publish a new badge post to the feed
export function publishBadgePost(params: {
  authorName?: string;
  authorAvatar?: string;
  authorArchetype?: string;
  authorFrequencyHz?: number;
  badge: SocialBadgeData;
  reflectionText: string;
  intentionTag?: string;
  locationOrChamber?: string;
}): SocialFeedPost {
  const posts = getFeedPosts();

  const newPost: SocialFeedPost = {
    id: 'post_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    authorId: 'current_user',
    authorName: params.authorName || 'Квантовый Оператор',
    authorAvatar: params.authorAvatar || '🧘',
    authorArchetype: params.authorArchetype || 'Исследователь Поля',
    authorFrequencyHz: params.authorFrequencyHz || 528,
    badge: params.badge,
    reflectionText: params.reflectionText.trim(),
    intentionTag: params.intentionTag || '#QuantumResonance',
    reactions: {
      coherenceBoost: 1,
      heartResonance: 1,
      streakFlame: 1,
      synchroEcho: 0,
      quantaBless: 1
    },
    userReactions: {
      coherenceBoost: true
    },
    comments: [],
    timestamp: Date.now(),
    isUserPost: true,
    locationOrChamber: params.locationOrChamber || 'Персональное Квантовое Поле'
  };

  const updated = [newPost, ...posts];
  saveFeedPosts(updated);

  // Reward the user for sharing their light with the community
  try {
    engine.addQuanta(20, 'Публикация значка в Quantum Social Feed');
    engine.toast('✨ Значок опубликован в ленте! Начислено +20 ◈ Квантов');
    engine.playTone(639, 0.35, 'sine');
  } catch {}

  // Dispatch custom event so listeners can react
  window.dispatchEvent(new CustomEvent('quantum:socialPostPublished', { detail: newPost }));

  return newPost;
}

// Toggle reaction on a feed post
export function toggleFeedReaction(
  postId: string, 
  reactionType: FeedReactionType
): { updatedPost: SocialFeedPost | null; wasAdded: boolean; quantaAwarded: number } {
  const posts = getFeedPosts();
  const index = posts.findIndex(p => p.id === postId);
  if (index === -1) return { updatedPost: null, wasAdded: false, quantaAwarded: 0 };

  const target = { ...posts[index] };
  const userReactions = { ...(target.userReactions || {}) };
  const reactions = { ...(target.reactions || { coherenceBoost: 0, heartResonance: 0, streakFlame: 0, synchroEcho: 0, quantaBless: 0 }) };

  const isCurrentlyActive = !!userReactions[reactionType];
  let wasAdded = false;
  let quantaAwarded = 0;

  if (isCurrentlyActive) {
    // Untoggle
    userReactions[reactionType] = false;
    reactions[reactionType] = Math.max(0, (reactions[reactionType] || 1) - 1);
  } else {
    // Add reaction
    userReactions[reactionType] = true;
    reactions[reactionType] = (reactions[reactionType] || 0) + 1;
    wasAdded = true;

    // Trigger sonic and haptic feedback
    playReactionAudioFeedback(reactionType);

    // Micro-reward for spreading encouragement
    quantaAwarded = reactionType === 'quantaBless' ? 3 : 1;
    try {
      engine.addQuanta(quantaAwarded, 'Поощрение оператора в Social Feed');
    } catch {}
  }

  target.userReactions = userReactions;
  target.reactions = reactions;
  posts[index] = target;
  saveFeedPosts(posts);

  return { updatedPost: target, wasAdded, quantaAwarded };
}

// Add a supportive comment to a post
export function addCommentToFeedPost(
  postId: string, 
  commentText: string, 
  authorName?: string, 
  authorAvatar?: string
): FeedComment | null {
  if (!commentText.trim()) return null;

  const posts = getFeedPosts();
  const index = posts.findIndex(p => p.id === postId);
  if (index === -1) return null;

  const target = { ...posts[index] };
  const newComment: FeedComment = {
    id: 'comm_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
    authorName: authorName || 'Оператор Сознания',
    authorAvatar: authorAvatar || '🌟',
    authorFrequencyHz: 528,
    text: commentText.trim(),
    timestamp: Date.now(),
    likes: 0
  };

  target.comments = [...(target.comments || []), newComment];
  posts[index] = target;
  saveFeedPosts(posts);

  // Karma reward for verbal encouragement
  try {
    engine.addQuanta(5, 'Поддержка оператора в Social Feed');
    engine.playTone(528, 0.2, 'sine');
    engine.toast('💬 Ваша поддержка отправлена в поле (+5 ◈)');
  } catch {}

  return newComment;
}

// Helper to gather all shareable badges from the user's real local activity
export function getUserShareableBadges(): SocialBadgeData[] {
  const shareable: SocialBadgeData[] = [];

  // 1. Read Resonator badges from localStorage
  try {
    const rawResonator = localStorage.getItem('quantum_coherence_badges_progress_v1');
    if (rawResonator) {
      const progressMap = JSON.parse(rawResonator);
      QUANTUM_COHERENCE_BADGES.forEach(badgeDef => {
        const prog = progressMap[badgeDef.id];
        if (prog && prog.isUnlocked) {
          shareable.push({
            badgeId: badgeDef.id,
            badgeName: badgeDef.title,
            badgeIcon: badgeDef.iconName === 'droplets' ? '💧' :
                       badgeDef.iconName === 'lock' ? '🔒' :
                       badgeDef.iconName === 'zap' ? '⚡' :
                       badgeDef.iconName === 'gem' ? '💎' :
                       badgeDef.iconName === 'crown' ? '👑' :
                       badgeDef.iconName === 'shield' ? '🗿' :
                       badgeDef.iconName === 'timer' ? '⏱️' :
                       badgeDef.iconName === 'orbit' ? '🪐' : '✨',
            badgeCategory: badgeDef.category,
            rarity: badgeDef.tier as BadgeRarity,
            description: badgeDef.description,
            source: 'field_resonator',
            sourceLabel: 'Резонатор Квантового Поля',
            coherenceScore: badgeDef.thresholdScore,
            sessionDurationSec: badgeDef.requiredDurationSeconds,
            frequencyHz: badgeDef.solfeggioHz,
            quantaReward: badgeDef.quantaReward
          });
        }
      });
    }
  } catch (err) {
    console.debug('Error reading resonator badges for feed:', err);
  }

  // 2. Read HemiSync Streak Tracker state
  try {
    const rawStreak = localStorage.getItem('quantum_hemisync_streak_tracker_v2');
    if (rawStreak) {
      const streakState = JSON.parse(rawStreak);
      const unlockedIds: string[] = streakState.unlockedBadgeIds || [];
      const streakDays = streakState.currentStreakDays || 0;

      // Add streak milestone badges if active
      if (streakDays >= 7) {
        shareable.push({
          badgeId: 'streak_milestone_7d',
          badgeName: '7 Дней Синхрона',
          badgeIcon: '🔥',
          badgeCategory: 'streak',
          rarity: 'gold',
          description: `Удержание непрерывной медитативной практики в течение 7 дней подряд.`,
          source: 'streak_tracker',
          sourceLabel: 'HemiSync Стрик-Трекер',
          streakDays: streakDays,
          coherenceScore: 92.0,
          quantaReward: 150
        });
      }

      if (streakDays >= 30) {
        shareable.push({
          badgeId: 'streak_milestone_30d',
          badgeName: '30 Дней Нейро-Мастерства',
          badgeIcon: '⚡',
          badgeCategory: 'streak',
          rarity: 'platinum',
          description: `Месяц непрерывной полушарной синхронизации. Формирование устойчивой синаптической сети.`,
          source: 'streak_tracker',
          sourceLabel: 'HemiSync Стрик-Трекер',
          streakDays: streakDays,
          coherenceScore: 95.0,
          quantaReward: 500
        });
      }

      // Predefined streak badges mapped
      const STREAK_BADGES_CATALOG = [
        { id: 'streak_3', name: 'Импульс Намерения', icon: '🌱', rarity: 'bronze' as BadgeRarity, desc: '3 дня непрерывной практики' },
        { id: 'streak_7', name: 'Семь Дней Синхрона', icon: '🔥', rarity: 'silver' as BadgeRarity, desc: '7 дней ежедневной медитации' },
        { id: 'streak_21', name: 'Синаптический Монолит', icon: '💎', rarity: 'gold' as BadgeRarity, desc: '21 день — закрепление привычки' },
        { id: 'freq_theta', name: 'Мастер Focus 10', icon: '🧘', rarity: 'silver' as BadgeRarity, desc: 'Освоение состояния Mind Awake / Body Asleep' },
        { id: 'freq_gamma', name: 'Гамма-Самадхи', icon: '⚡', rarity: 'epic' as BadgeRarity, desc: 'Пиковая когерентность 40 Гц' }
      ];

      STREAK_BADGES_CATALOG.forEach(cat => {
        if (unlockedIds.includes(cat.id)) {
          shareable.push({
            badgeId: cat.id,
            badgeName: cat.name,
            badgeIcon: cat.icon,
            badgeCategory: 'streak',
            rarity: cat.rarity,
            description: cat.desc,
            source: 'streak_tracker',
            sourceLabel: 'HemiSync Стрик-Трекер',
            streakDays: streakDays,
            quantaReward: 100
          });
        }
      });
    }
  } catch (err) {
    console.debug('Error reading streak badges for feed:', err);
  }

  // 3. Add default representative badge options if user hasn't unlocked yet, so they can test and share immediately
  if (shareable.length === 0) {
    shareable.push(
      {
        badgeId: 'default_arena_sync',
        badgeName: 'Инициат Арены Когерентности',
        badgeIcon: '🌐',
        badgeCategory: 'arena',
        rarity: 'bronze',
        description: 'Первое подключение к глобальному синхронному кругу Hemi-Sync.',
        source: 'coherence_arena',
        sourceLabel: 'HemiSync Coherence Arena',
        coherenceScore: 89.5,
        sessionDurationSec: 600,
        bandName: 'Alpha 10Hz Sync',
        quantaReward: 50
      },
      {
        badgeId: 'default_drop_serenity',
        badgeName: 'Капля Спокойствия',
        badgeIcon: '💧',
        badgeCategory: 'streak_hold',
        rarity: 'bronze',
        description: '30 секунд удержания когерентности поля свыше 85%.',
        source: 'field_resonator',
        sourceLabel: 'Резонатор Квантового Поля',
        coherenceScore: 86.4,
        sessionDurationSec: 300,
        bandName: 'Theta Float',
        quantaReward: 35
      },
      {
        badgeId: 'default_streak_initiate',
        badgeName: 'Первый Шаг Стрика',
        badgeIcon: '🔥',
        badgeCategory: 'streak',
        rarity: 'bronze',
        description: 'Успешный старт ежедневного квантового цикла осознанности.',
        source: 'streak_tracker',
        sourceLabel: 'HemiSync Стрик-Трекер',
        streakDays: 3,
        quantaReward: 50
      }
    );
  }

  return shareable;
}
