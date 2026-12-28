import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Globe,
  Sparkles,
  Trophy,
  Heart,
  MessageSquare,
  Share2,
  Send,
  Radio,
  Zap,
  Users,
  Eye,
  Filter,
  Search,
  RefreshCw,
  Volume2,
  VolumeX,
  CheckCircle2,
  Award,
  Layers,
  Sparkle,
  Compass,
  Bookmark,
  ChevronDown,
  ChevronUp,
  X,
  Plus
} from 'lucide-react';

export interface CommunityComment {
  id: string;
  authorPseudonym: string;
  authorAvatar: string;
  authorFrequency: number;
  text: string;
  timestamp: number;
}

export interface CommunityPost {
  id: string;
  type: 'reflection' | 'achievement' | 'mac_card' | 'gratitude' | 'pranayama';
  authorPseudonym: string;
  authorAvatar: string;
  authorArchetype: string;
  authorFrequency: number;
  title: string;
  content: string;
  category: string;
  tags: string[];
  alignmentScore?: number;
  achievementBadge?: {
    title: string;
    icon: string;
    rarity: 'common' | 'rare' | 'epic' | 'legendary';
    description: string;
  };
  macCardInfo?: {
    name: string;
    deckTitle: string;
    archetype: string;
    metaphor: string;
  };
  reactions: {
    quantaBless: number;
    coherencePulse: number;
    synchronicityEcho: number;
    mirrorTruth: number;
  };
  comments: CommunityComment[];
  timestamp: number;
  planetaryPhase: string;
  isFeatured?: boolean;
}

interface CollectiveMetrics {
  globalCoherencePct: number;
  synchronizedSoulsCount: number;
  totalCollectiveQuanta: number;
  planetaryFrequencyHz: number;
  activeNodesCount: number;
}

interface CollectiveSynthesis {
  collectiveInsight: string;
  dominantArchetype: string;
  collectiveAffirmation: string;
  resonanceRecommendation: string;
  isAiGenerated?: boolean;
}

const FREQUENCY_PALETTES: Record<number, { color: string; label: string }> = {
  432: { color: '#46c39d', label: '432 Гц · Гармония Природы' },
  528: { color: '#ffd700', label: '528 Гц · Исцеление & ДНК' },
  639: { color: '#f2789f', label: '639 Гц · Сердечный Резонанс' },
  741: { color: '#5cd6e8', label: '741 Гц · Интуиция & Ясность' },
  852: { color: '#b48ce8', label: '852 Гц · Духовный Порядок' },
  963: { color: '#f6d590', label: '963 Гц · Коронное Единство' }
};

const ARCHETYPE_OPTIONS = [
  { name: 'Квантовый Наблюдатель', avatar: '🌌', freq: 528 },
  { name: 'Алхимик Анахаты', avatar: '🪷', freq: 639 },
  { name: 'Архитектор Синхронистичности', avatar: '⚡', freq: 741 },
  { name: 'Хранитель Шумана', avatar: '🌍', freq: 432 },
  { name: 'Интуитивный Проводник', avatar: '🔮', freq: 852 },
  { name: 'Хранитель Тишины', avatar: '🕊️', freq: 963 },
  { name: 'Мастер Пранаямы', avatar: '💨', freq: 528 },
  { name: 'Солнечный Резонатор', avatar: '☀️', freq: 528 }
];

export const QuantumCommunity: React.FC = () => {
  // Feed state
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [metrics, setMetrics] = useState<CollectiveMetrics>({
    globalCoherencePct: 94.6,
    synchronizedSoulsCount: 1448,
    totalCollectiveQuanta: 349600,
    planetaryFrequencyHz: 7.83,
    activeNodesCount: 88
  });

  // Collective Synthesis state
  const [synthesis, setSynthesis] = useState<CollectiveSynthesis | null>(null);
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [isSpeakingSynthesis, setIsSpeakingSynthesis] = useState<boolean>(false);

  // Filters & Search
  const [activeTab, setActiveTab] = useState<'all' | 'reflection' | 'achievement' | 'mac_card' | 'gratitude'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'newest' | 'top_resonance' | 'score_desc'>('newest');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Active user anonymous identity
  const [myPseudonym, setMyPseudonym] = useState<string>(() => {
    return localStorage.getItem('qb_comm_pseudonym') || `Наблюдатель #${Math.floor(100 + Math.random() * 900)}`;
  });
  const [myAvatar, setMyAvatar] = useState<string>(() => {
    return localStorage.getItem('qb_comm_avatar') || '🌌';
  });
  const [myArchetype, setMyArchetype] = useState<string>(() => {
    return localStorage.getItem('qb_comm_archetype') || 'Квантовый Наблюдатель';
  });
  const [myFrequency, setMyFrequency] = useState<number>(() => {
    return Number(localStorage.getItem('qb_comm_frequency')) || 528;
  });

  // Composer Modal
  const [isComposerOpen, setIsComposerOpen] = useState<boolean>(false);
  const [composerMode, setComposerMode] = useState<'custom' | 'journal' | 'achievement' | 'mac'>('custom');
  const [newTitle, setNewTitle] = useState<string>('');
  const [newContent, setNewContent] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('reflection');
  const [newTagsInput, setNewTagsInput] = useState<string>('#осознание, #квантовыйсдвиг');
  const [isBroadcasting, setIsBroadcasting] = useState<boolean>(false);

  // Quick comments state: { [postId]: commentText }
  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [myReactedPosts, setMyReactedPosts] = useState<Record<string, string[]>>(() => {
    try {
      const saved = localStorage.getItem('qb_comm_my_reactions');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Pulled local user assets for fast sharing
  const [userJournalEntries, setUserJournalEntries] = useState<any[]>([]);
  const [userAchievements, setUserAchievements] = useState<any[]>([]);

  // Load Feed and Initial Data
  const fetchCommunityFeed = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/community/feed?type=${activeTab}&sort=${sortBy}${selectedTag ? `&tag=${encodeURIComponent(selectedTag)}` : ''}`);
      if (res.ok) {
        const data = await res.json();
        if (data.posts) {
          setPosts(data.posts);
        }
        if (data.collectiveMetrics) {
          setMetrics(data.collectiveMetrics);
        }
      }
    } catch (err) {
      console.warn('Could not fetch community feed from server, relying on local state fallback', err);
    } finally {
      setIsLoading(false);
    }
  };

  const buildLocalCollectiveSynthesis = (): CollectiveSynthesis => {
    const topPost = posts[0];
    const hasMac = posts.some(p => p.type === 'mac_card');
    const hasGratitude = posts.some(p => p.type === 'gratitude');

    if (hasMac && topPost?.macCardInfo) {
      return {
        collectiveInsight: `В поле доминирует запрос на интеграцию бессознательных архетипов. Карта «${topPost.macCardInfo.name}» отражает коллективное движение от иллюзий разделения к чистому видению сути.`,
        dominantArchetype: `Проводник Мудрости (${topPost.macCardInfo.archetype || 'Ведический Архетип'})`,
        collectiveAffirmation: '«Я смотрю сквозь зеркало иллюзий и вижу сияющую истину своего высшего Я.»',
        resonanceRecommendation: 'Исследуйте сегодня теневые реакции без осуждения — они скрывают квантовый ресурс для рывка.',
        isAiGenerated: false
      };
    }

    if (hasGratitude) {
      return {
        collectiveInsight: 'Преобладающая частота сообщества смещается к безусловной признательности. Каждый квант блага, посеянный операторами, усиливает планетарную сеть когерентности.',
        dominantArchetype: 'Хранитель Сада Благодарности',
        collectiveAffirmation: '«Моё сердце открыто для изобилия Вселенной, и я щедро делюсь светом с миром.»',
        resonanceRecommendation: 'Зафиксируйте 3 искренние благодарности за трудные жизненные уроки в своем Квантовом Дневнике.',
        isAiGenerated: false
      };
    }

    return {
      collectiveInsight: 'Коллективное поле сейчас стабилизируется на частоте сердечного доверия и освобождения от избыточного контроля. Участники совершают квантовые прорывы через синхронизацию с естественным ритмом.',
      dominantArchetype: 'Гармонизатор Сердечного Центра (Анахата)',
      collectiveAffirmation: '«Мы едины в многообразии путей, и квантовое поле поддерживает эволюцию каждого из нас.»',
      resonanceRecommendation: 'Сделайте 5-минутную практику пранаямы на частоте 528 Гц и пошлите мысленный квант блага всем живущим существам.',
      isAiGenerated: false
    };
  };

  const fetchCollectiveSynthesis = async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);
    try {
      setIsSynthesizing(true);
      const res = await fetch('/api/community/collective-synthesis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal
      });
      if (res.ok) {
        const data = await res.json();
        setSynthesis(data);
      } else {
        setSynthesis(prev => prev || buildLocalCollectiveSynthesis());
      }
    } catch (err) {
      console.warn('Could not fetch collective synthesis from server, using local fallback', err);
      setSynthesis(prev => prev || buildLocalCollectiveSynthesis());
    } finally {
      clearTimeout(timeoutId);
      setIsSynthesizing(false);
    }
  };

  useEffect(() => {
    fetchCommunityFeed();
  }, [activeTab, sortBy, selectedTag]);

  useEffect(() => {
    fetchCollectiveSynthesis();
    loadLocalUserAssets();
  }, []);

  // Save identity preferences
  useEffect(() => {
    localStorage.setItem('qb_comm_pseudonym', myPseudonym);
    localStorage.setItem('qb_comm_avatar', myAvatar);
    localStorage.setItem('qb_comm_archetype', myArchetype);
    localStorage.setItem('qb_comm_frequency', String(myFrequency));
  }, [myPseudonym, myAvatar, myArchetype, myFrequency]);

  // Load User Journal & Achievements for 1-click sharing
  const loadLocalUserAssets = () => {
    try {
      // 1. Journal entries
      const savedJournal = localStorage.getItem('quantum_journal_entries_v5');
      if (savedJournal) {
        const parsed = JSON.parse(savedJournal);
        if (Array.isArray(parsed)) {
          setUserJournalEntries(parsed.slice(0, 5));
        }
      }

      // 2. Unlocked Operator Achievements
      const savedOp = localStorage.getItem('quantumbless_operator_v5');
      if (savedOp) {
        const parsed = JSON.parse(savedOp);
        if (parsed.achievements && Array.isArray(parsed.achievements)) {
          setUserAchievements(parsed.achievements);
        }
      }
    } catch (err) {
      console.warn('Failed to load user assets for community share', err);
    }
  };

  // Sound pulse effect
  const playQuantumChime = (freq: number = 528) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.95);
    } catch {
      // ignore
    }
  };

  // Reactions Handler
  const handleReact = async (postId: string, reactionType: 'quantaBless' | 'coherencePulse' | 'synchronicityEcho' | 'mirrorTruth') => {
    // Optimistic UI update
    setPosts(prev =>
      prev.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            reactions: {
              ...p.reactions,
              [reactionType]: p.reactions[reactionType] + 1
            }
          };
        }
        return p;
      })
    );

    // Track locally so user sees reaction highlighted
    setMyReactedPosts(prev => {
      const current = prev[postId] || [];
      if (!current.includes(reactionType)) {
        const updated = { ...prev, [postId]: [...current, reactionType] };
        localStorage.setItem('qb_comm_my_reactions', JSON.stringify(updated));
        return updated;
      }
      return prev;
    });

    playQuantumChime(reactionType === 'quantaBless' ? 528 : reactionType === 'coherencePulse' ? 639 : 741);

    // Call server
    try {
      await fetch('/api/community/react', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, reactionType })
      });
    } catch (err) {
      console.error('Error posting reaction:', err);
    }
  };

  // Add Comment Handler
  const handleAddComment = async (postId: string) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    const tempComment: CommunityComment = {
      id: `temp_${Date.now()}`,
      authorPseudonym: myPseudonym,
      authorAvatar: myAvatar,
      authorFrequency: myFrequency,
      text,
      timestamp: Date.now()
    };

    // Optimistic update
    setPosts(prev =>
      prev.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            comments: [...p.comments, tempComment]
          };
        }
        return p;
      })
    );

    setCommentInputs(prev => ({ ...prev, [postId]: '' }));
    playQuantumChime(639);

    try {
      const res = await fetch('/api/community/comment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          text,
          authorPseudonym: myPseudonym,
          authorAvatar: myAvatar,
          authorFrequency: myFrequency
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.comment) {
          setPosts(prev =>
            prev.map(p => {
              if (p.id === postId) {
                return {
                  ...p,
                  comments: p.comments.map(c => (c.id === tempComment.id ? data.comment : c))
                };
              }
              return p;
            })
          );
        }
      }
    } catch (err) {
      console.error('Failed to submit comment:', err);
    }
  };

  // Submit Broadcast Transmission
  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    setIsBroadcasting(true);
    const tags = newTagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0)
      .map(t => (t.startsWith('#') ? t : `#${t}`));

    let payloadType = 'reflection';
    let alignmentScore = 92;
    let badgePayload: any = undefined;
    let macPayload: any = undefined;

    if (composerMode === 'achievement') {
      payloadType = 'achievement';
      badgePayload = {
        title: newTitle,
        icon: '🏆',
        rarity: 'rare',
        description: newContent.slice(0, 100)
      };
    } else if (composerMode === 'mac') {
      payloadType = 'mac_card';
      macPayload = {
        name: newTitle,
        deckTitle: 'Ведическая Колода',
        archetype: myArchetype,
        metaphor: newContent.slice(0, 120)
      };
    }

    try {
      const res = await fetch('/api/community/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: payloadType,
          authorPseudonym: myPseudonym,
          authorAvatar: myAvatar,
          authorArchetype: myArchetype,
          authorFrequency: myFrequency,
          title: newTitle,
          content: newContent,
          category: newCategory,
          tags,
          alignmentScore,
          achievementBadge: badgePayload,
          macCardInfo: macPayload
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.post) {
          setPosts(prev => [data.post, ...prev]);
        }
        setIsComposerOpen(false);
        setNewTitle('');
        setNewContent('');
        playQuantumChime(963);
      }
    } catch (err) {
      console.error('Error broadcasting transmission:', err);
    } finally {
      setIsBroadcasting(false);
    }
  };

  // Fast autofill from Journal
  const handleFillFromJournal = (entry: any) => {
    setNewTitle(entry.title || 'Квантовое Осознание Дня');
    const parts = [
      entry.coreRealization ? `✨ **Осознание:** ${entry.coreRealization}` : '',
      entry.content || '',
      entry.intentionActionStep ? `🎯 **Квантовый Шаг (24ч):** ${entry.intentionActionStep}` : ''
    ].filter(Boolean);
    setNewContent(parts.join('\n\n'));
    setNewCategory('reflection');
    if (entry.tags && entry.tags.length) {
      setNewTagsInput(entry.tags.join(', '));
    }
    setComposerMode('custom');
  };

  // Fast autofill from Achievement
  const handleFillFromAchievement = (ach: any) => {
    setNewTitle(`🏆 Триумф: ${ach.title || 'Квантовая Веха'}`);
    setNewContent(`С радостью делюсь взятой вершиной на пути эволюции сознания: **${ach.title}**!\n\n${ach.desc || 'Сонастройка завершена на высшей гармоничной ноте.'}\n\nПосылаю импульс поддержки каждому участнику квантовой сети!`);
    setNewCategory('achievement');
    setNewTagsInput('#квантовыйтриумф, #эволюция, #победа');
    setComposerMode('custom');
  };

  // Synthesis Voice Readout
  const handleToggleSpeakSynthesis = () => {
    if (!synthesis) return;
    if (isSpeakingSynthesis) {
      window.speechSynthesis?.cancel();
      setIsSpeakingSynthesis(false);
      return;
    }

    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const textToSpeak = `Синтез коллективного поля сознания. ${synthesis.collectiveInsight}. Доминирующий архетип дня: ${synthesis.dominantArchetype}. Коллективная аффирмация: ${synthesis.collectiveAffirmation}. Рекомендация: ${synthesis.resonanceRecommendation}`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'ru-RU';
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeakingSynthesis(false);
    utterance.onerror = () => setIsSpeakingSynthesis(false);

    setIsSpeakingSynthesis(true);
    window.speechSynthesis.speak(utterance);
  };

  // Filtered post list by search and tag
  const displayedPosts = useMemo(() => {
    let list = [...posts];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        p =>
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.authorPseudonym.toLowerCase().includes(q) ||
          p.tags.some(t => t.toLowerCase().includes(q)) ||
          (p.macCardInfo && p.macCardInfo.name.toLowerCase().includes(q))
      );
    }

    return list;
  }, [posts, searchQuery]);

  return (
    <section
      id="quantumCommunitySec"
      className="sec reveal in"
      style={{
        marginTop: '32px',
        marginBottom: '32px',
        position: 'relative'
      }}
      aria-label="Квантовое Сообщество и Коллективное Поле"
    >
      <div className="sec-head">
        <div className="sec-eye">
          <Globe size={18} color="var(--gold)" />
          <span>Синхронистичность & Коллективная Эволюция</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
          <div>
            <h2 className="sec-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span>🌌 Квантовое Сообщество</span>
              <span
                style={{
                  fontSize: '11px',
                  fontFamily: 'var(--font-mono)',
                  padding: '3px 8px',
                  borderRadius: '12px',
                  background: 'rgba(232, 180, 90, 0.15)',
                  border: '1px solid var(--gold)',
                  color: 'var(--gold)',
                  fontWeight: 600
                }}
              >
                Global Grid · Live
              </span>
            </h2>
            <p className="sec-sub">
              Анонимное пространство единого поля: делитесь своими инсайтами дня, победами и МАК-озарениями, умножая коллективную когерентность.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Share Broadcast Button */}
            <button
              type="button"
              onClick={() => setIsComposerOpen(true)}
              className="btn gold"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 18px',
                fontSize: '13px',
                fontWeight: 700,
                boxShadow: '0 0 20px rgba(232, 180, 90, 0.25)'
              }}
            >
              <Sparkles size={15} />
              <span>✨ Передать в Поле</span>
            </button>
          </div>
        </div>
      </div>

      {/* ----------------------------------------------------------- */}
      {/* 1. GLOBAL COLLECTIVE RESONANCE GRID METRICS                  */}
      {/* ----------------------------------------------------------- */}
      <div
        className="panel"
        style={{
          padding: '18px 20px',
          borderRadius: '14px',
          background: 'linear-gradient(135deg, rgba(10, 24, 46, 0.95) 0%, rgba(6, 14, 26, 0.98) 100%)',
          border: '1px solid var(--line2)',
          marginBottom: '22px',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        {/* Ambient background glow & orbital circle */}
        <div
          style={{
            position: 'absolute',
            right: '-30px',
            top: '-30px',
            width: '240px',
            height: '240px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(92, 214, 232, 0.08) 0%, transparent 70%)',
            pointerEvents: 'none'
          }}
        />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', position: 'relative', zIndex: 2 }}>
          {/* Metric 1: Global Coherence */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'rgba(92, 214, 232, 0.15)',
                border: '1px solid var(--cyan)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--cyan)'
              }}
            >
              <Radio size={22} className="animate-pulse" />
            </div>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                Когерентность Поля
              </div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--cyan)', fontFamily: 'var(--font-mono)' }}>
                {metrics.globalCoherencePct}%
              </div>
              <div style={{ fontSize: '10px', color: '#46c39d' }}>● Сверхстабильный резонанс</div>
            </div>
          </div>

          {/* Metric 2: Synchronized Souls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'rgba(242, 120, 159, 0.15)',
                border: '1px solid #f2789f',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#f2789f'
              }}
            >
              <Users size={22} />
            </div>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                Душ в Синхронизации
              </div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#f2789f', fontFamily: 'var(--font-mono)' }}>
                {metrics.synchronizedSoulsCount.toLocaleString()}
              </div>
              <div style={{ fontSize: '10px', color: 'var(--txt-dim)' }}>по всему земному шару</div>
            </div>
          </div>

          {/* Metric 3: Total Collective Quanta */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'rgba(232, 180, 90, 0.15)',
                border: '1px solid var(--gold)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--gold)'
              }}
            >
              <Zap size={22} />
            </div>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                Кванты Блага в Поле
              </div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--gold)', fontFamily: 'var(--font-mono)' }}>
                ◈ {metrics.totalCollectiveQuanta.toLocaleString()}
              </div>
              <div style={{ fontSize: '10px', color: 'var(--gold)' }}>+3,400 ◈ за 24 часа</div>
            </div>
          </div>

          {/* Metric 4: Planetary Frequency */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: 'rgba(180, 140, 232, 0.15)',
                border: '1px solid #b48ce8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#b48ce8'
              }}
            >
              <Compass size={22} />
            </div>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                Частота Шумана & Пульс
              </div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#b48ce8', fontFamily: 'var(--font-mono)' }}>
                {metrics.planetaryFrequencyHz} Гц
              </div>
              <div style={{ fontSize: '10px', color: 'var(--txt-dim)' }}>88 активных узлов</div>
            </div>
          </div>
        </div>

        {/* Anonymous Identity Ribbon */}
        <div
          style={{
            marginTop: '16px',
            paddingTop: '12px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '10px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '11.5px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>
              🔒 Ваш анонимный квантовый аватар:
            </span>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 12px',
                borderRadius: '20px',
                background: 'rgba(0, 0, 0, 0.6)',
                border: '1px solid var(--line2)'
              }}
            >
              <span style={{ fontSize: '15px' }}>{myAvatar}</span>
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#fff' }}>{myPseudonym}</span>
              <span
                style={{
                  fontSize: '10px',
                  padding: '1px 6px',
                  borderRadius: '10px',
                  background: 'rgba(232, 180, 90, 0.2)',
                  color: 'var(--gold)',
                  fontFamily: 'var(--font-mono)'
                }}
              >
                {myFrequency} Гц
              </span>
            </div>
          </div>

          {/* Quick Avatar Generator */}
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            <span style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>Сменить архетип:</span>
            {ARCHETYPE_OPTIONS.slice(0, 4).map(arch => (
              <button
                key={arch.name}
                type="button"
                onClick={() => {
                  setMyArchetype(arch.name);
                  setMyAvatar(arch.avatar);
                  setMyFrequency(arch.freq);
                  setMyPseudonym(`${arch.name.split(' ')[0]} #${Math.floor(100 + Math.random() * 900)}`);
                  playQuantumChime(arch.freq);
                }}
                style={{
                  background: myArchetype === arch.name ? 'rgba(232, 180, 90, 0.2)' : 'rgba(255,255,255,0.05)',
                  border: `1px solid ${myArchetype === arch.name ? 'var(--gold)' : 'rgba(255,255,255,0.1)'}`,
                  borderRadius: '8px',
                  padding: '3px 8px',
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
                title={arch.name}
              >
                <span>{arch.avatar}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ----------------------------------------------------------- */}
      {/* 2. AI COLLECTIVE SYNTHESIS CARD (Синтез Поля Дня)          */}
      {/* ----------------------------------------------------------- */}
      {synthesis && (
        <div
          className="panel"
          style={{
            padding: '20px 22px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, rgba(20, 16, 42, 0.95) 0%, rgba(10, 14, 30, 0.95) 100%)',
            border: '1px solid rgba(180, 140, 232, 0.4)',
            marginBottom: '24px',
            boxShadow: '0 8px 32px rgba(180, 140, 232, 0.12)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: 'rgba(180, 140, 232, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#b48ce8'
                }}
              >
                <Sparkles size={16} />
              </div>
              <span style={{ fontSize: '13px', fontWeight: 800, color: '#b48ce8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                🔮 Квантовый Синтез Поля Дня
              </span>
              <span
                style={{
                  fontSize: '10px',
                  padding: '2px 6px',
                  borderRadius: '6px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  color: 'var(--txt-dim)',
                  fontFamily: 'var(--font-mono)'
                }}
              >
                {synthesis.dominantArchetype}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button
                type="button"
                onClick={handleToggleSpeakSynthesis}
                className="btn btn-sm"
                style={{
                  fontSize: '11px',
                  padding: '4px 10px',
                  background: isSpeakingSynthesis ? 'rgba(242, 120, 159, 0.2)' : 'rgba(255,255,255,0.06)',
                  color: isSpeakingSynthesis ? '#f2789f' : 'var(--txt-dim)',
                  border: `1px solid ${isSpeakingSynthesis ? '#f2789f' : 'var(--line2)'}`
                }}
              >
                {isSpeakingSynthesis ? <VolumeX size={13} /> : <Volume2 size={13} />}
                <span>{isSpeakingSynthesis ? 'Остановить голос' : 'Слушать синтез'}</span>
              </button>

              <button
                type="button"
                onClick={fetchCollectiveSynthesis}
                disabled={isSynthesizing}
                className="btn btn-sm"
                style={{
                  fontSize: '11px',
                  padding: '4px 10px',
                  color: '#b48ce8',
                  background: 'rgba(180, 140, 232, 0.1)',
                  borderColor: 'rgba(180, 140, 232, 0.3)'
                }}
                title="Пересчитать волну коллективного сознания"
              >
                <RefreshCw size={12} className={isSynthesizing ? 'animate-spin' : ''} />
                <span>{isSynthesizing ? 'Синтез...' : 'Обновить'}</span>
              </button>
            </div>
          </div>

          <p style={{ fontSize: '13.5px', lineHeight: 1.6, color: '#e2e8f0', margin: '0 0 12px 0' }}>
            {synthesis.collectiveInsight}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '12px',
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'rgba(0, 0, 0, 0.4)',
              border: '1px solid rgba(255, 255, 255, 0.06)'
            }}
          >
            <div>
              <div style={{ fontSize: '10.5px', color: 'var(--gold)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                🌟 Коллективная Аффирмация:
              </div>
              <div style={{ fontSize: '12.5px', color: '#fff', fontStyle: 'italic', marginTop: '3px' }}>
                {synthesis.collectiveAffirmation}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '10.5px', color: 'var(--cyan)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                🎯 Практика Поля на 24ч:
              </div>
              <div style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '3px' }}>
                {synthesis.resonanceRecommendation}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* 3. CHANNELS, FILTERS & TRANSMISSIONS FEED                   */}
      {/* ----------------------------------------------------------- */}
      <div
        className="panel"
        style={{
          padding: '16px',
          borderRadius: '14px',
          background: 'rgba(6, 14, 26, 0.95)',
          border: '1px solid var(--line2)',
          marginBottom: '20px'
        }}
      >
        {/* Channels Tabs */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: '🌐 Все передачи', count: posts.length },
              { id: 'reflection', label: '✨ Осознания & Сонастройка' },
              { id: 'achievement', label: '🏆 Триумфы & Достижения' },
              { id: 'mac_card', label: '🎴 Ведический МАК' },
              { id: 'gratitude', label: '🌱 Благодарность' }
            ].map(tab => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: isSelected ? 700 : 500,
                    background: isSelected ? 'rgba(232, 180, 90, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                    border: `1px solid ${isSelected ? 'var(--gold)' : 'var(--line2)'}`,
                    color: isSelected ? 'var(--gold)' : 'var(--txt-dim)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Sort Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '11px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>Сортировка:</span>
            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              style={{
                background: 'rgba(0, 0, 0, 0.7)',
                border: '1px solid var(--line2)',
                borderRadius: '6px',
                color: '#fff',
                padding: '4px 8px',
                fontSize: '11.5px',
                outline: 'none'
              }}
            >
              <option value="newest">🕒 Свежие передачи</option>
              <option value="top_resonance">⚡ Высокий Резонанс</option>
              <option value="score_desc">💎 По Quantum Score</option>
            </select>
          </div>
        </div>

        {/* Search & Tags */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 240px', position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--txt-dim)' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Поиск по инсайтам, архетипам или МАК-картам..."
              style={{
                width: '100%',
                background: 'rgba(0, 0, 0, 0.6)',
                border: '1px solid var(--line)',
                borderRadius: '8px',
                color: '#fff',
                padding: '7px 12px 7px 30px',
                fontSize: '12px',
                outline: 'none'
              }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                style={{ position: 'absolute', right: '8px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
              >
                ×
              </button>
            )}
          </div>

          {/* Quick Tag Chips */}
          <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
            {['#квантовыйтриумф', '#синхрония', '#пранаяма108', '#доверие', '#садблагодарности'].map(t => {
              const isSelected = selectedTag === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSelectedTag(isSelected ? null : t)}
                  style={{
                    fontSize: '10.5px',
                    padding: '3px 8px',
                    borderRadius: '12px',
                    fontFamily: 'var(--font-mono)',
                    background: isSelected ? 'rgba(92, 214, 232, 0.25)' : 'rgba(255, 255, 255, 0.04)',
                    border: `1px solid ${isSelected ? 'var(--cyan)' : 'rgba(255, 255, 255, 0.1)'}`,
                    color: isSelected ? 'var(--cyan)' : '#94a3b8',
                    cursor: 'pointer'
                  }}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ----------------------------------------------------------- */}
      {/* 4. FEED POSTS STREAM                                        */}
      {/* ----------------------------------------------------------- */}
      {isLoading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--txt-dim)' }}>
          <Radio size={28} className="animate-spin" style={{ margin: '0 auto 12px auto', color: 'var(--gold)' }} />
          <div>Синхронизация с коллективным квантовым полем...</div>
        </div>
      ) : displayedPosts.length === 0 ? (
        <div
          className="panel"
          style={{
            padding: '40px 20px',
            textAlign: 'center',
            borderRadius: '14px',
            background: 'rgba(0,0,0,0.3)',
            border: '1px dashed var(--line2)'
          }}
        >
          <div style={{ fontSize: '36px', marginBottom: '8px' }}>📡</div>
          <div style={{ fontSize: '15px', color: '#fff', fontWeight: 700 }}>
            По заданным фильтрам передач не обнаружено
          </div>
          <div style={{ fontSize: '12px', color: 'var(--txt-dim)', marginTop: '4px', maxWidth: '420px', margin: '4px auto 14px auto' }}>
            Станьте первым, кто пошлет волну осознанности в этот канал!
          </div>
          <button
            type="button"
            onClick={() => setIsComposerOpen(true)}
            className="btn gold"
            style={{ fontSize: '12px', padding: '6px 16px' }}
          >
            ✨ Передать первое осознание
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {displayedPosts.map(post => {
            const freqInfo = FREQUENCY_PALETTES[post.authorFrequency] || FREQUENCY_PALETTES[528];
            const isExpanded = Boolean(expandedComments[post.id]);
            const myReactions = myReactedPosts[post.id] || [];

            return (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="panel"
                style={{
                  padding: '20px',
                  borderRadius: '14px',
                  background: 'linear-gradient(180deg, rgba(10, 20, 36, 0.95) 0%, rgba(6, 14, 26, 0.95) 100%)',
                  border: post.isFeatured ? '1px solid rgba(232, 180, 90, 0.6)' : '1px solid var(--line2)',
                  boxShadow: post.isFeatured ? '0 0 24px rgba(232, 180, 90, 0.15)' : 'none',
                  position: 'relative'
                }}
              >
                {/* Featured Ribbon if applicable */}
                {post.isFeatured && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '10.5px',
                      fontFamily: 'var(--font-mono)',
                      color: 'var(--gold)',
                      background: 'rgba(232, 180, 90, 0.12)',
                      padding: '2px 8px',
                      borderRadius: '10px',
                      border: '1px solid rgba(232, 180, 90, 0.3)'
                    }}
                  >
                    <Sparkles size={11} />
                    <span>Золотой Резонанс Поля</span>
                  </div>
                )}

                {/* Author Identity & Metadata Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px', flexWrap: 'wrap' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: `1px solid ${freqInfo.color}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px',
                      boxShadow: `0 0 12px ${freqInfo.color}33`
                    }}
                  >
                    {post.authorAvatar}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#fff' }}>
                        {post.authorPseudonym}
                      </span>
                      <span
                        style={{
                          fontSize: '10.5px',
                          color: freqInfo.color,
                          fontFamily: 'var(--font-mono)',
                          padding: '1px 6px',
                          borderRadius: '6px',
                          background: `${freqInfo.color}15`,
                          border: `1px solid ${freqInfo.color}33`
                        }}
                      >
                        {post.authorArchetype} · {post.authorFrequency} Гц
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                      <span>{new Date(post.timestamp).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</span>
                      <span>·</span>
                      <span>{post.planetaryPhase}</span>
                      {post.alignmentScore && (
                        <>
                          <span>·</span>
                          <span style={{ color: 'var(--gold)', fontWeight: 600 }}>
                            ◈ Score {post.alignmentScore}%
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Post Title */}
                <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', margin: '0 0 8px 0', lineHeight: 1.4 }}>
                  {post.title}
                </h3>

                {/* Achievement Highlight Badge if post is an achievement */}
                {post.achievementBadge && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      background: 'rgba(232, 180, 90, 0.08)',
                      border: '1px solid rgba(232, 180, 90, 0.3)',
                      marginBottom: '12px'
                    }}
                  >
                    <div style={{ fontSize: '24px' }}>{post.achievementBadge.icon}</div>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--gold)' }}>
                        {post.achievementBadge.title}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#cbd5e1' }}>
                        {post.achievementBadge.description}
                      </div>
                    </div>
                  </div>
                )}

                {/* MAC Card Insight Box if post is MAC */}
                {post.macCardInfo && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      background: 'rgba(180, 140, 232, 0.08)',
                      border: '1px solid rgba(180, 140, 232, 0.3)',
                      marginBottom: '12px'
                    }}
                  >
                    <div style={{ fontSize: '24px' }}>🎴</div>
                    <div>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#b48ce8' }}>
                        Карта: {post.macCardInfo.name} ({post.macCardInfo.archetype})
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#cbd5e1', fontStyle: 'italic', marginTop: '2px' }}>
                        «{post.macCardInfo.metaphor}»
                      </div>
                    </div>
                  </div>
                )}

                {/* Post Content Body */}
                <p style={{ fontSize: '13px', lineHeight: 1.6, color: '#e2e8f0', margin: '0 0 14px 0', whiteSpace: 'pre-line' }}>
                  {post.content}
                </p>

                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
                    {post.tags.map(t => (
                      <span
                        key={t}
                        onClick={() => setSelectedTag(t)}
                        style={{
                          fontSize: '10.5px',
                          color: 'var(--txt-dim)',
                          fontFamily: 'var(--font-mono)',
                          background: 'rgba(255, 255, 255, 0.04)',
                          padding: '2px 8px',
                          borderRadius: '8px',
                          cursor: 'pointer'
                        }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                {/* ----------------------------------------------------------- */}
                {/* 4.1 INTERACTIVE ENERGY REACTIONS RIBBON                     */}
                {/* ----------------------------------------------------------- */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                    paddingTop: '12px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.06)'
                  }}
                >
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {/* Reaction 1: Quanta Bless */}
                    <button
                      type="button"
                      onClick={() => handleReact(post.id, 'quantaBless')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '5px 10px',
                        borderRadius: '8px',
                        fontSize: '11.5px',
                        background: myReactions.includes('quantaBless') ? 'rgba(232, 180, 90, 0.25)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${myReactions.includes('quantaBless') ? 'var(--gold)' : 'var(--line2)'}`,
                        color: myReactions.includes('quantaBless') ? 'var(--gold)' : '#cbd5e1',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease'
                      }}
                      title="Послать Квант Блага"
                    >
                      <span>◈</span>
                      <span>Квант Блага</span>
                      <span style={{ fontWeight: 700, marginLeft: '2px' }}>{post.reactions.quantaBless}</span>
                    </button>

                    {/* Reaction 2: Coherence Pulse */}
                    <button
                      type="button"
                      onClick={() => handleReact(post.id, 'coherencePulse')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '5px 10px',
                        borderRadius: '8px',
                        fontSize: '11.5px',
                        background: myReactions.includes('coherencePulse') ? 'rgba(92, 214, 232, 0.25)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${myReactions.includes('coherencePulse') ? 'var(--cyan)' : 'var(--line2)'}`,
                        color: myReactions.includes('coherencePulse') ? 'var(--cyan)' : '#cbd5e1',
                        cursor: 'pointer'
                      }}
                      title="Импульс Когерентности"
                    >
                      <span>🌌</span>
                      <span>Когерентность</span>
                      <span style={{ fontWeight: 700, marginLeft: '2px' }}>{post.reactions.coherencePulse}</span>
                    </button>

                    {/* Reaction 3: Synchronicity Echo */}
                    <button
                      type="button"
                      onClick={() => handleReact(post.id, 'synchronicityEcho')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '5px 10px',
                        borderRadius: '8px',
                        fontSize: '11.5px',
                        background: myReactions.includes('synchronicityEcho') ? 'rgba(242, 120, 159, 0.25)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${myReactions.includes('synchronicityEcho') ? '#f2789f' : 'var(--line2)'}`,
                        color: myReactions.includes('synchronicityEcho') ? '#f2789f' : '#cbd5e1',
                        cursor: 'pointer'
                      }}
                      title="Эхо Синхронистичности (Чувствую то же самое)"
                    >
                      <span>✨</span>
                      <span>Синхрония</span>
                      <span style={{ fontWeight: 700, marginLeft: '2px' }}>{post.reactions.synchronicityEcho}</span>
                    </button>

                    {/* Reaction 4: Mirror of Truth */}
                    <button
                      type="button"
                      onClick={() => handleReact(post.id, 'mirrorTruth')}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '5px 10px',
                        borderRadius: '8px',
                        fontSize: '11.5px',
                        background: myReactions.includes('mirrorTruth') ? 'rgba(180, 140, 232, 0.25)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${myReactions.includes('mirrorTruth') ? '#b48ce8' : 'var(--line2)'}`,
                        color: myReactions.includes('mirrorTruth') ? '#b48ce8' : '#cbd5e1',
                        cursor: 'pointer'
                      }}
                      title="Зеркало Истины"
                    >
                      <span>🪞</span>
                      <span>Зеркало</span>
                      <span style={{ fontWeight: 700, marginLeft: '2px' }}>{post.reactions.mirrorTruth}</span>
                    </button>
                  </div>

                  {/* Toggle Echo Comments */}
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedComments(prev => ({ ...prev, [post.id]: !prev[post.id] }))
                    }
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      padding: '5px 10px',
                      borderRadius: '8px',
                      fontSize: '11.5px',
                      background: 'transparent',
                      border: '1px solid rgba(255,255,255,0.1)',
                      color: 'var(--txt-dim)',
                      cursor: 'pointer'
                    }}
                  >
                    <MessageSquare size={13} />
                    <span>Эхо-отклики ({post.comments.length})</span>
                    {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                  </button>
                </div>

                {/* ----------------------------------------------------------- */}
                {/* 4.2 EXPANDABLE ECHO COMMENTS / THREADS                      */}
                {/* ----------------------------------------------------------- */}
                {isExpanded && (
                  <div
                    style={{
                      marginTop: '14px',
                      paddingTop: '12px',
                      borderTop: '1px solid rgba(255,255,255,0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px'
                    }}
                  >
                    {post.comments.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {post.comments.map(c => (
                          <div
                            key={c.id}
                            style={{
                              padding: '8px 12px',
                              borderRadius: '8px',
                              background: 'rgba(0, 0, 0, 0.4)',
                              border: '1px solid rgba(255, 255, 255, 0.05)',
                              display: 'flex',
                              gap: '10px',
                              alignItems: 'flex-start'
                            }}
                          >
                            <span style={{ fontSize: '15px' }}>{c.authorAvatar}</span>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px' }}>
                                <span style={{ fontWeight: 700, color: '#e2e8f0' }}>{c.authorPseudonym}</span>
                                <span style={{ color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>
                                  · {new Date(c.timestamp).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p style={{ fontSize: '12px', color: '#cbd5e1', margin: '2px 0 0 0', lineHeight: 1.4 }}>
                                {c.text}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Quick Resonant Comment Composer */}
                    <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                      <input
                        type="text"
                        value={commentInputs[post.id] || ''}
                        onChange={e => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                        onKeyDown={e => {
                          if (e.key === 'Enter') handleAddComment(post.id);
                        }}
                        placeholder="Напишите анонимный квантовый отклик поддержки..."
                        style={{
                          flex: 1,
                          background: 'rgba(0, 0, 0, 0.6)',
                          border: '1px solid var(--line2)',
                          borderRadius: '8px',
                          color: '#fff',
                          padding: '6px 12px',
                          fontSize: '11.5px',
                          outline: 'none'
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => handleAddComment(post.id)}
                        className="btn btn-sm gold"
                        style={{ padding: '6px 12px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}
                      >
                        <Send size={12} />
                        <span>Послать</span>
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* 5. BROADCAST TRANSMISSION COMPOSER MODAL                    */}
      {/* ----------------------------------------------------------- */}
      <AnimatePresence>
        {isComposerOpen && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
              background: 'rgba(2, 6, 14, 0.85)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px'
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="panel"
              style={{
                width: '100%',
                maxWidth: '620px',
                borderRadius: '16px',
                background: 'linear-gradient(135deg, rgba(14, 26, 48, 0.98) 0%, rgba(6, 12, 24, 0.98) 100%)',
                border: '1px solid rgba(232, 180, 90, 0.4)',
                padding: '24px',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.7)',
                maxHeight: '90vh',
                overflowY: 'auto'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Sparkles size={18} color="var(--gold)" />
                  <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#fff', margin: 0 }}>
                    ✨ Передать в Квантовое Поле
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsComposerOpen(false)}
                  style={{ background: 'none', border: 'none', color: 'var(--txt-dim)', cursor: 'pointer' }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Composer Source Tabs */}
              <div style={{ display: 'flex', gap: '6px', marginBottom: '16px', flexWrap: 'wrap' }}>
                {[
                  { id: 'custom', label: '✍️ Своё Осознание' },
                  { id: 'journal', label: `📖 Из Дневника (${userJournalEntries.length})` },
                  { id: 'achievement', label: `🏆 Достижение (${userAchievements.length})` }
                ].map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setComposerMode(t.id as any)}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '8px',
                      fontSize: '11.5px',
                      fontWeight: composerMode === t.id ? 700 : 500,
                      background: composerMode === t.id ? 'rgba(232, 180, 90, 0.2)' : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${composerMode === t.id ? 'var(--gold)' : 'var(--line2)'}`,
                      color: composerMode === t.id ? 'var(--gold)' : 'var(--txt-dim)',
                      cursor: 'pointer'
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* If Journal selector mode */}
              {composerMode === 'journal' && userJournalEntries.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>Выберите запись для анонимной публикации:</div>
                  {userJournalEntries.map(e => (
                    <div
                      key={e.id}
                      onClick={() => handleFillFromJournal(e)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'rgba(0,0,0,0.5)',
                        border: '1px solid var(--line2)',
                        cursor: 'pointer',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#fff' }}>{e.title}</div>
                        <div style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>{e.dateFormatted}</div>
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--gold)' }}>Использовать →</span>
                    </div>
                  ))}
                </div>
              )}

              {/* If Achievement selector mode */}
              {composerMode === 'achievement' && userAchievements.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>Выберите полученное достижение для празднования в поле:</div>
                  {userAchievements.map((ach, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleFillFromAchievement(ach)}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: 'rgba(0,0,0,0.5)',
                        border: '1px solid var(--line2)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px'
                      }}
                    >
                      <span style={{ fontSize: '20px' }}>🏆</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--gold)' }}>{ach.title || 'Квантовое достижение'}</div>
                        <div style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>{ach.desc || 'Разблокировано'}</div>
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--gold)' }}>Поделиться →</span>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Title */}
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--txt-dim)', display: 'block', marginBottom: '4px', textTransform: 'uppercase' }}>
                    Заголовок передачи:
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                    placeholder="Например: Схлопывание сомнений в точке тишины..."
                    style={{
                      width: '100%',
                      background: 'rgba(0, 0, 0, 0.6)',
                      border: '1px solid var(--line2)',
                      borderRadius: '8px',
                      color: '#fff',
                      padding: '8px 12px',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                </div>

                {/* Content */}
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--txt-dim)', display: 'block', marginBottom: '4px', textTransform: 'uppercase' }}>
                    Суть озарения / практический инсайт:
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={newContent}
                    onChange={e => setNewContent(e.target.value)}
                    placeholder="Опишите ваше состояние, ключевой урок или победу. Ваш текст поможет сотням других операторов укрепить веру и сонастройку."
                    style={{
                      width: '100%',
                      background: 'rgba(0, 0, 0, 0.6)',
                      border: '1px solid var(--line2)',
                      borderRadius: '8px',
                      color: '#fff',
                      padding: '10px 12px',
                      fontSize: '12.5px',
                      lineHeight: 1.5,
                      outline: 'none'
                    }}
                  />
                </div>

                {/* Category & Tags */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--txt-dim)', display: 'block', marginBottom: '4px', textTransform: 'uppercase' }}>
                      Категория:
                    </label>
                    <select
                      value={newCategory}
                      onChange={e => setNewCategory(e.target.value)}
                      style={{
                        width: '100%',
                        background: 'rgba(0, 0, 0, 0.6)',
                        border: '1px solid var(--line2)',
                        borderRadius: '8px',
                        color: '#fff',
                        padding: '8px',
                        fontSize: '12px',
                        outline: 'none'
                      }}
                    >
                      <option value="reflection">✨ Осознание & Сонастройка</option>
                      <option value="achievement">🏆 Достижение / Победа</option>
                      <option value="insight">🔮 Прорыв & Эврика</option>
                      <option value="gratitude">🌱 Благодарность</option>
                      <option value="pranayama">💨 Дыхание & Тело</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--txt-dim)', display: 'block', marginBottom: '4px', textTransform: 'uppercase' }}>
                      Теги (через запятую):
                    </label>
                    <input
                      type="text"
                      value={newTagsInput}
                      onChange={e => setNewTagsInput(e.target.value)}
                      placeholder="#осознание, #вектор"
                      style={{
                        width: '100%',
                        background: 'rgba(0, 0, 0, 0.6)',
                        border: '1px solid var(--line2)',
                        borderRadius: '8px',
                        color: '#fff',
                        padding: '8px 12px',
                        fontSize: '12px',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>

                {/* Identity Preview in modal */}
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid rgba(255, 255, 255, 0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '11.5px'
                  }}
                >
                  <span style={{ color: 'var(--txt-dim)' }}>Будет опубликовано анонимно как:</span>
                  <span style={{ color: 'var(--gold)', fontWeight: 700 }}>
                    {myAvatar} {myPseudonym} ({myFrequency} Гц)
                  </span>
                </div>

                {/* Submit button */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setIsComposerOpen(false)}
                    className="btn btn-sm"
                    style={{ padding: '8px 16px' }}
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    disabled={isBroadcasting}
                    className="btn gold"
                    style={{ padding: '8px 20px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Radio size={14} className={isBroadcasting ? 'animate-spin' : ''} />
                    <span>{isBroadcasting ? 'Растворение в поле...' : '🚀 Отправить в Поле (+25 ◈)'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
