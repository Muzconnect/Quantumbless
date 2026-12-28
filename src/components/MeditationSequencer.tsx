import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Play, Pause, SkipForward, SkipBack, RotateCcw, Plus, 
  Trash2, Edit3, Save, Check, Sparkles, Clock, Waves, 
  Wind, Music, Smartphone, Volume2, VolumeX, Share2, 
  Download, Layers, Award, ChevronRight, Sliders, Info
} from 'lucide-react';
import { engine } from '../quantumbless';
import { hapticFeedback, HAPTIC_RESONANCE_RHYTHMS, HapticResonanceRhythmId } from '../utils/hapticFeedback';
import { HapticResonanceModal } from './HapticResonanceModal';

export type SoundscapeType = 'pink_noise' | 'cosmic_ocean' | 'tibetan_bowl' | 'shamanic_rain' | 'quantum_drift' | 'none';
export type BreathingType = 'none' | 'box_4_4_4_4' | 'relax_4_7_8' | 'coherent_0_1' | 'energize_2_1_2_1';

export interface SequenceStage {
  id: string;
  title: string;
  durationMinutes: number;
  carrierHz: number;
  beatHz: number;
  soundscape: SoundscapeType;
  breathing: BreathingType;
  notes?: string;
}

export interface MeditationSequence {
  id: string;
  title: string;
  description: string;
  category: 'sleep' | 'lucid' | 'focus' | 'reset' | 'transcendence';
  stages: SequenceStage[];
  author?: string;
  isCustom?: boolean;
}

export const SOUNDSCAPE_NAMES: Record<SoundscapeType, { name: string; icon: string }> = {
  pink_noise: { name: 'Розовый Шум (Pink Noise)', icon: '🌊' },
  cosmic_ocean: { name: 'Космический Океан', icon: '🌌' },
  tibetan_bowl: { name: 'Тибетские Поющие Чаши', icon: '🔔' },
  shamanic_rain: { name: 'Тёплый Сакральный Дождь', icon: '🌧️' },
  quantum_drift: { name: 'Квантовый Дрейф Эфира', icon: '✨' },
  none: { name: 'Без фонового шума', icon: '🔇' }
};

export const BREATHING_NAMES: Record<BreathingType, { name: string; cycle: string; desc: string }> = {
  none: { name: 'Свободное дыхание', cycle: '—', desc: 'Естественный ненавязчивый ритм' },
  box_4_4_4_4: { name: 'Квадратное (Box Breathing)', cycle: '4-4-4-4 с', desc: 'Вдох 4с · Задержка 4с · Выдох 4с · Задержка 4с' },
  relax_4_7_8: { name: 'Релаксация 4-7-8', cycle: '4-7-8 с', desc: 'Вдох 4с · Задержка 7с · Выдох 8с' },
  coherent_0_1: { name: 'Когерентное 0.10 Гц', cycle: '4-2-4-2 с', desc: 'Вдох 4с · Задержка 2с · Выдох 4с · Покой 2с (Резонанс)' },
  energize_2_1_2_1: { name: 'Энергетическое (Пранаяма)', cycle: '2-1-2-1 с', desc: 'Быстрый приток кислорода и ясности' }
};

export const DEFAULT_PRESET_SEQUENCES: MeditationSequence[] = [
  {
    id: 'seq_monroe_descent',
    title: 'Спуск Монро: Из Бета в Глубокую Дельту',
    description: 'Классический трехфазный каскад института Монро для перехода из бодрствования в Focus 10/12 и соматический дельта-покой.',
    category: 'sleep',
    stages: [
      {
        id: 'stg_1',
        title: 'Фаза 1: Заземление & Альфа-Поток',
        durationMinutes: 3,
        carrierHz: 432,
        beatHz: 10.5,
        soundscape: 'pink_noise',
        breathing: 'coherent_0_1',
        notes: 'Снятие поверхностного ментального шума, синхронизация полушарий'
      },
      {
        id: 'stg_2',
        title: 'Фаза 2: Тета-Погружение (Focus 10)',
        durationMinutes: 5,
        carrierHz: 528,
        beatHz: 5.5,
        soundscape: 'cosmic_ocean',
        breathing: 'relax_4_7_8',
        notes: 'Тело спит, разум бодрствует. Погружение в подсознание'
      },
      {
        id: 'stg_3',
        title: 'Фаза 3: Дельта-Растворение (Focus 12)',
        durationMinutes: 7,
        carrierHz: 174,
        beatHz: 2.0,
        soundscape: 'tibetan_bowl',
        breathing: 'none',
        notes: 'Глубокая клеточная регенерация и остановка внутреннего диалога'
      }
    ]
  },
  {
    id: 'seq_quantum_insight',
    title: 'Квантовое Озарение: Фокус → Гамма-Самадхи (40 Гц)',
    description: 'Интенсивная последовательность активации сверх-памяти и синаптической синхронизации коры головного мозга.',
    category: 'transcendence',
    stages: [
      {
        id: 'stg_qi_1',
        title: 'Шаг 1: Центрирование Внимания',
        durationMinutes: 3,
        carrierHz: 639,
        beatHz: 12.0,
        soundscape: 'quantum_drift',
        breathing: 'box_4_4_4_4',
        notes: 'Сбор фокуса внимания в лобной доле'
      },
      {
        id: 'stg_qi_2',
        title: 'Шаг 2: Тета-Интуитивный Мост',
        durationMinutes: 4,
        carrierHz: 741,
        beatHz: 7.0,
        soundscape: 'shamanic_rain',
        breathing: 'coherent_0_1',
        notes: 'Раскрытие нелинейных творческих решений'
      },
      {
        id: 'stg_qi_3',
        title: 'Шаг 3: Гамма-Вспышка Самадхи (40 Гц)',
        durationMinutes: 5,
        carrierHz: 963,
        beatHz: 40.0,
        soundscape: 'cosmic_ocean',
        breathing: 'none',
        notes: 'Пиковая когерентность 40 Гц, инсайт, квантовая ясность'
      }
    ]
  },
  {
    id: 'seq_quick_reset',
    title: 'Быстрая Перезагрузка Нервной Системы',
    description: 'Компактная 7-минутная программа для быстрого снятия психоэмоционального напряжения в середине дня.',
    category: 'reset',
    stages: [
      {
        id: 'stg_qr_1',
        title: 'Экспресс Релаксация 4-7-8',
        durationMinutes: 2,
        carrierHz: 432,
        beatHz: 10.5,
        soundscape: 'pink_noise',
        breathing: 'relax_4_7_8',
        notes: 'Активация блуждающего нерва'
      },
      {
        id: 'stg_qr_2',
        title: 'Тета-Покой & Восстановление',
        durationMinutes: 3,
        carrierHz: 528,
        beatHz: 6.0,
        soundscape: 'cosmic_ocean',
        breathing: 'coherent_0_1',
        notes: 'Нормализация вариабельности сердечного ритма (HRV)'
      },
      {
        id: 'stg_qr_3',
        title: 'Возвращение в Активный Поток',
        durationMinutes: 2,
        carrierHz: 852,
        beatHz: 14.0,
        soundscape: 'quantum_drift',
        breathing: 'energize_2_1_2_1',
        notes: 'Свежесть ума и готовность к действию'
      }
    ]
  }
];

const STORAGE_KEY = 'qb_meditation_sequences_v1';

export const MeditationSequencer: React.FC = () => {
  // Saved Sequences State
  const [sequences, setSequences] = useState<MeditationSequence[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_PRESET_SEQUENCES;
  });

  const [activeSequence, setActiveSequence] = useState<MeditationSequence>(DEFAULT_PRESET_SEQUENCES[0]);
  const [currentStageIndex, setCurrentStageIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [stageSecondsRemaining, setStageSecondsRemaining] = useState<number>(() => DEFAULT_PRESET_SEQUENCES[0].stages[0].durationMinutes * 60);
  const [isEditorOpen, setIsEditorOpen] = useState<boolean>(false);
  const [editingSequence, setEditingSequence] = useState<MeditationSequence | null>(null);
  const [isHapticModalOpen, setIsHapticModalOpen] = useState<boolean>(false);
  const [activeRhythmId, setActiveRhythmId] = useState<HapticResonanceRhythmId>(() => hapticFeedback.getActiveRhythmId());

  // Sound Engine Refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscLRef = useRef<OscillatorNode | null>(null);
  const oscRRef = useRef<OscillatorNode | null>(null);
  const noiseSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const timerRef = useRef<number | null>(null);

  // Active Stage Helper
  const currentStage = activeSequence.stages[currentStageIndex] || activeSequence.stages[0];

  // Save changes to localStorage
  const persistSequences = (updated: MeditationSequence[]) => {
    setSequences(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {}
  };

  // Start Sound Synthesis for Active Stage
  const startStageSound = (stage: SequenceStage) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = audioCtxRef.current || new AudioCtx();
      audioCtxRef.current = ctx;
      if (ctx.state === 'suspended') ctx.resume();

      // Master Gain
      const master = masterGainRef.current || ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.24, ctx.currentTime + 1.2);
      master.connect(ctx.destination);
      masterGainRef.current = master;

      // Stop previous oscillators if any
      if (oscLRef.current) { oscLRef.current.stop(); oscLRef.current.disconnect(); }
      if (oscRRef.current) { oscRRef.current.stop(); oscRRef.current.disconnect(); }
      if (noiseSourceRef.current) { noiseSourceRef.current.stop(); noiseSourceRef.current.disconnect(); }

      // Stereo Merger
      const merger = ctx.createChannelMerger(2);

      // Left Channel Oscillator
      const oscL = ctx.createOscillator();
      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(stage.carrierHz, ctx.currentTime);
      oscL.connect(merger, 0, 0);

      // Right Channel Oscillator
      const oscR = ctx.createOscillator();
      oscR.type = 'sine';
      oscR.frequency.setValueAtTime(stage.carrierHz + stage.beatHz, ctx.currentTime);
      oscR.connect(merger, 0, 1);

      merger.connect(master);
      oscL.start();
      oscR.start();
      oscLRef.current = oscL;
      oscRRef.current = oscR;

      // Soundscape Synthesis (Pink/Brown noise or waves)
      if (stage.soundscape !== 'none') {
        const bufferSize = ctx.sampleRate * 4;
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

        const noiseNode = ctx.createBufferSource();
        noiseNode.buffer = noiseBuffer;
        noiseNode.loop = true;

        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.08, ctx.currentTime);

        const filter = ctx.createBiquadFilter();
        filter.type = stage.soundscape === 'cosmic_ocean' ? 'bandpass' : 'lowpass';
        filter.frequency.setValueAtTime(stage.soundscape === 'cosmic_ocean' ? 320 : 600, ctx.currentTime);

        noiseNode.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(master);
        noiseNode.start();
        noiseSourceRef.current = noiseNode;
      }

      // Broadcast globally to CoherenceFieldVisualizer & Audio Layers
      window.dispatchEvent(new CustomEvent('quantum:audioStateChanged', {
        detail: {
          isPlaying: true,
          carrierHz: stage.carrierHz,
          beatHz: stage.beatHz,
          title: `${activeSequence.title} · ${stage.title}`,
          sourceModule: 'MeditationSequencer'
        }
      }));

      // Trigger Haptic Pulse for Stage Transition
      hapticFeedback.triggerPattern([70, 50, 100]);

      // Update and pulse Resonance Rhythm loop in sync with stage frequencies
      hapticFeedback.updateResonanceFrequency(stage.beatHz, stage.carrierHz);

    } catch (e) {
      console.warn('Meditation sequencer audio error', e);
    }
  };

  const stopAudio = () => {
    try {
      if (oscLRef.current) { oscLRef.current.stop(); oscLRef.current.disconnect(); oscLRef.current = null; }
      if (oscRRef.current) { oscRRef.current.stop(); oscRRef.current.disconnect(); oscRRef.current = null; }
      if (noiseSourceRef.current) { noiseSourceRef.current.stop(); noiseSourceRef.current.disconnect(); noiseSourceRef.current = null; }
      if (masterGainRef.current && audioCtxRef.current) {
        masterGainRef.current.gain.setTargetAtTime(0.001, audioCtxRef.current.currentTime, 0.2);
      }
    } catch {}
    hapticFeedback.stopResonanceRhythmLoop();
    setIsPlaying(false);
  };

  // Toggle Program Playback
  const togglePlay = () => {
    if (isPlaying) {
      stopAudio();
    } else {
      setIsPlaying(true);
      startStageSound(currentStage);
      engine.toast(`▶️ Программа «${activeSequence.title}» запущена (${currentStage.title})`);
    }
  };

  // Timer Tick & Automated Stage Advancement Loop
  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setStageSecondsRemaining(prev => {
        if (prev <= 1) {
          // Advance to next stage!
          const nextIdx = currentStageIndex + 1;
          if (nextIdx < activeSequence.stages.length) {
            setCurrentStageIndex(nextIdx);
            const nextStage = activeSequence.stages[nextIdx];
            startStageSound(nextStage);
            engine.toast(`🌀 Переход к этапу: <b>${nextStage.title}</b> (${nextStage.carrierHz} Гц / Δ${nextStage.beatHz} Гц)`);
            return nextStage.durationMinutes * 60;
          } else {
            // Sequence Finished!
            stopAudio();
            setCurrentStageIndex(0);
            engine.addQuanta(60, `Завершение программы медитации: «${activeSequence.title}»`);
            engine.triggerQuantumFlash();
            hapticFeedback.triggerPattern([120, 60, 150, 60, 200]);

            // Auto-log to NeuroModulationJournal
            try {
              const JOURNAL_STORAGE_KEY = 'quantum_neuromodulation_journal_v1';
              const existingRaw = localStorage.getItem(JOURNAL_STORAGE_KEY);
              const existingEntries = existingRaw ? JSON.parse(existingRaw) : [];
              const totalMin = activeSequence.stages.reduce((acc, s) => acc + s.durationMinutes, 0);
              const lastStage = activeSequence.stages[activeSequence.stages.length - 1];
              const newEntry = {
                id: `session_seq_${Date.now()}`,
                timestamp: Date.now(),
                sessionTitle: activeSequence.title,
                brainwaveBand: lastStage.beatHz <= 4 ? 'delta' : lastStage.beatHz <= 8 ? 'theta' : lastStage.beatHz <= 13 ? 'alpha' : 'gamma',
                targetBeatHz: lastStage.beatHz,
                baseCarrierHz: lastStage.carrierHz,
                durationMinutes: totalMin,
                immersionDepth: 9,
                mentalClarity: 9,
                somaticRelaxation: 10,
                emotionalBalance: 9,
                hypnagogicLucidity: 8,
                phenomena: ['Mind Awake / Body Asleep (Focus 10)', 'Внезапный инсайт / мета-озарение (Eureka)', 'Покалывание и тепло в ладонях/стопах'],
                subjectiveNotes: `Автоматическая программа «${activeSequence.title}» (${totalMin} мин, ${activeSequence.stages.length} этапов). Соматический покой и фазовое выравнивание.`,
                epiphanyInsight: `Глубокая фазовая синхронизация на частотах ${activeSequence.stages.map(s => `${s.carrierHz}Hz/Δ${s.beatHz}Hz`).join(' → ')}.`,
                nextSessionIntention: 'Закрепление достигнутого уровня когерентности',
                quantaAwarded: 60
              };
              localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify([newEntry, ...existingEntries]));
              window.dispatchEvent(new CustomEvent('quantum:journalEntryAdded', { detail: newEntry }));
            } catch {}

            engine.toast(`🏆 <b>Программа Завершена!</b> «${activeSequence.title}» зафиксирована в дневнике (+60 ◈)`);
            return activeSequence.stages[0].durationMinutes * 60;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, currentStageIndex, activeSequence]);

  // Jump to specific stage
  const selectStage = (index: number) => {
    if (index >= 0 && index < activeSequence.stages.length) {
      setCurrentStageIndex(index);
      const stage = activeSequence.stages[index];
      setStageSecondsRemaining(stage.durationMinutes * 60);
      if (isPlaying) {
        startStageSound(stage);
      }
    }
  };

  // Select sequence
  const handleSelectSequence = (seq: MeditationSequence) => {
    stopAudio();
    setActiveSequence(seq);
    setCurrentStageIndex(0);
    setStageSecondsRemaining(seq.stages[0].durationMinutes * 60);
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopAudio();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Format mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Total Duration Calculation
  const totalSequenceDurationMin = useMemo(() => {
    return activeSequence.stages.reduce((acc, stg) => acc + stg.durationMinutes, 0);
  }, [activeSequence]);

  // Handle Custom Sequence Creation
  const handleCreateNewSequence = () => {
    const newSeq: MeditationSequence = {
      id: `custom_seq_${Date.now()}`,
      title: 'Моя Квантовая Программа',
      description: 'Пользовательская цепочка сакральных частот и дыхательных циклов.',
      category: 'focus',
      isCustom: true,
      stages: [
        {
          id: `stg_new_1`,
          title: 'Фаза 1: Вход в поток',
          durationMinutes: 4,
          carrierHz: 432,
          beatHz: 10.5,
          soundscape: 'pink_noise',
          breathing: 'coherent_0_1',
          notes: 'Гармонизация биополя'
        },
        {
          id: `stg_new_2`,
          title: 'Фаза 2: Квантовое погружение',
          durationMinutes: 6,
          carrierHz: 528,
          beatHz: 5.5,
          soundscape: 'cosmic_ocean',
          breathing: 'relax_4_7_8',
          notes: 'Глубокий резонанс'
        }
      ]
    };
    setEditingSequence(newSeq);
    setIsEditorOpen(true);
  };

  const handleSaveEditedSequence = (seq: MeditationSequence) => {
    const existingIndex = sequences.findIndex(s => s.id === seq.id);
    let updated: MeditationSequence[];
    if (existingIndex >= 0) {
      updated = sequences.map(s => s.id === seq.id ? seq : s);
    } else {
      updated = [...sequences, seq];
    }
    persistSequences(updated);
    setActiveSequence(seq);
    setIsEditorOpen(false);
    setEditingSequence(null);
    engine.toast(`💾 Программа «${seq.title}» сохранена`);
  };

  return (
    <section id="meditationSequencerSection" className="relative px-3 sm:px-6 py-6 max-w-7xl mx-auto text-slate-100">
      <div className="rounded-2xl sm:rounded-3xl bg-slate-950/90 border border-slate-800 backdrop-blur-xl shadow-2xl p-4 sm:p-7 space-y-6 overflow-hidden">
        
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-bold uppercase">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                <span>Automated Meditation Sequencer</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-purple-950 border border-purple-500/40 text-purple-300 font-bold uppercase">
                Цепочки Частот & Дыхания
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-emerald-950 border border-emerald-500/40 text-emerald-300">
                Автоматический Тайминг
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2 pt-0.5">
              <span>Программы Медитации & Автоматические Цепочки</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-3xl leading-relaxed">
              Создавайте и запускайте непрерывные многоэтапные медитативные программы, автоматически переключающие бинауральные частоты, сакральные звуковые ландшафты и упражнения дыхания.
            </p>
          </div>

          {/* Master Program Player Action */}
          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => setIsHapticModalOpen(true)}
              className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-rose-500/40 text-xs font-mono font-bold flex items-center gap-2 text-rose-300 transition cursor-pointer shadow-sm shadow-rose-950/20"
              title="Открыть библиотеку тактильных ритмов резонанса (Vibration API)"
            >
              <Smartphone className={`w-4 h-4 ${hapticFeedback.getIsRhythmLoopEnabled() ? 'text-rose-400 animate-pulse' : 'text-slate-400'}`} />
              <span className="hidden sm:inline">Ритмы Резонанса</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-950/80 border border-rose-500/40 text-rose-300 font-bold">
                {HAPTIC_RESONANCE_RHYTHMS[activeRhythmId]?.name.split(' ')[0]}
              </span>
            </button>

            <button
              onClick={handleCreateNewSequence}
              className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono font-bold flex items-center gap-1.5 text-slate-200 transition cursor-pointer"
            >
              <Plus className="w-4 h-4 text-cyan-400" />
              <span>Создать Программу</span>
            </button>

            <button
              onClick={togglePlay}
              className={`px-5 py-2.5 rounded-xl font-bold font-mono text-xs flex items-center gap-2 transition-all shadow-lg cursor-pointer ${
                isPlaying
                  ? 'bg-rose-500 text-white shadow-rose-950/80'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-cyan-950/80 hover:brightness-110'
              }`}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-slate-950" />}
              <span>{isPlaying ? 'Пауза Программы' : 'Запустить Программу'}</span>
            </button>
          </div>
        </div>

        {/* --- 1. SEQUENCE SELECTOR TABS --- */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {sequences.map(seq => (
            <button
              key={seq.id}
              onClick={() => handleSelectSequence(seq)}
              className={`px-3.5 py-2 rounded-xl text-xs font-mono transition whitespace-nowrap cursor-pointer flex items-center gap-2 border ${
                activeSequence.id === seq.id
                  ? 'bg-slate-800 text-white border-cyan-400/50 shadow-md shadow-cyan-950/40 font-bold'
                  : 'bg-slate-900/70 text-slate-400 border-slate-800/80 hover:text-white'
              }`}
            >
              <span>{seq.title}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-950 text-slate-400">
                {seq.stages.reduce((acc, s) => acc + s.durationMinutes, 0)}м
              </span>
            </button>
          ))}
        </div>

        {/* --- 2. ACTIVE SEQUENCE HUD & TIMELINE STAGES --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          
          {/* Left: Active Stage Live HUD (5 Cols) */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 space-y-4 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>ТЕКУЩИЙ ЭТАП:</span>
                <span className="text-cyan-400 font-bold">
                  {currentStageIndex + 1} из {activeSequence.stages.length}
                </span>
              </div>
              <h3 className="text-lg font-black text-white">{currentStage.title}</h3>
              <p className="text-xs text-slate-400">{currentStage.notes || activeSequence.description}</p>
            </div>

            {/* Countdown Clock */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono text-slate-400 uppercase">Осталось на этапе:</div>
                <div className="text-3xl font-black font-mono text-cyan-300 mt-0.5">
                  {formatTime(stageSecondsRemaining)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Всего в программе:</div>
                <div className="text-sm font-mono text-slate-300 font-bold mt-1">
                  {totalSequenceDurationMin}:00 мин
                </div>
              </div>
            </div>

            {/* Stage Attributes */}
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-amber-400 flex items-center gap-1">
                  <Waves className="w-3 h-3" />
                  <span>ЧАСТОТЫ</span>
                </div>
                <div className="font-bold text-white mt-1">
                  {currentStage.carrierHz} Гц · Δ{currentStage.beatHz} Гц
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-cyan-400 flex items-center gap-1">
                  <Wind className="w-3 h-3" />
                  <span>ДЫХАНИЕ</span>
                </div>
                <div className="font-bold text-white mt-1 truncate">
                  {BREATHING_NAMES[currentStage.breathing].name.split(' ')[0]}
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 col-span-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <span className="text-base">{SOUNDSCAPE_NAMES[currentStage.soundscape].icon}</span>
                  <span>Фон: {SOUNDSCAPE_NAMES[currentStage.soundscape].name}</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-bold uppercase">Активен</span>
              </div>

              {/* Haptic Resonance Rhythm Trigger Row */}
              <div 
                onClick={() => setIsHapticModalOpen(true)}
                className="p-2.5 rounded-xl bg-slate-950 border border-rose-500/30 col-span-2 flex items-center justify-between cursor-pointer hover:border-rose-400/60 transition group"
                title="Настроить тактильный ритм вибрации для этой частоты"
              >
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="text-base">{HAPTIC_RESONANCE_RHYTHMS[activeRhythmId]?.icon}</span>
                  <div className="text-xs">
                    <span className="text-slate-400 text-[10px] block font-mono">ТАКТИЛЬНЫЙ РИТМ (HAPTIC):</span>
                    <span className="font-bold text-white group-hover:text-rose-300 transition">
                      {HAPTIC_RESONANCE_RHYTHMS[activeRhythmId]?.name}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                    hapticFeedback.getIsRhythmLoopEnabled()
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}>
                    {hapticFeedback.getIsRhythmLoopEnabled() ? 'Пульсация ВКЛ' : 'Выбрать'}
                  </span>
                </div>
              </div>
            </div>

            {/* Stepper Controls */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
              <button
                onClick={() => selectStage(Math.max(0, currentStageIndex - 1))}
                disabled={currentStageIndex === 0}
                className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono disabled:opacity-30 cursor-pointer flex items-center gap-1"
              >
                <SkipBack className="w-3.5 h-3.5" />
                <span>Назад</span>
              </button>

              <button
                onClick={() => setStageSecondsRemaining(currentStage.durationMinutes * 60)}
                className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
                title="Сбросить таймер этапа"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => selectStage(Math.min(activeSequence.stages.length - 1, currentStageIndex + 1))}
                disabled={currentStageIndex === activeSequence.stages.length - 1}
                className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono disabled:opacity-30 cursor-pointer flex items-center gap-1"
              >
                <span>Далее</span>
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right: Sequential Stages Timeline Flow (7 Cols) */}
          <div className="lg:col-span-7 space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>ПОСЛЕДОВАТЕЛЬНОСТЬ ЭТАПОВ:</span>
                <span>Награда за прохождение: <strong className="text-amber-300 font-bold">+60 ◈</strong></span>
              </div>

              {activeSequence.stages.map((stage, idx) => {
                const isCurrent = idx === currentStageIndex;
                const isDone = idx < currentStageIndex;
                return (
                  <div
                    key={stage.id}
                    onClick={() => selectStage(idx)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isCurrent
                        ? 'bg-slate-800/90 border-cyan-400 shadow-md shadow-cyan-950/30'
                        : isDone
                        ? 'bg-slate-900/60 border-emerald-500/30 text-slate-400'
                        : 'bg-slate-950/70 border-slate-800/80 hover:bg-slate-900/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono font-bold text-xs shrink-0 ${
                        isCurrent
                          ? 'bg-cyan-500 text-slate-950'
                          : isDone
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {isDone ? <Check className="w-3.5 h-3.5" /> : idx + 1}
                      </div>

                      <div>
                        <div className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                          <span>{stage.title}</span>
                          {isCurrent && isPlaying && (
                            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                          {stage.carrierHz} Гц · Δ{stage.beatHz} Гц · {SOUNDSCAPE_NAMES[stage.soundscape].name.split(' ')[0]} · {BREATHING_NAMES[stage.breathing].name.split(' ')[0]}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs font-mono font-bold text-slate-200">
                        {stage.durationMinutes} мин
                      </div>
                      <div className="text-[10px] font-mono text-cyan-400">
                        {isCurrent ? (isPlaying ? 'Играет' : 'Выбран') : isDone ? 'Пройден' : 'В очереди'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Custom Sequence Action Footnote */}
            <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Авто-синхронизация с CoherenceFieldVisualizer & HemiSyncEngine</span>
              </span>
              {activeSequence.isCustom && (
                <button
                  onClick={() => {
                    const filtered = sequences.filter(s => s.id !== activeSequence.id);
                    persistSequences(filtered);
                    setActiveSequence(filtered[0] || DEFAULT_PRESET_SEQUENCES[0]);
                    engine.toast('🗑️ Пользовательская программа удалена');
                  }}
                  className="text-rose-400 hover:text-rose-300 transition text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Удалить</span>
                </button>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* --- 3. CUSTOM SEQUENCE BUILDER MODAL --- */}
      {isEditorOpen && editingSequence && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-2xl w-full bg-slate-900 border border-slate-700 rounded-3xl p-5 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>Конструктор Программы Медитации</span>
              </h3>
              <button
                onClick={() => { setIsEditorOpen(false); setEditingSequence(null); }}
                className="text-slate-400 hover:text-white font-mono text-xs cursor-pointer"
              >
                ✕ Закрыть
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-mono text-slate-400">Название Программы:</label>
                <input
                  type="text"
                  value={editingSequence.title}
                  onChange={e => setEditingSequence({ ...editingSequence, title: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-xs focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-xs font-mono text-slate-400">Описание намерения:</label>
                <input
                  type="text"
                  value={editingSequence.description}
                  onChange={e => setEditingSequence({ ...editingSequence, description: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 font-mono text-xs focus:outline-none focus:border-cyan-400"
                />
              </div>

              {/* Stages List in Editor */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs font-mono text-slate-300">
                  <span>Этапы программы ({editingSequence.stages.length}):</span>
                  <button
                    onClick={() => {
                      const newStage: SequenceStage = {
                        id: `stg_ed_${Date.now()}`,
                        title: `Этап ${editingSequence.stages.length + 1}`,
                        durationMinutes: 4,
                        carrierHz: 432,
                        beatHz: 7.83,
                        soundscape: 'pink_noise',
                        breathing: 'coherent_0_1'
                      };
                      setEditingSequence({
                        ...editingSequence,
                        stages: [...editingSequence.stages, newStage]
                      });
                    }}
                    className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[11px] font-mono cursor-pointer"
                  >
                    + Добавить этап
                  </button>
                </div>

                {editingSequence.stages.map((stg, i) => (
                  <div key={stg.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs font-mono">
                    <div className="flex items-center justify-between">
                      <span className="text-cyan-400 font-bold">Этап #{i + 1}</span>
                      {editingSequence.stages.length > 1 && (
                        <button
                          onClick={() => {
                            setEditingSequence({
                              ...editingSequence,
                              stages: editingSequence.stages.filter((_, idx) => idx !== i)
                            });
                          }}
                          className="text-rose-400 hover:text-rose-300 text-[10px] cursor-pointer"
                        >
                          Удалить
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-500">Минут:</span>
                        <input
                          type="number"
                          min="1"
                          max="60"
                          value={stg.durationMinutes}
                          onChange={e => {
                            const val = Number(e.target.value) || 1;
                            const updatedStages = [...editingSequence.stages];
                            updatedStages[i].durationMinutes = val;
                            setEditingSequence({ ...editingSequence, stages: updatedStages });
                          }}
                          className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-white"
                        />
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-500">Несущая (Гц):</span>
                        <input
                          type="number"
                          value={stg.carrierHz}
                          onChange={e => {
                            const val = Number(e.target.value) || 432;
                            const updatedStages = [...editingSequence.stages];
                            updatedStages[i].carrierHz = val;
                            setEditingSequence({ ...editingSequence, stages: updatedStages });
                          }}
                          className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-white"
                        />
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-500">Биение Δf (Гц):</span>
                        <input
                          type="number"
                          step="0.5"
                          value={stg.beatHz}
                          onChange={e => {
                            const val = Number(e.target.value) || 10.5;
                            const updatedStages = [...editingSequence.stages];
                            updatedStages[i].beatHz = val;
                            setEditingSequence({ ...editingSequence, stages: updatedStages });
                          }}
                          className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-white"
                        />
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-500">Дыхание:</span>
                        <select
                          value={stg.breathing}
                          onChange={e => {
                            const updatedStages = [...editingSequence.stages];
                            updatedStages[i].breathing = e.target.value as BreathingType;
                            setEditingSequence({ ...editingSequence, stages: updatedStages });
                          }}
                          className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 cursor-pointer text-[10px]"
                        >
                          <option value="none">Свободное</option>
                          <option value="coherent_0_1">0.1 Гц Резонанс</option>
                          <option value="relax_4_7_8">4-7-8</option>
                          <option value="box_4_4_4_4">Квадрат 4-4-4-4</option>
                          <option value="energize_2_1_2_1">2-1-2-1</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                onClick={() => { setIsEditorOpen(false); setEditingSequence(null); }}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-mono text-xs cursor-pointer"
              >
                Отмена
              </button>

              <button
                onClick={() => handleSaveEditedSequence(editingSequence)}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold font-mono text-xs shadow-lg cursor-pointer"
              >
                Сохранить Программу
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- 4. HAPTIC RESONANCE RHYTHMS LIBRARY MODAL --- */}
      <HapticResonanceModal
        isOpen={isHapticModalOpen}
        onClose={() => {
          setIsHapticModalOpen(false);
          setActiveRhythmId(hapticFeedback.getActiveRhythmId());
        }}
        currentBeatHz={currentStage.beatHz}
        currentCarrierHz={currentStage.carrierHz}
      />

    </section>
  );
};
export default MeditationSequencer;
