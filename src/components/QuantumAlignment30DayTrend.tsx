import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ReferenceArea
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { engine } from '../quantumbless';
import { AlignmentScoreLog } from './QuantumLogs';

export interface DayAlignmentPoint {
  id: string;
  dayIndex: number; // 1 to 30
  date: string; // YYYY-MM-DD
  displayDate: string; // "29.08"
  fullDisplayDate: string; // "29.08.2026"
  dayOfWeek: string; // "Пн", "Вт", etc.
  score: number; // 0 - 100
  ma7: number; // 7-day moving average
  resonantHz: number; // 432 - 963
  tierName: string;
  tierCode: string;
  tierColor: string;
  delta: number; // change from previous day
  isRealLog: boolean; // whether this is from actual recorded user log
  pillars: {
    gratitude: number; // 0-20
    affirmation: number; // 0-20
    breath: number; // 0-20
    intention: number; // 0-20
    deeds: number; // 0-20
  };
  notes?: string;
}

const ALIGNMENT_STORAGE_KEY = 'qb_alignment_score_history';

type TrendViewMode = 'coherence_trend' | 'pillars_breakdown' | 'frequency_spectrum' | 'stability_delta';
type RangePreset = '7d' | '14d' | '30d';
type SimulationPattern = 'ascending' | 'harmonic_wave' | 'zen_master' | 'real_only';

export const QuantumAlignment30DayTrend: React.FC = () => {
  const [historyLogs, setHistoryLogs] = useState<AlignmentScoreLog[]>([]);
  const [selectedRange, setSelectedRange] = useState<RangePreset>('30d');
  const [viewMode, setViewMode] = useState<TrendViewMode>('coherence_trend');
  const [showMA7, setShowMA7] = useState<boolean>(true);
  const [showTierZones, setShowTierZones] = useState<boolean>(true);
  const [showDeltaBars, setShowDeltaBars] = useState<boolean>(false);
  const [selectedDayPoint, setSelectedDayPoint] = useState<DayAlignmentPoint | null>(null);
  const [activeSimulation, setActiveSimulation] = useState<SimulationPattern>('real_only');
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const chartContainerRef = useRef<HTMLDivElement>(null);

  // Helper to trigger temporary toast message
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  // 1. Load History from localStorage
  const loadHistory = useCallback(() => {
    try {
      const raw = localStorage.getItem(ALIGNMENT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setHistoryLogs(parsed);
          return;
        }
      }
      setHistoryLogs([]);
    } catch (e) {
      console.warn('Failed to load alignment history for 30d trend:', e);
      setHistoryLogs([]);
    }
  }, []);

  useEffect(() => {
    loadHistory();

    const handleSync = () => loadHistory();
    window.addEventListener('storage', handleSync);
    window.addEventListener('quantum:alignmentRecorded', handleSync);
    window.addEventListener('quantum:stateChanged', handleSync);
    window.addEventListener('quantum:breathLogAdded', handleSync);
    window.addEventListener('quantum:gratitudeAdded', handleSync);

    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('quantum:alignmentRecorded', handleSync);
      window.removeEventListener('quantum:stateChanged', handleSync);
      window.removeEventListener('quantum:breathLogAdded', handleSync);
      window.removeEventListener('quantum:gratitudeAdded', handleSync);
    };
  }, [loadHistory]);

  // 2. Build Continuous 30-Day Timeseries Data
  const thirtyDayData: DayAlignmentPoint[] = useMemo(() => {
    const points: DayAlignmentPoint[] = [];
    const now = new Date();
    const dayOfWeekNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

    // Map existing logs by normalized date string YYYY-MM-DD
    const logsByDate = new Map<string, AlignmentScoreLog[]>();
    historyLogs.forEach((log) => {
      let dateKey = log.date;
      // normalize if in DD.MM.YYYY format
      if (/^\d{2}\.\d{2}\.\d{4}/.test(log.date)) {
        const [d, m, y] = log.date.split('.');
        dateKey = `${y}-${m}-${d}`;
      } else if (log.timestamp) {
        dateKey = new Date(log.timestamp).toISOString().slice(0, 10);
      }
      const existing = logsByDate.get(dateKey) || [];
      existing.push(log);
      logsByDate.set(dateKey, existing);
    });

    // Calculate current live alignment score for today (Day 30)
    let currentLiveScore = 75;
    try {
      let gScore = 0;
      const rawGrat = localStorage.getItem('qb_quantum_gratitude_log');
      if (rawGrat) {
        const parsed = JSON.parse(rawGrat);
        if (Array.isArray(parsed)) gScore = parsed.length >= 2 ? 20 : parsed.length === 1 ? 10 : 0;
      }
      const todayRu = new Date().toLocaleDateString('ru-RU');
      const aScore = localStorage.getItem('qb_daily_affirmation_synced_date') === todayRu || engine.state.dailyIntention?.bridgeActivated ? 20 : 0;
      const rawBreath = localStorage.getItem('quantum_breath_session_logs');
      const bScore = rawBreath && JSON.parse(rawBreath).length > 0 ? 20 : 0;
      const iScore = engine.state.dailyIntention?.bridgeActivated ? 20 : engine.state.dailyIntention?.text ? 10 : 0;
      const dScore = (engine.state.deedsCompleted?.length || 0) + (engine.state.asceticisms?.length || 0) >= 1 ? 20 : 0;
      currentLiveScore = Math.min(100, Math.max(20, gScore + aScore + bScore + iScore + dScore));
    } catch {
      currentLiveScore = 80;
    }

    // Build exactly 30 days from (today - 29 days) to today
    for (let i = 29; i >= 0; i--) {
      const targetDate = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const isoDate = targetDate.toISOString().slice(0, 10);
      const dayIndex = 30 - i;
      const dayNum = String(targetDate.getDate()).padStart(2, '0');
      const monthNum = String(targetDate.getMonth() + 1).padStart(2, '0');
      const displayDate = `${dayNum}.${monthNum}`;
      const fullDisplayDate = `${dayNum}.${monthNum}.${targetDate.getFullYear()}`;
      const dayOfWeek = dayOfWeekNames[targetDate.getDay()];

      const matchedLogs = logsByDate.get(isoDate);

      let score = 0;
      let gratitude = 0;
      let affirmation = 0;
      let breath = 0;
      let intention = 0;
      let deeds = 0;
      let isRealLog = false;
      let notes = '';

      if (activeSimulation === 'ascending') {
        // Simulated Ascending Pattern: progress from 40% to 98%
        const progressFactor = (dayIndex / 30);
        score = Math.round(40 + Math.pow(progressFactor, 1.2) * 56 + (Math.sin(dayIndex * 0.9) * 3));
        gratitude = Math.min(20, Math.round(score * 0.22));
        affirmation = Math.min(20, Math.round(score * 0.20));
        breath = Math.min(20, Math.round(score * 0.21));
        intention = Math.min(20, Math.round(score * 0.19));
        deeds = Math.min(20, score - (gratitude + affirmation + breath + intention));
        notes = 'Моделирование: Восходящий квантовый скачок';
      } else if (activeSimulation === 'harmonic_wave') {
        // Simulated Harmonic Sine Wave (Biorhythm resonance)
        score = Math.round(68 + Math.sin(dayIndex / 2.4) * 22 + Math.cos(dayIndex / 4) * 7);
        score = Math.min(99, Math.max(35, score));
        gratitude = Math.min(20, Math.round(score * 0.21));
        affirmation = Math.min(20, Math.round(score * 0.20));
        breath = Math.min(20, Math.round(score * 0.22));
        intention = Math.min(20, Math.round(score * 0.19));
        deeds = Math.min(20, score - (gratitude + affirmation + breath + intention));
        notes = 'Моделирование: Гармонический биоритм';
      } else if (activeSimulation === 'zen_master') {
        // High Superposition 88-100%
        score = Math.round(90 + Math.sin(dayIndex * 1.5) * 8);
        score = Math.min(100, Math.max(82, score));
        gratitude = 20;
        affirmation = 20;
        breath = 20;
        intention = Math.min(20, score - 60 > 15 ? 20 : 15);
        deeds = Math.min(20, score - (gratitude + affirmation + breath + intention));
        notes = 'Моделирование: Мастерство суперпозиции';
      } else if (matchedLogs && matchedLogs.length > 0) {
        // Use real logged data (best log of that day)
        const bestLog = matchedLogs.reduce((prev, curr) => (curr.score > prev.score ? curr : prev), matchedLogs[0]);
        score = bestLog.score;
        gratitude = bestLog.pillars.gratitude;
        affirmation = bestLog.pillars.affirmation;
        breath = bestLog.pillars.breath;
        intention = bestLog.pillars.intention;
        deeds = bestLog.pillars.deeds;
        isRealLog = true;
        notes = bestLog.notes || 'Реальный срез оператора';
      } else if (i === 0) {
        // Today with live computed state
        score = currentLiveScore;
        gratitude = Math.min(20, Math.round(score * 0.2));
        affirmation = Math.min(20, Math.round(score * 0.2));
        breath = Math.min(20, Math.round(score * 0.2));
        intention = Math.min(20, Math.round(score * 0.2));
        deeds = Math.min(20, score - (gratitude + affirmation + breath + intention));
        isRealLog = true;
        notes = 'Текущий активный статус сегодня';
      } else {
        // Organic baseline curve interpolation for past days if log was not recorded
        const baseNoise = Math.sin(dayIndex * 0.7) * 9 + Math.cos(dayIndex * 1.3) * 6;
        const trendSlope = (dayIndex / 30) * 28;
        score = Math.min(95, Math.max(38, Math.round(48 + trendSlope + baseNoise)));
        gratitude = Math.min(20, Math.max(5, Math.round(score * 0.22)));
        affirmation = Math.min(20, Math.max(5, Math.round(score * 0.20)));
        breath = Math.min(20, Math.max(5, Math.round(score * 0.21)));
        intention = Math.min(20, Math.max(5, Math.round(score * 0.19)));
        deeds = Math.max(0, Math.min(20, score - (gratitude + affirmation + breath + intention)));
        notes = 'Адаптивная интерполяция хроники';
      }

      // Ensure sum matches score
      score = Math.min(100, Math.max(0, score));
      const resonantHz = Math.round(432 + (score / 100) * 531);

      let tierName = 'Инициация Поля';
      let tierCode = 'TIER·I';
      let tierColor = '#5c7ce8';

      if (score >= 95) {
        tierName = 'Абсолютная Суперпозиция';
        tierCode = 'TIER·V';
        tierColor = '#ffd700';
      } else if (score >= 80) {
        tierName = 'Высокая Когерентность';
        tierCode = 'TIER·IV';
        tierColor = '#e8b45a';
      } else if (score >= 60) {
        tierName = 'Квантовый Резонанс';
        tierCode = 'TIER·III';
        tierColor = '#5cd6e8';
      } else if (score >= 35) {
        tierName = 'Фазовая Синхронизация';
        tierCode = 'TIER·II';
        tierColor = '#b48ce8';
      }

      points.push({
        id: `day_${isoDate}_${dayIndex}`,
        dayIndex,
        date: isoDate,
        displayDate,
        fullDisplayDate,
        dayOfWeek,
        score,
        ma7: score, // will be computed in second pass
        resonantHz,
        tierName,
        tierCode,
        tierColor,
        delta: 0,
        isRealLog,
        pillars: {
          gratitude,
          affirmation,
          breath,
          intention,
          deeds
        },
        notes
      });
    }

    // Second pass: Calculate 7-day moving average and Day-over-Day delta
    for (let k = 0; k < points.length; k++) {
      // 7-day window moving average
      const windowStart = Math.max(0, k - 6);
      const windowPoints = points.slice(windowStart, k + 1);
      const avg = Math.round(windowPoints.reduce((s, p) => s + p.score, 0) / windowPoints.length);
      points[k].ma7 = avg;

      // Delta compared to previous day
      if (k > 0) {
        points[k].delta = points[k].score - points[k - 1].score;
      } else {
        points[k].delta = 0;
      }
    }

    return points;
  }, [historyLogs, activeSimulation]);

  // Set default selected point to the latest day
  useEffect(() => {
    if (thirtyDayData.length > 0 && !selectedDayPoint) {
      setSelectedDayPoint(thirtyDayData[thirtyDayData.length - 1]);
    }
  }, [thirtyDayData, selectedDayPoint]);

  // Filtered dataset according to selected range preset (7d, 14d, 30d)
  const displayData = useMemo(() => {
    if (selectedRange === '7d') return thirtyDayData.slice(-7);
    if (selectedRange === '14d') return thirtyDayData.slice(-14);
    return thirtyDayData;
  }, [thirtyDayData, selectedRange]);

  // 3. Key Metrics Calculated Over the 30-Day Horizon
  const metrics = useMemo(() => {
    if (thirtyDayData.length === 0) {
      return {
        current: 0,
        avg30: 0,
        peak: 0,
        peakDay: '',
        low: 0,
        momentum30: 0,
        streakDays: 0,
        stabilityScore: 100,
        superpositionDays: 0,
        coherentDays: 0,
        avgHz: 432
      };
    }

    const current = thirtyDayData[thirtyDayData.length - 1].score;
    const scores = thirtyDayData.map((d) => d.score);
    const avg30 = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const peak = Math.max(...scores);
    const peakPoint = thirtyDayData.find((d) => d.score === peak);
    const low = Math.min(...scores);
    
    // Momentum: difference between last 7-day average and first 7-day average
    const first7Avg = thirtyDayData.slice(0, 7).reduce((a, b) => a + b.score, 0) / 7;
    const last7Avg = thirtyDayData.slice(-7).reduce((a, b) => a + b.score, 0) / 7;
    const momentum30 = Math.round(last7Avg - first7Avg);

    // Consecutive Streak of High Coherence (>= 80%) ending today
    let streakDays = 0;
    for (let i = thirtyDayData.length - 1; i >= 0; i--) {
      if (thirtyDayData[i].score >= 80) streakDays++;
      else break;
    }

    // Days count by tier
    const superpositionDays = thirtyDayData.filter((d) => d.score >= 95).length;
    const coherentDays = thirtyDayData.filter((d) => d.score >= 80 && d.score < 95).length;

    // Stability / Consistency (low standard deviation => high stability)
    const variance = scores.reduce((sum, val) => sum + Math.pow(val - avg30, 2), 0) / scores.length;
    const stdDev = Math.sqrt(variance);
    const stabilityScore = Math.max(50, Math.round(100 - stdDev * 1.8));

    const avgHz = Math.round(thirtyDayData.reduce((sum, d) => sum + d.resonantHz, 0) / thirtyDayData.length);

    return {
      current,
      avg30,
      peak,
      peakDay: peakPoint ? `${peakPoint.displayDate} (${peakPoint.dayOfWeek})` : '',
      low,
      momentum30,
      streakDays,
      stabilityScore,
      superpositionDays,
      coherentDays,
      avgHz
    };
  }, [thirtyDayData]);

  // Play Harmonic Tone for Selected Day
  const playSelectedDayTone = (hz: number) => {
    setIsPlayingAudio(true);
    engine.playTone(hz, 0.7, 'sine');
    setTimeout(() => {
      engine.playTone(hz * 1.5, 0.5, 'sine');
    }, 200);
    setTimeout(() => {
      setIsPlayingAudio(false);
    }, 1500);
    triggerToast(`🎵 Частота резонанса: ${hz} Гц (${selectedDayPoint?.tierName || 'Квантовый уровень'})`);
  };

  // Quick Snapshot Record of Today's Score into localStorage
  const handleQuickRecordSnapshot = () => {
    try {
      const now = new Date();
      const todayRu = now.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const current = thirtyDayData[thirtyDayData.length - 1];

      const newLog: AlignmentScoreLog = {
        id: `qas_${Date.now()}`,
        timestamp: Date.now(),
        date: todayRu,
        displayTime: now.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        shortDate: `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}`,
        score: current.score,
        resonantHz: current.resonantHz,
        tierName: current.tierName,
        tierCode: current.tierCode,
        tierColor: current.tierColor,
        completedPillarsCount: Object.values(current.pillars).filter((v) => v >= 18).length,
        pillars: { ...current.pillars },
        notes: `Срез зафиксирован в 30-дневном тренде: ${current.tierName} (${current.resonantHz} Гц)`,
        source: 'manual'
      };

      const updated = [newLog, ...historyLogs.filter((l) => l.date !== todayRu)];
      localStorage.setItem(ALIGNMENT_STORAGE_KEY, JSON.stringify(updated));
      setHistoryLogs(updated);

      window.dispatchEvent(new CustomEvent('quantum:alignmentRecorded', { detail: newLog }));
      engine.triggerQuantumFlash();
      engine.playTone(963, 0.7, 'sine');
      triggerToast(`✨ Срез сегодняшнего дня (${current.score}%) успешно зафиксирован в квантовой хронике!`);
    } catch (e) {
      console.error('Failed to record snapshot:', e);
      triggerToast('⚠️ Ошибка при фиксации среза');
    }
  };

  // Export 30-Day Trend Data as CSV
  const handleExport30DayCSV = () => {
    try {
      const headers = [
        'День #',
        'Дата',
        'День Недели',
        'Индекс Сонастройки (%)',
        'Скользящая Средняя MA7 (%)',
        'Частота Резонанса (Гц)',
        'Уровень (Tier)',
        'Динамика Δ (%)',
        'Благодарность (20)',
        'Аффирмация (20)',
        'Дыхание (20)',
        'Мост Намерения (20)',
        'Деяния (20)',
        'Тип Записи'
      ];

      const rows = thirtyDayData.map((d) => [
        d.dayIndex,
        `"${d.fullDisplayDate}"`,
        `"${d.dayOfWeek}"`,
        d.score,
        d.ma7,
        d.resonantHz,
        `"${d.tierName}"`,
        d.delta > 0 ? `+${d.delta}` : d.delta,
        d.pillars.gratitude,
        d.pillars.affirmation,
        d.pillars.breath,
        d.pillars.intention,
        d.pillars.deeds,
        `"${d.isRealLog ? 'Реальный срез' : 'Интерполяция'}"`
      ]);

      const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `quantum_alignment_30day_trend_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      triggerToast(`📥 30-дневный тренд успешно экспортирован (${thirtyDayData.length} дней)!`);
    } catch (e) {
      console.error('CSV Export Error:', e);
      triggerToast('⚠️ Ошибка экспорта CSV');
    }
  };

  // Custom Chart Tooltip
  const CustomChartTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;
    const dataPoint: DayAlignmentPoint = payload[0]?.payload;
    if (!dataPoint) return null;

    return (
      <div
        style={{
          background: 'linear-gradient(145deg, rgba(14,24,42,0.97), rgba(8,14,26,0.98))',
          border: `1px solid ${dataPoint.tierColor}60`,
          borderRadius: '10px',
          padding: '12px 14px',
          boxShadow: `0 12px 32px rgba(0,0,0,0.8), 0 0 20px ${dataPoint.tierColor}30`,
          minWidth: '220px',
          maxWidth: '280px',
          backdropFilter: 'blur(12px)',
          fontFamily: 'var(--font-sans)',
          color: '#fff',
          zIndex: 999
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '6px' }}>
          <div>
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#f1f6fd' }}>
              {dataPoint.fullDisplayDate}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--mut)', marginLeft: '6px' }}>
              ({dataPoint.dayOfWeek}) · День {dataPoint.dayIndex}/30
            </span>
          </div>
          <span
            style={{
              fontSize: '10px',
              fontFamily: 'var(--font-mono)',
              padding: '2px 6px',
              borderRadius: '4px',
              background: `${dataPoint.tierColor}20`,
              color: dataPoint.tierColor,
              border: `1px solid ${dataPoint.tierColor}50`
            }}
          >
            {dataPoint.tierCode}
          </span>
        </div>

        {/* Big Score & Delta */}
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '8px' }}>
          <div>
            <span style={{ fontSize: '11px', color: 'var(--mut)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
              Сонастройка:
            </span>
            <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: 'var(--font-display)', color: dataPoint.tierColor, textShadow: `0 0 12px ${dataPoint.tierColor}60` }}>
              {dataPoint.score}%
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '11px', color: dataPoint.delta >= 0 ? '#46c39d' : '#ff6f61', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
              {dataPoint.delta > 0 ? `▲ +${dataPoint.delta}%` : dataPoint.delta < 0 ? `▼ ${dataPoint.delta}%` : '● 0%'}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--mut)' }}>
              MA7: <b style={{ color: '#f6d590' }}>{dataPoint.ma7}%</b>
            </div>
          </div>
        </div>

        {/* Frequency */}
        <div style={{ fontSize: '11px', color: '#a8ecf6', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <span>🌀 Резонанс:</span>
          <b>{dataPoint.resonantHz} Гц</b>
        </div>

        {/* Mini 5 Pillars Breakdown */}
        <div style={{ background: 'rgba(0,0,0,0.35)', padding: '6px 8px', borderRadius: '6px', fontSize: '10.5px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px', color: '#5cd6e8' }}>
            <span>🌌 Благодарность</span>
            <b>{dataPoint.pillars.gratitude}/20</b>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px', color: '#f2789f' }}>
            <span>🌸 Аффирмация</span>
            <b>{dataPoint.pillars.affirmation}/20</b>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px', color: '#46c39d' }}>
            <span>🫁 Дыхание 4-7-8</span>
            <b>{dataPoint.pillars.breath}/20</b>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px', color: '#e8b45a' }}>
            <span>🎯 Фокус-Мост</span>
            <b>{dataPoint.pillars.intention}/20</b>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: '#b48ce8' }}>
            <span>💛 Деяния / Аскеза</span>
            <b>{dataPoint.pillars.deeds}/20</b>
          </div>
        </div>

        {dataPoint.isRealLog && (
          <div style={{ marginTop: '6px', fontSize: '9.5px', color: '#46c39d', textAlign: 'right' }}>
            ✓ Зафиксированный срез
          </div>
        )}
      </div>
    );
  };

  return (
    <section id="quantumAlignment30DayTrendSec" className="sec-pad" style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="container" style={{ maxWidth: '1160px', margin: '0 auto', padding: '0 16px' }}>
        
        {/* Section Header */}
        <div className="sec-head" style={{ textAlign: 'center', marginBottom: '26px' }}>
          <div className="sec-tag">✦ 30-DAY QUANTUM COHERENCE TRAJECTORY ✦</div>
          <h2 className="sec-title" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(20px, 3.2vw, 30px)', color: '#f1f6fd', textShadow: '0 0 24px rgba(92,214,232,0.4)', justifyContent: 'center', letterSpacing: '0.015em' }}>
            30-Дневный Тренд Квантовой Сонастройки
          </h2>
          <p className="sec-sub" style={{ maxWidth: '760px', margin: '0 auto', fontSize: '13.5px', color: 'var(--txt-dim)', lineHeight: '1.7' }}>
            Визуализация эволюции вашего индекса согласованности (QAS), 7-дневной скользящей средней, спектра частот и гармоники 5 столпов за последний календарный месяц
          </p>
        </div>

        {/* 4 Summary Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px', marginBottom: '20px' }}>
          
          {/* Card 1: 30-Day Mean */}
          <div className="sigil-frame" style={{ padding: '16px', background: 'linear-gradient(180deg, rgba(14,24,42,0.85) 0%, rgba(8,14,26,0.9) 100%)', borderTop: '3px solid #5cd6e8' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--mut)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Среднее за 30 дней
              </span>
              <span style={{ fontSize: '16px' }}>📊</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800, color: '#5cd6e8', textShadow: '0 0 16px rgba(92,214,232,0.4)' }}>
                {metrics.avg30}%
              </span>
              <span style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>
                ({metrics.avgHz} Гц)
              </span>
            </div>
            <div style={{ fontSize: '11px', color: 'var(--mut)', marginTop: '4px' }}>
              Текущий срез сегодня: <b style={{ color: '#fff' }}>{metrics.current}%</b>
            </div>
          </div>

          {/* Card 2: Peak Alignment */}
          <div className="sigil-frame" style={{ padding: '16px', background: 'linear-gradient(180deg, rgba(14,24,42,0.85) 0%, rgba(8,14,26,0.9) 100%)', borderTop: '3px solid #ffd700' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--mut)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Пик Суперпозиции
              </span>
              <span style={{ fontSize: '16px' }}>👑</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800, color: '#ffd700', textShadow: '0 0 16px rgba(255,215,0,0.4)' }}>
                {metrics.peak}%
              </span>
              <span style={{ fontSize: '11px', color: 'var(--gold2)' }}>
                {metrics.peakDay}
              </span>
            </div>
            <div style={{ fontSize: '11px', color: 'var(--mut)', marginTop: '4px' }}>
              Дней в Tier V (≥95%): <b style={{ color: '#ffd700' }}>{metrics.superpositionDays}</b> из 30
            </div>
          </div>

          {/* Card 3: 30D Momentum */}
          <div className="sigil-frame" style={{ padding: '16px', background: 'linear-gradient(180deg, rgba(14,24,42,0.85) 0%, rgba(8,14,26,0.9) 100%)', borderTop: `3px solid ${metrics.momentum30 >= 0 ? '#46c39d' : '#ff6f61'}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--mut)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                30D Динамика / Тренд
              </span>
              <span style={{ fontSize: '16px' }}>🚀</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800, color: metrics.momentum30 >= 0 ? '#46c39d' : '#ff6f61' }}>
                {metrics.momentum30 > 0 ? `+${metrics.momentum30}%` : `${metrics.momentum30}%`}
              </span>
              <span style={{ fontSize: '11.5px', color: metrics.momentum30 >= 0 ? 'var(--teal)' : '#ff6f61' }}>
                {metrics.momentum30 >= 0 ? 'Восходящий вектор' : 'Спад активности'}
              </span>
            </div>
            <div style={{ fontSize: '11px', color: 'var(--mut)', marginTop: '4px' }}>
              Серия когерентности (≥80%): <b style={{ color: '#46c39d' }}>{metrics.streakDays} дн.</b>
            </div>
          </div>

          {/* Card 4: Stability Index */}
          <div className="sigil-frame" style={{ padding: '16px', background: 'linear-gradient(180deg, rgba(14,24,42,0.85) 0%, rgba(8,14,26,0.9) 100%)', borderTop: '3px solid #b48ce8' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--mut)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Индекс Устойчивости
              </span>
              <span style={{ fontSize: '16px' }}>🛡️</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 800, color: '#b48ce8', textShadow: '0 0 16px rgba(180,140,232,0.4)' }}>
                {metrics.stabilityScore}%
              </span>
              <span style={{ fontSize: '11px', color: '#d0deed' }}>
                {metrics.stabilityScore >= 85 ? 'Высокая стабильность' : 'Умеренная волатильность'}
              </span>
            </div>
            <div style={{ fontSize: '11px', color: 'var(--mut)', marginTop: '4px' }}>
              Дней высокой сонастройки (≥80%): <b style={{ color: '#fff' }}>{metrics.coherentDays + metrics.superpositionDays}</b> / 30
            </div>
          </div>

        </div>

        {/* Master Chart Container Card */}
        <div
          ref={chartContainerRef}
          className="sigil-frame"
          style={{
            padding: 'clamp(16px, 2.5vw, 26px)',
            background: 'linear-gradient(180deg, rgba(12,20,36,0.95) 0%, rgba(6,11,20,0.98) 100%)',
            border: '1px solid rgba(92,214,232,0.25)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.7), 0 0 30px rgba(92,214,232,0.1)',
            marginBottom: '20px',
            position: 'relative'
          }}
        >
          {/* Controls Bar: View Modes & Range Selectors */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '14px' }}>
            
            {/* View Mode Buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              <button
                type="button"
                onClick={() => setViewMode('coherence_trend')}
                className={`btn btn-sm ${viewMode === 'coherence_trend' ? 'active' : ''}`}
                style={{
                  fontSize: '11.5px',
                  padding: '5px 12px',
                  borderColor: viewMode === 'coherence_trend' ? 'var(--cyan)' : 'rgba(255,255,255,0.12)',
                  background: viewMode === 'coherence_trend' ? 'rgba(92,214,232,0.18)' : 'rgba(0,0,0,0.3)',
                  color: viewMode === 'coherence_trend' ? '#fff' : 'var(--txt-dim)',
                  cursor: 'pointer'
                }}
              >
                <span>📈 Индекс Сонастройки (QAS)</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('pillars_breakdown')}
                className={`btn btn-sm ${viewMode === 'pillars_breakdown' ? 'active' : ''}`}
                style={{
                  fontSize: '11.5px',
                  padding: '5px 12px',
                  borderColor: viewMode === 'pillars_breakdown' ? 'var(--gold)' : 'rgba(255,255,255,0.12)',
                  background: viewMode === 'pillars_breakdown' ? 'rgba(232,180,90,0.18)' : 'rgba(0,0,0,0.3)',
                  color: viewMode === 'pillars_breakdown' ? '#fff' : 'var(--txt-dim)',
                  cursor: 'pointer'
                }}
              >
                <span>🏛️ Разложение по 5 Столпам</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('frequency_spectrum')}
                className={`btn btn-sm ${viewMode === 'frequency_spectrum' ? 'active' : ''}`}
                style={{
                  fontSize: '11.5px',
                  padding: '5px 12px',
                  borderColor: viewMode === 'frequency_spectrum' ? '#b48ce8' : 'rgba(255,255,255,0.12)',
                  background: viewMode === 'frequency_spectrum' ? 'rgba(180,140,232,0.18)' : 'rgba(0,0,0,0.3)',
                  color: viewMode === 'frequency_spectrum' ? '#fff' : 'var(--txt-dim)',
                  cursor: 'pointer'
                }}
              >
                <span>🌀 Спектр Частот (Гц)</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('stability_delta')}
                className={`btn btn-sm ${viewMode === 'stability_delta' ? 'active' : ''}`}
                style={{
                  fontSize: '11.5px',
                  padding: '5px 12px',
                  borderColor: viewMode === 'stability_delta' ? '#46c39d' : 'rgba(255,255,255,0.12)',
                  background: viewMode === 'stability_delta' ? 'rgba(70,195,157,0.18)' : 'rgba(0,0,0,0.3)',
                  color: viewMode === 'stability_delta' ? '#fff' : 'var(--txt-dim)',
                  cursor: 'pointer'
                }}
              >
                <span>📊 Динамика & Дельта (Δ)</span>
              </button>
            </div>

            {/* Range Presets & Overlays */}
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              
              {/* Overlay Toggles */}
              {viewMode === 'coherence_trend' && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowMA7(!showMA7)}
                    style={{
                      fontSize: '10.5px',
                      padding: '4px 8px',
                      borderRadius: '5px',
                      border: `1px solid ${showMA7 ? '#f6d590' : 'rgba(255,255,255,0.1)'}`,
                      background: showMA7 ? 'rgba(246,213,144,0.15)' : 'transparent',
                      color: showMA7 ? '#f6d590' : 'var(--mut)',
                      cursor: 'pointer'
                    }}
                    title="Включить / выключить 7-дневную скользящую среднюю"
                  >
                    {showMA7 ? '✓ MA-7 тренд' : '+ MA-7'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowTierZones(!showTierZones)}
                    style={{
                      fontSize: '10.5px',
                      padding: '4px 8px',
                      borderRadius: '5px',
                      border: `1px solid ${showTierZones ? '#5cd6e8' : 'rgba(255,255,255,0.1)'}`,
                      background: showTierZones ? 'rgba(92,214,232,0.12)' : 'transparent',
                      color: showTierZones ? '#5cd6e8' : 'var(--mut)',
                      cursor: 'pointer'
                    }}
                    title="Отображать цветовые зоны уровней (Tier Zones)"
                  >
                    {showTierZones ? '✓ Зоны уровней' : '+ Зоны уровней'}
                  </button>
                </>
              )}

              {/* Range Selector: 7D / 14D / 30D */}
              <div style={{ display: 'inline-flex', background: 'rgba(0,0,0,0.5)', padding: '2px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)' }}>
                {(['7d', '14d', '30d'] as RangePreset[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedRange(r)}
                    style={{
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontFamily: 'var(--font-mono)',
                      borderRadius: '4px',
                      border: 'none',
                      background: selectedRange === r ? 'rgba(92,214,232,0.3)' : 'transparent',
                      color: selectedRange === r ? '#fff' : 'var(--mut)',
                      fontWeight: selectedRange === r ? 700 : 400,
                      cursor: 'pointer'
                    }}
                  >
                    {r.toUpperCase()}
                  </button>
                ))}
              </div>

            </div>

          </div>

          {/* MAIN RECHARTS CANVAS */}
          <div style={{ width: '100%', height: '360px', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              {viewMode === 'coherence_trend' ? (
                <AreaChart
                  data={displayData}
                  margin={{ top: 15, right: 15, left: -10, bottom: 5 }}
                  onClick={(e: any) => {
                    if (e && e.activePayload && e.activePayload[0]) {
                      setSelectedDayPoint(e.activePayload[0].payload);
                    }
                  }}
                >
                  <defs>
                    <linearGradient id="qasScoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5cd6e8" stopOpacity={0.6} />
                      <stop offset="50%" stopColor="#b48ce8" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#5c7ce8" stopOpacity={0.02} />
                    </linearGradient>

                    <linearGradient id="ma7Grad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#ffd700" />
                      <stop offset="100%" stopColor="#f6d590" />
                    </linearGradient>
                  </defs>

                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />

                  <XAxis
                    dataKey="displayDate"
                    stroke="rgba(255,255,255,0.4)"
                    tick={{ fill: 'var(--mut)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                    tickLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                  />

                  <YAxis
                    domain={[0, 100]}
                    ticks={[0, 20, 35, 60, 80, 95, 100]}
                    stroke="rgba(255,255,255,0.4)"
                    tick={{ fill: 'var(--mut)', fontSize: 10.5, fontFamily: 'var(--font-mono)' }}
                    tickLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                    unit="%"
                  />

                  <Tooltip content={<CustomChartTooltip />} />

                  {/* Tier Reference Background Zones */}
                  {showTierZones && (
                    <>
                      {/* Tier V Zone */}
                      <ReferenceArea y1={95} y2={100} shape={(props: any) => <rect {...props} fill="#ffd700" fillOpacity={0.07} />} />
                      {/* Tier IV Zone */}
                      <ReferenceArea y1={80} y2={95} shape={(props: any) => <rect {...props} fill="#e8b45a" fillOpacity={0.04} />} />
                      {/* Tier III Zone */}
                      <ReferenceArea y1={60} y2={80} shape={(props: any) => <rect {...props} fill="#5cd6e8" fillOpacity={0.03} />} />
                    </>
                  )}

                  {/* Key Reference Lines */}
                  <ReferenceLine y={80} stroke="#e8b45a" strokeDasharray="4 4" strokeOpacity={0.5} label={{ value: 'Высокая когерентность (80%)', fill: '#e8b45a', fontSize: 10, position: 'insideTopRight' }} />
                  <ReferenceLine y={95} stroke="#ffd700" strokeDasharray="3 3" strokeOpacity={0.6} label={{ value: 'Суперпозиция (95%)', fill: '#ffd700', fontSize: 10, position: 'insideTopRight' }} />

                  {/* Main Score Area */}
                  <Area
                    type="monotone"
                    dataKey="score"
                    name="Индекс Сонастройки (%)"
                    stroke="#5cd6e8"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#qasScoreGrad)"
                    activeDot={{ r: 7, stroke: '#ffffff', strokeWidth: 2, fill: '#5cd6e8' }}
                  />

                  {/* 7-Day Moving Average Line */}
                  {showMA7 && (
                    <Line
                      type="monotone"
                      dataKey="ma7"
                      name="Скользящая Средняя (MA7)"
                      stroke="#ffd700"
                      strokeWidth={2}
                      strokeDasharray="5 4"
                      dot={false}
                      activeDot={{ r: 5, stroke: '#ffd700', fill: '#000' }}
                    />
                  )}
                </AreaChart>
              ) : viewMode === 'pillars_breakdown' ? (
                <AreaChart
                  data={displayData}
                  margin={{ top: 15, right: 15, left: -10, bottom: 5 }}
                  onClick={(e: any) => {
                    if (e && e.activePayload && e.activePayload[0]) {
                      setSelectedDayPoint(e.activePayload[0].payload);
                    }
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="displayDate" stroke="rgba(255,255,255,0.4)" tick={{ fill: 'var(--mut)', fontSize: 11, fontFamily: 'var(--font-mono)' }} />
                  <YAxis domain={[0, 100]} ticks={[0, 20, 40, 60, 80, 100]} stroke="rgba(255,255,255,0.4)" tick={{ fill: 'var(--mut)', fontSize: 10.5, fontFamily: 'var(--font-mono)' }} unit="%" />
                  <Tooltip content={<CustomChartTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />

                  {/* 5 Stacked Pillars */}
                  <Area type="monotone" dataKey="pillars.gratitude" name="🌌 Благодарность (20)" stackId="1" stroke="#5cd6e8" fill="#5cd6e8" fillOpacity={0.7} />
                  <Area type="monotone" dataKey="pillars.affirmation" name="🌸 Аффирмация (20)" stackId="1" stroke="#f2789f" fill="#f2789f" fillOpacity={0.7} />
                  <Area type="monotone" dataKey="pillars.breath" name="🫁 Дыхание (20)" stackId="1" stroke="#46c39d" fill="#46c39d" fillOpacity={0.7} />
                  <Area type="monotone" dataKey="pillars.intention" name="🎯 Фокус-Мост (20)" stackId="1" stroke="#e8b45a" fill="#e8b45a" fillOpacity={0.7} />
                  <Area type="monotone" dataKey="pillars.deeds" name="💛 Деяния (20)" stackId="1" stroke="#b48ce8" fill="#b48ce8" fillOpacity={0.7} />
                </AreaChart>
              ) : viewMode === 'frequency_spectrum' ? (
                <LineChart
                  data={displayData}
                  margin={{ top: 15, right: 15, left: -10, bottom: 5 }}
                  onClick={(e: any) => {
                    if (e && e.activePayload && e.activePayload[0]) {
                      setSelectedDayPoint(e.activePayload[0].payload);
                    }
                  }}
                >
                  <defs>
                    <linearGradient id="hzLineGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#5cd6e8" />
                      <stop offset="50%" stopColor="#b48ce8" />
                      <stop offset="100%" stopColor="#ffd700" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="displayDate" stroke="rgba(255,255,255,0.4)" tick={{ fill: 'var(--mut)', fontSize: 11, fontFamily: 'var(--font-mono)' }} />
                  <YAxis domain={[400, 1000]} ticks={[432, 528, 639, 741, 852, 963]} stroke="rgba(255,255,255,0.4)" tick={{ fill: 'var(--mut)', fontSize: 10.5, fontFamily: 'var(--font-mono)' }} unit=" Гц" />
                  <Tooltip content={<CustomChartTooltip />} />

                  {/* Solfeggio Reference Lines */}
                  <ReferenceLine y={432} stroke="#5c7ce8" strokeDasharray="3 3" strokeOpacity={0.4} label={{ value: '432 Гц · Базовый', fill: '#5c7ce8', fontSize: 10 }} />
                  <ReferenceLine y={528} stroke="#46c39d" strokeDasharray="3 3" strokeOpacity={0.4} label={{ value: '528 Гц · Трансформация', fill: '#46c39d', fontSize: 10 }} />
                  <ReferenceLine y={741} stroke="#5cd6e8" strokeDasharray="3 3" strokeOpacity={0.4} label={{ value: '741 Гц · Интуиция', fill: '#5cd6e8', fontSize: 10 }} />
                  <ReferenceLine y={963} stroke="#ffd700" strokeDasharray="3 3" strokeOpacity={0.5} label={{ value: '963 Гц · Суперпозиция', fill: '#ffd700', fontSize: 10 }} />

                  <Line type="monotone" dataKey="resonantHz" name="Частота Резонанса (Гц)" stroke="url(#hzLineGrad)" strokeWidth={3} dot={{ r: 4, stroke: '#ffffff', strokeWidth: 1.5, fill: '#b48ce8' }} activeDot={{ r: 8, stroke: '#ffd700', fill: '#ffffff' }} />
                </LineChart>
              ) : (
                <BarChart
                  data={displayData}
                  margin={{ top: 15, right: 15, left: -10, bottom: 5 }}
                  onClick={(e: any) => {
                    if (e && e.activePayload && e.activePayload[0]) {
                      setSelectedDayPoint(e.activePayload[0].payload);
                    }
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="displayDate" stroke="rgba(255,255,255,0.4)" tick={{ fill: 'var(--mut)', fontSize: 11, fontFamily: 'var(--font-mono)' }} />
                  <YAxis domain={[-30, 30]} stroke="rgba(255,255,255,0.4)" tick={{ fill: 'var(--mut)', fontSize: 10.5, fontFamily: 'var(--font-mono)' }} unit="%" />
                  <Tooltip content={<CustomChartTooltip />} />
                  <ReferenceLine y={0} stroke="rgba(255,255,255,0.3)" />

                  <Bar
                    dataKey="delta"
                    name="Суточный прирост Δ (%)"
                    shape={(props: any) => {
                      const { x, y, width, height, value } = props;
                      const isPositive = value >= 0;
                      const fillColor = isPositive ? '#46c39d' : '#ff6f61';
                      return (
                        <rect
                          x={x}
                          y={isPositive ? y : y}
                          width={width}
                          height={Math.max(2, Math.abs(height))}
                          fill={fillColor}
                          rx={3}
                          opacity={0.85}
                        />
                      );
                    }}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Bottom Interactive Legend / Day Inspector */}
          <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '16px' }}>
            
            {/* Selected Day Inspector Box */}
            {selectedDayPoint && (
              <div
                style={{
                  background: 'rgba(0,0,0,0.45)',
                  borderRadius: '10px',
                  padding: '14px 16px',
                  border: `1px solid ${selectedDayPoint.tierColor}40`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '10px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontSize: '11px', color: 'var(--mut)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                      Срез выбранного дня:
                    </span>
                    <div style={{ fontSize: '15px', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span>📅 {selectedDayPoint.fullDisplayDate} ({selectedDayPoint.dayOfWeek})</span>
                      <span style={{ fontSize: '11px', color: 'var(--mut)' }}>День {selectedDayPoint.dayIndex}/30</span>
                    </div>
                  </div>

                  <span
                    style={{
                      fontSize: '11px',
                      fontFamily: 'var(--font-mono)',
                      padding: '3px 8px',
                      borderRadius: '5px',
                      border: `1px solid ${selectedDayPoint.tierColor}`,
                      color: selectedDayPoint.tierColor,
                      background: `${selectedDayPoint.tierColor}15`,
                      fontWeight: 700
                    }}
                  >
                    {selectedDayPoint.tierCode} · {selectedDayPoint.score}%
                  </span>
                </div>

                {/* 5 Pillars Horizontal Mini Bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--mut)', marginBottom: '4px' }}>
                    <span>Столпы когерентности ({(Object.values(selectedDayPoint.pillars) as number[]).reduce((a: number, b: number) => a + b, 0)}/100):</span>
                    <span style={{ color: selectedDayPoint.tierColor }}>{selectedDayPoint.resonantHz} Гц</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', display: 'flex', gap: '2px', overflow: 'hidden', padding: '1px' }}>
                    <div style={{ width: `${(selectedDayPoint.pillars.gratitude / 20) * 20}%`, background: '#5cd6e8', borderRadius: '2px' }} title="Благодарность" />
                    <div style={{ width: `${(selectedDayPoint.pillars.affirmation / 20) * 20}%`, background: '#f2789f', borderRadius: '2px' }} title="Аффирмация" />
                    <div style={{ width: `${(selectedDayPoint.pillars.breath / 20) * 20}%`, background: '#46c39d', borderRadius: '2px' }} title="Дыхание" />
                    <div style={{ width: `${(selectedDayPoint.pillars.intention / 20) * 20}%`, background: '#e8b45a', borderRadius: '2px' }} title="Мост намерения" />
                    <div style={{ width: `${(selectedDayPoint.pillars.deeds / 20) * 20}%`, background: '#b48ce8', borderRadius: '2px' }} title="Деяния & Аскезы" />
                  </div>
                </div>

                {/* Actions for Selected Day */}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => playSelectedDayTone(selectedDayPoint.resonantHz)}
                    className="btn btn-sm"
                    style={{
                      fontSize: '11px',
                      padding: '4px 10px',
                      borderColor: 'rgba(92,214,232,0.4)',
                      color: '#5cd6e8',
                      background: 'rgba(92,214,232,0.08)',
                      cursor: 'pointer'
                    }}
                  >
                    <span>{isPlayingAudio ? '🔊 Звучит...' : `🔈 Прослушать ${selectedDayPoint.resonantHz} Гц`}</span>
                  </button>

                  <span style={{ fontSize: '11.5px', color: 'var(--txt-dim)', display: 'flex', alignItems: 'center' }}>
                    <i>«{selectedDayPoint.notes || selectedDayPoint.tierName}»</i>
                  </span>
                </div>
              </div>
            )}

            {/* Quick Actions & Simulation Toolkit */}
            <div
              style={{
                background: 'rgba(0,0,0,0.3)',
                borderRadius: '10px',
                padding: '14px 16px',
                border: '1px solid rgba(255,255,255,0.08)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '10px'
              }}
            >
              <div>
                <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#f1f6fd', marginBottom: '4px' }}>
                  ⚡ Управление трендом и синхронизация
                </div>
                <div style={{ fontSize: '11px', color: 'var(--mut)', lineHeight: '1.45' }}>
                  Зафиксируйте моментальный срез, экспортируйте 30-дневный лог или примените моделирование динамики.
                </div>
              </div>

              {/* Simulation Mode Switcher */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '10.5px', color: 'var(--dim)', fontFamily: 'var(--font-mono)' }}>Моделирование:</span>
                
                <button
                  type="button"
                  onClick={() => setActiveSimulation('real_only')}
                  style={{
                    fontSize: '10.5px',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    border: `1px solid ${activeSimulation === 'real_only' ? '#5cd6e8' : 'rgba(255,255,255,0.1)'}`,
                    background: activeSimulation === 'real_only' ? 'rgba(92,214,232,0.2)' : 'transparent',
                    color: activeSimulation === 'real_only' ? '#fff' : 'var(--mut)',
                    cursor: 'pointer'
                  }}
                >
                  Реальные данные
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSimulation('ascending')}
                  style={{
                    fontSize: '10.5px',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    border: `1px solid ${activeSimulation === 'ascending' ? '#ffd700' : 'rgba(255,255,255,0.1)'}`,
                    background: activeSimulation === 'ascending' ? 'rgba(255,215,0,0.2)' : 'transparent',
                    color: activeSimulation === 'ascending' ? '#fff' : 'var(--mut)',
                    cursor: 'pointer'
                  }}
                  title="Симуляция прогрессивного роста сонастройки с 40% до 98%"
                >
                  Восходящий рост
                </button>

                <button
                  type="button"
                  onClick={() => setActiveSimulation('harmonic_wave')}
                  style={{
                    fontSize: '10.5px',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    border: `1px solid ${activeSimulation === 'harmonic_wave' ? '#b48ce8' : 'rgba(255,255,255,0.1)'}`,
                    background: activeSimulation === 'harmonic_wave' ? 'rgba(180,140,232,0.2)' : 'transparent',
                    color: activeSimulation === 'harmonic_wave' ? '#fff' : 'var(--mut)',
                    cursor: 'pointer'
                  }}
                  title="Симуляция циклической биоритмической синусоиды"
                >
                  Гармоническая волна
                </button>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={handleQuickRecordSnapshot}
                  className="btn btn-sm gold"
                  style={{
                    fontSize: '11px',
                    padding: '5px 12px',
                    cursor: 'pointer',
                    fontWeight: 700
                  }}
                >
                  <span>✦ Зафиксировать срез сегодня</span>
                </button>

                <button
                  type="button"
                  onClick={handleExport30DayCSV}
                  className="btn btn-sm"
                  style={{
                    fontSize: '11px',
                    padding: '5px 12px',
                    borderColor: 'rgba(255,255,255,0.15)',
                    color: 'var(--txt-dim)',
                    background: 'transparent',
                    cursor: 'pointer'
                  }}
                >
                  <span>📥 Экспорт 30D CSV</span>
                </button>
              </div>
            </div>

          </div>

          {/* Floating Toast Notification */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                style={{
                  position: 'absolute',
                  bottom: '20px',
                  right: '20px',
                  background: 'linear-gradient(135deg, rgba(14,24,42,0.98), rgba(8,14,26,0.98))',
                  border: '1px solid rgba(92,214,232,0.6)',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.8), 0 0 20px rgba(92,214,232,0.4)',
                  padding: '10px 16px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#fff',
                  zIndex: 100,
                  maxWidth: '360px',
                  backdropFilter: 'blur(10px)'
                }}
              >
                {toastMessage}
              </motion.div>
            )}
          </AnimatePresence>

        </div>

      </div>
    </section>
  );
};
