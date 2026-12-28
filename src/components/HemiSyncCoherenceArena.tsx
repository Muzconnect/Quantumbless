import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Radio, Globe, Zap, Sparkles, Volume2, VolumeX, 
  Play, Pause, Clock, Share2, Copy, Check, Shield, Flame, 
  Award, ArrowRight, Heart, Brain, Waves, RefreshCw, Send,
  PlusCircle, LogIn, Lock, Unlock, Eye, Sparkle
} from 'lucide-react';
import { engine } from '../quantumbless';
import { PlanetaryResonanceMap } from './hemisync/PlanetaryResonanceMap';
import { SolarWeatherAndCalendar } from './hemisync/SolarWeatherAndCalendar';
import { HarmonicChantingCircle } from './hemisync/HarmonicChantingCircle';
import { ThemedIntentionRooms } from './hemisync/ThemedIntentionRooms';

export type FrequencyBandId = 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma' | 'epsilon_lambda';

export interface FrequencyBandInfo {
  id: FrequencyBandId;
  name: string;
  nameRu: string;
  rangeHz: string;
  defaultBeatHz: number;
  defaultCarrierHz: number;
  color: string;
  bgGradient: string;
  stateDescription: string;
  idealFor: string;
  baseGlobalParticipants: number;
  coherencePercent: number;
}

export interface SynchronizedSession {
  id: string;
  code: string;
  title: string;
  hostName: string;
  hostAvatar: string;
  bandId: FrequencyBandId;
  targetBeatHz: number;
  carrierHz: number;
  startTimeUtc: number; // timestamp in ms
  durationMinutes: number;
  status: 'waiting' | 'in_progress' | 'completed';
  participantsCount: number;
  isPrivate: boolean;
  intention: string;
  participantsList: {
    id: string;
    name: string;
    avatar: string;
    region: string;
    coherence: number;
    isLocalUser?: boolean;
  }[];
}

export interface IntentionMessage {
  id: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  timestamp: string;
  resonanceTier?: string;
}

const FREQUENCY_BANDS: FrequencyBandInfo[] = [
  {
    id: 'delta',
    name: 'Delta Somatic Void',
    nameRu: 'Дельта-Регенерация',
    rangeHz: '0.5 — 4.0 Гц',
    defaultBeatHz: 2.5,
    defaultCarrierHz: 216,
    color: '#818cf8',
    bgGradient: 'from-indigo-950/60 to-slate-950',
    stateDescription: 'Глубокий сон без сновидений, выброс гормона роста, восстановление ДНК.',
    idealFor: 'Клеточная регенерация, глубинное исцеление нервной системы.',
    baseGlobalParticipants: 2410,
    coherencePercent: 97.8
  },
  {
    id: 'theta',
    name: 'Theta Focus 10/12',
    nameRu: 'Тета-Поле Focus 10',
    rangeHz: '4.0 — 7.5 Гц',
    defaultBeatHz: 4.5,
    defaultCarrierHz: 432,
    color: '#34d399',
    bgGradient: 'from-emerald-950/60 to-slate-950',
    stateDescription: 'Mind Awake / Body Asleep (состояние Монро), гипнагогия, доступ к подсознанию.',
    idealFor: 'Внетелисный опыт, астральная навигация, интуитивные инсайты.',
    baseGlobalParticipants: 4890,
    coherencePercent: 98.9
  },
  {
    id: 'alpha',
    name: 'Alpha Hemisphere Synchro',
    nameRu: 'Альфа-Синхронизация',
    rangeHz: '8.0 — 12.0 Гц',
    defaultBeatHz: 10.0,
    defaultCarrierHz: 528,
    color: '#38bdf8',
    bgGradient: 'from-sky-950/60 to-slate-950',
    stateDescription: 'Гармония правого и левого полушарий, поток озарения, спокойная осознанность.',
    idealFor: 'Творческий синтез, супер-обучение, эмоциональное выравнивание.',
    baseGlobalParticipants: 3940,
    coherencePercent: 98.4
  },
  {
    id: 'beta',
    name: 'Beta High Coherence',
    nameRu: 'Бета-Гиперконцентрация',
    rangeHz: '13.0 — 30.0 Гц',
    defaultBeatHz: 16.0,
    defaultCarrierHz: 432,
    color: '#fbbf24',
    bgGradient: 'from-amber-950/60 to-slate-950',
    stateDescription: 'Высокая ясность мышления, анализ данных без тревожности и выгорания.',
    idealFor: 'Интеллектуальный штурм, решение квантовых уравнений, спорт.',
    baseGlobalParticipants: 1120,
    coherencePercent: 96.2
  },
  {
    id: 'gamma',
    name: 'Gamma 40Hz Samadhi',
    nameRu: 'Гамма 40 Гц Самадхи',
    rangeHz: '30.0 — 100.0 Гц',
    defaultBeatHz: 40.0,
    defaultCarrierHz: 639,
    color: '#c084fc',
    bgGradient: 'from-purple-950/60 to-slate-950',
    stateDescription: 'Сверхсознание, моментальное связывание разнородных стимулов, единство с Полем.',
    idealFor: 'Мистический трансцендентный опыт, пиковая производительность мозга.',
    baseGlobalParticipants: 1850,
    coherencePercent: 99.4
  },
  {
    id: 'epsilon_lambda',
    name: 'Epsilon & Lambda Singularity',
    nameRu: 'Эпсилон / Ламбда Портал',
    rangeHz: '< 0.5 Гц / > 100 Гц',
    defaultBeatHz: 0.3,
    defaultCarrierHz: 963,
    color: '#f43f5e',
    bgGradient: 'from-rose-950/60 to-slate-950',
    stateDescription: 'Сверхмедленные модуляции, несущие ультра-быстрые квантовые всплески Ламбда.',
    idealFor: 'Глубокая шаманская интеграция, недуальное восприятие пустоты.',
    baseGlobalParticipants: 610,
    coherencePercent: 99.1
  }
];

const INITIAL_SESSIONS: SynchronizedSession[] = [
  {
    id: 'session_monroe_focus10',
    code: 'FOCUS-10-ALPHA',
    title: 'Планетарный Круг Focus 10: Mind Awake / Body Asleep',
    hostName: 'Институт Монро Резонанс',
    hostAvatar: '🌌',
    bandId: 'theta',
    targetBeatHz: 4.5,
    carrierHz: 432,
    startTimeUtc: Date.now() - 1000 * 60 * 4, // 4 mins ago
    durationMinutes: 20,
    status: 'in_progress',
    participantsCount: 342,
    isPrivate: false,
    intention: 'Коллективное растворение телесных блоков и стабилизация фазы глубокого тета-бодрствования.',
    participantsList: [
      { id: 'p1', name: 'Орион В.', avatar: '⚡', region: 'Женева (ЦЕРН)', coherence: 99.2 },
      { id: 'p2', name: 'Елена С.', avatar: '🌿', region: 'Алтай (Белуха)', coherence: 98.7 },
      { id: 'p3', name: 'Кэнсиро М.', avatar: '⛩️', region: 'Киото (Фусими)', coherence: 99.5 },
      { id: 'p4', name: 'Дэвид К.', avatar: '🔮', region: 'Седона', coherence: 98.1 },
      { id: 'p5', name: 'София Л.', avatar: '✨', region: 'Осло', coherence: 97.9 }
    ]
  },
  {
    id: 'session_gamma_samadhi',
    code: 'SAMADHI-40HZ',
    title: 'Гамма 40 Гц: Коллективный Синтез Сверхсознания',
    hostName: 'Квантовая Лаборатория 40Hz',
    hostAvatar: '🔮',
    bandId: 'gamma',
    targetBeatHz: 40.0,
    carrierHz: 639,
    startTimeUtc: Date.now() + 1000 * 60 * 2, // in 2 minutes
    durationMinutes: 15,
    status: 'waiting',
    participantsCount: 184,
    isPrivate: false,
    intention: 'Синхронизация частоты 40 Гц во всех полушариях для мгновенного квантового прозрения.',
    participantsList: [
      { id: 'p6', name: 'Алексей Д.', avatar: '🧬', region: 'Санкт-Петербург', coherence: 99.0 },
      { id: 'p7', name: 'Мириам Б.', avatar: '🕊️', region: 'Иерусалим', coherence: 98.8 },
      { id: 'p8', name: 'Такаши О.', avatar: '🌊', region: 'Токио', coherence: 99.6 }
    ]
  },
  {
    id: 'session_heart_solfeggio',
    code: 'HEART-528-SYNC',
    title: '528 Гц Резонанс Сердца: Глобальная Волна Гармонии',
    hostName: 'Хранители Частоты',
    hostAvatar: '💚',
    bandId: 'alpha',
    targetBeatHz: 8.0,
    carrierHz: 528,
    startTimeUtc: Date.now() + 1000 * 60 * 6, // in 6 minutes
    durationMinutes: 30,
    status: 'waiting',
    participantsCount: 512,
    isPrivate: false,
    intention: 'Эманация когерентного электромагнитного поля сердца на частоте исцеления 528 Гц.',
    participantsList: [
      { id: 'p9', name: 'Анастасия К.', avatar: '🌸', region: 'Байкал', coherence: 99.4 },
      { id: 'p10', name: 'Майкл Р.', avatar: '☀️', region: 'Гавайи', coherence: 97.6 },
      { id: 'p11', name: 'Габриэла М.', avatar: '🌺', region: 'Бали', coherence: 98.9 }
    ]
  }
];

const INITIAL_MESSAGES: IntentionMessage[] = [
  { id: 'm1', senderName: 'Кэнсиро М.', senderAvatar: '⛩️', text: 'Частота стабильна. Полушария входят в когерентность.', timestamp: '10:42', resonanceTier: 'Ур. 5 Мастер' },
  { id: 'm2', senderName: 'Елена С.', senderAvatar: '🌿', text: 'Ощущаю тепло в анахате и лёгкое парение. Мы все едины.', timestamp: '10:43', resonanceTier: 'Ур. 4 Гамма' },
  { id: 'm3', senderName: 'Орион В.', senderAvatar: '⚡', text: 'Посылаю импульс поддержки всем операторам круга! ◈', timestamp: '10:44', resonanceTier: 'Ур. 6 Архитектор' }
];

const STORAGE_SESSIONS_KEY = 'quantum_hemisync_arena_sessions_v1';
const BROADCAST_CHANNEL_NAME = 'quantum_hemisync_coherence_arena';

export const HemiSyncCoherenceArena: React.FC = () => {
  // Navigation tabs: 'radar' | 'chambers' | 'create' | 'planetary_map' | 'solar_calendar' | 'chanting_circle' | 'themed_rooms'
  const [activeTab, setActiveTab] = useState<'radar' | 'chambers' | 'create' | 'planetary_map' | 'solar_calendar' | 'chanting_circle' | 'themed_rooms'>('radar');
  const [selectedBandFilter, setSelectedBandFilter] = useState<FrequencyBandId | 'all'>('all');

  // Multi-user sessions state
  const [sessions, setSessions] = useState<SynchronizedSession[]>(() => {
    try {
      const cached = localStorage.getItem(STORAGE_SESSIONS_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_SESSIONS;
  });

  // Current active chamber user is inside
  const [activeChamber, setActiveChamber] = useState<SynchronizedSession | null>(null);

  // Live chamber player & audio state
  const [isChamberAudioPlaying, setIsChamberAudioPlaying] = useState(false);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [masterVolume, setMasterVolume] = useState(0.5);
  const [chamberElapsedSeconds, setChamberElapsedSeconds] = useState(0);
  const [liveCoherence, setLiveCoherence] = useState(98.4);
  const [messages, setMessages] = useState<IntentionMessage[]>(INITIAL_MESSAGES);
  const [inputMessage, setInputMessage] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [pulseRipples, setPulseRipples] = useState<{ id: number; x: number; y: number; color: string }[]>([]);

  // Create session form state
  const [formTitle, setFormTitle] = useState('Focus 10: Групповое Вхождение в Фазу');
  const [formBand, setFormBand] = useState<FrequencyBandId>('theta');
  const [formBeatHz, setFormBeatHz] = useState(4.5);
  const [formCarrierHz, setFormCarrierHz] = useState(432);
  const [formStartDelay, setFormStartDelay] = useState(15); // seconds (15s, 60s, 180s)
  const [formDuration, setFormDuration] = useState(15); // minutes
  const [formIntention, setFormIntention] = useState('Глубокая синхронизация полушарий, гармония ума и осознание квантового поля.');
  const [formIsPrivate, setFormIsPrivate] = useState(false);

  // Join by code state
  const [joinCodeInput, setJoinCodeInput] = useState('');

  // Celebration upon chamber completion
  const [completionCelebration, setCompletionCelebration] = useState<{ session: SynchronizedSession; xp: number; quanta: number } | null>(null);

  // Global live counts with organic oscillation
  const [globalOperatorsCount, setGlobalOperatorsCount] = useState(14820);
  const [globalFieldCoherence, setGlobalFieldCoherence] = useState(98.7);

  // Audio nodes refs for binaural synthesis
  const audioCtxRef = useRef<AudioContext | null>(null);
  const leftOscRef = useRef<OscillatorNode | null>(null);
  const rightOscRef = useRef<OscillatorNode | null>(null);
  const noiseNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const noiseGainRef = useRef<GainNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);

  // Save sessions to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(sessions));
    } catch {
      // ignore
    }
  }, [sessions]);

  // Setup BroadcastChannel for real-time multi-tab synchronization
  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        const channel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        broadcastChannelRef.current = channel;

        channel.onmessage = (event) => {
          const { type, payload } = event.data;
          if (type === 'NEW_SESSION') {
            setSessions(prev => [payload, ...prev.filter(s => s.id !== payload.id)]);
          } else if (type === 'JOIN_SESSION') {
            setSessions(prev => prev.map(s => {
              if (s.id === payload.sessionId) {
                return {
                  ...s,
                  participantsCount: s.participantsCount + 1,
                  participantsList: [payload.participant, ...s.participantsList]
                };
              }
              return s;
            }));
          } else if (type === 'SEND_PULSE') {
            triggerCoherenceVisualRipple(payload.color || '#38bdf8');
            setMessages(prev => [payload.message, ...prev]);
            try {
              engine.playTone(639, 0.4, 'sine');
            } catch {
              // ignore
            }
          }
        };
      }
    } catch {
      // BroadcastChannel fallback
    }

    return () => {
      if (broadcastChannelRef.current) {
        broadcastChannelRef.current.close();
      }
    };
  }, []);

  // Global counts timer with subtle lifelike micro-fluctuations
  useEffect(() => {
    const timer = setInterval(() => {
      setGlobalOperatorsCount(prev => prev + Math.floor(Math.random() * 5 - 2));
      setGlobalFieldCoherence(prev => Number((98.5 + Math.sin(Date.now() / 15000) * 0.9).toFixed(1)));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Audio Context initialization helper
  const initAudio = () => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtxClass) {
        audioCtxRef.current = new AudioCtxClass();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
  };

  // Generate pink noise buffer for soft soothing ocean bed
  const createPinkNoiseBuffer = (ctx: AudioContext): AudioBuffer => {
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);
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
    return buffer;
  };

  // Start binaural beat generator synchronized to active chamber
  const startChamberAudio = (chamber: SynchronizedSession) => {
    initAudio();
    const ctx = audioCtxRef.current;
    if (!ctx) return;

    stopChamberAudio();

    const carrier = chamber.carrierHz;
    const beat = chamber.targetBeatHz;
    const leftFreq = carrier - beat / 2;
    const rightFreq = carrier + beat / 2;

    // Master gain
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(isAudioMuted ? 0.0001 : masterVolume * 0.35, ctx.currentTime);
    masterGain.connect(ctx.destination);
    masterGainRef.current = masterGain;

    // Left Ear Channel (Pan -1)
    const leftPanner = ctx.createStereoPanner();
    leftPanner.pan.value = -1;
    const leftOsc = ctx.createOscillator();
    leftOsc.type = 'sine';
    leftOsc.frequency.setValueAtTime(leftFreq, ctx.currentTime);
    leftOsc.connect(leftPanner);
    leftPanner.connect(masterGain);
    leftOsc.start();
    leftOscRef.current = leftOsc;

    // Right Ear Channel (Pan +1)
    const rightPanner = ctx.createStereoPanner();
    rightPanner.pan.value = 1;
    const rightOsc = ctx.createOscillator();
    rightOsc.type = 'sine';
    rightOsc.frequency.setValueAtTime(rightFreq, ctx.currentTime);
    rightOsc.connect(rightPanner);
    rightPanner.connect(masterGain);
    rightOsc.start();
    rightOscRef.current = rightOsc;

    // Gentle Pink Noise background
    try {
      const noiseBuffer = createPinkNoiseBuffer(ctx);
      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.08, ctx.currentTime);
      noiseGainRef.current = noiseGain;

      // Lowpass filter for warm velvety texture
      const lowpass = ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(480, ctx.currentTime);

      noiseSource.connect(lowpass);
      lowpass.connect(noiseGain);
      noiseGain.connect(masterGain);

      noiseSource.start();
      noiseNodeRef.current = noiseSource;
    } catch {
      // ignore
    }

    setIsChamberAudioPlaying(true);

    try {
      window.dispatchEvent(new CustomEvent('quantum:audioStateChanged', {
        detail: {
          isPlaying: true,
          sourceModule: 'Арена Когерентности',
          sourceSectionId: '#hemiSyncCoherenceArenaSection',
          title: chamber.title,
          carrierHz: chamber.carrierHz,
          beatHz: chamber.targetBeatHz,
          bandName: chamber.bandId.toUpperCase()
        }
      }));
    } catch {
      // ignore
    }
  };

  // Stop chamber audio
  const stopChamberAudio = () => {
    if (leftOscRef.current) {
      try {
        leftOscRef.current.stop();
        leftOscRef.current.disconnect();
      } catch { /* ignore */ }
      leftOscRef.current = null;
    }
    if (rightOscRef.current) {
      try {
        rightOscRef.current.stop();
        rightOscRef.current.disconnect();
      } catch { /* ignore */ }
      rightOscRef.current = null;
    }
    if (noiseNodeRef.current) {
      try {
        noiseNodeRef.current.stop();
        noiseNodeRef.current.disconnect();
      } catch { /* ignore */ }
      noiseNodeRef.current = null;
    }
    setIsChamberAudioPlaying(false);

    try {
      window.dispatchEvent(new CustomEvent('quantum:audioStateChanged', {
        detail: { isPlaying: false }
      }));
    } catch {
      // ignore
    }
  };

  // Volume / Mute updates
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      masterGainRef.current.gain.setTargetAtTime(isAudioMuted ? 0.0001 : masterVolume * 0.35, now, 0.1);
    }
  }, [isAudioMuted, masterVolume]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      stopChamberAudio();
      if (audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        audioCtxRef.current = null;
        if (ctx.state !== 'closed') {
          ctx.close().catch(() => {});
        }
      }
    };
  }, []);

  // Chamber active session clock (synchronized to UTC start time)
  useEffect(() => {
    if (!activeChamber) return;

    const timer = setInterval(() => {
      const now = Date.now();
      const diffMs = now - activeChamber.startTimeUtc;
      
      if (diffMs < 0) {
        // Still in countdown to start
        setChamberElapsedSeconds(Math.floor(diffMs / 1000));
      } else {
        const elapsed = Math.floor(diffMs / 1000);
        setChamberElapsedSeconds(elapsed);

        // Check if session completed
        const totalDurationSec = activeChamber.durationMinutes * 60;
        if (elapsed >= totalDurationSec && activeChamber.status !== 'completed') {
          handleChamberCompleted(activeChamber);
        }
      }

      // Micro-fluctuation of live chamber coherence
      setLiveCoherence(prev => Number((98.6 + Math.sin(Date.now() / 8000) * 0.8).toFixed(1)));
    }, 1000);

    return () => clearInterval(timer);
  }, [activeChamber]);

  // Handle Chamber Completion
  const handleChamberCompleted = (chamber: SynchronizedSession) => {
    stopChamberAudio();
    const xpEarned = chamber.durationMinutes * 25;
    const quantaEarned = chamber.durationMinutes * 8;

    engine.addQuanta(quantaEarned, `Завершена коллективная сессия: ${chamber.title}`);
    try {
      engine.playTone(528, 0.8, 'triangle');
    } catch {
      // ignore
    }

    // Dispatch event to Streak Tracker
    try {
      window.dispatchEvent(new CustomEvent('hemisync-session-completed', {
        detail: {
          trackId: chamber.id,
          band: chamber.bandId,
          durationMinutes: chamber.durationMinutes,
          targetBeatHz: chamber.targetBeatHz
        }
      }));
    } catch {
      // ignore
    }

    setCompletionCelebration({
      session: chamber,
      xp: xpEarned,
      quanta: quantaEarned
    });
  };

  // Join a session
  const handleJoinChamber = (session: SynchronizedSession) => {
    const updatedChamber: SynchronizedSession = {
      ...session,
      participantsCount: session.participantsCount + 1,
      participantsList: [
        {
          id: `local_op_${Date.now()}`,
          name: 'Вы (Оператор)',
          avatar: '⚡',
          region: 'Локальный Узел',
          coherence: 99.1,
          isLocalUser: true
        },
        ...session.participantsList
      ]
    };

    setActiveChamber(updatedChamber);
    startChamberAudio(updatedChamber);

    // Broadcast join to other tabs
    if (broadcastChannelRef.current) {
      broadcastChannelRef.current.postMessage({
        type: 'JOIN_SESSION',
        payload: {
          sessionId: session.id,
          participant: {
            id: `remote_${Date.now()}`,
            name: 'Оператор Резонанса',
            avatar: '✨',
            region: 'Квантовая Сеть',
            coherence: 98.9
          }
        }
      });
    }

    engine.addQuanta(15, `Подключение к Арене: ${session.title}`);
  };

  // Leave active chamber
  const handleLeaveChamber = () => {
    stopChamberAudio();
    setActiveChamber(null);
    setChamberElapsedSeconds(0);
  };

  // Initiate a new synchronized session
  const handleCreateSession = (e: React.FormEvent) => {
    e.preventDefault();
    const bandInfo = FREQUENCY_BANDS.find(b => b.id === formBand) || FREQUENCY_BANDS[1];
    const generatedCode = `ARENA-${formBand.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const startTimeUtc = Date.now() + formStartDelay * 1000;

    const newSession: SynchronizedSession = {
      id: `session_${Date.now()}`,
      code: generatedCode,
      title: formTitle,
      hostName: 'Вы (Инициатор Круга)',
      hostAvatar: '👑',
      bandId: formBand,
      targetBeatHz: formBeatHz,
      carrierHz: formCarrierHz,
      startTimeUtc,
      durationMinutes: formDuration,
      status: formStartDelay > 0 ? 'waiting' : 'in_progress',
      participantsCount: 1,
      isPrivate: formIsPrivate,
      intention: formIntention,
      participantsList: [
        {
          id: 'host_me',
          name: 'Вы (Инициатор)',
          avatar: '👑',
          region: 'Ваш Узел',
          coherence: 99.8,
          isLocalUser: true
        }
      ]
    };

    setSessions(prev => [newSession, ...prev]);

    // Broadcast new session to other tabs
    if (broadcastChannelRef.current) {
      broadcastChannelRef.current.postMessage({
        type: 'NEW_SESSION',
        payload: newSession
      });
    }

    engine.addQuanta(30, `Инициация Круга Синхронизации: ${newSession.title}`);
    try {
      engine.playTone(528, 0.6, 'sine');
    } catch {
      // ignore
    }

    // Auto-enter chamber
    setActiveChamber(newSession);
    startChamberAudio(newSession);
  };

  // Join by room code
  const handleJoinByCode = () => {
    const cleanCode = joinCodeInput.trim().toUpperCase();
    if (!cleanCode) return;
    const found = sessions.find(s => s.code.toUpperCase() === cleanCode);
    if (found) {
      handleJoinChamber(found);
      setJoinCodeInput('');
    } else {
      alert(`Круг с кодом «${cleanCode}» не найден в квантовом реестре. Проверьте правильность кода.`);
    }
  };

  // Trigger visual ripple on canvas when a blessing/pulse is emitted
  const triggerCoherenceVisualRipple = (color = '#38bdf8') => {
    const newId = Date.now() + Math.random();
    setPulseRipples(prev => [...prev.slice(-6), { id: newId, x: 200, y: 150, color }]);
  };

  // Send an intention pulse from active chamber
  const handleSendIntentionPulse = () => {
    const textToSend = inputMessage.trim() || 'Посылаю импульс гармонии и безусловного резонанса в общее поле! ◈';
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newMsg: IntentionMessage = {
      id: `msg_${Date.now()}`,
      senderName: 'Вы (Оператор)',
      senderAvatar: '⚡',
      text: textToSend,
      timestamp: timeStr,
      resonanceTier: 'Ур. 3 Тета'
    };

    setMessages(prev => [newMsg, ...prev]);
    setInputMessage('');
    triggerCoherenceVisualRipple('#34d399');

    // Broadcast to other tabs
    if (broadcastChannelRef.current) {
      broadcastChannelRef.current.postMessage({
        type: 'SEND_PULSE',
        payload: {
          message: newMsg,
          color: '#34d399'
        }
      });
    }

    try {
      engine.playTone(639, 0.5, 'sine');
      engine.addQuanta(5, 'Импульс коллективного резонанса');
    } catch {
      // ignore
    }
  };

  // Canvas Coherence Visualizer (Mandala Particle Ring)
  useEffect(() => {
    if (!activeChamber || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let angle = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;

      ctx.clearRect(0, 0, width, height);

      // Radial background aura
      const grad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, 140);
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
      grad.addColorStop(0.5, 'rgba(16, 185, 129, 0.12)');
      grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Central Harmonic Pulse Core
      const pulseSize = 25 + Math.sin(angle * 2) * 6;
      ctx.beginPath();
      ctx.arc(centerX, centerY, pulseSize, 0, Math.PI * 2);
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 20;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Concentric phase-locked rings
      const numRings = 3;
      for (let r = 1; r <= numRings; r++) {
        ctx.beginPath();
        const rRadius = 45 * r + Math.sin(angle * 1.5 + r) * 4;
        ctx.arc(centerX, centerY, rRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(52, 211, 153, ${0.4 - r * 0.08})`;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Orbital operator nodes
      const totalOperators = Math.min(24, Math.max(8, activeChamber.participantsCount));
      for (let i = 0; i < totalOperators; i++) {
        const nodeAngle = angle * (i % 2 === 0 ? 0.6 : -0.4) + (i * (Math.PI * 2 / totalOperators));
        const dist = 90 + Math.sin(angle * 2 + i) * 12;
        const nx = centerX + Math.cos(nodeAngle) * dist;
        const ny = centerY + Math.sin(nodeAngle) * dist;

        // Connecting wave lines to center
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(nx, ny);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Node dot
        ctx.beginPath();
        ctx.arc(nx, ny, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = i === 0 ? '#fbbf24' : '#34d399';
        ctx.shadowColor = i === 0 ? '#fbbf24' : '#34d399';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      angle += 0.02;
      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [activeChamber]);

  // Filtered sessions
  const filteredSessions = useMemo(() => {
    if (selectedBandFilter === 'all') return sessions;
    return sessions.filter(s => s.bandId === selectedBandFilter);
  }, [sessions, selectedBandFilter]);

  // Copy code helper
  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <section id="hemiSyncCoherenceArenaSection" className="sec-pad" style={{ background: 'linear-gradient(180deg, #020713 0%, #081024 50%, #030712 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 space-y-8">
        
        {/* --- HEADER --- */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>HemiSync Coherence Arena</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              <span>Коллективная Нейро-Синхронизация</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Арена Когерентности Полушарий</span>
              <span className="text-sm px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono font-bold">
                LIVE
              </span>
            </h2>
            <p className="mt-2 text-sm text-slate-300 max-w-3xl leading-relaxed">
              Инициируйте и присоединяйтесь к синхронизированным медитативным сессиям с операторами по всему миру. Единая несущая частота и бинауральный ритм объединяют участников в общее когерентное поле с синхронизацией фазы волн до миллисекунды.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-left">
              <div className="text-[10px] font-mono uppercase text-slate-400">Операторов Онлайн</div>
              <div className="text-lg font-black text-white font-mono flex items-center gap-1.5">
                <Users className="w-4 h-4 text-cyan-400" />
                <span>{globalOperatorsCount.toLocaleString()}</span>
              </div>
            </div>

            <div className="px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-left">
              <div className="text-[10px] font-mono uppercase text-slate-400">Глобальная Когерентность</div>
              <div className="text-lg font-black text-emerald-400 font-mono flex items-center gap-1.5">
                <Waves className="w-4 h-4 text-emerald-400" />
                <span>{globalFieldCoherence}%</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const arenaBadge = {
                  badgeId: 'arena_live_sync',
                  badgeName: 'Сверхпроводящий Круг Арены',
                  badgeIcon: '🌐',
                  badgeCategory: 'Arena Collective',
                  rarity: 'legendary' as const,
                  description: `Синхронизация глобального поля с ${globalOperatorsCount.toLocaleString()} операторами при когерентности ${globalFieldCoherence}%.`,
                  source: 'coherence_arena' as const,
                  sourceLabel: 'HemiSync Coherence Arena',
                  coherenceScore: globalFieldCoherence,
                  quantaReward: 350
                };
                window.dispatchEvent(new CustomEvent('quantum:shareBadge', { detail: { badge: arenaBadge } }));
                const feedEl = document.getElementById('quantumSocialFeedSection');
                if (feedEl) {
                  feedEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              className="px-4 py-2.5 rounded-2xl bg-cyan-950/70 hover:bg-cyan-900/80 border border-cyan-500/40 text-cyan-300 hover:text-white text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-lg"
              title="Поделиться статусом когерентности Арены в ленте"
            >
              <Share2 className="w-4 h-4 text-cyan-400" />
              <span>Поделиться в Ленту</span>
            </button>
          </div>
        </div>

        {/* --- ACTIVE CHAMBER BANNER (IF INSIDE A ROOM) --- */}
        <AnimatePresence>
          {activeChamber && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-cyan-950/90 via-slate-900 to-emerald-950/90 border-2 border-cyan-500/50 shadow-2xl shadow-cyan-500/10 relative overflow-hidden"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-cyan-500/20">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-900/50 border border-cyan-400/40 text-cyan-300 text-xs font-mono mb-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    <span>АКТИВНАЯ СИНХРОННАЯ СЕССИЯ • КОД: {activeChamber.code}</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-white">
                    {activeChamber.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 max-w-2xl">
                    {activeChamber.intention}
                  </p>
                </div>

                {/* Chamber Controls & Exit */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleCopyCode(activeChamber.code)}
                    className="px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 text-xs font-mono flex items-center gap-1.5 transition border border-slate-700"
                    title="Скопировать инвайт-код"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
                    <span>{copiedCode ? 'Скопировано!' : activeChamber.code}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLeaveChamber}
                    className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold transition border border-rose-500/40"
                  >
                    Покинуть Круг
                  </button>
                </div>
              </div>

              {/* Chamber Live Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
                
                {/* 1. Synchronized Wave Engine & Audio */}
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-400">Несущая частота:</span>
                      <strong className="text-cyan-300 font-bold">{activeChamber.carrierHz} Гц</strong>
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-400">Бинауральный ритм:</span>
                      <strong className="text-emerald-300 font-bold">{activeChamber.targetBeatHz} Гц ({activeChamber.bandId.toUpperCase()})</strong>
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-400">Участников в круге:</span>
                      <strong className="text-white font-bold flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{activeChamber.participantsCount} операторов</span>
                      </strong>
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-400">Фазовая когерентность:</span>
                      <strong className="text-emerald-400 font-bold">{liveCoherence}%</strong>
                    </div>
                  </div>

                  {/* Audio Controls */}
                  <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        if (isChamberAudioPlaying) {
                          stopChamberAudio();
                        } else {
                          startChamberAudio(activeChamber);
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-2 transition"
                    >
                      {isChamberAudioPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
                      <span>{isChamberAudioPlaying ? 'Пауза Звука' : 'Включить Звук'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsAudioMuted(!isAudioMuted)}
                      className="p-2.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition"
                    >
                      {isAudioMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
                    </button>

                    <div className="flex-1">
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={masterVolume}
                        onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                      />
                    </div>
                  </div>

                  {/* Synchronized Clock */}
                  <div className="p-4 rounded-2xl bg-slate-950/90 border border-cyan-500/30 text-center">
                    <div className="text-[10px] uppercase font-mono text-slate-400 tracking-wider">
                      {chamberElapsedSeconds < 0 ? 'Обратный отсчёт до старта' : 'Синхронизированное Время Погружения'}
                    </div>
                    <div className="text-3xl font-black font-mono text-cyan-300 mt-1">
                      {chamberElapsedSeconds < 0 ? (
                        <span className="text-amber-400">Старт через {Math.abs(chamberElapsedSeconds)} сек</span>
                      ) : (
                        `${String(Math.floor(chamberElapsedSeconds / 60)).padStart(2, '0')}:${String(chamberElapsedSeconds % 60).padStart(2, '0')} / ${activeChamber.durationMinutes}:00`
                      )}
                    </div>
                  </div>
                </div>

                {/* 2. Visual Mandala Canvas */}
                <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-950/90 border border-slate-800 relative">
                  <canvas
                    ref={canvasRef}
                    width={320}
                    height={260}
                    className="w-full max-w-[320px] h-[260px]"
                  />
                  <div className="text-[11px] font-mono text-slate-400 mt-2 text-center">
                    Матрица межмозговой синхронизации (Inter-Brain Phase Lock)
                  </div>
                </div>

                {/* 3. Collective Pulse & Intentions Stream */}
                <div className="flex flex-col justify-between p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-3">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-mono text-slate-300 font-bold uppercase flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5 text-rose-400" />
                        <span>Импульсы Намерения</span>
                      </span>
                      <button
                        type="button"
                        onClick={handleSendIntentionPulse}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-bold border border-emerald-500/40 transition"
                      >
                        + Импульс ◈
                      </button>
                    </div>

                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {messages.map(msg => (
                        <div key={msg.id} className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                          <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mb-1">
                            <span className="text-white font-bold">{msg.senderAvatar} {msg.senderName}</span>
                            <span>{msg.timestamp}</span>
                          </div>
                          <p className="text-slate-300 text-[11px] leading-relaxed">
                            {msg.text}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Send Quick Intention */}
                  <div className="pt-2 border-t border-slate-800 flex gap-2">
                    <input
                      type="text"
                      placeholder="Отправить намерение в общее поле..."
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendIntentionPulse()}
                      className="flex-1 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                    <button
                      type="button"
                      onClick={handleSendIntentionPulse}
                      className="p-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- MAIN TABS SWITCHER --- */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('radar')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === 'radar'
                  ? 'bg-gradient-to-r from-cyan-500 to-sky-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Radio className="w-4 h-4" />
              <span>Частотный Радар Сети</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('chambers')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === 'chambers'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Круги Синхронизации ({sessions.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('create')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === 'create'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Инициировать Сессию</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('planetary_map')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === 'planetary_map'
                  ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-slate-950 shadow-md shadow-sky-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-4 h-4" />
              <span>Планетарная Решетка (3D)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('solar_calendar')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === 'solar_calendar'
                  ? 'bg-gradient-to-r from-amber-400 to-rose-400 text-slate-950 shadow-md shadow-amber-400/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>Космическая Погода</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('chanting_circle')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === 'chanting_circle'
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-slate-950 shadow-md shadow-purple-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Waves className="w-4 h-4" />
              <span>Голосовое Пение</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('themed_rooms')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === 'themed_rooms'
                  ? 'bg-gradient-to-r from-rose-500 to-amber-500 text-slate-950 shadow-md shadow-rose-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Heart className="w-4 h-4" />
              <span>Палаты Намерения</span>
            </button>
          </div>

          {/* Quick Join via Code */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Код круга (напр. FOCUS-10)..."
              value={joinCodeInput}
              onChange={(e) => setJoinCodeInput(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 w-48 uppercase"
            />
            <button
              type="button"
              onClick={handleJoinByCode}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-mono font-bold transition border border-slate-700 flex items-center gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Войти</span>
            </button>
          </div>
        </div>

        {/* --- TAB 1: FREQUENCY BANDS LIVE ALIGNMENT RADAR --- */}
        {activeTab === 'radar' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                  <Globe className="w-5 h-5 text-cyan-400" />
                  <span>Глобальное Распределение Операторов по Диапазонам</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Текущий срез сознания планетарной сети. Выберите частотный диапазон для настройки и просмотра профильных кругов.
                </p>
              </div>

              {/* Band Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedBandFilter('all')}
                  className={`px-3 py-1 rounded-lg text-xs font-mono transition ${
                    selectedBandFilter === 'all'
                      ? 'bg-slate-200 text-slate-950 font-bold'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  Все ({FREQUENCY_BANDS.reduce((acc, b) => acc + b.baseGlobalParticipants, 0).toLocaleString()})
                </button>
                {FREQUENCY_BANDS.map(b => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBandFilter(b.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-mono transition ${
                      selectedBandFilter === b.id
                        ? 'bg-cyan-400 text-slate-950 font-bold'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {b.nameRu.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Radar Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {FREQUENCY_BANDS.map(band => {
                const isSelected = selectedBandFilter === band.id;
                return (
                  <div
                    key={band.id}
                    className={`p-6 rounded-3xl border transition-all duration-300 flex flex-col justify-between relative overflow-hidden ${
                      isSelected
                        ? 'bg-slate-900 border-cyan-400 shadow-xl shadow-cyan-500/15 ring-1 ring-cyan-400'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      {/* Top Badges */}
                      <div className="flex items-center justify-between">
                        <span 
                          className="text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border"
                          style={{ color: band.color, borderColor: `${band.color}40`, backgroundColor: `${band.color}15` }}
                        >
                          {band.rangeHz}
                        </span>
                        <div className="flex items-center gap-1.5 text-xs font-mono text-slate-300">
                          <Users className="w-3.5 h-3.5 text-cyan-400" />
                          <strong className="text-white">{band.baseGlobalParticipants.toLocaleString()}</strong>
                          <span className="text-slate-500">онлайн</span>
                        </div>
                      </div>

                      {/* Band Name */}
                      <h4 className="text-xl font-extrabold text-white mt-3">
                        {band.nameRu}
                      </h4>
                      <div className="text-xs font-mono text-slate-400">
                        {band.name}
                      </div>

                      {/* State Description */}
                      <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                        {band.stateDescription}
                      </p>

                      <div className="mt-3 p-3 rounded-2xl bg-slate-950/70 border border-slate-850 text-[11px] text-slate-400">
                        <span className="text-slate-200 font-bold">Назначение: </span>
                        {band.idealFor}
                      </div>
                    </div>

                    {/* Footer & Action */}
                    <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                      <div className="text-xs font-mono text-slate-400">
                        Когерентность: <strong className="text-emerald-400">{band.coherencePercent}%</strong>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setFormBand(band.id);
                          setFormBeatHz(band.defaultBeatHz);
                          setFormCarrierHz(band.defaultCarrierHz);
                          setActiveTab('create');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-bold text-xs border border-cyan-500/40 transition flex items-center gap-1"
                      >
                        <span>Создать Круг</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* --- TAB 2: ACTIVE CHAMBERS LIST & JOIN --- */}
        {activeTab === 'chambers' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-emerald-400" />
                  <span>Доступные Круги Синхронизации</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Подключайтесь к текущим сессиям или ожидайте запланированного совместного старта.
                </p>
              </div>

              <div className="text-xs font-mono text-slate-400">
                Всего сессий: <strong className="text-white">{filteredSessions.length}</strong>
              </div>
            </div>

            {/* Sessions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSessions.map(session => {
                const bandInfo = FREQUENCY_BANDS.find(b => b.id === session.bandId);
                const isOngoing = session.status === 'in_progress';

                return (
                  <div
                    key={session.id}
                    className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 shadow-xl flex flex-col justify-between transition-all"
                  >
                    <div>
                      {/* Host & Status */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-lg">
                            {session.hostAvatar}
                          </span>
                          <div>
                            <div className="text-xs font-bold text-white leading-tight">
                              {session.hostName}
                            </div>
                            <div className="text-[10px] font-mono text-slate-500">
                              Код: {session.code}
                            </div>
                          </div>
                        </div>

                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                          isOngoing 
                            ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300' 
                            : 'bg-amber-500/20 border border-amber-500/40 text-amber-300'
                        }`}>
                          {isOngoing ? 'В Процессе' : 'Ожидание'}
                        </span>
                      </div>

                      {/* Title */}
                      <h4 className="text-base font-extrabold text-white mt-4 leading-snug">
                        {session.title}
                      </h4>

                      {/* Intention */}
                      <p className="text-xs text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                        {session.intention}
                      </p>

                      {/* Frequency Badge */}
                      <div className="mt-4 p-3 rounded-2xl bg-slate-950/70 border border-slate-850 flex items-center justify-between text-xs font-mono">
                        <div>
                          <div className="text-slate-500 text-[10px] uppercase">Диапазон</div>
                          <div className="font-bold text-white mt-0.5">{bandInfo?.nameRu || session.bandId}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-slate-500 text-[10px] uppercase">Параметры</div>
                          <div className="font-bold text-cyan-300 mt-0.5">{session.carrierHz} Гц / {session.targetBeatHz} Гц</div>
                        </div>
                      </div>
                    </div>

                    {/* Footer Info & Action */}
                    <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-mono text-slate-400">
                        <Users className="w-3.5 h-3.5 text-cyan-400" />
                        <strong className="text-white">{session.participantsCount}</strong>
                        <span>операторов</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleJoinChamber(session)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs transition flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
                      >
                        <span>Присоединиться</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* --- TAB 3: INITIATE SYNCHRONIZED CHAMBER FORM --- */}
        {activeTab === 'create' && (
          <div className="max-w-3xl mx-auto p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Инициация Новой Волны</span>
              </div>
              <h3 className="text-2xl font-black text-white">
                Создать Синхронизированный Круг Медитации
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Настройте частотные параметры, намерение и время старта. Созданный круг мгновенно появится в глобальном реестре и сгенерирует код приглашения.
              </p>
            </div>

            <form onSubmit={handleCreateSession} className="space-y-5">
              {/* Title & Intention */}
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Название Круга / Сессии
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-cyan-400"
                  placeholder="Например: Focus 10: Групповое Вхождение в Фазу"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Коллективное Намерение (Инвариант Фокуса)
                </label>
                <textarea
                  rows={2}
                  required
                  value={formIntention}
                  onChange={(e) => setFormIntention(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 leading-relaxed"
                  placeholder="Опишите фокус внимания для участников круга..."
                />
              </div>

              {/* Band Select */}
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-300 mb-2">
                  Целевой Частотный Диапазон
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {FREQUENCY_BANDS.map(b => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setFormBand(b.id);
                        setFormBeatHz(b.defaultBeatHz);
                        setFormCarrierHz(b.defaultCarrierHz);
                      }}
                      className={`p-3 rounded-2xl border text-left transition ${
                        formBand === b.id
                          ? 'bg-slate-800 border-cyan-400 ring-1 ring-cyan-400'
                          : 'bg-slate-950 border-slate-850 hover:border-slate-800'
                      }`}
                    >
                      <div className="text-xs font-bold text-white">{b.nameRu.split(' ')[0]}</div>
                      <div className="text-[10px] font-mono text-cyan-300">{b.rangeHz}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Parameters Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">
                    Бинауральный ритм (Гц)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    max="100"
                    value={formBeatHz}
                    onChange={(e) => setFormBeatHz(parseFloat(e.target.value) || 4.5)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">
                    Несущая частота (Гц)
                  </label>
                  <input
                    type="number"
                    step="1"
                    min="100"
                    max="1000"
                    value={formCarrierHz}
                    onChange={(e) => setFormCarrierHz(parseInt(e.target.value, 10) || 432)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">
                    Длительность (минут)
                  </label>
                  <select
                    value={formDuration}
                    onChange={(e) => setFormDuration(parseInt(e.target.value, 10))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value={10}>10 минут</option>
                    <option value={15}>15 минут</option>
                    <option value={20}>20 минут</option>
                    <option value={30}>30 минут</option>
                    <option value={45}>45 минут</option>
                  </select>
                </div>
              </div>

              {/* Start Delay Options */}
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5">
                  Буфер синхронизации перед стартом:
                </label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Старт через 15 сек (быстрый)', val: 15 },
                    { label: 'Старт через 1 мин', val: 60 },
                    { label: 'Старт через 3 мин', val: 180 },
                    { label: 'Мгновенный вход', val: 0 }
                  ].map(opt => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setFormStartDelay(opt.val)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono transition ${
                        formStartDelay === opt.val
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setActiveTab('chambers')}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition"
                >
                  Отмена
                </button>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs sm:text-sm transition shadow-xl shadow-amber-500/25 flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 fill-current" />
                  <span>Инициировать Круг (+30 ◈)</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* --- TAB 4: PLANETARY RESONANCE GRID (3D MAP) --- */}
        {activeTab === 'planetary_map' && (
          <PlanetaryResonanceMap />
        )}

        {/* --- TAB 5: SOLAR WEATHER & PLANETARY ALIGNMENT CALENDAR --- */}
        {activeTab === 'solar_calendar' && (
          <SolarWeatherAndCalendar />
        )}

        {/* --- TAB 6: HARMONIC VOCAL CHANTING CIRCLE --- */}
        {activeTab === 'chanting_circle' && (
          <HarmonicChantingCircle />
        )}

        {/* --- TAB 7: THEMED INTENTION ROOMS --- */}
        {activeTab === 'themed_rooms' && (
          <ThemedIntentionRooms
            onSelectRoom={(carrierHz, beatHz, title, intention) => {
              setFormCarrierHz(carrierHz);
              setFormBeatHz(beatHz);
              setFormTitle(title);
              setFormIntention(intention);
              setActiveTab('create');
            }}
          />
        )}

        {/* --- COMPLETION CELEBRATION MODAL --- */}
        <AnimatePresence>
          {completionCelebration && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
              <div className="relative w-full max-w-md p-6 rounded-3xl bg-slate-900 border border-cyan-500/40 shadow-2xl text-center space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mx-auto text-3xl">
                  🌐
                </div>

                <h3 className="text-xl font-black text-white">
                  Коллективная Сессия Завершена!
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Вы и операторы круга «{completionCelebration.session.title}» завершили {completionCelebration.session.durationMinutes}-минутное погружение в когерентное поле.
                </p>

                <div className="p-4 rounded-2xl bg-cyan-950/40 border border-cyan-500/30 text-cyan-300 font-mono text-sm font-bold flex items-center justify-center gap-4">
                  <span>+{completionCelebration.xp} XP Резонанса</span>
                  <span>•</span>
                  <span>+{completionCelebration.quanta} ◈ Квантов</span>
                </div>

                <button
                  type="button"
                  onClick={() => setCompletionCelebration(null)}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black text-xs transition"
                >
                  Принять Награду и Зафиксировать Стрик
                </button>
              </div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </section>
  );
};
