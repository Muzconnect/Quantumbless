import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Clock, Calendar, Brain, Play, Pause, Download, 
  Bell, CheckCircle2, Zap, Activity, Sun, Moon, ArrowRight,
  TrendingUp, Award, RefreshCw, Compass, AlertCircle, Volume2
} from 'lucide-react';
import { engine } from '../quantumbless';
import { HeatmapSessionCell } from './QuantumCyclicHeatmap';

export interface PredictedNeuroWindow {
  id: string;
  timestamp: number; // UTC timestamp of window start
  timeLabel: string; // e.g. "Сегодня, 21:00 – 21:45"
  relativeLabel: string; // e.g. "Через 3 ч 15 мин"
  dateFormatted: string; // e.g. "08.09.2026"
  hourStart: number;
  hourEnd: number;
  durationMin: number;
  targetBand: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';
  binauralDeltaHz: number;
  carrierHz: number;
  receptivityScore: number; // 0 - 100%
  expectedCoherence: number; // 0 - 100%
  circadianPhase: 'morning' | 'day' | 'evening' | 'night';
  monroeFocus: string;
  title: string;
  rationale: string;
  neuroChemicalFactor: string;
  isImminent: boolean;
  isActiveNow: boolean;
}

interface QuantumNeuroForecastCardProps {
  onPlayWindowFrequency?: (carrierHz: number, deltaHz: number) => void;
}

const STORAGE_HEATMAP_SESSIONS = 'qb_weekly_cyclic_heatmap_sessions';
const STORAGE_SCHEDULED_REMINDERS = 'qb_scheduled_neuro_reminders';

export const QuantumNeuroForecastCard: React.FC<QuantumNeuroForecastCardProps> = ({
  onPlayWindowFrequency
}) => {
  const [horizon, setHorizon] = useState<'24h' | '72h'>('24h');
  const [selectedWindowId, setSelectedWindowId] = useState<string | null>(null);
  const [scheduledWindows, setScheduledWindows] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SCHEDULED_REMINDERS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Keep current time updated for countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // -------------------------------------------------------------
  // PREDICTIVE ENGINE: INGEST HISTORICAL HEATMAP & PROGRESS
  // -------------------------------------------------------------
  const predictedWindows: PredictedNeuroWindow[] = useMemo(() => {
    // 1. Gather historical heatmap data
    let historicalSessions: HeatmapSessionCell[] = [];
    try {
      const raw = localStorage.getItem(STORAGE_HEATMAP_SESSIONS);
      if (raw) {
        historicalSessions = JSON.parse(raw);
      }
    } catch {}

    // Find hours with historically highest coherence & peak sessions
    const hourCoherenceMap: Record<number, { sum: number; count: number; peakCount: number }> = {};
    for (let h = 0; h < 24; h++) {
      hourCoherenceMap[h] = { sum: 0, count: 0, peakCount: 0 };
    }

    if (Array.isArray(historicalSessions) && historicalSessions.length > 0) {
      historicalSessions.forEach(c => {
        if (c.intensity > 0.2) {
          hourCoherenceMap[c.hour].sum += c.coherenceScore;
          hourCoherenceMap[c.hour].count += 1;
          if (c.isPeak) hourCoherenceMap[c.hour].peakCount += 1;
        }
      });
    }

    // 2. Compute historical peak anchor windows (morning dawn, afternoon reset, evening wind-down, deep delta)
    const now = currentTime;
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    const windows: PredictedNeuroWindow[] = [];

    // Horizon: 24h = next 3-4 upcoming windows, 72h = next 7-8 windows
    const maxLookaheadHours = horizon === '24h' ? 24 : 72;

    // We scan candidate hours in chronological order
    for (let offset = 0; offset <= maxLookaheadHours; offset++) {
      const targetDate = new Date(now.getTime() + offset * 60 * 60 * 1000);
      const targetHour = targetDate.getHours();

      // Check if target hour is a prime neuro-modulation anchor
      const isMorningAnchor = targetHour === 8;
      const isMiddayAnchor = targetHour === 13;
      const isEveningAnchor = targetHour === 21;
      const isNightAnchor = targetHour === 23;

      if (isMorningAnchor || isMiddayAnchor || isEveningAnchor || isNightAnchor) {
        // Calculate historical readiness
        const histData = hourCoherenceMap[targetHour];
        const histAvg = histData.count > 0 ? Math.round(histData.sum / histData.count) : 88;
        const peakBonus = histData.peakCount * 2;
        const receptivity = Math.min(99, Math.max(82, histAvg + peakBonus));

        let band: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma' = 'alpha';
        let deltaHz = 7.83;
        let carrierHz = 432;
        let focus = 'Focus 10 (Mind Awake / Body Asleep)';
        let title = 'Вечерний Шумановский Мост';
        let rationale = 'Циркадный пик парасимпатической стабилизации. Минимальное сопротивление лобных долей.';
        let neuroChem = 'Снижение уровня кортизола, стимуляция эндогенного мелатонина.';
        let duration = 25;

        if (isMorningAnchor) {
          band = 'beta';
          deltaHz = 14.5;
          carrierHz = 528;
          focus = 'Focus 1 (Active High-Definition Cognition)';
          title = 'Утреннее Окно Нейропластичности';
          rationale = 'Сброс остаточного сонного аденозина, идеальная пора для интеграции сложных когнитивных связей.';
          neuroChem = 'Оптимальный выброс ацетилхолина и норадреналина без тревожного фона.';
          duration = 20;
        } else if (isMiddayAnchor) {
          band = 'alpha';
          deltaHz = 10.0;
          carrierHz = 432;
          focus = 'Focus 10 / Gateway Resonance';
          title = 'Дневной Энергетический Ресет';
          rationale = 'Нейтрализация накопившейся бета-усталости, перезапуск R-R интервалов сердца.';
          neuroChem = 'Быстрое восстановление дофаминовых рецепторов в короткой сессии.';
          duration = 15;
        } else if (isEveningAnchor) {
          band = 'theta';
          deltaHz = 5.5;
          carrierHz = 216;
          focus = 'Focus 12 (Expanded Awareness)';
          title = 'Сумеречные Врата Подсознания';
          rationale = 'Исторически максимальная когерентность (до 96%). Идеально для растворения соматических блоков.';
          neuroChem = 'Синтез ГАМК, глубокая мышечная релаксация и альфа-тета переход.';
          duration = 30;
        } else if (isNightAnchor) {
          band = 'delta';
          deltaHz = 2.0;
          carrierHz = 174;
          focus = 'Focus 10 Deep Somatic Rest';
          title = 'Ночной Дельта-Ремонт ДНК';
          rationale = 'Синхронизация медленных волн сна, глубокая клеточная репарация.';
          neuroChem = 'Секреция соматотропного гормона и очистка глимфатической системы.';
          duration = 35;
        }

        // Check if active now
        const isToday = targetDate.toDateString() === now.toDateString();
        const isActiveNow = isToday && currentHour === targetHour;

        // Relative time calculation
        const diffMs = targetDate.getTime() - now.getTime();
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

        let relLabel = '';
        if (isActiveNow) {
          relLabel = 'АКТИВНО ПРЯМО СЕЙЧАС';
        } else if (diffMs < 0) {
          continue; // Already passed
        } else if (diffHours === 0) {
          relLabel = `Через ${diffMins} мин`;
        } else {
          relLabel = `Через ${diffHours} ч ${diffMins > 0 ? `${diffMins} мин` : ''}`;
        }

        const dateFormatted = targetDate.toLocaleDateString('ru-RU', {
          day: '2-digit',
          month: '2-digit'
        });

        const timeLabel = `${isToday ? 'Сегодня' : targetDate.toLocaleDateString('ru-RU', { weekday: 'short' })}, ${targetHour.toString().padStart(2, '0')}:00 – ${(targetHour + 1).toString().padStart(2, '0')}:00`;

        windows.push({
          id: `forecast_${targetDate.getTime()}_${targetHour}`,
          timestamp: targetDate.getTime(),
          timeLabel,
          relativeLabel: relLabel,
          dateFormatted,
          hourStart: targetHour,
          hourEnd: targetHour + 1,
          durationMin: duration,
          targetBand: band,
          binauralDeltaHz: deltaHz,
          carrierHz,
          receptivityScore: receptivity,
          expectedCoherence: Math.min(99, receptivity + 2),
          circadianPhase: isMorningAnchor ? 'morning' : isMiddayAnchor ? 'day' : isEveningAnchor ? 'evening' : 'night',
          monroeFocus: focus,
          title,
          rationale,
          neuroChemicalFactor: neuroChem,
          isImminent: offset <= 4,
          isActiveNow
        });
      }
    }

    return windows;
  }, [currentTime, horizon]);

  // Primary next window (Hero window)
  const primaryWindow = predictedWindows[0] || null;
  const activeInspectWindow = predictedWindows.find(w => w.id === selectedWindowId) || primaryWindow;

  // Countdown string to primary window
  const countdownText = useMemo(() => {
    if (!primaryWindow) return '--:--:--';
    if (primaryWindow.isActiveNow) return 'ОКНО ОТКРЫТО ПРЯМО СЕЙЧАС';

    const target = new Date(primaryWindow.timestamp);
    target.setMinutes(0, 0, 0);
    const diff = target.getTime() - currentTime.getTime();

    if (diff <= 0) return 'ОКНО ОТКРЫТО';

    const h = Math.floor(diff / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }, [primaryWindow, currentTime]);

  // -------------------------------------------------------------
  // SCHEDULE / REMINDER TOGGLE
  // -------------------------------------------------------------
  const toggleSchedule = (windowId: string, title: string) => {
    const updated = {
      ...scheduledWindows,
      [windowId]: !scheduledWindows[windowId]
    };
    setScheduledWindows(updated);
    try {
      localStorage.setItem(STORAGE_SCHEDULED_REMINDERS, JSON.stringify(updated));
    } catch {}

    if (updated[windowId]) {
      engine.addQuanta(15, `Запланировано квантовое окно: ${title}`);
      engine.playTone(528, 0.25, 'sine');
    }
  };

  // -------------------------------------------------------------
  // EXPORT WINDOW AS CALENDAR (.ICS) FILE
  // -------------------------------------------------------------
  const exportWindowToIcs = (windowObj: PredictedNeuroWindow) => {
    const startDate = new Date(windowObj.timestamp);
    startDate.setMinutes(0, 0, 0);
    const endDate = new Date(startDate.getTime() + windowObj.durationMin * 60 * 1000);

    const pad = (n: number) => n.toString().padStart(2, '0');
    const toIcsTime = (d: Date) => 
      `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//QuantumBless//NeuroModulation Forecast//RU',
      'BEGIN:VEVENT',
      `UID:quantum-neuro-${windowObj.timestamp}@quantumbless.space`,
      `DTSTAMP:${toIcsTime(new Date())}`,
      `DTSTART:${toIcsTime(startDate)}`,
      `DTEND:${toIcsTime(endDate)}`,
      `SUMMARY:⚡ QuantumBless: ${windowObj.title}`,
      `DESCRIPTION:Протокол Нейромодуляции: ${windowObj.binauralDeltaHz} Гц (${windowObj.targetBand.toUpperCase()}) на несущей ${windowObj.carrierHz} Гц.\\nMonroe Focus: ${windowObj.monroeFocus}\\nВосприимчивость: ${windowObj.receptivityScore}%\\n${windowObj.rationale}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `quantum_window_${windowObj.hourStart}h_${windowObj.targetBand}.ics`;
    link.click();
    URL.revokeObjectURL(url);

    engine.addQuanta(10, 'Экспорт квантового окна в календарь');
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setCurrentTime(new Date());
      setIsRefreshing(false);
      engine.playTone(432, 0.2, 'sine');
    }, 400);
  };

  return (
    <div 
      id="quantumNeuroForecastCard"
      className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-6"
    >
      {/* CARD TOP BAR */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Compass className="w-5 h-5 animate-spin" style={{ animationDuration: '14s' }} />
            </span>
            <div>
              <h3 className="text-base sm:text-lg font-black tracking-wider text-slate-100 uppercase flex items-center gap-2">
                <span>Прогноз Квантовых Окон Восприимчивости</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  AI-ПРОГНОЗ
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Машинный анализ истории частотного картирования и циркадных фаз для точного входа в поток
              </p>
            </div>
          </div>
        </div>

        {/* CONTROLS: HORIZON TOGGLE & REFRESH */}
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-xl bg-slate-950 border border-slate-800 flex items-center">
            <button
              id="forecastHorizon24hBtn"
              onClick={() => setHorizon('24h')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                horizon === '24h'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              24 Часа
            </button>
            <button
              id="forecastHorizon72hBtn"
              onClick={() => setHorizon('72h')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                horizon === '72h'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              72 Часа (Неделя)
            </button>
          </div>

          <button
            onClick={handleRefresh}
            className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition cursor-pointer"
            title="Пересчитать прогноз"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* HERO SECTION: IMMINENT / NEXT PEAK WINDOW */}
      {primaryWindow && (
        <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 border border-cyan-500/40 shadow-xl relative overflow-hidden">
          
          {/* Subtle cosmic aura */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative z-10">
            
            {/* Left Column: Timing & Countdown (7 cols) */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-mono font-bold flex items-center gap-1.5 ${
                  primaryWindow.isActiveNow 
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 animate-pulse' 
                    : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                }`}>
                  <Sparkles className="w-3 h-3" />
                  <span>{primaryWindow.relativeLabel}</span>
                </span>

                <span className="text-xs text-slate-400 font-mono">
                  {primaryWindow.timeLabel}
                </span>

                <span className="text-xs px-2 py-0.5 rounded-md font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {primaryWindow.targetBand.toUpperCase()} · {primaryWindow.binauralDeltaHz} Гц
                </span>
              </div>

              <div>
                <h4 className="text-lg sm:text-xl font-black text-slate-100 tracking-wide flex items-center gap-2">
                  <span>{primaryWindow.title}</span>
                </h4>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {primaryWindow.rationale}
                </p>
              </div>

              {/* Countdown Live Badge */}
              <div className="flex items-center gap-3 pt-1">
                <div className="px-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 font-mono">
                  <span className="text-[10px] text-slate-400 block uppercase font-mono">
                    {primaryWindow.isActiveNow ? 'Статус' : 'Таймер до открытия'}
                  </span>
                  <span className={`text-sm sm:text-base font-black ${primaryWindow.isActiveNow ? 'text-emerald-400' : 'text-cyan-300'}`}>
                    {countdownText}
                  </span>
                </div>

                <div className="px-4 py-2 rounded-xl bg-slate-950/80 border border-slate-800 font-mono">
                  <span className="text-[10px] text-slate-400 block uppercase font-mono">
                    Длительность
                  </span>
                  <span className="text-sm sm:text-base font-black text-slate-200">
                    {primaryWindow.durationMin} мин
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Receptivity Metric & Immediate Actions (5 cols) */}
            <div className="lg:col-span-5 p-5 rounded-xl bg-slate-950/90 border border-slate-800 space-y-4 text-center">
              <div>
                <span className="text-[10px] uppercase font-mono text-slate-400 block">
                  Прогнозируемая Восприимчивость
                </span>
                <div className="flex items-center justify-center gap-2 mt-1">
                  <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-300 font-mono">
                    {primaryWindow.receptivityScore}%
                  </span>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/30">
                    МАКСИМУМ
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono">
                  Ожидаемая когерентность: ~{primaryWindow.expectedCoherence}%
                </span>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {onPlayWindowFrequency && (
                  <button
                    id="playForecastWindowAudioBtn"
                    onClick={() => onPlayWindowFrequency(primaryWindow.carrierHz, primaryWindow.binauralDeltaHz)}
                    className="py-2.5 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-cyan-950/50"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Слушать {primaryWindow.binauralDeltaHz} Гц</span>
                  </button>
                )}

                <button
                  onClick={() => toggleSchedule(primaryWindow.id, primaryWindow.title)}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                    scheduledWindows[primaryWindow.id]
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-slate-900 border border-slate-700 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>{scheduledWindows[primaryWindow.id] ? 'Запланировано' : 'Напомнить'}</span>
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  onClick={() => exportWindowToIcs(primaryWindow)}
                  className="text-[11px] text-slate-400 hover:text-cyan-300 transition flex items-center justify-center gap-1 mx-auto cursor-pointer"
                >
                  <Download className="w-3 h-3" />
                  <span>Добавить в Календарь (.ics)</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* UPCOMING FORECAST TIMELINE CARDS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span>Хронологическая Траектория Окон ({predictedWindows.length} прогнозов)</span>
          </span>
          <span className="text-[11px] text-slate-400 font-mono">
            Кликните по карточке для детального разбора
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {predictedWindows.map((win, idx) => {
            const isSelected = selectedWindowId === win.id || (!selectedWindowId && idx === 0);
            const isScheduled = scheduledWindows[win.id];

            return (
              <div
                key={win.id}
                onClick={() => setSelectedWindowId(win.id)}
                className={`p-4 rounded-2xl border transition relative cursor-pointer ${
                  isSelected
                    ? 'bg-slate-800/90 border-cyan-400/80 shadow-lg'
                    : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-bold text-slate-300">
                    {win.timeLabel}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                    {win.receptivityScore}%
                  </span>
                </div>

                <div className="text-xs font-bold text-slate-200 line-clamp-1 mb-1">
                  {win.title}
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mt-2">
                  <span>{win.targetBand.toUpperCase()} · {win.binauralDeltaHz} Гц</span>
                  <span className="text-slate-400">{win.durationMin} мин</span>
                </div>

                {isScheduled && (
                  <div className="mt-2 text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>В расписании</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* DETAILED INSPECTOR FOR SELECTED UPCOMING WINDOW */}
      {activeInspectWindow && (
        <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-500/20 border border-cyan-500/30 px-2 py-0.5 rounded-md">
                  {activeInspectWindow.timeLabel}
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  {activeInspectWindow.monroeFocus}
                </span>
              </div>
              <h4 className="text-sm font-black text-slate-100 mt-1">
                {activeInspectWindow.title}
              </h4>
            </div>

            <div className="flex items-center gap-2">
              {onPlayWindowFrequency && (
                <button
                  onClick={() => onPlayWindowFrequency(activeInspectWindow.carrierHz, activeInspectWindow.binauralDeltaHz)}
                  className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md shadow-cyan-950/40"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Слушать {activeInspectWindow.binauralDeltaHz} Гц</span>
                </button>
              )}

              <button
                onClick={() => exportWindowToIcs(activeInspectWindow)}
                className="p-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-500 text-slate-300 transition cursor-pointer"
                title="Скачать .ics файл для календаря"
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Биохимический Механизм:
              </span>
              <p className="text-slate-300">
                {activeInspectWindow.neuroChemicalFactor}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-800/80">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                Обоснование на основе Истории:
              </span>
              <p className="text-slate-300">
                {activeInspectWindow.rationale}
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
