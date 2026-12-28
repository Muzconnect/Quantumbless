import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Flame,
  Clock,
  Calendar,
  Trophy,
  Sparkles,
  Activity,
  Heart,
  Award,
  BarChart3,
  Filter,
  Trash2,
  Download,
  Plus,
  CheckCircle2,
  RotateCcw,
  Zap,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  FileSpreadsheet
} from 'lucide-react';
import { Breathing7DayChart, DayPracticeData } from './Breathing7DayChart';

export interface BreathLogEntry {
  id: string;
  timestamp: string; // ISO string
  displayTime: string; // Formatted date & time
  type: 'cycle' | 'session';
  presetKey: string;
  presetName: string;
  durationSeconds: number;
  cycleNumber?: number;
  totalCycles?: number;
  avgHeartRate: number; // in BPM (0 if not recorded)
  hrvRmssd?: number; // in ms
  coherenceScore?: number; // in %
  bioAdapted?: boolean;
  notes?: string;
}

export interface BreathingMilestone {
  id: string;
  title: string;
  description: string;
  icon: string;
  targetDays?: number;
  targetMinutes?: number;
  achieved: boolean;
  achievedDate?: string;
  rewardQuanta: number;
}

const STORAGE_KEY = 'quantum_breath_session_logs';
const MILESTONES_STORAGE_KEY = 'quantum_breath_claimed_milestones';
const DAILY_GOAL_KEY = 'quantum_breath_daily_goal_min';

export const BreathingHistory: React.FC = () => {
  const [logs, setLogs] = useState<BreathLogEntry[]>([]);
  const [filterType, setFilterType] = useState<'all' | 'sessions' | 'cycles' | 'today'>('all');
  const [selectedPresetFilter, setSelectedPresetFilter] = useState<string>('all');
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(DAILY_GOAL_KEY);
      return saved ? Math.max(1, parseInt(saved, 10)) : 10;
    } catch (_) {
      return 10;
    }
  });
  const [showManualModal, setShowManualModal] = useState<boolean>(false);
  const [showMilestonesModal, setShowMilestonesModal] = useState<boolean>(false);
  const [manualDurationMin, setManualDurationMin] = useState<number>(10);
  const [manualPreset, setManualPreset] = useState<string>('4-7-8 Релаксация');
  const [manualNotes, setManualNotes] = useState<string>('');
  const [copiedNotification, setCopiedNotification] = useState<string | null>(null);
  const [claimedMilestones, setClaimedMilestones] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(MILESTONES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (_) {
      return [];
    }
  });

  // Load logs
  const loadLogsFromStorage = useCallback(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setLogs(parsed);
          return;
        }
      }
      setLogs([]);
    } catch (e) {
      console.warn('Failed to parse breath session logs:', e);
      setLogs([]);
    }
  }, []);

  useEffect(() => {
    loadLogsFromStorage();

    const handleLogAdded = () => {
      loadLogsFromStorage();
    };

    window.addEventListener('quantum:breathLogAdded', handleLogAdded);
    window.addEventListener('storage', handleLogAdded);

    return () => {
      window.removeEventListener('quantum:breathLogAdded', handleLogAdded);
      window.removeEventListener('storage', handleLogAdded);
    };
  }, [loadLogsFromStorage]);

  // Save daily goal
  const handleSetDailyGoal = (min: number) => {
    setDailyGoalMinutes(min);
    try {
      localStorage.setItem(DAILY_GOAL_KEY, min.toString());
    } catch (_) {}
  };

  // Date formatting helpers
  const getDayKey = (isoString: string): string => {
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return '';
      return d.toISOString().slice(0, 10);
    } catch (_) {
      return '';
    }
  };

  const todayKey = useMemo(() => new Date().toISOString().slice(0, 10), []);

  // Map of daily durations in seconds
  const dailyDurationsMap = useMemo(() => {
    const map: Record<string, { totalSeconds: number; sessionCount: number; cycleCount: number }> = {};
    logs.forEach((log) => {
      const day = getDayKey(log.timestamp);
      if (!day) return;
      if (!map[day]) {
        map[day] = { totalSeconds: 0, sessionCount: 0, cycleCount: 0 };
      }
      map[day].totalSeconds += log.durationSeconds || 0;
      if (log.type === 'session') {
        map[day].sessionCount += 1;
      } else {
        map[day].cycleCount += 1;
      }
    });
    return map;
  }, [logs]);

  // Streak calculation (Current & Longest consecutive days)
  const { currentStreak, longestStreak, practicedToday } = useMemo(() => {
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    const isDoneToday = Boolean(dailyDurationsMap[todayStr]?.totalSeconds);
    const isDoneYesterday = Boolean(dailyDurationsMap[yesterdayStr]?.totalSeconds);

    let streak = 0;
    let checkDate = new Date(today);

    if (!isDoneToday) {
      if (isDoneYesterday) {
        checkDate = yesterday;
      } else {
        // Streak is broken
        streak = 0;
      }
    }

    if (isDoneToday || isDoneYesterday) {
      while (true) {
        const k = checkDate.toISOString().slice(0, 10);
        if (dailyDurationsMap[k]?.totalSeconds) {
          streak++;
          checkDate.setDate(checkDate.getDate() - 1);
        } else {
          break;
        }
      }
    }

    // Calculate Longest Streak in all recorded history
    const allDays = Object.keys(dailyDurationsMap).sort();
    let maxStreak = 0;
    let tempStreak = 0;
    let prevTime: number | null = null;

    allDays.forEach((dayStr) => {
      const currentDayTime = new Date(dayStr).getTime();
      if (prevTime === null) {
        tempStreak = 1;
      } else {
        const diffDays = Math.round((currentDayTime - prevTime) / (1000 * 60 * 60 * 24));
        if (diffDays === 1) {
          tempStreak++;
        } else if (diffDays > 1) {
          tempStreak = 1;
        }
      }
      prevTime = currentDayTime;
      if (tempStreak > maxStreak) {
        maxStreak = tempStreak;
      }
    });

    return {
      currentStreak: streak,
      longestStreak: Math.max(maxStreak, streak),
      practicedToday: isDoneToday
    };
  }, [dailyDurationsMap]);

  // Minutes summary stats
  const stats = useMemo(() => {
    let totalSeconds = 0;
    let todaySeconds = 0;
    let weekSeconds = 0;
    let sessionsCount = 0;
    let cyclesCount = 0;
    let hrSum = 0;
    let hrCount = 0;
    let cohSum = 0;
    let cohCount = 0;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const sevenDaysAgoStr = sevenDaysAgo.toISOString().slice(0, 10);

    logs.forEach((log) => {
      const dur = log.durationSeconds || 0;
      totalSeconds += dur;
      if (log.type === 'session') sessionsCount++;
      else cyclesCount++;

      const logDay = getDayKey(log.timestamp);
      if (logDay === todayKey) {
        todaySeconds += dur;
      }
      if (logDay >= sevenDaysAgoStr) {
        weekSeconds += dur;
      }

      if (log.avgHeartRate && log.avgHeartRate > 0) {
        hrSum += log.avgHeartRate;
        hrCount++;
      }

      if (log.coherenceScore && log.coherenceScore > 0) {
        cohSum += log.coherenceScore;
        cohCount++;
      }
    });

    const totalMinutes = (totalSeconds / 60).toFixed(1);
    const todayMinutes = (todaySeconds / 60).toFixed(1);
    const weekMinutes = (weekSeconds / 60).toFixed(1);
    const avgHeartRate = hrCount > 0 ? Math.round(hrSum / hrCount) : null;
    const avgCoherence = cohCount > 0 ? Math.round(cohSum / cohCount) : null;

    // Daily Goal progress
    const todayMinNum = todaySeconds / 60;
    const goalPercent = Math.min(100, Math.round((todayMinNum / dailyGoalMinutes) * 100));

    return {
      totalSeconds,
      totalMinutes,
      todayMinutes,
      todayMinNum,
      weekMinutes,
      sessionsCount,
      cyclesCount,
      totalPractices: logs.length,
      avgHeartRate,
      avgCoherence,
      goalPercent
    };
  }, [logs, todayKey, dailyGoalMinutes]);

  // Last 7 Days Activity Strip
  const weekStrip = useMemo(() => {
    const days = [];
    const today = new Date();
    const dayNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const k = d.toISOString().slice(0, 10);
      const dayData = dailyDurationsMap[k];
      const mins = dayData ? Math.round(dayData.totalSeconds / 60) : 0;
      const isToday = k === todayKey;

      days.push({
        dateKey: k,
        dayName: dayNames[d.getDay()],
        dayNum: d.getDate(),
        minutes: mins,
        hasPracticed: mins > 0,
        isToday
      });
    }
    return days;
  }, [dailyDurationsMap, todayKey]);

  // Comprehensive 7-Day Chart Data for Recharts Line Chart
  const sevenDayChartData: DayPracticeData[] = useMemo(() => {
    const days: DayPracticeData[] = [];
    const today = new Date();
    const dayNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    const monthNames = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const k = d.toISOString().slice(0, 10);
      const dayData = dailyDurationsMap[k];
      const mins = dayData ? Math.round((dayData.totalSeconds / 60) * 10) / 10 : 0;
      const isToday = k === todayKey;

      const dayLogs = logs.filter(l => getDayKey(l.timestamp) === k);
      const sessions = dayLogs.filter(l => l.type === 'session').length;
      const cycles = dayLogs.filter(l => l.type === 'cycle').length;
      const cohLogs = dayLogs.filter(l => l.coherenceScore && l.coherenceScore > 0);
      const avgCoherence = cohLogs.length > 0 
        ? Math.round(cohLogs.reduce((acc, l) => acc + (l.coherenceScore || 0), 0) / cohLogs.length)
        : (mins > 0 ? 94 : 0);

      days.push({
        dateKey: k,
        dayName: dayNames[d.getDay()],
        dayNum: d.getDate(),
        formattedDate: `${d.getDate()} ${monthNames[d.getMonth()]}`,
        minutes: mins,
        sessions,
        cycles,
        avgCoherence,
        isToday,
        goalMinutes: dailyGoalMinutes
      });
    }
    return days;
  }, [dailyDurationsMap, todayKey, logs, dailyGoalMinutes]);

  // Preset list for filtering
  const availablePresets = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((l) => {
      if (l.presetName) set.add(l.presetName);
    });
    return Array.from(set);
  }, [logs]);

  // Filtered Logs
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (filterType === 'sessions' && log.type !== 'session') return false;
      if (filterType === 'cycles' && log.type !== 'cycle') return false;
      if (filterType === 'today' && getDayKey(log.timestamp) !== todayKey) return false;
      if (selectedPresetFilter !== 'all' && log.presetName !== selectedPresetFilter) return false;
      return true;
    });
  }, [logs, filterType, todayKey, selectedPresetFilter]);

  // Milestone Definitions
  const milestones: BreathingMilestone[] = useMemo(() => {
    const totalMin = stats.totalSeconds / 60;
    return [
      {
        id: 'first_breath',
        title: 'Первое Дыхание',
        description: 'Завершите вашу первую практику осознанного дыхания.',
        icon: '🌱',
        achieved: logs.length >= 1,
        rewardQuanta: 50
      },
      {
        id: 'streak_3',
        title: '3-Дневный Поток',
        description: 'Держите непрерывный дыхательный стрик 3 дня подряд.',
        icon: '🔥',
        targetDays: 3,
        achieved: currentStreak >= 3 || longestStreak >= 3,
        rewardQuanta: 150
      },
      {
        id: 'streak_7',
        title: '7 Дней Чистого Разума',
        description: 'Неделя непрерывной синхронизации биоритмов.',
        icon: '⚡',
        targetDays: 7,
        achieved: currentStreak >= 7 || longestStreak >= 7,
        rewardQuanta: 300
      },
      {
        id: 'minutes_30',
        title: 'Погружение в Прану',
        description: 'Наберите суммарно 30 минут осознанного дыхания.',
        icon: '⏳',
        targetMinutes: 30,
        achieved: totalMin >= 30,
        rewardQuanta: 200
      },
      {
        id: 'minutes_100',
        title: 'Мастер 100 Минут',
        description: 'Суммарно 100 минут дыхательной когерентности.',
        icon: '🏆',
        targetMinutes: 100,
        achieved: totalMin >= 100,
        rewardQuanta: 500
      },
      {
        id: 'coherence_pro',
        title: 'Квантовая Когерентность',
        description: 'Достигните показателя когерентности 85% и выше в любой сессии.',
        icon: '💫',
        achieved: logs.some((l) => (l.coherenceScore || 0) >= 85),
        rewardQuanta: 250
      }
    ];
  }, [logs, currentStreak, longestStreak, stats.totalSeconds]);

  // Claim Milestone
  const handleClaimMilestone = (m: BreathingMilestone) => {
    if (claimedMilestones.includes(m.id) || !m.achieved) return;
    const updated = [...claimedMilestones, m.id];
    setClaimedMilestones(updated);
    try {
      localStorage.setItem(MILESTONES_STORAGE_KEY, JSON.stringify(updated));
      // Dispatch Quanta addition if engine exists
      window.dispatchEvent(
        new CustomEvent('quantum:quantaEarned', {
          detail: { amount: m.rewardQuanta, reason: `Награда: ${m.title}` }
        })
      );
      setCopiedNotification(`🎉 Награда «${m.title}» получена: +${m.rewardQuanta} Quanta!`);
      setTimeout(() => setCopiedNotification(null), 3000);
    } catch (e) {
      console.error(e);
    }
  };

  // Add manual log entry
  const handleAddManualLog = (e: React.FormEvent) => {
    e.preventDefault();
    const durationSeconds = Math.max(1, manualDurationMin) * 60;
    const now = new Date();
    const formattedTime = now.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });

    const newLog: BreathLogEntry = {
      id: `manual_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: now.toISOString(),
      displayTime: formattedTime,
      type: 'session',
      presetKey: 'manual_entry',
      presetName: manualPreset,
      durationSeconds,
      avgHeartRate: 0,
      coherenceScore: 85,
      notes: manualNotes || undefined
    };

    const updated = [newLog, ...logs];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setLogs(updated);
      window.dispatchEvent(new CustomEvent('quantum:breathLogAdded', { detail: newLog }));
      setShowManualModal(false);
      setManualNotes('');
      setCopiedNotification('✨ Практика успешно добавлена в историю!');
      setTimeout(() => setCopiedNotification(null), 2500);
    } catch (err) {
      console.error('Failed to save manual breath log:', err);
    }
  };

  // Delete individual item
  const handleDeleteItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const updated = logs.filter((item) => item.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setLogs(updated);
    } catch (err) {
      console.error(err);
    }
  };

  // Clear all logs
  const handleClearLogs = () => {
    if (logs.length === 0) return;
    if (window.confirm('Очистить всю историю дыхательных практик и стриков?')) {
      try {
        localStorage.removeItem(STORAGE_KEY);
        setLogs([]);
        setCopiedNotification('История очищена');
        setTimeout(() => setCopiedNotification(null), 2000);
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Export JSON
  const handleExportJson = () => {
    try {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(logs, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `quantum_breathing_history_${todayKey}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      setCopiedNotification('✓ JSON экспортирован');
      setTimeout(() => setCopiedNotification(null), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  // Export CSV
  const handleExportCsv = () => {
    try {
      const headers = ['ID', 'Date', 'Type', 'Preset', 'Duration(s)', 'Duration(min)', 'HeartRate(BPM)', 'Coherence(%)', 'Notes'];
      const rows = logs.map((l) => [
        l.id,
        l.displayTime || l.timestamp,
        l.type,
        `"${l.presetName}"`,
        l.durationSeconds,
        (l.durationSeconds / 60).toFixed(2),
        l.avgHeartRate || 0,
        l.coherenceScore || 0,
        `"${(l.notes || '').replace(/"/g, '""')}"`
      ]);

      const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', encodeURI(csvContent));
      downloadAnchor.setAttribute('download', `quantum_breathing_history_${todayKey}.csv`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      setCopiedNotification('✓ CSV экспортирован');
      setTimeout(() => setCopiedNotification(null), 2500);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="breath-session-log-card" id="breathHistoryComponent" style={{ position: 'relative' }}>
      {/* Toast Banner */}
      {copiedNotification && (
        <div
          style={{
            position: 'absolute',
            top: '-14px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'linear-gradient(135deg, rgba(232, 180, 90, 0.95), rgba(92, 214, 232, 0.95))',
            color: '#08101c',
            fontWeight: 700,
            fontSize: '12px',
            padding: '6px 16px',
            borderRadius: '20px',
            boxShadow: '0 4px 18px rgba(0, 0, 0, 0.4)',
            zIndex: 30,
            animation: 'fadeIn 0.2s ease-out'
          }}
        >
          {copiedNotification}
        </div>
      )}

      {/* Main Header */}
      <div className="bs-log-header">
        <div className="bs-log-title-wrap">
          <div className="bs-log-title">
            <span style={{ fontSize: '18px' }}>🫁</span>
            <span>История и Стрики Дыхания (Breathing History)</span>
            <span className="bs-log-badge">{logs.length} практик</span>
          </div>
          <div className="bs-log-subtitle">
            Непрерывный учёт минут медитации, ритмических стриков и когерентности сердечного ритма
          </div>
        </div>

        <div className="bs-log-actions" style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setShowManualModal(true)}
            style={{
              background: 'rgba(92, 214, 232, 0.12)',
              borderColor: 'var(--cyan)',
              color: 'var(--cyan)',
              fontSize: '11px',
              fontWeight: 600,
              padding: '4px 10px'
            }}
            title="Добавить практику вручную"
          >
            <Plus size={12} style={{ marginRight: '4px' }} />
            Записать
          </button>

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              const el = document.getElementById('breathingQuantumBadgesComponent');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                el.style.boxShadow = '0 0 30px rgba(232, 180, 90, 0.6)';
                setTimeout(() => {
                  el.style.boxShadow = '0 8px 32px rgba(0,0,0,0.4)';
                }, 1500);
              } else {
                setShowMilestonesModal(true);
              }
            }}
            style={{
              background: 'rgba(232, 180, 90, 0.12)',
              borderColor: 'var(--gold)',
              color: 'var(--gold)',
              fontSize: '11px',
              fontWeight: 600,
              padding: '4px 10px'
            }}
            title="Квантовые бейджи и награды за стрики"
          >
            <Trophy size={12} style={{ marginRight: '4px' }} />
            Квантовые Бейджи
          </button>

          {logs.length > 0 && (
            <>
              <button
                type="button"
                className="btn btn-sm bs-export-btn"
                onClick={handleExportCsv}
                title="Экспортировать в CSV таблицу"
                style={{ fontSize: '11px', padding: '4px 8px' }}
              >
                <FileSpreadsheet size={12} style={{ marginRight: '4px' }} />
                CSV
              </button>
              <button
                type="button"
                className="btn btn-sm bs-export-btn"
                onClick={handleExportJson}
                title="Экспортировать историю в JSON"
                style={{ fontSize: '11px', padding: '4px 8px' }}
              >
                <Download size={12} style={{ marginRight: '4px' }} />
                JSON
              </button>
              <button
                type="button"
                className="btn btn-sm bs-clear-btn"
                onClick={handleClearLogs}
                title="Очистить историю"
                style={{ fontSize: '11px', padding: '4px 8px' }}
              >
                <Trash2 size={12} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* CORE KPI SUMMARY TILES: Minutes & Streaks */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px',
          marginBottom: '18px'
        }}
      >
        {/* 1. Streak Card */}
        <div
          style={{
            background: 'linear-gradient(145deg, rgba(232, 180, 90, 0.12), rgba(11, 22, 38, 0.8))',
            border: `1px solid ${currentStreak > 0 ? 'rgba(232, 180, 90, 0.45)' : 'rgba(255, 255, 255, 0.08)'}`,
            borderRadius: '12px',
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            boxShadow: currentStreak > 0 ? '0 0 20px rgba(232, 180, 90, 0.15)' : 'none'
          }}
        >
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              background: currentStreak > 0 ? 'rgba(232, 180, 90, 0.25)' : 'rgba(255, 255, 255, 0.05)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: currentStreak > 0 ? 'var(--gold)' : 'var(--mut)'
            }}
          >
            <Flame size={24} className={currentStreak > 0 ? 'animate-pulse' : ''} />
          </div>
          <div>
            <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--gold2)' }}>
              Текущий Стрик
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span style={{ fontSize: '22px', fontWeight: 800, color: '#fff', fontFamily: 'JetBrains Mono, monospace' }}>
                {currentStreak}
              </span>
              <span style={{ fontSize: '12px', color: 'var(--txt-dim)' }}>
                {currentStreak === 1 ? 'день' : currentStreak >= 2 && currentStreak <= 4 ? 'дня' : 'дней'}
              </span>
            </div>
            <div style={{ fontSize: '9.5px', color: 'var(--mut)', marginTop: '2px' }}>
              Рекорд: <strong style={{ color: 'var(--gold)' }}>{longestStreak} дн.</strong> · {practicedToday ? '✨ Сегодня выполнен' : '⏳ Ждет сегодня'}
            </div>
          </div>
        </div>

        {/* 2. Total Practiced Minutes */}
        <div
          style={{
            background: 'linear-gradient(145deg, rgba(92, 214, 232, 0.12), rgba(11, 22, 38, 0.8))',
            border: '1px solid rgba(92, 214, 232, 0.35)',
            borderRadius: '12px',
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              background: 'rgba(92, 214, 232, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--cyan)'
            }}
          >
            <Clock size={22} />
          </div>
          <div>
            <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--cyan)' }}>
              Всего Времени
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span style={{ fontSize: '22px', fontWeight: 800, color: '#fff', fontFamily: 'JetBrains Mono, monospace' }}>
                {stats.totalMinutes}
              </span>
              <span style={{ fontSize: '12px', color: 'var(--txt-dim)' }}>минут</span>
            </div>
            <div style={{ fontSize: '9.5px', color: 'var(--mut)', marginTop: '2px' }}>
              Сегодня: <strong style={{ color: 'var(--cyan)' }}>{stats.todayMinutes} мин</strong> · 7 дней: {stats.weekMinutes} мин
            </div>
          </div>
        </div>

        {/* 3. Daily Goal Progress */}
        <div
          style={{
            background: 'linear-gradient(145deg, rgba(70, 195, 157, 0.12), rgba(11, 22, 38, 0.8))',
            border: '1px solid rgba(70, 195, 157, 0.3)',
            borderRadius: '12px',
            padding: '12px 14px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#46c39d' }}>
              Цель на сегодня ({dailyGoalMinutes} мин)
            </div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: stats.goalPercent >= 100 ? '#46c39d' : 'var(--gold)' }}>
              {stats.goalPercent}%
            </div>
          </div>

          {/* Progress Bar */}
          <div style={{ width: '100%', height: '7px', background: 'rgba(255, 255, 255, 0.1)', borderRadius: '4px', overflow: 'hidden', margin: '8px 0 6px' }}>
            <div
              style={{
                width: `${stats.goalPercent}%`,
                height: '100%',
                background: stats.goalPercent >= 100 ? 'linear-gradient(90deg, #46c39d, #5cd6e8)' : 'linear-gradient(90deg, var(--gold), #e8b45a)',
                borderRadius: '4px',
                transition: 'width 0.4s ease-out'
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '9.5px', color: 'var(--mut)' }}>
            <span>{stats.todayMinutes} / {dailyGoalMinutes} мин</span>
            <div style={{ display: 'flex', gap: '4px' }}>
              {[5, 10, 15, 20].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => handleSetDailyGoal(g)}
                  style={{
                    padding: '1px 4px',
                    fontSize: '8.5px',
                    borderRadius: '4px',
                    border: `1px solid ${dailyGoalMinutes === g ? '#46c39d' : 'rgba(255, 255, 255, 0.15)'}`,
                    background: dailyGoalMinutes === g ? 'rgba(70, 195, 157, 0.2)' : 'transparent',
                    color: dailyGoalMinutes === g ? '#fff' : 'var(--mut)',
                    cursor: 'pointer'
                  }}
                >
                  {g}м
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Bio-Coherence & Heart Rate Stats */}
        <div
          style={{
            background: 'linear-gradient(145deg, rgba(180, 140, 232, 0.12), rgba(11, 22, 38, 0.8))',
            border: '1px solid rgba(180, 140, 232, 0.3)',
            borderRadius: '12px',
            padding: '12px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}
        >
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              background: 'rgba(180, 140, 232, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#b48ce8'
            }}
          >
            <Activity size={22} />
          </div>
          <div>
            <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#b48ce8' }}>
              Био-Когерентность
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
              <span style={{ fontSize: '22px', fontWeight: 800, color: '#fff', fontFamily: 'JetBrains Mono, monospace' }}>
                {stats.avgCoherence ? `${stats.avgCoherence}%` : '85%'}
              </span>
              <span style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>
                {stats.avgHeartRate ? `· ${stats.avgHeartRate} BPM` : '· Гармония'}
              </span>
            </div>
            <div style={{ fontSize: '9.5px', color: 'var(--mut)', marginTop: '2px' }}>
              Сессий: {stats.sessionsCount} · Циклов: {stats.cyclesCount}
            </div>
          </div>
        </div>
      </div>

      {/* 7-DAY STREAK ACTIVITY STRIP */}
      <div
        style={{
          background: 'rgba(11, 22, 38, 0.65)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '12px',
          padding: '10px 14px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={14} color="var(--gold)" />
          <span style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--txt)' }}>
            Активность за последние 7 дней:
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {weekStrip.map((day) => (
            <div
              key={day.dateKey}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 8px',
                borderRadius: '8px',
                background: day.isToday
                  ? 'rgba(232, 180, 90, 0.15)'
                  : day.hasPracticed
                  ? 'rgba(92, 214, 232, 0.1)'
                  : 'rgba(255, 255, 255, 0.02)',
                border: day.isToday
                  ? '1px solid var(--gold)'
                  : day.hasPracticed
                  ? '1px solid rgba(92, 214, 232, 0.3)'
                  : '1px solid rgba(255, 255, 255, 0.05)',
                minWidth: '40px'
              }}
              title={`${day.dateKey}: ${day.minutes} мин практики`}
            >
              <span style={{ fontSize: '9px', color: day.isToday ? 'var(--gold2)' : 'var(--txt-dim)', textTransform: 'uppercase' }}>
                {day.dayName}
              </span>
              <div
                style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: day.hasPracticed ? 'linear-gradient(135deg, var(--gold), #5cd6e8)' : 'rgba(255, 255, 255, 0.06)',
                  color: day.hasPracticed ? '#08101c' : 'var(--mut)',
                  fontSize: '9.5px',
                  fontWeight: 800
                }}
              >
                {day.hasPracticed ? '✓' : day.dayNum}
              </div>
              <span style={{ fontSize: '8.5px', color: day.hasPracticed ? 'var(--cyan)' : 'var(--mut)' }}>
                {day.minutes > 0 ? `${day.minutes}м` : '—'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 7-DAY RECHARTS VISUAL PROGRESSION CHART */}
      <Breathing7DayChart
        data={sevenDayChartData}
        dailyGoalMinutes={dailyGoalMinutes}
        onSetDailyGoal={handleSetDailyGoal}
      />

      {/* FILTER & SEARCH TOOLBAR */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '14px',
          paddingBottom: '10px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
        }}
      >
        {/* Type Filter Buttons */}
        <div className="bs-filter-tabs" style={{ margin: 0 }}>
          <button
            type="button"
            className={`bs-tab-btn ${filterType === 'all' ? 'active' : ''}`}
            onClick={() => setFilterType('all')}
          >
            Все ({logs.length})
          </button>
          <button
            type="button"
            className={`bs-tab-btn ${filterType === 'sessions' ? 'active' : ''}`}
            onClick={() => setFilterType('sessions')}
          >
            Сессии ({logs.filter((l) => l.type === 'session').length})
          </button>
          <button
            type="button"
            className={`bs-tab-btn ${filterType === 'cycles' ? 'active' : ''}`}
            onClick={() => setFilterType('cycles')}
          >
            Циклы ({logs.filter((l) => l.type === 'cycle').length})
          </button>
          <button
            type="button"
            className={`bs-tab-btn ${filterType === 'today' ? 'active' : ''}`}
            onClick={() => setFilterType('today')}
          >
            Сегодня ({logs.filter((l) => getDayKey(l.timestamp) === todayKey).length})
          </button>
        </div>

        {/* Preset selector dropdown if multiple presets exist */}
        {availablePresets.length > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>Паттерн:</span>
            <select
              value={selectedPresetFilter}
              onChange={(e) => setSelectedPresetFilter(e.target.value)}
              style={{
                background: 'rgba(11, 22, 38, 0.9)',
                border: '1px solid var(--line)',
                color: 'var(--txt)',
                fontSize: '11px',
                padding: '4px 8px',
                borderRadius: '8px'
              }}
            >
              <option value="all">Все режимы ({availablePresets.length})</option>
              {availablePresets.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* LOGS TIMELINE LIST */}
      <div className="bs-log-list" id="breathLogList">
        {filteredLogs.length === 0 ? (
          <div className="bs-empty-state">
            <div className="bs-empty-icon">🫁</div>
            <div className="bs-empty-title">
              {logs.length === 0 ? 'Журнал дыхательных практик пуст' : 'Нет записей по выбранному фильтру'}
            </div>
            <div className="bs-empty-desc">
              Запустите практику дыхания выше или добавьте сессию вручную — время в минутах, пульс и непрерывные стрики сохранятся в вашем квантовом профиле.
            </div>
            {logs.length === 0 && (
              <button
                type="button"
                className="btn btn-sm gold"
                onClick={() => setShowManualModal(true)}
                style={{ marginTop: '12px' }}
              >
                + Записать практику вручную
              </button>
            )}
          </div>
        ) : (
          filteredLogs.map((entry) => {
            const isSession = entry.type === 'session';
            const durationFormatted =
              entry.durationSeconds >= 60
                ? `${Math.floor(entry.durationSeconds / 60)} мин ${entry.durationSeconds % 60 ? `${entry.durationSeconds % 60}с` : ''}`
                : `${entry.durationSeconds}с`;

            return (
              <div key={entry.id} className={`bs-log-item ${isSession ? 'is-session' : 'is-cycle'}`}>
                <div className="bs-item-left">
                  <div className="bs-item-type-icon">{isSession ? '🧘' : '🔄'}</div>
                  <div className="bs-item-main-info">
                    <div className="bs-item-title-row">
                      <span className="bs-item-preset">{entry.presetName}</span>
                      <span className="bs-item-type-pill">{isSession ? 'Сессия' : `Цикл #${entry.cycleNumber || 1}`}</span>
                      {entry.bioAdapted && <span className="bs-item-bio-pill">⚡ Биоадаптация</span>}
                    </div>
                    <div className="bs-item-time-label">
                      <span className="bs-time-icon">🕒</span>
                      <span>{entry.displayTime}</span>
                      {entry.notes && (
                        <span style={{ color: 'var(--gold2)', marginLeft: '6px', fontStyle: 'italic' }}>
                          — «{entry.notes}»
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="bs-item-right">
                  <div className="bs-item-metric-pill duration-pill" title="Длительность практики">
                    <span className="pill-icon">⏱</span>
                    <span className="pill-val">{durationFormatted}</span>
                  </div>

                  <div
                    className={`bs-item-metric-pill hr-pill ${
                      entry.avgHeartRate > 0
                        ? entry.avgHeartRate > 80
                          ? 'hr-high'
                          : entry.avgHeartRate < 65
                          ? 'hr-low'
                          : 'hr-norm'
                        : 'hr-none'
                    }`}
                    title="Средний пульс за период"
                  >
                    <span className="pill-icon">🫀</span>
                    <span className="pill-val">{entry.avgHeartRate > 0 ? `${entry.avgHeartRate} BPM` : 'Без датчика'}</span>
                  </div>

                  {entry.coherenceScore !== undefined && (
                    <div className="bs-item-metric-pill coherence-pill" title="Индекс когерентности">
                      <span className="pill-icon">💫</span>
                      <span className="pill-val">{entry.coherenceScore}%</span>
                    </div>
                  )}

                  <button
                    type="button"
                    className="bs-item-delete-btn"
                    onClick={(e) => handleDeleteItem(entry.id, e)}
                    title="Удалить эту запись"
                    aria-label="Удалить запись"
                  >
                    ✕
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* MODAL: MANUAL PRACTICE ENTRY */}
      {showManualModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            background: 'rgba(4, 8, 19, 0.85)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
          onClick={() => setShowManualModal(false)}
        >
          <div
            style={{
              background: 'linear-gradient(145deg, rgba(16, 32, 54, 0.98), rgba(7, 15, 28, 0.98))',
              border: '1px solid rgba(232, 180, 90, 0.35)',
              borderRadius: '16px',
              maxWidth: '440px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '20px' }}>📝</span>
                <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--gold)' }}>Записать практику в историю</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowManualModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--mut)', fontSize: '18px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddManualLog} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '11px', color: 'var(--txt-dim)', display: 'block', marginBottom: '4px' }}>
                  Длительность практики (минут):
                </label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="number"
                    min="1"
                    max="180"
                    value={manualDurationMin}
                    onChange={(e) => setManualDurationMin(parseInt(e.target.value, 10) || 1)}
                    style={{
                      width: '80px',
                      padding: '8px 10px',
                      background: 'rgba(0, 0, 0, 0.4)',
                      border: '1px solid var(--line)',
                      color: '#fff',
                      borderRadius: '8px',
                      fontSize: '14px',
                      fontWeight: 700
                    }}
                    required
                  />
                  <div style={{ display: 'flex', gap: '4px' }}>
                    {[5, 10, 15, 20, 30].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setManualDurationMin(m)}
                        style={{
                          padding: '4px 8px',
                          fontSize: '10px',
                          borderRadius: '6px',
                          border: `1px solid ${manualDurationMin === m ? 'var(--cyan)' : 'rgba(255, 255, 255, 0.1)'}`,
                          background: manualDurationMin === m ? 'rgba(92, 214, 232, 0.2)' : 'transparent',
                          color: manualDurationMin === m ? '#fff' : 'var(--txt-dim)',
                          cursor: 'pointer'
                        }}
                      >
                        {m}м
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '11px', color: 'var(--txt-dim)', display: 'block', marginBottom: '4px' }}>
                  Тип дыхательного паттерна / пресет:
                </label>
                <select
                  value={manualPreset}
                  onChange={(e) => setManualPreset(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid var(--line)',
                    color: '#fff',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                >
                  <option value="4-7-8 Релаксация">4-7-8 Глубокая Релаксация (Нервная система)</option>
                  <option value="Бокс-Дыхание 4-4-4-4">Квадратное / Box Breathing (Фокус & Баланс)</option>
                  <option value="Когерентное 5.5s">Когерентность Сердца 5.5s (0.1 Гц Резонанс)</option>
                  <option value="Пранаяма Нади Шодхана">Пранаяма / Чередование ноздрей</option>
                  <option value="Огненное дыхание Капалабхати">Огненное дыхание Капалабхати (Энергия)</option>
                  <option value="Вим Хоф / Прана-Заряд">Вим Хоф Туммо / Гипервентиляция</option>
                  <option value="Свободная медитация дыхания">Свободная медитация дыхания</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '11px', color: 'var(--txt-dim)', display: 'block', marginBottom: '4px' }}>
                  Заметка или состояние (опционально):
                </label>
                <input
                  type="text"
                  placeholder="Напр., Утренняя настройка, ясность ума..."
                  value={manualNotes}
                  onChange={(e) => setManualNotes(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 10px',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid var(--line)',
                    color: '#fff',
                    borderRadius: '8px',
                    fontSize: '12px'
                  }}
                />
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setShowManualModal(false)}
                  style={{ flex: 1 }}
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="btn gold"
                  style={{ flex: 2, fontWeight: 700 }}
                >
                  ✓ Зафиксировать в историю
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: MILESTONES & STREAK REWARDS */}
      {showMilestonesModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            background: 'rgba(4, 8, 19, 0.85)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
          onClick={() => setShowMilestonesModal(false)}
        >
          <div
            style={{
              background: 'linear-gradient(145deg, rgba(16, 32, 54, 0.98), rgba(7, 15, 28, 0.98))',
              border: '1px solid rgba(232, 180, 90, 0.35)',
              borderRadius: '16px',
              maxWidth: '520px',
              width: '100%',
              padding: '24px',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.7)',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Trophy size={20} color="var(--gold)" />
                <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--gold)' }}>Достижения и Награды за Стрики</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMilestonesModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--mut)', fontSize: '18px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {milestones.map((m) => {
                const isClaimed = claimedMilestones.includes(m.id);
                return (
                  <div
                    key={m.id}
                    style={{
                      background: m.achieved ? 'rgba(232, 180, 90, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                      border: `1px solid ${m.achieved ? (isClaimed ? 'rgba(70, 195, 157, 0.4)' : 'var(--gold)') : 'rgba(255, 255, 255, 0.06)'}`,
                      borderRadius: '12px',
                      padding: '12px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '24px' }}>{m.icon}</span>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: m.achieved ? 'var(--gold)' : 'var(--txt-dim)' }}>
                          {m.title}
                        </div>
                        <div style={{ fontSize: '10.5px', color: 'var(--mut)' }}>
                          {m.description}
                        </div>
                        <div style={{ fontSize: '9.5px', color: '#5cd6e8', marginTop: '2px', fontWeight: 600 }}>
                          Награда: +{m.rewardQuanta} Quanta
                        </div>
                      </div>
                    </div>

                    <div>
                      {isClaimed ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10.5px', color: '#46c39d', fontWeight: 700 }}>
                          <CheckCircle2 size={13} /> Получено
                        </span>
                      ) : m.achieved ? (
                        <button
                          type="button"
                          className="btn btn-sm gold"
                          onClick={() => handleClaimMilestone(m)}
                          style={{ fontSize: '10.5px', padding: '4px 10px', fontWeight: 700 }}
                        >
                          Забрать
                        </button>
                      ) : (
                        <span style={{ fontSize: '10px', color: 'var(--mut)' }}>Не разблокировано</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
