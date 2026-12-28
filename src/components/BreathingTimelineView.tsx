import React from 'react';
import { QuantumBreathBadge } from '../types/breathingBadges';
import { Sparkles, Calendar, Award, CheckCircle2, Lock, Star, ChevronRight, Pin } from 'lucide-react';
import { togglePinBadge, getPinnedBadges } from '../utils/breathingBadgesEngine';

interface BreathingTimelineViewProps {
  badges: QuantumBreathBadge[];
  onSelectBadge: (badge: QuantumBreathBadge) => void;
  onRefreshNeeded: () => void;
}

export const BreathingTimelineView: React.FC<BreathingTimelineViewProps> = ({
  badges,
  onSelectBadge,
  onRefreshNeeded
}) => {
  const pinnedIds = getPinnedBadges();

  // Sort: unlocked badges chronologically by unlockedAt (newest first or oldest first), followed by locked
  const unlockedBadges = badges
    .filter(b => b.isUnlocked)
    .sort((a, b) => {
      const timeA = a.unlockedAt ? new Date(a.unlockedAt).getTime() : 0;
      const timeB = b.unlockedAt ? new Date(b.unlockedAt).getTime() : 0;
      return timeB - timeA; // newest first
    });

  const lockedBadges = badges
    .filter(b => !b.isUnlocked)
    .sort((a, b) => (b.currentValue / b.targetValue) - (a.currentValue / a.targetValue));

  const formatTimelineDate = (isoString?: string) => {
    if (!isoString) return 'Дата не зафиксирована';
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header banner */}
      <div 
        style={{
          padding: '16px 20px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, rgba(232, 180, 90, 0.12) 0%, rgba(79, 209, 197, 0.08) 100%)',
          border: '1px solid rgba(232, 180, 90, 0.3)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>📜</span>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--gold2)' }}>
              Путь Восхождения · Хронологическая Лента Посвящений
            </h3>
          </div>
          <div style={{ fontSize: '12px', color: '#a0aec0', marginTop: '4px' }}>
            Временная шкала квантовых трансформаций и вех духовного прогресса оператора.
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span className="badge" style={{ background: 'rgba(79, 209, 197, 0.15)', color: '#4fd1c5', border: '1px solid #4fd1c5' }}>
            {unlockedBadges.length} посвящений завершено
          </span>
        </div>
      </div>

      {/* TIMELINE LIST */}
      <div style={{ position: 'relative', paddingLeft: '28px', marginLeft: '12px' }}>
        {/* Continuous luminous vertical spine */}
        <div 
          style={{
            position: 'absolute',
            left: '7px',
            top: '10px',
            bottom: '10px',
            width: '3px',
            background: 'linear-gradient(to bottom, #e8b45a 0%, #4fd1c5 50%, rgba(255, 255, 255, 0.1) 100%)',
            boxShadow: '0 0 10px rgba(232, 180, 90, 0.5)',
            borderRadius: '2px'
          }}
        />

        {/* 1. Unlocked Milestones in Timeline */}
        {unlockedBadges.map((badge, idx) => {
          const isPinned = pinnedIds.includes(badge.id);
          const stars = badge.starLevel || 1;

          return (
            <div 
              key={badge.id}
              style={{
                position: 'relative',
                marginBottom: '24px'
              }}
            >
              {/* Timeline Node Icon Circle */}
              <div 
                style={{
                  position: 'absolute',
                  left: '-32px',
                  top: '14px',
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  background: badge.chakraColor || '#e8b45a',
                  border: '3px solid #060e18',
                  boxShadow: `0 0 12px ${badge.glowColor || 'rgba(232, 180, 90, 0.8)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '10px',
                  color: '#000',
                  fontWeight: 900,
                  zIndex: 2
                }}
              >
                ✓
              </div>

              {/* Card Container */}
              <div 
                onClick={() => onSelectBadge(badge)}
                style={{
                  background: badge.bgGradient || 'rgba(15, 25, 40, 0.95)',
                  border: `1px solid ${badge.borderColor || 'rgba(232, 180, 90, 0.3)'}`,
                  borderRadius: '12px',
                  padding: '16px 20px',
                  cursor: 'pointer',
                  boxShadow: isPinned ? '0 0 18px rgba(232, 180, 90, 0.35)' : '0 4px 15px rgba(0,0,0,0.3)',
                  transition: 'all 0.25s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateX(5px)';
                  e.currentTarget.style.borderColor = '#e8b45a';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateX(0)';
                  e.currentTarget.style.borderColor = badge.borderColor || 'rgba(232, 180, 90, 0.3)';
                }}
              >
                {/* Top Row: Date & Rarity */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: '#90cdf4', fontFamily: 'monospace' }}>
                    <Calendar size={13} />
                    <span>{formatTimelineDate(badge.unlockedAt)}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Stars */}
                    <div style={{ display: 'flex', gap: '2px', color: '#f6e05e', fontSize: '12px' }}>
                      {Array.from({ length: 5 }).map((_, sIdx) => (
                        <span key={sIdx} style={{ opacity: sIdx < stars ? 1 : 0.2 }}>★</span>
                      ))}
                    </div>

                    {/* Pin button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePinBadge(badge.id);
                        onRefreshNeeded();
                      }}
                      title={isPinned ? 'Открепить с витрины профиля' : 'Закрепить на витрине профиля'}
                      style={{
                        background: isPinned ? 'rgba(232, 180, 90, 0.3)' : 'rgba(255, 255, 255, 0.05)',
                        border: isPinned ? '1px solid #e8b45a' : '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '6px',
                        color: isPinned ? '#e8b45a' : '#a0aec0',
                        padding: '3px 8px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontSize: '11px'
                      }}
                    >
                      <Pin size={11} />
                      <span>{isPinned ? 'Витрина' : 'В витрину'}</span>
                    </button>
                  </div>
                </div>

                {/* Main Body */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                  <div 
                    style={{
                      fontSize: '32px',
                      background: 'rgba(0, 0, 0, 0.35)',
                      width: '54px',
                      height: '54px',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: `1px solid ${badge.borderColor}`,
                      flexShrink: 0
                    }}
                  >
                    {badge.icon}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <h4 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#fff' }}>
                        {badge.name}
                      </h4>
                      <span 
                        style={{
                          fontSize: '10px',
                          textTransform: 'uppercase',
                          fontWeight: 700,
                          padding: '1px 6px',
                          borderRadius: '4px',
                          background: 'rgba(255, 255, 255, 0.1)',
                          color: badge.chakraColor
                        }}
                      >
                        {badge.tier}
                      </span>
                    </div>

                    <p style={{ margin: '4px 0 8px 0', fontSize: '13px', color: '#cbd5e0', lineHeight: 1.4 }}>
                      {badge.shortDesc}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', fontSize: '11.5px' }}>
                      <span style={{ color: '#4fd1c5' }}>
                        💎 Награда: +{badge.xpReward} QXP
                      </span>
                      <span style={{ color: '#a0aec0', fontStyle: 'italic' }}>
                        ✨ {badge.benefitRu.slice(0, 60)}...
                      </span>
                    </div>
                  </div>

                  <ChevronRight size={18} style={{ color: '#a0aec0', alignSelf: 'center' }} />
                </div>
              </div>
            </div>
          );
        })}

        {/* 2. Upcoming Locked Milestones */}
        {lockedBadges.length > 0 && (
          <div style={{ marginTop: '20px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#a0aec0', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Lock size={14} />
              <span>Грядущие квантовые рубежи (в процессе посвящения):</span>
            </div>

            {lockedBadges.slice(0, 3).map((badge) => {
              const progressPct = Math.min(100, Math.round((badge.currentValue / badge.targetValue) * 100));

              return (
                <div 
                  key={badge.id}
                  onClick={() => onSelectBadge(badge)}
                  style={{
                    position: 'relative',
                    marginBottom: '16px',
                    opacity: 0.75,
                    cursor: 'pointer'
                  }}
                >
                  {/* Gray node */}
                  <div 
                    style={{
                      position: 'absolute',
                      left: '-31px',
                      top: '14px',
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      background: '#1a202c',
                      border: '2px solid #4a5568',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '9px',
                      color: '#a0aec0',
                      zIndex: 2
                    }}
                  >
                    🔒
                  </div>

                  <div 
                    style={{
                      background: 'rgba(15, 23, 36, 0.65)',
                      border: '1px dashed rgba(255, 255, 255, 0.15)',
                      borderRadius: '10px',
                      padding: '12px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ fontSize: '24px', opacity: 0.6 }}>{badge.icon}</div>
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 600, color: '#e2e8f0' }}>{badge.name}</div>
                        <div style={{ fontSize: '11px', color: '#a0aec0' }}>{badge.shortDesc}</div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right', minWidth: '100px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: '#ecc94b', fontFamily: 'monospace' }}>
                        {badge.currentValue} / {badge.targetValue} {badge.unit} ({progressPct}%)
                      </div>
                      <div style={{ width: '100px', height: '4px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '2px', overflow: 'hidden', marginTop: '4px' }}>
                        <div style={{ width: `${progressPct}%`, height: '100%', background: '#ecc94b' }} />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
