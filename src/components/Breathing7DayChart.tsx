import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';
import { TrendingUp, Clock, Target, Sparkles, Activity } from 'lucide-react';

export interface DayPracticeData {
  dateKey: string;
  dayName: string;
  dayNum: number;
  formattedDate: string;
  minutes: number;
  sessions: number;
  cycles: number;
  avgCoherence: number;
  isToday: boolean;
  goalMinutes: number;
}

interface Breathing7DayChartProps {
  data: DayPracticeData[];
  dailyGoalMinutes: number;
  onSetDailyGoal?: (min: number) => void;
}

export const Breathing7DayChart: React.FC<Breathing7DayChartProps> = ({
  data,
  dailyGoalMinutes,
  onSetDailyGoal
}) => {
  const [activeMetric, setActiveMetric] = useState<'minutes' | 'coherence' | 'sessions'>('minutes');

  // Compute 7-day totals and averages
  const total7DaysMinutes = data.reduce((acc, d) => acc + d.minutes, 0);
  const avg7DaysMinutes = (total7DaysMinutes / Math.max(1, data.length)).toFixed(1);
  const maxMinutes = Math.max(...data.map(d => d.minutes), dailyGoalMinutes, 10);
  const daysWithPractice = data.filter(d => d.minutes > 0).length;

  // Custom styled Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;

    const item: DayPracticeData = payload[0].payload;
    const goalPercent = Math.round((item.minutes / (dailyGoalMinutes || 10)) * 100);

    return (
      <div
        style={{
          background: 'rgba(8, 16, 28, 0.96)',
          border: '1px solid rgba(92, 214, 232, 0.35)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6), 0 0 15px rgba(92, 214, 232, 0.15)',
          borderRadius: '10px',
          padding: '10px 14px',
          color: '#fff',
          fontSize: '12px',
          minWidth: '180px',
          backdropFilter: 'blur(8px)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '4px' }}>
          <strong style={{ color: 'var(--gold)', fontSize: '12px' }}>
            {item.formattedDate} {item.isToday ? '(Сегодня)' : ''}
          </strong>
          <span style={{ fontSize: '10px', color: 'var(--txt-dim)', textTransform: 'uppercase' }}>
            {item.dayName}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--txt-dim)' }}>⏱ Время практики:</span>
            <strong style={{ color: 'var(--cyan)', fontFamily: 'var(--font-mono)' }}>
              {item.minutes} мин
            </strong>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--txt-dim)' }}>🎯 Выполнение цели:</span>
            <span style={{ color: goalPercent >= 100 ? '#48bb78' : 'var(--gold2)', fontWeight: 600 }}>
              {goalPercent}% ({item.minutes}/{dailyGoalMinutes}м)
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ color: 'var(--txt-dim)' }}>🫁 Сессий / Циклов:</span>
            <span style={{ color: '#fff' }}>
              {item.sessions} сесс · {item.cycles} цикл
            </span>
          </div>

          {item.avgCoherence > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: 'var(--txt-dim)' }}>❤️ Когерентность:</span>
              <span style={{ color: '#b794f4', fontWeight: 600 }}>
                {item.avgCoherence}%
              </span>
            </div>
          )}
        </div>

        {item.minutes >= dailyGoalMinutes && (
          <div style={{ marginTop: '6px', paddingTop: '4px', borderTop: '1px solid rgba(255,255,255,0.06)', fontSize: '10px', color: '#48bb78', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span>✨ Дневная норма выполнена</span>
          </div>
        )}
      </div>
    );
  };

  // Custom active dot for the line chart
  const renderCustomDot = (props: any) => {
    const { cx, cy, payload } = props;
    if (!cx || !cy) return null;
    const isToday = payload.isToday;
    const hasMetGoal = payload.minutes >= dailyGoalMinutes && payload.minutes > 0;

    return (
      <g key={`dot-${payload.dateKey}`}>
        {isToday && (
          <circle
            cx={cx}
            cy={cy}
            r={9}
            fill="none"
            stroke="var(--gold)"
            strokeWidth={1.5}
            strokeDasharray="2 2"
            opacity={0.8}
            className="animate-spin"
          />
        )}
        <circle
          cx={cx}
          cy={cy}
          r={hasMetGoal ? 5.5 : 4.5}
          fill={hasMetGoal ? '#e8b45a' : isToday ? '#5cd6e8' : '#0e1e38'}
          stroke={hasMetGoal ? '#fff' : '#5cd6e8'}
          strokeWidth={2}
        />
      </g>
    );
  };

  return (
    <div
      id="breathing7DayChartContainer"
      style={{
        background: 'linear-gradient(180deg, rgba(12, 24, 44, 0.75) 0%, rgba(6, 14, 26, 0.9) 100%)',
        border: '1px solid rgba(92, 214, 232, 0.22)',
        borderRadius: '14px',
        padding: '16px 18px',
        marginBottom: '16px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.35)'
      }}
    >
      {/* Header & Metrics Overview */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '14px'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={16} color="var(--cyan)" />
            <h4 style={{ margin: 0, fontSize: '13.5px', fontWeight: 700, color: '#fff', letterSpacing: '0.02em' }}>
              Прогресс минут дыхания за 7 дней (Recharts)
            </h4>
            <span
              style={{
                fontSize: '10px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--gold)',
                background: 'rgba(232, 180, 90, 0.12)',
                border: '1px solid rgba(232, 180, 90, 0.3)',
                padding: '1px 6px',
                borderRadius: '4px'
              }}
            >
              7-DAY TREND
            </span>
          </div>
          <p style={{ margin: '2px 0 0', fontSize: '11px', color: 'var(--txt-dim)' }}>
            Визуализация ежедневного времени медитации и достижение целевого ритма
          </p>
        </div>

        {/* 7-day Key Stats Badges */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '8px',
              padding: '4px 10px'
            }}
          >
            <Clock size={12} color="var(--cyan)" />
            <span style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>Всего:</span>
            <strong style={{ fontSize: '12px', color: '#fff', fontFamily: 'var(--font-mono)' }}>
              {total7DaysMinutes.toFixed(1)} мин
            </strong>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '8px',
              padding: '4px 10px'
            }}
          >
            <Sparkles size={12} color="var(--gold)" />
            <span style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>В среднем:</span>
            <strong style={{ fontSize: '12px', color: 'var(--gold)', fontFamily: 'var(--font-mono)' }}>
              {avg7DaysMinutes} мин/день
            </strong>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '8px',
              padding: '4px 10px'
            }}
          >
            <Target size={12} color="#48bb78" />
            <span style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>Дней в потоке:</span>
            <strong style={{ fontSize: '12px', color: '#48bb78', fontFamily: 'var(--font-mono)' }}>
              {daysWithPractice} / 7
            </strong>
          </div>
        </div>
      </div>

      {/* Main Recharts Line Visualizer */}
      <div style={{ width: '100%', height: 210, position: 'relative' }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 12, right: 14, left: -20, bottom: 0 }}
          >
            <defs>
              {/* Cyan Glow Area Gradient */}
              <linearGradient id="breathMinutesAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5cd6e8" stopOpacity={0.38} />
                <stop offset="60%" stopColor="#5cd6e8" stopOpacity={0.08} />
                <stop offset="100%" stopColor="#5cd6e8" stopOpacity={0.0} />
              </linearGradient>
              {/* Coherence Gradient */}
              <linearGradient id="breathCoherenceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#b794f4" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#b794f4" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255, 255, 255, 0.06)"
              vertical={false}
            />

            <XAxis
              dataKey="dayName"
              stroke="rgba(255, 255, 255, 0.35)"
              tick={{ fill: 'var(--txt-dim)', fontSize: 11 }}
              tickLine={{ stroke: 'rgba(255, 255, 255, 0.1)' }}
              axisLine={{ stroke: 'rgba(255, 255, 255, 0.1)' }}
            />

            <YAxis
              stroke="rgba(255, 255, 255, 0.35)"
              tick={{ fill: 'var(--txt-dim)', fontSize: 10, fontFamily: 'var(--font-mono)' }}
              tickLine={{ stroke: 'rgba(255, 255, 255, 0.1)' }}
              axisLine={{ stroke: 'rgba(255, 255, 255, 0.1)' }}
              domain={[0, Math.ceil(maxMinutes * 1.15)]}
              unit="м"
            />

            <Tooltip content={<CustomTooltip />} />

            {/* Reference Line for Target Daily Goal */}
            {dailyGoalMinutes > 0 && (
              <ReferenceLine
                y={dailyGoalMinutes}
                stroke="rgba(232, 180, 90, 0.7)"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{
                  value: `Цель ${dailyGoalMinutes}м`,
                  position: 'insideTopRight',
                  fill: '#e8b45a',
                  fontSize: 10,
                  offset: 4
                }}
              />
            )}

            {/* Subtle Gradient Area fill */}
            <Area
              type="monotone"
              dataKey="minutes"
              fill="url(#breathMinutesAreaGradient)"
              stroke="none"
            />

            {/* Main Progress Line with Glowing Nodes */}
            <Line
              type="monotone"
              dataKey="minutes"
              name="Минуты практики"
              stroke="#5cd6e8"
              strokeWidth={2.5}
              dot={renderCustomDot}
              activeDot={{
                r: 7,
                fill: '#fff',
                stroke: '#5cd6e8',
                strokeWidth: 3,
                boxShadow: '0 0 12px #5cd6e8'
              }}
              animationDuration={800}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Chart Footer Legend & Daily Goal Fast Switcher */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          marginTop: '8px',
          paddingTop: '8px',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          fontSize: '11px'
        }}
      >
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '12px', height: '3px', background: '#5cd6e8', borderRadius: '2px', display: 'inline-block' }}></span>
            <span style={{ color: 'var(--txt-dim)' }}>Минуты практики</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '12px', height: '2px', background: '#e8b45a', borderStyle: 'dashed', borderRadius: '2px', display: 'inline-block' }}></span>
            <span style={{ color: 'var(--gold2)' }}>Целевая норма ({dailyGoalMinutes} мин)</span>
          </div>
        </div>

        {onSetDailyGoal && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ color: 'var(--txt-dim)', fontSize: '10.5px' }}>Сменить цель:</span>
            {[5, 10, 15, 20, 30].map(goal => (
              <button
                key={goal}
                type="button"
                onClick={() => onSetDailyGoal(goal)}
                style={{
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontSize: '10px',
                  border: dailyGoalMinutes === goal ? '1px solid var(--gold)' : '1px solid rgba(255, 255, 255, 0.1)',
                  background: dailyGoalMinutes === goal ? 'rgba(232, 180, 90, 0.2)' : 'transparent',
                  color: dailyGoalMinutes === goal ? '#fff' : 'var(--txt-dim)',
                  cursor: 'pointer'
                }}
              >
                {goal}м
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
