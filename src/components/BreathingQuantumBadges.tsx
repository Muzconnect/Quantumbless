import React, { useState, useMemo, useEffect } from 'react';
import { 
  Award, Trophy, Flame, Zap, Sparkles, CheckCircle2, Lock, Gift, 
  ChevronRight, Info, X, Shield, Star, Clock, Heart, Compass, Moon, Sun, 
  ExternalLink, Volume2, Share2, Filter, LayoutGrid, Eye, Pin, Sliders, 
  Calendar, Layers, RefreshCw, Activity, Download
} from 'lucide-react';
import { QuantumBreathBadge, BadgeCategory, BadgeTier, QuantumBadgeSet } from '../types/breathingBadges';
import { 
  computeBreathingBadges, 
  claimBadgeReward, 
  claimAllUnlockedRewards,
  getClaimedBadges,
  togglePinBadge,
  getPinnedBadges,
  QUANTUM_BADGE_SETS
} from '../utils/breathingBadgesEngine';
import { BreathLogEntry } from './BreathingHistory';
import { bioacousticEngine } from '../utils/quantumBioacoustics';
import { BreathingBadgesGallery } from './BreathingBadgesGallery';
import { BreathingTimelineView } from './BreathingTimelineView';
import { Breathing3DBadgeAvatar } from './Breathing3DBadgeAvatar';
import { BreathingCustomBuilder } from './BreathingCustomBuilder';
import { BreathingBoltTest } from './BreathingBoltTest';
import { BreathingAutonomicBalance } from './BreathingAutonomicBalance';
import { BreathingBackupReminders } from './BreathingBackupReminders';

interface BreathingQuantumBadgesProps {
  logs?: BreathLogEntry[];
  currentStreak?: number;
  longestStreak?: number;
  onRefreshNeeded?: () => void;
}

export type BadgesMainTab = 'grid' | 'sets' | 'timeline' | 'gallery' | 'builder' | 'bolt' | 'autonomic' | 'backup';

export const BreathingQuantumBadges: React.FC<BreathingQuantumBadgesProps> = ({
  logs: propsLogs,
  currentStreak: propsCurrentStreak,
  longestStreak: propsLongestStreak,
  onRefreshNeeded
}) => {
  const [mainTab, setMainTab] = useState<BadgesMainTab>('grid');
  const [activeCategory, setActiveCategory] = useState<'all' | BadgeCategory | 'unlocked'>('all');
  const [selectedBadge, setSelectedBadge] = useState<QuantumBreathBadge | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [filterTier, setFilterTier] = useState<'all' | BadgeTier>('all');
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);

  // Trigger state refresh on engine events or storage updates
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    setPinnedIds(getPinnedBadges());

    const handleUpdate = () => {
      setRefreshTrigger(prev => prev + 1);
      setPinnedIds(getPinnedBadges());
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

  // Filtered badges list
  const filteredBadges = useMemo(() => {
    return badges.filter((b) => {
      if (activeCategory === 'unlocked' && !b.isUnlocked) return false;
      if (activeCategory !== 'all' && activeCategory !== 'unlocked' && b.category !== activeCategory) return false;
      if (filterTier !== 'all' && b.tier !== filterTier) return false;
      return true;
    });
  }, [badges, activeCategory, filterTier]);

  const handleClaim = (e: React.MouseEvent, badge: QuantumBreathBadge) => {
    e.stopPropagation();
    const success = claimBadgeReward(badge);
    if (success) {
      bioacousticEngine.playSingingBowl(528);
      setToastMessage(`Награда получена: +${badge.xpReward} QXP!`);
      setTimeout(() => setToastMessage(null), 4000);
      setRefreshTrigger(prev => prev + 1);
      if (onRefreshNeeded) onRefreshNeeded();
    }
  };

  const handleClaimAll = () => {
    const claimedXp = claimAllUnlockedRewards(badges);
    if (claimedXp > 0) {
      bioacousticEngine.playSingingBowl(741);
      setToastMessage(`Собраны все доступные награды: +${claimedXp} QXP!`);
      setTimeout(() => setToastMessage(null), 4500);
      setRefreshTrigger(prev => prev + 1);
      if (onRefreshNeeded) onRefreshNeeded();
    }
  };

  const handleTogglePin = (e: React.MouseEvent, badgeId: string) => {
    e.stopPropagation();
    const updated = togglePinBadge(badgeId);
    setPinnedIds(updated);
    setRefreshTrigger(prev => prev + 1);
    bioacousticEngine.playInsightChime(639);
  };

  const getTierBadgeStyle = (tier: BadgeTier) => {
    switch (tier) {
      case 'diamond':
        return { color: '#5cd6e8', background: 'rgba(92, 214, 232, 0.15)', borderColor: '#5cd6e8' };
      case 'platinum':
        return { color: '#cbd5e0', background: 'rgba(203, 213, 224, 0.15)', borderColor: '#cbd5e0' };
      case 'gold':
        return { color: '#ecc94b', background: 'rgba(236, 201, 75, 0.15)', borderColor: '#ecc94b' };
      case 'silver':
        return { color: '#a0aec0', background: 'rgba(160, 174, 192, 0.15)', borderColor: '#a0aec0' };
      default:
        return { color: '#ed8936', background: 'rgba(237, 137, 54, 0.15)', borderColor: '#ed8936' };
    }
  };

  const getTierName = (tier: BadgeTier) => {
    switch (tier) {
      case 'diamond': return 'Алмаз';
      case 'platinum': return 'Платина';
      case 'gold': return 'Золото';
      case 'silver': return 'Серебро';
      default: return 'Бронза';
    }
  };

  return (
    <div
      style={{
        marginTop: '28px',
        padding: '24px',
        borderRadius: '16px',
        background: 'linear-gradient(180deg, rgba(10, 20, 35, 0.95) 0%, rgba(6, 12, 22, 0.98) 100%)',
        border: '1px solid rgba(232, 180, 90, 0.25)',
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.4)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Toast notification banner */}
      {toastMessage && (
        <div
          style={{
            position: 'absolute',
            top: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, #102a45 0%, #1a365d 100%)',
            border: '1px solid var(--gold)',
            boxShadow: '0 8px 24px rgba(232, 180, 90, 0.4)',
            color: '#ffffff',
            padding: '10px 20px',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 700,
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            animation: 'fadeIn 0.3s ease'
          }}
        >
          <Sparkles size={16} color="var(--gold)" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* HEADER SECTION */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
          marginBottom: '20px',
          paddingBottom: '16px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(232, 180, 90, 0.25) 0%, rgba(79, 209, 197, 0.2) 100%)',
              border: '1px solid rgba(232, 180, 90, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '22px',
              boxShadow: '0 0 16px rgba(232, 180, 90, 0.3)'
            }}
          >
            🏆
          </div>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Квантовая Гильдия Пранаямы & Экосистема Бейджей</span>
              <span className="badge" style={{ fontSize: '10px', padding: '2px 8px', background: 'rgba(232, 180, 90, 0.15)', color: 'var(--gold2)', border: '1px solid rgba(232, 180, 90, 0.3)' }}>
                {summary.unlockedCount} / {summary.totalBadges} ОТКРЫТО · ⭐ {summary.totalStarsEarned || 0} ЗВЕЗД
              </span>
            </div>
            <div style={{ fontSize: '12px', color: 'rgba(230, 235, 245, 0.7)' }}>
              Многоуровневые награды за непрерывность практики, циркадные квесты, соматический баланс и сеты синергий
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {summary.unclaimedRewardsCount > 0 && (
            <button
              type="button"
              onClick={handleClaimAll}
              className="btn gold"
              style={{
                fontSize: '11.5px',
                padding: '6px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 0 14px rgba(232, 180, 90, 0.4)'
              }}
            >
              <Gift size={14} />
              <span>Забрать все ({summary.unclaimedRewardsCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* SUB-TABS NAVIGATION BAR */}
      <div
        style={{
          display: 'flex',
          gap: '6px',
          overflowX: 'auto',
          paddingBottom: '12px',
          marginBottom: '16px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
        }}
      >
        <button
          type="button"
          onClick={() => setMainTab('grid')}
          className={`chip ${mainTab === 'grid' ? 'active' : ''}`}
          style={{ fontSize: '12px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}
        >
          <LayoutGrid size={13} />
          <span>Все Бейджи</span>
        </button>

        <button
          type="button"
          onClick={() => setMainTab('sets')}
          className={`chip ${mainTab === 'sets' ? 'active' : ''}`}
          style={{ fontSize: '12px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', color: '#ecc94b' }}
        >
          <Layers size={13} />
          <span>Сеты & Синергии ({summary.activeSets?.filter(s => s.isCompleted).length || 0}/{QUANTUM_BADGE_SETS.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setMainTab('timeline')}
          className={`chip ${mainTab === 'timeline' ? 'active' : ''}`}
          style={{ fontSize: '12px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', color: '#63b3ed' }}
        >
          <Calendar size={13} />
          <span>Хроника Восхождения</span>
        </button>

        <button
          type="button"
          onClick={() => setMainTab('gallery')}
          className={`chip ${mainTab === 'gallery' ? 'active' : ''}`}
          style={{ fontSize: '12px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', color: '#4fd1c5' }}
        >
          <Eye size={13} />
          <span>Галерея Артефактов</span>
        </button>

        <button
          type="button"
          onClick={() => setMainTab('builder')}
          className={`chip ${mainTab === 'builder' ? 'active' : ''}`}
          style={{ fontSize: '12px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', color: '#f6ad55' }}
        >
          <Sliders size={13} />
          <span>Конструктор Ритмов</span>
        </button>

        <button
          type="button"
          onClick={() => setMainTab('bolt')}
          className={`chip ${mainTab === 'bolt' ? 'active' : ''}`}
          style={{ fontSize: '12px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', color: '#5cd6e8' }}
        >
          <Clock size={13} />
          <span>Тест BOLT / Бутейко</span>
        </button>

        <button
          type="button"
          onClick={() => setMainTab('autonomic')}
          className={`chip ${mainTab === 'autonomic' ? 'active' : ''}`}
          style={{ fontSize: '12px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', color: '#b794f4' }}
        >
          <Activity size={13} />
          <span>Вегетативный Баланс</span>
        </button>

        <button
          type="button"
          onClick={() => setMainTab('backup')}
          className={`chip ${mainTab === 'backup' ? 'active' : ''}`}
          style={{ fontSize: '12px', padding: '6px 12px', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', color: '#a0aec0' }}
        >
          <Download size={13} />
          <span>Бэкап & Напоминания</span>
        </button>
      </div>

      {/* TAB CONTENT 1: GRID VIEW */}
      {mainTab === 'grid' && (
        <div>
          {/* Summary KPI Cards Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '10px',
              marginBottom: '16px'
            }}
          >
            {/* Streak */}
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '10.5px', color: 'var(--gold2)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Flame size={12} color="#f6ad55" />
                <span>Текущий стрик</span>
              </div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#f6ad55', marginTop: '3px' }}>
                {summary.currentStreak} <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--txt)' }}>дн.</span>
              </div>
            </div>

            {/* Unlocked */}
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '10.5px', color: 'var(--gold2)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Award size={12} color="#4fd1c5" />
                <span>Открыто бейджей</span>
              </div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#4fd1c5', marginTop: '3px' }}>
                {summary.unlockedCount} <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--txt)' }}>/ {summary.totalBadges}</span>
              </div>
            </div>

            {/* Total Stars Earned */}
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '10.5px', color: 'var(--gold2)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Star size={12} color="#ecc94b" />
                <span>Звёздный Оверчардж</span>
              </div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#ecc94b', marginTop: '3px' }}>
                {summary.totalStarsEarned || 0} ⭐
              </div>
            </div>

            {/* Total XP Earned */}
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '10.5px', color: 'var(--gold2)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Zap size={12} color="var(--gold)" />
                <span>Суммарный QXP</span>
              </div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: 'var(--gold)', marginTop: '3px' }}>
                +{summary.totalXpEarned}
              </div>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: '16px'
            }}
          >
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`chip ${activeCategory === 'all' ? 'active' : ''}`}
                style={{ fontSize: '11px', padding: '4px 10px' }}
              >
                Все категории ({badges.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveCategory('streaks')}
                className={`chip ${activeCategory === 'streaks' ? 'active' : ''}`}
                style={{ fontSize: '11px', padding: '4px 10px', color: '#f6ad55' }}
              >
                🔥 Стрики ({badges.filter(b => b.category === 'streaks').length})
              </button>
              <button
                type="button"
                onClick={() => setActiveCategory('circadian')}
                className={`chip ${activeCategory === 'circadian' ? 'active' : ''}`}
                style={{ fontSize: '11px', padding: '4px 10px', color: '#ecc94b' }}
              >
                ☀️ Циркадные & Сезоны ({badges.filter(b => b.category === 'circadian').length})
              </button>
              <button
                type="button"
                onClick={() => setActiveCategory('duration')}
                className={`chip ${activeCategory === 'duration' ? 'active' : ''}`}
                style={{ fontSize: '11px', padding: '4px 10px', color: '#63b3ed' }}
              >
                ⏳ Время & Опыт ({badges.filter(b => b.category === 'duration').length})
              </button>
              <button
                type="button"
                onClick={() => setActiveCategory('mastery')}
                className={`chip ${activeCategory === 'mastery' ? 'active' : ''}`}
                style={{ fontSize: '11px', padding: '4px 10px', color: '#9f7aea' }}
              >
                💎 Мастерство ({badges.filter(b => b.category === 'mastery').length})
              </button>
              <button
                type="button"
                onClick={() => setActiveCategory('unlocked')}
                className={`chip ${activeCategory === 'unlocked' ? 'active' : ''}`}
                style={{ fontSize: '11px', padding: '4px 10px', color: '#4fd1c5' }}
              >
                ✨ Открытые ({summary.unlockedCount})
              </button>
            </div>

            {/* Tier Filter */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '10.5px', color: 'rgba(230,235,245,0.6)' }}>Ранг:</span>
              <select
                value={filterTier}
                onChange={(e) => setFilterTier(e.target.value as any)}
                className="input"
                style={{ fontSize: '11px', padding: '2px 8px', height: '26px', background: 'rgba(0,0,0,0.4)', color: 'var(--txt)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <option value="all">Все ранги</option>
                <option value="bronze">Бронза</option>
                <option value="silver">Серебро</option>
                <option value="gold">Золото</option>
                <option value="platinum">Платина</option>
                <option value="diamond">Алмаз</option>
              </select>
            </div>
          </div>

          {/* BADGES GRID */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '12px'
            }}
          >
            {filteredBadges.map((badge) => {
              const tierStyle = getTierBadgeStyle(badge.tier);
              const percent = Math.min(100, Math.round((badge.currentValue / badge.targetValue) * 100));
              const isPinned = pinnedIds.includes(badge.id);
              const stars = badge.starLevel || 1;

              return (
                <div
                  key={badge.id}
                  onClick={() => setSelectedBadge(badge)}
                  style={{
                    padding: '14px',
                    borderRadius: '12px',
                    background: badge.isUnlocked ? badge.bgGradient : 'rgba(255, 255, 255, 0.02)',
                    border: badge.isUnlocked ? `1.5px solid ${badge.borderColor}` : '1px solid rgba(255, 255, 255, 0.07)',
                    boxShadow: isPinned 
                      ? `0 0 16px rgba(232, 180, 90, 0.4)` 
                      : (badge.isUnlocked ? `0 4px 18px ${badge.glowColor}` : 'none'),
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    opacity: badge.isUnlocked ? 1 : 0.75
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    if (!badge.isUnlocked) e.currentTarget.style.opacity = '0.92';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    if (!badge.isUnlocked) e.currentTarget.style.opacity = '0.75';
                  }}
                >
                  {/* Card Top: Icon, Pin & Tier */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                          style={{
                            width: '42px',
                            height: '42px',
                            borderRadius: '10px',
                            background: badge.isUnlocked ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.3)',
                            border: `1px solid ${badge.isUnlocked ? badge.borderColor : 'rgba(255,255,255,0.1)'}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '22px',
                            boxShadow: badge.isUnlocked ? `0 0 12px ${badge.glowColor}` : 'none'
                          }}
                        >
                          {badge.isUnlocked ? badge.icon : '🔒'}
                        </div>
                        <div>
                          <div style={{ fontSize: '13px', fontWeight: 700, color: badge.isUnlocked ? 'var(--txt)' : 'rgba(230, 235, 245, 0.75)' }}>
                            {badge.name}
                          </div>

                          {/* Tier & Stars */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '2px' }}>
                            <span
                              style={{
                                fontSize: '9px',
                                fontWeight: 600,
                                padding: '1px 6px',
                                borderRadius: '4px',
                                border: `1px solid ${tierStyle.borderColor}`,
                                color: tierStyle.color,
                                background: tierStyle.background,
                                display: 'inline-block'
                              }}
                            >
                              {getTierName(badge.tier)}
                            </span>

                            {/* Stars rating */}
                            {badge.isUnlocked && (
                              <div style={{ display: 'flex', gap: '1px', color: '#f6e05e', fontSize: '11px' }}>
                                {Array.from({ length: 5 }).map((_, sIdx) => (
                                  <span key={sIdx} style={{ opacity: sIdx < stars ? 1 : 0.2 }}>★</span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right controls: Pin + Reward */}
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            color: 'var(--gold2)',
                            fontFamily: 'JetBrains Mono, monospace',
                            background: 'rgba(232, 180, 90, 0.12)',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            border: '1px solid rgba(232, 180, 90, 0.25)'
                          }}
                        >
                          +{badge.xpReward} XP
                        </span>

                        {badge.isUnlocked && (
                          <button
                            type="button"
                            onClick={(e) => handleTogglePin(e, badge.id)}
                            title={isPinned ? 'Открепить с витрины' : 'Закрепить на витрине'}
                            style={{
                              background: isPinned ? 'rgba(232, 180, 90, 0.3)' : 'transparent',
                              border: 'none',
                              color: isPinned ? '#e8b45a' : '#718096',
                              cursor: 'pointer',
                              padding: '2px',
                              borderRadius: '4px'
                            }}
                          >
                            <Pin size={13} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Short Description */}
                    <div style={{ fontSize: '11px', color: 'rgba(230, 235, 245, 0.7)', lineHeight: 1.4, marginBottom: '10px' }}>
                      {badge.shortDesc}
                    </div>
                  </div>

                  {/* Card Bottom: Progress or Claim Button */}
                  <div>
                    {badge.isUnlocked ? (
                      badge.isClaimed ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#48bb78', paddingTop: '4px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle2 size={13} /> Получено
                          </span>
                          <span style={{ fontSize: '10px', color: '#ecc94b' }}>
                            {stars > 1 ? `⚡ Уровень ${stars}` : 'Мастерство'}
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => handleClaim(e, badge)}
                          className="btn gold"
                          style={{ width: '100%', fontSize: '11px', padding: '5px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}
                        >
                          <Gift size={13} />
                          <span>Забрать (+{badge.xpReward} QXP)</span>
                        </button>
                      )
                    ) : (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', color: 'rgba(230, 235, 245, 0.65)', marginBottom: '4px' }}>
                          <span>Прогресс:</span>
                          <span>{badge.currentValue} / {badge.targetValue} {badge.unit} ({percent}%)</span>
                        </div>
                        <div style={{ width: '100%', height: '5px', borderRadius: '3px', background: 'rgba(255, 255, 255, 0.08)', overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${percent}%`,
                              height: '100%',
                              background: `linear-gradient(90deg, ${badge.borderColor}, ${badge.chakraColor})`,
                              borderRadius: '3px'
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB CONTENT 2: SETS & SYNERGIES */}
      {mainTab === 'sets' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ background: 'rgba(232, 180, 90, 0.08)', border: '1px solid rgba(232, 180, 90, 0.3)', borderRadius: '12px', padding: '16px 20px' }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: 'var(--gold)' }}>
              ✨ Квантовые Сеты & Синергетические Мультипликаторы Праны
            </h3>
            <p style={{ margin: '6px 0 0 0', fontSize: '12.5px', color: '#cbd5e0' }}>
              Сбор полных тематических сетов активирует постоянные пассивные бонусы к накоплению QXP и открывает секретные ауры.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '16px' }}>
            {QUANTUM_BADGE_SETS.map((set) => {
              const activeSetData = summary.activeSets?.find(s => s.id === set.id);
              const isCompleted = activeSetData?.isCompleted || false;
              const setBadges = badges.filter(b => set.badgeIds.includes(b.id));
              const completedCount = setBadges.filter(b => b.isUnlocked).length;
              const totalInSet = set.badgeIds.length;

              return (
                <div
                  key={set.id}
                  style={{
                    background: isCompleted ? 'linear-gradient(135deg, rgba(232, 180, 90, 0.15) 0%, rgba(79, 209, 197, 0.12) 100%)' : 'rgba(15, 25, 40, 0.85)',
                    border: isCompleted ? '2px solid #e8b45a' : '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '14px',
                    padding: '18px',
                    boxShadow: isCompleted ? '0 0 25px rgba(232, 180, 90, 0.3)' : 'none'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '28px' }}>{set.icon}</span>
                      <div>
                        <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 700, color: '#fff' }}>{set.nameRu || set.name}</h4>
                        <span style={{ fontSize: '11px', color: isCompleted ? '#4fd1c5' : '#a0aec0' }}>
                          {isCompleted ? '✓ Сет полностью собран' : `${completedCount} из ${totalInSet} получено`}
                        </span>
                      </div>
                    </div>

                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#ecc94b', background: 'rgba(236, 201, 75, 0.15)', padding: '3px 8px', borderRadius: '6px' }}>
                      +{set.bonusXp} QXP
                    </span>
                  </div>

                  <p style={{ fontSize: '12px', color: '#cbd5e0', margin: '0 0 12px 0', lineHeight: 1.4 }}>
                    {set.desc}
                  </p>

                  <div style={{ background: 'rgba(0,0,0,0.3)', padding: '8px 12px', borderRadius: '8px', marginBottom: '14px', fontSize: '11.5px', color: '#4fd1c5' }}>
                    ✨ <b>Синергия:</b> {set.bonusTitleRu}
                  </div>

                  {/* Mini badge icons in set */}
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {setBadges.map((b) => (
                      <div
                        key={b.id}
                        onClick={() => setSelectedBadge(b)}
                        title={`${b.name} (${b.isUnlocked ? 'Открыт' : 'Заблокирован'})`}
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '8px',
                          background: b.isUnlocked ? b.bgGradient : 'rgba(0,0,0,0.4)',
                          border: `1px solid ${b.isUnlocked ? b.borderColor : 'rgba(255,255,255,0.1)'}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '18px',
                          cursor: 'pointer',
                          opacity: b.isUnlocked ? 1 : 0.4
                        }}
                      >
                        {b.isUnlocked ? b.icon : '🔒'}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB CONTENT 3: TIMELINE VIEW */}
      {mainTab === 'timeline' && (
        <BreathingTimelineView
          badges={badges}
          onSelectBadge={(b) => setSelectedBadge(b)}
          onRefreshNeeded={() => setRefreshTrigger(prev => prev + 1)}
        />
      )}

      {/* TAB CONTENT 4: ARTIFACT GALLERY */}
      {mainTab === 'gallery' && (
        <BreathingBadgesGallery
          badges={badges}
          onSelectBadge={(b) => setSelectedBadge(b)}
        />
      )}

      {/* TAB CONTENT 5: CUSTOM PATTERN BUILDER */}
      {mainTab === 'builder' && (
        <BreathingCustomBuilder />
      )}

      {/* TAB CONTENT 6: BOLT / BUTEYKO TEST */}
      {mainTab === 'bolt' && (
        <BreathingBoltTest />
      )}

      {/* TAB CONTENT 7: AUTONOMIC BALANCE & TAP SENSOR */}
      {mainTab === 'autonomic' && (
        <BreathingAutonomicBalance logs={propsLogs} />
      )}

      {/* TAB CONTENT 8: BACKUP & CIRCADIAN REMINDERS */}
      {mainTab === 'backup' && (
        <BreathingBackupReminders logs={propsLogs} onDataRestored={() => setRefreshTrigger(prev => prev + 1)} />
      )}

      {/* DETAILED BADGE MODAL WITH 3D AVATAR & CERTIFICATE */}
      {selectedBadge && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(2, 6, 14, 0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '16px'
          }}
          onClick={() => setSelectedBadge(null)}
        >
          <div
            style={{
              background: 'linear-gradient(180deg, #0e1d30 0%, #08111e 100%)',
              border: `2px solid ${selectedBadge.borderColor || '#e8b45a'}`,
              borderRadius: '20px',
              maxWidth: '520px',
              width: '100%',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '24px',
              boxShadow: `0 20px 50px rgba(0,0,0,0.8), 0 0 35px ${selectedBadge.glowColor || 'rgba(232, 180, 90, 0.3)'}`,
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedBadge(null)}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'rgba(255,255,255,0.08)',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                cursor: 'pointer',
                zIndex: 10
              }}
            >
              <X size={18} />
            </button>

            {/* 3D Hologram Avatar Component */}
            {selectedBadge.isUnlocked ? (
              <Breathing3DBadgeAvatar
                badge={selectedBadge}
                totalStreak={summary.currentStreak}
                totalMinutes={Math.round(summary.totalXpEarned / 10)}
              />
            ) : (
              <div style={{ textAlign: 'center', marginBottom: '16px' }}>
                <div
                  style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '20px',
                    background: 'rgba(0,0,0,0.4)',
                    border: '2px dashed rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '40px',
                    margin: '0 auto 12px auto'
                  }}
                >
                  🔒
                </div>
                <div style={{ fontSize: '18px', fontWeight: 800, color: '#fff' }}>{selectedBadge.name}</div>
                <div style={{ fontSize: '12px', color: '#a0aec0', marginTop: '4px' }}>Квантовый артефакт еще не открыт</div>
              </div>
            )}

            {/* Lore & Sacred Story */}
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '14px', border: '1px solid rgba(255,255,255,0.06)', marginTop: '16px', marginBottom: '12px' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--gold2)', marginBottom: '4px' }}>
                📜 Сакральное значение артефакта:
              </div>
              <div style={{ fontSize: '13px', color: '#e2e8f0', lineHeight: 1.5 }}>
                {selectedBadge.fullDesc}
              </div>
            </div>

            {/* Neuro-Somatic Benefit */}
            <div style={{ background: 'rgba(79, 209, 197, 0.08)', borderRadius: '12px', padding: '14px', border: '1px solid rgba(79, 209, 197, 0.25)', marginBottom: '14px' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#4fd1c5', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Heart size={13} />
                <span>Физиологический & нейробиологический эффект:</span>
              </div>
              <div style={{ fontSize: '12.5px', color: '#cbd5e0', lineHeight: 1.45 }}>
                {selectedBadge.benefitRu}
              </div>
            </div>

            {/* Progress Bar & Status */}
            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#cbd5e0', marginBottom: '4px' }}>
                <span>Прогресс посвящения:</span>
                <b style={{ color: selectedBadge.isUnlocked ? '#4fd1c5' : 'var(--gold)' }}>
                  {selectedBadge.isUnlocked ? '✓ Посвящение завершено' : `${selectedBadge.currentValue} / ${selectedBadge.targetValue} ${selectedBadge.unit}`}
                </b>
              </div>
              <div style={{ width: '100%', height: '8px', borderRadius: '4px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${Math.min(100, Math.round((selectedBadge.currentValue / selectedBadge.targetValue) * 100))}%`,
                    height: '100%',
                    background: `linear-gradient(90deg, ${selectedBadge.borderColor}, ${selectedBadge.chakraColor})`,
                    borderRadius: '4px'
                  }}
                />
              </div>
            </div>

            {/* Modal Bottom Buttons */}
            <div>
              {selectedBadge.isUnlocked ? (
                selectedBadge.isClaimed ? (
                  <button
                    type="button"
                    disabled
                    className="btn"
                    style={{ width: '100%', fontSize: '13px', color: '#4fd1c5', borderColor: '#4fd1c5', background: 'rgba(79, 209, 197, 0.1)', cursor: 'default' }}
                  >
                    ✓ Награда +{selectedBadge.xpReward} QXP начислена
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      handleClaim(e, selectedBadge);
                      setSelectedBadge(null);
                    }}
                    className="btn gold"
                    style={{ width: '100%', fontSize: '13.5px', fontWeight: 700, padding: '12px' }}
                  >
                    🎁 Забрать награду (+{selectedBadge.xpReward} QXP)
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => setSelectedBadge(null)}
                  className="btn"
                  style={{ width: '100%', fontSize: '12.5px' }}
                >
                  Продолжать практику (Осталось {Math.max(0, selectedBadge.targetValue - selectedBadge.currentValue)} {selectedBadge.unit})
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
