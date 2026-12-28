import React, { useState, useMemo } from 'react';
import { Calendar, Flame, Moon, Sparkles, Filter, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { QuantumJournalEntry } from './QuantumJournal';
import { bioacousticEngine } from '../utils/quantumBioacoustics';

interface QuantumCoherenceHeatmapProps {
  entries: QuantumJournalEntry[];
  onSelectEntry?: (entry: QuantumJournalEntry) => void;
}

export const QuantumCoherenceHeatmap: React.FC<QuantumCoherenceHeatmapProps> = ({
  entries,
  onSelectEntry
}) => {
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'high_coherence' | 'lunar_key_days'>('all');

  // Build map of date string (YYYY-MM-DD) to entries
  const dateMap = useMemo(() => {
    const map = new Map<string, QuantumJournalEntry[]>();
    entries.forEach(entry => {
      const d = new Date(entry.timestamp);
      if (!isNaN(d.getTime())) {
        const key = d.toISOString().slice(0, 10);
        const existing = map.get(key) || [];
        existing.push(entry);
        map.set(key, existing);
      }
    });
    return map;
  }, [entries]);

  // Generate 52 weeks (364/365 days) matrix leading up to today
  const { weeks, monthHeaders } = useMemo(() => {
    const today = new Date();
    const startDate = new Date();
    startDate.setDate(today.getDate() - 364);

    // Adjust start date to Monday
    const dayOfWeek = startDate.getDay();
    const diff = (dayOfWeek === 0 ? -6 : 1) - dayOfWeek;
    startDate.setDate(startDate.getDate() + diff);

    const weekList: { date: Date; key: string; entryCount: number; avgScore: number; sentiment: string; isLunarKey: boolean; lunarSymbol?: string }[][] = [];
    const months: { label: string; weekIndex: number }[] = [];
    let lastMonth = -1;

    const curr = new Date(startDate);
    let currentWeek: any[] = [];
    let weekIdx = 0;

    while (curr <= today || currentWeek.length > 0) {
      const key = curr.toISOString().slice(0, 10);
      const dayEntries = dateMap.get(key) || [];

      // Determine lunar phase approx for the date
      const lunarAge = (curr.getDate() + 14) % 30;
      const isFullMoon = lunarAge === 14 || lunarAge === 15;
      const isNewMoon = lunarAge === 0 || lunarAge === 1;
      const isLunarKey = isFullMoon || isNewMoon;
      const lunarSymbol = isFullMoon ? '🌕' : isNewMoon ? '🌑' : undefined;

      const avgScore = dayEntries.length > 0
        ? Math.round(dayEntries.reduce((sum, e) => sum + (e.alignmentSnapshot?.score || 80), 0) / dayEntries.length)
        : 0;

      // Track month labels
      if (curr.getMonth() !== lastMonth && currentWeek.length === 0) {
        months.push({
          label: curr.toLocaleString('ru-RU', { month: 'short' }).toUpperCase(),
          weekIndex: weekIdx
        });
        lastMonth = curr.getMonth();
      }

      currentWeek.push({
        date: new Date(curr),
        key,
        entryCount: dayEntries.length,
        avgScore,
        sentiment: dayEntries[0]?.sentimentAnalysis?.sentiment || 'Neutral',
        isLunarKey,
        lunarSymbol
      });

      if (currentWeek.length === 7) {
        weekList.push(currentWeek);
        currentWeek = [];
        weekIdx++;
      }

      curr.setDate(curr.getDate() + 1);
      if (curr > today && currentWeek.length === 0) break;
    }

    return { weeks: weekList, monthHeaders: months };
  }, [dateMap]);

  // Color mapper based on score and count
  const getCellColor = (day: any) => {
    if (day.entryCount === 0) return 'rgba(255, 255, 255, 0.04)';
    if (day.avgScore >= 90) return 'rgba(232, 180, 90, 0.95)'; // Gold
    if (day.avgScore >= 80) return 'rgba(92, 214, 232, 0.85)'; // Cyan
    if (day.avgScore >= 70) return 'rgba(70, 195, 157, 0.8)'; // Emerald
    return 'rgba(180, 140, 232, 0.75)'; // Violet
  };

  const selectedDayEntries = selectedDayKey ? dateMap.get(selectedDayKey) || [] : [];

  // Summary stats
  const totalDaysActive = dateMap.size;
  const totalReflections = entries.length;
  const overallAvgScore = entries.length > 0
    ? Math.round(entries.reduce((acc, e) => acc + (e.alignmentSnapshot?.score || 85), 0) / entries.length)
    : 0;

  return (
    <div
      style={{
        borderRadius: '12px',
        border: '1px solid var(--line)',
        background: 'linear-gradient(180deg, rgba(14, 25, 45, 0.95) 0%, rgba(6, 14, 26, 0.98) 100%)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}
    >
      {/* Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>🗓️</span>
            <strong style={{ fontSize: '14px', color: 'var(--gold)', fontWeight: 800 }}>
              ТЕПЛОКАРТА КОГЕРЕНТНОСТИ (365 ДНЕЙ ОСОЗНАННОСТИ)
            </strong>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px' }}>
            Хронологическая матрица состояний, лунных фаз и плотности духовных интроспекций за год
          </div>
        </div>

        {/* Quick Stats Badges */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div style={{ padding: '3px 8px', borderRadius: '4px', background: 'rgba(232,180,90,0.15)', border: '1px solid var(--gold)', fontSize: '10.5px', color: 'var(--gold)' }}>
            Активных дней: <strong>{totalDaysActive}</strong>
          </div>
          <div style={{ padding: '3px 8px', borderRadius: '4px', background: 'rgba(92,214,232,0.15)', border: '1px solid var(--cyan)', fontSize: '10.5px', color: 'var(--cyan)' }}>
            Всего записей: <strong>{totalReflections}</strong>
          </div>
          <div style={{ padding: '3px 8px', borderRadius: '4px', background: 'rgba(70,195,157,0.15)', border: '1px solid #46c39d', fontSize: '10.5px', color: '#46c39d' }}>
            Средняя когерентность: <strong>{overallAvgScore}%</strong>
          </div>
        </div>
      </div>

      {/* Filter Mode Tabs */}
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        {[
          { id: 'all', label: 'Все дни года' },
          { id: 'high_coherence', label: '👑 Пик Когерентности (85%+)' },
          { id: 'lunar_key_days', label: '🌕 Лунные Врата (Полнолуния / Новолуния)' }
        ].map(f => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilterMode(f.id as any)}
            style={{
              padding: '4px 10px',
              borderRadius: '5px',
              background: filterMode === f.id ? 'rgba(232, 180, 90, 0.2)' : 'rgba(255,255,255,0.03)',
              border: filterMode === f.id ? '1px solid var(--gold)' : '1px solid var(--line2)',
              color: filterMode === f.id ? 'var(--gold)' : 'var(--txt-dim)',
              fontSize: '11px',
              fontWeight: filterMode === f.id ? 700 : 500,
              cursor: 'pointer'
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Heatmap Grid Container */}
      <div
        style={{
          padding: '16px',
          borderRadius: '10px',
          background: 'rgba(0, 0, 0, 0.55)',
          border: '1px solid var(--line2)',
          overflowX: 'auto'
        }}
      >
        {/* Month Headers */}
        <div style={{ display: 'flex', position: 'relative', height: '18px', marginBottom: '6px', minWidth: '720px' }}>
          {monthHeaders.map((m, idx) => (
            <div
              key={idx}
              style={{
                position: 'absolute',
                left: `${m.weekIndex * 14}px`,
                fontSize: '9.5px',
                fontFamily: 'monospace',
                color: 'var(--gold)',
                fontWeight: 700
              }}
            >
              {m.label}
            </div>
          ))}
        </div>

        {/* Matrix Weeks & Days */}
        <div style={{ display: 'flex', gap: '3px', minWidth: '720px' }}>
          {/* Day of week labels */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', marginRight: '6px', fontSize: '9px', color: 'var(--txt-dim)' }}>
            <span style={{ height: '11px', lineHeight: '11px' }}>Пн</span>
            <span style={{ height: '11px', lineHeight: '11px' }}></span>
            <span style={{ height: '11px', lineHeight: '11px' }}>Ср</span>
            <span style={{ height: '11px', lineHeight: '11px' }}></span>
            <span style={{ height: '11px', lineHeight: '11px' }}>Пт</span>
            <span style={{ height: '11px', lineHeight: '11px' }}></span>
            <span style={{ height: '11px', lineHeight: '11px' }}>Вс</span>
          </div>

          {/* 52 Columns of Weeks */}
          {weeks.map((week, wIdx) => (
            <div key={wIdx} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
              {week.map(day => {
                let opacity = 1;
                if (filterMode === 'high_coherence' && day.entryCount > 0 && day.avgScore < 85) opacity = 0.2;
                if (filterMode === 'lunar_key_days' && !day.isLunarKey) opacity = 0.2;

                const isSelected = selectedDayKey === day.key;

                return (
                  <div
                    key={day.key}
                    onClick={() => {
                      setSelectedDayKey(day.key);
                      if (day.entryCount > 0) bioacousticEngine.playInsightChime(528);
                    }}
                    title={`${day.key}: ${day.entryCount} записей | Когерентность: ${day.avgScore > 0 ? `${day.avgScore}%` : 'нет данных'}${day.lunarSymbol ? ` | ${day.lunarSymbol}` : ''}`}
                    style={{
                      width: '11px',
                      height: '11px',
                      borderRadius: '2px',
                      background: getCellColor(day),
                      border: isSelected ? '1.5px solid #fff' : day.isLunarKey ? '1px solid rgba(232,180,90,0.5)' : '1px solid rgba(0,0,0,0.3)',
                      boxShadow: isSelected ? '0 0 8px #fff' : 'none',
                      cursor: 'pointer',
                      opacity,
                      transition: 'all 0.15s ease',
                      position: 'relative'
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '6px', marginTop: '12px', fontSize: '10px', color: 'var(--txt-dim)' }}>
          <span>Меньше</span>
          <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(255,255,255,0.04)' }} />
          <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(180, 140, 232, 0.75)' }} />
          <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(70, 195, 157, 0.8)' }} />
          <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(92, 214, 232, 0.85)' }} />
          <div style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'rgba(232, 180, 90, 0.95)' }} />
          <span>Больше / 90%+ Когерентность</span>
        </div>
      </div>

      {/* Selected Day Inspector */}
      {selectedDayKey && (
        <div
          style={{
            padding: '14px',
            borderRadius: '8px',
            background: 'rgba(0,0,0,0.5)',
            border: '1px solid var(--gold)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '12.5px', color: 'var(--gold)' }}>
              📅 ХРОНИКИ ЗА {new Date(selectedDayKey).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
            </strong>
            <button
              type="button"
              onClick={() => setSelectedDayKey(null)}
              style={{ background: 'transparent', border: 'none', color: 'var(--txt-dim)', cursor: 'pointer', fontSize: '11px' }}
            >
              ✕ Закрыть
            </button>
          </div>

          {selectedDayEntries.length === 0 ? (
            <div style={{ fontSize: '11.5px', color: 'var(--txt-dim)', fontStyle: 'italic' }}>
              В этот день записей в хрониках зафиксировано не было.
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '8px' }}>
              {selectedDayEntries.map(entry => (
                <div
                  key={entry.id}
                  style={{
                    padding: '10px',
                    borderRadius: '6px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid var(--line2)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '6px'
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '12px', color: '#fff' }}>{entry.title}</strong>
                    <div style={{ fontSize: '10.5px', color: 'var(--gold)', marginTop: '2px' }}>
                      Когерентность: {entry.alignmentSnapshot.score}% · Резонанс: {entry.moodResonance}/10
                    </div>
                    {entry.coreRealization && (
                      <div style={{ fontSize: '10.5px', color: '#cbd5e0', fontStyle: 'italic', marginTop: '4px' }}>
                        «{entry.coreRealization}»
                      </div>
                    )}
                  </div>

                  {onSelectEntry && (
                    <button
                      type="button"
                      onClick={() => onSelectEntry(entry)}
                      style={{
                        marginTop: '4px',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        background: 'rgba(92, 214, 232, 0.2)',
                        border: '1px solid var(--cyan)',
                        color: 'var(--cyan)',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                    >
                      Открыть запись в Ленте
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
