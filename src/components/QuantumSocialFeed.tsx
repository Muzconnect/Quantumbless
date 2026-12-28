import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Share2, Trophy, Heart, Zap, Flame, Sparkles, MessageSquare, 
  Search, Filter, Send, CheckCircle2, Clock, Globe, Award, 
  Volume2, Compass, Radio, User, ArrowUpRight, TrendingUp,
  Smile, Shield, ThumbsUp, RefreshCw, Pin, Star,
  Bell, BellRing, Activity, ChevronDown, ChevronUp, Wifi, WifiOff,
  Sliders, Play, Target
} from 'lucide-react';
import { 
  SocialFeedPost, 
  SocialBadgeData, 
  FeedReactionType, 
  FeedComment, 
  SocialBadgeSource,
  BadgeRarity
} from '../types/quantumSocialFeed';
import { 
  getFeedPosts, 
  toggleFeedReaction, 
  addCommentToFeedPost,
  getUserShareableBadges
} from '../utils/quantumSocialFeedEngine';
import { QuantumSocialBadgeShareModal } from './QuantumSocialBadgeShareModal';
import { CoherenceBurst, ActivePeerNode, CoherenceGroupNode, BurstNotification } from '../types/coherenceBurst';
import { coherenceBurstService } from '../utils/coherenceBurstService';
import { CoherenceBurstBanner } from './CoherenceBurstBanner';
import { CoherenceBurstModal } from './CoherenceBurstModal';
import { CoherenceBurstLeaderboardWidget } from './CoherenceBurstLeaderboardWidget';
import { recordUserBurstInLeaderboard } from '../utils/coherenceLeaderboardData';
import { engine } from '../quantumbless';

const RARITY_THEMES: Record<BadgeRarity, { border: string; bg: string; text: string; badgeBg: string; glow: string }> = {
  bronze: { 
    border: 'border-amber-700/50', 
    bg: 'from-amber-950/30 to-slate-900/90', 
    text: 'text-amber-400', 
    badgeBg: 'bg-amber-950/60 border-amber-600/40',
    glow: 'rgba(217, 119, 6, 0.2)' 
  },
  silver: { 
    border: 'border-slate-500/50', 
    bg: 'from-slate-800/30 to-slate-900/90', 
    text: 'text-slate-200', 
    badgeBg: 'bg-slate-800/70 border-slate-400/40',
    glow: 'rgba(148, 163, 184, 0.2)' 
  },
  gold: { 
    border: 'border-amber-400/60', 
    bg: 'from-amber-900/30 to-slate-900/90', 
    text: 'text-amber-300', 
    badgeBg: 'bg-amber-900/50 border-amber-400/50',
    glow: 'rgba(245, 158, 11, 0.25)' 
  },
  platinum: { 
    border: 'border-cyan-400/60', 
    bg: 'from-cyan-950/40 to-slate-900/90', 
    text: 'text-cyan-300', 
    badgeBg: 'bg-cyan-950/60 border-cyan-400/50',
    glow: 'rgba(6, 182, 212, 0.25)' 
  },
  legendary: { 
    border: 'border-purple-500/60', 
    bg: 'from-purple-950/40 to-slate-900/90', 
    text: 'text-purple-300', 
    badgeBg: 'bg-purple-950/60 border-purple-500/50',
    glow: 'rgba(168, 85, 247, 0.3)' 
  },
  diamond: { 
    border: 'border-rose-400/70', 
    bg: 'from-rose-950/40 to-slate-900/90', 
    text: 'text-rose-300', 
    badgeBg: 'bg-rose-950/60 border-rose-400/50',
    glow: 'rgba(244, 63, 94, 0.35)' 
  }
};

const QUICK_CHEER_PROMPTS = [
  '🔥 Потрясающая когерентность!',
  '🌟 Вдохновляющий результат!',
  '⚡ Держим поле вместе!',
  '🧘 Чистый дзен!',
  '💖 Сердечный поклон!',
  '🌌 Мощный фазовый замок!'
];

export const QuantumSocialFeed: React.FC = () => {
  const [posts, setPosts] = useState<SocialFeedPost[]>(() => getFeedPosts());
  const [selectedSource, setSelectedSource] = useState<'all' | SocialBadgeSource | 'my_posts'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'top_reactions' | 'coherence'>('newest');

  // Modal share composer state
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [badgeToShare, setBadgeToShare] = useState<SocialBadgeData | null>(null);

  // Active open comments map: postId -> boolean
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({});
  // Comment draft input map: postId -> string
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});

  // Real-time animation counter for "Волна Поддержки"
  const [encouragementWaveCount, setEncouragementWaveCount] = useState(14820);

  // Real-time Coherence & Coherence Burst state
  const [activeBurst, setActiveBurst] = useState<CoherenceBurst | null>(null);
  const [selectedBurstForModal, setSelectedBurstForModal] = useState<CoherenceBurst | null>(null);
  const [isBurstModalOpen, setIsBurstModalOpen] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<BurstNotification[]>(() => coherenceBurstService.getNotifications());
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);
  const [isWsConnected, setIsWsConnected] = useState<boolean>(false);
  const [fieldPeers, setFieldPeers] = useState<ActivePeerNode[]>([]);
  const [coherenceGroups, setCoherenceGroups] = useState<CoherenceGroupNode[]>([]);
  const [globalCoherencePct, setGlobalCoherencePct] = useState<number>(94.6);
  const [isRadarOpen, setIsRadarOpen] = useState<boolean>(false);
  const [isLeaderboardOpen, setIsLeaderboardOpen] = useState<boolean>(true);
  const [globalEcho, setGlobalEcho] = useState<{ text: string; authorName?: string; matchedScore?: number; timestamp: number } | null>(null);

  const [userCoherence, setUserCoherence] = useState<number>(() => {
    try {
      if (engine.state?.stateVector) {
        return engine.calculateCoherence(engine.state.stateVector);
      }
    } catch {}
    return 94.0;
  });

  // Nearest peer and group proximity metrics
  const { nearestPeer, nearestGroup, minPeerDelta, minGroupDelta, isLocked } = useMemo(() => {
    let np: ActivePeerNode | null = null;
    let ng: CoherenceGroupNode | null = null;
    let minPD = 999;
    let minGD = 999;

    fieldPeers.forEach(p => {
      const d = Math.abs(userCoherence - p.coherenceScore);
      if (d < minPD) {
        minPD = d;
        np = p;
      }
    });

    coherenceGroups.forEach(g => {
      const d = Math.abs(userCoherence - g.averageCoherence);
      if (d < minGD) {
        minGD = d;
        ng = g;
      }
    });

    const isPhaseLocked = minPD <= 1.0 || minGD <= 1.0;

    return {
      nearestPeer: np,
      nearestGroup: ng,
      minPeerDelta: Number(minPD.toFixed(1)),
      minGroupDelta: Number(minGD.toFixed(1)),
      isLocked: isPhaseLocked
    };
  }, [userCoherence, fieldPeers, coherenceGroups]);

  // Refresh posts helper
  const refreshFeed = () => {
    setPosts(getFeedPosts());
  };

  // Tune user coherence level & broadcast to server
  const handleTuneCoherence = (targetScore: number) => {
    const val = Number(targetScore.toFixed(1));
    setUserCoherence(val);
    coherenceBurstService.updateCoherence(val);
  };

  // Toggle notification popover and mark as read
  const handleToggleNotifications = () => {
    const nextState = !isNotificationsOpen;
    setIsNotificationsOpen(nextState);
    if (nextState) {
      coherenceBurstService.markNotificationsRead();
      setNotifications(coherenceBurstService.getNotifications());
    }
  };

  // Clear all notifications
  const handleClearNotifications = () => {
    coherenceBurstService.clearNotifications();
    setNotifications([]);
  };

  // Real-time Service Setup
  useEffect(() => {
    coherenceBurstService.connect();
    coherenceBurstService.updateCoherence(userCoherence);

    const unsubBurst = coherenceBurstService.onBurst((burst) => {
      setActiveBurst(burst);
      setSelectedBurstForModal(burst);
      setIsBurstModalOpen(true);
      setNotifications(coherenceBurstService.getNotifications());
      setEncouragementWaveCount(prev => prev + (burst.quantaReward || 35));
      recordUserBurstInLeaderboard(burst.matchedScore);
      refreshFeed();
    });

    const unsubPeers = coherenceBurstService.onPeersUpdate((peers, groups, globalPct) => {
      setFieldPeers(peers);
      setCoherenceGroups(groups);
      if (globalPct) setGlobalCoherencePct(Number(globalPct.toFixed(1)));
    });

    const unsubConn = coherenceBurstService.onConnectionChange((connected) => {
      setIsWsConnected(connected);
    });

    const unsubEcho = coherenceBurstService.onGlobalEcho((echo) => {
      setGlobalEcho(echo);
      refreshFeed();
    });

    return () => {
      unsubBurst();
      unsubPeers();
      unsubConn();
      unsubEcho();
    };
  }, []);

  // Listen for global custom events to open share modal with a specific badge
  useEffect(() => {
    const handleOpenShare = (e: any) => {
      if (e.detail?.badge) {
        setBadgeToShare(e.detail.badge);
      }
      setIsShareModalOpen(true);
    };

    const handlePostPublished = () => {
      refreshFeed();
      setEncouragementWaveCount(prev => prev + 25);
    };

    window.addEventListener('quantum:shareBadge', handleOpenShare);
    window.addEventListener('quantum:socialPostPublished', handlePostPublished);

    return () => {
      window.removeEventListener('quantum:shareBadge', handleOpenShare);
      window.removeEventListener('quantum:socialPostPublished', handlePostPublished);
    };
  }, []);

  // Filter & Sort Logic
  const filteredPosts = useMemo(() => {
    let result = [...posts];

    // Source Filter
    if (selectedSource === 'my_posts') {
      result = result.filter(p => p.isUserPost);
    } else if (selectedSource !== 'all') {
      result = result.filter(p => p.badge.source === selectedSource);
    }

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.authorName.toLowerCase().includes(q) ||
        p.badge.badgeName.toLowerCase().includes(q) ||
        p.reflectionText.toLowerCase().includes(q) ||
        p.intentionTag.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sortBy === 'newest') {
      result.sort((a, b) => b.timestamp - a.timestamp);
    } else if (sortBy === 'top_reactions') {
      result.sort((a, b) => {
        const sumA = a.reactions.coherenceBoost + a.reactions.heartResonance + a.reactions.streakFlame + a.reactions.synchroEcho + a.reactions.quantaBless;
        const sumB = b.reactions.coherenceBoost + b.reactions.heartResonance + b.reactions.streakFlame + b.reactions.synchroEcho + b.reactions.quantaBless;
        return sumB - sumA;
      });
    } else if (sortBy === 'coherence') {
      result.sort((a, b) => (b.badge.coherenceScore || 0) - (a.badge.coherenceScore || 0));
    }

    return result;
  }, [posts, selectedSource, searchQuery, sortBy]);

  // Handle Reaction Click
  const handleReactionClick = (postId: string, reactionType: FeedReactionType) => {
    const { updatedPost, wasAdded, quantaAwarded } = toggleFeedReaction(postId, reactionType);
    if (updatedPost) {
      setPosts(prev => prev.map(p => p.id === postId ? updatedPost : p));
      if (wasAdded) {
        setEncouragementWaveCount(prev => prev + quantaAwarded);
      }
    }
  };

  // Handle Comment Submission
  const handleSendComment = (postId: string, commentText?: string) => {
    const text = commentText || commentDrafts[postId] || '';
    if (!text.trim()) return;

    let authorName = 'Оператор Сознания';
    try {
      const saved = localStorage.getItem('quantum_operator_name');
      if (saved) authorName = saved;
    } catch {}

    const newComment = addCommentToFeedPost(postId, text, authorName);
    if (newComment) {
      setPosts(getFeedPosts());
      setCommentDrafts(prev => ({ ...prev, [postId]: '' }));
      setOpenComments(prev => ({ ...prev, [postId]: true }));
      setEncouragementWaveCount(prev => prev + 5);
    }
  };

  // Format Relative Timestamp
  const formatTimeAgo = (timestamp: number) => {
    const diff = Math.max(0, Date.now() - timestamp);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Только что';
    if (mins < 60) return `${mins} мин назад`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} ч назад`;
    const days = Math.floor(hours / 24);
    return `${days} дн назад`;
  };

  return (
    <section 
      id="quantumSocialFeedSection" 
      className="sec-pad relative overflow-hidden" 
      style={{ background: 'linear-gradient(180deg, #020714 0%, #061126 50%, #020713 100%)' }}
    >
      {/* Background ambient lighting */}
      <div className="absolute top-12 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-12 right-12 w-[400px] h-[300px] bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 space-y-8">

        {/* --- HEADER --- */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-800/80">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>Quantum Social Feed</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              <span>Сообщество Достижений & Резонанса</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Глобальная Лента Когерентности</span>
              <span className="text-xs px-2.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-mono font-bold">
                COMMUNITY FEED
              </span>
            </h2>
            
            <p className="mt-2 text-sm text-slate-300 max-w-3xl leading-relaxed">
              Делитесь заработанными значками из Стрик-Трекера, Арены Синхронизации и Резонатора Поля. Вдохновляйте других операторов, обменивайтесь квантовыми благословениями и усиливайте коллективное поле.
            </p>
          </div>

          {/* Top Encouragement Wave Metrics, Connection, Notifications & Share Action */}
          <div className="flex flex-wrap items-center gap-3">
            {/* WS Live Connection status */}
            <div 
              className="px-3 py-2 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center gap-2 text-xs font-mono"
              title={isWsConnected ? 'Подключено к квантовой ноосфере через WebSocket' : 'Попытка соединения с полем...'}
            >
              <span className={`w-2 h-2 rounded-full ${isWsConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span className={isWsConnected ? 'text-emerald-300 font-bold' : 'text-amber-300'}>
                {isWsConnected ? 'Поле: WS Онлайн' : 'Поле: Синхр.'}
              </span>
            </div>

            {/* Notifications Bell Dropdown */}
            <div className="relative">
              <button
                id="coherenceBurstNotificationBtn"
                type="button"
                onClick={handleToggleNotifications}
                className="relative p-2.5 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition cursor-pointer flex items-center gap-1.5"
                title="Уведомления о Coherence Bursts"
              >
                {notifications.some(n => !n.isRead) ? (
                  <BellRing className="w-4 h-4 text-cyan-400 animate-bounce" />
                ) : (
                  <Bell className="w-4 h-4 text-slate-400" />
                )}
                {notifications.filter(n => !n.isRead).length > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-4 w-4 bg-rose-500 text-[9px] font-black text-white items-center justify-center">
                      {notifications.filter(n => !n.isRead).length}
                    </span>
                  </span>
                )}
              </button>

              {/* Notification Popover Dropdown */}
              <AnimatePresence>
                {isNotificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 top-full mt-2 w-80 sm:w-96 rounded-3xl bg-slate-900/95 border border-cyan-500/40 p-4 shadow-2xl shadow-cyan-950/80 backdrop-blur-xl z-50 space-y-3"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-cyan-400" />
                        <span className="text-xs font-black text-white font-mono uppercase">
                          Всплески Когерентности
                        </span>
                      </div>
                      {notifications.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearNotifications}
                          className="text-[10px] text-slate-400 hover:text-slate-200 transition font-mono cursor-pointer"
                        >
                          Очистить
                        </button>
                      )}
                    </div>

                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-xs text-slate-400 space-y-2">
                        <Activity className="w-8 h-8 text-slate-600 mx-auto animate-pulse" />
                        <p>Пока нет зафиксированных всплесков.</p>
                        <p className="text-[10px] text-slate-500">
                          Сонастройтесь с группой или пиром в радаре ниже, чтобы активировать всплеск!
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                        {notifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`p-3 rounded-2xl border transition text-left space-y-1 ${
                              notif.isRead
                                ? 'bg-slate-950/60 border-slate-800/80 text-slate-300'
                                : 'bg-cyan-950/40 border-cyan-500/50 text-white'
                            }`}
                          >
                            <div className="flex items-center justify-between text-xs font-mono">
                              <div className="flex items-center gap-2">
                                <span className="text-base">{notif.avatar}</span>
                                <strong className="font-bold">{notif.entityName}</strong>
                                <span className="text-amber-300 text-[10px] font-bold">
                                  {notif.matchedScore}%
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-500">
                                {formatTimeAgo(notif.timestamp)}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                              {notif.subtitle}
                            </p>
                            {notif.quantaAwarded > 0 && (
                              <div className="text-[10px] font-mono text-amber-300 font-bold pt-0.5">
                                +{notif.quantaAwarded} ◈ Квантовый бонус
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => coherenceBurstService.triggerTestBurst()}
                        className="text-[11px] text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 font-mono transition cursor-pointer"
                      >
                        <Zap className="w-3 h-3 text-cyan-400" />
                        <span>Тест Всплеска</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsNotificationsOpen(false)}
                        className="text-[11px] text-slate-400 hover:text-slate-200 transition font-mono cursor-pointer"
                      >
                        Закрыть
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Top Performers Leaderboard Toggle Button */}
            <button
              id="topPerformersLeaderboardToggleBtn"
              type="button"
              onClick={() => setIsLeaderboardOpen(prev => !prev)}
              className={`px-3.5 py-2.5 rounded-2xl border text-xs font-mono font-bold flex items-center gap-1.5 transition cursor-pointer ${
                isLeaderboardOpen 
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-md shadow-amber-950/50' 
                  : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
              title="Открыть Лидерборд Топ-Операторов недели"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Топ Недели</span>
              {isLeaderboardOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {/* Radar Toggle Button */}
            <button
              id="coherenceRadarToggleBtn"
              type="button"
              onClick={() => setIsRadarOpen(prev => !prev)}
              className={`px-3.5 py-2.5 rounded-2xl border text-xs font-mono font-bold flex items-center gap-1.5 transition cursor-pointer ${
                isRadarOpen 
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-950/50' 
                  : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
              title="Открыть радар когерентности и фазовый матчмейкер"
            >
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span>Радар {isLocked ? '⚡ Замок' : ''}</span>
              {isRadarOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {/* Instant Test Coherence Burst CTA */}
            <button
              id="triggerTestBurstBtn"
              type="button"
              onClick={() => coherenceBurstService.triggerTestBurst()}
              className="px-3.5 py-2.5 rounded-2xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-cyan-950/40 transition cursor-pointer"
              title="Активировать мгновенный Coherence Burst для проверки резонанса"
            >
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>Тест Всплеска</span>
            </button>

            {/* Encouragement Wave counter */}
            <div className="px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-left">
              <div className="text-[10px] font-mono uppercase text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Волна Поддержки</span>
              </div>
              <div className="text-lg font-black text-amber-300 font-mono">
                {encouragementWaveCount.toLocaleString()} ◈
              </div>
            </div>

            {/* Primary Share CTA */}
            <button
              id="socialFeedShareBadgeBtn"
              type="button"
              onClick={() => {
                setBadgeToShare(null);
                setIsShareModalOpen(true);
              }}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-purple-500 to-amber-500 hover:from-cyan-400 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-xl shadow-cyan-950/60 transition cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>Поделиться Значком (+20 ◈)</span>
            </button>
          </div>
        </div>

        {/* --- GLOBAL LIVE ECHO TICKER --- */}
        {globalEcho && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 sm:px-4 sm:py-2.5 rounded-2xl bg-purple-950/40 border border-purple-500/40 flex items-center justify-between text-xs text-purple-200 backdrop-blur-md"
          >
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400 animate-pulse flex-shrink-0" />
              <span>{globalEcho.text}</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400 flex-shrink-0 ml-2">
              {formatTimeAgo(globalEcho.timestamp)}
            </span>
          </motion.div>
        )}

        {/* --- REAL-TIME COHERENCE BURST ACTIVE BANNER --- */}
        <AnimatePresence>
          {activeBurst && (
            <CoherenceBurstBanner
              burst={activeBurst}
              onOpenDetails={(b) => {
                setSelectedBurstForModal(b);
                setIsBurstModalOpen(true);
              }}
              onDismiss={() => {
                setActiveBurst(null);
                coherenceBurstService.dismissActiveBurst();
              }}
            />
          )}
        </AnimatePresence>

        {/* --- COHERENCE RADAR & PHASE MATCHMAKER WIDGET --- */}
        <AnimatePresence>
          {isRadarOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="p-5 sm:p-6 rounded-3xl bg-slate-900/80 border border-cyan-500/40 space-y-5 shadow-2xl relative">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-cyan-950 border border-cyan-500/50 flex items-center justify-center text-cyan-400">
                      <Target className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-white flex items-center gap-2">
                        <span>Радар Когерентности & Фазовый Замок</span>
                        {isLocked && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold animate-pulse">
                            ФАЗОВЫЙ ЗАМОК АКТИВЕН
                          </span>
                        )}
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Сравнение вашего текущего биоритма с активными операторами и групповыми кругами поля
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-slate-400">Ваша Когерентность:</span>
                    <span className="text-base font-black text-cyan-300 font-mono">
                      {userCoherence}%
                    </span>
                  </div>
                </div>

                {/* Coherence Calibration Slider */}
                <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Калибровка Когерентности (Тонкая настройка фазы):</span>
                    </span>
                    <span className="text-cyan-300 font-bold">{userCoherence}%</span>
                  </div>
                  <input
                    type="range"
                    min="80"
                    max="99"
                    step="0.5"
                    value={userCoherence}
                    onChange={(e) => handleTuneCoherence(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-slate-500">
                    <span>80% (Базовый)</span>
                    <span>90% (Гармония)</span>
                    <span>94% (Focus 10)</span>
                    <span>98% (Гамма Самадхи)</span>
                  </div>
                </div>

                {/* Match Proximity Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Nearest Peer */}
                  <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-400 uppercase text-[10px]">Ближайший Оператор</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        minPeerDelta <= 1.0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                      }`}>
                        Дельта: Δ{minPeerDelta}%
                      </span>
                    </div>

                    {nearestPeer ? (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl">{nearestPeer.avatar}</span>
                          <div>
                            <div className="text-xs font-black text-white">{nearestPeer.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              {nearestPeer.coherenceScore}% • {nearestPeer.frequencyHz} Гц
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleTuneCoherence(nearestPeer.coherenceScore)}
                          className="px-3 py-1.5 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-bold transition cursor-pointer"
                        >
                          Сонастроиться ({nearestPeer.coherenceScore}%)
                        </button>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500">Поиск операторов в поле...</div>
                    )}
                  </div>

                  {/* Nearest Group */}
                  <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-400 uppercase text-[10px]">Ближайший Групповой Круг</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        minGroupDelta <= 1.0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                      }`}>
                        Дельта: Δ{minGroupDelta}%
                      </span>
                    </div>

                    {nearestGroup ? (
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl">{nearestGroup.icon}</span>
                          <div>
                            <div className="text-xs font-black text-white">{nearestGroup.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              {nearestGroup.averageCoherence}% • {nearestGroup.activeMembersCount} чел.
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleTuneCoherence(nearestGroup.averageCoherence)}
                          className="px-3 py-1.5 rounded-xl bg-purple-950 hover:bg-purple-900 border border-purple-500/40 text-purple-300 text-xs font-mono font-bold transition cursor-pointer"
                        >
                          Сонастроиться ({nearestGroup.averageCoherence}%)
                        </button>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500">Загрузка групповых кластеров...</div>
                    )}
                  </div>
                </div>

                {/* Quick Peer Nodes Grid */}
                <div className="space-y-2">
                  <div className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                    Операторы в Резонансной Сетке Поля:
                  </div>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                    {fieldPeers.map(peer => {
                      const isMatching = Math.abs(userCoherence - peer.coherenceScore) <= 1.0;
                      return (
                        <button
                          key={peer.id}
                          type="button"
                          onClick={() => handleTuneCoherence(peer.coherenceScore)}
                          className={`px-3 py-2 rounded-2xl border text-left flex-shrink-0 transition cursor-pointer flex items-center gap-2 ${
                            isMatching
                              ? 'bg-cyan-500/20 border-cyan-400 shadow-md shadow-cyan-950/40'
                              : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                          }`}
                        >
                          <span className="text-lg">{peer.avatar}</span>
                          <div>
                            <div className="text-xs font-bold text-white flex items-center gap-1">
                              <span>{peer.name}</span>
                              {isMatching && <Zap className="w-3 h-3 text-cyan-400 animate-pulse" />}
                            </div>
                            <div className="text-[10px] font-mono text-cyan-300">
                              {peer.coherenceScore}% • {peer.frequencyHz} Гц
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- TOP PERFORMERS COHERENCE BURST LEADERBOARD WIDGET --- */}
        <AnimatePresence>
          {isLeaderboardOpen && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <CoherenceBurstLeaderboardWidget
                userCoherence={userCoherence}
                onTuneCoherence={handleTuneCoherence}
                onTriggerBurst={() => coherenceBurstService.triggerTestBurst()}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- NAVIGATION & FILTER DOCK --- */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-3 rounded-2xl bg-slate-900/70 border border-slate-800">
          
          {/* Source Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { id: 'all', label: 'Все значки', icon: Globe },
              { id: 'streak_tracker', label: 'Стрик-Трекер', icon: Flame },
              { id: 'coherence_arena', label: 'Арена Когерентности', icon: Radio },
              { id: 'field_resonator', label: 'Резонатор Поля', icon: Compass },
              { id: 'my_posts', label: 'Мои Публикации', icon: User }
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = selectedSource === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedSource(tab.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer flex items-center gap-1.5 ${
                    isActive 
                      ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-950/40 font-black' 
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800/70 border border-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search & Sort Controls */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по значкам или тегам..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 text-white text-xs placeholder:text-slate-500 focus:outline-none"
              />
            </div>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs font-mono focus:border-cyan-500 focus:outline-none cursor-pointer"
            >
              <option value="newest">Свежие</option>
              <option value="top_reactions">Топ Резонанса</option>
              <option value="coherence">Когерентность %</option>
            </select>
          </div>

        </div>

        {/* --- FEED STREAM --- */}
        {filteredPosts.length === 0 ? (
          <div className="p-12 text-center rounded-3xl bg-slate-900/40 border border-slate-800 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-3xl mx-auto text-cyan-400">
              🔍
            </div>
            <h3 className="text-lg font-bold text-white">В этой категории пока нет значков</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              Станьте первым, кто опубликует достижение из выбранного источника, и получите квантовое вознаграждение!
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedSource('all');
                setSearchQuery('');
                setIsShareModalOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition cursor-pointer"
            >
              Поделиться Значком
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredPosts.map((post) => {
              const rarityStyle = RARITY_THEMES[post.badge.rarity] || RARITY_THEMES.gold;
              const isCommentsOpen = openComments[post.id] || false;
              const commentsCount = post.comments?.length || 0;
              const totalReactions = 
                post.reactions.coherenceBoost + 
                post.reactions.heartResonance + 
                post.reactions.streakFlame + 
                post.reactions.synchroEcho + 
                post.reactions.quantaBless;

              return (
                <article
                  key={post.id}
                  id={`socialPost_${post.id}`}
                  className="p-5 sm:p-6 rounded-3xl bg-slate-900/60 border border-slate-800/90 hover:border-slate-700/90 transition shadow-xl space-y-5 relative overflow-hidden"
                >
                  {/* Top Bar: Operator Profile & Timestamp */}
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {/* Avatar with Frequency Halo */}
                      <div className="relative">
                        <div className="w-11 h-11 rounded-2xl bg-slate-950 border border-slate-700 flex items-center justify-center text-xl shadow-md">
                          {post.authorAvatar}
                        </div>
                        <span 
                          className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full border-2 border-slate-900 bg-emerald-400"
                          title="Оператор в сети"
                        />
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-black text-white">
                            {post.authorName}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 font-mono">
                            {post.authorArchetype}
                          </span>
                          {post.isPinned && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono flex items-center gap-1 font-bold">
                              <Pin className="w-2.5 h-2.5" />
                              <span>Закреплено</span>
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono mt-0.5 flex-wrap">
                          <span>{formatTimeAgo(post.timestamp)}</span>
                          {post.locationOrChamber && (
                            <>
                              <span>•</span>
                              <span className="text-slate-400">{post.locationOrChamber}</span>
                            </>
                          )}
                          <span>•</span>
                          <span className="text-purple-300">{post.authorFrequencyHz} Гц</span>
                        </div>
                      </div>
                    </div>

                    {/* Source Indicator */}
                    <div className="hidden sm:flex items-center gap-1 text-[11px] font-mono px-3 py-1 rounded-xl bg-slate-950 border border-slate-800 text-slate-400">
                      {post.badge.source === 'streak_tracker' && <Flame className="w-3.5 h-3.5 text-amber-400" />}
                      {post.badge.source === 'coherence_arena' && <Radio className="w-3.5 h-3.5 text-cyan-400" />}
                      {post.badge.source === 'field_resonator' && <Compass className="w-3.5 h-3.5 text-purple-400" />}
                      <span>{post.badge.sourceLabel}</span>
                    </div>
                  </div>

                  {/* Holographic Badge Card Feature */}
                  <div 
                    className={`p-4 sm:p-5 rounded-2xl bg-gradient-to-br ${rarityStyle.bg} border ${rarityStyle.border} relative overflow-hidden`}
                    style={{ boxShadow: `0 0 25px ${rarityStyle.glow}` }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      
                      <div className="flex items-center gap-3.5">
                        <div className={`w-16 h-16 rounded-2xl ${rarityStyle.badgeBg} flex items-center justify-center text-3xl shadow-xl flex-shrink-0`}>
                          {post.badge.badgeIcon}
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`text-[10px] font-mono font-black uppercase tracking-wider ${rarityStyle.text}`}>
                              {post.badge.rarity} артефакт
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950/70 text-slate-300 font-mono">
                              {post.badge.badgeCategory}
                            </span>
                          </div>

                          <h4 className="text-base sm:text-lg font-black text-white">
                            {post.badge.badgeName}
                          </h4>

                          <p className="text-xs text-slate-300 leading-relaxed max-w-xl">
                            {post.badge.description}
                          </p>
                        </div>
                      </div>

                      {/* Telemetry Metrics on Badge */}
                      <div className="flex sm:flex-col items-end gap-2 text-right">
                        {post.badge.coherenceScore && (
                          <div className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-emerald-500/40 text-left sm:text-right">
                            <div className="text-[9px] font-mono uppercase text-slate-400">Когерентность</div>
                            <div className="text-sm font-black text-emerald-400 font-mono">
                              {post.badge.coherenceScore}%
                            </div>
                          </div>
                        )}

                        {post.badge.streakDays && (
                          <div className="px-3 py-1.5 rounded-xl bg-slate-950/80 border border-amber-500/40 text-left sm:text-right">
                            <div className="text-[9px] font-mono uppercase text-slate-400">Стрик Дней</div>
                            <div className="text-sm font-black text-amber-300 font-mono flex items-center gap-1 justify-end">
                              <Flame className="w-3.5 h-3.5 text-amber-400" />
                              <span>{post.badge.streakDays}</span>
                            </div>
                          </div>
                        )}
                      </div>

                    </div>

                    {/* Secondary Telemetry Strip */}
                    <div className="mt-3 pt-3 border-t border-slate-800/70 flex items-center justify-between text-[11px] font-mono text-slate-400 flex-wrap gap-2">
                      <div className="flex items-center gap-3">
                        {post.badge.bandName && (
                          <span className="text-purple-300">
                            Ритм: <strong>{post.badge.bandName}</strong>
                          </span>
                        )}
                        {post.badge.sessionDurationSec && (
                          <span className="text-cyan-300">
                            Удержание: <strong>{Math.floor(post.badge.sessionDurationSec / 60)}м {post.badge.sessionDurationSec % 60}с</strong>
                          </span>
                        )}
                      </div>

                      {post.badge.quantaReward && (
                        <div className="text-amber-300 font-bold">
                          Награда: +{post.badge.quantaReward} ◈ Квантов
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Operator Reflection & Intention Tag */}
                  <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-xs sm:text-sm text-slate-200 leading-relaxed space-y-2">
                    <p className="italic">
                      «{post.reflectionText}»
                    </p>
                    <div className="flex items-center justify-between pt-1 text-xs font-mono">
                      <span className="text-cyan-400 font-bold">
                        {post.intentionTag}
                      </span>
                      <span className="text-slate-500 text-[10px]">
                        Резонанс поля: {totalReactions} откликов
                      </span>
                    </div>
                  </div>

                  {/* Encouragement Reactions Dock */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80 flex-wrap">
                    
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* 1. Coherence Boost (⚡) */}
                      <button
                        type="button"
                        onClick={() => handleReactionClick(post.id, 'coherenceBoost')}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition cursor-pointer ${
                          post.userReactions?.coherenceBoost 
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-950/40' 
                            : 'bg-slate-950 border-slate-800 hover:border-cyan-500/40 text-slate-400 hover:text-cyan-300'
                        }`}
                        title="Усилить когерентность оператора (+1 ◈)"
                      >
                        <Zap className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{post.reactions.coherenceBoost}</span>
                      </button>

                      {/* 2. Heart Resonance (💖) */}
                      <button
                        type="button"
                        onClick={() => handleReactionClick(post.id, 'heartResonance')}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition cursor-pointer ${
                          post.userReactions?.heartResonance 
                            ? 'bg-rose-500/20 border-rose-400 text-rose-300 shadow-md shadow-rose-950/40' 
                            : 'bg-slate-950 border-slate-800 hover:border-rose-500/40 text-slate-400 hover:text-rose-300'
                        }`}
                        title="Сердечный отклик Анахаты"
                      >
                        <Heart className="w-3.5 h-3.5 text-rose-400" />
                        <span>{post.reactions.heartResonance}</span>
                      </button>

                      {/* 3. Streak Flame (🔥) */}
                      <button
                        type="button"
                        onClick={() => handleReactionClick(post.id, 'streakFlame')}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition cursor-pointer ${
                          post.userReactions?.streakFlame 
                            ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-md shadow-amber-950/40' 
                            : 'bg-slate-950 border-slate-800 hover:border-amber-500/40 text-slate-400 hover:text-amber-300'
                        }`}
                        title="Поддержать пламя практики"
                      >
                        <Flame className="w-3.5 h-3.5 text-amber-400" />
                        <span>{post.reactions.streakFlame}</span>
                      </button>

                      {/* 4. Synchro Echo (🧘) */}
                      <button
                        type="button"
                        onClick={() => handleReactionClick(post.id, 'synchroEcho')}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition cursor-pointer ${
                          post.userReactions?.synchroEcho 
                            ? 'bg-purple-500/20 border-purple-400 text-purple-300 shadow-md shadow-purple-950/40' 
                            : 'bg-slate-950 border-slate-800 hover:border-purple-500/40 text-slate-400 hover:text-purple-300'
                        }`}
                        title="Синхронное эхо сознания"
                      >
                        <span>🧘</span>
                        <span>{post.reactions.synchroEcho}</span>
                      </button>

                      {/* 5. Quanta Bless (✨) */}
                      <button
                        type="button"
                        onClick={() => handleReactionClick(post.id, 'quantaBless')}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition cursor-pointer ${
                          post.userReactions?.quantaBless 
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-md shadow-emerald-950/40' 
                            : 'bg-slate-950 border-slate-800 hover:border-emerald-500/40 text-slate-400 hover:text-emerald-300'
                        }`}
                        title="Благословить квантами (+3 ◈)"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span>{post.reactions.quantaBless}</span>
                      </button>
                    </div>

                    {/* Toggle Comments Drawer */}
                    <button
                      type="button"
                      onClick={() => setOpenComments(prev => ({ ...prev, [post.id]: !prev[post.id] }))}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-mono flex items-center gap-1.5 transition border border-slate-800 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{commentsCount > 0 ? `${commentsCount} откликов` : 'Поддержать'}</span>
                    </button>

                  </div>

                  {/* Cheering Comments Section (Collapsible) */}
                  {isCommentsOpen && (
                    <div className="pt-4 border-t border-slate-800/80 space-y-4 animate-fade-in">
                      
                      {/* Quick Cheering Chips */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">
                          Быстрые Слова Вдохновения:
                        </span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {QUICK_CHEER_PROMPTS.map((prompt) => (
                            <button
                              key={prompt}
                              type="button"
                              onClick={() => handleSendComment(post.id, prompt)}
                              className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-cyan-300 text-xs transition cursor-pointer"
                            >
                              {prompt}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Comments List */}
                      {commentsCount > 0 && (
                        <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                          {post.comments.map((comm) => (
                            <div 
                              key={comm.id}
                              className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 space-y-1"
                            >
                              <div className="flex items-center justify-between text-xs font-mono">
                                <div className="flex items-center gap-1.5">
                                  <span>{comm.authorAvatar}</span>
                                  <strong className="text-slate-200">{comm.authorName}</strong>
                                  <span className="text-slate-500 text-[10px]">({comm.authorFrequencyHz} Гц)</span>
                                </div>
                                <span className="text-[10px] text-slate-500">
                                  {formatTimeAgo(comm.timestamp)}
                                </span>
                              </div>
                              <p className="text-xs text-slate-300 pl-5">
                                {comm.text}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Comment Input Box */}
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={commentDrafts[post.id] || ''}
                          onChange={(e) => setCommentDrafts(prev => ({ ...prev, [post.id]: e.target.value }))}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              handleSendComment(post.id);
                            }
                          }}
                          placeholder="Напишите слова поддержки оператору..."
                          className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 text-white text-xs placeholder:text-slate-500 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSendComment(post.id)}
                          className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-1 transition cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Отправить</span>
                        </button>
                      </div>

                    </div>
                  )}

                </article>
              );
            })}
          </div>
        )}

        {/* --- COMMUNITY VALUES FOOTER --- */}
        <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-400">
          <div>
            <div className="font-bold text-slate-200 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Эффект Наблюдателя & Поощрение</span>
            </div>
            <p className="leading-relaxed">
              Каждый отклик и благословение создаёт петлю положительной обратной связи, стабилизируя нейронную сеть практикующего и принося бонусные кванты обоим участникам.
            </p>
          </div>

          <div>
            <div className="font-bold text-slate-200 mb-1 flex items-center gap-1.5">
              <Radio className="w-4 h-4 text-cyan-400" />
              <span>Синхронизация Стрика и Арены</span>
            </div>
            <p className="leading-relaxed">
              Значки, полученные в Стрик-Трекере или в многопользовательской Арене Когерентности, верифицируются через единый криптографический реестр био-состояний.
            </p>
          </div>

          <div>
            <div className="font-bold text-slate-200 mb-1 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-purple-400" />
              <span>Цифровое Бессмертие Практики</span>
            </div>
            <p className="leading-relaxed">
              Ваши рекорды фазового замка навсегда остаются запечатленными в ленте как вдохновляющий маяк для новых инициатов квантового метода.
            </p>
          </div>
        </div>

      </div>

      {/* Share Modal Dialog */}
      <QuantumSocialBadgeShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        onPublished={() => {
          refreshFeed();
          setEncouragementWaveCount(prev => prev + 25);
        }}
        preselectedBadge={badgeToShare}
      />

      {/* Coherence Burst Celebration Modal */}
      <CoherenceBurstModal
        isOpen={isBurstModalOpen}
        burst={selectedBurstForModal}
        onClose={() => {
          setIsBurstModalOpen(false);
          setSelectedBurstForModal(null);
        }}
        onPublished={() => {
          refreshFeed();
          setEncouragementWaveCount(prev => prev + 35);
        }}
      />
    </section>
  );
};
