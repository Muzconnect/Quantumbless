import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine
} from 'recharts';
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Download, 
  RotateCcw, 
  Sparkles,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { BrainwaveBand } from './QuantumFieldResonator';

export interface CoherenceHistoryPoint {
  id: number;
  seconds: number;
  time: string; // e.g. "01:24"
  score: number; // Coherence score 0 - 100
  hemispheric: number; // 0 - 100
  stillness: number; // 0 - 100
  band: string; // e.g. "Альфа (Alpha)"
  binauralHz: number;
}

interface QuantumFieldCoherenceSparklineProps {
  history: CoherenceHistoryPoint[];
  currentScore: number;
  currentBand: BrainwaveBand;
  isPlaying: boolean;
  onResetHistory?: () => void;
  onExportCsv?: () => void;
  className?: string;
}

export const QuantumFieldCoherenceSparkline: React.FC<QuantumFieldCoherenceSparklineProps> = ({
  history,
  currentScore,
  currentBand,
  isPlaying,
  onResetHistory,
  onExportCsv,
  className = ''
}) => {
  // Compute session statistics
  const stats = useMemo(() => {
    if (!history || history.length === 0) {
      return {
        avg: currentScore,
        min: currentScore,
        max: currentScore,
        trend: 'stable' as 'up' | 'down' | 'stable',
        delta: 0
      };
    }

    const scores = history.map(p => p.score);
    const sum = scores.reduce((a, b) => a + b, 0);
    const avg = Math.round((sum / scores.length) * 10) / 10;
    const min = Math.min(...scores);
    const max = Math.max(...scores);

    // Calculate trend from last 5 samples vs previous 5
    let trend: 'up' | 'down' | 'stable' = 'stable';
    let delta = 0;
    if (scores.length >= 6) {
      const recent = scores.slice(-4);
      const previous = scores.slice(-8, -4);
      const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
      const prevAvg = previous.reduce((a, b) => a + b, 0) / previous.length;
      delta = Math.round((recentAvg - prevAvg) * 10) / 10;

      if (delta > 0.8) trend = 'up';
      else if (delta < -0.8) trend = 'down';
      else trend = 'stable';
    }

    return { avg, min, max, trend, delta };
  }, [history, currentScore]);

  // Color theme depending on current score
  const scoreTheme = useMemo(() => {
    if (currentScore >= 92) {
      return {
        color: '#10b981', // Emerald
        bgColor: 'bg-emerald-500/15',
        borderColor: 'border-emerald-500/30',
        textColor: 'text-emerald-300',
        gradientId: 'coherenceGradientEmerald',
        status: 'Квантовый Замок (Quantum Lock)'
      };
    } else if (currentScore >= 80) {
      return {
        color: '#06b6d4', // Cyan
        bgColor: 'bg-cyan-500/15',
        borderColor: 'border-cyan-500/30',
        textColor: 'text-cyan-300',
        gradientId: 'coherenceGradientCyan',
        status: 'Гармонический Поток (Harmonic Flow)'
      };
    } else if (currentScore >= 65) {
      return {
        color: '#f59e0b', // Amber
        bgColor: 'bg-amber-500/15',
        borderColor: 'border-amber-500/30',
        textColor: 'text-amber-300',
        gradientId: 'coherenceGradientAmber',
        status: 'Фазовый Дрейф (Phase Drift)'
      };
    } else {
      return {
        color: '#f43f5e', // Rose
        bgColor: 'bg-rose-500/15',
        borderColor: 'border-rose-500/30',
        textColor: 'text-rose-300',
        gradientId: 'coherenceGradientRose',
        status: 'Рассеяние Поля (Field Dispersion)'
      };
    }
  }, [currentScore]);

  // Y-axis minimum to make fluctuations visually evident
  const yDomainMin = useMemo(() => {
    if (!history || history.length === 0) return 40;
    const lowest = Math.min(...history.map(d => d.score));
    return Math.max(0, Math.floor((lowest - 6) / 5) * 5);
  }, [history]);

  return (
    <div 
      id="coherenceSparklineCard"
      className={`p-4 sm:p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl relative overflow-hidden backdrop-blur-md ${className}`}
    >
      {/* Subtle top indicator bar */}
      <div 
        className="absolute top-0 inset-x-0 h-0.5 transition-all duration-300"
        style={{ backgroundColor: scoreTheme.color }}
      />

      {/* HEADER: Title, Live Score & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div 
            className={`p-2 rounded-xl border flex-shrink-0 transition-colors ${scoreTheme.bgColor} ${scoreTheme.borderColor}`}
          >
            <Activity className="w-4 h-4" style={{ color: scoreTheme.color }} />
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs uppercase tracking-wider font-bold text-slate-200">
                Флуктуации Когерентности Сессии
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700/60">
                RECHARTS SPARKLINE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Мониторинг стабильности квантового поля и полушарного баланса в реальном времени
            </p>
          </div>
        </div>

        {/* Current Score Badge & Action Controls */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Export CSV Button */}
          {onExportCsv && (
            <button
              type="button"
              id="exportCoherenceCsvBtn"
              onClick={onExportCsv}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              title="Экспортировать историю когерентности в CSV файл"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden xs:inline">CSV</span>
            </button>
          )}

          {/* Reset History Button */}
          {onResetHistory && (
            <button
              type="button"
              id="resetCoherenceHistoryBtn"
              onClick={onResetHistory}
              className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700 transition cursor-pointer"
              title="Сбросить историю текущей сессии"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Live Score Pill */}
          <div 
            className={`px-3 py-1 rounded-xl border flex items-center gap-2 ${scoreTheme.bgColor} ${scoreTheme.borderColor}`}
          >
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-1">
                <span className="text-xs font-mono font-black text-slate-100">
                  {currentScore.toFixed(1)}%
                </span>
                {stats.trend === 'up' && (
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" title={`Рост когерентности (+${stats.delta}%)`} />
                )}
                {stats.trend === 'down' && (
                  <TrendingDown className="w-3.5 h-3.5 text-rose-400" title={`Снижение когерентности (${stats.delta}%)`} />
                )}
                {stats.trend === 'stable' && (
                  <Minus className="w-3.5 h-3.5 text-slate-400" title="Стабильный уровень" />
                )}
              </div>
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-tight">
                {isPlaying ? 'LIVE ПОЛЕ' : 'ПАУЗА'}
              </span>
            </div>

            {isPlaying && (
              <span className="relative flex h-2 w-2">
                <span 
                  className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                  style={{ backgroundColor: scoreTheme.color }}
                />
                <span 
                  className="relative inline-flex rounded-full h-2 w-2"
                  style={{ backgroundColor: scoreTheme.color }}
                />
              </span>
            )}
          </div>
        </div>
      </div>

      {/* METRICS STRIP: Average, Peak, Min, Sample Count */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3 text-xs">
        <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-400 text-[11px]">Средняя:</span>
          <span className="font-mono font-bold text-slate-200">{stats.avg.toFixed(1)}%</span>
        </div>

        <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-400 text-[11px]">Пик (Max):</span>
          <span className="font-mono font-bold text-emerald-400">{stats.max.toFixed(1)}%</span>
        </div>

        <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-400 text-[11px]">Минимум:</span>
          <span className="font-mono font-bold text-amber-400">{stats.min.toFixed(1)}%</span>
        </div>

        <div className="p-2 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
          <span className="text-slate-400 text-[11px]">Замеров:</span>
          <span className="font-mono font-bold text-cyan-300">{history.length}</span>
        </div>
      </div>

      {/* RECHARTS COMPACT SPARKLINE CHART */}
      <div className="w-full h-24 sm:h-28 rounded-2xl bg-slate-950/80 border border-slate-800/90 p-2 relative">
        {history.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs">
            <Sparkles className="w-5 h-5 text-cyan-400 mb-1 animate-pulse" />
            <span>Ожидание телеметрии поля... Запустите резонатор</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <AreaChart 
              data={history} 
              margin={{ top: 6, right: 8, left: -24, bottom: 0 }}
            >
              <defs>
                <linearGradient id="coherenceSparklineGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={scoreTheme.color} stopOpacity={0.45} />
                  <stop offset="70%" stopColor={scoreTheme.color} stopOpacity={0.12} />
                  <stop offset="100%" stopColor={scoreTheme.color} stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <XAxis 
                dataKey="time" 
                tick={{ fill: '#64748b', fontSize: 9, fontFamily: 'monospace' }} 
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={25}
              />
              <YAxis 
                domain={[yDomainMin, 100]} 
                tick={{ fill: '#64748b', fontSize: 9, fontFamily: 'monospace' }} 
                axisLine={false}
                tickLine={false}
                orientation="right"
                width={26}
                tickFormatter={(val) => `${val}%`}
              />

              {/* Reference Threshold Lines */}
              <ReferenceLine 
                y={90} 
                stroke="#10b981" 
                strokeDasharray="2 2" 
                strokeOpacity={0.4} 
              />
              <ReferenceLine 
                y={95} 
                stroke="#a855f7" 
                strokeDasharray="2 2" 
                strokeOpacity={0.4} 
              />

              <Tooltip 
                content={({ active, payload }) => {
                  if (!active || !payload || !payload.length) return null;
                  const data = payload[0].payload as CoherenceHistoryPoint;
                  return (
                    <div className="p-2.5 rounded-xl bg-slate-950/95 border border-slate-700/80 shadow-2xl backdrop-blur-md text-[11px] font-sans space-y-1">
                      <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-1">
                        <span className="font-mono text-slate-400">{data.time}</span>
                        <span className="font-bold text-slate-200">{data.band}</span>
                      </div>
                      <div className="flex items-center justify-between gap-3 text-slate-300">
                        <span>Когерентность:</span>
                        <span className="font-mono font-black" style={{ color: scoreTheme.color }}>
                          {data.score.toFixed(1)}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 text-slate-400 text-[10px]">
                        <span>Полушария / Покой:</span>
                        <span className="font-mono text-slate-300">
                          {data.hemispheric}% / {data.stillness}%
                        </span>
                      </div>
                    </div>
                  );
                }}
              />

              <Area 
                type="monotone" 
                dataKey="score" 
                stroke={scoreTheme.color} 
                strokeWidth={2}
                fill="url(#coherenceSparklineGradient)" 
                isAnimationActive={false}
                dot={false}
                activeDot={{ 
                  r: 4, 
                  fill: scoreTheme.color, 
                  stroke: '#020617', 
                  strokeWidth: 2 
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* FOOTER LEGEND / STATUS */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mt-2.5 text-[11px] text-slate-400">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: scoreTheme.color }} />
            <span className="font-medium text-slate-300">{scoreTheme.status}</span>
          </span>

          <span className="text-slate-400 hidden sm:inline">•</span>

          <span className="text-slate-400">
            Порог квантового замка: <span className="text-emerald-400 font-mono font-bold">90%</span>
          </span>
        </div>

        <div className="text-slate-400 font-mono text-[10px]">
          Динамика: {stats.trend === 'up' ? '↗ Нарастание' : stats.trend === 'down' ? '↘ Спад' : '→ Равновесие'}
        </div>
      </div>
    </div>
  );
};
