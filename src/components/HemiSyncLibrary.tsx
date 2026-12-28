import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Headphones, Brain, Sparkles, Play, Pause, RotateCcw, 
  CheckCircle2, Award, Flame, Clock, Sliders, Filter, 
  Layers, Lock, Unlock, Compass, ChevronRight, TrendingUp, 
  Bookmark, Activity, Volume2, ShieldCheck, Zap, Info
} from 'lucide-react';
import { engine } from '../quantumbless';

export type BrainwaveBand = 'alpha' | 'theta' | 'gamma' | 'delta';

export interface HemiSyncTrack {
  id: string;
  title: string;
  subtitle: string;
  band: BrainwaveBand;
  stageLevel: 1 | 2 | 3 | 4;
  targetBeatHz: number; // e.g. 10.5 Hz
  baseCarrierHz: number; // e.g. 136.1 Hz
  durationMinutes: number;
  previewSeconds?: number;
  description: string;
  clinicalFocus: string;
  preparationTip: string;
  unlockedByDefault: boolean;
  minPreviousSessionsRequired: number;
  quantaReward: number;
  accentColor: string;
  badgeTag: string;
}

export interface UserJourneyProgress {
  totalMinutesByBand: Record<BrainwaveBand, number>;
  completedTrackIds: string[];
  favoriteTrackIds: string[];
  totalSessionsCompleted: number;
  neuralCoherenceLevel: number; // 1 - 10
  currentStreakDays: number;
  unlockedBadges: string[];
}

const STORAGE_KEY = 'quantum_hemi_sync_library_progress_v1';

export const HEMISYNC_CATALOG: HemiSyncTrack[] = [
  // --- ALPHA RELAXATION (8 - 12 Hz) ---
  {
    id: 'alpha_somatic_softening',
    title: 'Соматическое Смягчение & Снятие Стресса',
    subtitle: 'Мягкий вход в гармоничный альфа-ритм',
    band: 'alpha',
    stageLevel: 1,
    targetBeatHz: 10.5,
    baseCarrierHz: 136.1, // Cosmic OM
    durationMinutes: 10,
    description: 'Освобождает шейно-воротниковую зону и фасции от накопленного дневного напряжения. Волна 10.5 Гц стимулирует естественный альфа-мост.',
    clinicalFocus: 'Снижение уровня кортизола, снятие мышечных зажимов, расслабление глазных яблок.',
    preparationTip: 'Сядьте или лягте удобно, расстегните стесняющую одежду, закройте глаза и сделайте 3 глубоких вдоха.',
    unlockedByDefault: true,
    minPreviousSessionsRequired: 0,
    quantaReward: 25,
    accentColor: '#38bdf8',
    badgeTag: 'Alpha 10.5 Hz'
  },
  {
    id: 'alpha_creative_flow',
    title: 'Поток Креативности & Ясное Присутствие',
    subtitle: 'Синхронизация правого и левого полушарий',
    band: 'alpha',
    stageLevel: 1,
    targetBeatHz: 9.0,
    baseCarrierHz: 144.0, // Fibonacci D3
    durationMinutes: 15,
    description: 'Активирует сенсорную интеграцию и генерирует нестандартные идеи в спокойном, нестрессовом состоянии бодрствования.',
    clinicalFocus: 'Увеличение пластичности нейронов коры, разблокировка творческих блоков.',
    preparationTip: 'Подержите в фокусе внимания вопрос или творческую задачу перед стартом сессии.',
    unlockedByDefault: true,
    minPreviousSessionsRequired: 0,
    quantaReward: 35,
    accentColor: '#0ea5e9',
    badgeTag: 'Alpha 9.0 Hz'
  },
  {
    id: 'alpha_twilight_descent',
    title: 'Сумеречный Спуск & Эмоциональный Баланс',
    subtitle: 'Переходная фаза к медитативному покою',
    band: 'alpha',
    stageLevel: 1,
    targetBeatHz: 8.2,
    baseCarrierHz: 128.0, // Steiner C3 Tuning Fork
    durationMinutes: 20,
    description: 'Глубокий рубеж между альфа и тета-состоянием. Стирает эмоциональные перегрузки и возвращает психосоматический баланс.',
    clinicalFocus: 'Успокоение миндалевидного тела (амигдалы), балансировка вегетативной нервной системы.',
    preparationTip: 'Используйте маску для сна или приглушите свет до минимума.',
    unlockedByDefault: true,
    minPreviousSessionsRequired: 1,
    quantaReward: 45,
    accentColor: '#0284c7',
    badgeTag: 'Alpha 8.2 Hz'
  },

  // --- DEEP THETA MEDITATION (4 - 7.5 Hz) ---
  {
    id: 'theta_focus_10_gateway',
    title: 'Врата Focus 10: Тело Спит / Ум Бодрствует',
    subtitle: 'Классический протокол Института Монро',
    band: 'theta',
    stageLevel: 2,
    targetBeatHz: 6.0,
    baseCarrierHz: 108.0, // Sacred Vedic Code
    durationMinutes: 15,
    description: 'Погружение в фундаментальное состояние расширенного сознания: физическое тело полностью расслаблено как во сне, разум кристально чист.',
    clinicalFocus: 'Снижение сенсорного шума тела, доступ к глубоким интуитивным прозрениям.',
    preparationTip: 'Не двигайтесь во время воспроизведения. Позвольте телу стать тяжелым, словно теплый свинец.',
    unlockedByDefault: false,
    minPreviousSessionsRequired: 2,
    quantaReward: 50,
    accentColor: '#34d399',
    badgeTag: 'Theta 6.0 Hz'
  },
  {
    id: 'theta_hypnagogic_visioning',
    title: 'Гипнагогические Видения & Люцидный Якорь',
    subtitle: 'Осознанные сновидения и образная память',
    band: 'theta',
    stageLevel: 2,
    targetBeatHz: 4.8,
    baseCarrierHz: 111.0, // Holy Cellular Frequency
    durationMinutes: 20,
    description: 'Активирует тета-ритмы гиппокампа, ответственные за доступ к архетипическим символам и воспоминаниям раннего опыта.',
    clinicalFocus: 'Генерация эндогенного ДМТ и мелатонина, активация правополушарного образного мышления.',
    preparationTip: 'Держите блокнот рядом для быстрой записи озарений сразу после завершения.',
    unlockedByDefault: false,
    minPreviousSessionsRequired: 3,
    quantaReward: 60,
    accentColor: '#10b981',
    badgeTag: 'Theta 4.8 Hz'
  },
  {
    id: 'theta_cellular_release',
    title: 'Клеточная Декомпрессия & Эмоциональный Релиз',
    subtitle: 'Глубокая терапевтическая тета-волна',
    band: 'theta',
    stageLevel: 2,
    targetBeatHz: 4.2,
    baseCarrierHz: 174.0, // Solfeggio Pain Relief
    durationMinutes: 25,
    description: 'Растворение глубоких психосоматических блоков и травматических отпечатков на уровне клеточной памяти.',
    clinicalFocus: 'Фазовое сопряжение полушарий мозга, стимуляция лимбического очищения.',
    preparationTip: 'Позвольте любым приходящим эмоциям свободно протекать сквозь тело без оценки.',
    unlockedByDefault: false,
    minPreviousSessionsRequired: 5,
    quantaReward: 75,
    accentColor: '#059669',
    badgeTag: 'Theta 4.2 Hz'
  },

  // --- GAMMA FOCUS & TRANSCENDENCE (30 - 45 Hz) ---
  {
    id: 'gamma_hyper_cognition',
    title: 'Квантовый Гипер-Фокус & Интеллектуальный Синтез',
    subtitle: 'Когерентность 38 Гц для комплексных задач',
    band: 'gamma',
    stageLevel: 3,
    targetBeatHz: 38.0,
    baseCarrierHz: 216.0, // 432 / 2 Hz Octave
    durationMinutes: 15,
    description: 'Высокочастотная синхронизация нейросетей передней коры. Объединяет аналитическое мышление и целостную интуицию.',
    clinicalFocus: 'Увеличение скорости передачи нервных импульсов, ускоренное усвоение сложных данных.',
    preparationTip: 'Отлично подходит для работы со сложными схемами, программирования или глубокого чтения.',
    unlockedByDefault: false,
    minPreviousSessionsRequired: 4,
    quantaReward: 65,
    accentColor: '#a855f7',
    badgeTag: 'Gamma 38.0 Hz'
  },
  {
    id: 'gamma_samadhi_synchrony',
    title: 'Пик Самадхи & 40 Гц Нейронное Единство',
    subtitle: 'Эталон когерентности тибетских мастеров',
    band: 'gamma',
    stageLevel: 3,
    targetBeatHz: 40.0,
    baseCarrierHz: 256.0, // Verdi Reference C4
    durationMinutes: 20,
    description: '40 Гц — фундаментальная частота сенсорного связывания в мозге. Создает ощущение всеобъемлющего присутствия и единства с полем.',
    clinicalFocus: 'Глобальная фазовая когерентность мозга, защита от нейродегенеративных процессов.',
    preparationTip: 'Держите спину прямой, расслабьте челюсть и позвольте вниманию расшириться во все стороны.',
    unlockedByDefault: false,
    minPreviousSessionsRequired: 7,
    quantaReward: 85,
    accentColor: '#9333ea',
    badgeTag: 'Gamma 40.0 Hz'
  },
  {
    id: 'gamma_epiphany_burst',
    title: 'Трансцендентное Озарение & Квантовый Скачок',
    subtitle: 'Максимальная амплитудная плотность 42.5 Гц',
    band: 'gamma',
    stageLevel: 3,
    targetBeatHz: 42.5,
    baseCarrierHz: 264.0,
    durationMinutes: 30,
    description: 'Продвинутая сессия для опытных операторов. Высокая плотность гамма-ритма стимулирует мгновенные мета-инсайты.',
    clinicalFocus: 'Связывание удаленных зон коры в единую сингулярную сеть, активация пиковых переживаний.',
    preparationTip: 'Рекомендуется предварительно пройти калибровку вокала и 5 минут дыхания в резонаторе.',
    unlockedByDefault: false,
    minPreviousSessionsRequired: 10,
    quantaReward: 100,
    accentColor: '#7e22ce',
    badgeTag: 'Gamma 42.5 Hz'
  },

  // --- BONUS: DELTA VOID & RESTORATION (0.5 - 3.5 Hz) ---
  {
    id: 'delta_zero_point_sleep',
    title: 'Точка Нуля & Глубокое Клеточное Восстановление',
    subtitle: 'Дельта-ритм 1.5 Гц для омоложения и сна',
    band: 'delta',
    stageLevel: 4,
    targetBeatHz: 1.5,
    baseCarrierHz: 96.0,
    durationMinutes: 30,
    description: 'Погружение в абсолютный покой дельта-океана. Мозг отключает вербальный диалог и запускает мощный синтез гормона роста соматотропина.',
    clinicalFocus: 'Глимпатическая очистка мозга от бета-амилоидов, иммуномодуляция, глубокий фазовый сон.',
    preparationTip: 'Ложитесь в кровать, выключите все уведомления, накройтесь теплым одеялом.',
    unlockedByDefault: false,
    minPreviousSessionsRequired: 6,
    quantaReward: 80,
    accentColor: '#ec4899',
    badgeTag: 'Delta 1.5 Hz'
  }
];

export const HemiSyncLibrary: React.FC = () => {
  // Journey state with localStorage persistence
  const [progress, setProgress] = useState<UserJourneyProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return {
      totalMinutesByBand: { alpha: 25, theta: 15, gamma: 0, delta: 0 },
      completedTrackIds: ['alpha_somatic_softening'],
      favoriteTrackIds: ['alpha_somatic_softening', 'theta_focus_10_gateway'],
      totalSessionsCompleted: 1,
      neuralCoherenceLevel: 2,
      currentStreakDays: 3,
      unlockedBadges: ['first_alpha']
    };
  });

  // Filter & Search states
  const [activeBandFilter, setActiveBandFilter] = useState<BrainwaveBand | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedTrackForDetail, setSelectedTrackForDetail] = useState<HemiSyncTrack | null>(null);

  // Active Audio Session Player State
  const [activePlayingTrack, setActivePlayingTrack] = useState<HemiSyncTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.32);
  const [ambientBedVolume, setAmbientBedVolume] = useState<number>(0.12);
  const [completedCelebration, setCompletedCelebration] = useState<{ track: HemiSyncTrack; quanta: number } | null>(null);

  // Web Audio Context Refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscLRef = useRef<OscillatorNode | null>(null);
  const oscRRef = useRef<OscillatorNode | null>(null);
  const gainLRef = useRef<GainNode | null>(null);
  const gainRRef = useRef<GainNode | null>(null);
  const noiseSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const noiseGainRef = useRef<GainNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  // Save progress on change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  // Audio Context Helper
  const initAudioCtx = () => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioCtxRef.current = new AudioContextClass();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopPlayback();
      if (audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        audioCtxRef.current = null;
        if (ctx.state !== 'closed') {
          ctx.close().catch(() => {});
        }
      }
    };
  }, []);

  // Pink noise generator for soothing bed
  const createPinkNoiseBuffer = (ctx: AudioContext): AudioBuffer => {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }
    return buffer;
  };

  const stopPlayback = () => {
    try {
      if (oscLRef.current) {
        oscLRef.current.stop();
        oscLRef.current.disconnect();
        oscLRef.current = null;
      }
      if (oscRRef.current) {
        oscRRef.current.stop();
        oscRRef.current.disconnect();
        oscRRef.current = null;
      }
      if (noiseSourceRef.current) {
        noiseSourceRef.current.stop();
        noiseSourceRef.current.disconnect();
        noiseSourceRef.current = null;
      }
      setIsPlaying(false);
    } catch {
      // ignore
    }
  };

  const startPlayback = (track: HemiSyncTrack) => {
    try {
      initAudioCtx();
      const ctx = audioCtxRef.current;
      if (!ctx) return;

      stopPlayback();

      const merger = ctx.createChannelMerger(2);
      const masterOut = ctx.createGain();
      masterOut.gain.setValueAtTime(volume, ctx.currentTime);
      masterGainRef.current = masterOut;

      // Left Channel
      const oscL = ctx.createOscillator();
      const gainL = ctx.createGain();
      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(track.baseCarrierHz, ctx.currentTime);
      gainL.gain.setValueAtTime(0.7, ctx.currentTime);
      oscL.connect(gainL);
      gainL.connect(merger, 0, 0);

      // Right Channel (Carrier + target beat)
      const oscR = ctx.createOscillator();
      const gainR = ctx.createGain();
      oscR.type = 'sine';
      oscR.frequency.setValueAtTime(track.baseCarrierHz + track.targetBeatHz, ctx.currentTime);
      gainR.gain.setValueAtTime(0.7, ctx.currentTime);
      oscR.connect(gainR);
      gainR.connect(merger, 0, 1);

      // Pink Noise Ambient Bed
      const noiseBuffer = createPinkNoiseBuffer(ctx);
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(ambientBedVolume, ctx.currentTime);
      noiseSource.connect(noiseGain);
      noiseGain.connect(merger, 0, 0);
      noiseGain.connect(merger, 0, 1);

      merger.connect(masterOut);
      masterOut.connect(ctx.destination);

      oscL.start();
      oscR.start();
      noiseSource.start();

      oscLRef.current = oscL;
      oscRRef.current = oscR;
      gainLRef.current = gainL;
      gainRRef.current = gainR;
      noiseSourceRef.current = noiseSource;
      noiseGainRef.current = noiseGain;

      setActivePlayingTrack(track);
      setIsPlaying(true);
      engine.addQuanta(10, `Запуск библиотеки Hemi-Sync: ${track.title}`);
    } catch (err) {
      console.warn('Playback error', err);
    }
  };

  // Timer loop for active session
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (isPlaying && activePlayingTrack) {
      timer = setInterval(() => {
        setElapsedSeconds((prev) => {
          const next = prev + 1;
          const targetSeconds = activePlayingTrack.durationMinutes * 60;

          if (next >= targetSeconds) {
            handleCompleteSession(activePlayingTrack);
            return 0;
          }
          return next;
        });
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, activePlayingTrack]);

  // Handle session completion & rewards
  const handleCompleteSession = (track: HemiSyncTrack) => {
    stopPlayback();
    setElapsedSeconds(0);

    // Update progress state
    setProgress((prev) => {
      const minutesAdded = track.durationMinutes;
      const newMinutes = {
        ...prev.totalMinutesByBand,
        [track.band]: (prev.totalMinutesByBand[track.band] || 0) + minutesAdded
      };

      const newCompleted = Array.from(new Set([...prev.completedTrackIds, track.id]));
      const newSessionsCount = prev.totalSessionsCompleted + 1;

      // Calculate neural coherence level (up to 10)
      const newLevel = Math.min(10, 1 + Math.floor(newSessionsCount / 2));

      // Check badges
      const newBadges = [...prev.unlockedBadges];
      if (track.band === 'theta' && !newBadges.includes('theta_master')) newBadges.push('theta_master');
      if (track.band === 'gamma' && !newBadges.includes('gamma_visionary')) newBadges.push('gamma_visionary');
      if (newSessionsCount >= 5 && !newBadges.includes('coherence_adept')) newBadges.push('coherence_adept');

      return {
        ...prev,
        totalMinutesByBand: newMinutes,
        completedTrackIds: newCompleted,
        totalSessionsCompleted: newSessionsCount,
        neuralCoherenceLevel: newLevel,
        unlockedBadges: newBadges
      };
    });

    // Reward quanta
    engine.addQuanta(track.quantaReward, `Завершение этапа Hemi-Sync: ${track.title}`);
    try {
      engine.playTone(528, 0.7, 'sine');
    } catch {
      // ignore
    }

    // Dispatch event for streak tracker & analytics
    try {
      window.dispatchEvent(new CustomEvent('hemisync-session-completed', {
        detail: {
          trackId: track.id,
          band: track.band,
          durationMinutes: track.durationMinutes,
          targetBeatHz: track.targetBeatHz
        }
      }));
    } catch {
      // ignore
    }

    setCompletedCelebration({ track, quanta: track.quantaReward });
  };

  // Toggle Favorite Track
  const toggleFavorite = (trackId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setProgress((prev) => {
      const exists = prev.favoriteTrackIds.includes(trackId);
      const newFavorites = exists
        ? prev.favoriteTrackIds.filter(id => id !== trackId)
        : [...prev.favoriteTrackIds, trackId];
      return { ...prev, favoriteTrackIds: newFavorites };
    });
  };

  // Filter Catalog
  const filteredCatalog = HEMISYNC_CATALOG.filter((t) => {
    const matchesBand = activeBandFilter === 'all' || t.band === activeBandFilter;
    const matchesSearch = searchQuery === '' || 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesBand && matchesSearch;
  });

  // Calculate totals
  const totalLibraryMinutes = (Object.values(progress.totalMinutesByBand) as number[]).reduce((a, b) => a + b, 0);

  return (
    <section id="hemiSyncLibrarySection" className="sec-pad" style={{ background: 'linear-gradient(180deg, #020713 0%, #0a1324 50%, #020712 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 space-y-8">
        {/* Header with Title and Neural Progression Summary */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <Brain className="w-3.5 h-3.5 text-cyan-400" />
              <span>Библиотека Нейро-Состояний Hemi-Sync®</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span>Alpha · Theta · Gamma · Delta</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Картография Мозговых Ритмов & Прогресс Оператора
            </h2>
            <p className="mt-2 text-sm text-slate-300 max-w-2xl">
              Поэтапная аудио-библиотека фазовой нейро-модуляции. Открывайте более глубокие тета-врата и гамма-когерентность по мере накопления минут в квантовом поле.
            </p>
          </div>

          {/* User Journey Progress Card */}
          <div className="flex flex-wrap items-center gap-3 p-3.5 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-xl">
            <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
              <div className="text-[10px] uppercase font-mono text-slate-400">Уровень Когерентности</div>
              <div className="text-base font-extrabold text-cyan-400 font-mono mt-0.5 flex items-center justify-center gap-1">
                <Award className="w-4 h-4 text-cyan-400" />
                <span>Ранг {progress.neuralCoherenceLevel}</span>
              </div>
            </div>

            <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
              <div className="text-[10px] uppercase font-mono text-slate-400">Минут в Поле</div>
              <div className="text-base font-extrabold text-emerald-400 font-mono mt-0.5 flex items-center justify-center gap-1">
                <Clock className="w-4 h-4 text-emerald-400" />
                <span>{totalLibraryMinutes} мин</span>
              </div>
            </div>

            <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
              <div className="text-[10px] uppercase font-mono text-slate-400">Сессий Завершено</div>
              <div className="text-base font-extrabold text-purple-400 font-mono mt-0.5 flex items-center justify-center gap-1">
                <CheckCircle2 className="w-4 h-4 text-purple-400" />
                <span>{progress.totalSessionsCompleted} / {HEMISYNC_CATALOG.length}</span>
              </div>
            </div>
          </div>
        </div>

        {/* --- BRAINWAVE BAND DISTRIBUTION PROGRESS METER --- */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-300 font-bold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Распределение Нейро-Погружения по Частотным Диапазонам:</span>
            </span>
            <span className="text-slate-400">
              Стрик практики: <strong className="text-amber-400 font-bold">{progress.currentStreakDays} дня подряд</strong>
            </span>
          </div>

          {/* Segmented Progress Bar */}
          <div className="w-full h-3 rounded-full bg-slate-950 border border-slate-800 overflow-hidden flex">
            <div 
              style={{ width: `${totalLibraryMinutes > 0 ? (progress.totalMinutesByBand.alpha / totalLibraryMinutes) * 100 : 25}%` }} 
              className="bg-sky-400 transition-all duration-500" 
              title={`Alpha: ${progress.totalMinutesByBand.alpha} мин`}
            />
            <div 
              style={{ width: `${totalLibraryMinutes > 0 ? (progress.totalMinutesByBand.theta / totalLibraryMinutes) * 100 : 25}%` }} 
              className="bg-emerald-400 transition-all duration-500" 
              title={`Theta: ${progress.totalMinutesByBand.theta} мин`}
            />
            <div 
              style={{ width: `${totalLibraryMinutes > 0 ? (progress.totalMinutesByBand.gamma / totalLibraryMinutes) * 100 : 25}%` }} 
              className="bg-purple-500 transition-all duration-500" 
              title={`Gamma: ${progress.totalMinutesByBand.gamma} мин`}
            />
            <div 
              style={{ width: `${totalLibraryMinutes > 0 ? (progress.totalMinutesByBand.delta / totalLibraryMinutes) * 100 : 25}%` }} 
              className="bg-pink-500 transition-all duration-500" 
              title={`Delta: ${progress.totalMinutesByBand.delta} мин`}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px] font-mono">
            <div className="flex items-center gap-2 text-sky-300">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400"></span>
              <span>Alpha: {progress.totalMinutesByBand.alpha} мин</span>
            </div>
            <div className="flex items-center gap-2 text-emerald-300">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              <span>Theta: {progress.totalMinutesByBand.theta} мин</span>
            </div>
            <div className="flex items-center gap-2 text-purple-300">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
              <span>Gamma: {progress.totalMinutesByBand.gamma} мин</span>
            </div>
            <div className="flex items-center gap-2 text-pink-300">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500"></span>
              <span>Delta: {progress.totalMinutesByBand.delta} мин</span>
            </div>
          </div>
        </div>

        {/* --- ACTIVE AUDIO PLAYER BAR (FLOATING IF PLAYING) --- */}
        {activePlayingTrack && (
          <div className="sticky top-20 z-30 p-4 rounded-2xl bg-slate-900/95 border border-cyan-400 shadow-2xl backdrop-blur-md transition-all">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg"
                  style={{ backgroundColor: activePlayingTrack.accentColor }}
                >
                  <Headphones className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span 
                      className="text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase"
                      style={{ color: activePlayingTrack.accentColor, backgroundColor: `${activePlayingTrack.accentColor}20` }}
                    >
                      {activePlayingTrack.badgeTag}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      Несущая: {activePlayingTrack.baseCarrierHz} Гц
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white leading-tight mt-0.5">
                    {activePlayingTrack.title}
                  </h4>
                </div>
              </div>

              {/* Progress & Controls */}
              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                <div className="text-right font-mono text-xs text-cyan-300">
                  <span>{Math.floor(elapsedSeconds / 60)}:{('0' + (elapsedSeconds % 60)).slice(-2)}</span>
                  <span className="text-slate-500"> / {activePlayingTrack.durationMinutes}:00</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (isPlaying) stopPlayback();
                      else startPlayback(activePlayingTrack);
                    }}
                    className="p-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition shadow-lg shadow-cyan-500/30"
                    title={isPlaying ? 'Пауза' : 'Возобновить'}
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCompleteSession(activePlayingTrack)}
                    className="px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-bold border border-emerald-500/30 transition flex items-center gap-1.5"
                    title="Завершить сессию и забрать кванты"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Завершить (+{activePlayingTrack.quantaReward} ◈)</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Micro Progress Line */}
            <div className="w-full h-1.5 rounded-full bg-slate-950 mt-3 overflow-hidden">
              <div
                className="h-full transition-all duration-300 rounded-full"
                style={{
                  width: `${(elapsedSeconds / (activePlayingTrack.durationMinutes * 60)) * 100}%`,
                  backgroundColor: activePlayingTrack.accentColor
                }}
              />
            </div>
          </div>
        )}

        {/* --- FILTER & SEARCH CONTROLS --- */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Frequency Band Selector Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800">
            {[
              { id: 'all', label: 'Все Частоты' },
              { id: 'alpha', label: 'Alpha (8-12 Гц)' },
              { id: 'theta', label: 'Theta (4-7.5 Гц)' },
              { id: 'gamma', label: 'Gamma (30-45 Гц)' },
              { id: 'delta', label: 'Delta (0.5-3 Гц)' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveBandFilter(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activeBandFilter === tab.id
                    ? 'bg-cyan-500 text-slate-950 shadow-md font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="w-full sm:w-64">
            <input
              type="text"
              placeholder="Поиск по сессиям или фокусу..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        {/* --- TRACK CATALOG GRID --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCatalog.map((track) => {
            const isCompleted = progress.completedTrackIds.includes(track.id);
            const isFavorite = progress.favoriteTrackIds.includes(track.id);
            const isUnlocked = track.unlockedByDefault || progress.totalSessionsCompleted >= track.minPreviousSessionsRequired;
            const isCurrentlyPlaying = activePlayingTrack?.id === track.id && isPlaying;

            return (
              <div
                key={track.id}
                onClick={() => setSelectedTrackForDetail(track)}
                className={`group relative p-5 rounded-2xl border transition-all duration-300 flex flex-col justify-between cursor-pointer ${
                  isCurrentlyPlaying
                    ? 'bg-slate-900 border-cyan-400 ring-1 ring-cyan-400 shadow-xl shadow-cyan-950/60'
                    : isUnlocked
                    ? 'bg-slate-900/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900 shadow-lg'
                    : 'bg-slate-950/70 border-slate-850 opacity-70'
                }`}
              >
                {/* Header & Badges */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span 
                      className="text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase"
                      style={{ color: track.accentColor, backgroundColor: `${track.accentColor}18` }}
                    >
                      {track.badgeTag}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {isCompleted && (
                        <span className="p-1 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30" title="Пройдено">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={(e) => toggleFavorite(track.id, e)}
                        className={`p-1 rounded transition ${
                          isFavorite ? 'text-amber-400' : 'text-slate-600 hover:text-slate-400'
                        }`}
                        title="В закладки"
                      >
                        <Bookmark className="w-3.5 h-3.5" fill={isFavorite ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                    {track.title}
                  </h3>
                  <div className="text-xs text-slate-400 mt-1 line-clamp-1">
                    {track.subtitle}
                  </div>

                  <p className="text-xs text-slate-300 mt-3 leading-relaxed line-clamp-2">
                    {track.description}
                  </p>
                </div>

                {/* Footer Metadata & Action */}
                <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-3 font-mono text-slate-400 text-[11px]">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {track.durationMinutes} мин
                    </span>
                    <span>•</span>
                    <span className="text-amber-300 font-bold">+{track.quantaReward} ◈</span>
                  </div>

                  {isUnlocked ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isCurrentlyPlaying) stopPlayback();
                        else startPlayback(track);
                      }}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition ${
                        isCurrentlyPlaying
                          ? 'bg-amber-500 text-slate-950 shadow-md'
                          : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/20'
                      }`}
                    >
                      {isCurrentlyPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isCurrentlyPlaying ? 'Пауза' : 'Слушать'}</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1 text-[11px] font-mono text-slate-500">
                      <Lock className="w-3.5 h-3.5 text-slate-500" />
                      <span>Нужно {track.minPreviousSessionsRequired} сессий</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* --- TRACK DETAIL MODAL --- */}
        <AnimatePresence>
          {selectedTrackForDetail && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
              <div 
                className="relative w-full max-w-xl p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl space-y-5"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
                  <div>
                    <span 
                      className="text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase"
                      style={{ color: selectedTrackForDetail.accentColor, backgroundColor: `${selectedTrackForDetail.accentColor}20` }}
                    >
                      {selectedTrackForDetail.badgeTag} · Этап {selectedTrackForDetail.stageLevel}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-1">
                      {selectedTrackForDetail.title}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {selectedTrackForDetail.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedTrackForDetail(null)}
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Описание воздействия:</span>
                    <p className="text-slate-200 leading-relaxed">
                      {selectedTrackForDetail.description}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Нейро-Физиологический Фокус:</span>
                    </span>
                    <p className="text-slate-300 leading-relaxed">
                      {selectedTrackForDetail.clinicalFocus}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                    <span className="text-[10px] font-bold text-cyan-400 uppercase flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Рекомендация по Подготовке:</span>
                    </span>
                    <p className="text-slate-300 leading-relaxed">
                      {selectedTrackForDetail.preparationTip}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px] font-mono pt-1">
                    <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
                      <div className="text-slate-500 text-[9px] uppercase">Несущая</div>
                      <div className="font-bold text-white mt-0.5">{selectedTrackForDetail.baseCarrierHz} Гц</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
                      <div className="text-slate-500 text-[9px] uppercase">Бинаурал Δ</div>
                      <div className="font-bold text-cyan-300 mt-0.5">{selectedTrackForDetail.targetBeatHz} Гц</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
                      <div className="text-slate-500 text-[9px] uppercase">Награда</div>
                      <div className="font-bold text-amber-300 mt-0.5">+{selectedTrackForDetail.quantaReward} ◈</div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedTrackForDetail) {
                        window.dispatchEvent(new CustomEvent('open-hemisync-journal', {
                          detail: {
                            title: selectedTrackForDetail.title,
                            band: selectedTrackForDetail.band,
                            targetBeatHz: selectedTrackForDetail.targetBeatHz,
                            baseCarrierHz: selectedTrackForDetail.baseCarrierHz,
                            durationMinutes: selectedTrackForDetail.durationMinutes
                          }
                        }));
                      }
                      setSelectedTrackForDetail(null);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-500/30 text-indigo-300 text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <span>📓 В Нейро-Дневник</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedTrackForDetail(null)}
                      className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs font-bold"
                    >
                      Закрыть
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        startPlayback(selectedTrackForDetail);
                        setSelectedTrackForDetail(null);
                      }}
                      className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Запустить Погружение</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </AnimatePresence>

        {/* --- COMPLETION CELEBRATION MODAL --- */}
        <AnimatePresence>
          {completedCelebration && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
              <div className="relative w-full max-w-md p-6 rounded-3xl bg-slate-900 border border-emerald-500/40 shadow-2xl text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto">
                  <Sparkles className="w-7 h-7 animate-bounce" />
                </div>

                <h3 className="text-xl font-extrabold text-white">
                  Нейро-Этап Завершён!
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Вы успешно откалибровали полушария по протоколу <strong className="text-white">{completedCelebration.track.title}</strong>.
                </p>

                <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 font-mono text-sm font-bold flex items-center justify-center gap-2">
                  <Award className="w-4 h-4 text-emerald-400" />
                  <span>+{completedCelebration.quanta} Квантов Осознанности</span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-2 w-full">
                  <button
                    type="button"
                    onClick={() => {
                      if (completedCelebration) {
                        window.dispatchEvent(new CustomEvent('open-hemisync-journal', {
                          detail: {
                            title: completedCelebration.track.title,
                            band: completedCelebration.track.band,
                            targetBeatHz: completedCelebration.track.targetBeatHz,
                            baseCarrierHz: completedCelebration.track.baseCarrierHz,
                            durationMinutes: completedCelebration.track.durationMinutes
                          }
                        }));
                      }
                      setCompletedCelebration(null);
                    }}
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-lg shadow-indigo-600/30"
                  >
                    <span>📓 Записать в Нейро-Дневник (+30 ◈)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCompletedCelebration(null)}
                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
                  >
                    Интегрировать
                  </button>
                </div>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
