import React, { useState, useMemo, useEffect } from 'react';
import { 
  Award, Trophy, Flame, Zap, Sparkles, CheckCircle2, Lock, Gift, 
  ChevronRight, Info, X, Shield, Star, Clock, Heart, Compass, Moon, Sun, 
  Volume2, Share2, Filter, Calendar, Layers, Eye, RefreshCw, Copy, Check,
  SlidersHorizontal, ArrowUpDown, Disc, Music
} from 'lucide-react';
import { QuantumBreathBadge, BadgeCategory, BadgeTier } from '../types/breathingBadges';
import { 
  computeBreathingBadges, 
  claimBadgeReward, 
  claimAllUnlockedRewards,
  getClaimedBadges,
  getUnlockedTimestamps
} from '../utils/breathingBadgesEngine';
import { BreathLogEntry } from './BreathingHistory';
import { bioacousticEngine } from '../utils/quantumBioacoustics';

export interface RarityTierInfo {
  tier: BadgeTier;
  nameRu: string;
  rarityPercent: string;
  stars: number;
  frequency: number;
  frequencyName: string;
  color: string;
  borderColor: string;
  glowColor: string;
  bgGradient: string;
  badgeTagBg: string;
  auraText: string;
}

export const RARITY_TIERS: Record<BadgeTier, RarityTierInfo> = {
  diamond: {
    tier: 'diamond',
    nameRu: 'Мифический (Трансцендентный)',
    rarityPercent: '< 1% практиков',
    stars: 5,
    frequency: 963,
    frequencyName: 'Коронный Свет (Сахасрара)',
    color: '#5cd6e8',
    borderColor: '#e8b45a',
    glowColor: 'rgba(92, 214, 232, 0.85)',
    bgGradient: 'linear-gradient(135deg, rgba(20, 48, 70, 0.98) 0%, rgba(10, 22, 38, 1) 100%)',
    badgeTagBg: 'rgba(92, 214, 232, 0.2)',
    auraText: 'Высшее квантовое единство и абсолютная синхрония'
  },
  platinum: {
    tier: 'platinum',
    nameRu: 'Легендарный',
    rarityPercent: '~ 5% практиков',
    stars: 4,
    frequency: 741,
    frequencyName: 'Интуиция & Очищение (Вишудха)',
    color: '#d6bcfa',
    borderColor: '#b794f4',
    glowColor: 'rgba(183, 148, 244, 0.7)',
    bgGradient: 'linear-gradient(135deg, rgba(34, 18, 56, 0.95) 0%, rgba(18, 8, 32, 0.98) 100%)',
    badgeTagBg: 'rgba(214, 188, 250, 0.18)',
    auraText: 'Платиновая нерушимость поля и глубокая нейропластичность'
  },
  gold: {
    tier: 'gold',
    nameRu: 'Эпический',
    rarityPercent: '~ 15% практиков',
    stars: 3,
    frequency: 639,
    frequencyName: 'Сердечный Резонанс (Анахата)',
    color: '#ecc94b',
    borderColor: '#e8b45a',
    glowColor: 'rgba(232, 180, 90, 0.65)',
    bgGradient: 'linear-gradient(135deg, rgba(46, 34, 14, 0.95) 0%, rgba(22, 16, 6, 0.98) 100%)',
    badgeTagBg: 'rgba(236, 201, 75, 0.16)',
    auraText: 'Золотая гармония вариабельности ритма сердца и фокуса'
  },
  silver: {
    tier: 'silver',
    nameRu: 'Редкий',
    rarityPercent: '~ 28% практиков',
    stars: 2,
    frequency: 528,
    frequencyName: 'Золотая Частота ДНК (Анахата)',
    color: '#90cdf4',
    borderColor: '#63b3ed',
    glowColor: 'rgba(99, 179, 237, 0.5)',
    bgGradient: 'linear-gradient(135deg, rgba(16, 30, 56, 0.9) 0%, rgba(8, 16, 32, 0.95) 100%)',
    badgeTagBg: 'rgba(144, 205, 244, 0.15)',
    auraText: 'Устойчивая активация парасимпатического контура'
  },
  bronze: {
    tier: 'bronze',
    nameRu: 'Обычный (Базовый)',
    rarityPercent: '~ 51% практиков',
    stars: 1,
    frequency: 432,
    frequencyName: 'Природный Строй Верди',
    color: '#f6ad55',
    borderColor: '#4fd1c5',
    glowColor: 'rgba(79, 209, 197, 0.45)',
    bgGradient: 'linear-gradient(135deg, rgba(14, 34, 48, 0.9) 0%, rgba(7, 20, 32, 0.95) 100%)',
    badgeTagBg: 'rgba(246, 173, 85, 0.15)',
    auraText: 'Первичное пробуждение осознанного пранического дыхания'
  }
};

export type GallerySortOption = 'date_desc' | 'date_asc' | 'rarity_desc' | 'xp_desc' | 'name';

interface BreathingBadgesGalleryProps {
  logs?: BreathLogEntry[];
  currentStreak?: number;
  longestStreak?: number;
  onRefreshNeeded?: () => void;
  className?: string;
}

export const BreathingBadgesGallery: React.FC<BreathingBadgesGalleryProps> = ({
  logs: propsLogs,
  currentStreak: propsCurrentStreak,
  longestStreak: propsLongestStreak,
  onRefreshNeeded,
  className
}) => {
  const [selectedBadge, setSelectedBadge] = useState<QuantumBreathBadge | null>(null);
  const [activeTierFilter, setActiveTierFilter] = useState<'all' | BadgeTier>('all');
  const [showOnlyUnlocked, setShowOnlyUnlocked] = useState<boolean>(true);
  const [sortBy, setSortBy] = useState<GallerySortOption>('date_desc');
  const [isPlayingSound, setIsPlayingSound] = useState<boolean>(false);
  const [showCertificateModal, setShowCertificateModal] = useState<boolean>(false);
  const [copiedCertificate, setCopiedCertificate] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Sync with global events
  useEffect(() => {
    const handleUpdate = () => {
      setRefreshTrigger(prev => prev + 1);
    };

    window.addEventListener('storage', handleUpdate);
    window.addEventListener('quantum:breathLogAdded', handleUpdate);
    window.addEventListener('quantum:stateChanged', handleUpdate);
    window.addEventListener('quantum:badgeClaimed', handleUpdate);

    return () => {
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('quantum:breathLogAdded', handleUpdate);
      window.removeEventListener('quantum:stateChanged', handleUpdate);
      window.removeEventListener('quantum:badgeClaimed', handleUpdate);
    };
  }, []);

  // Compute live badges data
  const { badges, summary } = useMemo(() => {
    let effectiveLogs: BreathLogEntry[] = propsLogs || [];
    if (!propsLogs) {
      try {
        const raw = localStorage.getItem('qb_breath_history_logs');
        if (raw) effectiveLogs = JSON.parse(raw);
      } catch (_) {}
    }

    let calculatedCurrentStreak = propsCurrentStreak;
    let calculatedLongestStreak = propsLongestStreak;

    if (calculatedCurrentStreak === undefined || calculatedLongestStreak === undefined) {
      const dailyMap: Record<string, number> = {};
      effectiveLogs.forEach(l => {
        const key = (l.timestamp || '').slice(0, 10);
        if (key) dailyMap[key] = (dailyMap[key] || 0) + (l.durationSeconds || 0);
      });

      const today = new Date();
      const todayStr = today.toISOString().slice(0, 10);
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().slice(0, 10);

      const doneToday = Boolean(dailyMap[todayStr]);
      const doneYesterday = Boolean(dailyMap[yesterdayStr]);

      let streak = 0;
      let checkDate = new Date(today);
      if (!doneToday && doneYesterday) {
        checkDate = yesterday;
      }

      if (doneToday || doneYesterday) {
        while (true) {
          const k = checkDate.toISOString().slice(0, 10);
          if (dailyMap[k]) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
          } else {
            break;
          }
        }
      }

      const allDays = Object.keys(dailyMap).sort();
      let maxStreak = 0;
      let tempStreak = 0;
      let prevTime: number | null = null;
      allDays.forEach(dayStr => {
        const t = new Date(dayStr).getTime();
        if (prevTime === null) tempStreak = 1;
        else {
          const diff = Math.round((t - prevTime) / (1000 * 60 * 60 * 24));
          if (diff === 1) tempStreak++;
          else if (diff > 1) tempStreak = 1;
        }
        prevTime = t;
        if (tempStreak > maxStreak) maxStreak = tempStreak;
      });

      calculatedCurrentStreak = streak;
      calculatedLongestStreak = Math.max(maxStreak, streak);
    }

    return computeBreathingBadges(effectiveLogs, calculatedCurrentStreak, calculatedLongestStreak);
  }, [propsLogs, propsCurrentStreak, propsLongestStreak, refreshTrigger]);

  const unlockedBadges = useMemo(() => badges.filter(b => b.isUnlocked), [badges]);

  // Set default selected badge to highest unlocked tier or first unlocked badge
  useEffect(() => {
    if (!selectedBadge && badges.length > 0) {
      const unlocked = badges.filter(b => b.isUnlocked);
      if (unlocked.length > 0) {
        // Pick the rarest unlocked badge
        const tierRank: Record<BadgeTier, number> = { diamond: 5, platinum: 4, gold: 3, silver: 2, bronze: 1 };
        const sorted = [...unlocked].sort((a, b) => tierRank[b.tier] - tierRank[a.tier]);
        setSelectedBadge(sorted[0]);
      } else {
        setSelectedBadge(badges[0]);
      }
    }
  }, [badges, selectedBadge]);

  // Rarity count breakdown
  const rarityCounts = useMemo(() => {
    const counts: Record<BadgeTier, { total: number; unlocked: number }> = {
      diamond: { total: 0, unlocked: 0 },
      platinum: { total: 0, unlocked: 0 },
      gold: { total: 0, unlocked: 0 },
      silver: { total: 0, unlocked: 0 },
      bronze: { total: 0, unlocked: 0 }
    };

    badges.forEach(b => {
      counts[b.tier].total++;
      if (b.isUnlocked) counts[b.tier].unlocked++;
    });

    return counts;
  }, [badges]);

  // Filter and sort gallery items
  const galleryItems = useMemo(() => {
    let result = badges;

    if (showOnlyUnlocked) {
      result = result.filter(b => b.isUnlocked);
    }

    if (activeTierFilter !== 'all') {
      result = result.filter(b => b.tier === activeTierFilter);
    }

    const tierWeight: Record<BadgeTier, number> = { diamond: 5, platinum: 4, gold: 3, silver: 2, bronze: 1 };

    return [...result].sort((a, b) => {
      switch (sortBy) {
        case 'date_desc': {
          const tA = a.unlockedAt ? new Date(a.unlockedAt).getTime() : 0;
          const tB = b.unlockedAt ? new Date(b.unlockedAt).getTime() : 0;
          if (tA !== tB) return tB - tA;
          return tierWeight[b.tier] - tierWeight[a.tier];
        }
        case 'date_asc': {
          const tA = a.unlockedAt ? new Date(a.unlockedAt).getTime() : Number.MAX_SAFE_INTEGER;
          const tB = b.unlockedAt ? new Date(b.unlockedAt).getTime() : Number.MAX_SAFE_INTEGER;
          return tA - tB;
        }
        case 'rarity_desc':
          if (tierWeight[b.tier] !== tierWeight[a.tier]) {
            return tierWeight[b.tier] - tierWeight[a.tier];
          }
          return b.xpReward - a.xpReward;
        case 'xp_desc':
          return b.xpReward - a.xpReward;
        case 'name':
          return a.name.localeCompare(b.name, 'ru');
        default:
          return 0;
      }
    });
  }, [badges, showOnlyUnlocked, activeTierFilter, sortBy]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleClaim = (e: React.MouseEvent, badge: QuantumBreathBadge) => {
    e.stopPropagation();
    if (!badge.isUnlocked || badge.isClaimed) return;

    const success = claimBadgeReward(badge);
    if (success) {
      showToast(`✨ Награда ${badge.name} получена: +${badge.xpReward} QXP!`);
      setRefreshTrigger(prev => prev + 1);
      if (onRefreshNeeded) onRefreshNeeded();
    }
  };

  const playBadgeFrequency = (tier: BadgeTier) => {
    try {
      const rarity = RARITY_TIERS[tier];
      setIsPlayingSound(true);
      bioacousticEngine.playSingingBowl(rarity.frequency);
      setTimeout(() => setIsPlayingSound(false), 2400);
    } catch (_) {
      setIsPlayingSound(false);
    }
  };

  const formatDateRu = (isoString?: string): { formatted: string; relative: string } => {
    if (!isoString) return { formatted: 'Не зафиксировано', relative: 'Недавно' };
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffMins = Math.floor(diffMs / (1000 * 60));

      let relative = 'только что';
      if (diffDays > 0) {
        relative = `${diffDays} дн. назад`;
      } else if (diffHours > 0) {
        relative = `${diffHours} ч. назад`;
      } else if (diffMins > 0) {
        relative = `${diffMins} мин назад`;
      }

      const options: Intl.DateTimeFormatOptions = { 
        day: '2-digit', 
        month: 'long', 
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      };
      const formatted = date.toLocaleDateString('ru-RU', options);
      return { formatted, relative };
    } catch {
      return { formatted: isoString, relative: '' };
    }
  };

  const copyBadgeCertificate = (badge: QuantumBreathBadge) => {
    const rarity = RARITY_TIERS[badge.tier];
    const { formatted } = formatDateRu(badge.unlockedAt);
    const hash = `QB-${badge.id.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const text = `⚜️ КВАНТОВЫЙ СЕРТИФИКАТ ДЫХАТЕЛЬНОГО ДОСТИЖЕНИЯ ⚜️
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🏆 Артефакт: ${badge.name} (${badge.icon})
💎 Ранг Редкости: ${rarity.nameRu} [${'★'.repeat(rarity.stars)}${'☆'.repeat(5 - rarity.stars)}]
📊 Редкость в квантовом поле: ${rarity.rarityPercent}
📅 Дата инициации: ${formatted}
⚡ Потенциал Праны: +${badge.xpReward} QXP
🎵 Сакральная частота: ${rarity.frequency} Гц (${rarity.frequencyName})
📜 Значение: ${badge.fullDesc}
🧬 Эффект: ${badge.benefitRu}
🔒 Цифровая подпись: ${hash}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
QuantumBless | Практика Осознанного Дыхания`;

    navigator.clipboard.writeText(text).then(() => {
      setCopiedCertificate(true);
      showToast('📋 Сертификат скопирован в буфер обмена!');
      setTimeout(() => setCopiedCertificate(false), 2500);
    });
  };

  const activeRarity = selectedBadge ? RARITY_TIERS[selectedBadge.tier] : RARITY_TIERS.bronze;
  const activeDate = selectedBadge?.unlockedAt ? formatDateRu(selectedBadge.unlockedAt) : null;

  return (
    <div 
      className={`breathing-badges-gallery-container panel ${className || ''}`}
      id="breathingBadgesGallery"
      style={{
        marginTop: '20px',
        padding: '24px 22px',
        borderRadius: '16px',
        background: 'linear-gradient(135deg, rgba(12, 20, 38, 0.98) 0%, rgba(6, 12, 24, 0.99) 100%)',
        border: '1.5px solid rgba(232, 180, 90, 0.35)',
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div
          style={{
            position: 'absolute',
            top: '12px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, #e8b45a, #5cd6e8)',
            color: '#08101c',
            fontWeight: 800,
            fontSize: '12px',
            padding: '7px 20px',
            borderRadius: '24px',
            boxShadow: '0 6px 24px rgba(0, 0, 0, 0.6)',
            zIndex: 60,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <Sparkles size={15} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* GALLERY TOP HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '20px', borderBottom: '1px solid rgba(232, 180, 90, 0.2)', paddingBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div 
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, rgba(232, 180, 90, 0.3) 0%, rgba(92, 214, 232, 0.25) 100%)',
              border: '2px solid rgba(232, 180, 90, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '26px',
              boxShadow: '0 0 20px rgba(232, 180, 90, 0.3)'
            }}
          >
            🏛️
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--gold)', margin: 0, letterSpacing: '0.3px' }}>
                Галерея Собранных Квантовых Бейджей
              </h3>
              <span 
                className="badge" 
                style={{ 
                  fontSize: '10.5px', 
                  padding: '3px 10px', 
                  background: 'rgba(232, 180, 90, 0.15)', 
                  color: 'var(--gold2)', 
                  border: '1px solid rgba(232, 180, 90, 0.4)',
                  fontWeight: 700
                }}
              >
                {unlockedBadges.length} из {badges.length} АРТЕФАКТОВ
              </span>
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(230, 235, 245, 0.75)', marginTop: '3px' }}>
              Хранилище сакральных достижений осознанности, точные даты посвящения и уровни редкости
            </div>
          </div>
        </div>

        {/* Global Action Tools */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {summary.unclaimedRewardsCount > 0 && (
            <button
              type="button"
              onClick={() => {
                const total = claimAllUnlockedRewards(badges);
                if (total > 0) {
                  showToast(`🎉 Собраны все награды: +${total} QXP!`);
                  setRefreshTrigger(prev => prev + 1);
                  if (onRefreshNeeded) onRefreshNeeded();
                }
              }}
              className="btn gold"
              style={{
                fontSize: '11.5px',
                padding: '6px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                animation: 'pulse 2s infinite'
              }}
            >
              <Gift size={14} />
              <span>Забрать награды ({summary.unclaimedRewardsCount})</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowOnlyUnlocked(!showOnlyUnlocked)}
            className={`btn ${showOnlyUnlocked ? 'gold' : ''}`}
            style={{
              fontSize: '11.5px',
              padding: '6px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: showOnlyUnlocked ? 'rgba(232, 180, 90, 0.2)' : 'rgba(255,255,255,0.05)',
              borderColor: showOnlyUnlocked ? 'var(--gold)' : 'rgba(255,255,255,0.15)'
            }}
            title={showOnlyUnlocked ? 'Показать все артефакты (включая закрытые)' : 'Показать только открытые бейджи'}
          >
            <Eye size={13} />
            <span>{showOnlyUnlocked ? 'Собранные' : 'Все артефакты'}</span>
          </button>
        </div>
      </div>

      {/* RARITY DISTRIBUTION STATS BAR */}
      <div 
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '8px',
          marginBottom: '20px'
        }}
      >
        {(['diamond', 'platinum', 'gold', 'silver', 'bronze'] as BadgeTier[]).map((tierKey) => {
          const tier = RARITY_TIERS[tierKey];
          const stat = rarityCounts[tierKey];
          const isActive = activeTierFilter === tierKey;

          return (
            <div
              key={tierKey}
              onClick={() => setActiveTierFilter(isActive ? 'all' : tierKey)}
              style={{
                padding: '9px 12px',
                borderRadius: '10px',
                background: isActive ? tier.bgGradient : 'rgba(255, 255, 255, 0.025)',
                border: `1.5px solid ${isActive ? tier.borderColor : 'rgba(255, 255, 255, 0.08)'}`,
                boxShadow: isActive ? `0 0 16px ${tier.glowColor}` : 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px'
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.borderColor = tier.color;
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: tier.color, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>{tierKey === 'diamond' ? '💎' : tierKey === 'platinum' ? '🪷' : tierKey === 'gold' ? '🏆' : tierKey === 'silver' ? '✨' : '🌱'}</span>
                  <span>{tierKey === 'diamond' ? 'Мифические' : tierKey === 'platinum' ? 'Легендарные' : tierKey === 'gold' ? 'Эпические' : tierKey === 'silver' ? 'Редкие' : 'Обычные'}</span>
                </span>
                <span style={{ fontSize: '9px', color: 'rgba(230,235,245,0.5)', fontFamily: 'monospace' }}>
                  {'★'.repeat(tier.stars)}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: '2px' }}>
                <span style={{ fontSize: '15px', fontWeight: 800, color: stat.unlocked > 0 ? '#fff' : 'rgba(230,235,245,0.4)' }}>
                  {stat.unlocked} <span style={{ fontSize: '10px', color: 'rgba(230,235,245,0.5)', fontWeight: 400 }}>/ {stat.total}</span>
                </span>
                <span style={{ fontSize: '9.5px', color: tier.color, opacity: 0.9 }}>
                  {tier.rarityPercent}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* SPOTLIGHT SHOWCASE PEDESTAL (SELECTED BADGE) */}
      {selectedBadge && (
        <div
          style={{
            marginBottom: '24px',
            padding: '20px',
            borderRadius: '14px',
            background: selectedBadge.isUnlocked ? activeRarity.bgGradient : 'rgba(20, 26, 42, 0.9)',
            border: `2px solid ${selectedBadge.isUnlocked ? activeRarity.borderColor : 'rgba(255, 255, 255, 0.15)'}`,
            boxShadow: selectedBadge.isUnlocked ? `0 8px 32px ${activeRarity.glowColor}` : 'none',
            position: 'relative',
            display: 'grid',
            gridTemplateColumns: 'minmax(200px, 260px) 1fr',
            gap: '24px',
            alignItems: 'center'
          }}
        >
          {/* Left: 3D Holographic Pedestal & Audio Pulse */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
            <div 
              style={{
                position: 'relative',
                width: '120px',
                height: '120px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '12px'
              }}
            >
              {/* Rotating Sacred Halo */}
              <div 
                style={{
                  position: 'absolute',
                  inset: '-10px',
                  borderRadius: '50%',
                  border: `1.5px dashed ${selectedBadge.isUnlocked ? activeRarity.borderColor : 'rgba(255,255,255,0.2)'}`,
                  animation: 'spin 24s linear infinite',
                  opacity: selectedBadge.isUnlocked ? 0.7 : 0.2
                }}
              />
              <div 
                style={{
                  position: 'absolute',
                  inset: '0px',
                  borderRadius: '24px',
                  background: selectedBadge.isUnlocked ? 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, transparent 70%)' : 'rgba(0,0,0,0.3)',
                  boxShadow: selectedBadge.isUnlocked ? `0 0 30px ${activeRarity.glowColor}` : 'none'
                }}
              />
              
              {/* Badge Icon Emblem */}
              <div 
                style={{
                  fontSize: '52px',
                  zIndex: 2,
                  filter: selectedBadge.isUnlocked ? 'drop-shadow(0 4px 12px rgba(0,0,0,0.5))' : 'grayscale(100%) opacity(0.4)',
                  transform: 'scale(1)',
                  transition: 'transform 0.3s ease'
                }}
              >
                {selectedBadge.isUnlocked ? selectedBadge.icon : '🔒'}
              </div>
            </div>

            {/* Stars & Rarity Badge */}
            <div style={{ display: 'flex', gap: '2px', color: activeRarity.color, fontSize: '13px', marginBottom: '4px' }}>
              {'★'.repeat(activeRarity.stars)}
              {'☆'.repeat(5 - activeRarity.stars)}
            </div>
            <span 
              style={{
                fontSize: '10px',
                fontWeight: 700,
                padding: '2px 10px',
                borderRadius: '6px',
                background: activeRarity.badgeTagBg,
                border: `1px solid ${activeRarity.borderColor}`,
                color: activeRarity.color,
                letterSpacing: '0.3px',
                marginBottom: '8px'
              }}
            >
              {activeRarity.nameRu}
            </span>

            {/* Harmonic Frequency Audio CTA */}
            <button
              type="button"
              onClick={() => playBadgeFrequency(selectedBadge.tier)}
              className="btn"
              disabled={isPlayingSound}
              style={{
                fontSize: '11px',
                padding: '4px 12px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: 'rgba(0, 0, 0, 0.4)',
                borderColor: activeRarity.color,
                color: activeRarity.color
              }}
              title="Воспроизвести гармоническую частоту биоакустики для этого ранга"
            >
              <Volume2 size={12} className={isPlayingSound ? 'spin' : ''} />
              <span>{isPlayingSound ? 'Звучание...' : `${activeRarity.frequency} Гц Резонанс`}</span>
            </button>
          </div>

          {/* Right: Detailed Badge Inscription, Date & Neuro Benefits */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px', marginBottom: '8px' }}>
              <div>
                <h4 style={{ fontSize: '19px', fontWeight: 800, color: '#fff', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>{selectedBadge.name}</span>
                  {selectedBadge.isUnlocked && (
                    <CheckCircle2 size={18} color="#48bb78" />
                  )}
                </h4>
                <div style={{ fontSize: '12px', color: 'rgba(230, 235, 245, 0.75)', marginTop: '2px' }}>
                  {selectedBadge.shortDesc}
                </div>
              </div>

              {/* Reward Prana / XP Tag */}
              <div 
                style={{
                  fontSize: '12px',
                  fontWeight: 800,
                  color: 'var(--gold2)',
                  fontFamily: 'JetBrains Mono, monospace',
                  background: 'rgba(232, 180, 90, 0.15)',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  border: '1px solid rgba(232, 180, 90, 0.4)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Zap size={13} color="#ecc94b" />
                <span>+{selectedBadge.xpReward} QXP</span>
              </div>
            </div>

            {/* Achievement Date & Time Details (Key Requirement) */}
            <div 
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '10px',
                padding: '10px 14px',
                borderRadius: '10px',
                background: 'rgba(0, 0, 0, 0.35)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                marginBottom: '12px'
              }}
            >
              {/* Date Block */}
              <div>
                <div style={{ fontSize: '10px', color: 'var(--gold2)', display: 'flex', alignItems: 'center', gap: '5px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                  <Calendar size={11} />
                  <span>Дата посвящения:</span>
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: selectedBadge.isUnlocked ? '#fff' : 'rgba(230,235,245,0.4)', marginTop: '2px' }}>
                  {selectedBadge.isUnlocked && activeDate ? activeDate.formatted : 'Еще не разблокировано'}
                </div>
                {selectedBadge.isUnlocked && activeDate && (
                  <div style={{ fontSize: '10px', color: activeRarity.color, marginTop: '1px' }}>
                    Зафиксировано в квантовом поле ({activeDate.relative})
                  </div>
                )}
              </div>

              {/* Rarity Block */}
              <div>
                <div style={{ fontSize: '10px', color: 'var(--gold2)', display: 'flex', alignItems: 'center', gap: '5px', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                  <Shield size={11} />
                  <span>Уровень Редкости:</span>
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: activeRarity.color, marginTop: '2px' }}>
                  {activeRarity.nameRu} ({activeRarity.rarityPercent})
                </div>
                <div style={{ fontSize: '10px', color: 'rgba(230,235,245,0.6)', marginTop: '1px' }}>
                  {activeRarity.auraText}
                </div>
              </div>
            </div>

            {/* Sacred Meaning & Neurological Impact */}
            <div style={{ fontSize: '12px', color: 'rgba(230, 235, 245, 0.85)', lineHeight: 1.5, marginBottom: '14px' }}>
              <div style={{ marginBottom: '6px' }}>
                <b style={{ color: 'var(--gold2)' }}>Сакральный смысл: </b>
                {selectedBadge.fullDesc}
              </div>
              <div style={{ color: '#4fd1c5' }}>
                <b>Нейрофизиология: </b>
                {selectedBadge.benefitRu}
              </div>
            </div>

            {/* Bottom Showcase Actions */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              {selectedBadge.isUnlocked ? (
                <>
                  {selectedBadge.isClaimed ? (
                    <span style={{ fontSize: '11.5px', color: '#48bb78', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '5px', padding: '6px 12px', background: 'rgba(72,187,120,0.12)', borderRadius: '8px', border: '1px solid rgba(72,187,120,0.3)' }}>
                      <Check size={14} />
                      <span>Награда +{selectedBadge.xpReward} QXP начислена</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => handleClaim(e, selectedBadge)}
                      className="btn gold"
                      style={{ fontSize: '12px', padding: '6px 16px', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700 }}
                    >
                      <Gift size={13} />
                      <span>Забрать награду (+{selectedBadge.xpReward} QXP)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => copyBadgeCertificate(selectedBadge)}
                    className="btn"
                    style={{ fontSize: '11.5px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px' }}
                    title="Скопировать сертификат подлинности артефакта"
                  >
                    {copiedCertificate ? <Check size={13} color="#48bb78" /> : <Copy size={13} />}
                    <span>{copiedCertificate ? 'Скопировано!' : 'Копировать Сертификат'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowCertificateModal(true)}
                    className="btn"
                    style={{ fontSize: '11.5px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px', borderColor: 'rgba(232, 180, 90, 0.4)', color: 'var(--gold2)' }}
                  >
                    <Share2 size={13} />
                    <span>Показать Сертификат</span>
                  </button>
                </>
              ) : (
                <div style={{ fontSize: '11.5px', color: 'rgba(230, 235, 245, 0.55)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Lock size={13} />
                  <span>Прогресс: {selectedBadge.currentValue} / {selectedBadge.targetValue} {selectedBadge.unit} (осталось {Math.max(0, selectedBadge.targetValue - selectedBadge.currentValue)} {selectedBadge.unit})</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FILTER & SORT TOOLBAR */}
      <div 
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '16px',
          paddingBottom: '12px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }}
      >
        {/* Left: Tier Tabs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          <button
            type="button"
            onClick={() => setActiveTierFilter('all')}
            className={`chip ${activeTierFilter === 'all' ? 'active' : ''}`}
            style={{ fontSize: '11px', padding: '4px 10px' }}
          >
            Все Ранги ({showOnlyUnlocked ? unlockedBadges.length : badges.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTierFilter('diamond')}
            className={`chip ${activeTierFilter === 'diamond' ? 'active' : ''}`}
            style={{ fontSize: '11px', padding: '4px 10px', color: '#5cd6e8' }}
          >
            💎 Мифические ({rarityCounts.diamond.unlocked}{!showOnlyUnlocked ? `/${rarityCounts.diamond.total}` : ''})
          </button>
          <button
            type="button"
            onClick={() => setActiveTierFilter('platinum')}
            className={`chip ${activeTierFilter === 'platinum' ? 'active' : ''}`}
            style={{ fontSize: '11px', padding: '4px 10px', color: '#d6bcfa' }}
          >
            🪷 Легендарные ({rarityCounts.platinum.unlocked}{!showOnlyUnlocked ? `/${rarityCounts.platinum.total}` : ''})
          </button>
          <button
            type="button"
            onClick={() => setActiveTierFilter('gold')}
            className={`chip ${activeTierFilter === 'gold' ? 'active' : ''}`}
            style={{ fontSize: '11px', padding: '4px 10px', color: '#ecc94b' }}
          >
            🏆 Эпические ({rarityCounts.gold.unlocked}{!showOnlyUnlocked ? `/${rarityCounts.gold.total}` : ''})
          </button>
          <button
            type="button"
            onClick={() => setActiveTierFilter('silver')}
            className={`chip ${activeTierFilter === 'silver' ? 'active' : ''}`}
            style={{ fontSize: '11px', padding: '4px 10px', color: '#90cdf4' }}
          >
            ✨ Редкие ({rarityCounts.silver.unlocked}{!showOnlyUnlocked ? `/${rarityCounts.silver.total}` : ''})
          </button>
          <button
            type="button"
            onClick={() => setActiveTierFilter('bronze')}
            className={`chip ${activeTierFilter === 'bronze' ? 'active' : ''}`}
            style={{ fontSize: '11px', padding: '4px 10px', color: '#f6ad55' }}
          >
            🌱 Обычные ({rarityCounts.bronze.unlocked}{!showOnlyUnlocked ? `/${rarityCounts.bronze.total}` : ''})
          </button>
        </div>

        {/* Right: Sort Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '11px', color: 'rgba(230, 235, 245, 0.65)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ArrowUpDown size={12} />
            <span>Сортировка:</span>
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as GallerySortOption)}
            className="input"
            style={{
              fontSize: '11px',
              padding: '3px 8px',
              height: '28px',
              background: 'rgba(0, 0, 0, 0.45)',
              color: 'var(--txt)',
              border: '1px solid rgba(255, 255, 255, 0.12)'
            }}
          >
            <option value="date_desc">📅 Сначала новые (по дате)</option>
            <option value="date_asc">⌛ Хронология (с первых)</option>
            <option value="rarity_desc">💎 По редкости (высшие)</option>
            <option value="xp_desc">⚡ По Пране (QXP)</option>
            <option value="name">🔤 По названию (А-Я)</option>
          </select>
        </div>
      </div>

      {/* GALLERY GRID */}
      {galleryItems.length === 0 ? (
        <div
          style={{
            padding: '36px 20px',
            textAlign: 'center',
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px dashed rgba(255, 255, 255, 0.12)'
          }}
        >
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔒</div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--gold2)' }}>
            В этой категории пока нет собранных бейджей
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(230, 235, 245, 0.6)', marginTop: '4px', maxWidth: '400px', margin: '4px auto 14px auto' }}>
            Продолжайте ежедневную практику дыхания, чтобы открыть редкие и мифические сакральные артефакты.
          </div>
          <button
            type="button"
            onClick={() => setShowOnlyUnlocked(false)}
            className="btn"
            style={{ fontSize: '11.5px', padding: '6px 14px' }}
          >
            Показать все артефакты и условия разблокировки
          </button>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))',
            gap: '12px'
          }}
        >
          {galleryItems.map((badge) => {
            const rarity = RARITY_TIERS[badge.tier];
            const isSelected = selectedBadge?.id === badge.id;
            const dateInfo = badge.unlockedAt ? formatDateRu(badge.unlockedAt) : null;

            return (
              <div
                key={badge.id}
                onClick={() => setSelectedBadge(badge)}
                style={{
                  padding: '14px',
                  borderRadius: '12px',
                  background: badge.isUnlocked ? rarity.bgGradient : 'rgba(255, 255, 255, 0.02)',
                  border: isSelected 
                    ? `2px solid #fff` 
                    : badge.isUnlocked 
                    ? `1.5px solid ${rarity.borderColor}` 
                    : '1px solid rgba(255, 255, 255, 0.08)',
                  boxShadow: isSelected 
                    ? `0 0 20px #fff, 0 4px 16px ${rarity.glowColor}` 
                    : badge.isUnlocked 
                    ? `0 4px 14px ${rarity.glowColor}` 
                    : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  opacity: badge.isUnlocked ? 1 : 0.65
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  if (!badge.isUnlocked) e.currentTarget.style.opacity = '0.85';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  if (!badge.isUnlocked) e.currentTarget.style.opacity = '0.65';
                }}
              >
                {/* Card Top: Icon & Stars */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    {/* Emblem */}
                    <div 
                      style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '10px',
                        background: badge.isUnlocked ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.3)',
                        border: `1px solid ${badge.isUnlocked ? rarity.borderColor : 'rgba(255, 255, 255, 0.1)'}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '22px',
                        boxShadow: badge.isUnlocked ? `0 0 10px ${rarity.glowColor}` : 'none'
                      }}
                    >
                      {badge.isUnlocked ? badge.icon : '🔒'}
                    </div>

                    {/* Stars and XP */}
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '10px', color: rarity.color, lineHeight: 1 }}>
                        {'★'.repeat(rarity.stars)}
                      </div>
                      <div style={{ fontSize: '9.5px', fontWeight: 700, color: 'var(--gold2)', marginTop: '3px', fontFamily: 'JetBrains Mono, monospace' }}>
                        +{badge.xpReward} XP
                      </div>
                    </div>
                  </div>

                  {/* Title & Tier */}
                  <div style={{ fontSize: '13px', fontWeight: 700, color: badge.isUnlocked ? '#fff' : 'rgba(230, 235, 245, 0.75)', marginBottom: '2px' }}>
                    {badge.name}
                  </div>
                  <div style={{ fontSize: '9.5px', color: rarity.color, fontWeight: 600, marginBottom: '6px' }}>
                    {rarity.nameRu}
                  </div>
                </div>

                {/* Card Bottom: Achievement Date & Status */}
                <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '8px', marginTop: '6px' }}>
                  {badge.isUnlocked ? (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontSize: '9.5px', color: 'rgba(230, 235, 245, 0.7)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Calendar size={10} color={rarity.color} />
                        <span>{dateInfo ? dateInfo.relative : 'Получено'}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {badge.isClaimed ? (
                          <span style={{ fontSize: '9px', color: '#48bb78', fontWeight: 700 }}>✓ Забрано</span>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => handleClaim(e, badge)}
                            style={{
                              fontSize: '9px',
                              fontWeight: 700,
                              padding: '1px 6px',
                              borderRadius: '4px',
                              background: 'var(--gold)',
                              color: '#08101c',
                              border: 'none',
                              cursor: 'pointer'
                            }}
                          >
                            Забрать
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div style={{ fontSize: '9.5px', color: 'rgba(230, 235, 245, 0.45)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Lock size={10} />
                      <span>{badge.currentValue} / {badge.targetValue} {badge.unit}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FULL CERTIFICATE MODAL */}
      {showCertificateModal && selectedBadge && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.82)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 120,
            padding: '16px'
          }}
          onClick={() => setShowCertificateModal(false)}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '520px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, rgba(16, 26, 48, 0.99) 0%, rgba(8, 14, 28, 1) 100%)',
              border: `2px solid ${activeRarity.borderColor}`,
              boxShadow: `0 24px 64px rgba(0, 0, 0, 0.8), 0 0 40px ${activeRarity.glowColor}`,
              padding: '28px',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <button
              type="button"
              onClick={() => setShowCertificateModal(false)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: 'none',
                borderRadius: '50%',
                width: '30px',
                height: '30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--txt)',
                cursor: 'pointer'
              }}
            >
              <X size={16} />
            </button>

            {/* Certificate Sacred Frame */}
            <div 
              style={{
                border: '1.5px solid rgba(232, 180, 90, 0.4)',
                borderRadius: '14px',
                padding: '20px',
                textAlign: 'center',
                position: 'relative',
                background: 'radial-gradient(circle at center, rgba(232, 180, 90, 0.06) 0%, transparent 80%)'
              }}
            >
              {/* Header Inscription */}
              <div style={{ fontSize: '11px', letterSpacing: '2px', color: 'var(--gold2)', textTransform: 'uppercase', marginBottom: '6px' }}>
                ⚜️ QuantumBless Consciousness Field ⚜️
              </div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--gold)', marginBottom: '14px' }}>
                СЕРТИФИКАТ ДЫХАТЕЛЬНОЙ ИНИЦИАЦИИ
              </div>

              {/* Central Emblem */}
              <div 
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '20px',
                  background: activeRarity.bgGradient,
                  border: `2px solid ${activeRarity.borderColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '40px',
                  margin: '0 auto 12px auto',
                  boxShadow: `0 0 24px ${activeRarity.glowColor}`
                }}
              >
                {selectedBadge.icon}
              </div>

              <div style={{ fontSize: '20px', fontWeight: 800, color: '#fff', marginBottom: '2px' }}>
                {selectedBadge.name}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '4px', color: activeRarity.color, fontSize: '14px', marginBottom: '8px' }}>
                {'★'.repeat(activeRarity.stars)}
                {'☆'.repeat(5 - activeRarity.stars)}
              </div>

              <div 
                style={{
                  display: 'inline-block',
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '3px 12px',
                  borderRadius: '6px',
                  background: activeRarity.badgeTagBg,
                  border: `1px solid ${activeRarity.borderColor}`,
                  color: activeRarity.color,
                  marginBottom: '16px'
                }}
              >
                Ранг Редкости: {activeRarity.nameRu} ({activeRarity.rarityPercent})
              </div>

              {/* Details table */}
              <div 
                style={{
                  background: 'rgba(0, 0, 0, 0.4)',
                  borderRadius: '10px',
                  padding: '12px 16px',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  textAlign: 'left',
                  fontSize: '12px',
                  lineHeight: 1.6,
                  marginBottom: '16px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '4px', marginBottom: '4px' }}>
                  <span style={{ color: 'rgba(230,235,245,0.6)' }}>📅 Дата и время фиксации:</span>
                  <b style={{ color: '#fff' }}>{activeDate?.formatted || 'Не зафиксировано'}</b>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '4px', marginBottom: '4px' }}>
                  <span style={{ color: 'rgba(230,235,245,0.6)' }}>⚡ Квантовая Прана (QXP):</span>
                  <b style={{ color: 'var(--gold2)' }}>+{selectedBadge.xpReward} XP</b>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '4px', marginBottom: '4px' }}>
                  <span style={{ color: 'rgba(230,235,245,0.6)' }}>🎵 Частота настройки:</span>
                  <b style={{ color: activeRarity.color }}>{activeRarity.frequency} Гц ({activeRarity.frequencyName})</b>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'rgba(230,235,245,0.6)' }}>🔒 Цифровая печать:</span>
                  <span style={{ fontFamily: 'monospace', color: 'rgba(230,235,245,0.8)' }}>
                    QB-{selectedBadge.id.toUpperCase()}-{(selectedBadge.unlockedAt || '').slice(0, 10).replace(/-/g, '')}
                  </span>
                </div>
              </div>

              {/* Action Buttons inside certificate */}
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={() => copyBadgeCertificate(selectedBadge)}
                  className="btn gold"
                  style={{ fontSize: '12px', padding: '8px 18px', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  {copiedCertificate ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedCertificate ? 'Скопировано!' : 'Скопировать текст Сертификата'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCertificateModal(false)}
                  className="btn"
                  style={{ fontSize: '12px', padding: '8px 16px' }}
                >
                  Закрыть
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
