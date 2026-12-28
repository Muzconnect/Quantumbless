import React, { useState, useEffect, useId, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, Play, Pause, RotateCcw, Volume2, VolumeX, CheckCircle2, 
  Calendar, Zap, Brain, Sparkles, ChevronRight, Download, Share2, 
  ArrowUpRight, ArrowDownRight, Compass, Shield, Clock, Award, Sliders,
  HelpCircle, Eye, RefreshCw, FileSpreadsheet, FileText, X, Check, Loader2
} from 'lucide-react';
import { engine } from '../quantumbless';
import { QuantumCyclicHeatmap, HeatmapSessionCell, STORAGE_HEATMAP_SESSIONS, generateWeeklyHeatmapData } from './QuantumCyclicHeatmap';
import { QuantumNeuroForecastCard } from './QuantumNeuroForecastCard';
import { exportHeatmapToCsv, exportHeatmapToPdf } from '../utils/heatmapExporter';

export type NeuroGoal = 'deep_sleep' | 'anti_stress' | 'deep_intuition' | 'laser_focus' | 'gamma_samadhi';

export interface DayProtocol {
  dayIndex: number; // 0 = Mon, 6 = Sun
  dayName: string; // "Понедельник", etc.
  shortDay: string; // "Пн", etc.
  title: string;
  theme: string;
  targetBand: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';
  targetHz: number;
  carrierHz: number;
  durationMin: number;
  monroeFocus: string;
  neuroChemistry: string;
  spiritualMeaning: string;
  morningRoutine: string;
  middayRoutine: string;
  eveningRoutine: string;
  isCompleted: boolean;
}

export interface NeuroDiagnostic {
  alignmentScore: number;
  estimatedBaselineHz: number;
  baselineBand: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';
  stressLevel: 'low' | 'moderate' | 'high' | 'overload';
  dominantStateTitle: string;
  diagnosticNotes: string;
  targetShiftHz: number;
  suggestedCarrierHz: number;
  targetBand: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';
  coherenceExpectation: number; // %
}

const STORAGE_KEY_WEEKLY_PLAN = 'qb_weekly_frequency_plan';
const STORAGE_KEY_COMPLETED_DAYS = 'qb_completed_neuro_days';
const STORAGE_KEY_NEURO_GOAL = 'qb_selected_neuro_goal';

export const GOAL_CONFIGS: Record<NeuroGoal, {
  name: string;
  subtitle: string;
  iconSymbol: string;
  primaryBand: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';
  defaultShiftHz: number;
  defaultCarrierHz: number;
  color: string;
  description: string;
}> = {
  anti_stress: {
    name: 'Антистресс & Состояние Потока',
    subtitle: 'Альфа 7.83 Гц (Резонанс Шумана)',
    iconSymbol: 'α',
    primaryBand: 'alpha',
    defaultShiftHz: 7.83,
    defaultCarrierHz: 432,
    color: '#34d399',
    description: 'Снятие симпатического гипертонуса, активация блуждающего нерва, интеграция обоих полушарий.'
  },
  deep_sleep: {
    name: 'Клеточная Регенерация & Дельта-Сон',
    subtitle: 'Дельта 2.0 Гц (Focus 10)',
    iconSymbol: 'Δ',
    primaryBand: 'delta',
    defaultShiftHz: 2.0,
    defaultCarrierHz: 174,
    color: '#38bdf8',
    description: 'Глубокая фаза медленноволнового сна, выработка соматотропина, растворение соматических блоков.'
  },
  deep_intuition: {
    name: 'Шаманский Транс & Интуиция',
    subtitle: 'Тета 5.5 Гц (Focus 12)',
    iconSymbol: 'Θ',
    primaryBand: 'theta',
    defaultShiftHz: 5.5,
    defaultCarrierHz: 216,
    color: '#818cf8',
    description: 'Доступ к подсознанию и Хроникам Акаши, яркие гипнагогические образы, трансформация убеждений.'
  },
  laser_focus: {
    name: 'Лазерная Концентрация & SMR',
    subtitle: 'Бета 14.5–18.0 Гц (Focus 1)',
    iconSymbol: 'β',
    primaryBand: 'beta',
    defaultShiftHz: 16.0,
    defaultCarrierHz: 528,
    color: '#fbbf24',
    description: 'Обострённый сенсорно-моторный ритм, высокая скорость когнитивного синтеза без тревожности.'
  },
  gamma_samadhi: {
    name: 'Квантовое Единство & 40 Гц Самадхи',
    subtitle: 'Гамма 40.0 Гц (Focus 15/21)',
    iconSymbol: 'γ',
    primaryBand: 'gamma',
    defaultShiftHz: 40.0,
    defaultCarrierHz: 963,
    color: '#c084fc',
    description: 'Синхронная 40 Гц вспышка коры, трансцендентное слияние с квантовым полем, пиковые озарения.'
  }
};

export const QuantumFrequencyMapping: React.FC = () => {
  const headingId = useId();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Selected Goal & State
  const [selectedGoal, setSelectedGoal] = useState<NeuroGoal>(() => {
    try {
      return (localStorage.getItem(STORAGE_KEY_NEURO_GOAL) as NeuroGoal) || 'anti_stress';
    } catch {
      return 'anti_stress';
    }
  });

  const [activeDayIndex, setActiveDayIndex] = useState<number>(() => {
    const day = new Date().getDay(); // 0 is Sun, 1 is Mon
    return day === 0 ? 6 : day - 1; // Map to 0 (Mon) - 6 (Sun)
  });

  const [diagnostic, setDiagnostic] = useState<NeuroDiagnostic>({
    alignmentScore: 78,
    estimatedBaselineHz: 19.5,
    baselineBand: 'beta',
    stressLevel: 'moderate',
    dominantStateTitle: 'Фоновое когнитивное напряжение',
    diagnosticNotes: 'ЦНС находится в режиме активной обработки задач с легким дефицитом альфа-стабилизации.',
    targetShiftHz: 7.83,
    suggestedCarrierHz: 432,
    targetBand: 'alpha',
    coherenceExpectation: 94
  });

  const [completedDays, setCompletedDays] = useState<Record<number, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_COMPLETED_DAYS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  // Audio preview state
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [pinkNoiseActive, setPinkNoiseActive] = useState(true);
  const [carrierFrequency, setCarrierFrequency] = useState<number>(432);
  const [activeShiftHz, setActiveShiftHz] = useState<number>(7.83);

  // Audio Context references
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscLeftRef = useRef<OscillatorNode | null>(null);
  const oscRightRef = useRef<OscillatorNode | null>(null);
  const pinkGainRef = useRef<GainNode | null>(null);

  // Heatmap Export modal and states
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingCsv, setIsExportingCsv] = useState(false);

  const getHeatmapSessions = (): HeatmapSessionCell[] => {
    try {
      const raw = localStorage.getItem(STORAGE_HEATMAP_SESSIONS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length === 168) {
          return parsed;
        }
      }
    } catch {}
    return generateWeeklyHeatmapData(selectedGoal);
  };

  const handleExportCsv = () => {
    setIsExportingCsv(true);
    try {
      const sessions = getHeatmapSessions();
      exportHeatmapToCsv(sessions, {
        goalKey: selectedGoal,
        goalName: GOAL_CONFIGS[selectedGoal].name,
        alignmentScore: diagnostic.alignmentScore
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
      const sessions = getHeatmapSessions();
      await exportHeatmapToPdf(sessions, {
        goalKey: selectedGoal,
        goalName: GOAL_CONFIGS[selectedGoal].name,
        alignmentScore: diagnostic.alignmentScore
      });
    } catch (err) {
      console.error('Failed to export PDF:', err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  // -------------------------------------------------------------
  // 1. REFRESH DIAGNOSTIC FROM QUANTUM LOGS & BIOFEEDBACK
  // -------------------------------------------------------------
  const calculateDiagnostic = (): NeuroDiagnostic => {
    let score = 75;
    try {
      const rawScore = localStorage.getItem('qb_alignment_score_history');
      if (rawScore) {
        const parsed = JSON.parse(rawScore);
        if (Array.isArray(parsed) && parsed.length > 0) {
          score = parsed[0].score || score;
        }
      }
    } catch {}

    // Check last HRV session if present
    let hrvStress: number | null = null;
    try {
      const rawHrv = localStorage.getItem('qb_last_hrv_session');
      if (rawHrv) {
        const hrvData = JSON.parse(rawHrv);
        if (typeof hrvData.stress === 'number') {
          hrvStress = hrvData.stress;
        }
      }
    } catch {}

    // Compute baseline frequency
    let baselineHz = 18.5;
    let stress: 'low' | 'moderate' | 'high' | 'overload' = 'moderate';
    let title = 'Умеренная бета-активность';
    let notes = 'Баланс бодрствования стабилен, но присутствуют микро-всплески десинхронизации полушарий.';

    if (score < 45 || (hrvStress !== null && hrvStress > 65)) {
      baselineHz = 24.5;
      stress = 'overload';
      title = 'Высокочастотный бета-перегруз (Стресс)';
      notes = 'ЦНС находится в режиме истощающей симпатической мобилизации. Требуется мягкое смещение в диапазон Дельта-Тета.';
    } else if (score < 65) {
      baselineHz = 20.0;
      stress = 'high';
      title = 'Фоновое когнитивное напряжение';
      notes = 'Высокая плотность мыслей и задач рассеивает когерентность. Рекомендован Шумановский Альфа-сдвиг.';
    } else if (score < 85) {
      baselineHz = 14.5;
      stress = 'moderate';
      title = 'Сенсорно-моторное равновесие';
      notes = 'Оптимальная продуктивность. Поле готово к расширению через Тета-интуицию или 40 Гц Гамма-озарения.';
    } else {
      baselineHz = 9.8;
      stress = 'low';
      title = 'Кристальная Альфа-Когерентность';
      notes = 'Высокая внутренняя гармония. Идеальная стартовая позиция для трансцендентных состояний Самадхи.';
    }

    const goalCfg = GOAL_CONFIGS[selectedGoal];

    return {
      alignmentScore: score,
      estimatedBaselineHz: baselineHz,
      baselineBand: baselineHz > 30 ? 'gamma' : baselineHz > 13 ? 'beta' : baselineHz > 7 ? 'alpha' : baselineHz > 3.8 ? 'theta' : 'delta',
      stressLevel: stress,
      dominantStateTitle: title,
      diagnosticNotes: notes,
      targetShiftHz: goalCfg.defaultShiftHz,
      suggestedCarrierHz: goalCfg.defaultCarrierHz,
      targetBand: goalCfg.primaryBand,
      coherenceExpectation: Math.min(99, Math.round(score * 0.4 + 60))
    };
  };

  useEffect(() => {
    const diag = calculateDiagnostic();
    setDiagnostic(diag);
    setActiveShiftHz(diag.targetShiftHz);
    setCarrierFrequency(diag.suggestedCarrierHz);
  }, [selectedGoal]);

  // Listen to external changes (biofeedback completion, etc.)
  useEffect(() => {
    const handleSync = () => {
      const diag = calculateDiagnostic();
      setDiagnostic(diag);
    };

    window.addEventListener('storage', handleSync);
    window.addEventListener('quantum:biofeedbackSessionCompleted', handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('quantum:biofeedbackSessionCompleted', handleSync);
    };
  }, [selectedGoal]);

  // -------------------------------------------------------------
  // 2. GENERATE PERSONALIZED 7-DAY WEEKLY PLAN
  // -------------------------------------------------------------
  const weeklyPlan: DayProtocol[] = useMemo(() => {
    const daysConfig = [
      {
        dayIndex: 0,
        dayName: 'Понедельник',
        shortDay: 'Пн',
        title: 'Квантовое Обнуление & Детокс Коры',
        theme: 'Сброс ментального шума выходных дней и заземление',
        targetBand: 'alpha' as const,
        targetHz: 7.83,
        carrierHz: 432,
        durationMin: 15,
        monroeFocus: 'Focus 10 (Mind Awake / Body Asleep)',
        neuroChemistry: 'Снижение кортизола, повышение эндорфинов и серотонина',
        spiritualMeaning: 'Частота Резонанса Шумана 7.83 Гц связывает ритмы мозга с магнитным полем Земли.',
        morningRoutine: '10 мин: 7.83 Гц с дыханием 4-7-8 на восходе',
        middayRoutine: '5 мин: микро-пауза в наушниках для сброса бета-ритма',
        eveningRoutine: '15 мин: погружение в 432 Гц перед закатом'
      },
      {
        dayIndex: 1,
        dayName: 'Вторник',
        shortDay: 'Вт',
        title: 'Нейропластичность & Лазерный Синтез',
        theme: 'Активация ясного фокуса, ассоциативного мышления и усвоения знаний',
        targetBand: 'beta' as const,
        targetHz: 14.5,
        carrierHz: 528,
        durationMin: 20,
        monroeFocus: 'Focus 1 (Active High-Definition Perception)',
        neuroChemistry: 'Выброс ацетилхолина и норадреналина без тревоги',
        spiritualMeaning: 'Частота 528 Гц трансформирует информационные искажения в структуру гармонии.',
        morningRoutine: '15 мин: SMR 14.5 Гц для настройки аналитической ясности',
        middayRoutine: '10 мин: аудио-стимуляция перед сложными переговорами',
        eveningRoutine: '10 мин: мягкий спуск в альфа-покой'
      },
      {
        dayIndex: 2,
        dayName: 'Среда',
        shortDay: 'Ср',
        title: 'Сердечно-Мозговая Когерентность',
        theme: 'Синхронизация R-R интервалов сердца с ритмами лобных долей',
        targetBand: 'alpha' as const,
        targetHz: 10.0,
        carrierHz: 432,
        durationMin: 20,
        monroeFocus: 'Focus 10 / Gateway Resonance',
        neuroChemistry: 'Активация окситоцина и гармонизация вагусного тонуса',
        spiritualMeaning: '10 Гц — Золотое сечение мозговой активности, открытие канала анахаты.',
        morningRoutine: '12 мин: когерентное дыхание под 10 Гц бинауральный пульс',
        middayRoutine: '5 мин: практика Квантовой Благодарности в аудио-поле',
        eveningRoutine: '15 мин: соматическое расслабление шейно-грудного панциря'
      },
      {
        dayIndex: 3,
        dayName: 'Четверг',
        shortDay: 'Чт',
        title: 'Врата Расширенного Сознания',
        theme: 'Доступ к интуитивным прозрениям, архетипам и хроникам подсознания',
        targetBand: 'theta' as const,
        targetHz: 5.5,
        carrierHz: 216,
        durationMin: 25,
        monroeFocus: 'Focus 12 (Expanded Awareness beyond physical limits)',
        neuroChemistry: 'Тета-всплески, синтез ГАМК и высвобождение глубинной памяти',
        spiritualMeaning: 'Тета 5.5 Гц соединяет сознательную волю с квантовой тканью намерения.',
        morningRoutine: '10 мин: мягкое пробуждение в тета-ритме с фиксацией снов',
        middayRoutine: '10 мин: визуализация квантовых целей в Focus 12',
        eveningRoutine: '20 мин: шаманский аудио-транс с суб-басовым якорем 216 Гц'
      },
      {
        dayIndex: 4,
        dayName: 'Пятница',
        shortDay: 'Пт',
        title: 'Интеграция Потока & Творческий Синтез',
        theme: 'Кристаллизация недельного опыта в конкретные озарения и радость бытия',
        targetBand: 'alpha' as const,
        targetHz: 8.5,
        carrierHz: 639,
        durationMin: 20,
        monroeFocus: 'Focus 11 (Access to spiritual community & creation)',
        neuroChemistry: 'Дофаминовый баланс, ощущение глубокой наполненности',
        spiritualMeaning: '639 Гц — частота гармонии взаимоотношений и созидательного единства.',
        morningRoutine: '15 мин: поток под 8.5 Гц для написания текстов и идей',
        middayRoutine: '5 мин: благодарность миру и сонастройка с коллегами',
        eveningRoutine: '15 мин: акустическая ванна 639 Гц для радости сердца'
      },
      {
        dayIndex: 5,
        dayName: 'Суббота',
        shortDay: 'Сб',
        title: 'Трансцендентное Самадхи & 40 Гц Вспышка',
        theme: 'Сверхсинхронизация коры на частоте тибетских мастеров созерцания',
        targetBand: 'gamma' as const,
        targetHz: 40.0,
        carrierHz: 963,
        durationMin: 30,
        monroeFocus: 'Focus 15 & 21 (State of No-Time / Other Energy Realities)',
        neuroChemistry: 'Глобальная фазовая блокировка коры головного мозга',
        spiritualMeaning: '40 Гц связывает восприятие в неделимую голограмму вечного Настоящего.',
        morningRoutine: '20 мин: утренняя глубокая медитация на пустоту под 40 Гц',
        middayRoutine: '10 мин: созерцание сакральных кодов под 963 Гц',
        eveningRoutine: '15 мин: интеграция космического опыта в покое'
      },
      {
        dayIndex: 6,
        dayName: 'Воскресенье',
        shortDay: 'Вс',
        title: 'Клеточная Регенерация & Дельта-Сон',
        theme: 'Тотальная перезагрузка биополя, восстановительный сон и подготовка к циклу',
        targetBand: 'delta' as const,
        targetHz: 2.0,
        carrierHz: 174,
        durationMin: 35,
        monroeFocus: 'Focus 10 Deep Somatic Rest',
        neuroChemistry: 'Выработка гормона роста, очистка глимфатической системы мозга',
        spiritualMeaning: '174 Гц — естественный фундамент исцеления тонких и плотных тел.',
        morningRoutine: '10 мин: медленное пробуждение без гаджетов',
        middayRoutine: '15 мин: йога-нидра под дельта-биения 2.0 Гц',
        eveningRoutine: '30 мин: сеанс перед сном в наушниках до полного засыпания'
      }
    ];

    // Personalize according to selected goal
    return daysConfig.map(day => {
      let shift = day.targetHz;
      let carrier = day.carrierHz;
      let band = day.targetBand;

      if (selectedGoal === 'deep_sleep') {
        if (day.dayIndex === 1 || day.dayIndex === 5) {
          shift = 3.5;
          band = 'delta';
          carrier = 174;
        }
      } else if (selectedGoal === 'gamma_samadhi') {
        if (day.dayIndex === 1 || day.dayIndex === 3) {
          shift = 40.0;
          band = 'gamma';
          carrier = 963;
        }
      } else if (selectedGoal === 'laser_focus') {
        if (day.dayIndex === 0 || day.dayIndex === 4) {
          shift = 16.0;
          band = 'beta';
          carrier = 528;
        }
      }

      return {
        ...day,
        targetHz: shift,
        carrierHz: carrier,
        targetBand: band,
        isCompleted: Boolean(completedDays[day.dayIndex])
      };
    });
  }, [selectedGoal, completedDays]);

  const activeDayProtocol = weeklyPlan[activeDayIndex] || weeklyPlan[0];

  // -------------------------------------------------------------
  // 3. DAY COMPLETION TOGGLE
  // -------------------------------------------------------------
  const toggleDayCompleted = (index: number) => {
    const updated = {
      ...completedDays,
      [index]: !completedDays[index]
    };
    setCompletedDays(updated);
    try {
      localStorage.setItem(STORAGE_KEY_COMPLETED_DAYS, JSON.stringify(updated));
    } catch {}

    if (updated[index]) {
      engine.addQuanta(25, `Выполнен протокол дня (${weeklyPlan[index].dayName})`);
      engine.playTone(528, 0.4, 'sine');
      engine.triggerQuantumFlash();
    }
  };

  // -------------------------------------------------------------
  // 4. WEB AUDIO BINAURAL SYNTHESIZER
  // -------------------------------------------------------------
  const startAudioEngine = (carrier: number, delta: number) => {
    try {
      stopAudioEngine();

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const master = ctx.createGain();
      master.gain.setValueAtTime(volume, ctx.currentTime);
      master.connect(ctx.destination);
      masterGainRef.current = master;

      const merger = ctx.createChannelMerger(2);

      // Left Channel (Carrier)
      const oscL = ctx.createOscillator();
      const gainL = ctx.createGain();
      gainL.gain.setValueAtTime(0.4, ctx.currentTime);
      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(carrier, ctx.currentTime);
      oscL.connect(gainL);
      gainL.connect(merger, 0, 0); // Out 0 -> Left

      // Right Channel (Carrier + Delta)
      const oscR = ctx.createOscillator();
      const gainR = ctx.createGain();
      gainR.gain.setValueAtTime(0.4, ctx.currentTime);
      oscR.type = 'sine';
      oscR.frequency.setValueAtTime(carrier + delta, ctx.currentTime);
      oscR.connect(gainR);
      gainR.connect(merger, 0, 1); // Out 0 -> Right

      merger.connect(master);
      oscL.start();
      oscR.start();
      oscLeftRef.current = oscL;
      oscRightRef.current = oscR;

      // Pink noise bed
      if (pinkNoiseActive) {
        initPinkNoise(ctx, master);
      }

      setIsPlaying(true);
    } catch (e) {
      console.warn('Audio start error:', e);
    }
  };

  const initPinkNoise = (ctx: AudioContext, destination: GainNode) => {
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04;
      b6 = white * 0.115926;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, ctx.currentTime);

    const pinkGain = ctx.createGain();
    pinkGain.gain.setValueAtTime(0.18, ctx.currentTime);
    pinkGainRef.current = pinkGain;

    whiteNoise.connect(filter);
    filter.connect(pinkGain);
    pinkGain.connect(destination);
    whiteNoise.start();
  };

  const stopAudioEngine = () => {
    try {
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    } catch {}
    setIsPlaying(false);
  };

  const toggleAudio = (carrier: number, delta: number) => {
    if (isPlaying) {
      stopAudioEngine();
    } else {
      startAudioEngine(carrier, delta);
    }
  };

  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(volume, audioCtxRef.current.currentTime, 0.05);
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      stopAudioEngine();
    };
  }, []);

  // -------------------------------------------------------------
  // 5. WAVEFORM INTERFERENCE CANVAS VISUALIZER
  // -------------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let phase = 0;

    const render = () => {
      animId = requestAnimationFrame(render);
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(2, 6, 12, 0.95)';
      ctx.fillRect(0, 0, w, h);

      // Subtle horizontal centerline
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      if (!isPlaying) {
        // Idle gentle harmonic breath wave
        phase += 0.02;
        ctx.strokeStyle = 'rgba(92, 214, 232, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let x = 0; x < w; x++) {
          const y = h / 2 + Math.sin(x * 0.03 + phase) * 16 * Math.sin(x * 0.005);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.font = '11px monospace';
        ctx.fillStyle = 'rgba(148, 163, 184, 0.6)';
        ctx.textAlign = 'center';
        ctx.fillText('Нажмите «Слушать частотный сдвиг» для запуска генератора', w / 2, h / 2 - 25);
        return;
      }

      phase += (activeShiftHz * 2 * Math.PI) / 120;

      // Draw Left Ear Wave (Cyan)
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const y = h * 0.28 + Math.sin(x * 0.08 + phase * 2.5) * 14;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Draw Right Ear Wave (Purple)
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const y = h * 0.72 + Math.sin(x * (0.08 + (activeShiftHz / carrierFrequency) * 0.1) + phase * 2.5) * 14;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Draw Central Constructive/Destructive Binaural Beat Envelope (Emerald/Gold)
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#34d399';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        // Modulation envelope: cos(Delta*t) * carrier
        const envelope = Math.cos(x * 0.015 + phase);
        const carrierOsc = Math.sin(x * 0.1);
        const y = h / 2 + envelope * carrierOsc * 36;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Readout
      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'left';
      ctx.fillText(`L: ${carrierFrequency.toFixed(1)}Hz`, 12, 22);
      ctx.fillText(`R: ${(carrierFrequency + activeShiftHz).toFixed(1)}Hz`, 12, h - 14);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#34d399';
      ctx.fillText(`Бинауральный Фантом: Δf = ${activeShiftHz.toFixed(2)} Гц`, w - 12, h / 2 - 8);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, activeShiftHz, carrierFrequency]);

  // -------------------------------------------------------------
  // 6. EXPORT / DOWNLOAD PROTOCOL
  // -------------------------------------------------------------
  const exportWeeklyPlan = () => {
    const textLines = [
      `=== QUANTUMBLESS: ПЕРСОНАЛЬНЫЙ ПЛАН НЕЙРОМОДУЛЯЦИИ ===`,
      `Цель: ${GOAL_CONFIGS[selectedGoal].name}`,
      `Текущий статус когерентности: ${diagnostic.alignmentScore}/100`,
      `Базовый ритм ЦНС: ${diagnostic.estimatedBaselineHz.toFixed(1)} Гц (${diagnostic.dominantStateTitle})`,
      `Рекомендованный целевой сдвиг: ${diagnostic.targetShiftHz.toFixed(2)} Гц (${diagnostic.targetBand.toUpperCase()})`,
      `Дата генерации: ${new Date().toLocaleDateString('ru-RU')}`,
      `\n--- ЕЖЕНЕДЕЛЬНЫЙ ГРАФИК СЕССИЙ ---`
    ];

    weeklyPlan.forEach(d => {
      textLines.push(`\n[${d.shortDay}] ${d.dayName}: ${d.title}`);
      textLines.push(`  • Целевой ритм: ${d.targetHz} Гц (Несущая: ${d.carrierHz} Гц) | Длительность: ${d.durationMin} мин`);
      textLines.push(`  • Monroe Focus: ${d.monroeFocus}`);
      textLines.push(`  • Нейрохимия: ${d.neuroChemistry}`);
      textLines.push(`  • Утро: ${d.morningRoutine}`);
      textLines.push(`  • День: ${d.middayRoutine}`);
      textLines.push(`  • Вечер: ${d.eveningRoutine}`);
      textLines.push(`  • Статус: ${d.isCompleted ? '✓ ВЫПОЛНЕНО' : '○ Ожидает выполнения'}`);
    });

    const blob = new Blob([textLines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quantum_neuromodulation_plan_${selectedGoal}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    engine.addQuanta(10, 'Экспорт протокола нейромодуляции');
  };

  const completedCount = Object.values(completedDays).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / 7) * 100);

  return (
    <section 
      id="quantumFrequencyMappingSec"
      aria-labelledby={headingId}
      className="sec-pad relative w-full"
      style={{
        background: 'linear-gradient(180deg, #020714 0%, #061329 50%, #020712 100%)',
        position: 'relative'
      }}
    >
      {/* Sacred geometric field glow in background */}
      <div 
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full blur-3xl pointer-events-none opacity-15"
        style={{ background: GOAL_CONFIGS[selectedGoal].color }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">

        {/* HEADER SECTION */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shadow-lg shadow-cyan-950/40">
                <Brain className="w-6 h-6 animate-pulse" />
              </span>
              <div>
                <h2 id={headingId} className="text-xl sm:text-2xl font-black tracking-wider text-slate-100 uppercase flex items-center gap-2">
                  <span>Quantum Frequency Mapping</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    НЕЙРОМОДУЛЯЦИЯ
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Картирование ежедневного прогресса в вектор бинаурального сдвига и персонализированный недельный протокол
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="exportCyclicHeatmapDataBtn"
              onClick={() => setIsExportModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 border border-amber-500/40 text-amber-200 text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-950/30"
              title="Экспорт данных циклической тепловой карты в PDF или CSV"
            >
              <FileSpreadsheet className="w-4 h-4 text-amber-400" />
              <span>Экспорт Тепловой Карты (PDF / CSV)</span>
            </button>

            <button
              id="exportNeuromodulationPlanBtn"
              onClick={exportWeeklyPlan}
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700/80 hover:border-slate-500 text-slate-300 hover:text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer"
              title="Скачать план на неделю"
            >
              <Download className="w-4 h-4" />
              <span>Экспорт Протокола</span>
            </button>

            <a
              href="#quantumResonatorSec"
              className="px-4 py-2 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-200 text-xs font-bold transition flex items-center gap-2"
            >
              <Compass className="w-4 h-4 text-purple-400" />
              <span>К 3D-Штурвалу Hemi-Sync</span>
            </a>
          </div>
        </div>

        {/* NEURO-MODULATION GOAL SELECTOR */}
        <div className="p-4 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
            <span className="text-xs uppercase tracking-wider font-bold text-slate-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>Выберите Главную Цель Нейромодуляции</span>
            </span>
            <span className="text-[11px] text-slate-400">
              Алгоритм адаптирует частотные векторы и расписание недели
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {(Object.keys(GOAL_CONFIGS) as NeuroGoal[]).map(goalKey => {
              const cfg = GOAL_CONFIGS[goalKey];
              const isSelected = selectedGoal === goalKey;

              return (
                <button
                  key={goalKey}
                  id={`goalBtn_${goalKey}`}
                  onClick={() => {
                    setSelectedGoal(goalKey);
                    try {
                      localStorage.setItem(STORAGE_KEY_NEURO_GOAL, goalKey);
                    } catch {}
                    engine.playTone(cfg.defaultShiftHz * 25, 0.1, 'sine');
                  }}
                  className={`p-3 rounded-2xl border text-left transition relative overflow-hidden cursor-pointer ${
                    isSelected
                      ? 'bg-slate-800/90 border-cyan-400/80 shadow-lg'
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span 
                      className="text-xs font-mono font-bold px-1.5 py-0.5 rounded-md"
                      style={{ background: `${cfg.color}25`, color: cfg.color }}
                    >
                      {cfg.iconSymbol} {cfg.primaryBand.toUpperCase()}
                    </span>
                    {isSelected && (
                      <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                    )}
                  </div>
                  <div className={`text-xs font-bold line-clamp-1 ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                    {cfg.name}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                    {cfg.defaultShiftHz} Гц · {cfg.defaultCarrierHz} Гц
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* DIAGNOSTIC VECTOR: BASELINE VS SUGGESTED SHIFT */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          
          {/* DIAGNOSTIC CARD (7 cols) */}
          <div className="lg:col-span-7 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span className="text-xs uppercase tracking-wider font-bold text-slate-300">
                  Текущий Нейро-Физиологический Диагноз
                </span>
              </div>
              <span className="text-xs font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded-md">
                Сонастройка: {diagnostic.alignmentScore}/100
              </span>
            </div>

            {/* Visual Shift Vector Comparison Bar */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800/90">
              <div className="flex items-center justify-between mb-3 text-xs">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase block">Текущий Ритм (База)</span>
                  <span className="font-mono text-base font-bold text-amber-400">
                    {diagnostic.estimatedBaselineHz.toFixed(1)} Гц ({diagnostic.baselineBand.toUpperCase()})
                  </span>
                </div>

                <div className="text-center px-3 py-1 rounded-xl bg-slate-900 border border-slate-700/60">
                  <span className="text-[10px] uppercase text-slate-400 block font-mono">Вектор Сдвига Δf</span>
                  <span className="font-mono font-bold text-cyan-300 flex items-center gap-1 justify-center">
                    {diagnostic.targetShiftHz < diagnostic.estimatedBaselineHz ? (
                      <ArrowDownRight className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <ArrowUpRight className="w-3.5 h-3.5 text-purple-400" />
                    )}
                    <span>{(diagnostic.targetShiftHz - diagnostic.estimatedBaselineHz).toFixed(1)} Гц</span>
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-slate-400 text-[10px] uppercase block">Целевой Сдвиг</span>
                  <span className="font-mono text-base font-bold text-emerald-400">
                    {diagnostic.targetShiftHz.toFixed(2)} Гц ({diagnostic.targetBand.toUpperCase()})
                  </span>
                </div>
              </div>

              {/* Progress Slider representation */}
              <div className="relative w-full h-3.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div 
                  className="absolute top-0 bottom-0 rounded-full transition-all duration-500"
                  style={{
                    left: `${Math.max(0, Math.min(85, (Math.min(diagnostic.estimatedBaselineHz, diagnostic.targetShiftHz) / 45) * 100))}%`,
                    width: `${Math.max(10, Math.min(90, (Math.abs(diagnostic.targetShiftHz - diagnostic.estimatedBaselineHz) / 45) * 100))}%`,
                    background: 'linear-gradient(90deg, #fbbf24, #06b6d4, #10b981)'
                  }}
                />
              </div>

              <div className="flex justify-between text-[10px] text-slate-400 mt-2 font-mono">
                <span>Дельта 0.5Hz</span>
                <span>Тета 4Hz</span>
                <span>Альфа 8Hz</span>
                <span>Бета 14Hz</span>
                <span>Гамма 40Hz</span>
              </div>
            </div>

            {/* Diagnostic Narrative */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <h4 className="text-sm font-bold text-slate-200">
                  {diagnostic.dominantStateTitle}
                </h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {diagnostic.diagnosticNotes}
              </p>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
                <span className="text-[10px] uppercase text-slate-400 block">Несущая Частота</span>
                <span className="font-mono text-xs font-bold text-slate-200 mt-0.5 block">
                  {diagnostic.suggestedCarrierHz} Гц
                </span>
                <span className="text-[9px] text-slate-400">Сакральный тон</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
                <span className="text-[10px] uppercase text-slate-400 block">Ожидаемая Когерентность</span>
                <span className="font-mono text-xs font-bold text-emerald-400 mt-0.5 block">
                  ~{diagnostic.coherenceExpectation}%
                </span>
                <span className="text-[9px] text-slate-400">Синхронизация</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-center">
                <span className="text-[10px] uppercase text-slate-400 block">Суточная Дозировка</span>
                <span className="font-mono text-xs font-bold text-purple-400 mt-0.5 block">
                  15–20 мин
                </span>
                <span className="text-[9px] text-slate-400">В наушниках</span>
              </div>
            </div>
          </div>

          {/* INTERACTIVE BINAURAL BEAT PREVIEW SYNTHESIZER (5 cols) */}
          <div className="lg:col-span-5 p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs uppercase tracking-wider font-bold text-slate-300">
                    Слушать Частотный Сдвиг
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPinkNoiseActive(!pinkNoiseActive)}
                    className={`text-[10px] px-2 py-0.5 rounded-md font-bold transition cursor-pointer ${
                      pinkNoiseActive ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-slate-800 text-slate-400'
                    }`}
                    title="Розовый шум создает звуковую изоляцию"
                  >
                    Розовый шум: {pinkNoiseActive ? 'ВКЛ' : 'ВЫКЛ'}
                  </button>
                </div>
              </div>

              {/* LIVE WAVEFORM CANVAS */}
              <div className="relative w-full h-36 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 mb-4">
                <canvas 
                  ref={canvasRef} 
                  width={360} 
                  height={144} 
                  className="w-full h-full object-cover"
                />
              </div>

              {/* CONTROLS: CARRIER & VOLUME */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-[10px] uppercase text-slate-400 block mb-1">Несущий Тон (Carrier)</label>
                  <select
                    value={carrierFrequency}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setCarrierFrequency(val);
                      if (isPlaying) startAudioEngine(val, activeShiftHz);
                    }}
                    className="w-full bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-xl p-2 focus:outline-hidden focus:border-cyan-500 cursor-pointer"
                  >
                    <option value={108}>108 Гц · Ведическое Ядро</option>
                    <option value={136.1}>136.1 Гц · OM (Земля)</option>
                    <option value={174}>174 Гц · Сольфеджио База</option>
                    <option value={216}>216 Гц · Октава Земли</option>
                    <option value={432}>432 Гц · Вердиев Строй</option>
                    <option value={528}>528 Гц · ДНК Исцеление</option>
                    <option value={963}>963 Гц · Коронная Чакра</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase text-slate-400 block mb-1">Громкость ({Math.round(volume * 100)}%)</label>
                  <input
                    type="range"
                    min="0.05"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer mt-2"
                  />
                </div>
              </div>
            </div>

            {/* ACTION PLAY BUTTON */}
            <div className="pt-2">
              <button
                id="toggleShiftAudioBtn"
                onClick={() => toggleAudio(carrierFrequency, activeShiftHz)}
                className={`w-full py-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-lg ${
                  isPlaying 
                    ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-950/40' 
                    : 'bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 shadow-cyan-950/40'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4 fill-current" />
                    <span>Остановить Аудио-Проводник</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Включить Бинауральный Тон Δf = {activeShiftHz.toFixed(2)} Гц</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* PERSONALIZED WEEKLY PLAN (7-DAY PROTOCOL) */}
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-6">
          
          {/* Week Progress Bar Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-black text-slate-100 uppercase tracking-wider">
                  Персонализированный Еженедельный План Нейромодуляции
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Индивидуальная траектория фазового сдвига мозговой активности на 7 дней
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-xs font-bold text-slate-200">
                  Выполнено {completedCount} из 7 дней ({progressPercent}%)
                </div>
                <div className="w-32 h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-800 mt-1">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-300 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              {progressPercent === 100 && (
                <span className="p-2 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30" title="Неделя завершена! +50 Квантов">
                  <Award className="w-5 h-5" />
                </span>
              )}
            </div>
          </div>

          {/* 7 DAYS SELECTOR TABS */}
          <div className="w-full overflow-x-auto pb-1 sm:overflow-visible no-scrollbar">
            <div className="grid grid-cols-7 gap-1.5 sm:gap-3 min-w-[460px] sm:min-w-0">
              {weeklyPlan.map((day, idx) => {
                const isSelected = activeDayIndex === idx;
                const isDone = day.isCompleted;

                return (
                  <button
                    key={day.dayIndex}
                    id={`dayTabBtn_${idx}`}
                    onClick={() => {
                      setActiveDayIndex(idx);
                      setActiveShiftHz(day.targetHz);
                      setCarrierFrequency(day.carrierHz);
                      if (isPlaying) startAudioEngine(day.carrierHz, day.targetHz);
                    }}
                    className={`p-2 sm:p-3 rounded-2xl border text-center transition relative cursor-pointer ${
                      isSelected
                        ? 'bg-slate-800 border-cyan-400 text-white shadow-lg'
                        : isDone
                          ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300'
                          : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-[10px] uppercase font-bold block opacity-75">
                      {day.shortDay}
                    </span>
                    <span className="text-xs sm:text-sm font-black block my-0.5">
                      {day.targetHz} Гц
                    </span>
                    <div className="flex items-center justify-center mt-1">
                      {isDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-slate-700" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ACTIVE DAY DETAILED DOSAGE PROTOCOL CARD */}
          <div className="p-6 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/70 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {activeDayProtocol.dayName} · {activeDayProtocol.targetBand.toUpperCase()}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {activeDayProtocol.monroeFocus}
                  </span>
                </div>
                <h4 className="text-lg font-black text-slate-100 mt-1">
                  {activeDayProtocol.title}
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  {activeDayProtocol.theme}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  id="markDayCompletedBtn"
                  onClick={() => toggleDayCompleted(activeDayProtocol.dayIndex)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                    activeDayProtocol.isCompleted
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                      : 'bg-slate-900 text-slate-300 border border-slate-700 hover:border-slate-500'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{activeDayProtocol.isCompleted ? 'Протокол Выполнен (+25 ◈)' : 'Отметить как выполненный'}</span>
                </button>

                <button
                  id="playActiveDayAudioBtn"
                  onClick={() => toggleAudio(activeDayProtocol.carrierHz, activeDayProtocol.targetHz)}
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black transition flex items-center gap-2 cursor-pointer shadow-lg shadow-cyan-950/50"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>Слушать {activeDayProtocol.targetHz} Гц</span>
                </button>
              </div>
            </div>

            {/* 3 Time-of-Day Micro-dosing Schedule */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <span>🌅 Утренняя Активация</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">07:00–09:00</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {activeDayProtocol.morningRoutine}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                    <span>☀️ Дневной Ресет</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">13:00–15:00</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {activeDayProtocol.middayRoutine}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                    <span>🌙 Вечернее Погружение</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">21:00–23:00</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {activeDayProtocol.eveningRoutine}
                </p>
              </div>
            </div>

            {/* Scientific & Spiritual Explanation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-900/40 border border-slate-800/80">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  🔬 Нейрохимический Эффект:
                </span>
                <span className="text-slate-300">
                  {activeDayProtocol.neuroChemistry}
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/40 border border-slate-800/80">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  🌌 Сакрально-Квантовое Значение:
                </span>
                <span className="text-slate-300">
                  {activeDayProtocol.spiritualMeaning}
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* 7-DAY CIRCADIAN CYCLIC HEATMAP VISUALIZATION */}
        <div className="mt-8">
          <QuantumCyclicHeatmap
            selectedGoal={selectedGoal}
            onPlaySessionFrequency={(carrier, delta) => {
              setCarrierFrequency(carrier);
              setActiveShiftHz(delta);
              startAudioEngine(carrier, delta);
            }}
          />
        </div>

        {/* PREDICTIVE OPTIMAL WINDOWS FORECAST CARD */}
        <div className="mt-8">
          <QuantumNeuroForecastCard
            onPlayWindowFrequency={(carrier, delta) => {
              setCarrierFrequency(carrier);
              setActiveShiftHz(delta);
              startAudioEngine(carrier, delta);
            }}
          />
        </div>

        {/* EXPORT HEATMAP DATA MODAL DIALOG */}
        <AnimatePresence>
          {isExportModalOpen && (
            <div 
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
              onClick={() => setIsExportModalOpen(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                onClick={e => e.stopPropagation()}
                className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl space-y-6 text-slate-100"
              >
                {/* Modal Top Bar */}
                <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="p-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shadow-lg shadow-amber-950/30">
                      <FileSpreadsheet className="w-6 h-6" />
                    </span>
                    <div>
                      <h3 className="text-lg font-black tracking-wider text-slate-100 uppercase flex items-center gap-2">
                        <span>Экспорт Циклической Тепловой Карты</span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Выгрузка матрицы 168 часов частотного картирования и пиковых окон для внешнего анализа
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsExportModalOpen(false)}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Metadata Chips */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                    <span className="text-[10px] uppercase font-mono text-slate-400 block">Цель Протокола</span>
                    <span className="text-xs font-bold text-cyan-300 line-clamp-1 mt-0.5">
                      {GOAL_CONFIGS[selectedGoal].name}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                    <span className="text-[10px] uppercase font-mono text-slate-400 block">Когерентность</span>
                    <span className="text-xs font-bold text-emerald-300 mt-0.5">
                      {diagnostic.alignmentScore}/100 Квантов
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-slate-950/70 border border-slate-800">
                    <span className="text-[10px] uppercase font-mono text-slate-400 block">Объем Выборки</span>
                    <span className="text-xs font-bold text-amber-300 mt-0.5">
                      168 слотов (7д × 24ч)
                    </span>
                  </div>
                </div>

                {/* 2 Export Format Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* CSV Export Card */}
                  <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-amber-500/50 transition flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-amber-400 tracking-wide flex items-center gap-1.5">
                          <FileSpreadsheet className="w-4 h-4" />
                          <span>Таблица CSV (.csv)</span>
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          UTF-8 BOM
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Сырые биометрические данные каждого часа: день недели, время, интенсивность, Δf частота, несущая, когерентность и клинические заметки.
                      </p>
                      <ul className="text-[11px] text-slate-400 space-y-1 pt-1 font-mono">
                        <li className="flex items-center gap-1.5 text-slate-300">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>Совместимость с Excel, Numbers, Sheets</span>
                        </li>
                        <li className="flex items-center gap-1.5 text-slate-300">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>Идеально для Python, R и биостатистики</span>
                        </li>
                      </ul>
                    </div>

                    <button
                      id="downloadHeatmapCsvBtn"
                      onClick={handleExportCsv}
                      disabled={isExportingCsv}
                      className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-950/40"
                    >
                      {isExportingCsv ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Экспорт...</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          <span>Скачать CSV (.csv)</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* PDF Export Card */}
                  <div className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-cyan-500/50 transition flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black uppercase text-cyan-400 tracking-wide flex items-center gap-1.5">
                          <FileText className="w-4 h-4" />
                          <span>Клинический PDF (.pdf)</span>
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                          A4 / 150 DPI
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        Лабораторный отчет с аналитикой циркадных золотых часов, распределением ритмов коры (Дельта-Гамма) и перечнем пиковых сессий прорыва.
                      </p>
                      <ul className="text-[11px] text-slate-400 space-y-1 pt-1 font-mono">
                        <li className="flex items-center gap-1.5 text-slate-300">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>Готов для врача или невролога</span>
                        </li>
                        <li className="flex items-center gap-1.5 text-slate-300">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>Выделение пиков когерентности (≥92%)</span>
                        </li>
                      </ul>
                    </div>

                    <button
                      id="downloadHeatmapPdfBtn"
                      onClick={handleExportPdf}
                      disabled={isExportingPdf}
                      className="w-full py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-cyan-950/40"
                    >
                      {isExportingPdf ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Формирование PDF...</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          <span>Скачать Отчет PDF (.pdf)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Data Preview Table */}
                <div className="space-y-2 border-t border-slate-800/80 pt-4">
                  <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block">
                    Предпросмотр структуры данных тепловой карты:
                  </span>
                  <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/60 p-2">
                    <table className="w-full text-left text-[11px] text-slate-400 font-mono">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-300">
                          <th className="pb-1 pr-3">День</th>
                          <th className="pb-1 pr-3">Час</th>
                          <th className="pb-1 pr-3">Диапазон</th>
                          <th className="pb-1 pr-3">Δf сдвиг</th>
                          <th className="pb-1 pr-3">Когерентность</th>
                          <th className="pb-1">Пик</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/50">
                        {getHeatmapSessions().slice(0, 4).map((s, idx) => (
                          <tr key={idx} className="hover:bg-slate-900/40">
                            <td className="py-1 pr-3 text-slate-200">{s.dayName}</td>
                            <td className="py-1 pr-3">{s.hour.toString().padStart(2, '0')}:00</td>
                            <td className="py-1 pr-3 uppercase text-cyan-400">{s.band}</td>
                            <td className="py-1 pr-3">{s.binauralDeltaHz} Гц</td>
                            <td className="py-1 pr-3 text-emerald-400">{s.coherenceScore}%</td>
                            <td className="py-1">{s.isPeak ? '★ ДА' : '○'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Footer Note */}
                <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800/80 pt-3">
                  <span>Данные экспортируются напрямую из локального биофидбек-хранилища</span>
                  <button
                    onClick={() => setIsExportModalOpen(false)}
                    className="hover:text-slate-200 transition cursor-pointer"
                  >
                    Закрыть
                  </button>
                </div>

              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
};
