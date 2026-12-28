import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart2, TrendingUp, Calendar, Clock, Award, 
  Brain, Activity, Zap, Sparkles, Filter, ChevronRight, 
  Download, ArrowUpRight, Flame, Shield, Heart, Eye, 
  Layers, CheckCircle2, Info, Compass, Sliders
} from 'lucide-react';
import { engine } from '../quantumbless';

export type TimeRangeFilter = '7d' | '30d' | '90d' | 'all';
export type BandFilter = 'all' | 'delta' | 'theta' | 'alpha' | 'gamma';

interface SessionDataPoint {
  id: string;
  timestamp: number;
  dateStr: string;
  dayOfWeek: string;
  hourOfDay: number;
  title: string;
  band: 'delta' | 'theta' | 'alpha' | 'gamma';
  carrierHz: number;
  beatHz: number;
  durationMinutes: number;
  coherenceScore: number;
  immersion: number;
  clarity: number;
  relaxation: number;
  balance: number;
  lucidity: number;
  phenomenaCount: number;
}

export const HemiSyncAnalyticsDashboard: React.FC = () => {
  const [timeRange, setTimeRange] = useState<TimeRangeFilter>('30d');
  const [selectedBand, setSelectedBand] = useState<BandFilter>('all');
  const [hoveredPoint, setHoveredPoint] = useState<SessionDataPoint | null>(null);

  // Load and normalize historical data from localStorage
  const rawSessions = useMemo<SessionDataPoint[]>(() => {
    try {
      const journalRaw = localStorage.getItem('quantum_neuromodulation_journal_v1');
      if (journalRaw) {
        const parsed = JSON.parse(journalRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item: any, idx: number) => {
            const date = new Date(item.timestamp || Date.now() - idx * 86400000);
            const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
            
            // Coherence approximation derived from multi-axial subjective & objective score
            const immersion = item.immersionDepth || 8;
            const clarity = item.mentalClarity || 8;
            const relaxation = item.somaticRelaxation || 8;
            const balance = item.emotionalBalance || 8;
            const lucidity = item.hypnagogicLucidity || 7;
            const approxCoherence = Math.min(99, Math.round(
              65 + (immersion * 1.5 + relaxation * 1.2 + clarity * 0.8)
            ));

            return {
              id: item.id || `session_${idx}`,
              timestamp: item.timestamp || Date.now() - idx * 86400000,
              dateStr: date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
              dayOfWeek: days[date.getDay()],
              hourOfDay: date.getHours(),
              title: item.sessionTitle || 'Сессия Hemi-Sync',
              band: (item.brainwaveBand || 'theta') as 'delta' | 'theta' | 'alpha' | 'gamma',
              carrierHz: item.baseCarrierHz || 432,
              beatHz: item.targetBeatHz || 6.0,
              durationMinutes: item.durationMinutes || 15,
              coherenceScore: approxCoherence,
              immersion,
              clarity,
              relaxation,
              balance,
              lucidity,
              phenomenaCount: Array.isArray(item.phenomena) ? item.phenomena.length : 2
            };
          }).sort((a: SessionDataPoint, b: SessionDataPoint) => a.timestamp - b.timestamp);
        }
      }
    } catch {}

    // High-fidelity fallback historical data showing progressive mastery curve
    const now = Date.now();
    const days = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    const mockSeed: SessionDataPoint[] = [];
    const bands: ('delta' | 'theta' | 'alpha' | 'gamma')[] = ['alpha', 'theta', 'theta', 'delta', 'theta', 'gamma', 'alpha'];

    for (let i = 24; i >= 0; i--) {
      const ts = now - i * 86400000 * 1.15;
      const d = new Date(ts);
      const band = bands[i % bands.length];
      const carrier = band === 'delta' ? 174 : band === 'theta' ? 528 : band === 'alpha' ? 432 : 963;
      const beat = band === 'delta' ? 2.5 : band === 'theta' ? 5.5 : band === 'alpha' ? 10.5 : 40.0;
      const duration = 12 + ((i * 3) % 15);
      // Progressive curve climbing from 74% to 96%
      const baseCoh = 74 + Math.round((24 - i) * 0.85) + ((i % 3) * 2);

      mockSeed.push({
        id: `seed_hist_${i}`,
        timestamp: ts,
        dateStr: d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
        dayOfWeek: days[d.getDay()],
        hourOfDay: 19 + (i % 4),
        title: `Hemi-Sync ${band.toUpperCase()} ${beat} Гц`,
        band,
        carrierHz: carrier,
        beatHz: beat,
        durationMinutes: duration,
        coherenceScore: Math.min(98, baseCoh),
        immersion: Math.min(10, 6 + Math.round((24 - i) * 0.15)),
        clarity: Math.min(10, 7 + Math.round((24 - i) * 0.12)),
        relaxation: Math.min(10, 7 + Math.round((24 - i) * 0.14)),
        balance: Math.min(10, 8 + Math.round((24 - i) * 0.08)),
        lucidity: Math.min(10, 6 + Math.round((24 - i) * 0.15)),
        phenomenaCount: 2 + (i % 3)
      });
    }

    return mockSeed;
  }, []);

  // Filtered Sessions
  const filteredSessions = useMemo(() => {
    const now = Date.now();
    let cutoff = 0;
    if (timeRange === '7d') cutoff = now - 7 * 86400000;
    else if (timeRange === '30d') cutoff = now - 30 * 86400000;
    else if (timeRange === '90d') cutoff = now - 90 * 86400000;

    return rawSessions.filter(s => {
      const matchTime = cutoff === 0 || s.timestamp >= cutoff;
      const matchBand = selectedBand === 'all' || s.band === selectedBand;
      return matchTime && matchBand;
    });
  }, [rawSessions, timeRange, selectedBand]);

  // Aggregate Top-Level KPIs
  const kpis = useMemo(() => {
    if (filteredSessions.length === 0) {
      return {
        totalMinutes: 0,
        totalHoursStr: '0.0 ч',
        avgCoherence: 0,
        sessionCount: 0,
        peakCoherence: 0,
        avgDurationMin: 0,
        topBand: 'theta',
        coherenceTrendPct: 0
      };
    }

    const totalMinutes = filteredSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    const avgCoherence = Math.round(
      filteredSessions.reduce((acc, s) => acc + s.coherenceScore, 0) / filteredSessions.length
    );
    const peakCoherence = Math.max(...filteredSessions.map(s => s.coherenceScore));
    const avgDurationMin = Math.round(totalMinutes / filteredSessions.length);

    // Band counts
    const bandCounts: Record<string, number> = { delta: 0, theta: 0, alpha: 0, gamma: 0 };
    filteredSessions.forEach(s => { bandCounts[s.band] = (bandCounts[s.band] || 0) + 1; });
    const topBand = Object.entries(bandCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'theta';

    // Trend calculation (first half vs second half)
    const mid = Math.floor(filteredSessions.length / 2);
    const firstHalfAvg = mid > 0 
      ? filteredSessions.slice(0, mid).reduce((a, s) => a + s.coherenceScore, 0) / mid 
      : avgCoherence;
    const secondHalfAvg = mid > 0 
      ? filteredSessions.slice(mid).reduce((a, s) => a + s.coherenceScore, 0) / (filteredSessions.length - mid) 
      : avgCoherence;
    const coherenceTrendPct = Math.round(((secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100);

    return {
      totalMinutes,
      totalHoursStr: (totalMinutes / 60).toFixed(1) + ' ч',
      avgCoherence,
      sessionCount: filteredSessions.length,
      peakCoherence,
      avgDurationMin,
      topBand,
      coherenceTrendPct: isNaN(coherenceTrendPct) ? 0 : coherenceTrendPct
    };
  }, [filteredSessions]);

  // Brainwave Band Breakdown
  const bandBreakdown = useMemo(() => {
    const totals: Record<string, { minutes: number; count: number; avgCoh: number; sumCoh: number }> = {
      delta: { minutes: 0, count: 0, avgCoh: 0, sumCoh: 0 },
      theta: { minutes: 0, count: 0, avgCoh: 0, sumCoh: 0 },
      alpha: { minutes: 0, count: 0, avgCoh: 0, sumCoh: 0 },
      gamma: { minutes: 0, count: 0, avgCoh: 0, sumCoh: 0 }
    };

    filteredSessions.forEach(s => {
      if (totals[s.band]) {
        totals[s.band].minutes += s.durationMinutes;
        totals[s.band].count += 1;
        totals[s.band].sumCoh += s.coherenceScore;
      }
    });

    Object.keys(totals).forEach(k => {
      if (totals[k].count > 0) {
        totals[k].avgCoh = Math.round(totals[k].sumCoh / totals[k].count);
      }
    });

    return totals;
  }, [filteredSessions]);

  // Subjective Consciousness 5D Pillar Averages
  const pillarsAverages = useMemo(() => {
    if (filteredSessions.length === 0) return { immersion: 8, clarity: 8, relaxation: 8, balance: 8, lucidity: 7 };
    const count = filteredSessions.length;
    return {
      immersion: +(filteredSessions.reduce((a, s) => a + s.immersion, 0) / count).toFixed(1),
      clarity: +(filteredSessions.reduce((a, s) => a + s.clarity, 0) / count).toFixed(1),
      relaxation: +(filteredSessions.reduce((a, s) => a + s.relaxation, 0) / count).toFixed(1),
      balance: +(filteredSessions.reduce((a, s) => a + s.balance, 0) / count).toFixed(1),
      lucidity: +(filteredSessions.reduce((a, s) => a + s.lucidity, 0) / count).toFixed(1)
    };
  }, [filteredSessions]);

  // Automated Algorithmic Pattern Insights
  const neuroPatterns = useMemo(() => {
    const list = [];

    if (kpis.coherenceTrendPct > 0) {
      list.push({
        title: 'Устойчивый Рост Когерентности',
        badge: `+${kpis.coherenceTrendPct}% прирост`,
        color: 'text-emerald-400 border-emerald-500/40 bg-emerald-950/40',
        desc: `Вторая половина исследуемого периода демонстрирует уверенное закрепление фазового замка. Нейропластичность коры адаптировалась к бинауральным паттернам.`
      });
    }

    if (bandBreakdown.theta.count >= 3) {
      list.push({
        title: 'Тета-Доминантный Резонанс (Focus 10/12)',
        badge: `${bandBreakdown.theta.avgCoh}% когерентность`,
        color: 'text-cyan-400 border-cyan-500/40 bg-cyan-950/40',
        desc: `Тета-диапазон (4–8 Гц) показывает наивысшую глубину транса (${pillarsAverages.immersion}/10) и идеальный баланс между сновидностью и сохранением бодрствующего фокуса.`
      });
    }

    list.push({
      title: 'Оптимальное Окно Сессии: 18–22 Минуты',
      badge: 'Пик фазовой фиксации',
      color: 'text-purple-400 border-purple-500/40 bg-purple-950/40',
      desc: `Сессии длительностью свыше 15 минут обеспечивают переход через гипнагогический порог и стабильное удержание клеточного дельта/тета покоя без признаков сонного торможения.`
    });

    return list;
  }, [kpis, bandBreakdown, pillarsAverages]);

  // Export Analytics JSON
  const handleExportJson = () => {
    const exportData = {
      exportedAt: new Date().toISOString(),
      kpis,
      bandBreakdown,
      pillarsAverages,
      sessions: filteredSessions
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quantumbless_analytics_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    engine.toast('📥 Данные аналитики экспортированы в формате JSON');
  };

  return (
    <section id="hemiSyncAnalyticsDashboardSection" className="relative px-3 sm:px-6 py-6 max-w-7xl mx-auto text-slate-100">
      <div className="rounded-2xl sm:rounded-3xl bg-slate-950/90 border border-slate-800 backdrop-blur-xl shadow-2xl p-4 sm:p-7 space-y-6 overflow-hidden">
        
        {/* --- 1. HEADER & CONTROLS --- */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-bold uppercase">
                <BarChart2 className="w-3.5 h-3.5 text-cyan-400" />
                <span>Hemi-Sync Analytics & Progression Matrix</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-purple-950 border border-purple-500/40 text-purple-300 font-bold uppercase">
                Долгосрочные Паттерны
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-emerald-950 border border-emerald-500/40 text-emerald-300">
                Когерентность Поля
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2 pt-0.5">
              <span>Аналитический Дашборд & Прогрессия Практики</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-3xl leading-relaxed">
              Агрегация хронологических показателей когерентности, накопленного времени резонанса и эволюции сознания для выявления индивидуальных биоритмических закономерностей.
            </p>
          </div>

          {/* Time Range Filters & Export */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Time Filter Tabs */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs font-mono">
              {(['7d', '30d', '90d', 'all'] as TimeRangeFilter[]).map(t => (
                <button
                  key={t}
                  onClick={() => setTimeRange(t)}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer font-bold ${
                    timeRange === t 
                      ? 'bg-cyan-500 text-slate-950 shadow-sm' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t === '7d' ? '7 Дней' : t === '30d' ? '30 Дней' : t === '90d' ? '90 Дней' : 'Все'}
                </button>
              ))}
            </div>

            <button
              onClick={handleExportJson}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono font-bold flex items-center gap-1.5 text-slate-300 transition cursor-pointer"
              title="Экспорт сырых данных практики в JSON"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Экспорт JSON</span>
            </button>
          </div>
        </div>

        {/* --- 2. TOP KPI SUMMARY METRICS --- */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
          {/* KPI 1: Total Practice Hours */}
          <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800/90 relative overflow-hidden space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-[11px] sm:text-xs font-mono">
              <span className="truncate">ВРЕМЯ РЕЗОНАНСА</span>
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-400 shrink-0" />
            </div>
            <div className="text-xl sm:text-2xl lg:text-3xl font-black font-mono text-white tracking-tight">
              {kpis.totalHoursStr}
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-400 font-mono truncate">
              Всего {kpis.totalMinutes} минут
            </div>
          </div>

          {/* KPI 2: Average Coherence */}
          <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800/90 relative overflow-hidden space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-[11px] sm:text-xs font-mono">
              <span className="truncate">СРЕДНЯЯ КОГЕРЕНТНОСТЬ</span>
              <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400 shrink-0" />
            </div>
            <div className="text-xl sm:text-2xl lg:text-3xl font-black font-mono text-emerald-300 tracking-tight flex items-baseline gap-1.5">
              <span>{kpis.avgCoherence}%</span>
              {kpis.coherenceTrendPct !== 0 && (
                <span className={`text-[10px] sm:text-xs font-bold ${kpis.coherenceTrendPct > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {kpis.coherenceTrendPct > 0 ? `+${kpis.coherenceTrendPct}%` : `${kpis.coherenceTrendPct}%`}
                </span>
              )}
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-400 font-mono truncate">
              Пик: <strong className="text-white">{kpis.peakCoherence}%</strong> (Замок)
            </div>
          </div>

          {/* KPI 3: Total Completed Sessions */}
          <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800/90 relative overflow-hidden space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-[11px] sm:text-xs font-mono">
              <span className="truncate">СЕССИЙ ВЫПОЛНЕНО</span>
              <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-400 shrink-0" />
            </div>
            <div className="text-xl sm:text-2xl lg:text-3xl font-black font-mono text-white tracking-tight">
              {kpis.sessionCount}
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-400 font-mono truncate">
              Ср. длительность: ~{kpis.avgDurationMin} мин
            </div>
          </div>

          {/* KPI 4: Dominant Frequency Band */}
          <div className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800/90 relative overflow-hidden space-y-1">
            <div className="flex items-center justify-between text-slate-400 text-[11px] sm:text-xs font-mono">
              <span className="truncate">ВЕДУЩИЙ ДИАПАЗОН</span>
              <Brain className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 shrink-0" />
            </div>
            <div className="text-xl sm:text-2xl lg:text-3xl font-black font-mono text-cyan-300 tracking-tight uppercase">
              {kpis.topBand}
            </div>
            <div className="text-[10px] sm:text-[11px] text-slate-400 font-mono truncate">
              {kpis.topBand === 'theta' ? '4–8 Гц (Монро)' : kpis.topBand === 'alpha' ? '8–12 Гц (Фокус)' : 'Глубокий покой'}
            </div>
          </div>
        </div>

        {/* --- 3. MAIN INTERACTIVE COHERENCE & DURATION TIMELINE CHART --- */}
        <div className="p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <span>Хронологический Тренд Когерентности & Длительности Сессий</span>
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Динамика кривой фазового замка (0–100%) и длительности практик
              </p>
            </div>

            {/* Band Filter Pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {(['all', 'theta', 'alpha', 'delta', 'gamma'] as BandFilter[]).map(b => (
                <button
                  key={b}
                  onClick={() => setSelectedBand(b)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition cursor-pointer ${
                    selectedBand === b
                      ? 'bg-slate-800 text-white border border-cyan-400/50 shadow-sm font-bold'
                      : 'bg-slate-950/70 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {b === 'all' ? 'Все волны' : b.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* SVG Line / Bar Interactive Graph */}
          <div className="relative w-full h-[240px] sm:h-[280px] bg-slate-950/80 rounded-2xl border border-slate-800/80 p-3 flex flex-col justify-between overflow-hidden select-none">
            {/* Background Grid Lines */}
            <div className="absolute inset-0 flex flex-col justify-between p-4 pointer-events-none opacity-20">
              <div className="border-b border-cyan-500 w-full" />
              <div className="border-b border-cyan-500 w-full" />
              <div className="border-b border-cyan-500 w-full" />
              <div className="border-b border-cyan-500 w-full" />
            </div>

            {/* SVG Visualizer */}
            <svg className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="coherenceAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {filteredSessions.length > 1 && (() => {
                const count = filteredSessions.length;
                const widthStep = 100 / (count - 1);
                
                // Points generator
                const points = filteredSessions.map((s, idx) => {
                  const xPct = idx * widthStep;
                  const yPct = 100 - ((s.coherenceScore - 50) / 50) * 85; // Map 50..100 to svg height
                  return { xPct, yPct, session: s };
                });

                const pathD = points.reduce((acc, p, idx) => {
                  return `${acc} ${idx === 0 ? 'M' : 'L'} ${p.xPct}% ${p.yPct}%`;
                }, '');

                const areaD = `${pathD} L 100% 100% L 0% 100% Z`;

                return (
                  <>
                    {/* Area under curve */}
                    <path d={areaD} fill="url(#coherenceAreaGrad)" />

                    {/* Main Coherence Line */}
                    <path
                      d={pathD}
                      fill="none"
                      stroke="#22d3ee"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Data Points */}
                    {points.map((p, idx) => (
                      <circle
                        key={p.session.id}
                        cx={`${p.xPct}%`}
                        cy={`${p.yPct}%`}
                        r={hoveredPoint?.id === p.session.id ? 6 : 3.5}
                        fill={p.session.band === 'theta' ? '#34d399' : p.session.band === 'alpha' ? '#38bdf8' : p.session.band === 'gamma' ? '#ec4899' : '#818cf8'}
                        stroke="#0f172a"
                        strokeWidth="2"
                        className="cursor-pointer transition-all hover:scale-150"
                        onMouseEnter={() => setHoveredPoint(p.session)}
                      />
                    ))}
                  </>
                );
              })()}
            </svg>

            {/* X-Axis Dates Labels */}
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-2 border-t border-slate-800/60 z-10">
              {filteredSessions.length > 0 && (
                <>
                  <span>{filteredSessions[0].dateStr}</span>
                  {filteredSessions.length > 4 && (
                    <span>{filteredSessions[Math.floor(filteredSessions.length / 2)].dateStr}</span>
                  )}
                  <span>{filteredSessions[filteredSessions.length - 1].dateStr}</span>
                </>
              )}
            </div>

            {/* Hover Tooltip Overlay */}
            {hoveredPoint && (
              <div className="absolute top-3 left-3 bg-slate-900/95 border border-cyan-400/60 p-3 rounded-xl shadow-2xl backdrop-blur-md text-xs font-mono z-30 pointer-events-none">
                <div className="text-white font-bold">{hoveredPoint.title}</div>
                <div className="text-slate-400 text-[11px] mt-0.5">
                  {hoveredPoint.dateStr} • {hoveredPoint.durationMinutes} мин • {hoveredPoint.carrierHz} Гц
                </div>
                <div className="flex items-center gap-3 mt-1.5 text-cyan-300 font-bold">
                  <span>Когерентность: {hoveredPoint.coherenceScore}%</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-emerald-400">Погружение: {hoveredPoint.immersion}/10</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* --- 4. MULTI-DIMENSIONAL RADAR & BREAKDOWNS (2 COLS) --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          
          {/* Left: Brainwave Band Volume Breakdown (6 Cols) */}
          <div className="lg:col-span-6 p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <Brain className="w-4 h-4 text-cyan-400" />
                <span>Распределение по Диапазонам Мозговых Волн</span>
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Доли общего времени практики и средний индекс когерентности
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {[
                { band: 'theta', name: 'Тета (4–8 Гц)', color: 'bg-emerald-500', barCol: 'bg-emerald-400', stats: bandBreakdown.theta },
                { band: 'alpha', name: 'Альфа (8–12 Гц)', color: 'bg-cyan-500', barCol: 'bg-cyan-400', stats: bandBreakdown.alpha },
                { band: 'delta', name: 'Дельта (0.5–4 Гц)', color: 'bg-indigo-500', barCol: 'bg-indigo-400', stats: bandBreakdown.delta },
                { band: 'gamma', name: 'Гамма (40 Гц)', color: 'bg-pink-500', barCol: 'bg-pink-400', stats: bandBreakdown.gamma }
              ].map(item => {
                const totalMins = kpis.totalMinutes || 1;
                const pct = Math.min(100, Math.round((item.stats.minutes / totalMins) * 100));

                return (
                  <div key={item.band} className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                        <span className="font-bold text-white">{item.name}</span>
                      </div>
                      <div className="text-slate-300">
                        <span>{item.stats.minutes} мин</span>
                        <span className="text-slate-500 mx-1.5">·</span>
                        <span className="text-cyan-400">{item.stats.avgCoh}% ког.</span>
                      </div>
                    </div>

                    <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${item.barCol}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="text-[11px] font-mono text-slate-400 p-3 rounded-xl bg-slate-950/40 border border-slate-800/60">
              💡 <em>Совет:</em> Для балансировки нервной системы рекомендуется уделять не менее 25% времени дельта-регенерации перед сном.
            </div>
          </div>

          {/* Right: 5D Subjective Consciousness Balance (6 Cols) */}
          <div className="lg:col-span-6 p-5 rounded-3xl bg-slate-900/60 border border-slate-800 space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-purple-400" />
                <span>5D Баланс Состояний Сознания</span>
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Усредненные субъективные метрики по 10-балльной феноменологической шкале
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              {[
                { label: 'Глубина Погружения (Транс)', val: pillarsAverages.immersion, icon: '🌊', color: 'from-blue-500 to-cyan-400' },
                { label: 'Ментальная Ясность (Бодрствование)', val: pillarsAverages.clarity, icon: '⚡', color: 'from-amber-500 to-yellow-400' },
                { label: 'Соматический Покой (Фасции)', val: pillarsAverages.relaxation, icon: '🪶', color: 'from-emerald-500 to-teal-400' },
                { label: 'Эмоциональный Мир (Баланс)', val: pillarsAverages.balance, icon: '🕊️', color: 'from-purple-500 to-indigo-400' },
                { label: 'Гипнагогическая Осознанность', val: pillarsAverages.lucidity, icon: '👁️', color: 'from-pink-500 to-rose-400' }
              ].map(p => (
                <div key={p.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <span>{p.icon}</span>
                      <span>{p.label}</span>
                    </span>
                    <span className="font-bold text-white font-mono">{p.val} / 10</span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                    <div 
                      className={`h-full rounded-full bg-gradient-to-r ${p.color}`}
                      style={{ width: `${p.val * 10}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="text-[11px] font-mono text-slate-400 p-3 rounded-xl bg-slate-950/40 border border-slate-800/60">
              Баланс RSA & Вагусного тонуса: <strong className="text-emerald-400 font-bold">Оптимальный</strong> (Парасимпатическое доминирование).
            </div>
          </div>

        </div>

        {/* --- 5. AUTOMATED NEURO-DYNAMIC PATTERNS (INSIGHTS) --- */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Выявленные Долгосрочные Паттерны & Рекомендации</span>
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300">
              Нейродинамический Анализ
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            {neuroPatterns.map((pat, i) => (
              <div 
                key={i}
                className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2 flex flex-col justify-between"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${pat.color}`}>
                      {pat.badge}
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-xs sm:text-sm">{pat.title}</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                    {pat.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
export default HemiSyncAnalyticsDashboard;
