import React, { useState, useEffect, useMemo, useRef, useId } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Flame, Sparkles, Zap, Clock, Calendar, Info, Volume2, 
  RotateCw, Filter, Layers, Sun, Moon, Eye, CheckCircle2,
  TrendingUp, Award, Compass, Play, Download, FileSpreadsheet, FileText, Loader2
} from 'lucide-react';
import { engine } from '../quantumbless';
import { NeuroGoal, GOAL_CONFIGS } from './QuantumFrequencyMapping';
import { exportHeatmapToCsv, exportHeatmapToPdf } from '../utils/heatmapExporter';

export interface HeatmapSessionCell {
  dayIndex: number; // 0 = Mon, 6 = Sun
  dayName: string; // "Пн", "Вт", etc.
  hour: number; // 0 - 23
  intensity: number; // 0.0 - 1.0
  isPeak: boolean;
  coherenceScore: number; // 0 - 100%
  binauralDeltaHz: number;
  carrierHz: number;
  band: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';
  bandLabel: string;
  durationMin: number;
  quantaEarned: number;
  circadianPhase: 'night' | 'morning' | 'day' | 'evening';
  sessionTitle: string;
  notes: string;
}

interface QuantumCyclicHeatmapProps {
  selectedGoal?: string;
  onPlaySessionFrequency?: (carrierHz: number, deltaHz: number) => void;
}

export const STORAGE_HEATMAP_SESSIONS = 'qb_weekly_cyclic_heatmap_sessions';

const DAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const DAYS_FULL = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

// Generate synthetic but stable sessions aligned with circadian neuro-biology
export function generateWeeklyHeatmapData(goal: string = 'anti_stress'): HeatmapSessionCell[] {
  const cells: HeatmapSessionCell[] = [];

  // Circadian anchor hours for human neuro-receptivity:
  // Morning dawn (07:00-09:00), Solar midday reset (13:00-14:00), Evening twilight (21:00-23:00)
  for (let day = 0; day < 7; day++) {
    for (let h = 0; h < 24; h++) {
      let circadian: 'night' | 'morning' | 'day' | 'evening' = 'night';
      if (h >= 6 && h < 12) circadian = 'morning';
      else if (h >= 12 && h < 18) circadian = 'day';
      else if (h >= 18 && h < 23) circadian = 'evening';

      // Base noise
      let intensity = 0;
      let isPeak = false;
      let coherence = 0;
      let duration = 0;
      let deltaHz = 7.83;
      let carrier = 432;
      let band: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma' = 'alpha';
      let title = 'Фоновая гармонизация биополя';
      let notes = 'Обычный цикл циркадного покоя.';

      // Scheduled session slots
      const isMorningSlot = h === 8;
      const isMiddaySlot = h === 13;
      const isEveningSlot = h === 21;
      const isNightDeltaSlot = (day === 5 || day === 6) && h === 23;
      const isSaturdayPeak = day === 5 && (h === 9 || h === 21);
      const isWednesdayHeart = day === 2 && (h === 8 || h === 20);

      if (isMorningSlot || isMiddaySlot || isEveningSlot || isNightDeltaSlot) {
        // Active session
        if (isMorningSlot) {
          intensity = 0.78;
          coherence = 89;
          duration = 20;
          deltaHz = goal === 'laser_focus' ? 14.5 : goal === 'gamma_samadhi' ? 40.0 : 7.83;
          carrier = 432;
          band = deltaHz > 30 ? 'gamma' : deltaHz > 12 ? 'beta' : 'alpha';
          title = 'Утренняя Световая Активация';
          notes = 'Уравновешивание утреннего кортизолового пика в чистый альфа-фокус.';
        } else if (isMiddaySlot) {
          intensity = 0.62;
          coherence = 82;
          duration = 10;
          deltaHz = 10.0;
          carrier = 528;
          band = 'alpha';
          title = 'Дневной Ресет Полушарий';
          notes = 'Снятие накопленной бета-перегрузки в разгар рабочего дня.';
        } else if (isEveningSlot) {
          intensity = 0.88;
          coherence = 94;
          duration = 25;
          deltaHz = goal === 'deep_sleep' ? 2.5 : 5.5;
          carrier = 216;
          band = deltaHz < 4 ? 'delta' : 'theta';
          title = 'Вечернее Погружение в Тета-Поток';
          notes = 'Вход в Focus 12, растворение дневных мыслеформ, глубокий релакс.';
        }

        // Check for Peak Neuro-Modulation Sessions (Coherence >= 92% or special transcendental breakthrough)
        if (isSaturdayPeak) {
          intensity = 0.98;
          isPeak = true;
          coherence = 98;
          duration = 35;
          deltaHz = 40.0;
          carrier = 963;
          band = 'gamma';
          title = '⚡ ПИКОВАЯ СЕССИЯ: 40 Гц Самадхи Вспышка';
          notes = 'Максимальная фазовая синхронизация полушарий. Пик нейропластичности и озарения.';
        } else if (isWednesdayHeart) {
          intensity = 0.94;
          isPeak = true;
          coherence = 96;
          duration = 25;
          deltaHz = 7.83;
          carrier = 432;
          band = 'alpha';
          title = '⚡ ПИКОВАЯ СЕССИЯ: Сердечный Резонанс Шумана';
          notes = 'Абсолютная гармония R-R вариабельности с частотой Земли 7.83 Гц.';
        } else if (isNightDeltaSlot) {
          intensity = 0.92;
          isPeak = true;
          coherence = 95;
          duration = 30;
          deltaHz = 1.8;
          carrier = 174;
          band = 'delta';
          title = '⚡ ПИКОВАЯ СЕССИЯ: Глубокая Соматическая Регенерация';
          notes = 'Клеточный дельта-сон, высвобождение гормона роста и восстановление ДНК.';
        }
      } else if ((h >= 23 || h <= 5) && (h % 3 === 0)) {
        // Micro delta baseline during sleep
        intensity = 0.25;
        coherence = 65;
        duration = 5;
        deltaHz = 1.5;
        carrier = 108;
        band = 'delta';
        title = 'Ночной Спящий Ритм';
        notes = 'Пассивная дельта-волна восстановления.';
      }

      const bandLabels: Record<string, string> = {
        delta: 'Дельта (0.5–3.8 Гц)',
        theta: 'Тета (4.0–7.5 Гц)',
        alpha: 'Альфа (7.83–12.0 Гц)',
        beta: 'Бета (13.0–28.0 Гц)',
        gamma: 'Гамма (30.0–50.0 Гц)'
      };

      cells.push({
        dayIndex: day,
        dayName: DAYS_SHORT[day],
        hour: h,
        intensity,
        isPeak,
        coherenceScore: coherence,
        binauralDeltaHz: deltaHz,
        carrierHz: carrier,
        band,
        bandLabel: bandLabels[band],
        durationMin: duration,
        quantaEarned: isPeak ? 35 : intensity > 0.5 ? 20 : 0,
        circadianPhase: circadian,
        sessionTitle: title,
        notes
      });
    }
  }

  return cells;
}

export const QuantumCyclicHeatmap: React.FC<QuantumCyclicHeatmapProps> = ({
  selectedGoal = 'anti_stress',
  onPlaySessionFrequency
}) => {
  const componentId = useId();
  const [viewFormat, setViewFormat] = useState<'polar' | 'matrix'>('polar');
  const [onlyPeaksFilter, setOnlyPeaksFilter] = useState<boolean>(false);
  const [selectedCell, setSelectedCell] = useState<HeatmapSessionCell | null>(null);
  const [hoveredCell, setHoveredCell] = useState<HeatmapSessionCell | null>(null);
  const [activeBandFilter, setActiveBandFilter] = useState<'all' | 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma'>('all');

  // Load or generate session data
  const [sessionCells, setSessionCells] = useState<HeatmapSessionCell[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_HEATMAP_SESSIONS);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length === 7 * 24) {
          return parsed;
        }
      }
    } catch {}
    return generateWeeklyHeatmapData(selectedGoal);
  });

  // Re-generate when goal changes if no custom overrides
  useEffect(() => {
    const updated = generateWeeklyHeatmapData(selectedGoal);
    setSessionCells(updated);
    try {
      localStorage.setItem(STORAGE_HEATMAP_SESSIONS, JSON.stringify(updated));
    } catch {}
  }, [selectedGoal]);

  // Peak metrics calculation
  const peakStats = useMemo(() => {
    const activeSessions = sessionCells.filter(c => c.intensity > 0.3);
    const peakSessions = sessionCells.filter(c => c.isPeak);
    const totalDuration = activeSessions.reduce((acc, c) => acc + c.durationMin, 0);
    const avgCoherence = activeSessions.length > 0 
      ? Math.round(activeSessions.reduce((acc, c) => acc + c.coherenceScore, 0) / activeSessions.length)
      : 88;
    const totalQuanta = activeSessions.reduce((acc, c) => acc + c.quantaEarned, 0);

    return {
      peakCount: peakSessions.length,
      totalDurationMin: totalDuration,
      avgCoherence,
      totalQuanta,
      goldenHours: '08:00–09:00 & 21:00–22:00'
    };
  }, [sessionCells]);

  // Filtered cells for rendering
  const displayedCells = useMemo(() => {
    return sessionCells.filter(cell => {
      if (onlyPeaksFilter && !cell.isPeak) return false;
      if (activeBandFilter !== 'all' && cell.band !== activeBandFilter) return false;
      return true;
    });
  }, [sessionCells, onlyPeaksFilter, activeBandFilter]);

  // Color generator for heat intensity
  const getCellColor = (cell: HeatmapSessionCell) => {
    if (cell.intensity <= 0.05) return 'rgba(15, 23, 42, 0.4)';
    if (cell.isPeak) {
      if (cell.band === 'gamma') return '#c084fc'; // Super Gamma purple
      if (cell.band === 'delta') return '#38bdf8'; // Super Delta cyan
      return '#fbbf24'; // Golden peak
    }

    if (cell.band === 'gamma') return `rgba(192, 132, 252, ${cell.intensity * 0.9})`;
    if (cell.band === 'beta') return `rgba(251, 191, 36, ${cell.intensity * 0.85})`;
    if (cell.band === 'alpha') return `rgba(52, 211, 153, ${cell.intensity * 0.85})`;
    if (cell.band === 'theta') return `rgba(129, 140, 248, ${cell.intensity * 0.85})`;
    return `rgba(56, 189, 248, ${cell.intensity * 0.85})`; // delta
  };

  // Simulate instant peak session log
  const logCurrentPeakSession = () => {
    const now = new Date();
    const currentDay = now.getDay() === 0 ? 6 : now.getDay() - 1;
    const currentHour = now.getHours();

    const updated = sessionCells.map(c => {
      if (c.dayIndex === currentDay && c.hour === currentHour) {
        return {
          ...c,
          intensity: 1.0,
          isPeak: true,
          coherenceScore: 99,
          durationMin: 30,
          binauralDeltaHz: 40.0,
          carrierHz: 963,
          band: 'gamma' as const,
          sessionTitle: '⚡ Свежая Пиковая Сессия: 40 Гц Прорыв',
          notes: 'Синхронизация биополя зафиксирована в реальном времени.',
          quantaEarned: 50
        };
      }
      return c;
    });

    setSessionCells(updated);
    try {
      localStorage.setItem(STORAGE_HEATMAP_SESSIONS, JSON.stringify(updated));
    } catch {}

    engine.addQuanta(50, 'Сверх-пиковая сессия нейромодуляции');
    engine.playTone(963, 0.35, 'sine');
    engine.triggerQuantumFlash();
  };

  const [isExportingCsv, setIsExportingCsv] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

  const handleExportCsv = () => {
    setIsExportingCsv(true);
    try {
      exportHeatmapToCsv(sessionCells, {
        goalKey: selectedGoal,
        goalName: GOAL_CONFIGS[selectedGoal as NeuroGoal]?.name || 'Нейромодуляция',
        alignmentScore: peakStats.avgCoherence
      });
    } catch (err) {
      console.error('Failed to export CSV:', err);
    } finally {
      setIsExportingCsv(false);
    }
  };

  const handleExportPdf = async () => {
    setIsExportingPdf(true);
    try {
      await exportHeatmapToPdf(sessionCells, {
        goalKey: selectedGoal,
        goalName: GOAL_CONFIGS[selectedGoal as NeuroGoal]?.name || 'Нейромодуляция',
        alignmentScore: peakStats.avgCoherence
      });
    } catch (err) {
      console.error('Failed to export PDF:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  // -----------------------------------------------------------------
  // RENDER: POLAR CYCLICAL MANDALA HEATMAP (7 Concentric Rings x 24 Hours)
  // -----------------------------------------------------------------
  const renderPolarMandala = () => {
    const size = 520;
    const center = size / 2;
    const innerRadius = 55;
    const ringWidth = 23;
    const numDays = 7;
    const numHours = 24;

    return (
      <div className="relative w-full flex flex-col items-center justify-center overflow-hidden">
        <svg 
          viewBox={`0 0 ${size} ${size}`} 
          className="w-full max-w-[480px] sm:max-w-[520px] aspect-square select-none overflow-hidden sm:overflow-visible"
        >
          <defs>
            <radialGradient id="sacredMandalaGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.18" />
              <stop offset="60%" stopColor="#818cf8" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
            <filter id="peakGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="glow" />
              <feComposite in="SourceGraphic" in2="glow" operator="over" />
            </filter>
          </defs>

          {/* Background Ambient Circle */}
          <circle cx={center} cy={center} r={center - 15} fill="url(#sacredMandalaGlow)" />

          {/* Concentric Day Rings Boundaries */}
          {Array.from({ length: numDays + 1 }).map((_, i) => {
            const r = innerRadius + i * ringWidth;
            return (
              <circle
                key={`ring_${i}`}
                cx={center}
                cy={center}
                r={r}
                fill="none"
                stroke="rgba(71, 85, 105, 0.25)"
                strokeWidth={i === numDays ? 1.5 : 0.75}
                strokeDasharray={i === 0 ? '2 2' : undefined}
              />
            );
          })}

          {/* 24 Hour Radial Axis Rays */}
          {Array.from({ length: numHours }).map((_, h) => {
            const angle = (h * (360 / numHours) - 90) * (Math.PI / 180);
            const x1 = center + innerRadius * Math.cos(angle);
            const y1 = center + innerRadius * Math.sin(angle);
            const x2 = center + (innerRadius + numDays * ringWidth) * Math.cos(angle);
            const y2 = center + (innerRadius + numDays * ringWidth) * Math.sin(angle);

            const isMajorHour = h % 6 === 0;

            return (
              <line
                key={`hourRay_${h}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={isMajorHour ? 'rgba(148, 163, 184, 0.4)' : 'rgba(51, 65, 85, 0.3)'}
                strokeWidth={isMajorHour ? 1.2 : 0.6}
              />
            );
          })}

          {/* CYCLICAL HEATMAP CELLS (Polar Arcs) */}
          {sessionCells.map(cell => {
            // Check filters
            if (onlyPeaksFilter && !cell.isPeak) return null;
            if (activeBandFilter !== 'all' && cell.band !== activeBandFilter) return null;

            const r1 = innerRadius + cell.dayIndex * ringWidth;
            const r2 = r1 + ringWidth - 1.5;
            const hourStep = 360 / numHours;
            const startAngleDeg = cell.hour * hourStep - 90 + 0.6;
            const endAngleDeg = (cell.hour + 1) * hourStep - 90 - 0.6;

            const startRad = (startAngleDeg * Math.PI) / 180;
            const endRad = (endAngleDeg * Math.PI) / 180;

            // Arc coordinates
            const x1 = center + r1 * Math.cos(startRad);
            const y1 = center + r1 * Math.sin(startRad);
            const x2 = center + r2 * Math.cos(startRad);
            const y2 = center + r2 * Math.sin(startRad);
            const x3 = center + r2 * Math.cos(endRad);
            const y3 = center + r2 * Math.sin(endRad);
            const x4 = center + r1 * Math.cos(endRad);
            const y4 = center + r1 * Math.sin(endRad);

            const pathData = `
              M ${x1} ${y1}
              L ${x2} ${y2}
              A ${r2} ${r2} 0 0 1 ${x3} ${y3}
              L ${x4} ${y4}
              A ${r1} ${r1} 0 0 0 ${x1} ${y1}
              Z
            `;

            const fillColor = getCellColor(cell);
            const isHovered = hoveredCell?.dayIndex === cell.dayIndex && hoveredCell?.hour === cell.hour;
            const isSelected = selectedCell?.dayIndex === cell.dayIndex && selectedCell?.hour === cell.hour;

            return (
              <g key={`cell_${cell.dayIndex}_${cell.hour}`}>
                <path
                  d={pathData}
                  fill={fillColor}
                  stroke={
                    isSelected 
                      ? '#38bdf8' 
                      : isHovered 
                        ? '#f8fafc' 
                        : cell.isPeak 
                          ? 'rgba(251, 191, 36, 0.85)' 
                          : 'rgba(15, 23, 42, 0.6)'
                  }
                  strokeWidth={cell.isPeak ? 1.5 : isHovered ? 1.5 : 0.5}
                  filter={cell.isPeak ? 'url(#peakGlow)' : undefined}
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => setHoveredCell(cell)}
                  onClick={() => setSelectedCell(cell)}
                />

                {/* Star / Glyph marker on Peak sessions */}
                {cell.isPeak && (
                  <circle
                    cx={center + (r1 + ringWidth / 2) * Math.cos((startRad + endRad) / 2)}
                    cy={center + (r1 + ringWidth / 2) * Math.sin((startRad + endRad) / 2)}
                    r={2.5}
                    fill="#ffffff"
                    className="pointer-events-none animate-pulse"
                  />
                )}
              </g>
            );
          })}

          {/* Central Sacred Core Node */}
          <circle
            cx={center}
            cy={center}
            r={innerRadius - 4}
            fill="#020617"
            stroke="#38bdf8"
            strokeWidth={1.5}
            className="cursor-pointer"
            onClick={() => setSelectedCell(null)}
          />
          <text
            x={center}
            y={center - 6}
            textAnchor="middle"
            fill="#38bdf8"
            fontSize="10"
            fontWeight="bold"
            fontFamily="monospace"
          >
            HEMI-SYNC
          </text>
          <text
            x={center}
            y={center + 8}
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="9"
            fontFamily="monospace"
          >
            7Д / 24Ч
          </text>

          {/* 4 Cardinal Hour Labels on Periphery */}
          <text x={center} y={16} textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="bold" fontFamily="monospace">
            00:00 (Полночь)
          </text>
          <text x={size - 10} y={center + 4} textAnchor="end" fill="#fbbf24" fontSize="10" fontWeight="bold" fontFamily="monospace">
            06:00 (Рассвет)
          </text>
          <text x={center} y={size - 6} textAnchor="middle" fill="#34d399" fontSize="10" fontWeight="bold" fontFamily="monospace">
            12:00 (Полдень)
          </text>
          <text x={10} y={center + 4} textAnchor="start" fill="#818cf8" fontSize="10" fontWeight="bold" fontFamily="monospace">
            18:00 (Закат)
          </text>
        </svg>

        {/* Ring Days Legend Indicators */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mt-3 text-[10px] font-mono text-slate-400">
          <span className="text-slate-400 uppercase text-[9px]">Кольца (от центра к краю):</span>
          {DAYS_SHORT.map((day, idx) => (
            <span 
              key={day}
              className={`px-1.5 py-0.5 rounded-md border ${
                selectedCell?.dayIndex === idx 
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' 
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              R{idx + 1}: {day}
            </span>
          ))}
        </div>
      </div>
    );
  };

  // -----------------------------------------------------------------
  // RENDER: CIRCADIAN MATRIX VIEW (7 Days x 24 Hours)
  // -----------------------------------------------------------------
  const renderCircadianMatrix = () => {
    return (
      <div className="w-full overflow-x-auto pb-2">
        <div className="min-w-[620px] space-y-2">
          
          {/* Hour Header */}
          <div className="grid grid-cols-25 gap-1 text-[9px] font-mono text-slate-400 text-center">
            <div className="text-left font-bold text-slate-400 pl-1">ДЕНЬ</div>
            {Array.from({ length: 24 }).map((_, h) => (
              <div 
                key={`h_lbl_${h}`} 
                className={`${h % 6 === 0 ? 'font-bold text-cyan-300' : ''}`}
              >
                {h.toString().padStart(2, '0')}
              </div>
            ))}
          </div>

          {/* 7 Days Rows */}
          {Array.from({ length: 7 }).map((_, dayIdx) => {
            const dayCells = sessionCells.filter(c => c.dayIndex === dayIdx);

            return (
              <div key={`day_row_${dayIdx}`} className="grid grid-cols-25 gap-1 items-center">
                <div className="text-[11px] font-mono font-bold text-slate-300 pl-1">
                  {DAYS_SHORT[dayIdx]}
                </div>

                {dayCells.map(cell => {
                  const fillColor = getCellColor(cell);
                  const isHovered = hoveredCell?.dayIndex === cell.dayIndex && hoveredCell?.hour === cell.hour;
                  const isSelected = selectedCell?.dayIndex === cell.dayIndex && selectedCell?.hour === cell.hour;

                  return (
                    <div
                      key={`mat_cell_${cell.dayIndex}_${cell.hour}`}
                      onClick={() => setSelectedCell(cell)}
                      onMouseEnter={() => setHoveredCell(cell)}
                      title={`${cell.dayName} ${cell.hour}:00 - ${cell.sessionTitle}`}
                      style={{ background: fillColor }}
                      className={`h-7 rounded-md cursor-pointer transition-all flex items-center justify-center relative ${
                        isSelected 
                          ? 'ring-2 ring-cyan-400 z-10' 
                          : isHovered 
                            ? 'ring-1 ring-white z-10 scale-110' 
                            : ''
                      } ${cell.isPeak ? 'border border-amber-400/80 shadow-md shadow-amber-500/20' : ''}`}
                    >
                      {cell.isPeak && (
                        <Sparkles className="w-2.5 h-2.5 text-amber-300 animate-pulse" />
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}

          {/* Circadian Phase Bands Legend */}
          <div className="grid grid-cols-4 gap-2 pt-3 text-[10px] font-mono text-center">
            <div className="p-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-indigo-300 flex items-center justify-center gap-1">
              <Moon className="w-3 h-3 text-indigo-400" />
              <span>00:00–06:00 Ночной Сон</span>
            </div>
            <div className="p-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-amber-300 flex items-center justify-center gap-1">
              <Sun className="w-3 h-3 text-amber-400" />
              <span>06:00–12:00 Утренняя Активация</span>
            </div>
            <div className="p-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-emerald-300 flex items-center justify-center gap-1">
              <Zap className="w-3 h-3 text-emerald-400" />
              <span>12:00–18:00 Дневной Поток</span>
            </div>
            <div className="p-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-purple-300 flex items-center justify-center gap-1">
              <Clock className="w-3 h-3 text-purple-400" />
              <span>18:00–24:00 Вечерний Релакс</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const activeInspectCell = selectedCell || hoveredCell;

  return (
    <div 
      id="quantumCyclicHeatmapCard"
      className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-6"
    >
      {/* CARD TOP HEADER */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Flame className="w-5 h-5 animate-pulse" />
            </span>
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-wider text-slate-100 uppercase flex items-center gap-2">
                <span>Циклическая Тепловая Карта Нейромодуляции</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  PEAK SESSIONS
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Визуализация 7-дневного циркадного цикла и выявление пиковых окон восприимчивости мозга
              </p>
            </div>
          </div>
        </div>

        {/* CONTROLS: VIEW FORMAT & PEAKS FILTER */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Filter Peaks Button */}
          <button
            id="filterPeakSessionsBtn"
            onClick={() => setOnlyPeaksFilter(!onlyPeaksFilter)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              onlyPeaksFilter
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-950/40'
                : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Только Пиковые ({peakStats.peakCount})</span>
          </button>

          {/* View Mode Toggle */}
          <div className="p-1 rounded-xl bg-slate-950 border border-slate-800 flex items-center">
            <button
              onClick={() => setViewFormat('polar')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewFormat === 'polar'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Мандала (Полярная)
            </button>
            <button
              onClick={() => setViewFormat('matrix')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                viewFormat === 'matrix'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Сетка (24ч × 7д)
            </button>
          </div>

          {/* Quick Real-Time Session Log */}
          <button
            onClick={logCurrentPeakSession}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-500/30 to-cyan-500/30 border border-purple-500/40 hover:border-purple-400 text-purple-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
            title="Записать пиковую сессию в текущий час"
          >
            <Zap className="w-3.5 h-3.5 text-purple-400" />
            <span>+ Зафиксировать Пик</span>
          </button>

          {/* Export Actions */}
          <div className="flex items-center gap-1.5 border-l border-slate-800 pl-2">
            <button
              id="exportHeatmapCardCsvBtn"
              onClick={handleExportCsv}
              disabled={isExportingCsv}
              className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-500/60 text-slate-300 hover:text-amber-300 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
              title="Экспорт данных тепловой карты в CSV"
            >
              {isExportingCsv ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
              ) : (
                <FileSpreadsheet className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span>CSV</span>
            </button>

            <button
              id="exportHeatmapCardPdfBtn"
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 hover:border-cyan-500/60 text-slate-300 hover:text-cyan-300 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
              title="Сгенерировать клинический PDF отчет (A4)"
            >
              {isExportingPdf ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-cyan-400" />
              )}
              <span>PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 STATS CARDS SUMMARY */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800/90 text-center">
          <span className="text-[10px] uppercase font-mono text-slate-400 block">
            Пиковые Сессии (Когерентность ≥ 92%)
          </span>
          <span className="font-mono text-lg font-black text-amber-400 mt-0.5 block flex items-center justify-center gap-1">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{peakStats.peakCount} окон</span>
          </span>
          <span className="text-[9px] text-slate-400">Гамма / Шуман / Дельта</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800/90 text-center">
          <span className="text-[10px] uppercase font-mono text-slate-400 block">
            Золотой Циркадный Час
          </span>
          <span className="font-mono text-xs sm:text-sm font-bold text-cyan-300 mt-1 block">
            {peakStats.goldenHours}
          </span>
          <span className="text-[9px] text-slate-400">Пик восприимчивости</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800/90 text-center">
          <span className="text-[10px] uppercase font-mono text-slate-400 block">
            Средняя Когерентность
          </span>
          <span className="font-mono text-lg font-black text-emerald-400 mt-0.5 block">
            {peakStats.avgCoherence}%
          </span>
          <span className="text-[9px] text-slate-400">Фазовая стабильность</span>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800/90 text-center">
          <span className="text-[10px] uppercase font-mono text-slate-400 block">
            Общее Время Погружения
          </span>
          <span className="font-mono text-lg font-black text-purple-400 mt-0.5 block">
            {peakStats.totalDurationMin} мин
          </span>
          <span className="text-[9px] text-slate-400">+{peakStats.totalQuanta} Квантов</span>
        </div>
      </div>

      {/* FREQUENCY BAND QUICK FILTER CHIPS */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/60">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-slate-400 uppercase text-[9px] font-mono mr-1">Фильтр Ритма:</span>
          {(['all', 'delta', 'theta', 'alpha', 'beta', 'gamma'] as const).map(b => (
            <button
              key={b}
              onClick={() => setActiveBandFilter(b)}
              className={`px-2 py-0.5 rounded-lg border font-mono transition cursor-pointer ${
                activeBandFilter === b
                  ? 'bg-slate-800 border-cyan-400 text-white font-bold'
                  : 'bg-slate-950 border-slate-800/80 text-slate-400 hover:border-slate-700'
              }`}
            >
              {b === 'all' ? 'Все ритмы' : b.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-[10px] font-mono text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-slate-800 border border-slate-700" /> Фоновый покой
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" /> Сессия
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-xs bg-amber-400 shadow-xs shadow-amber-400" /> Пик (Когерентность 90%+)
          </span>
        </div>
      </div>

      {/* MAIN VISUALIZATION CANVAS / SVG */}
      <div className="p-4 rounded-2xl bg-slate-950/90 border border-slate-800 relative">
        {viewFormat === 'polar' ? renderPolarMandala() : renderCircadianMatrix()}
      </div>

      {/* INSPECTOR CARD: DETAILS FOR CLICKED OR HOVERED SESSION */}
      <AnimatePresence mode="wait">
        {activeInspectCell && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {activeInspectCell.dayName} · {activeInspectCell.hour.toString().padStart(2, '0')}:00
                  </span>
                  {activeInspectCell.isPeak && (
                    <span className="text-xs px-2 py-0.5 rounded-full font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      <span>ПИКОВАЯ СЕССИЯ</span>
                    </span>
                  )}
                  <span className="text-xs text-slate-400 font-mono">
                    {activeInspectCell.bandLabel}
                  </span>
                </div>
                <h4 className="text-sm font-black text-slate-100 mt-1">
                  {activeInspectCell.sessionTitle}
                </h4>
              </div>

              {/* ACTION BUTTON TO LOAD FREQUENCY INTO BINAURAL PLAYER */}
              {onPlaySessionFrequency && activeInspectCell.intensity > 0.3 && (
                <button
                  onClick={() => onPlaySessionFrequency(activeInspectCell.carrierHz, activeInspectCell.binauralDeltaHz)}
                  className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-cyan-950/40"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Слушать {activeInspectCell.binauralDeltaHz} Гц</span>
                </button>
              )}
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {activeInspectCell.notes}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono pt-1">
              <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 text-center">
                <span className="text-[10px] text-slate-400 uppercase block">Когерентность</span>
                <span className="text-emerald-400 font-bold block mt-0.5">{activeInspectCell.coherenceScore}%</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 text-center">
                <span className="text-[10px] text-slate-400 uppercase block">Бинауральный сдвиг Δf</span>
                <span className="text-cyan-300 font-bold block mt-0.5">{activeInspectCell.binauralDeltaHz} Гц</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 text-center">
                <span className="text-[10px] text-slate-400 uppercase block">Несущая частота</span>
                <span className="text-purple-300 font-bold block mt-0.5">{activeInspectCell.carrierHz} Гц</span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/60 border border-slate-800/80 text-center">
                <span className="text-[10px] text-slate-400 uppercase block">Длительность</span>
                <span className="text-amber-400 font-bold block mt-0.5">{activeInspectCell.durationMin} мин</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
