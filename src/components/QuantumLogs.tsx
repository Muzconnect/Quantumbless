import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  Area,
  AreaChart
} from 'recharts';
import { engine } from '../quantumbless';

export interface AlignmentScoreLog {
  id: string;
  timestamp: number;
  date: string; // YYYY-MM-DD
  displayTime: string; // e.g. "29.08.2026 14:30"
  shortDate: string; // e.g. "23.08"
  score: number; // 0-100
  resonantHz: number; // 432-963
  tierName: string;
  tierCode: string;
  tierColor: string;
  completedPillarsCount: number;
  pillars: {
    gratitude: number; // 0-20
    affirmation: number; // 0-20
    breath: number; // 0-20
    intention: number; // 0-20
    deeds: number; // 0-20
  };
  notes?: string;
  source: 'auto' | 'manual' | 'session';
}

export interface ActivityLogItem {
  id: string;
  timestamp: number;
  date: string;
  displayTime: string;
  category: 'alignment' | 'breath' | 'gratitude' | 'affirmation' | 'intention' | 'deeds' | 'code' | 'state';
  categoryName: string;
  icon: string;
  title: string;
  description: string;
  score?: number;
  metricLabel?: string;
  badgeColor: string;
  metaDetails?: string;
}

const ALIGNMENT_STORAGE_KEY = 'qb_alignment_score_history';
const UNIFIED_ACTIVITY_KEY = 'qb_unified_activity_history';

interface ToastInfo {
  id: string;
  type: 'success' | 'info' | 'error';
  title: string;
  message: string;
  filename?: string;
  count?: number;
}

interface ParsedImportData {
  fileName: string;
  fileSize: number;
  totalParsed: number;
  logs: AlignmentScoreLog[];
  dateRange: { start: string; end: string };
  avgScore: number;
  warnings?: string[];
}

export const QuantumLogs: React.FC = () => {
  const [alignmentLogs, setAlignmentLogs] = useState<AlignmentScoreLog[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>([]);
  const [activeTab, setActiveTab] = useState<'alignment' | 'all_activity'>('alignment');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [timeframe, setTimeframe] = useState<'7d' | '14d' | '30d' | 'all'>('14d');
  const [chartViewMode, setChartViewMode] = useState<'score' | 'hz' | 'pillars'>('score');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'score_desc' | 'score_asc'>('newest');
  const [activeToast, setActiveToast] = useState<ToastInfo | null>(null);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [selectedLogDetail, setSelectedLogDetail] = useState<AlignmentScoreLog | null>(null);

  // CSV Import State
  const [isImportModalOpen, setIsImportModalOpen] = useState<boolean>(false);
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [isProcessingFile, setIsProcessingFile] = useState<boolean>(false);
  const [importPreview, setImportPreview] = useState<ParsedImportData | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to show rich notification toast
  const showToast = (title: string, message: string, type: 'success' | 'info' | 'error' = 'info', filename?: string, count?: number) => {
    const toastObj: ToastInfo = {
      id: `toast_${Date.now()}`,
      type,
      title,
      message,
      filename,
      count
    };
    setActiveToast(toastObj);
    setTimeout(() => {
      setActiveToast((curr) => (curr?.id === toastObj.id ? null : curr));
    }, 4500);
  };

  // Generate seed historical logs if storage is empty
  const generateInitialSeedData = useCallback((): AlignmentScoreLog[] => {
    const seeds: AlignmentScoreLog[] = [];
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    // Sample progression over past 10 days
    const mockDays = [
      { offset: 9, score: 35, hz: 528, tier: 'Tier II', tierName: 'Фазовая Синхронизация', color: '#b48ce8', p: { g: 10, a: 10, b: 0, i: 10, d: 5 } },
      { offset: 8, score: 45, hz: 580, tier: 'Tier II', tierName: 'Фазовая Синхронизация', color: '#b48ce8', p: { g: 15, a: 10, b: 0, i: 10, d: 10 } },
      { offset: 7, score: 60, hz: 639, tier: 'Tier III', tierName: 'Квантовый Резонанс', color: '#5cd6e8', p: { g: 20, a: 10, b: 10, i: 10, d: 10 } },
      { offset: 6, score: 55, hz: 610, tier: 'Tier II', tierName: 'Фазовая Синхронизация', color: '#b48ce8', p: { g: 10, a: 15, b: 10, i: 10, d: 10 } },
      { offset: 5, score: 70, hz: 710, tier: 'Tier III', tierName: 'Квантовый Резонанс', color: '#5cd6e8', p: { g: 20, a: 15, b: 15, i: 10, d: 10 } },
      { offset: 4, score: 80, hz: 852, tier: 'Tier IV', tierName: 'Высокая Когерентность', color: '#e8b45a', p: { g: 20, a: 20, b: 20, i: 10, d: 10 } },
      { offset: 3, score: 75, hz: 790, tier: 'Tier III', tierName: 'Квантовый Резонанс', color: '#5cd6e8', p: { g: 20, a: 15, b: 20, i: 10, d: 10 } },
      { offset: 2, score: 85, hz: 880, tier: 'Tier IV', tierName: 'Высокая Когерентность', color: '#e8b45a', p: { g: 20, a: 20, b: 20, i: 15, d: 10 } },
      { offset: 1, score: 90, hz: 910, tier: 'Tier IV', tierName: 'Высокая Когерентность', color: '#e8b45a', p: { g: 20, a: 20, b: 20, i: 15, d: 15 } },
      { offset: 0, score: 95, hz: 963, tier: 'Tier V', tierName: 'Абсолютная Суперпозиция', color: '#ffd700', p: { g: 20, a: 20, b: 20, i: 20, d: 15 } }
    ];

    mockDays.forEach((m, idx) => {
      const targetTime = new Date(now - m.offset * dayMs);
      const dayStr = targetTime.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const shortDate = targetTime.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
      const hours = String(9 + (idx % 12)).padStart(2, '0');
      const mins = String((idx * 17) % 60).padStart(2, '0');

      const completedCount = Object.values(m.p).filter((val) => val >= 18).length;

      seeds.push({
        id: `seed_qas_${targetTime.getTime()}_${idx}`,
        timestamp: targetTime.getTime(),
        date: dayStr,
        displayTime: `${dayStr} ${hours}:${mins}`,
        shortDate,
        score: m.score,
        resonantHz: m.hz,
        tierName: m.tierName,
        tierCode: m.tier,
        tierColor: m.color,
        completedPillarsCount: completedCount,
        pillars: {
          gratitude: m.p.g,
          affirmation: m.p.a,
          breath: m.p.b,
          intention: m.p.i,
          deeds: m.p.d
        },
        notes: `Сонастройка дня: ${m.tierName} (${m.hz} Гц)`,
        source: 'session'
      });
    });

    return seeds;
  }, []);

  // Load alignment logs and unified activity from storage
  const loadAllLogs = useCallback(() => {
    try {
      // 1. Load Alignment Score History
      let loadedAlignment: AlignmentScoreLog[] = [];
      const rawAlign = localStorage.getItem(ALIGNMENT_STORAGE_KEY);
      if (rawAlign) {
        const parsed = JSON.parse(rawAlign);
        if (Array.isArray(parsed) && parsed.length > 0) {
          loadedAlignment = parsed;
        }
      }

      if (loadedAlignment.length === 0) {
        const initialSeeds = generateInitialSeedData();
        localStorage.setItem(ALIGNMENT_STORAGE_KEY, JSON.stringify(initialSeeds));
        loadedAlignment = initialSeeds;
      }
      setAlignmentLogs(loadedAlignment);

      // 2. Aggregate Unified Activity Logs
      const activities: ActivityLogItem[] = [];

      // Add alignment logs as activities
      loadedAlignment.forEach((al) => {
        activities.push({
          id: `act_al_${al.id}`,
          timestamp: al.timestamp,
          date: al.date,
          displayTime: al.displayTime,
          category: 'alignment',
          categoryName: 'Индекс Сонастройки',
          icon: '⚡',
          title: `Срез QAS: ${al.score}% · ${al.tierName}`,
          description: `Резонансная частота ${al.resonantHz} Гц. Выполнено ${al.completedPillarsCount}/5 столпов.`,
          score: al.score,
          metricLabel: `${al.score}% (QAS)`,
          badgeColor: al.tierColor,
          metaDetails: `Благодарность: ${al.pillars.gratitude}/20 · Аффирмация: ${al.pillars.affirmation}/20 · Дыхание: ${al.pillars.breath}/20 · Мост: ${al.pillars.intention}/20 · Дела: ${al.pillars.deeds}/20`
        });
      });

      // Add Gratitude entries
      try {
        const rawGrat = localStorage.getItem('qb_quantum_gratitude_log');
        if (rawGrat) {
          const parsed = JSON.parse(rawGrat);
          if (Array.isArray(parsed)) {
            parsed.forEach((g: { id?: string; text?: string; date?: string; timestamp?: number; category?: string }) => {
              const ts = g.timestamp || (g.date ? new Date(g.date).getTime() : Date.now());
              const dStr = g.date || new Date(ts).toLocaleDateString('ru-RU');
              activities.push({
                id: `act_grat_${g.id || ts}`,
                timestamp: ts,
                date: dStr,
                displayTime: `${dStr}`,
                category: 'gratitude',
                categoryName: 'Благодарность & Синхронии',
                icon: '🌌',
                title: g.text ? (g.text.length > 50 ? `${g.text.slice(0, 50)}...` : g.text) : 'Запись в квантовом дневнике',
                description: `Категория: ${g.category || 'Синхронистичность'}. Закреплено в Хронике Поля.`,
                metricLabel: '+20 ◈',
                badgeColor: '#5cd6e8',
                metaDetails: g.text
              });
            });
          }
        }
      } catch (e) {
        console.warn('Failed to parse gratitude logs:', e);
      }

      // Add Breath session entries
      try {
        const rawBreath = localStorage.getItem('quantum_breath_session_logs');
        if (rawBreath) {
          const parsed = JSON.parse(rawBreath);
          if (Array.isArray(parsed)) {
            parsed.forEach((b: { id: string; timestamp: string; displayTime: string; presetName: string; durationSeconds: number; coherenceScore?: number; avgHeartRate?: number }) => {
              const ts = new Date(b.timestamp).getTime() || Date.now();
              activities.push({
                id: `act_br_${b.id}`,
                timestamp: ts,
                date: b.displayTime ? b.displayTime.split(' ')[0] : new Date(ts).toLocaleDateString('ru-RU'),
                displayTime: b.displayTime || new Date(ts).toLocaleString('ru-RU'),
                category: 'breath',
                categoryName: 'Когерентное Дыхание',
                icon: '🫁',
                title: `Сессия дыхания: ${b.presetName || 'Практика 4-7-8'}`,
                description: `Длительность: ${Math.round((b.durationSeconds || 180) / 60)} мин. Когерентность: ${b.coherenceScore || 92}%. ЧСС: ${b.avgHeartRate || 68} BPM.`,
                metricLabel: `${b.coherenceScore || 92}% когерентность`,
                badgeColor: '#46c39d',
                metaDetails: `Пресет: ${b.presetName}, Секунд: ${b.durationSeconds}`
              });
            });
          }
        }
      } catch (e) {
        console.warn('Failed to parse breath session logs:', e);
      }

      // Add Daily Intention & Bridge
      if (engine?.state?.dailyIntention?.text) {
        const dInt = engine.state.dailyIntention;
        activities.push({
          id: `act_int_today`,
          timestamp: Date.now() - 3600000,
          date: dInt.date || new Date().toLocaleDateString('ru-RU'),
          displayTime: `${dInt.date || new Date().toLocaleDateString('ru-RU')} (Сегодня)`,
          category: 'intention',
          categoryName: 'Квантовый Мост',
          icon: '🎯',
          title: `Намерение: ${dInt.text.length > 50 ? `${dInt.text.slice(0, 50)}...` : dInt.text}`,
          description: dInt.bridgeActivated ? 'Квантовый 60-сек мост активирован и закреплен.' : 'Намерение сформулировано.',
          metricLabel: dInt.bridgeActivated ? 'Мост 100%' : 'Намерение',
          badgeColor: '#e8b45a',
          metaDetails: dInt.text
        });
      }

      // Add Deeds
      if (engine?.state?.deedsCompleted && Array.isArray(engine.state.deedsCompleted)) {
        engine.state.deedsCompleted.forEach((deed: { id?: string; title?: string; date?: string; quanta?: number }, idx: number) => {
          activities.push({
            id: `act_deed_${deed.id || idx}`,
            timestamp: Date.now() - (idx + 1) * 7200000,
            date: deed.date || new Date().toLocaleDateString('ru-RU'),
            displayTime: deed.date || new Date().toLocaleDateString('ru-RU'),
            category: 'deeds',
            categoryName: 'Благое Деяние',
            icon: '💛',
            title: deed.title || 'Совершено благое действие в поле',
            description: `Энергетический вклад в ноосферу: +${deed.quanta || 10} ◈ квантов.`,
            metricLabel: `+${deed.quanta || 10} ◈`,
            badgeColor: '#b48ce8'
          });
        });
      }

      // Add Codes Generated
      if (engine?.state?.codes && Array.isArray(engine.state.codes)) {
        engine.state.codes.forEach((c: { code: string; title: string; hz: number; category: string }, idx: number) => {
          activities.push({
            id: `act_code_${idx}_${c.code}`,
            timestamp: Date.now() - (idx + 1) * 14400000,
            date: new Date().toLocaleDateString('ru-RU'),
            displayTime: new Date().toLocaleDateString('ru-RU'),
            category: 'code',
            categoryName: 'Квантовый Код',
            icon: '💎',
            title: `Код ${c.code}: ${c.title}`,
            description: `Гармоника: ${c.hz} Гц · Категория: ${c.category}`,
            metricLabel: `${c.hz} Гц`,
            badgeColor: '#a8ecf6'
          });
        });
      }

      setActivityLogs(activities);
    } catch (e) {
      console.error('Error loading quantum logs:', e);
    }
  }, [generateInitialSeedData]);

  // Initial load and listeners
  useEffect(() => {
    loadAllLogs();

    const handleUpdate = () => loadAllLogs();
    window.addEventListener('storage', handleUpdate);
    window.addEventListener('quantum:stateChanged', handleUpdate);
    window.addEventListener('quantum:breathLogAdded', handleUpdate);
    window.addEventListener('quantum:gratitudeAdded', handleUpdate);
    window.addEventListener('quantum:alignmentRecorded', handleUpdate);

    return () => {
      window.removeEventListener('storage', handleUpdate);
      window.removeEventListener('quantum:stateChanged', handleUpdate);
      window.removeEventListener('quantum:breathLogAdded', handleUpdate);
      window.removeEventListener('quantum:gratitudeAdded', handleUpdate);
      window.removeEventListener('quantum:alignmentRecorded', handleUpdate);
    };
  }, [loadAllLogs]);

  // Manual snapshot capture of current Quantum Alignment Score
  const handleRecordSnapshot = () => {
    setIsRecording(true);
    try {
      // Calculate current alignment directly
      let gratitudeScore = 0;
      try {
        const raw = localStorage.getItem('qb_quantum_gratitude_log');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            gratitudeScore = Math.min(20, parsed.length >= 2 ? 20 : parsed.length === 1 ? 10 : 0);
          }
        }
      } catch {
        gratitudeScore = 0;
      }

      let affirmationScore = 0;
      const today = new Date().toLocaleDateString('ru-RU');
      try {
        if (localStorage.getItem('qb_daily_affirmation_synced_date') === today || engine.state.dailyIntention?.bridgeActivated) {
          affirmationScore = 20;
        }
      } catch {
        affirmationScore = 0;
      }

      let breathScore = 0;
      try {
        const raw = localStorage.getItem('quantum_breath_session_logs');
        if (raw && JSON.parse(raw).length > 0) {
          breathScore = 20;
        }
      } catch {
        breathScore = 0;
      }

      const intentionScore = engine.state.dailyIntention?.bridgeActivated ? 20 : engine.state.dailyIntention?.text ? 10 : 0;
      const deedsScore = (engine.state.deedsCompleted?.length || 0) + (engine.state.asceticisms?.length || 0) >= 1 ? 20 : 0;

      const totalScore = Math.min(100, gratitudeScore + affirmationScore + breathScore + intentionScore + deedsScore);
      const resonantHz = Math.round(432 + (totalScore / 100) * 531);

      let tierName = 'Инициация Поля';
      let tierCode = 'Tier I';
      let tierColor = '#5c7ce8';

      if (totalScore >= 95) {
        tierName = 'Абсолютная Суперпозиция';
        tierCode = 'Tier V';
        tierColor = '#ffd700';
      } else if (totalScore >= 80) {
        tierName = 'Высокая Когерентность';
        tierCode = 'Tier IV';
        tierColor = '#e8b45a';
      } else if (totalScore >= 60) {
        tierName = 'Квантовый Резонанс';
        tierCode = 'Tier III';
        tierColor = '#5cd6e8';
      } else if (totalScore >= 35) {
        tierName = 'Фазовая Синхронизация';
        tierCode = 'Tier II';
        tierColor = '#b48ce8';
      }

      const now = new Date();
      const newLog: AlignmentScoreLog = {
        id: `qas_${Date.now()}`,
        timestamp: Date.now(),
        date: now.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' }),
        displayTime: now.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
        shortDate: now.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }),
        score: totalScore,
        resonantHz,
        tierName,
        tierCode,
        tierColor,
        completedPillarsCount: [gratitudeScore, affirmationScore, breathScore, intentionScore, deedsScore].filter((s) => s >= 18).length,
        pillars: {
          gratitude: gratitudeScore,
          affirmation: affirmationScore,
          breath: breathScore,
          intention: intentionScore,
          deeds: deedsScore
        },
        notes: `Срез зафиксирован оператором: ${tierName} (${resonantHz} Гц)`,
        source: 'manual'
      };

      const updated = [newLog, ...alignmentLogs];
      setAlignmentLogs(updated);
      localStorage.setItem(ALIGNMENT_STORAGE_KEY, JSON.stringify(updated));
      loadAllLogs();

      window.dispatchEvent(new CustomEvent('quantum:alignmentRecorded', { detail: newLog }));
      showToast('Срез QAS зафиксирован', `Текущий индекс: ${totalScore}% · Резонанс: ${resonantHz} Гц (${tierName})`, 'success');
    } catch (err) {
      console.error('Failed to record snapshot:', err);
      showToast('Ошибка фиксации', 'Не удалось зафиксировать моментальный срез', 'error');
    } finally {
      setIsRecording(false);
    }
  };

  // Delete an individual alignment log
  const handleDeleteLog = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const updated = alignmentLogs.filter((l) => l.id !== id);
      setAlignmentLogs(updated);
      localStorage.setItem(ALIGNMENT_STORAGE_KEY, JSON.stringify(updated));
      loadAllLogs();
      showToast('Запись удалена', 'Срез успешно удален из локальной истории', 'info');
    } catch (err) {
      console.error(err);
      showToast('Ошибка удаления', 'Не удалось удалить выбранную запись', 'error');
    }
  };

  // Clear all logs with confirm
  const handleClearHistory = () => {
    if (window.confirm('Очистить всю историю журнала Quantum Logs?')) {
      try {
        localStorage.removeItem(ALIGNMENT_STORAGE_KEY);
        setAlignmentLogs([]);
        loadAllLogs();
        showToast('Журнал очищен', 'Вся история срезов сонастройки успешно удалена', 'info');
      } catch (err) {
        console.error(err);
        showToast('Ошибка', 'Не удалось очистить историю', 'error');
      }
    }
  };

  // ----------------------------------------------------
  // CSV EXPORT ENGINE
  // ----------------------------------------------------
  const exportAlignmentScoresToCSV = () => {
    try {
      if (alignmentLogs.length === 0) {
        showToast('Экспорт невозможен', 'Журнал пуст, отсутствуют записи для выгрузки', 'info');
        return;
      }

      const headers = [
        'ID',
        'Дата',
        'Время и Дата',
        'Индекс Сонастройки (%)',
        'Резонансная Частота (Гц)',
        'Уровень (Tier)',
        'Код Уровня',
        'Выполнено Столпов (из 5)',
        'Благодарность (баллы/20)',
        'Аффирмация & Мост (баллы/20)',
        'Дыхание (баллы/20)',
        'Фокус-Мост (баллы/20)',
        'Деяния & Аскезы (баллы/20)',
        'Источник Записи',
        'Примечания'
      ];

      const csvRows = [headers.join(';')];

      // Sort chronologically for export
      const exportList = [...alignmentLogs].sort((a, b) => a.timestamp - b.timestamp);

      exportList.forEach((log) => {
        const row = [
          `"${log.id}"`,
          `"${log.date}"`,
          `"${log.displayTime}"`,
          log.score,
          log.resonantHz,
          `"${log.tierName}"`,
          `"${log.tierCode}"`,
          log.completedPillarsCount,
          log.pillars.gratitude,
          log.pillars.affirmation,
          log.pillars.breath,
          log.pillars.intention,
          log.pillars.deeds,
          `"${log.source}"`,
          `"${(log.notes || '').replace(/"/g, '""')}"`
        ];
        csvRows.push(row.join(';'));
      });

      // Prepend UTF-8 BOM so Excel correctly decodes Cyrillic
      const csvContent = '\uFEFF' + csvRows.join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);

      const todayStr = new Date().toISOString().slice(0, 10);
      const filename = `quantum_alignment_scores_${todayStr}.csv`;
      const downloadLink = document.createElement('a');
      downloadLink.setAttribute('href', url);
      downloadLink.setAttribute('download', filename);
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(url);

      showToast(
        'CSV Успешно Экспортирован!',
        `Выгружено ${exportList.length} срезов QAS с подробным расчетом 5 столпов.`,
        'success',
        filename,
        exportList.length
      );
    } catch (err) {
      console.error('Error exporting alignment CSV:', err);
      showToast('Ошибка экспорта', 'Не удалось сгенерировать CSV файл', 'error');
    }
  };

  const exportAllActivitiesToCSV = () => {
    try {
      if (activityLogs.length === 0) {
        showToast('Экспорт невозможен', 'Журнал активностей пуст', 'info');
        return;
      }

      const headers = [
        'ID',
        'Дата',
        'Время и Дата',
        'Категория',
        'Название Активности',
        'Метрика / Баллы',
        'Описание',
        'Дополнительные Детали'
      ];

      const csvRows = [headers.join(';')];
      const sorted = [...activityLogs].sort((a, b) => a.timestamp - b.timestamp);

      sorted.forEach((act) => {
        const row = [
          `"${act.id}"`,
          `"${act.date}"`,
          `"${act.displayTime}"`,
          `"${act.categoryName}"`,
          `"${act.title.replace(/"/g, '""')}"`,
          `"${(act.metricLabel || '').replace(/"/g, '""')}"`,
          `"${act.description.replace(/"/g, '""')}"`,
          `"${(act.metaDetails || '').replace(/"/g, '""')}"`
        ];
        csvRows.push(row.join(';'));
      });

      const csvContent = '\uFEFF' + csvRows.join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);

      const todayStr = new Date().toISOString().slice(0, 10);
      const filename = `quantum_all_activity_log_${todayStr}.csv`;
      const downloadLink = document.createElement('a');
      downloadLink.setAttribute('href', url);
      downloadLink.setAttribute('download', filename);
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
      URL.revokeObjectURL(url);

      showToast(
        'CSV Успешно Экспортирован!',
        `Выгружено ${sorted.length} записей активностей и практик оператора.`,
        'success',
        filename,
        sorted.length
      );
    } catch (err) {
      console.error('Error exporting activity CSV:', err);
      showToast('Ошибка экспорта', 'Не удалось сформировать CSV файл активностей', 'error');
    }
  };

  // ----------------------------------------------------
  // CSV IMPORT ENGINE & PARSER
  // ----------------------------------------------------

  // Helper to split a CSV line while properly handling double quotes
  const splitCSVLine = (line: string, delimiter: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++; // skip escaped quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === delimiter && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  };

  // Parse and validate imported CSV file
  const processCSVFile = async (file: File) => {
    setIsProcessingFile(true);
    setImportError(null);
    setImportPreview(null);

    try {
      if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv' && file.type !== 'text/plain') {
        throw new Error('Пожалуйста, выберите файл в формате CSV (.csv)');
      }

      if (file.size > 5 * 1024 * 1024) {
        throw new Error('Размер файла превышает допустимый лимит (5 МБ)');
      }

      const text = await file.text();
      // Remove UTF-8 BOM if present and normalize line breaks
      const cleanText = text.replace(/^\uFEFF/, '').trim();
      if (!cleanText) {
        throw new Error('Файл CSV пуст');
      }

      const lines = cleanText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        throw new Error('Файл не содержит строк данных (только заголовок или пуст)');
      }

      // Auto-detect delimiter (; or , or \t)
      const firstLine = lines[0];
      const semiCount = (firstLine.match(/;/g) || []).length;
      const commaCount = (firstLine.match(/,/g) || []).length;
      const tabCount = (firstLine.match(/\t/g) || []).length;
      let delimiter = ';';
      if (commaCount > semiCount && commaCount > tabCount) delimiter = ',';
      if (tabCount > semiCount && tabCount > commaCount) delimiter = '\t';

      const rawHeaders = splitCSVLine(firstLine, delimiter).map((h) =>
        h.replace(/^"|"$/g, '').trim().toLowerCase()
      );

      // Helper to find column index with multiple alias support
      const findHeaderIndex = (aliases: string[]): number => {
        return rawHeaders.findIndex((h) =>
          aliases.some((alias) => h === alias || h.includes(alias))
        );
      };

      const idIdx = findHeaderIndex(['id', 'ид', 'идентификатор']);
      const dateIdx = findHeaderIndex(['дата', 'date']);
      const timeIdx = findHeaderIndex(['время и дата', 'время', 'displaytime', 'datetime', 'time']);
      const scoreIdx = findHeaderIndex(['индекс сонастройки (%)', 'индекс сонастройки', 'согласованность', 'индекс', 'score', 'qas']);
      const hzIdx = findHeaderIndex(['резонансная частота (гц)', 'частота', 'гц', 'hz', 'resonant']);
      const tierNameIdx = findHeaderIndex(['уровень (tier)', 'уровень', 'tiername', 'тир', 'статус']);
      const tierCodeIdx = findHeaderIndex(['код уровня', 'tiercode', 'tier code', 'tier']);
      const gratitudeIdx = findHeaderIndex(['благодарность (баллы/20)', 'благодарность', 'gratitude']);
      const affirmationIdx = findHeaderIndex(['аффирмация & мост (баллы/20)', 'аффирмация', 'affirmation']);
      const breathIdx = findHeaderIndex(['дыхание (баллы/20)', 'дыхание', 'breath']);
      const intentionIdx = findHeaderIndex(['фокус-мост (баллы/20)', 'фокус', 'намерение', 'intention']);
      const deedsIdx = findHeaderIndex(['деяния & аскезы (баллы/20)', 'деяния', 'аскезы', 'deeds']);
      const sourceIdx = findHeaderIndex(['источник записи', 'источник', 'source']);
      const notesIdx = findHeaderIndex(['примечания', 'заметки', 'комментарий', 'notes']);

      const parsedLogs: AlignmentScoreLog[] = [];
      const warnings: string[] = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line) continue;
        const row = splitCSVLine(line, delimiter).map((col) => col.replace(/^"|"$/g, '').trim());

        // Extract or compute pillars
        const gratitude = gratitudeIdx >= 0 && row[gratitudeIdx] !== undefined ? Math.min(20, Math.max(0, parseInt(row[gratitudeIdx], 10) || 0)) : 10;
        const affirmation = affirmationIdx >= 0 && row[affirmationIdx] !== undefined ? Math.min(20, Math.max(0, parseInt(row[affirmationIdx], 10) || 0)) : 10;
        const breath = breathIdx >= 0 && row[breathIdx] !== undefined ? Math.min(20, Math.max(0, parseInt(row[breathIdx], 10) || 0)) : 10;
        const intention = intentionIdx >= 0 && row[intentionIdx] !== undefined ? Math.min(20, Math.max(0, parseInt(row[intentionIdx], 10) || 0)) : 10;
        const deeds = deedsIdx >= 0 && row[deedsIdx] !== undefined ? Math.min(20, Math.max(0, parseInt(row[deedsIdx], 10) || 0)) : 10;

        const sumPillars = gratitude + affirmation + breath + intention + deeds;

        // Score
        let score = sumPillars;
        if (scoreIdx >= 0 && row[scoreIdx] !== undefined && row[scoreIdx] !== '') {
          const parsedScore = parseInt(row[scoreIdx].replace('%', '').trim(), 10);
          if (!isNaN(parsedScore)) {
            score = Math.min(100, Math.max(0, parsedScore));
          }
        }

        // Resonant Hz
        let resonantHz = Math.round(432 + (score / 100) * 531);
        if (hzIdx >= 0 && row[hzIdx] !== undefined && row[hzIdx] !== '') {
          const parsedHz = parseInt(row[hzIdx].replace('Гц', '').replace('Hz', '').trim(), 10);
          if (!isNaN(parsedHz) && parsedHz >= 400 && parsedHz <= 1000) {
            resonantHz = parsedHz;
          }
        }

        // Tier Determination
        let tierName = score >= 95 ? 'Абсолютная Суперпозиция' : score >= 80 ? 'Высокая Когерентность' : score >= 60 ? 'Квантовый Резонанс' : score >= 35 ? 'Фазовая Синхронизация' : 'Инициация Поля';
        let tierCode = score >= 95 ? 'Tier V' : score >= 80 ? 'Tier IV' : score >= 60 ? 'Tier III' : score >= 35 ? 'Tier II' : 'Tier I';
        const tierColor = score >= 95 ? '#ffd700' : score >= 80 ? '#e8b45a' : score >= 60 ? '#5cd6e8' : score >= 35 ? '#b48ce8' : '#5c7ce8';

        if (tierNameIdx >= 0 && row[tierNameIdx]) {
          tierName = row[tierNameIdx];
        }
        if (tierCodeIdx >= 0 && row[tierCodeIdx]) {
          tierCode = row[tierCodeIdx];
        }

        // Date and Display Time
        let rawDate = dateIdx >= 0 && row[dateIdx] ? row[dateIdx] : '';
        let rawTime = timeIdx >= 0 && row[timeIdx] ? row[timeIdx] : '';

        let timestamp = Date.now() - (lines.length - i) * 3600 * 1000;
        let dateStr = new Date(timestamp).toISOString().slice(0, 10);
        let displayTime = rawTime || `${dateStr.split('-').reverse().join('.')} 12:00`;
        let shortDate = `${dateStr.slice(8, 10)}.${dateStr.slice(5, 7)}`;

        if (rawDate) {
          // If in DD.MM.YYYY format
          if (/^\d{2}\.\d{2}\.\d{4}/.test(rawDate)) {
            const parts = rawDate.split('.');
            dateStr = `${parts[2]}-${parts[1]}-${parts[0]}`;
            shortDate = `${parts[0]}.${parts[1]}`;
          } else if (/^\d{4}-\d{2}-\d{2}/.test(rawDate)) {
            dateStr = rawDate.slice(0, 10);
            shortDate = `${dateStr.slice(8, 10)}.${dateStr.slice(5, 7)}`;
          }
        }

        if (rawTime) {
          displayTime = rawTime;
          // Try parse date timestamp from display time like "29.08.2026 14:30"
          const match = rawTime.match(/(\d{2})\.(\d{2})\.(\d{4})\s+(\d{2}):(\d{2})/);
          if (match) {
            const parsedTs = new Date(`${match[3]}-${match[2]}-${match[1]}T${match[4]}:${match[5]}:00`).getTime();
            if (!isNaN(parsedTs)) {
              timestamp = parsedTs;
              dateStr = `${match[3]}-${match[2]}-${match[1]}`;
              shortDate = `${match[1]}.${match[2]}`;
            }
          }
        } else if (rawDate) {
          const parsedDateTs = new Date(dateStr).getTime();
          if (!isNaN(parsedDateTs)) {
            timestamp = parsedDateTs + 12 * 3600 * 1000;
          }
        }

        const id = idIdx >= 0 && row[idIdx] ? row[idIdx] : `qas_imp_${timestamp}_${i}`;
        const sourceVal = sourceIdx >= 0 && (row[sourceIdx] === 'auto' || row[sourceIdx] === 'manual' || row[sourceIdx] === 'session')
          ? (row[sourceIdx] as 'auto' | 'manual' | 'session')
          : 'manual';
        const notes = notesIdx >= 0 && row[notesIdx] ? row[notesIdx] : 'Импортировано из CSV';

        const completedPillarsCount = [gratitude, affirmation, breath, intention, deeds].filter((v) => v >= 18).length;

        parsedLogs.push({
          id,
          timestamp,
          date: dateStr,
          displayTime,
          shortDate,
          score,
          resonantHz,
          tierName,
          tierCode,
          tierColor,
          completedPillarsCount,
          pillars: {
            gratitude,
            affirmation,
            breath,
            intention,
            deeds
          },
          notes,
          source: sourceVal
        });
      }

      if (parsedLogs.length === 0) {
        throw new Error('Не удалось распознать ни одной валидной записи среза в файле.');
      }

      // Sort chronological
      parsedLogs.sort((a, b) => a.timestamp - b.timestamp);

      const avgScore = Math.round(parsedLogs.reduce((sum, l) => sum + l.score, 0) / parsedLogs.length);
      const dateRange = {
        start: parsedLogs[0].displayTime.split(' ')[0] || parsedLogs[0].date,
        end: parsedLogs[parsedLogs.length - 1].displayTime.split(' ')[0] || parsedLogs[parsedLogs.length - 1].date
      };

      setImportPreview({
        fileName: file.name,
        fileSize: file.size,
        totalParsed: parsedLogs.length,
        logs: parsedLogs,
        dateRange,
        avgScore,
        warnings: warnings.length > 0 ? warnings : undefined
      });
    } catch (err: any) {
      console.error('CSV import parsing error:', err);
      setImportError(err.message || 'Ошибка обработки CSV файла. Проверьте структуру и кодировку.');
    } finally {
      setIsProcessingFile(false);
    }
  };

  // Handle Drag and Drop events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      processCSVFile(file);
    }
  };

  // File Picker Trigger
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      processCSVFile(file);
    }
    // reset input value so re-uploading same file triggers change
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Finalize and save imported logs
  const applyImportedData = () => {
    if (!importPreview || importPreview.logs.length === 0) return;

    try {
      let finalLogs: AlignmentScoreLog[] = [];

      if (importMode === 'replace') {
        finalLogs = [...importPreview.logs].sort((a, b) => b.timestamp - a.timestamp);
      } else {
        // Merge mode: deduplicate by id or exact matching timestamp/displayTime
        const existingMap = new Map<string, AlignmentScoreLog>();
        alignmentLogs.forEach((l) => {
          existingMap.set(l.id, l);
          existingMap.set(`${l.date}_${l.displayTime}_${l.score}`, l);
        });

        // Add imported logs, overriding or appending
        importPreview.logs.forEach((importedLog) => {
          existingMap.set(importedLog.id, importedLog);
        });

        finalLogs = Array.from(existingMap.values());
        // Deduplicate unique by id
        const uniqueById = new Map<string, AlignmentScoreLog>();
        finalLogs.forEach((l) => uniqueById.set(l.id, l));
        finalLogs = Array.from(uniqueById.values()).sort((a, b) => b.timestamp - a.timestamp);
      }

      // Persist to localStorage
      localStorage.setItem(ALIGNMENT_STORAGE_KEY, JSON.stringify(finalLogs));
      setAlignmentLogs(finalLogs);
      loadAllLogs();

      // Dispatch alignment notification event to sync other widgets
      if (finalLogs.length > 0) {
        window.dispatchEvent(new CustomEvent('quantum:alignmentRecorded', { detail: finalLogs[0] }));
      }

      const importedCount = importPreview.logs.length;
      const finalCount = finalLogs.length;

      setIsImportModalOpen(false);
      setImportPreview(null);
      setImportError(null);

      showToast(
        'Данные CSV успешно импортированы!',
        `Восстановлено ${importedCount} записей. Всего в журнале: ${finalCount} срезов (${importMode === 'merge' ? 'Объединение' : 'Полная замена'}).`,
        'success',
        importPreview.fileName,
        importedCount
      );
    } catch (err: any) {
      console.error('Failed to commit imported data:', err);
      showToast('Ошибка сохранения', 'Не удалось сохранить импортированные данные в хранилище', 'error');
    }
  };

  const closeImportModal = () => {
    setIsImportModalOpen(false);
    setImportPreview(null);
    setImportError(null);
    setIsDragOver(false);
  };

  // ----------------------------------------------------
  // CHART DATA PREPARATION & TIME-FILTER
  // ----------------------------------------------------
  const chartData = useMemo(() => {
    const now = Date.now();
    let cutoff = 0;
    if (timeframe === '7d') cutoff = now - 7 * 24 * 3600 * 1000;
    if (timeframe === '14d') cutoff = now - 14 * 24 * 3600 * 1000;
    if (timeframe === '30d') cutoff = now - 30 * 24 * 3600 * 1000;

    const filtered = alignmentLogs.filter((l) => l.timestamp >= cutoff);
    // Sort chronologically for the X-axis timeline
    return [...filtered].sort((a, b) => a.timestamp - b.timestamp);
  }, [alignmentLogs, timeframe]);

  // Key summary metrics calculated over chart timeline
  const metrics = useMemo(() => {
    if (chartData.length === 0) {
      return { current: 0, avg: 0, peak: 0, totalEntries: 0, avgHz: 432 };
    }
    const current = chartData[chartData.length - 1]?.score || 0;
    const peak = Math.max(...chartData.map((d) => d.score));
    const avg = Math.round(chartData.reduce((sum, d) => sum + d.score, 0) / chartData.length);
    const avgHz = Math.round(chartData.reduce((sum, d) => sum + d.resonantHz, 0) / chartData.length);

    return {
      current,
      avg,
      peak,
      totalEntries: chartData.length,
      avgHz
    };
  }, [chartData]);

  // ----------------------------------------------------
  // FILTERED & SEARCHED LIST VIEW
  // ----------------------------------------------------
  const filteredAlignmentList = useMemo(() => {
    return alignmentLogs.filter((item) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.date.toLowerCase().includes(q) ||
        item.displayTime.toLowerCase().includes(q) ||
        item.tierName.toLowerCase().includes(q) ||
        item.tierCode.toLowerCase().includes(q) ||
        String(item.score).includes(q) ||
        String(item.resonantHz).includes(q) ||
        (item.notes && item.notes.toLowerCase().includes(q))
      );
    }).sort((a, b) => {
      if (sortBy === 'newest') return b.timestamp - a.timestamp;
      if (sortBy === 'oldest') return a.timestamp - b.timestamp;
      if (sortBy === 'score_desc') return b.score - a.score;
      if (sortBy === 'score_asc') return a.score - b.score;
      return b.timestamp - a.timestamp;
    });
  }, [alignmentLogs, searchQuery, sortBy]);

  const filteredActivityList = useMemo(() => {
    return activityLogs.filter((item) => {
      // Category filter
      if (categoryFilter !== 'all' && item.category !== categoryFilter) {
        return false;
      }
      // Search query
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q) ||
        item.date.toLowerCase().includes(q) ||
        (item.metricLabel && item.metricLabel.toLowerCase().includes(q))
      );
    }).sort((a, b) => {
      if (sortBy === 'newest') return b.timestamp - a.timestamp;
      if (sortBy === 'oldest') return a.timestamp - b.timestamp;
      return b.timestamp - a.timestamp;
    });
  }, [activityLogs, categoryFilter, searchQuery, sortBy]);

  // Custom Interactive Chart Tooltip Renderer
  const renderCustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data: any = payload[0].payload;
      const score = data.score !== undefined ? data.score : data.pillars ? Object.values(data.pillars).reduce((a: any, b: any) => a + b, 0) : 0;
      const resonantHz = data.resonantHz || Math.round(432 + (score / 100) * 531);
      const tierColor = data.tierColor || (score >= 95 ? '#ffd700' : score >= 80 ? '#e8b45a' : score >= 60 ? '#5cd6e8' : score >= 35 ? '#b48ce8' : '#5c7ce8');
      const tierName = data.tierName || (score >= 95 ? 'Абсолютная Суперпозиция' : score >= 80 ? 'Высокая Когерентность' : score >= 60 ? 'Квантовый Резонанс' : score >= 35 ? 'Фазовая Синхронизация' : 'Инициация Поля');
      const tierCode = data.tierCode || (score >= 95 ? 'Tier V' : score >= 80 ? 'Tier IV' : score >= 60 ? 'Tier III' : score >= 35 ? 'Tier II' : 'Tier I');

      return (
        <div
          style={{
            background: 'rgba(6, 14, 28, 0.96)',
            border: `1px solid ${tierColor}90`,
            borderRadius: '10px',
            padding: '14px 16px',
            boxShadow: `0 12px 32px rgba(0,0,0,0.85), 0 0 16px ${tierColor}30`,
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            minWidth: '240px',
            color: '#fff',
            backdropFilter: 'blur(10px)',
            pointerEvents: 'none',
            zIndex: 100
          }}
        >
          {/* Header with Date & Time and Tier Badge */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
              borderBottom: '1px solid rgba(255,255,255,0.12)',
              paddingBottom: '6px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '12px' }}>📅</span>
              <span style={{ color: '#fff', fontWeight: 600, fontSize: '11.5px' }}>
                {data.displayTime || data.date || label}
              </span>
            </div>
            <span
              style={{
                background: `${tierColor}20`,
                color: tierColor,
                border: `1px solid ${tierColor}60`,
                padding: '2px 7px',
                borderRadius: '4px',
                fontWeight: 700,
                fontSize: '10.5px'
              }}
            >
              {tierCode}
            </span>
          </div>

          {/* Primary Metric Display: Exact Score & Frequency */}
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              marginBottom: '6px',
              background: 'rgba(255,255,255,0.03)',
              padding: '6px 10px',
              borderRadius: '6px',
              border: '1px solid rgba(255,255,255,0.06)'
            }}
          >
            <div>
              <div style={{ fontSize: '10px', color: 'var(--txt-dim)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Индекс Сонастройки
              </div>
              <div style={{ fontSize: '22px', fontWeight: 800, color: '#fff', textShadow: `0 0 12px ${tierColor}` }}>
                {score}%
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '10px', color: 'var(--txt-dim)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Частота Резонанса
              </div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: tierColor }}>
                {resonantHz} <span style={{ fontSize: '11px' }}>Гц</span>
              </div>
            </div>
          </div>

          {/* Tier Label */}
          <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span>Статус поля:</span>
            <span style={{ color: tierColor, fontWeight: 600 }}>{tierName}</span>
          </div>

          {/* 5 Pillar Breakdown */}
          {data.pillars && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                fontSize: '11px',
                borderTop: '1px solid rgba(255,255,255,0.08)',
                paddingTop: '8px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#e0e7ff' }}>
                <span style={{ color: '#5cd6e8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>🌌</span> <span>Благодарность:</span>
                </span>
                <span style={{ fontWeight: 600 }}>{data.pillars.gratitude}/20</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#e0e7ff' }}>
                <span style={{ color: '#f2789f', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>🌸</span> <span>Аффирмация:</span>
                </span>
                <span style={{ fontWeight: 600 }}>{data.pillars.affirmation}/20</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#e0e7ff' }}>
                <span style={{ color: '#46c39d', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>🫁</span> <span>Дыхание:</span>
                </span>
                <span style={{ fontWeight: 600 }}>{data.pillars.breath}/20</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#e0e7ff' }}>
                <span style={{ color: '#e8b45a', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>🎯</span> <span>Фокус-Мост:</span>
                </span>
                <span style={{ fontWeight: 600 }}>{data.pillars.intention}/20</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#e0e7ff' }}>
                <span style={{ color: '#b48ce8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span>💛</span> <span>Деяния & Аскезы:</span>
                </span>
                <span style={{ fontWeight: 600 }}>{data.pillars.deeds}/20</span>
              </div>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <section id="quantumLogsSec" className="sec reveal in" aria-label="Журнал Квантовой Сонастройки и Активности">
      <div className="panel sigil-frame" style={{ position: 'relative', overflow: 'hidden' }}>
        
        {/* Sacred Frame Sigil Corners */}
        <div className="sigil-corners">
          <span className="sigil-corner-tl"></span>
          <span className="sigil-corner-tr"></span>
          <span className="sigil-corner-bl"></span>
          <span className="sigil-corner-br"></span>
        </div>

        {/* Section Header */}
        <div className="sec-head" style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '28px', filter: 'drop-shadow(0 0 10px rgba(92,214,232,0.6))' }}>📜</span>
              <div>
                <h2 style={{ margin: 0, fontSize: '20px', color: '#fff', fontFamily: 'var(--font-display)', letterSpacing: '0.02em' }}>
                  Квантовый Журнал & Хроника Активности (Quantum Logs)
                </h2>
                <div style={{ fontSize: '11.5px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>
                  ХРОНИКА СРЕЗОВ QAS · ТРЕНДЫ КОГЕРЕНТНОСТИ · ПОЛНЫЙ ЭКСПОРТ В CSV
                </div>
              </div>
            </div>

            {/* Header Action Buttons */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleRecordSnapshot}
                disabled={isRecording}
                className="btn btn-sm gold"
                style={{
                  fontSize: '11.5px',
                  padding: '6px 14px',
                  fontWeight: 700,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
                title="Зафиксировать текущий срез индекса сонастройки и сохранить в журнал"
              >
                <span>⚡</span>
                <span>{isRecording ? 'Фиксация...' : 'Зафиксировать срез'}</span>
              </button>

              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setIsImportModalOpen(true)}
                  className="btn btn-sm"
                  style={{
                    fontSize: '11px',
                    padding: '6px 12px',
                    borderColor: 'rgba(232, 180, 90, 0.5)',
                    color: 'var(--gold)',
                    background: 'rgba(232, 180, 90, 0.08)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                  title="Загрузить и импортировать ранее сохраненный CSV файл для восстановления истории срезов"
                >
                  <span>📤</span>
                  <span>Импорт CSV</span>
                </button>

                <button
                  type="button"
                  onClick={exportAlignmentScoresToCSV}
                  className="btn btn-sm"
                  style={{
                    fontSize: '11px',
                    padding: '6px 12px',
                    borderColor: 'rgba(92, 214, 232, 0.5)',
                    color: 'var(--cyan2)',
                    background: 'rgba(92, 214, 232, 0.08)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                  title="Экспортировать историю квантовой сонастройки с детальной раскладкой 5 столпов в формате CSV (Excel / Sheets)"
                >
                  <span>📥</span>
                  <span>Экспорт QAS (.CSV)</span>
                </button>

                <button
                  type="button"
                  onClick={exportAllActivitiesToCSV}
                  className="btn btn-sm"
                  style={{
                    fontSize: '11px',
                    padding: '6px 12px',
                    borderColor: 'rgba(180, 140, 232, 0.5)',
                    color: '#b48ce8',
                    background: 'rgba(180, 140, 232, 0.08)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                  title="Экспортировать полную хронику всех действий (дыхание, благодарности, коды) в CSV файл"
                >
                  <span>📁</span>
                  <span>Все логи (.CSV)</span>
                </button>
              </div>

              {/* Hidden Native File Input for CSV selection */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".csv,text/csv,text/plain"
                style={{ display: 'none' }}
              />
            </div>
          </div>
        </div>

        {/* Enhanced Toast Notification / Success Banner */}
        {activeToast && (
          <div
            style={{
              padding: '12px 18px',
              borderRadius: '8px',
              background:
                activeToast.type === 'success'
                  ? 'linear-gradient(90deg, rgba(70, 195, 157, 0.25) 0%, rgba(92, 214, 232, 0.15) 100%)'
                  : activeToast.type === 'error'
                  ? 'linear-gradient(90deg, rgba(242, 120, 159, 0.25) 0%, rgba(200, 50, 50, 0.15) 100%)'
                  : 'linear-gradient(90deg, rgba(92, 214, 232, 0.2) 0%, rgba(232, 180, 90, 0.15) 100%)',
              border: `1px solid ${
                activeToast.type === 'success' ? '#46c39d' : activeToast.type === 'error' ? '#f2789f' : 'var(--cyan)'
              }`,
              color: '#fff',
              fontSize: '12.5px',
              fontFamily: 'var(--font-mono)',
              marginBottom: '18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
              animation: 'fadeIn 0.3s ease',
              gap: '14px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
              <span style={{ fontSize: '20px' }}>
                {activeToast.type === 'success' ? '✅' : activeToast.type === 'error' ? '⚠️' : 'ℹ️'}
              </span>
              <div>
                <div style={{ fontWeight: 700, color: activeToast.type === 'success' ? '#46c39d' : '#fff', fontSize: '13px' }}>
                  {activeToast.title}
                </div>
                <div style={{ color: 'var(--txt-dim)', fontSize: '11.5px', marginTop: '2px' }}>
                  {activeToast.message}
                </div>
                {activeToast.filename && (
                  <div style={{ fontSize: '10.5px', color: '#5cd6e8', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span>📄 Файл:</span>
                    <code style={{ background: 'rgba(0,0,0,0.4)', padding: '1px 6px', borderRadius: '3px' }}>
                      {activeToast.filename}
                    </code>
                    {activeToast.count !== undefined && (
                      <span style={{ color: 'var(--txt-dim)' }}>({activeToast.count} строк)</span>
                    )}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveToast(null)}
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '4px',
                color: '#fff',
                cursor: 'pointer',
                fontSize: '13px',
                padding: '4px 8px'
              }}
              title="Закрыть уведомление"
            >
              ✕
            </button>
          </div>
        )}

        {/* Summary Metrics Bar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '10px',
            marginBottom: '20px'
          }}
        >
          <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(0,0,0,0.4)', border: '1px solid var(--line2)' }}>
            <div style={{ fontSize: '10px', color: 'var(--mut)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
              Текущий Индекс
            </div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: '#ffd700', fontFamily: 'var(--font-display)', marginTop: '2px' }}>
              {metrics.current}%
            </div>
            <div style={{ fontSize: '10px', color: 'var(--txt-dim)' }}>Последний срез</div>
          </div>

          <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(0,0,0,0.4)', border: '1px solid var(--line2)' }}>
            <div style={{ fontSize: '10px', color: 'var(--mut)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
              Средний Индекс
            </div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: '#5cd6e8', fontFamily: 'var(--font-display)', marginTop: '2px' }}>
              {metrics.avg}%
            </div>
            <div style={{ fontSize: '10px', color: 'var(--txt-dim)' }}>За выбранный период</div>
          </div>

          <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(0,0,0,0.4)', border: '1px solid var(--line2)' }}>
            <div style={{ fontSize: '10px', color: 'var(--mut)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
              Пиковый Резонанс
            </div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: '#46c39d', fontFamily: 'var(--font-display)', marginTop: '2px' }}>
              {metrics.peak}%
            </div>
            <div style={{ fontSize: '10px', color: 'var(--txt-dim)' }}>Максимум суперпозиции</div>
          </div>

          <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(0,0,0,0.4)', border: '1px solid var(--line2)' }}>
            <div style={{ fontSize: '10px', color: 'var(--mut)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
              Средняя Частота
            </div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: '#b48ce8', fontFamily: 'var(--font-display)', marginTop: '2px' }}>
              {metrics.avgHz} <span style={{ fontSize: '12px' }}>Гц</span>
            </div>
            <div style={{ fontSize: '10px', color: 'var(--txt-dim)' }}>Спектр Сольфеджио</div>
          </div>

          <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(0,0,0,0.4)', border: '1px solid var(--line2)' }}>
            <div style={{ fontSize: '10px', color: 'var(--mut)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
              Всего Записей
            </div>
            <div style={{ fontSize: '22px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-display)', marginTop: '2px' }}>
              {alignmentLogs.length}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--txt-dim)' }}>В Хронике QAS</div>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* RECHARTS VISUALIZATION CONTAINER */}
        {/* ---------------------------------------------------------------- */}
        <div
          style={{
            padding: '16px 18px',
            borderRadius: '10px',
            background: 'linear-gradient(180deg, rgba(10,20,38,0.9) 0%, rgba(6,12,24,0.95) 100%)',
            border: '1px solid var(--line2)',
            marginBottom: '22px'
          }}
        >
          {/* Chart Controls Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '10px',
              marginBottom: '16px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff', fontFamily: 'var(--font-display)' }}>
                📈 Динамика Квантовой Сонастройки во Времени
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {/* View Mode Mode Selector */}
              <div style={{ display: 'flex', background: 'rgba(0,0,0,0.4)', padding: '2px', borderRadius: '6px', border: '1px solid var(--line)' }}>
                <button
                  type="button"
                  onClick={() => setChartViewMode('score')}
                  style={{
                    padding: '4px 10px',
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono)',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    background: chartViewMode === 'score' ? 'rgba(92,214,232,0.25)' : 'transparent',
                    color: chartViewMode === 'score' ? '#5cd6e8' : 'var(--mut)',
                    fontWeight: chartViewMode === 'score' ? 700 : 400
                  }}
                >
                  Индекс (%)
                </button>
                <button
                  type="button"
                  onClick={() => setChartViewMode('hz')}
                  style={{
                    padding: '4px 10px',
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono)',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    background: chartViewMode === 'hz' ? 'rgba(180,140,232,0.25)' : 'transparent',
                    color: chartViewMode === 'hz' ? '#b48ce8' : 'var(--mut)',
                    fontWeight: chartViewMode === 'hz' ? 700 : 400
                  }}
                >
                  Частота (Гц)
                </button>
                <button
                  type="button"
                  onClick={() => setChartViewMode('pillars')}
                  style={{
                    padding: '4px 10px',
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono)',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    background: chartViewMode === 'pillars' ? 'rgba(232,180,90,0.25)' : 'transparent',
                    color: chartViewMode === 'pillars' ? '#e8b45a' : 'var(--mut)',
                    fontWeight: chartViewMode === 'pillars' ? 700 : 400
                  }}
                >
                  5 Столпов
                </button>
              </div>

              {/* Timeframe selector */}
              <div style={{ display: 'flex', background: 'rgba(0,0,0,0.4)', padding: '2px', borderRadius: '6px', border: '1px solid var(--line)' }}>
                {(['7d', '14d', '30d', 'all'] as const).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeframe(tf)}
                    style={{
                      padding: '4px 8px',
                      fontSize: '10.5px',
                      fontFamily: 'var(--font-mono)',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      background: timeframe === tf ? 'rgba(255,215,0,0.2)' : 'transparent',
                      color: timeframe === tf ? '#ffd700' : 'var(--mut)',
                      fontWeight: timeframe === tf ? 700 : 400
                    }}
                  >
                    {tf === '7d' ? '7 Дней' : tf === '14d' ? '14 Дней' : tf === '30d' ? '30 Дней' : 'Всё'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Recharts Render Canvas */}
          <div style={{ width: '100%', height: '280px', position: 'relative' }}>
            {chartData.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--mut)', fontSize: '13px' }}>
                Нет данных для отображения за выбранный период
              </div>
            ) : chartViewMode === 'score' ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 15, left: -15, bottom: 0 }}>
                  <defs>
                    <linearGradient id="qasAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5cd6e8" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#5cd6e8" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="shortDate"
                    stroke="var(--txt-dim)"
                    tick={{ fill: 'var(--mut)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    stroke="var(--txt-dim)"
                    tick={{ fill: 'var(--mut)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                    tickLine={false}
                    ticks={[0, 25, 50, 75, 100]}
                  />
                  <Tooltip
                    content={renderCustomTooltip}
                    cursor={{
                      stroke: '#5cd6e8',
                      strokeWidth: 1.5,
                      strokeDasharray: '4 4'
                    }}
                    isAnimationActive={true}
                  />
                  <ReferenceLine y={80} stroke="#ffd700" strokeDasharray="3 3" strokeOpacity={0.5} label={{ value: 'Tier IV (80%)', fill: '#ffd700', fontSize: 10, position: 'right' }} />
                  <Area
                    type="monotone"
                    dataKey="score"
                    name="QAS Индекс (%)"
                    stroke="#5cd6e8"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#qasAreaGrad)"
                    dot={{ r: 4, fill: '#5cd6e8', stroke: '#07101e', strokeWidth: 2 }}
                    activeDot={{ r: 7, fill: '#ffd700', stroke: '#fff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : chartViewMode === 'hz' ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 15, left: 5, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="shortDate"
                    stroke="var(--txt-dim)"
                    tick={{ fill: 'var(--mut)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[400, 1000]}
                    stroke="var(--txt-dim)"
                    tick={{ fill: 'var(--mut)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                    tickLine={false}
                    ticks={[432, 528, 639, 741, 852, 963]}
                  />
                  <Tooltip
                    content={renderCustomTooltip}
                    cursor={{
                      stroke: '#b48ce8',
                      strokeWidth: 1.5,
                      strokeDasharray: '4 4'
                    }}
                    isAnimationActive={true}
                  />
                  <Line
                    type="monotone"
                    dataKey="resonantHz"
                    name="Частота (Гц)"
                    stroke="#b48ce8"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: '#b48ce8', stroke: '#07101e', strokeWidth: 2 }}
                    activeDot={{ r: 7, fill: '#ffd700', stroke: '#fff', strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData.map((d) => ({
                    shortDate: d.shortDate,
                    displayTime: d.displayTime,
                    score: d.score,
                    tierCode: d.tierCode,
                    tierName: d.tierName,
                    tierColor: d.tierColor,
                    resonantHz: d.resonantHz,
                    gratitude: d.pillars.gratitude,
                    affirmation: d.pillars.affirmation,
                    breath: d.pillars.breath,
                    intention: d.pillars.intention,
                    deeds: d.pillars.deeds,
                    pillars: d.pillars
                  }))}
                  margin={{ top: 10, right: 15, left: -15, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="shortDate"
                    stroke="var(--txt-dim)"
                    tick={{ fill: 'var(--mut)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 20]}
                    stroke="var(--txt-dim)"
                    tick={{ fill: 'var(--mut)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                    tickLine={false}
                    ticks={[0, 5, 10, 15, 20]}
                  />
                  <Tooltip
                    content={renderCustomTooltip}
                    cursor={{
                      stroke: 'rgba(255, 255, 255, 0.3)',
                      strokeWidth: 1.5,
                      strokeDasharray: '4 4'
                    }}
                    isAnimationActive={true}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                  <Line type="monotone" dataKey="gratitude" name="Благодарность" stroke="#5cd6e8" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="affirmation" name="Аффирмация" stroke="#f2789f" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="breath" name="Дыхание" stroke="#46c39d" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="intention" name="Фокус-Мост" stroke="#e8b45a" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="deeds" name="Деяния" stroke="#b48ce8" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '11px', color: 'var(--mut)', flexWrap: 'wrap', gap: '8px' }}>
            <span>💡 График автоматически обновляется при каждой практике и сохранении среза сонастройки.</span>
            <span>Шкала Сольфеджио: 432–963 Гц</span>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* LOGS LIST VIEW CONTROLS & SEARCH BAR */}
        {/* ---------------------------------------------------------------- */}
        <div style={{ marginBottom: '16px' }}>
          
          {/* Main Tabs (Alignment vs All Activity) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              borderBottom: '1px solid var(--line2)',
              paddingBottom: '12px',
              marginBottom: '14px'
            }}
          >
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => setActiveTab('alignment')}
                className={`btn btn-sm ${activeTab === 'alignment' ? 'gold' : ''}`}
                style={{
                  fontSize: '12px',
                  fontWeight: activeTab === 'alignment' ? 700 : 500,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>⚡ Срезы Индекса QAS ({alignmentLogs.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('all_activity')}
                className={`btn btn-sm ${activeTab === 'all_activity' ? 'gold' : ''}`}
                style={{
                  fontSize: '12px',
                  fontWeight: activeTab === 'all_activity' ? 700 : 500,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>🌐 Все Активности Поля ({activityLogs.length})</span>
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                type="button"
                onClick={handleClearHistory}
                className="btn btn-sm"
                style={{
                  fontSize: '11px',
                  padding: '4px 10px',
                  borderColor: 'rgba(255,80,80,0.3)',
                  color: 'rgba(255,120,120,0.8)'
                }}
                title="Очистить историю записей"
              >
                Очистить историю
              </button>
            </div>
          </div>

          {/* Search Input and Filters */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto auto',
              gap: '10px',
              alignItems: 'center'
            }}
          >
            {/* Search Box */}
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="🔍 Поиск по дате, баллам, частоте, категории или тексту..."
                style={{
                  width: '100%',
                  padding: '8px 12px 8px 32px',
                  borderRadius: '6px',
                  background: 'rgba(0,0,0,0.4)',
                  border: '1px solid var(--line2)',
                  color: '#fff',
                  fontSize: '12.5px',
                  fontFamily: 'var(--font-mono)'
                }}
              />
              <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--mut)', fontSize: '13px' }}>
                ⚡
              </span>
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'var(--mut)',
                    cursor: 'pointer',
                    fontSize: '12px'
                  }}
                >
                  ✕
                </button>
              )}
            </div>

            {/* Category Filter for Unified Activity */}
            {activeTab === 'all_activity' && (
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '6px',
                  background: 'rgba(10,20,35,0.9)',
                  border: '1px solid var(--line2)',
                  color: '#fff',
                  fontSize: '12px',
                  fontFamily: 'var(--font-mono)'
                }}
              >
                <option value="all">Все категории</option>
                <option value="alignment">⚡ Срезы QAS</option>
                <option value="breath">🫁 Дыхание</option>
                <option value="gratitude">🌌 Благодарности</option>
                <option value="intention">🎯 Намерения</option>
                <option value="deeds">💛 Добрые Дела</option>
                <option value="code">💎 Коды</option>
              </select>
            )}

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              style={{
                padding: '8px 12px',
                borderRadius: '6px',
                background: 'rgba(10,20,35,0.9)',
                border: '1px solid var(--line2)',
                color: '#fff',
                fontSize: '12px',
                fontFamily: 'var(--font-mono)'
              }}
            >
              <option value="newest">Сначала новые</option>
              <option value="oldest">Сначала старые</option>
              {activeTab === 'alignment' && (
                <>
                  <option value="score_desc">По убыванию QAS</option>
                  <option value="score_asc">По возрастанию QAS</option>
                </>
              )}
            </select>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* LIST VIEW ITEMS */}
        {/* ---------------------------------------------------------------- */}
        <div style={{ maxHeight: '420px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', paddingRight: '4px' }}>
          
          {/* TAB 1: ALIGNMENT SCORES LIST */}
          {activeTab === 'alignment' && (
            <>
              {filteredAlignmentList.length === 0 ? (
                <div style={{ padding: '30px', textAlign: 'center', color: 'var(--mut)', fontSize: '13px' }}>
                  Ни одной записи среза QAS не найдено по текущим фильтрам.
                </div>
              ) : (
                filteredAlignmentList.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => setSelectedLogDetail(item)}
                    style={{
                      padding: '12px 16px',
                      borderRadius: '8px',
                      background: 'linear-gradient(90deg, rgba(12,22,40,0.85), rgba(7,14,26,0.95))',
                      border: `1px solid ${item.tierColor}35`,
                      borderLeft: `4px solid ${item.tierColor}`,
                      display: 'grid',
                      gridTemplateColumns: 'auto 1fr auto',
                      gap: '14px',
                      alignItems: 'center',
                      cursor: 'pointer',
                      transition: 'transform 0.15s ease, border-color 0.15s ease'
                    }}
                    className="hover-card"
                  >
                    {/* Left Score Badge */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: '60px',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        background: 'rgba(0,0,0,0.5)',
                        border: `1px solid ${item.tierColor}40`
                      }}
                    >
                      <span
                        style={{
                          fontSize: '18px',
                          fontWeight: 800,
                          color: '#fff',
                          fontFamily: 'var(--font-display)',
                          lineHeight: 1.1,
                          textShadow: `0 0 10px ${item.tierColor}`
                        }}
                      >
                        {item.score}%
                      </span>
                      <span style={{ fontSize: '9.5px', color: item.tierColor, fontFamily: 'var(--font-mono)' }}>
                        {item.resonantHz} Гц
                      </span>
                    </div>

                    {/* Middle Info */}
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '3px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>
                          {item.tierName}
                        </span>
                        <span
                          className="badge"
                          style={{
                            borderColor: `${item.tierColor}60`,
                            color: item.tierColor,
                            background: `${item.tierColor}15`,
                            fontSize: '9.5px',
                            fontFamily: 'var(--font-mono)',
                            padding: '1px 5px'
                          }}
                        >
                          {item.tierCode}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>
                          {item.displayTime}
                        </span>
                      </div>

                      {/* 5 Pillars Quick Badges */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', fontSize: '11px', color: 'var(--mut)', marginTop: '4px' }}>
                        <span>🌌 {item.pillars.gratitude}</span>
                        <span>·</span>
                        <span>🌸 {item.pillars.affirmation}</span>
                        <span>·</span>
                        <span>🫁 {item.pillars.breath}</span>
                        <span>·</span>
                        <span>🎯 {item.pillars.intention}</span>
                        <span>·</span>
                        <span>💛 {item.pillars.deeds}</span>
                        <span style={{ color: 'var(--txt-dim)', marginLeft: '6px' }}>
                          (Выполнено: {item.completedPillarsCount}/5)
                        </span>
                      </div>
                    </div>

                    {/* Right Delete Button */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteLog(item.id, e)}
                        className="iconbtn"
                        style={{ fontSize: '13px', color: 'var(--mut)', padding: '4px 8px' }}
                        title="Удалить запись"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))
              )}
            </>
          )}

          {/* TAB 2: UNIFIED ACTIVITY FEED */}
          {activeTab === 'all_activity' && (
            <>
              {filteredActivityList.length === 0 ? (
                <div style={{ padding: '30px', textAlign: 'center', color: 'var(--mut)', fontSize: '13px' }}>
                  Ни одной записи активности не найдено по выбранным параметрам.
                </div>
              ) : (
                filteredActivityList.map((act) => (
                  <div
                    key={act.id}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '8px',
                      background: 'rgba(10,18,32,0.7)',
                      border: '1px solid var(--line2)',
                      borderLeft: `3px solid ${act.badgeColor}`,
                      display: 'grid',
                      gridTemplateColumns: 'auto 1fr auto',
                      gap: '12px',
                      alignItems: 'center'
                    }}
                  >
                    <span style={{ fontSize: '22px' }}>{act.icon}</span>

                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: '#fff' }}>
                          {act.title}
                        </span>
                        <span
                          style={{
                            fontSize: '9.5px',
                            color: act.badgeColor,
                            background: `${act.badgeColor}15`,
                            padding: '1px 6px',
                            borderRadius: '3px',
                            fontFamily: 'var(--font-mono)'
                          }}
                        >
                          {act.categoryName}
                        </span>
                        <span style={{ fontSize: '10.5px', color: 'var(--mut)', fontFamily: 'var(--font-mono)' }}>
                          {act.displayTime}
                        </span>
                      </div>
                      <div style={{ fontSize: '11.5px', color: 'var(--txt-dim)' }}>
                        {act.description}
                      </div>
                    </div>

                    {act.metricLabel && (
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          color: act.badgeColor,
                          fontFamily: 'var(--font-mono)',
                          whiteSpace: 'nowrap',
                          background: 'rgba(0,0,0,0.3)',
                          padding: '3px 8px',
                          borderRadius: '4px',
                          border: `1px solid ${act.badgeColor}30`
                        }}
                      >
                        {act.metricLabel}
                      </span>
                    )}
                  </div>
                ))
              )}
            </>
          )}

        </div>

        {/* Footer Note and Quick Export Link */}
        <div
          style={{
            marginTop: '16px',
            paddingTop: '12px',
            borderTop: '1px solid var(--line2)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
            fontSize: '11px',
            color: 'var(--mut)'
          }}
        >
          <div>
            📁 Экспорт формирует полноценный CSV с поддержкой UTF-8 BOM для Microsoft Excel, Apple Numbers и Google Таблиц.
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              style={{ background: 'none', border: 'none', color: 'var(--gold)', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
            >
              Импортировать из CSV (.csv)
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={exportAlignmentScoresToCSV}
              style={{ background: 'none', border: 'none', color: 'var(--cyan)', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
            >
              Скачать срез QAS (.csv)
            </button>
            <span>·</span>
            <button
              type="button"
              onClick={exportAllActivitiesToCSV}
              style={{ background: 'none', border: 'none', color: '#b48ce8', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
            >
              Скачать все логи (.csv)
            </button>
          </div>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* CSV IMPORT & RESTORE MODAL VIEW */}
        {/* ---------------------------------------------------------------- */}
        {isImportModalOpen && (
          <div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            style={{ display: 'flex', zIndex: 1200 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeImportModal();
            }}
          >
            <div
              className="modal-panel sigil-frame"
              style={{
                maxWidth: '620px',
                width: '94%',
                border: '1px solid rgba(232, 180, 90, 0.6)',
                boxShadow: '0 24px 60px rgba(0,0,0,0.9), 0 0 30px rgba(232, 180, 90, 0.25)',
                maxHeight: '90vh',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
              }}
            >
              {/* Modal Header */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '16px',
                  borderBottom: '1px solid var(--line2)',
                  paddingBottom: '12px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '24px', filter: 'drop-shadow(0 0 8px rgba(232,180,90,0.7))' }}>📤</span>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '17px', color: '#fff', fontFamily: 'var(--font-display)' }}>
                      Импорт и восстановление данных из CSV
                    </h3>
                    <div style={{ fontSize: '11px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>
                      ВОССТАНОВЛЕНИЕ ХРОНИКИ СРЕЗОВ СОНАСТРОЙКИ QAS
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="iconbtn"
                  onClick={closeImportModal}
                  style={{ fontSize: '16px' }}
                  title="Закрыть окно импорта"
                >
                  ✕
                </button>
              </div>

              <div style={{ overflowY: 'auto', paddingRight: '4px', flex: 1 }}>
                {/* Error Banner */}
                {importError && (
                  <div
                    style={{
                      padding: '10px 14px',
                      borderRadius: '6px',
                      background: 'rgba(242, 120, 159, 0.15)',
                      border: '1px solid #f2789f',
                      color: '#fff',
                      fontSize: '12px',
                      marginBottom: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    <span>⚠️</span>
                    <span style={{ flex: 1 }}>{importError}</span>
                    <button
                      type="button"
                      onClick={() => setImportError(null)}
                      style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '12px' }}
                    >
                      ✕
                    </button>
                  </div>
                )}

                {/* Dropzone or Loader */}
                {isProcessingFile ? (
                  <div
                    style={{
                      padding: '40px 20px',
                      textAlign: 'center',
                      background: 'rgba(0,0,0,0.3)',
                      borderRadius: '8px',
                      border: '1px dashed var(--gold)'
                    }}
                  >
                    <div style={{ fontSize: '32px', marginBottom: '12px', animation: 'spin 2s infinite linear' }}>
                      ⏳
                    </div>
                    <div style={{ color: '#fff', fontSize: '13px', fontWeight: 600 }}>
                      Чтение и верификация структуры CSV файла...
                    </div>
                    <div style={{ color: 'var(--txt-dim)', fontSize: '11px', marginTop: '4px' }}>
                      Распознавание кодировки UTF-8 и расчет 5 столпов
                    </div>
                  </div>
                ) : !importPreview ? (
                  /* Drop Target */
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      padding: '36px 20px',
                      textAlign: 'center',
                      borderRadius: '10px',
                      border: isDragOver ? '2px dashed var(--gold)' : '2px dashed rgba(255, 255, 255, 0.2)',
                      background: isDragOver
                        ? 'rgba(232, 180, 90, 0.15)'
                        : 'linear-gradient(180deg, rgba(255,255,255,0.02) 0%, rgba(0,0,0,0.3) 100%)',
                      boxShadow: isDragOver ? '0 0 25px rgba(232, 180, 90, 0.3)' : 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      marginBottom: '16px'
                    }}
                  >
                    <div style={{ fontSize: '40px', marginBottom: '10px', filter: 'drop-shadow(0 0 10px rgba(92,214,232,0.4))' }}>
                      {isDragOver ? '📥' : '📂'}
                    </div>
                    <div style={{ fontSize: '14px', fontWeight: 700, color: '#fff', marginBottom: '4px' }}>
                      {isDragOver ? 'Отпустите CSV файл для загрузки' : 'Перетащите сюда CSV файл или нажмите для выбора'}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--txt-dim)', marginBottom: '16px' }}>
                      Поддерживаются файлы, экспортированные из Quantum Logs (.csv с разделителями «;» или «,»)
                    </div>
                    <button
                      type="button"
                      className="btn gold btn-sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      style={{ fontSize: '12px', padding: '6px 16px' }}
                    >
                      <span>📁 Выбрать файл на устройстве</span>
                    </button>
                  </div>
                ) : (
                  /* Parsed Data Preview & Mode Options */
                  <div>
                    {/* Summary Metadata Card */}
                    <div
                      style={{
                        padding: '14px 16px',
                        borderRadius: '8px',
                        background: 'rgba(232, 180, 90, 0.08)',
                        border: '1px solid rgba(232, 180, 90, 0.3)',
                        marginBottom: '16px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '18px' }}>📄</span>
                          <span style={{ color: '#fff', fontWeight: 700, fontSize: '13px' }}>
                            {importPreview.fileName}
                          </span>
                          <span style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>
                            ({(importPreview.fileSize / 1024).toFixed(1)} КБ)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setImportPreview(null);
                            setImportError(null);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--cyan)',
                            cursor: 'pointer',
                            fontSize: '11.5px',
                            textDecoration: 'underline'
                          }}
                        >
                          Выбрать другой файл
                        </button>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', fontSize: '11.5px', fontFamily: 'var(--font-mono)' }}>
                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '8px', borderRadius: '5px', textAlign: 'center' }}>
                          <div style={{ color: 'var(--txt-dim)', fontSize: '10px' }}>НАЙДЕНО ЗАПИСЕЙ</div>
                          <div style={{ fontSize: '16px', fontWeight: 800, color: '#46c39d', marginTop: '2px' }}>
                            {importPreview.totalParsed}
                          </div>
                        </div>
                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '8px', borderRadius: '5px', textAlign: 'center' }}>
                          <div style={{ color: 'var(--txt-dim)', fontSize: '10px' }}>ПЕРИОД СРЕЗОВ</div>
                          <div style={{ fontSize: '12px', fontWeight: 700, color: '#5cd6e8', marginTop: '4px' }}>
                            {importPreview.dateRange.start} — {importPreview.dateRange.end}
                          </div>
                        </div>
                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '8px', borderRadius: '5px', textAlign: 'center' }}>
                          <div style={{ color: 'var(--txt-dim)', fontSize: '10px' }}>СРЕДНИЙ ИНДЕКС QAS</div>
                          <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--gold)', marginTop: '2px' }}>
                            {importPreview.avgScore}%
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Import Strategy Mode Switcher */}
                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#fff', marginBottom: '8px', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
                        ⚙️ Режим импорта данных:
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <label
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '10px',
                            padding: '10px 12px',
                            borderRadius: '6px',
                            background: importMode === 'merge' ? 'rgba(92, 214, 232, 0.12)' : 'rgba(255,255,255,0.02)',
                            border: `1px solid ${importMode === 'merge' ? 'var(--cyan)' : 'var(--line2)'}`,
                            cursor: 'pointer'
                          }}
                        >
                          <input
                            type="radio"
                            name="importMode"
                            checked={importMode === 'merge'}
                            onChange={() => setImportMode('merge')}
                            style={{ marginTop: '2px' }}
                          />
                          <div>
                            <div style={{ color: '#fff', fontSize: '12px', fontWeight: 700 }}>
                              🔄 Объединить с текущими данными (Рекомендуется)
                            </div>
                            <div style={{ color: 'var(--txt-dim)', fontSize: '11px', marginTop: '2px' }}>
                              Добавит новые срезы в журнал, сохраняя существующие записи без дублирования.
                            </div>
                          </div>
                        </label>

                        <label
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '10px',
                            padding: '10px 12px',
                            borderRadius: '6px',
                            background: importMode === 'replace' ? 'rgba(242, 120, 159, 0.12)' : 'rgba(255,255,255,0.02)',
                            border: `1px solid ${importMode === 'replace' ? '#f2789f' : 'var(--line2)'}`,
                            cursor: 'pointer'
                          }}
                        >
                          <input
                            type="radio"
                            name="importMode"
                            checked={importMode === 'replace'}
                            onChange={() => setImportMode('replace')}
                            style={{ marginTop: '2px' }}
                          />
                          <div>
                            <div style={{ color: '#fff', fontSize: '12px', fontWeight: 700 }}>
                              ⚠️ Полная замена (Восстановление из резервной копии)
                            </div>
                            <div style={{ color: 'var(--txt-dim)', fontSize: '11px', marginTop: '2px' }}>
                              Очистит текущие срезы и перезапишет историю точно по импортируемому файлу.
                            </div>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* Data Preview Table (First 5 records) */}
                    <div style={{ marginBottom: '16px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--txt-dim)', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
                          Предпросмотр первых записей:
                        </span>
                        <span style={{ fontSize: '10.5px', color: 'var(--mut)' }}>
                          Показано {Math.min(5, importPreview.logs.length)} из {importPreview.totalParsed}
                        </span>
                      </div>
                      <div
                        style={{
                          overflowX: 'auto',
                          borderRadius: '6px',
                          border: '1px solid var(--line2)',
                          background: 'rgba(0,0,0,0.3)'
                        }}
                      >
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', textAlign: 'left' }}>
                          <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--txt-dim)', borderBottom: '1px solid var(--line2)' }}>
                              <th style={{ padding: '6px 10px' }}>Дата / Время</th>
                              <th style={{ padding: '6px 10px' }}>QAS (%)</th>
                              <th style={{ padding: '6px 10px' }}>Частота</th>
                              <th style={{ padding: '6px 10px' }}>Уровень</th>
                              <th style={{ padding: '6px 10px' }}>Столпы (Г/А/Д/М/Д)</th>
                            </tr>
                          </thead>
                          <tbody>
                            {importPreview.logs.slice(0, 5).map((log, idx) => (
                              <tr key={log.id || idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                <td style={{ padding: '6px 10px', color: '#fff' }}>{log.displayTime}</td>
                                <td style={{ padding: '6px 10px', fontWeight: 700, color: log.tierColor }}>{log.score}%</td>
                                <td style={{ padding: '6px 10px', color: 'var(--txt-dim)' }}>{log.resonantHz} Гц</td>
                                <td style={{ padding: '6px 10px' }}>
                                  <span style={{ color: log.tierColor, fontSize: '10px', fontWeight: 600 }}>{log.tierCode}</span>
                                </td>
                                <td style={{ padding: '6px 10px', color: 'var(--mut)', fontFamily: 'var(--font-mono)', fontSize: '10px' }}>
                                  {log.pillars.gratitude}/{log.pillars.affirmation}/{log.pillars.breath}/{log.pillars.intention}/{log.pillars.deeds}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer Controls */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: '16px',
                  borderTop: '1px solid var(--line2)',
                  paddingTop: '12px'
                }}
              >
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={closeImportModal}
                  style={{ fontSize: '12px' }}
                >
                  Отмена
                </button>

                {importPreview && (
                  <button
                    type="button"
                    className="btn gold btn-sm"
                    onClick={applyImportedData}
                    style={{
                      fontSize: '12px',
                      padding: '6px 18px',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <span>✅</span>
                    <span>Восстановить {importPreview.totalParsed} записей</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* LOG DETAIL MODAL VIEW */}
        {/* ---------------------------------------------------------------- */}
        {selectedLogDetail && (
          <div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            style={{ display: 'flex', zIndex: 1100 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedLogDetail(null);
            }}
          >
            <div
              className="modal-panel sigil-frame"
              style={{
                maxWidth: '520px',
                width: '90%',
                border: `1px solid ${selectedLogDetail.tierColor}60`,
                boxShadow: `0 20px 50px rgba(0,0,0,0.8), 0 0 25px ${selectedLogDetail.tierColor}30`
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid var(--line2)', paddingBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '20px' }}>⚡</span>
                  <h3 style={{ margin: 0, fontSize: '16px', color: '#fff' }}>
                    Срез Сонастройки: {selectedLogDetail.displayTime}
                  </h3>
                </div>
                <button
                  type="button"
                  className="iconbtn"
                  onClick={() => setSelectedLogDetail(null)}
                  style={{ fontSize: '15px' }}
                >
                  ✕
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', padding: '12px 14px', borderRadius: '8px', background: 'rgba(0,0,0,0.4)', border: `1px solid ${selectedLogDetail.tierColor}40` }}>
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>Индекс Когерентности:</div>
                  <div style={{ fontSize: '28px', fontWeight: 800, color: '#fff', textShadow: `0 0 12px ${selectedLogDetail.tierColor}` }}>
                    {selectedLogDetail.score}%
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: selectedLogDetail.tierColor }}>
                    {selectedLogDetail.tierName}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--mut)', fontFamily: 'var(--font-mono)' }}>
                    Частота: {selectedLogDetail.resonantHz} Гц ({selectedLogDetail.tierCode})
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gold)', marginBottom: '8px', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
                  Вклад 5 Столпов в этот Срез:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', borderRadius: '4px', background: 'rgba(255,255,255,0.03)' }}>
                    <span>🌌 Квантовая Благодарность</span>
                    <span style={{ color: '#5cd6e8', fontWeight: 700 }}>{selectedLogDetail.pillars.gratitude} / 20 баллов</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', borderRadius: '4px', background: 'rgba(255,255,255,0.03)' }}>
                    <span>🌸 Аффирмация & Вопрошание</span>
                    <span style={{ color: '#f2789f', fontWeight: 700 }}>{selectedLogDetail.pillars.affirmation} / 20 баллов</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', borderRadius: '4px', background: 'rgba(255,255,255,0.03)' }}>
                    <span>🫁 Когерентное Дыхание</span>
                    <span style={{ color: '#46c39d', fontWeight: 700 }}>{selectedLogDetail.pillars.breath} / 20 баллов</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', borderRadius: '4px', background: 'rgba(255,255,255,0.03)' }}>
                    <span>🎯 Квантовый Фокус-Мост</span>
                    <span style={{ color: '#e8b45a', fontWeight: 700 }}>{selectedLogDetail.pillars.intention} / 20 баллов</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 10px', borderRadius: '4px', background: 'rgba(255,255,255,0.03)' }}>
                    <span>💛 Деяния & Аскезы</span>
                    <span style={{ color: '#b48ce8', fontWeight: 700 }}>{selectedLogDetail.pillars.deeds} / 20 баллов</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button
                  type="button"
                  className="btn gold btn-sm"
                  onClick={() => setSelectedLogDetail(null)}
                >
                  Закрыть
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
