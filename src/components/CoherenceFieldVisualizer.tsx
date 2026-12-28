import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as d3 from 'd3';
import { 
  Activity, Waves, Zap, Sparkles, Orbit, Radio, Headphones,
  Play, Pause, RotateCcw, Compass, Maximize2, Minimize2,
  Sliders, Eye, EyeOff, ShieldCheck, RefreshCw, Volume2, VolumeX,
  Layers, Disc, ChevronRight, Info, Heart, Target, Clock, Trophy, CheckCircle2, Award, Flame, Palette,
  Smartphone
} from 'lucide-react';
import { engine } from '../quantumbless';
import { QuantumAuraProfile } from '../types/quantumAura';
import { getSavedQuantumAuraProfile } from '../utils/quantumAuraEngine';
import { QuantumAuraColorWheelModal } from './QuantumAuraColorWheelModal';
import { hapticFeedback, COHERENCE_HAPTIC_THRESHOLDS } from '../utils/hapticFeedback';
import { hrvSimulationEngine } from './hemisync/hrvSimulationEngine';
import { adaptiveThemeEngine } from '../utils/adaptiveThemeEngine';

// --- Types & Interfaces ---

export type FieldTopology = 'torus' | 'bilateral' | 'mandala' | 'superposition';
export type BrainwaveBand = 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';
export type CursorInteractionMode = 'pull' | 'push' | 'vortex' | 'realign';
export type ColorCycleMode = 'spectral' | 'doppler' | 'octave';

export interface HemiSyncActivityState {
  isPlaying: boolean;
  stageId: string;
  stageName: string;
  waveBand: BrainwaveBand;
  carrierHz: number;
  beatHz: number;
  coherencePercent: number; // 0 - 100%
  sourceModule: string;
  spatialOrbitAngle?: number; // 0 - 360°
  isBreathSyncing?: boolean;
  breathPhase?: 'inhale' | 'hold' | 'exhale' | 'pause';
  lastUpdated: number;
}

export interface ParticleHistoryPoint {
  x: number;
  y: number;
  time: number;
}

export interface FieldParticle extends d3.SimulationNodeDatum {
  id: number;
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
  radius: number;
  baseRadius: number;
  charge: number;
  phase: number;
  phaseSpeed: number;
  hemisphere: 'left' | 'right' | 'center' | 'field';
  band: BrainwaveBand;
  orbitIndex: number;
  targetOrbitRadius: number;
  angle: number;
  spinDir: number; // 1 or -1
  resonance: number; // 0 to 1
  burstEnergy: number; // 0 to 1
  pulseOffset: number;
  color: string;
  mass: number;
  collisionFlash: number;
  history?: ParticleHistoryPoint[];
}

export interface CollisionSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
  color: string;
}

export interface QuantumShockwave {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  opacity: number;
  color: string;
  wavelength: number;
  amplitude: number;
  ringsCount: number;
  flashOpacity: number;
}

export interface CoherenceTelemetry {
  fieldEntropy: number; // 0 (perfect order) - 100 (high disorder)
  hemisphericBalance: { left: number; right: number }; // percentages
  entanglementLinksCount: number;
  kineticFlux: number;
  dominantHarmonicHz: number;
  phaseAlignmentDeg: number; // 0° = perfectly locked, 180° = anti-phase
  collisionRate: number; // collisions per second
  avgParticleSpeed: number; // average speed in px/frame
  colorCyclePhase: number; // 0° - 360° chromatic rotation
  colorCycleTempo: number; // relative cycle speed multiplier
}

// Preset Hemi-Sync states for immediate exploration
const PRESET_STAGES: Array<{
  id: string;
  name: string;
  category: string;
  band: BrainwaveBand;
  carrierHz: number;
  beatHz: number;
  color: string;
  desc: string;
}> = [
  {
    id: 'stage_alpha',
    name: 'Alpha Synchro (10.5 Hz)',
    category: 'Lucid Alpha',
    band: 'alpha',
    carrierHz: 216,
    beatHz: 10.5,
    color: '#38bdf8',
    desc: 'Гармонизация полушарий, состояние потока и спокойной сосредоточенности.'
  },
  {
    id: 'stage_theta',
    name: 'Theta Focus 10 (4.2 Hz)',
    category: 'Deep Theta',
    band: 'theta',
    carrierHz: 432,
    beatHz: 4.2,
    color: '#34d399',
    desc: 'Mind Awake / Body Asleep (метод Монро). Гипнагогия и интуитивные озарения.'
  },
  {
    id: 'stage_delta',
    name: 'Delta Void (1.8 Hz)',
    category: 'Delta Void',
    band: 'delta',
    carrierHz: 136.1,
    beatHz: 1.8,
    color: '#818cf8',
    desc: 'Погружение в изначальное квантовое поле покоя и клеточной регенерации.'
  },
  {
    id: 'stage_gamma',
    name: 'Gamma Samadhi (40.0 Hz)',
    category: 'Gamma Insight',
    band: 'gamma',
    carrierHz: 528,
    beatHz: 40.0,
    color: '#f59e0b',
    desc: 'Синхронная 40 Гц фазовая вспышка: пиковая когерентность и мета-сознание.'
  },
  {
    id: 'stage_beta',
    name: 'Awake Beta (16.0 Hz)',
    category: 'Awake Beta',
    band: 'beta',
    carrierHz: 264,
    beatHz: 16.0,
    color: '#fb7185',
    desc: 'Нейрокогнитивный лазерный фокус и быстрая аналитическая обработка.'
  }
];

export const CoherenceFieldVisualizer: React.FC = () => {
  // Container & Canvas refs
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simulationRef = useRef<d3.Simulation<FieldParticle, undefined> | null>(null);
  const particlesRef = useRef<FieldParticle[]>([]);
  const animFrameRef = useRef<number | null>(null);

  // Web Audio Context for visualizer sound generator
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscLRef = useRef<OscillatorNode | null>(null);
  const oscRRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Hemi-Sync activity tracking state
  const [hemiSyncState, setHemiSyncState] = useState<HemiSyncActivityState>(() => {
    const coherence = engine.state.stateVector?.coherence ?? 88;
    const baseFreq = engine.state.archetype?.freq ?? 528;
    return {
      isPlaying: false,
      stageId: 'stage_alpha',
      stageName: 'Lucid Alpha (10.5 Hz)',
      waveBand: 'alpha',
      carrierHz: 216,
      beatHz: 10.5,
      coherencePercent: coherence,
      sourceModule: 'Режим Ожидания',
      spatialOrbitAngle: 45,
      isBreathSyncing: true,
      breathPhase: 'inhale',
      lastUpdated: Date.now()
    };
  });

  // Visualization settings
  const [topology, setTopology] = useState<FieldTopology>('torus');
  const [particleCount, setParticleCount] = useState<number>(180);
  const [showDelaunayMesh, setShowDelaunayMesh] = useState<boolean>(true);
  const [showHarmonicRings, setShowHarmonicRings] = useState<boolean>(true);
  const [showVectorFlow, setShowVectorFlow] = useState<boolean>(true);
  const [isAudioToned, setIsAudioToned] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showTelemetryHUD, setShowTelemetryHUD] = useState<boolean>(true);

  // D3 Interactive Cursor & Disturbance Settings
  const [interactionMode, setInteractionMode] = useState<CursorInteractionMode>('pull');
  const [disturbedParticlesCount, setDisturbedParticlesCount] = useState<number>(0);

  // Ref tracking active cursor coordinates & force parameters for D3 simulation
  const cursorRef = useRef<{
    x: number;
    y: number;
    worldX: number;
    worldY: number;
    isActive: boolean;
    isDown: boolean;
    radius: number;
    strength: number;
    mode: CursorInteractionMode;
    disturbedCount: number;
  }>({
    x: 0,
    y: 0,
    worldX: 0,
    worldY: 0,
    isActive: false,
    isDown: false,
    radius: 175,
    strength: 1.0,
    mode: 'pull',
    disturbedCount: 0
  });

  // Keep cursorRef mode in sync with state
  useEffect(() => {
    cursorRef.current.mode = interactionMode;
  }, [interactionMode]);

  // Particle Collision & Deflection Physics Settings
  const [enableCollisions, setEnableCollisions] = useState<boolean>(true);
  const [collisionElasticity, setCollisionElasticity] = useState<number>(0.85); // 0.4: soft to 1.15: hyper-elastic
  const [collisionRate, setCollisionRate] = useState<number>(0);

  // Dynamic Color Cycle Settings based on Average Speed
  const [enableColorCycle, setEnableColorCycle] = useState<boolean>(true);
  const [colorCycleMode, setColorCycleMode] = useState<ColorCycleMode>('spectral');
  const [colorCycleRate, setColorCycleRate] = useState<number>(1.0); // 0.5x, 1.0x, 2.0x
  const [liveCycleColor, setLiveCycleColor] = useState<string>('#38bdf8');

  // Personal Quantum Aura Profile & Interactive Color Wheel Settings
  const [quantumAuraProfile, setQuantumAuraProfile] = useState<QuantumAuraProfile>(() => getSavedQuantumAuraProfile());
  const [isAuraModalOpen, setIsAuraModalOpen] = useState<boolean>(false);
  const quantumAuraProfileRef = useRef<QuantumAuraProfile>(quantumAuraProfile);

  useEffect(() => {
    quantumAuraProfileRef.current = quantumAuraProfile;
  }, [quantumAuraProfile]);

  useEffect(() => {
    const handleOpen = () => setIsAuraModalOpen(true);
    const handleAuraChanged = (e: any) => {
      if (e.detail) {
        setQuantumAuraProfile(e.detail);
        setLiveCycleColor(e.detail.hex);
      }
    };
    window.addEventListener('quantum:openAuraColorWheel', handleOpen);
    window.addEventListener('quantum:auraProfileChanged', handleAuraChanged);
    return () => {
      window.removeEventListener('quantum:openAuraColorWheel', handleOpen);
      window.removeEventListener('quantum:auraProfileChanged', handleAuraChanged);
    };
  }, []);

  // Color Cycle Accumulator & Smoothed Speed Refs
  const colorCyclePhaseRef = useRef<number>(0);
  const avgSpeedRef = useRef<number>(1.2);

  // Historical Resonance Light Trails (10-second movement memory)
  const [showHistoricalResonance, setShowHistoricalResonance] = useState<boolean>(true);
  const [resonanceDurationSec, setResonanceDurationSec] = useState<number>(10); // 10 seconds
  const showHistoricalResonanceRef = useRef<boolean>(true);
  const resonanceDurationSecRef = useRef<number>(10);
  const lastHistorySampleTimeRef = useRef<number>(0);

  useEffect(() => {
    showHistoricalResonanceRef.current = showHistoricalResonance;
  }, [showHistoricalResonance]);

  useEffect(() => {
    resonanceDurationSecRef.current = resonanceDurationSec;
  }, [resonanceDurationSec]);

  // Micro-sparks produced during energetic particle-particle impacts
  const collisionSparksRef = useRef<CollisionSpark[]>([]);
  const collisionTrackerRef = useRef<{ frameCount: number; lastTime: number; collisionsAccum: number }>({
    frameCount: 0,
    lastTime: performance.now(),
    collisionsAccum: 0
  });

  // Real-time synchronization with Quantum Audio Layer
  const [quantumAudioSync, setQuantumAudioSync] = useState<{
    isActive: boolean;
    carrierHz: number;
    beatHz: number;
    targetBeatHz: number;
    waveBand: BrainwaveBand;
    trend: 'rising' | 'stable' | 'falling';
    trendSlope: number;
    frequencyShiftRate: number;
    beatPhase: number;
    beatPulse: number;
    isPhaseLocked: boolean;
  }>({
    isActive: false,
    carrierHz: 432,
    beatHz: 10.5,
    targetBeatHz: 10.5,
    waveBand: 'alpha',
    trend: 'stable',
    trendSlope: 0,
    frequencyShiftRate: 0,
    beatPhase: 0,
    beatPulse: 0,
    isPhaseLocked: true
  });

  const quantumAudioSyncRef = useRef(quantumAudioSync);
  useEffect(() => {
    quantumAudioSyncRef.current = quantumAudioSync;
  }, [quantumAudioSync]);

  const lastAcousticRippleRef = useRef<number>(0);

  // --- Daily Coherence Goal & Target Resonance Time Tracking ---
  const DAILY_GOAL_STORAGE_KEY = 'quantum_daily_coherence_goal_v1';
  const getTodayDateKey = () => new Date().toISOString().slice(0, 10);

  const [dailyGoalTargetMin, setDailyGoalTargetMin] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('quantum_daily_coherence_goal_v1');
      if (saved) {
        const data = JSON.parse(saved);
        if (data.targetMinutes && typeof data.targetMinutes === 'number') {
          return data.targetMinutes;
        }
      }
    } catch {}
    return 10; // Default 10 minutes target daily resonance
  });

  const [dailyResonanceSeconds, setDailyResonanceSeconds] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('quantum_daily_coherence_goal_v1');
      if (saved) {
        const data = JSON.parse(saved);
        if (data.date === getTodayDateKey() && typeof data.accumulatedSeconds === 'number') {
          return data.accumulatedSeconds;
        }
      }
    } catch {}
    return 395; // Initial seed ~6m 35s for today
  });

  const [isDailyGoalCelebrated, setIsDailyGoalCelebrated] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('quantum_daily_coherence_goal_v1');
      if (saved) {
        const data = JSON.parse(saved);
        if (data.date === getTodayDateKey()) {
          return !!data.isCelebrated;
        }
      }
    } catch {}
    return false;
  });

  const [dailyStreakDays] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('quantum_daily_coherence_goal_v1');
      if (saved) {
        const data = JSON.parse(saved);
        if (typeof data.streakDays === 'number') return data.streakDays;
      }
    } catch {}
    return 4; // 4-day active streak
  });

  // Active resonance status: audio playing or coherence in resonance threshold
  const isResonatingActive = useMemo(() => {
    return hemiSyncState.isPlaying || isAudioToned || hemiSyncState.coherencePercent >= 70;
  }, [hemiSyncState.isPlaying, isAudioToned, hemiSyncState.coherencePercent]);

  // Interval timer tracking resonance seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (isResonatingActive) {
        setDailyResonanceSeconds(prev => {
          const next = prev + 1;
          const targetSec = dailyGoalTargetMin * 60;

          // Celebrate if threshold crossed
          if (next >= targetSec && !isDailyGoalCelebrated) {
            setIsDailyGoalCelebrated(true);
            try {
              engine.addQuanta(50, 'Дневная цель резонанса когерентности достигнута!');
              engine.playTone(528, 0.5, 'sine');
              setTimeout(() => engine.playTone(660, 0.6, 'sine'), 140);
              setTimeout(() => engine.playTone(792, 0.7, 'sine'), 280);
              engine.toast(`🎉 Дневная цель когерентности (${dailyGoalTargetMin} мин) достигнута! +50 ◈`);
              engine.triggerQuantumFlash();
            } catch {}
          }

          // Persist to localStorage
          try {
            localStorage.setItem(DAILY_GOAL_STORAGE_KEY, JSON.stringify({
              date: getTodayDateKey(),
              targetMinutes: dailyGoalTargetMin,
              accumulatedSeconds: next,
              isCelebrated: next >= targetSec || isDailyGoalCelebrated,
              streakDays: dailyStreakDays
            }));
          } catch {}

          return next;
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isResonatingActive, dailyGoalTargetMin, isDailyGoalCelebrated, dailyStreakDays]);

  const targetSeconds = dailyGoalTargetMin * 60;
  const goalProgressPct = Math.min(100, Math.round((dailyResonanceSeconds / targetSeconds) * 100));
  const isGoalReached = dailyResonanceSeconds >= targetSeconds;

  const formatMinSec = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // Dynamic Telemetry State
  const [telemetry, setTelemetry] = useState<CoherenceTelemetry>({
    fieldEntropy: 14.2,
    hemisphericBalance: { left: 50.3, right: 49.7 },
    entanglementLinksCount: 42,
    kineticFlux: 68.4,
    dominantHarmonicHz: 528,
    phaseAlignmentDeg: 8.5,
    collisionRate: 0,
    avgParticleSpeed: 1.2,
    colorCyclePhase: 0,
    colorCycleTempo: 1.0
  });

  // Quantum Ripple Shockwave state for user clicks & field disturbances
  const shockwavesRef = useRef<QuantumShockwave[]>([]);
  const zoomTransformRef = useRef<d3.ZoomTransform>(d3.zoomIdentity);

  // Mobile Haptic Feedback State (Vibration API)
  const [isHapticEnabled, setIsHapticEnabled] = useState<boolean>(() => hapticFeedback.getIsEnabled());
  const [hapticBanner, setHapticBanner] = useState<{ threshold: number; name: string } | null>(null);

  // Subtle breathing pulse duration synced to binaural beat frequency
  const breathPulseDurationSec = useMemo(() => {
    const b = hemiSyncState.beatHz || 10.5;
    return b <= 3.0 ? Math.max(2.0, 1 / (b * 0.5)) : b <= 8.0 ? Math.max(2.0, 1 / (b * 0.25)) : Math.max(3.0, 16 / b);
  }, [hemiSyncState.beatHz]);

  // Real-Time Heart Rate Overlay State
  const [showHeartRateOverlay, setShowHeartRateOverlay] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('qb_show_heart_rate_overlay_v1');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  const [heartRateTelemetry, setHeartRateTelemetry] = useState<{
    bpm: number;
    hrv: number;
    isLiveWebcam: boolean;
    lastUpdated: number;
    systolicImpulse: number;
    coherencePercent: number;
  }>({
    bpm: 68,
    hrv: 65,
    isLiveWebcam: false,
    lastUpdated: Date.now(),
    systolicImpulse: 0,
    coherencePercent: 85
  });

  // D3 Color Scales based on Brainwave Band
  const colorScale = useMemo(() => {
    switch (hemiSyncState.waveBand) {
      case 'delta':
        return d3.scaleLinear<string>()
          .domain([0, 0.5, 1])
          .range(['#4338ca', '#818cf8', '#c084fc']);
      case 'theta':
        return d3.scaleLinear<string>()
          .domain([0, 0.5, 1])
          .range(['#065f46', '#10b981', '#6ee7b7']);
      case 'alpha':
        return d3.scaleLinear<string>()
          .domain([0, 0.5, 1])
          .range(['#0284c7', '#38bdf8', '#a5f3fc']);
      case 'beta':
        return d3.scaleLinear<string>()
          .domain([0, 0.5, 1])
          .range(['#b45309', '#f59e0b', '#fde68a']);
      case 'gamma':
        return d3.scaleLinear<string>()
          .domain([0, 0.5, 1])
          .range(['#7e22ce', '#ec4899', '#fef08a']);
      default:
        return d3.scaleLinear<string>()
          .domain([0, 0.5, 1])
          .range(['#0284c7', '#38bdf8', '#ffffff']);
    }
  }, [hemiSyncState.waveBand]);

  // Accent color string
  const currentAccentColor = useMemo(() => {
    const stage = PRESET_STAGES.find(s => s.band === hemiSyncState.waveBand);
    return stage ? stage.color : '#38bdf8';
  }, [hemiSyncState.waveBand]);

  // --- Real-time Event Listeners for Hemi-Sync Activity ---
  useEffect(() => {
    // 1. Audio state changed from QuantumHemiSyncEngine
    const handleAudioChanged = (e: any) => {
      const detail = e.detail;
      if (!detail) return;

      const isPlaying = Boolean(detail.isPlaying);
      const carrierHz = detail.carrierHz || (isPlaying ? 216 : hemiSyncState.carrierHz);
      const beatHz = detail.beatHz || (isPlaying ? 10.5 : hemiSyncState.beatHz);
      const title = detail.title || 'Активная Hemi-Sync Сессия';
      const sourceModule = detail.sourceModule || 'Hemi-Sync Audio';

      // Infer band from beatHz
      let band: BrainwaveBand = 'alpha';
      if (beatHz < 4.0) band = 'delta';
      else if (beatHz < 8.0) band = 'theta';
      else if (beatHz <= 13.0) band = 'alpha';
      else if (beatHz < 30.0) band = 'beta';
      else band = 'gamma';

      setHemiSyncState(prev => ({
        ...prev,
        isPlaying,
        carrierHz,
        beatHz,
        stageName: title,
        sourceModule,
        waveBand: band,
        lastUpdated: Date.now()
      }));
    };

    // 2. Rich Hemi-Sync activity event
    const handleHemiSyncActivity = (e: any) => {
      const detail = e.detail;
      if (!detail) return;

      setHemiSyncState(prev => {
        let band: BrainwaveBand = detail.waveBand || prev.waveBand;
        const beat = detail.beatHz ?? prev.beatHz;
        if (beat < 4.0) band = 'delta';
        else if (beat < 8.0) band = 'theta';
        else if (beat <= 13.0) band = 'alpha';
        else if (beat < 30.0) band = 'beta';
        else band = 'gamma';

        return {
          ...prev,
          isPlaying: detail.isPlaying ?? prev.isPlaying,
          stageId: detail.stageId ?? prev.stageId,
          stageName: detail.stageName ?? prev.stageName,
          carrierHz: detail.carrierHz ?? prev.carrierHz,
          beatHz: beat,
          waveBand: band,
          coherencePercent: detail.coherence ?? prev.coherencePercent,
          spatialOrbitAngle: detail.orbitAngle ?? prev.spatialOrbitAngle,
          sourceModule: detail.sourceModule ?? 'Hemi-Sync Engine',
          lastUpdated: Date.now()
        };
      });
    };

    // 3. Coherence Burst Triggered event
    const handleCoherenceBurst = (e: any) => {
      const burst = e.detail;
      // Inject energy burst into simulation
      if (particlesRef.current.length > 0) {
        particlesRef.current.forEach(p => {
          p.burstEnergy = 1.0;
          p.vx = (p.vx || 0) + (Math.random() - 0.5) * 12;
          p.vy = (p.vy || 0) + (Math.random() - 0.5) * 12;
        });
      }
      // Add shockwave at center
      if (canvasRef.current) {
        shockwavesRef.current.push({
          x: canvasRef.current.width / (2 * (window.devicePixelRatio || 1)),
          y: canvasRef.current.height / (2 * (window.devicePixelRatio || 1)),
          radius: 10,
          maxRadius: 280,
          opacity: 1,
          color: '#f59e0b'
        });
      }
      setHemiSyncState(prev => ({
        ...prev,
        coherencePercent: Math.min(100, Math.max(prev.coherencePercent, burst?.matchedScore || 98.5)),
        lastUpdated: Date.now()
      }));
    };

    // 4. Subscribe to engine state
    const unsubEngine = engine.subscribe(() => {
      const liveCoh = engine.state.stateVector?.coherence;
      if (typeof liveCoh === 'number') {
        setHemiSyncState(prev => ({
          ...prev,
          coherencePercent: liveCoh
        }));
      }
    });

    // 5. Quantum Audio Layer update event
    const handleQuantumAudioUpdate = (e: any) => {
      const detail = e.detail;
      if (!detail) return;
      quantumAudioSyncRef.current = detail;
      setQuantumAudioSync({
        isActive: Boolean(detail.isActive),
        carrierHz: detail.carrierHz || 432,
        beatHz: detail.beatHz || 10.5,
        targetBeatHz: detail.targetBeatHz || 10.5,
        waveBand: detail.waveBand || 'alpha',
        trend: detail.trend || 'stable',
        trendSlope: detail.trendSlope || 0,
        frequencyShiftRate: detail.frequencyShiftRate || 0,
        beatPhase: detail.beatPhase || 0,
        beatPulse: detail.beatPulse || 0,
        isPhaseLocked: Boolean(detail.isPhaseLocked)
      });
    };

    window.addEventListener('quantum:audioStateChanged', handleAudioChanged);
    window.addEventListener('quantum:hemiSyncActivity', handleHemiSyncActivity);
    window.addEventListener('quantum:coherenceBurstTriggered', handleCoherenceBurst);
    window.addEventListener('quantum:quantumAudioLayerUpdate', handleQuantumAudioUpdate);

    return () => {
      window.removeEventListener('quantum:audioStateChanged', handleAudioChanged);
      window.removeEventListener('quantum:hemiSyncActivity', handleHemiSyncActivity);
      window.removeEventListener('quantum:coherenceBurstTriggered', handleCoherenceBurst);
      window.removeEventListener('quantum:quantumAudioLayerUpdate', handleQuantumAudioUpdate);
      unsubEngine();
    };
  }, []);

  // Monitor Coherence Score during meditation and trigger Vibration API haptic feedback on new thresholds
  useEffect(() => {
    hapticFeedback.evaluateCoherenceScore(hemiSyncState.coherencePercent, hemiSyncState.isPlaying);
  }, [hemiSyncState.coherencePercent, hemiSyncState.isPlaying]);

  // Listen to haptic threshold milestone events for UI notification
  useEffect(() => {
    const handleThresholdCrossed = (e: any) => {
      const detail = e.detail;
      if (!detail) return;
      setHapticBanner({ threshold: detail.threshold, name: detail.name });
      setTimeout(() => setHapticBanner(null), 3800);
    };

    window.addEventListener('quantum:hapticCoherenceThresholdCrossed', handleThresholdCrossed);
    return () => window.removeEventListener('quantum:hapticCoherenceThresholdCrossed', handleThresholdCrossed);
  }, []);

  // Persist heart-rate overlay visibility
  useEffect(() => {
    try {
      localStorage.setItem('qb_show_heart_rate_overlay_v1', String(showHeartRateOverlay));
    } catch {}
  }, [showHeartRateOverlay]);

  // Sync with live heart rate from WebcamHeartRateScanner and hrvSimulationEngine
  useEffect(() => {
    // 1. Subscribe to hrvSimulationEngine for real-time cardiac dynamics
    const unsubHrv = hrvSimulationEngine.subscribe((hrvState) => {
      setHeartRateTelemetry(prev => ({
        ...prev,
        bpm: hrvState.heartRate,
        hrv: hrvState.rmssd,
        systolicImpulse: hrvState.systolicImpulse,
        coherencePercent: hrvState.coherencePercent,
        lastUpdated: Date.now()
      }));
    });

    // 2. Custom event from WebcamHeartRateScanner
    const handleHeartRateUpdate = (e: any) => {
      const detail = e.detail;
      if (!detail) return;
      setHeartRateTelemetry(prev => ({
        ...prev,
        bpm: detail.bpm || prev.bpm,
        hrv: detail.hrv || prev.hrv,
        isLiveWebcam: true,
        lastUpdated: Date.now()
      }));
    };

    // 3. Scanner camera status changed
    const handleScannerStatus = (e: any) => {
      const detail = e.detail;
      if (!detail) return;
      setHeartRateTelemetry(prev => ({
        ...prev,
        isLiveWebcam: Boolean(detail.isScanning)
      }));
    };

    window.addEventListener('quantum:heartRateUpdated', handleHeartRateUpdate);
    window.addEventListener('quantum:webcamScannerStatusChanged', handleScannerStatus);

    return () => {
      unsubHrv();
      window.removeEventListener('quantum:heartRateUpdated', handleHeartRateUpdate);
      window.removeEventListener('quantum:webcamScannerStatusChanged', handleScannerStatus);
    };
  }, []);

  // --- Initialize Web Audio Sound Generator for Visualizer ---
  const toggleAudioTone = () => {
    if (isAudioToned) {
      // Stop
      try {
        if (oscLRef.current) { oscLRef.current.stop(); oscLRef.current.disconnect(); oscLRef.current = null; }
        if (oscRRef.current) { oscRRef.current.stop(); oscRRef.current.disconnect(); oscRRef.current = null; }
      } catch { /* ignore */ }
      setIsAudioToned(false);
    } else {
      // Start
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') ctx.resume();

        const merger = ctx.createChannelMerger(2);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.18, ctx.currentTime);

        const oscL = ctx.createOscillator();
        oscL.type = 'sine';
        oscL.frequency.setValueAtTime(hemiSyncState.carrierHz, ctx.currentTime);
        oscL.connect(merger, 0, 0);

        const oscR = ctx.createOscillator();
        oscR.type = 'sine';
        oscR.frequency.setValueAtTime(hemiSyncState.carrierHz + hemiSyncState.beatHz, ctx.currentTime);
        oscR.connect(merger, 0, 1);

        merger.connect(gain);
        gain.connect(ctx.destination);

        oscL.start();
        oscR.start();

        oscLRef.current = oscL;
        oscRRef.current = oscR;
        gainNodeRef.current = gain;
        setIsAudioToned(true);
      } catch (err) {
        console.warn('Audio Tone failed', err);
      }
    }
  };

  // Sync frequency updates to audio tone if running
  useEffect(() => {
    if (isAudioToned && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      if (oscLRef.current) {
        oscLRef.current.frequency.setTargetAtTime(hemiSyncState.carrierHz, now, 0.2);
      }
      if (oscRRef.current) {
        oscRRef.current.frequency.setTargetAtTime(hemiSyncState.carrierHz + hemiSyncState.beatHz, now, 0.2);
      }
    }
  }, [hemiSyncState.carrierHz, hemiSyncState.beatHz, isAudioToned]);

  // Clean up audio context on unmount
  useEffect(() => {
    return () => {
      try {
        if (oscLRef.current) { oscLRef.current.stop(); oscLRef.current.disconnect(); }
        if (oscRRef.current) { oscRRef.current.stop(); oscRRef.current.disconnect(); }
      } catch { /* ignore */ }
    };
  }, []);

  // --- D3 Particle System Initialization & Physics Simulation ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.clientWidth || 800;
    let height = canvas.clientHeight || 520;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    // Generate initial D3 particles
    const particles: FieldParticle[] = [];
    const count = particleCount;
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.min(width, height) * 0.44;

    for (let i = 0; i < count; i++) {
      // Partition into Left, Right, Center, and Ambient field
      let hemisphere: FieldParticle['hemisphere'] = 'field';
      if (i < count * 0.42) hemisphere = 'left';
      else if (i < count * 0.84) hemisphere = 'right';
      else if (i < count * 0.94) hemisphere = 'center';

      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const orbitTier = (i % 6) + 1;
      const orbitR = (orbitTier / 6) * maxRadius;

      const initX = centerX + Math.cos(angle) * (orbitR * 0.5 + Math.random() * 40);
      const initY = centerY + Math.sin(angle) * (orbitR * 0.5 + Math.random() * 40);

      particles.push({
        id: i,
        x: initX,
        y: initY,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        radius: hemisphere === 'center' ? 3.5 : 2.0 + Math.random() * 1.8,
        baseRadius: 2.0 + Math.random() * 1.8,
        charge: hemisphere === 'center' ? -35 : -14,
        phase: Math.random() * Math.PI * 2,
        phaseSpeed: (0.015 + Math.random() * 0.02) * (hemiSyncState.beatHz / 10),
        hemisphere,
        band: hemiSyncState.waveBand,
        orbitIndex: orbitTier,
        targetOrbitRadius: orbitR,
        angle,
        spinDir: i % 2 === 0 ? 1 : -1,
        resonance: 0.8 + Math.random() * 0.2,
        burstEnergy: 0,
        pulseOffset: Math.random() * Math.PI * 2,
        color: colorScale(Math.random()),
        mass: (hemisphere === 'center' ? 3.8 : 2.2) * (hemisphere === 'center' ? 3.8 : 2.2),
        collisionFlash: 0
      });
    }

    particlesRef.current = particles;

    // D3 ManyBody Force: Repulsion modulated by coherence
    // At high coherence (>80%), repulsion is smooth and harmonic (-18).
    // At low coherence, repulsion is erratic and chaotic (-45).
    const coherenceNorm = (hemiSyncState.coherencePercent - 50) / 50; // -1 to 1
    const chargeStrength = -22 + coherenceNorm * 6;

    // Build D3 Force Simulation
    const simulation = d3.forceSimulation<FieldParticle>(particles)
      .alphaDecay(0.006) // keep running gently
      .velocityDecay(0.18) // smooth viscosity
      .force('center', d3.forceCenter(centerX, centerY).strength(0.04))
      .force('charge', d3.forceManyBody<FieldParticle>().strength((d) => d.charge || chargeStrength))
      .force('collide', d3.forceCollide<FieldParticle>().radius((d) => d.radius * 1.8).iterations(1));

    // Custom D3 Coherence Field Force
    simulation.force('coherenceField', () => {
      const time = performance.now() * 0.001;
      const coh = hemiSyncState.coherencePercent / 100; // 0 to 1
      const beat = Math.max(0.5, hemiSyncState.beatHz);
      const isPlaying = hemiSyncState.isPlaying;
      const speedMultiplier = isPlaying ? 1.4 : 0.7;
      const breathPhaseScale = 1 + 0.06 * Math.sin(time * 0.8);

      const dipoleOffset = (width * 0.20) * (1 - coh * 0.3); // bilateral foci pull closer as coherence rises

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // 1. Decay burst energy smoothly
        if (p.burstEnergy > 0.005) {
          p.burstEnergy *= 0.94;
        } else {
          p.burstEnergy = 0;
        }

        // 2. Phase update driven by Quantum Audio Layer or Hemi-Sync beat frequency
        const audioSync = quantumAudioSyncRef.current;
        if (audioSync && audioSync.isActive) {
          p.phase += p.phaseSpeed * (audioSync.beatHz / 8) * (speedMultiplier * 1.15);
          // Frequency shift dynamics: acceleration when shifting up, harmonic relaxation when shifting down
          if (audioSync.frequencyShiftRate > 0.08) {
            p.vx = (p.vx || 0) * (1 + 0.008 * Math.min(2.5, audioSync.frequencyShiftRate));
            p.vy = (p.vy || 0) * (1 + 0.008 * Math.min(2.5, audioSync.frequencyShiftRate));
          } else if (audioSync.frequencyShiftRate < -0.08) {
            p.vx = (p.vx || 0) * 0.992;
            p.vy = (p.vy || 0) * 0.992;
          }
        } else {
          p.phase += p.phaseSpeed * (beat / 8) * speedMultiplier;
        }

        // 3. Topology-specific Field Laws
        if (topology === 'torus') {
          // Toroidal Vortex Flow: dual rotating lobes circulating into center
          const dx = p.x - centerX;
          const dy = p.y - centerY;
          const dist = Math.hypot(dx, dy) || 1;
          const angle = Math.atan2(dy, dx);

          // Tangential vortex velocity
          const tangentialSpeed = (beat * 0.12 * speedMultiplier) * (150 / (dist + 50));
          const vortexVx = -Math.sin(angle) * tangentialSpeed * (p.spinDir);
          const vortexVy = Math.cos(angle) * tangentialSpeed * (p.spinDir);

          // Radial harmonic standing wave pull
          const targetR = p.targetOrbitRadius * breathPhaseScale;
          const radialErr = targetR - dist;
          const radialFx = (dx / dist) * radialErr * 0.04 * coh;
          const radialFy = (dy / dist) * radialErr * 0.04 * coh;

          p.vx = (p.vx || 0) + vortexVx * 0.06 + radialFx;
          p.vy = (p.vy || 0) + vortexVy * 0.06 + radialFy;

        } else if (topology === 'bilateral') {
          // Bilateral Hemispheric Entrainment: Left focus (-X) and Right focus (+X)
          const targetFocusX = p.hemisphere === 'left' 
            ? centerX - dipoleOffset 
            : p.hemisphere === 'right' 
              ? centerX + dipoleOffset 
              : centerX;
          const targetFocusY = centerY;

          const dx = targetFocusX - p.x;
          const dy = targetFocusY - p.y;
          const dist = Math.hypot(dx, dy) || 1;

          // Pull to hemisphere focus
          p.vx = (p.vx || 0) + (dx / dist) * 0.08 * (1.1 - coh * 0.4);
          p.vy = (p.vy || 0) + (dy / dist) * 0.08 * (1.1 - coh * 0.4);

          // When coherence is high, bridge particles entrain into vertical standing wave across center
          if (coh > 0.75) {
            const bridgeXErr = centerX - p.x;
            const standingWave = Math.sin(p.y * 0.02 + p.phase) * 1.5;
            p.vx = (p.vx || 0) + (bridgeXErr * 0.01) * coh + standingWave * 0.04;
          }

          // Orbital spin around hemisphere focus
          const spinAngle = Math.atan2(p.y - targetFocusY, p.x - targetFocusX);
          const spinSpeed = (p.hemisphere === 'left' ? 1 : -1) * 0.8 * speedMultiplier;
          p.vx = (p.vx || 0) - Math.sin(spinAngle) * spinSpeed * 0.05;
          p.vy = (p.vy || 0) + Math.cos(spinAngle) * spinSpeed * 0.05;

        } else if (topology === 'mandala') {
          // Harmonic Standing Wave Mandala: N-fold polar symmetry
          // Delta: 4-fold, Theta: 6-fold, Alpha: 8-fold, Beta: 10-fold, Gamma: 12-fold
          const petals = hemiSyncState.waveBand === 'delta' ? 4 
            : hemiSyncState.waveBand === 'theta' ? 6 
            : hemiSyncState.waveBand === 'alpha' ? 8 
            : hemiSyncState.waveBand === 'beta' ? 10 : 12;

          const dx = p.x - centerX;
          const dy = p.y - centerY;
          const dist = Math.hypot(dx, dy) || 1;
          const angle = Math.atan2(dy, dx);

          // Rosette radius: r = R * (1 + 0.3 * cos(N * theta))
          const rosetteR = (p.targetOrbitRadius * 0.9) * (1 + 0.28 * Math.cos(petals * angle + time * 0.4));
          const rErr = rosetteR - dist;

          p.vx = (p.vx || 0) + (dx / dist) * rErr * 0.06 * coh;
          p.vy = (p.vy || 0) + (dy / dist) * rErr * 0.06 * coh;

          // Slow rotation of entire mandala
          const rotSpeed = 0.4 * speedMultiplier;
          p.vx = (p.vx || 0) - Math.sin(angle) * rotSpeed * 0.04;
          p.vy = (p.vy || 0) + Math.cos(angle) * rotSpeed * 0.04;

        } else {
          // Superposition Probability Cloud: quantum tunneling and wave dispersion
          const dx = p.x - centerX;
          const dy = p.y - centerY;
          const dist = Math.hypot(dx, dy) || 1;

          // Gentle central gravity + probabilistic quantum fluctuation
          p.vx = (p.vx || 0) - (dx / dist) * 0.05 + (Math.random() - 0.5) * (1 - coh * 0.8) * 2;
          p.vy = (p.vy || 0) - (dy / dist) * 0.05 + (Math.random() - 0.5) * (1 - coh * 0.8) * 2;

          // Wave interference ripples
          const kWave = 0.05;
          const waveForce = Math.sin(dist * kWave - time * beat) * 0.8 * coh;
          p.vx = (p.vx || 0) + (dx / dist) * waveForce * 0.1;
          p.vy = (p.vy || 0) + (dy / dist) * waveForce * 0.1;
        }

        // 4. Bound within canvas with soft damping
        const margin = 20;
        if (p.x < margin) p.vx = Math.abs(p.vx || 0) + 1;
        if (p.x > width - margin) p.vx = -Math.abs(p.vx || 0) - 1;
        if (p.y < margin) p.vy = Math.abs(p.vy || 0) + 1;
        if (p.y > height - margin) p.vy = -Math.abs(p.vy || 0) - 1;
      }

      // 5. Dynamic Cursor Interaction & Field Disturbance Force (D3 Event Driven)
      const cur = cursorRef.current;
      if (cur.isActive) {
        const cx = cur.worldX;
        const cy = cur.worldY;
        const cradius = cur.radius * (cur.isDown ? 1.35 : 1.0);
        const mode = cur.mode;
        let disturbedCount = 0;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const dx = cx - p.x;
          const dy = cy - p.y;
          const dist = Math.hypot(dx, dy) || 1;

          if (dist < cradius) {
            disturbedCount++;
            const factor = 1 - (dist / cradius);
            const forceMag = factor * factor * (cur.isDown ? 3.8 : 2.0);

            if (mode === 'pull') {
              // Pull particles toward cursor (gravitational field disturbance)
              p.vx = (p.vx || 0) + (dx / dist) * forceMag;
              p.vy = (p.vy || 0) + (dy / dist) * forceMag;
              p.burstEnergy = Math.min(1, (p.burstEnergy || 0) + factor * 0.12);
            } else if (mode === 'push') {
              // Push particles away (entropy dispersion / scattering)
              p.vx = (p.vx || 0) - (dx / dist) * forceMag * 1.6;
              p.vy = (p.vy || 0) - (dy / dist) * forceMag * 1.6;
              p.burstEnergy = Math.min(1, (p.burstEnergy || 0) + factor * 0.22);
            } else if (mode === 'vortex') {
              // Spin particles around cursor in a miniature quantum cyclone
              const angle = Math.atan2(dy, dx);
              p.vx = (p.vx || 0) - Math.sin(angle) * forceMag * 1.8 + (dx / dist) * forceMag * 0.3;
              p.vy = (p.vy || 0) + Math.cos(angle) * forceMag * 1.8 + (dy / dist) * forceMag * 0.3;
              p.burstEnergy = Math.min(1, (p.burstEnergy || 0) + factor * 0.15);
            } else if (mode === 'realign') {
              // Manual re-alignment: dampen turbulent velocity, align phase, pull onto natural harmonic radius
              p.vx = (p.vx || 0) * 0.82;
              p.vy = (p.vy || 0) * 0.82;
              p.phase = p.phase * 0.88 + 0.12 * (time * beat);
              p.burstEnergy = Math.max(0, (p.burstEnergy || 0) - 0.08);

              // Pull toward particle's natural target orbit
              const natDx = centerX - p.x;
              const natDy = centerY - p.y;
              const natDist = Math.hypot(natDx, natDy) || 1;
              const err = p.targetOrbitRadius - natDist;
              p.vx += -(natDx / natDist) * err * 0.08;
              p.vy += -(natDy / natDist) * err * 0.08;
            }
          }
        }
        cur.disturbedCount = disturbedCount;
      } else {
        cur.disturbedCount = 0;
      }

      // 6. Particle-Particle Collision Detection & Trajectory Deflection (D3 Quadtree Algorithm)
      if (enableCollisions && particles.length > 1) {
        const tree = d3.quadtree<FieldParticle>()
          .x(d => d.x)
          .y(d => d.y)
          .addAll(particles);

        let collisionsInTick = 0;
        const baseElasticity = collisionElasticity;
        // When field is disturbed by cursor, collisions bounce with amplified kinetic excitation
        const effectiveElasticity = cur.isActive && cur.disturbedCount > 0 
          ? Math.min(1.3, baseElasticity * 1.25) 
          : baseElasticity;

        for (let i = 0; i < particles.length; i++) {
          const p1 = particles[i];
          const r1 = p1.radius * 1.25;

          tree.visit((node, x0, y0, x1, y1) => {
            if (!node.length) {
              let leaf: any = node;
              do {
                const p2: FieldParticle = leaf.data;
                if (p2 && p2.id > p1.id) {
                  const r2 = p2.radius * 1.25;
                  const minDist = r1 + r2;
                  const dx = p2.x - p1.x;
                  const dy = p2.y - p1.y;
                  const distSq = dx * dx + dy * dy;

                  // Collision intersection detected!
                  if (distSq < minDist * minDist && distSq > 0.0001) {
                    const dist = Math.sqrt(distSq);
                    collisionsInTick++;

                    // A. Normal unit vector along line of impact
                    const nx = dx / dist;
                    const ny = dy / dist;

                    // B. Overlap resolution (shift positions apart so they don't interpenetrate)
                    const overlap = minDist - dist;
                    const m1 = p1.mass || 4;
                    const m2 = p2.mass || 4;
                    const totalMass = m1 + m2;
                    const shift1 = overlap * (m2 / totalMass);
                    const shift2 = overlap * (m1 / totalMass);

                    p1.x -= nx * shift1;
                    p1.y -= ny * shift1;
                    p2.x += nx * shift2;
                    p2.y += ny * shift2;

                    // C. 2D Elastic Momentum Exchange & Trajectory Bounce
                    const v1x = p1.vx || 0;
                    const v1y = p1.vy || 0;
                    const v2x = p2.vx || 0;
                    const v2y = p2.vy || 0;

                    // Relative velocity
                    const dvx = v1x - v2x;
                    const dvy = v1y - v2y;
                    const vn = dvx * nx + dvy * ny; // velocity along impact normal

                    // Only apply bounce impulse if particles are moving toward each other
                    if (vn > 0) {
                      const impulse = ((1 + effectiveElasticity) * vn) / (1 / m1 + 1 / m2);

                      p1.vx = v1x - (impulse / m1) * nx;
                      p1.vy = v1y - (impulse / m1) * ny;
                      p2.vx = v2x + (impulse / m2) * nx;
                      p2.vy = v2y + (impulse / m2) * ny;

                      // D. Field Disturbance Feedback: Excitation, Phase Shift & Flash
                      p1.burstEnergy = Math.min(1, (p1.burstEnergy || 0) + 0.35);
                      p2.burstEnergy = Math.min(1, (p2.burstEnergy || 0) + 0.35);
                      p1.collisionFlash = 1.0;
                      p2.collisionFlash = 1.0;
                      p1.phase = (p1.phase + 0.22) % (Math.PI * 2);
                      p2.phase = (p2.phase - 0.22) % (Math.PI * 2);

                      // E. Spawn dynamic micro-spark at collision contact point
                      if (collisionSparksRef.current.length < 50) {
                        const midX = (p1.x + p2.x) * 0.5;
                        const midY = (p1.y + p2.y) * 0.5;
                        collisionSparksRef.current.push({
                          x: midX,
                          y: midY,
                          vx: -ny * (Math.random() - 0.5) * 3.5 + (nx * (Math.random() - 0.5) * 2),
                          vy: nx * (Math.random() - 0.5) * 3.5 + (ny * (Math.random() - 0.5) * 2),
                          radius: 1.2 + Math.random() * 1.4,
                          opacity: 0.95,
                          color: Math.random() > 0.5 ? '#f59e0b' : '#38bdf8'
                        });
                      }
                    }
                  }
                }
              } while ((leaf = leaf.next));
            }

            // Quadtree pruning: skip branches that cannot intersect
            const searchR = p1.radius * 3.5;
            return x0 > p1.x + searchR || x1 < p1.x - searchR || y0 > p1.y + searchR || y1 < p1.y - searchR;
          });
        }

        collisionTrackerRef.current.collisionsAccum += collisionsInTick;
      }
    });

    simulationRef.current = simulation;

    // --- Interactive D3 Drag Behavior on Canvas ---
    const dragBehavior = d3.drag<HTMLCanvasElement, FieldParticle>()
      .subject((event) => {
        const [mx, my] = d3.pointer(event, canvas);
        const [wx, wy] = currentTransform.invert([mx, my]);
        return simulation.find(wx, wy, 40);
      })
      .on('start', (event) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        event.subject.fx = event.subject.x;
        event.subject.fy = event.subject.y;
      })
      .on('drag', (event) => {
        const [wx, wy] = currentTransform.invert([event.x, event.y]);
        event.subject.fx = wx;
        event.subject.fy = wy;
      })
      .on('end', (event) => {
        if (!event.active) simulation.alphaTarget(0);
        event.subject.fx = null;
        event.subject.fy = null;
      });

    const d3Canvas = d3.select(canvas);
    d3Canvas.call(dragBehavior as any);

    // --- D3 Zoom / Pan Behavior (Filtered to preserve direct pointer interaction) ---
    let currentTransform = d3.zoomIdentity;
    const zoomBehavior = d3.zoom<HTMLCanvasElement, unknown>()
      .scaleExtent([0.65, 2.5])
      .filter((event) => {
        return event.type === 'wheel' || event.shiftKey || (event.type === 'mousedown' && event.button === 1);
      })
      .on('zoom', (event) => {
        currentTransform = event.transform;
        zoomTransformRef.current = event.transform;
      });

    d3Canvas.call(zoomBehavior as any);

    // --- D3 Event Listeners for Cursor Interaction & Field Disturbance ---
    d3Canvas
      .on('pointerenter.coherenceField', (event: PointerEvent) => {
        const [rawX, rawY] = d3.pointer(event, canvas);
        const [wx, wy] = currentTransform.invert([rawX, rawY]);
        cursorRef.current.x = rawX;
        cursorRef.current.y = rawY;
        cursorRef.current.worldX = wx;
        cursorRef.current.worldY = wy;
        cursorRef.current.isActive = true;
        simulation.alphaTarget(0.2).restart();
      })
      .on('pointermove.coherenceField', (event: PointerEvent) => {
        const [rawX, rawY] = d3.pointer(event, canvas);
        const [wx, wy] = currentTransform.invert([rawX, rawY]);
        cursorRef.current.x = rawX;
        cursorRef.current.y = rawY;
        cursorRef.current.worldX = wx;
        cursorRef.current.worldY = wy;
        cursorRef.current.isActive = true;
        if (simulation.alpha() < 0.15) {
          simulation.alpha(0.25).restart();
        }
      })
      .on('pointerdown.coherenceField', () => {
        cursorRef.current.isDown = true;
        simulation.alphaTarget(0.35).restart();
      })
      .on('pointerup.coherenceField', () => {
        cursorRef.current.isDown = false;
        simulation.alphaTarget(0);
      })
      .on('pointerleave.coherenceField pointercancel.coherenceField', () => {
        cursorRef.current.isActive = false;
        cursorRef.current.isDown = false;
        cursorRef.current.disturbedCount = 0;
        setDisturbedParticlesCount(0);
        simulation.alphaTarget(0);
      });

    // --- Main Rendering Loop ---
    let tickCount = 0;
    const render = () => {
      tickCount++;
      const time = performance.now() * 0.001;

      // Handle resize if parent container changed
      if (containerRef.current) {
        const newW = containerRef.current.clientWidth;
        const newH = containerRef.current.clientHeight || 520;
        if (Math.abs(newW - width) > 10 || Math.abs(newH - height) > 10) {
          width = newW;
          height = newH;
          canvas.width = width * dpr;
          canvas.height = height * dpr;
          ctx.scale(dpr, dpr);
          simulation.force('center', d3.forceCenter(width / 2, height / 2));
          simulation.alpha(0.2).restart();
        }
      }

      ctx.save();
      // Apply D3 zoom/pan transform
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const coh = hemiSyncState.coherencePercent / 100;
      const beat = hemiSyncState.beatHz || 10.5;
      const isHemiSyncActive = hemiSyncState.isPlaying;

      // Subtle breathing pulse rate synchronized to Hemi-Sync binaural beat frequency
      const breathCycleHz = beat <= 3.0 
        ? Math.max(0.08, beat * 0.5) 
        : beat <= 8.0 
        ? Math.max(0.1, beat * 0.25) 
        : beat <= 15.0 
        ? (beat / 16) 
        : (beat / 32);

      const breathExpansion = isHemiSyncActive 
        ? 0.5 + 0.5 * Math.sin(2 * Math.PI * breathCycleHz * time)
        : 0;

      const microPulse = isHemiSyncActive 
        ? 0.5 + 0.5 * Math.sin(2 * Math.PI * beat * time)
        : 0;

      const subtleBreathScale = isHemiSyncActive 
        ? (0.016 * breathExpansion + 0.005 * microPulse) * (0.8 + 0.4 * coh)
        : 0;

      // Deep Cosmic Quantum Background with breathing radial expansion
      const baseOuterRadius = Math.max(width, height) * 0.7;
      const breathingOuterRadius = baseOuterRadius * (1 + subtleBreathScale * 2.2);
      const bgGrad = ctx.createRadialGradient(
        width / 2, height / 2, 10 * (1 + subtleBreathScale * 3.0),
        width / 2, height / 2, breathingOuterRadius
      );
      bgGrad.addColorStop(0, isHemiSyncActive ? `rgba(6, 26, 58, ${0.92 + 0.08 * breathExpansion})` : '#040d21');
      bgGrad.addColorStop(0.5, '#020712');
      bgGrad.addColorStop(1, '#010308');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Zoom transform
      ctx.translate(currentTransform.x, currentTransform.y);
      ctx.scale(currentTransform.k, currentTransform.k);

      // --- Dynamic Speed Calculation & Color Cycle Rhythm Feedback Loop ---
      let totalSpeedInstant = 0;
      for (let i = 0; i < particles.length; i++) {
        totalSpeedInstant += Math.hypot(particles[i].vx || 0, particles[i].vy || 0);
      }
      const instAvgSpeed = particles.length > 0 ? (totalSpeedInstant / particles.length) : 1.0;

      // Exponential moving average for smooth, organic breathing transition
      avgSpeedRef.current = avgSpeedRef.current * 0.90 + instAvgSpeed * 0.10;
      const currentAvgSpd = avgSpeedRef.current;

      // Advance dynamic color cycle phase proportional to average particle speed
      if (enableColorCycle) {
        // High speed -> faster rhythmic rotation through the color spectrum
        const speedMultiplier = Math.max(0.2, currentAvgSpd);
        const advanceDeg = speedMultiplier * 0.75 * colorCycleRate;
        colorCyclePhaseRef.current = (colorCyclePhaseRef.current + advanceDeg) % 360;
      }
      const globalPhase = colorCyclePhaseRef.current;

      // Dynamic Color Resolver based on speed, Quantum Aura profile, and chosen mode
      const getDynamicParticleColor = (p: FieldParticle, indSpeed: number) => {
        const aura = quantumAuraProfileRef.current;
        if (!enableColorCycle) {
          const isLeft = p.hemisphere === 'left';
          const isCenter = p.hemisphere === 'center';
          return isCenter ? aura.centerColor : isLeft ? aura.leftColor : aura.rightColor;
        }

        // Relative speed ratio for relativistic kinetic chromatic shift
        const speedRelRatio = currentAvgSpd > 0.001 ? indSpeed / currentAvgSpd : 1.0;
        const speedPhaseOffset = (speedRelRatio - 1) * 35;

        if (colorCycleMode === 'spectral') {
          // Full 360° Spectral Cycle anchored on user's personal Quantum Aura Base Hue
          let baseHue = aura.baseHue + globalPhase + speedPhaseOffset;
          if (p.hemisphere === 'left') {
            baseHue = (baseHue - 26) % 360;
          } else if (p.hemisphere === 'right') {
            baseHue = (baseHue + 38) % 360;
          } else if (p.hemisphere === 'center') {
            baseHue = (baseHue + 180) % 360;
          }
          const hue = (baseHue + 360) % 360;
          const sat = Math.min(100, Math.max(50, aura.saturation + (speedRelRatio - 1) * 12));
          const light = Math.min(85, Math.max(45, aura.lightness + (p.burstEnergy || 0) * 22));
          return `hsl(${hue.toFixed(1)}, ${sat.toFixed(1)}%, ${light.toFixed(1)}%)`;

        } else if (colorCycleMode === 'doppler') {
          // Kinetic Thermal Doppler: Cool blue/indigo (slow) -> Emerald -> Golden Amber -> Plasma Rose (fast)
          const normSpeed = Math.min(1, indSpeed / 4.0);
          let hue: number;
          if (normSpeed < 0.3) {
            hue = 240 - (normSpeed / 0.3) * 55; // 240 -> 185
          } else if (normSpeed < 0.65) {
            hue = 185 - ((normSpeed - 0.3) / 0.35) * 140; // 185 -> 45
          } else {
            hue = 45 - ((normSpeed - 0.65) / 0.35) * 85; // 45 -> -40 (320)
          }
          const finalHue = (hue + globalPhase * 0.15 + 360) % 360;
          const sat = Math.min(100, 80 + normSpeed * 20);
          const light = Math.min(90, 52 + normSpeed * 25 + (p.burstEnergy || 0) * 20);
          return `hsl(${finalHue.toFixed(1)}, ${sat.toFixed(1)}%, ${light.toFixed(1)}%)`;

        } else {
          // 'octave' - Brainwave Harmonic Octave Cycle
          let bandBaseHue = 200; // Alpha
          if (hemiSyncState.waveBand === 'delta') bandBaseHue = 250;
          else if (hemiSyncState.waveBand === 'theta') bandBaseHue = 155;
          else if (hemiSyncState.waveBand === 'beta') bandBaseHue = 35;
          else if (hemiSyncState.waveBand === 'gamma') bandBaseHue = 295;

          const oscillation = Math.sin((globalPhase * Math.PI) / 180) * 45;
          const hemisphereOffset = p.hemisphere === 'left' ? -25 : p.hemisphere === 'right' ? 25 : 0;
          const hue = (bandBaseHue + oscillation + hemisphereOffset + speedPhaseOffset + 360) % 360;
          const sat = Math.min(100, 75 + currentAvgSpd * 8);
          const light = Math.min(85, 54 + (p.burstEnergy || 0) * 25);
          return `hsl(${hue.toFixed(1)}, ${sat.toFixed(1)}%, ${light.toFixed(1)}%)`;
        }
      };

      // 1. Draw Harmonic Standing Wave Reference Rings
      if (showHarmonicRings) {
        ctx.save();
        const ringsCount = 5;
        const baseRadius = Math.min(width, height) * 0.08;

        for (let r = 1; r <= ringsCount; r++) {
          const ringR = baseRadius * r * (1 + 0.02 * Math.sin(time * 1.2 + r) + subtleBreathScale * 1.8);
          ctx.beginPath();
          ctx.arc(centerX, centerY, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = r === 3 
            ? `rgba(56, 189, 248, ${0.15 * coh})` 
            : `rgba(99, 102, 241, ${0.07 * coh})`;
          ctx.lineWidth = r === 3 ? 1.5 : 0.8;
          ctx.setLineDash(r % 2 === 0 ? [4, 6] : []);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.restore();

        // Central Singularity Breathing Glow Aura (Synchronized to Hemi-Sync Beat)
        if (isHemiSyncActive) {
          ctx.save();
          const auraPulseRadius = (Math.min(width, height) * 0.22) * (1 + subtleBreathScale * 3.5);
          const auraGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, auraPulseRadius);
          const pulseColor = currentAccentColor || '#38bdf8';
          auraGrad.addColorStop(0, `${pulseColor}1a`);
          auraGrad.addColorStop(0.55, `${pulseColor}07`);
          auraGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = auraGrad;
          ctx.beginPath();
          ctx.arc(centerX, centerY, auraPulseRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // 2. Draw Vector Flow / Torus Horizon Axis
      if (showVectorFlow) {
        ctx.save();
        // Central Meridian (Corpus Callosum / Pineal Alignment)
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - height * 0.38);
        ctx.lineTo(centerX, centerY + height * 0.38);
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.12 * coh})`;
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        ctx.stroke();

        // 3D Spatial Audio Steering Vector (if active)
        if (hemiSyncState.spatialOrbitAngle !== undefined) {
          const orbitRad = (hemiSyncState.spatialOrbitAngle * Math.PI) / 180;
          const vectorR = Math.min(width, height) * 0.38;
          const steerX = centerX + Math.sin(orbitRad) * vectorR;
          const steerY = centerY - Math.cos(orbitRad) * vectorR;

          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(steerX, steerY);
          ctx.strokeStyle = `rgba(245, 158, 11, ${0.25 * coh})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Satellite beacon on orbit
          ctx.beginPath();
          ctx.arc(steerX, steerY, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#f59e0b';
          ctx.fill();
        }
        ctx.restore();
      }

      // 3. Compute D3 Delaunay Triangulation for Coherence Mesh
      let linksCount = 0;
      if (showDelaunayMesh && particles.length > 2) {
        try {
          const points: [number, number][] = particles.map(p => [p.x, p.y]);
          const delaunay = d3.Delaunay.from(points);
          const { halfedges, points: pCoords } = delaunay;

          const maxDistThreshold = 72 * (0.8 + coh * 0.4);

          ctx.save();
          ctx.lineWidth = 0.8;

          for (let e = 0; e < halfedges.length; e++) {
            if (e < halfedges[e]) {
              const p1Index = delaunay.triangles[e];
              const p2Index = delaunay.triangles[halfedges[e]];

              const p1 = particles[p1Index];
              const p2 = particles[p2Index];
              if (!p1 || !p2) continue;

              const dx = p1.x - p2.x;
              const dy = p1.y - p2.y;
              const dist = Math.hypot(dx, dy);

              if (dist < maxDistThreshold) {
                linksCount++;
                const proximity = 1 - (dist / maxDistThreshold);
                const isCrossHemisphere = 
                  (p1.hemisphere === 'left' && p2.hemisphere === 'right') ||
                  (p1.hemisphere === 'right' && p2.hemisphere === 'left');

                const aura = quantumAuraProfileRef.current;
                // Cross-hemisphere entrainment links glow with aura center or dynamic tone!
                if (isCrossHemisphere && coh > 0.7) {
                  ctx.strokeStyle = enableColorCycle 
                    ? `hsla(${(aura.baseHue + globalPhase + 180) % 360}, 90%, 65%, ${proximity * coh * 0.75})`
                    : `rgba(245, 158, 11, ${proximity * coh * 0.75})`;
                  ctx.lineWidth = 1.2;
                } else {
                  ctx.strokeStyle = enableColorCycle
                    ? `hsla(${(aura.baseHue + globalPhase) % 360}, 85%, 60%, ${proximity * coh * 0.45})`
                    : `hsla(${(aura.baseHue - 26 + 360) % 360}, ${aura.saturation}%, ${aura.lightness}%, ${proximity * coh * 0.45})`;
                  ctx.lineWidth = 0.8;
                }

                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
              }
            }
          }
          ctx.restore();
        } catch {
          // ignore triangulation edge cases
        }
      }

      // 4. Render Active Quantum Shockwaves & Visual Ripple Disturbance Field
      if (shockwavesRef.current.length > 0) {
        ctx.save();
        shockwavesRef.current = shockwavesRef.current.filter(sw => sw.opacity > 0.015 && sw.radius < sw.maxRadius);

        for (const sw of shockwavesRef.current) {
          // Advance ripple wavefront expansion
          sw.radius += sw.speed;
          const progress = Math.min(1, sw.radius / sw.maxRadius);
          sw.opacity = (1 - progress * progress) * 0.95;
          sw.flashOpacity = Math.max(0, (sw.flashOpacity || 1) - 0.075);

          // A. Epicenter Singularity Flash (Initial Quantum Perturbation)
          if (sw.flashOpacity > 0.02) {
            const flashRadius = Math.min(65, sw.radius * 1.6);
            const flashGrad = ctx.createRadialGradient(sw.x, sw.y, 0, sw.x, sw.y, flashRadius);
            flashGrad.addColorStop(0, '#ffffff');
            flashGrad.addColorStop(0.35, sw.color);
            flashGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');

            ctx.save();
            ctx.globalAlpha = sw.flashOpacity * 0.95;
            ctx.fillStyle = flashGrad;
            ctx.beginPath();
            ctx.arc(sw.x, sw.y, flashRadius, 0, Math.PI * 2);
            ctx.fill();

            // Diffraction Cross-Spikes on epicenter
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.4;
            const spikeLen = flashRadius * 1.25;
            ctx.beginPath();
            ctx.moveTo(sw.x - spikeLen, sw.y);
            ctx.lineTo(sw.x + spikeLen, sw.y);
            ctx.moveTo(sw.x, sw.y - spikeLen);
            ctx.lineTo(sw.x, sw.y + spikeLen);
            ctx.stroke();
            ctx.restore();
          }

          // B. Refractive Annular Meniscus Glow (Water-like Quantum Wavefront)
          const meniscusDepth = (sw.wavelength || 24) * 2.2;
          const innerR = Math.max(0, sw.radius - meniscusDepth);
          if (innerR < sw.radius) {
            const annularGrad = ctx.createRadialGradient(sw.x, sw.y, innerR, sw.x, sw.y, sw.radius);
            annularGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
            annularGrad.addColorStop(0.7, 'rgba(255, 255, 255, 0)');
            annularGrad.addColorStop(0.9, `${sw.color}25`);
            annularGrad.addColorStop(1, `${sw.color}45`);

            ctx.save();
            ctx.globalAlpha = Math.max(0, sw.opacity * 0.55);
            ctx.fillStyle = annularGrad;
            ctx.beginPath();
            ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // C. Concentric Interference Wave Crests (Multi-Wave Ripple Packet)
          const rings = sw.ringsCount || 4;
          const wavelength = sw.wavelength || 24;

          for (let r = 0; r < rings; r++) {
            const crestRadius = sw.radius - r * wavelength;
            if (crestRadius > 2) {
              const crestProgress = r / rings;
              const crestOpacity = Math.max(0, sw.opacity * (1 - crestProgress * 0.32));
              const isLeading = r === 0;

              ctx.save();
              ctx.beginPath();
              ctx.arc(sw.x, sw.y, crestRadius, 0, Math.PI * 2);

              if (isLeading) {
                // Leading wavefront: glowing, prominent high-energy barrier
                ctx.strokeStyle = '#ffffff';
                ctx.globalAlpha = crestOpacity * 0.95;
                ctx.lineWidth = 2.4 * (1 - progress * 0.35);
                ctx.stroke();

                // Outer caustic aura
                ctx.beginPath();
                ctx.arc(sw.x, sw.y, crestRadius, 0, Math.PI * 2);
                ctx.strokeStyle = sw.color;
                ctx.globalAlpha = crestOpacity * 0.85;
                ctx.lineWidth = 4.2 * (1 - progress * 0.3);
                ctx.stroke();
              } else {
                // Trailing harmonic ripples with phase modulation
                ctx.strokeStyle = sw.color;
                ctx.globalAlpha = crestOpacity * 0.6;
                ctx.lineWidth = Math.max(0.8, 1.8 - r * 0.35);
                if (r % 2 === 1) {
                  ctx.setLineDash([5, 6]);
                }
                ctx.stroke();
                ctx.setLineDash([]);
              }
              ctx.restore();
            }
          }

          // D. Physical Field Disturbance: Kinetic Particle Displacement & Wave Diffraction
          const wavePacketDepth = wavelength * rings;
          for (let pIdx = 0; pIdx < particles.length; pIdx++) {
            const p = particles[pIdx];
            const dx = p.x - sw.x;
            const dy = p.y - sw.y;
            const dist = Math.hypot(dx, dy) || 1;

            // Check if particle is currently enveloped by the propagating ripple wave packet
            const distFromLeadingEdge = dist - sw.radius;
            if (distFromLeadingEdge <= 8 && distFromLeadingEdge >= -wavePacketDepth) {
              const normX = dx / dist;
              const normY = dy / dist;

              // Harmonic ripple oscillation: A * sin(k * x - omega * t)
              const ripplePhase = ((dist - sw.radius) / wavelength) * Math.PI * 2;
              const radialWave = Math.sin(ripplePhase) * sw.opacity * (sw.amplitude || 2.4);
              const transverseWave = Math.cos(ripplePhase) * sw.opacity * (sw.amplitude || 2.4) * 0.5;

              // Longitudinal impulse outward
              p.vx = (p.vx || 0) + normX * (radialWave * 2.2 + sw.opacity * 1.6);
              p.vy = (p.vy || 0) + normY * (radialWave * 2.2 + sw.opacity * 1.6);

              // Transverse shear (rotational ripple curl)
              p.vx += -normY * transverseWave * 1.2;
              p.vy += normX * transverseWave * 1.2;

              // Quantum State Luminescent Excitation
              p.burstEnergy = Math.min(1, (p.burstEnergy || 0) + 0.75 * sw.opacity);
              p.collisionFlash = Math.max(p.collisionFlash || 0, 0.95 * sw.opacity);
              p.phase = (p.phase + 0.4) % (Math.PI * 2);

              // Spawn dynamic ripple cavitation micro-spark on high wave energy
              if (collisionSparksRef.current.length < 50 && Math.random() < 0.18) {
                collisionSparksRef.current.push({
                  x: p.x,
                  y: p.y,
                  vx: normX * (Math.random() * 2 + 1.2) + (-normY * (Math.random() - 0.5) * 2),
                  vy: normY * (Math.random() * 2 + 1.2) + (normX * (Math.random() - 0.5) * 2),
                  radius: 1.2 + Math.random() * 1.5,
                  opacity: 0.9,
                  color: sw.color
                });
              }
            }
          }
        }
        ctx.restore();
      }

      // --- Historical Resonance Light Trails (10-second movement memory) ---
      const nowMs = performance.now();
      const currentResonanceSec = resonanceDurationSecRef.current || 10;
      const historyWindowMs = currentResonanceSec * 1000;

      // Sample particle trajectory history every ~50ms
      if (nowMs - lastHistorySampleTimeRef.current >= 50) {
        lastHistorySampleTimeRef.current = nowMs;
        const cutoffTime = nowMs - historyWindowMs;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!p.history) p.history = [];
          p.history.push({ x: p.x, y: p.y, time: nowMs });
          while (p.history.length > 0 && p.history[0].time < cutoffTime) {
            p.history.shift();
          }
        }
      }

      // Render Historical Resonance Light Trails if toggled on
      if (showHistoricalResonanceRef.current && particles.length > 0) {
        ctx.save();
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const hist = p.history;
          if (!hist || hist.length < 2) continue;

          // Resolve dynamic trail chromatic tone anchored on Quantum Aura
          let trailColor: string;
          const aura = quantumAuraProfileRef.current;
          if (enableColorCycle) {
            let h = (aura.baseHue + globalPhase) % 360;
            if (p.hemisphere === 'left') h = (h - 26 + 360) % 360;
            else if (p.hemisphere === 'right') h = (h + 38) % 360;
            else if (p.hemisphere === 'center') h = (h + 180) % 360;
            trailColor = `hsl(${h.toFixed(0)}, ${aura.saturation}%, ${aura.lightness}%)`;
          } else {
            trailColor = p.hemisphere === 'center' ? aura.centerColor : p.hemisphere === 'left' ? aura.leftColor : aura.rightColor;
          }

          const len = hist.length;
          // Divide into 4 temporal chunks (from oldest 10s tail to newest head)
          const chunks = 4;
          const step = Math.max(1, Math.floor(len / chunks));

          for (let c = 0; c < chunks; c++) {
            const startIdx = c * step;
            const endIdx = (c === chunks - 1) ? len - 1 : Math.min(len - 1, (c + 1) * step);
            if (startIdx >= endIdx) continue;

            const progress = (c + 1) / chunks; // 0.25, 0.5, 0.75, 1.0
            const segmentAlpha = Math.max(0.04, progress * progress * 0.65 * (0.6 + coh * 0.4));
            const segmentWidth = Math.max(0.75, progress * 2.1);

            ctx.beginPath();
            ctx.moveTo(hist[startIdx].x, hist[startIdx].y);
            for (let j = startIdx + 1; j <= endIdx; j++) {
              ctx.lineTo(hist[j].x, hist[j].y);
            }
            if (c === chunks - 1) {
              ctx.lineTo(p.x, p.y);
            }

            ctx.strokeStyle = trailColor;
            ctx.globalAlpha = segmentAlpha;
            ctx.lineWidth = segmentWidth;
            ctx.stroke();
          }

          // Luminescent wake glow at recent particle positions if highly energetic
          if (p.burstEnergy > 0.25) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius * 2.0, 0, Math.PI * 2);
            ctx.fillStyle = trailColor;
            ctx.globalAlpha = 0.22 * p.burstEnergy;
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // 5. Render Individual D3 Quanta Particles with Luminescent Glow
      let leftCount = 0;
      let rightCount = 0;
      let totalKinetic = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Track hemispheric distribution
        if (p.x < centerX) leftCount++;
        else rightCount++;

        const speed = Math.hypot(p.vx || 0, p.vy || 0);
        totalKinetic += speed;

        // Dynamic pulsing radius synchronized with Quantum Audio Layer or Hemi-Sync
        const audioSync = quantumAudioSyncRef.current;
        const pulse = (audioSync && audioSync.isActive)
          ? 1 + 0.32 * Math.sin(audioSync.beatPhase + p.pulseOffset) + p.burstEnergy * 1.5
          : 1 + 0.25 * Math.sin(p.phase + time * beat * 0.4) + p.burstEnergy * 1.5;
        const currentRadius = p.radius * pulse;

        // Particle Dynamic Color & Kinetic Excitation
        const particleBaseColor = getDynamicParticleColor(p, speed);

        // Outer Glow
        const glowRad = currentRadius * (2.8 + coh * 1.5 + p.burstEnergy * 3);
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRad);
        grad.addColorStop(0, particleBaseColor);
        grad.addColorStop(0.35, particleBaseColor);
        grad.addColorStop(1, 'rgba(2, 6, 23, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, glowRad, 0, Math.PI * 2);
        ctx.fill();

        // Inner Core Bead
        const isCenter = p.hemisphere === 'center';
        ctx.fillStyle = isCenter ? '#ffffff' : (p.burstEnergy > 0.4 ? '#ffffff' : particleBaseColor);
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
        ctx.fill();

        // Collision Impact Flash Ring
        if (p.collisionFlash > 0.04) {
          ctx.beginPath();
          const flashRad = currentRadius * (1.2 + (1 - p.collisionFlash) * 1.5);
          ctx.arc(p.x, p.y, flashRad, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 255, 255, ${p.collisionFlash * 0.85})`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
          p.collisionFlash *= 0.86;
        }
      }

      // Render Active Collision Micro-Sparks
      if (collisionSparksRef.current.length > 0) {
        ctx.save();
        collisionSparksRef.current = collisionSparksRef.current.filter(sp => sp.opacity > 0.04);
        for (let s = 0; s < collisionSparksRef.current.length; s++) {
          const sp = collisionSparksRef.current[s];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vx *= 0.91;
          sp.vy *= 0.91;
          sp.opacity *= 0.89;

          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.radius * sp.opacity, 0, Math.PI * 2);
          ctx.fillStyle = sp.color;
          ctx.globalAlpha = sp.opacity;
          ctx.fill();
        }
        ctx.restore();
      }

      // 6. Draw Singularity Core (Central Quantum Node)
      ctx.save();
      const audioSync = quantumAudioSyncRef.current;
      const corePulse = (audioSync && audioSync.isActive)
        ? 1 + 0.28 * Math.cos(audioSync.beatPhase)
        : 1 + 0.15 * Math.sin(time * (beat * 0.8));
      const coreRadius = 14 * corePulse * (0.8 + coh * 0.4);

      // Acoustic crest standing ripple trigger when Quantum Audio Layer is active
      if (audioSync && audioSync.isActive && audioSync.beatPulse > 0.95) {
        const nowMs = performance.now();
        const minInterval = (1000 / Math.max(1, audioSync.beatHz)) * 0.72;
        if (nowMs - lastAcousticRippleRef.current > minInterval) {
          lastAcousticRippleRef.current = nowMs;
          const rippleColor = audioSync.trend === 'rising' ? '#38bdf8' : audioSync.trend === 'falling' ? '#c084fc' : '#34d399';
          shockwavesRef.current.push({
            id: nowMs,
            x: centerX,
            y: centerY,
            radius: 8,
            maxRadius: Math.min(width, height) * 0.52,
            speed: 5.2 + audioSync.beatHz * 0.12,
            opacity: 0.75,
            color: rippleColor,
            wavelength: 20,
            amplitude: 2.0,
            ringsCount: 2,
            flashOpacity: 0.25
          });
        }
      }
      const coreGrad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, coreRadius * 2.8);
      const aura = quantumAuraProfileRef.current;
      const coreHue = enableColorCycle ? `hsl(${(aura.baseHue + globalPhase) % 360}, 90%, 65%)` : aura.hex;
      const coreHalo = enableColorCycle ? `hsla(${(aura.baseHue + globalPhase) % 360}, 90%, 65%, 0.25)` : aura.glowColor;
      coreGrad.addColorStop(0, '#ffffff');
      coreGrad.addColorStop(0.2, coreHue);
      coreGrad.addColorStop(0.6, coreHalo);
      coreGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');

      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(centerX, centerY, coreRadius * 2.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(centerX, centerY, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 7. Render D3 Cursor Interaction Horizon & Magnetic Filaments
      const cur = cursorRef.current;
      if (cur.isActive) {
        ctx.save();
        const cradius = cur.radius * (cur.isDown ? 1.35 : 1.0);
        const cx = cur.worldX;
        const cy = cur.worldY;
        const mode = cur.mode;

        // Dynamic flux filaments connecting cursor to disturbed particles
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const dx = cx - p.x;
          const dy = cy - p.y;
          const dist = Math.hypot(dx, dy);

          if (dist < cradius) {
            const proximity = 1 - (dist / cradius);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(cx, cy);

            if (mode === 'pull') {
              ctx.strokeStyle = `rgba(56, 189, 248, ${proximity * 0.75})`;
              ctx.lineWidth = 1 + proximity * 1.6;
            } else if (mode === 'push') {
              ctx.strokeStyle = `rgba(251, 113, 133, ${proximity * 0.8})`;
              ctx.lineWidth = 1 + proximity * 1.6;
            } else if (mode === 'vortex') {
              ctx.strokeStyle = `rgba(168, 85, 247, ${proximity * 0.8})`;
              ctx.lineWidth = 1 + proximity * 1.6;
            } else {
              // realign
              ctx.strokeStyle = `rgba(52, 211, 153, ${proximity * 0.9})`;
              ctx.lineWidth = 1.3 + proximity * 2;
            }
            ctx.stroke();
          }
        }

        // Interaction Horizon Ring
        const ringPulse = 1 + 0.05 * Math.sin(time * 6);
        ctx.beginPath();
        ctx.arc(cx, cy, cradius * ringPulse, 0, Math.PI * 2);
        ctx.setLineDash([4, 6]);

        let modeColor = '#38bdf8';
        if (mode === 'push') modeColor = '#fb7185';
        else if (mode === 'vortex') modeColor = '#a855f7';
        else if (mode === 'realign') modeColor = '#34d399';

        ctx.strokeStyle = modeColor;
        ctx.globalAlpha = cur.isDown ? 0.65 : 0.35;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.setLineDash([]);

        // Central Reticle
        const reticleGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 26);
        reticleGrad.addColorStop(0, modeColor);
        reticleGrad.addColorStop(0.4, modeColor);
        reticleGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
        ctx.fillStyle = reticleGrad;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.arc(cx, cy, 26, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx, cy, 3, 0, Math.PI * 2);
        ctx.fill();

        // Cursor Label Tag
        ctx.font = '10px monospace';
        ctx.fillStyle = modeColor;
        const modeLabel = mode === 'pull' ? '🧲 ПРИТЯЖЕНИЕ' : mode === 'push' ? '💥 РАССЕИВАНИЕ' : mode === 'vortex' ? '🌀 ВИХРЬ' : '✨ ВЫРАВНИВАНИЕ';
        ctx.fillText(`${modeLabel} [${cur.disturbedCount} част.]`, cx + 12, cy - 12);

        ctx.restore();
      }

      ctx.restore(); // restore zoom transform

      // 8. Update Telemetry metrics periodically (every 15 frames)
      if (tickCount % 15 === 0) {
        const total = leftCount + rightCount || 1;
        const leftPct = +( (leftCount / total) * 100 ).toFixed(1);
        const rightPct = +( 100 - leftPct ).toFixed(1);

        // Calculate collision rate per second
        const nowTime = performance.now();
        const dtSeconds = (nowTime - collisionTrackerRef.current.lastTime) / 1000;
        let cRate = collisionRate;
        if (dtSeconds >= 0.35) {
          cRate = Math.round(collisionTrackerRef.current.collisionsAccum / dtSeconds);
          collisionTrackerRef.current.collisionsAccum = 0;
          collisionTrackerRef.current.lastTime = nowTime;
          setCollisionRate(cRate);
        }

        const disturbancePenalty = (cursorRef.current.disturbedCount / particles.length) * 18;
        const collisionEntropyBoost = Math.min(12, cRate * 0.12);
        const entropyVal = +( Math.min(100, Math.max(2.4, (100 - hemiSyncState.coherencePercent) * 0.72 + (Math.abs(leftPct - 50) * 0.8) + disturbancePenalty + collisionEntropyBoost)) ).toFixed(1);
        const phaseDeg = +( Math.max(0.5, (100 - hemiSyncState.coherencePercent) * 0.45 + (disturbancePenalty * 0.6)) ).toFixed(1);

        setDisturbedParticlesCount(cursorRef.current.disturbedCount);

        const liveColorStr = `hsl(${globalPhase.toFixed(0)}, 90%, 62%)`;
        setLiveCycleColor(liveColorStr);

        setTelemetry({
          fieldEntropy: entropyVal,
          hemisphericBalance: { left: leftPct, right: rightPct },
          entanglementLinksCount: linksCount,
          kineticFlux: +( (totalKinetic / particles.length) * 22 ).toFixed(1),
          dominantHarmonicHz: hemiSyncState.carrierHz,
          phaseAlignmentDeg: phaseDeg,
          collisionRate: cRate,
          avgParticleSpeed: +(currentAvgSpd).toFixed(2),
          colorCyclePhase: Math.round(globalPhase),
          colorCycleTempo: +(currentAvgSpd * colorCycleRate).toFixed(1)
        });
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    // Cleanup simulation and render loop
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      simulation.stop();
    };
  }, [particleCount, topology, showDelaunayMesh, showHarmonicRings, showVectorFlow, hemiSyncState, colorScale, enableCollisions, collisionElasticity, enableColorCycle, colorCycleMode, colorCycleRate]);

  // --- User Interactive Functions ---

  // Manual Re-alignment of Field Coherence
  const handleManualRealignField = () => {
    if (particlesRef.current.length > 0 && simulationRef.current) {
      const canvas = canvasRef.current;
      const width = canvas ? canvas.clientWidth : 800;
      const height = canvas ? canvas.clientHeight : 520;
      const centerX = width / 2;
      const centerY = height / 2;

      particlesRef.current.forEach((p, idx) => {
        const angle = (idx / particlesRef.current.length) * Math.PI * 2;
        p.vx = 0;
        p.vy = 0;
        p.burstEnergy = 0;
        p.phase = (idx % 8) * (Math.PI / 4);
        p.x = centerX + Math.cos(angle) * p.targetOrbitRadius;
        p.y = centerY + Math.sin(angle) * p.targetOrbitRadius;
      });

      shockwavesRef.current.push({
        id: Date.now(),
        x: centerX,
        y: centerY,
        radius: 12,
        maxRadius: Math.max(width, height) * 0.88,
        speed: 8.5,
        opacity: 1,
        color: '#34d399',
        wavelength: 26,
        amplitude: 2.8,
        ringsCount: 5,
        flashOpacity: 1
      });

      setHemiSyncState(prev => ({
        ...prev,
        coherencePercent: 99.7
      }));

      try {
        engine.playTone(hemiSyncState.carrierHz, 0.65, 'sine');
      } catch {
        // ignore
      }

      engine.addQuanta(15, 'Ручное фазовое выравнивание Квантового Поля');
      simulationRef.current.alpha(0.35).restart();

      try {
        window.dispatchEvent(new CustomEvent('quantum:userInputCoherence', {
          detail: {
            id: `input_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            type: 'realign',
            label: 'Фазовый Замок (100%)',
            icon: '✨',
            color: '#10b981',
            delta: +(99.7 - hemiSyncState.coherencePercent).toFixed(1),
            timestamp: Date.now()
          }
        }));
      } catch {}
    }
  };

  // 1. Emit Quantum Shockwave / Ripple Disturbance on Click
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Accurate world-space coordinates accounting for D3 Zoom / Pan
    const [rawX, rawY] = d3.pointer(e.nativeEvent, canvas);
    const [worldX, worldY] = zoomTransformRef.current.invert([rawX, rawY]);

    const shockwaveColor = enableColorCycle ? liveCycleColor : currentAccentColor;
    const maxDimension = Math.max(canvas.clientWidth, canvas.clientHeight || 520);

    // Push high-fidelity multi-ring Quantum Shockwave ripple packet
    shockwavesRef.current.push({
      id: Date.now() + Math.random(),
      x: worldX,
      y: worldY,
      radius: 6,
      maxRadius: maxDimension * 0.85,
      speed: 7.5,
      opacity: 1,
      color: shockwaveColor,
      wavelength: 24,
      amplitude: 2.4,
      ringsCount: 4,
      flashOpacity: 1
    });

    // Spawn 14 quantum cavitation micro-sparks radiating from the epicenter
    for (let i = 0; i < 14; i++) {
      const sparkAngle = (i / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const sparkSpeed = 2.5 + Math.random() * 4.5;
      collisionSparksRef.current.push({
        x: worldX,
        y: worldY,
        vx: Math.cos(sparkAngle) * sparkSpeed,
        vy: Math.sin(sparkAngle) * sparkSpeed,
        radius: 1.4 + Math.random() * 1.8,
        opacity: 1,
        color: i % 2 === 0 ? '#ffffff' : shockwaveColor
      });
    }

    // Wake up simulation to dynamically respond to wave disturbance
    simulationRef.current?.alpha(0.35).restart();

    // Award quanta on interaction
    engine.addQuanta(5, 'Квантовая Ударная Волна в Поле Когерентности');

    // Play subtle Solfeggio acoustic chime
    try {
      engine.playTone(hemiSyncState.carrierHz, 0.45, 'sine');
    } catch {
      // ignore
    }

    try {
      window.dispatchEvent(new CustomEvent('quantum:userInputCoherence', {
        detail: {
          id: `input_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          type: 'shockwave',
          label: 'Ударная Волна (Click)',
          icon: '💥',
          color: shockwaveColor,
          delta: +(Math.random() * 2.8 + 1.2).toFixed(1),
          timestamp: Date.now()
        }
      }));
    } catch {}
  };

  // 2. Select Preset Stage directly from component
  const handleSelectPreset = (preset: typeof PRESET_STAGES[0]) => {
    setHemiSyncState(prev => ({
      ...prev,
      stageId: preset.id,
      stageName: preset.name,
      waveBand: preset.band,
      carrierHz: preset.carrierHz,
      beatHz: preset.beatHz,
      lastUpdated: Date.now()
    }));

    // Inform QuantumHemiSyncEngine via custom event
    try {
      window.dispatchEvent(new CustomEvent('quantum:requestHemiSyncChange', {
        detail: {
          action: 'selectStage',
          stageId: preset.id,
          beatHz: preset.beatHz,
          carrierHz: preset.carrierHz
        }
      }));

      window.dispatchEvent(new CustomEvent('quantum:userInputCoherence', {
        detail: {
          id: `input_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          type: 'preset',
          label: `Ритм: ${preset.name.split(' ')[0]} ${preset.beatHz}Hz`,
          icon: '🎵',
          color: preset.color,
          delta: +(Math.random() * 3.4 + 1.2).toFixed(1),
          timestamp: Date.now()
        }
      }));
    } catch {
      // ignore
    }
  };

  // 3. Toggle Global Hemi-Sync Engine Playback
  const handleToggleHemiSyncEngine = () => {
    try {
      window.dispatchEvent(new CustomEvent('quantum:requestHemiSyncChange', {
        detail: { action: 'toggle' }
      }));

      window.dispatchEvent(new CustomEvent('quantum:userInputCoherence', {
        detail: {
          id: `input_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          type: 'dial',
          label: hemiSyncState.isPlaying ? 'Пауза Hemi-Sync' : 'Старт Hemi-Sync',
          icon: '🎧',
          color: '#38bdf8',
          delta: +(Math.random() * 2 + 1).toFixed(1),
          timestamp: Date.now()
        }
      }));
    } catch {
      // ignore
    }
  };

  // 4. Reset & Re-equilibrate Field
  const handleResetField = () => {
    if (particlesRef.current.length > 0 && simulationRef.current) {
      const canvas = canvasRef.current;
      const width = canvas ? canvas.clientWidth : 800;
      const height = canvas ? canvas.clientHeight : 520;
      const centerX = width / 2;
      const centerY = height / 2;

      particlesRef.current.forEach((p, idx) => {
        const angle = (idx / particlesRef.current.length) * Math.PI * 2;
        p.x = centerX + Math.cos(angle) * (p.targetOrbitRadius * 0.4);
        p.y = centerY + Math.sin(angle) * (p.targetOrbitRadius * 0.4);
        p.vx = (Math.random() - 0.5) * 2;
        p.vy = (Math.random() - 0.5) * 2;
        p.burstEnergy = 0.5;
        p.history = [];
      });
      simulationRef.current.alpha(0.6).restart();
    }
  };

  // 5. Toggle Fullscreen Mode
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  return (
    <section 
      id="coherenceFieldVisualizerSection"
      ref={containerRef}
      className={`relative rounded-3xl border border-sky-500/25 bg-slate-950/80 shadow-2xl backdrop-blur-xl transition-all duration-300 overflow-hidden my-8 ${
        isFullscreen 
          ? 'fixed inset-0 z-50 rounded-none border-none m-0' 
          : 'max-w-7xl mx-auto'
      }`}
    >
      {/* Background Ambience */}
      <div 
        className="absolute -top-32 -left-32 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-20 transition-colors duration-700"
        style={{ backgroundColor: enableColorCycle ? liveCycleColor : currentAccentColor }}
      />
      <div 
        className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-20 transition-colors duration-700"
        style={{ 
          backgroundColor: enableColorCycle 
            ? `hsl(${(telemetry.colorCyclePhase + 180) % 360}, 80%, 55%)` 
            : (hemiSyncState.waveBand === 'delta' ? '#818cf8' : '#38bdf8') 
        }}
      />

      {/* Header Bar */}
      <div className="relative z-10 px-6 py-5 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-4 bg-slate-900/60">
        <div className="flex items-center gap-3">
          <div 
            className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg border border-sky-400/30 transition-all duration-500"
            style={{ 
              backgroundColor: enableColorCycle ? `${liveCycleColor}22` : `${currentAccentColor}18`,
              boxShadow: enableColorCycle ? `0 0 20px ${liveCycleColor}44` : `0 0 20px ${currentAccentColor}33` 
            }}
          >
            <Orbit className="w-6 h-6 animate-spin-slow transition-colors duration-500" style={{ color: enableColorCycle ? liveCycleColor : currentAccentColor }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                Квантовое Поле Когерентности
                <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-400 border border-sky-500/30">
                  D3 Dynamic Particles
                </span>
              </h2>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
              <span>Синхронизация с Hemi-Sync®:</span>
              <span className="font-semibold text-slate-200 flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${hemiSyncState.isPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`} />
                {hemiSyncState.stageName}
              </span>
              <span className="text-slate-500">•</span>
              <span className="font-mono text-sky-300">Δf: {hemiSyncState.beatHz} Гц ({hemiSyncState.waveBand.toUpperCase()})</span>
            </p>
          </div>
        </div>

        {/* Action Controls in Header */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Main Hemi-Sync Engine Connect / Toggle Button */}
          <button
            onClick={handleToggleHemiSyncEngine}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold tracking-wide transition-all shadow-md ${
              hemiSyncState.isPlaying
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                : 'bg-sky-500/20 text-sky-300 border border-sky-500/40 hover:bg-sky-500/30'
            }`}
            title="Запустить/остановить генератор Hemi-Sync"
          >
            {hemiSyncState.isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 text-emerald-400" />
                <span>Hemi-Sync: Активен</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-sky-400" />
                <span>Запустить Hemi-Sync</span>
              </>
            )}
          </button>

          {/* Component Audio Tone Generator Toggle */}
          <button
            onClick={toggleAudioTone}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
              isAudioToned 
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-sm shadow-amber-500/20'
                : 'bg-slate-800/80 border-slate-700/70 text-slate-300 hover:bg-slate-800'
            }`}
            title="Воспроизвести бинауральный звук прямо в визуализаторе"
          >
            {isAudioToned ? <Volume2 className="w-3.5 h-3.5 text-amber-400" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>Тон Поля</span>
          </button>

          {/* Quantum Audio Layer Sync Status & Anchor */}
          <a
            href="#quantumAudioLayerSection"
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              quantumAudioSync.isActive 
                ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-300 shadow-sm shadow-cyan-500/30' 
                : 'bg-slate-800/80 border-slate-700/70 text-slate-300 hover:bg-slate-800'
            }`}
            title="Квантовый Аудио-Слой: бинауральные биения по тренду когерентности"
          >
            <Radio className={`w-3.5 h-3.5 ${quantumAudioSync.isActive ? 'text-cyan-400 animate-pulse' : 'text-slate-400'}`} />
            <span>
              {quantumAudioSync.isActive 
                ? `Аудио-Слой: ${quantumAudioSync.beatHz.toFixed(1)} Гц` 
                : 'Аудио-Слой'}
            </span>
            {quantumAudioSync.isActive && (
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping shrink-0" />
            )}
          </a>

          {/* D3 Hemi-Sync Frequency Visualizer Anchor */}
          <a
            href="#hemiSyncFrequencyVisualizerSection"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border bg-slate-800/80 border-slate-700/70 text-slate-300 hover:bg-slate-800 transition-all hover:text-white"
            title="D3.js Спектрограф частот Hemi-Sync и фазовые волны"
          >
            <Waves className="w-3.5 h-3.5 text-sky-400" />
            <span>D3 Частоты</span>
          </a>

          {/* Shockwave Coherence Pulse Button */}
          <button
            onClick={() => {
              if (canvasRef.current) {
                const w = canvasRef.current.clientWidth;
                const h = canvasRef.current.clientHeight || 520;
                const shockwaveColor = enableColorCycle ? liveCycleColor : currentAccentColor;
                shockwavesRef.current.push({
                  id: Date.now(),
                  x: w / 2,
                  y: h / 2,
                  radius: 10,
                  maxRadius: Math.max(w, h) * 0.88,
                  speed: 7.8,
                  opacity: 1,
                  color: shockwaveColor,
                  wavelength: 25,
                  amplitude: 2.6,
                  ringsCount: 4,
                  flashOpacity: 1
                });

                for (let i = 0; i < 16; i++) {
                  const sparkAngle = (i / 16) * Math.PI * 2;
                  const sparkSpeed = 3.0 + Math.random() * 4.0;
                  collisionSparksRef.current.push({
                    x: w / 2,
                    y: h / 2,
                    vx: Math.cos(sparkAngle) * sparkSpeed,
                    vy: Math.sin(sparkAngle) * sparkSpeed,
                    radius: 1.4 + Math.random() * 1.6,
                    opacity: 1,
                    color: i % 2 === 0 ? '#ffffff' : shockwaveColor
                  });
                }

                simulationRef.current?.alpha(0.35).restart();
                engine.playTone(hemiSyncState.carrierHz, 0.45, 'sine');
                engine.addQuanta(5, 'Центральная Квантовая Ударная Волна');
                hapticFeedback.triggerPattern([50, 40, 90]);
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-indigo-950/80 border border-indigo-700/50 text-indigo-200 hover:bg-indigo-900/90 transition-all hover:scale-105 active:scale-95 shadow-lg"
            title="Выпустить когерентную квантовую ударную волну (Ripple)"
          >
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            <span>Ударная Волна</span>
          </button>

          {/* Haptic Vibration Feedback Toggle */}
          <button
            onClick={() => {
              const next = !isHapticEnabled;
              hapticFeedback.setEnabled(next);
              setIsHapticEnabled(next);
              engine.toast(next ? '📳 Тактильная отдача (Haptic) включена' : '📳 Тактильная отдача выключена');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
              isHapticEnabled
                ? 'bg-rose-500/20 border-rose-500/50 text-rose-300 shadow-sm shadow-rose-500/20'
                : 'bg-slate-800/80 border-slate-700/70 text-slate-400 hover:text-slate-200'
            }`}
            title="Тактильная отдача Vibration API на мобильных устройствах при достижении новых порогов когерентности"
          >
            <Smartphone className={`w-3.5 h-3.5 ${isHapticEnabled ? 'text-rose-400 animate-pulse' : 'text-slate-400'}`} />
            <span>{isHapticEnabled ? 'Haptic: Вкл' : 'Haptic: Выкл'}</span>
          </button>

          {/* Real-time Heart Rate (BPM) Overlay Toggle */}
          <button
            onClick={() => {
              const next = !showHeartRateOverlay;
              setShowHeartRateOverlay(next);
              engine.toast(next ? '💓 Пульс-оверлей включен' : '💓 Пульс-оверлей скрыт');
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
              showHeartRateOverlay
                ? 'bg-rose-500/25 border-rose-500/60 text-rose-300 shadow-sm shadow-rose-500/30'
                : 'bg-slate-800/80 border-slate-700/70 text-slate-400 hover:text-slate-200'
            }`}
            title="Отображать плавающий оверлей реального пульса (BPM) и HRV поверх холста"
          >
            <Heart className={`w-3.5 h-3.5 ${showHeartRateOverlay ? 'text-rose-400 fill-rose-400 animate-pulse' : 'text-slate-400'}`} />
            <span>{showHeartRateOverlay ? `Пульс: ${Math.round(heartRateTelemetry.bpm)}` : 'Пульс: Выкл'}</span>
          </button>

          {/* Reset Equilibrium */}
          <button
            onClick={handleResetField}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-100 bg-slate-800/80 border border-slate-700/70 hover:bg-slate-800 transition-colors"
            title="Сбросить частицы к гармоническому балансу"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* HUD Toggle */}
          <button
            onClick={() => setShowTelemetryHUD(!showTelemetryHUD)}
            className={`p-1.5 rounded-xl border transition-colors ${
              showTelemetryHUD 
                ? 'bg-sky-500/20 border-sky-500/40 text-sky-300' 
                : 'bg-slate-800/80 border-slate-700/70 text-slate-400 hover:text-slate-200'
            }`}
            title="Включить/выключить телеметрию HUD"
          >
            {showTelemetryHUD ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>

          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-100 bg-slate-800/80 border border-slate-700/70 hover:bg-slate-800 transition-colors"
            title={isFullscreen ? 'Свернуть' : 'Развернуть на весь экран'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Real-time Haptic Threshold Notification Banner */}
      {hapticBanner && (
        <div className="relative z-20 px-4 py-2.5 bg-gradient-to-r from-rose-950/90 via-purple-950/90 to-slate-950/90 border-b border-rose-500/50 text-white text-xs font-mono flex items-center justify-between animate-fadeIn shadow-lg">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400 animate-ping" />
            <span className="text-rose-300 font-bold">📳 Тактильный отклик поля:</span>
            <span>Порог {hapticBanner.threshold}% достигнут — «{hapticBanner.name}»</span>
          </div>
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Vibration API Haptic Lock</span>
        </div>
      )}

      {/* Daily Coherence Goal & Target Resonance Time Tracker */}
      <div className="relative z-10 px-3 sm:px-6 py-2.5 sm:py-3 border-b border-slate-800/80 bg-slate-950/75 backdrop-blur-md flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
        {/* Left: Goal Title, Active Resonance Status, Time Counter */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center border transition-all shrink-0 ${
            isGoalReached
              ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300 shadow-md shadow-emerald-500/30'
              : isResonatingActive
              ? 'bg-sky-500/20 border-sky-400/50 text-sky-300 animate-pulse'
              : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}>
            {isGoalReached ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Target className="w-4 h-4" />}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span className="font-bold text-white tracking-tight flex items-center gap-1.5">
                <span>Дневная Цель Когерентности</span>
                {isGoalReached && (
                  <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-500/40">
                    Цель Выполнена! 🎉
                  </span>
                )}
              </span>

              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono ${
                isResonatingActive
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-400'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isResonatingActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`} />
                <span>{isResonatingActive ? 'В резонансе (+1с/сек)' : 'Ожидание резонанса'}</span>
              </span>
            </div>

            <div className="text-[10px] sm:text-[11px] text-slate-400 font-mono mt-0.5 flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span>Время:</span>
              <span className="font-bold text-sky-300 text-xs">{formatMinSec(dailyResonanceSeconds)}</span>
              <span className="text-slate-500">/</span>
              <span className="text-slate-300">{dailyGoalTargetMin}:00 мин</span>
              <span className="text-slate-500">•</span>
              <span className="text-amber-400 flex items-center gap-1">
                <Flame className="w-3 h-3 text-amber-400" />
                <span>Стрик: {dailyStreakDays} дня</span>
              </span>
            </div>
          </div>
        </div>

        {/* Center: Glowing Progress Bar */}
        <div className="w-full lg:flex-1 lg:max-w-md my-0.5 lg:mx-2">
          <div className="flex items-center justify-between text-[11px] font-mono mb-1">
            <span className="text-slate-400">Прогресс цели дня</span>
            <span className={`font-bold ${isGoalReached ? 'text-emerald-400' : 'text-sky-300'}`}>
              {goalProgressPct}%
            </span>
          </div>

          <div className="relative w-full h-2.5 sm:h-3 rounded-full bg-slate-900 border border-slate-800 overflow-hidden p-0.5">
            <div 
              className={`h-full rounded-full transition-all duration-500 relative ${
                isGoalReached
                  ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-300 shadow-md shadow-emerald-500/50'
                  : 'bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400'
              }`}
              style={{ 
                width: `${goalProgressPct}%`,
                boxShadow: isGoalReached 
                  ? '0 0 12px rgba(16, 185, 129, 0.6)' 
                  : '0 0 10px rgba(56, 189, 248, 0.5)'
              }}
            >
              {/* Shimmer light bar across progress */}
              {isResonatingActive && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse" />
              )}
            </div>
          </div>
        </div>

        {/* Right: Target Duration Selector & Reward indicator */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-[10px] sm:text-[11px] font-mono">
            <span className="text-slate-400 px-1 flex items-center gap-1">
              <Clock className="w-3 h-3 text-cyan-400" />
              <span>Цель:</span>
            </span>
            {[5, 10, 15, 20, 30].map(mins => (
              <button
                key={mins}
                onClick={() => setDailyGoalTargetMin(mins)}
                className={`px-1.5 py-0.5 rounded-lg transition ${
                  dailyGoalTargetMin === mins
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                title={`Установить цель: ${mins} минут`}
              >
                {mins}м
              </button>
            ))}
          </div>

          <div className={`px-2 py-1 rounded-xl border text-[10px] sm:text-[11px] font-mono flex items-center gap-1 ${
            isGoalReached
              ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
              : 'bg-slate-900/80 border-slate-800 text-amber-300'
          }`} title={isGoalReached ? 'Награда за день начислена!' : 'Награда за достижение цели: +50 ◈'}>
            <Award className="w-3 h-3" />
            <span>{isGoalReached ? 'Получено +50 ◈' : '+50 ◈'}</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Field Stage & Controls Toolbar */}
      <div className="relative">
        {/* Top Control Strip: Topologies & Presets */}
        <div className="px-3 sm:px-6 py-2.5 sm:py-3 border-b border-slate-800/60 bg-slate-900/40 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 text-xs">
          {/* Topology Selector */}
          <div className="flex items-center gap-1 sm:gap-1.5 bg-slate-950/70 p-1 rounded-xl border border-slate-800/80 max-w-full overflow-x-auto scrollbar-none">
            <span className="text-[11px] font-mono text-slate-400 px-1.5 shrink-0">Топология:</span>
            <button
              onClick={() => setTopology('torus')}
              className={`px-2 sm:px-2.5 py-1 rounded-lg font-medium transition-all whitespace-nowrap shrink-0 ${
                topology === 'torus' 
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Тор (Torus)
            </button>
            <button
              onClick={() => setTopology('bilateral')}
              className={`px-2 sm:px-2.5 py-1 rounded-lg font-medium transition-all whitespace-nowrap shrink-0 ${
                topology === 'bilateral' 
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Билатеральное
            </button>
            <button
              onClick={() => setTopology('mandala')}
              className={`px-2 sm:px-2.5 py-1 rounded-lg font-medium transition-all whitespace-nowrap shrink-0 ${
                topology === 'mandala' 
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Мандала
            </button>
            <button
              onClick={() => setTopology('superposition')}
              className={`px-2 sm:px-2.5 py-1 rounded-lg font-medium transition-all whitespace-nowrap shrink-0 ${
                topology === 'superposition' 
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Суперпозиция
            </button>
          </div>

          {/* Interaction Mode Selector (Pull, Push, Vortex, Re-Align) */}
          <div className="flex items-center gap-1 sm:gap-1.5 bg-slate-950/70 p-1 rounded-xl border border-slate-800/80 max-w-full overflow-x-auto scrollbar-none">
            <span className="text-[11px] font-mono text-slate-400 px-1.5 flex items-center gap-1 shrink-0">
              <Sparkles className="w-3 h-3 text-sky-400" />
              <span>Режим:</span>
            </span>
            <button
              onClick={() => {
                setInteractionMode('pull');
                cursorRef.current.mode = 'pull';
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1 whitespace-nowrap shrink-0 ${
                interactionMode === 'pull'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Притягивать частицы к курсору (гравитационная воронка / локальное возмущение)"
            >
              <span>🧲 Притяжение</span>
            </button>
            <button
              onClick={() => {
                setInteractionMode('push');
                cursorRef.current.mode = 'push';
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1 whitespace-nowrap shrink-0 ${
                interactionMode === 'push'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Рассеивать частицы от курсора (энтропийное возмущение поля)"
            >
              <span>💥 Рассеивание</span>
            </button>
            <button
              onClick={() => {
                setInteractionMode('vortex');
                cursorRef.current.mode = 'vortex';
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1 whitespace-nowrap shrink-0 ${
                interactionMode === 'vortex'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Закручивать частицы в квантовый спиральный вихрь"
            >
              <span>🌀 Вихрь</span>
            </button>
            <button
              onClick={() => {
                setInteractionMode('realign');
                cursorRef.current.mode = 'realign';
              }}
              className={`px-2 sm:px-2.5 py-1 rounded-lg font-medium transition-all flex items-center gap-1 whitespace-nowrap shrink-0 ${
                interactionMode === 'realign'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Ручное фазовое выравнивание: успокаивает возмущение и возвращает частицы в гармонию"
            >
              <span>✨ Замок</span>
            </button>
          </div>

          {/* Quick Manual Re-Alignment Action Button */}
          <button
            onClick={handleManualRealignField}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/30 transition shadow-sm active:scale-95 whitespace-nowrap"
            title="Мгновенно восстановить 100% когерентность и стоячие волны"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Фазовый Замок (100%)</span>
          </button>

          {/* Quick Hemi-Sync Stage Presets */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 max-w-full">
            <span className="text-[11px] font-mono text-slate-400 px-1 shrink-0">Ритм:</span>
            {PRESET_STAGES.map((preset) => {
              const isActive = hemiSyncState.waveBand === preset.band;
              return (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  className={`px-2 sm:px-2.5 py-1 rounded-lg font-medium text-[11px] transition-all flex items-center gap-1.5 whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-800 text-white border shadow-sm'
                      : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                  style={{
                    borderColor: isActive ? preset.color : undefined
                  }}
                  title={preset.desc}
                >
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: preset.color }} />
                  <span>{preset.name.split(' ')[0]} {preset.beatHz}Hz</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Canvas Breathing Pulse Keyframes */}
        <style>{`
          @keyframes qgCanvasBreathPulse {
            0%, 100% {
              transform: scale(1.0);
              box-shadow: 0 0 0px transparent;
            }
            50% {
              transform: scale(1.004);
              box-shadow: inset 0 0 28px rgba(56, 189, 248, 0.08), 0 0 22px rgba(56, 189, 248, 0.12);
            }
          }
        `}</style>

        {/* Dynamic D3 Canvas Particle Container with Subtle Breathing Pulse */}
        <div 
          className="relative w-full cursor-crosshair select-none overflow-hidden transition-all duration-300" 
          style={{ 
            height: isFullscreen ? 'calc(100vh - 170px)' : 'clamp(340px, 52vh, 520px)',
            animation: hemiSyncState.isPlaying 
              ? `qgCanvasBreathPulse ${breathPulseDurationSec.toFixed(2)}s ease-in-out infinite` 
              : 'none'
          }}
        >
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            className="w-full h-full block"
          />

          {/* Floating Instructions Overlay (Fades out gently) */}
          <div className="absolute top-2 left-2 right-2 sm:top-4 sm:left-6 sm:right-auto pointer-events-none flex flex-wrap items-center gap-2 text-[10px] sm:text-[11px] font-mono text-slate-400/80 bg-slate-950/75 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl border border-slate-800/60 backdrop-blur-sm max-w-full">
            <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="truncate">Клик: Волна (Ripple) • Режим: {interactionMode === 'pull' ? 'притяжение' : interactionMode === 'push' ? 'рассеивание' : interactionMode === 'vortex' ? 'вихрь' : 'выравнивание'}</span>
            {hemiSyncState.isPlaying && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-mono text-[10px] shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                <span>Дыхание Поля ({hemiSyncState.beatHz} Гц)</span>
              </span>
            )}
          </div>

          {/* Real-Time Floating Heart-Rate & Cardiac Pulse Overlay */}
          {showHeartRateOverlay && (
            <div className="absolute top-2 right-2 sm:top-4 sm:right-6 pointer-events-auto z-20 transition-all">
              <div className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-slate-950/85 border border-rose-500/40 backdrop-blur-md shadow-2xl shadow-rose-950/40 transition-all hover:border-rose-400">
                {/* Rhythmic Beating Heart Icon with Systolic Bloom */}
                <div 
                  className="relative w-9 h-9 rounded-xl bg-rose-950/80 border border-rose-500/50 flex items-center justify-center shrink-0 transition-transform"
                  style={{
                    transform: `scale(${1 + heartRateTelemetry.systolicImpulse * 0.22})`,
                    boxShadow: `0 0 ${12 + heartRateTelemetry.systolicImpulse * 20}px rgba(244, 63, 94, ${0.3 + heartRateTelemetry.systolicImpulse * 0.4})`
                  }}
                >
                  <Heart 
                    className="w-5 h-5 text-rose-400 fill-rose-500 transition-transform"
                    style={{
                      transform: `scale(${1 + heartRateTelemetry.systolicImpulse * 0.15})`
                    }}
                  />
                  {heartRateTelemetry.systolicImpulse > 0.5 && (
                    <span className="absolute inset-0 rounded-xl bg-rose-400/25 animate-ping pointer-events-none" />
                  )}
                </div>

                {/* Pulse BPM & Telemetry Text */}
                <div className="flex flex-col">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xl sm:text-2xl font-black font-mono text-white tracking-tight">
                      {Math.round(heartRateTelemetry.bpm)}
                    </span>
                    <span className="text-xs font-mono font-bold text-rose-300">BPM</span>

                    {/* Source Badge */}
                    <span className={`ml-1 text-[9px] font-mono px-1.5 py-0.5 rounded-full border flex items-center gap-1 ${
                      heartRateTelemetry.isLiveWebcam
                        ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50'
                        : 'bg-rose-950/70 text-rose-300 border-rose-500/30'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${heartRateTelemetry.isLiveWebcam ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
                      <span>{heartRateTelemetry.isLiveWebcam ? 'PPG КАМЕРА' : 'БИО-РЕЗОНАНС'}</span>
                    </span>
                  </div>

                  {/* Subtext: HRV & Coherence */}
                  <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 mt-0.5">
                    <span>HRV: <strong className="text-emerald-400">{Math.round(heartRateTelemetry.hrv)} мс</strong></span>
                    <span>•</span>
                    <a 
                      href="#webcamScannerSection" 
                      onClick={() => {
                        window.dispatchEvent(new CustomEvent('quantum:startWebcamScan'));
                      }}
                      className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2 transition"
                      title="Перейти к оптическому сканеру пульса веб-камеры и активировать камеру"
                    >
                      {heartRateTelemetry.isLiveWebcam ? 'Калибровка' : 'Скан через камеру'}
                    </a>
                  </div>
                </div>

                {/* Close Overlay Button */}
                <button
                  type="button"
                  onClick={() => setShowHeartRateOverlay(false)}
                  className="ml-1 p-1 rounded-lg text-slate-500 hover:text-slate-300 transition text-xs cursor-pointer"
                  title="Скрыть пульс-оверлей (можно включить в верхней панели визуализатора)"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* Telemetry HUD Panel (Glass overlay) */}
          {showTelemetryHUD && (
            <div className="absolute bottom-2 left-2 right-2 sm:bottom-4 sm:left-6 sm:right-6 pointer-events-none">
              <div className="pointer-events-auto max-h-[220px] sm:max-h-none overflow-y-auto sm:overflow-visible grid grid-cols-2 md:grid-cols-4 lg:flex lg:flex-wrap items-center justify-between gap-3 p-3 sm:p-4 rounded-2xl bg-slate-950/85 border border-slate-800/80 backdrop-blur-md shadow-2xl">
                {/* 1. Coherence Index Bar */}
                <div className="flex items-center gap-3">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Индекс Когерентности</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-bold font-mono text-white tracking-tight">
                        {hemiSyncState.coherencePercent}%
                      </span>
                      <span className="text-[11px] font-semibold text-emerald-400">
                        {hemiSyncState.coherencePercent >= 90 ? 'Фазовый Замок' : hemiSyncState.coherencePercent >= 75 ? 'Синхронно' : 'Турбулентно'}
                      </span>
                    </div>
                  </div>
                  <div className="w-24 h-2 rounded-full bg-slate-800 overflow-hidden border border-slate-700/50">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ 
                        width: `${hemiSyncState.coherencePercent}%`,
                        backgroundColor: currentAccentColor,
                        boxShadow: `0 0 10px ${currentAccentColor}` 
                      }}
                    />
                  </div>
                </div>

                {/* 2. Hemispheric Balance (Left / Right Power) */}
                <div className="flex flex-col border-l border-slate-800/80 pl-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Баланс Полушарий</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs font-mono text-sky-300">L: {telemetry.hemisphericBalance.left}%</span>
                    <div className="w-16 h-1.5 rounded-full bg-slate-800 overflow-hidden flex">
                      <div 
                        className="h-full bg-sky-400 transition-all duration-300" 
                        style={{ width: `${telemetry.hemisphericBalance.left}%` }} 
                      />
                      <div 
                        className="h-full bg-purple-400 transition-all duration-300" 
                        style={{ width: `${telemetry.hemisphericBalance.right}%` }} 
                      />
                    </div>
                    <span className="text-xs font-mono text-purple-300">R: {telemetry.hemisphericBalance.right}%</span>
                  </div>
                </div>

                {/* 3. Field Entropy & Resonant Links */}
                <div className="flex flex-col border-l border-slate-800/80 pl-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Энтропия Поля (ΔS)</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-bold font-mono text-slate-200">
                      {telemetry.fieldEntropy} J/K
                    </span>
                    <span className="text-[11px] font-mono text-sky-400">
                      {telemetry.entanglementLinksCount} связей Делоне
                    </span>
                  </div>
                </div>

                {/* 4. Active Solfeggio Carrier & Beat Difference */}
                <div className="flex flex-col border-l border-slate-800/80 pl-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Несущая & Бинауральная Дельта</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-bold font-mono text-amber-300">
                      {hemiSyncState.carrierHz} Гц
                    </span>
                    <span className="text-xs font-mono text-emerald-400">
                      + {hemiSyncState.beatHz} Гц ({hemiSyncState.waveBand})
                    </span>
                  </div>
                </div>

                {/* 5. Phase Lag Meter */}
                <div className="flex flex-col border-l border-slate-800/80 pl-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Фазовый Сдвиг (Δφ)</span>
                  <div className="flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-sm font-bold font-mono text-slate-200">
                      {telemetry.phaseAlignmentDeg}°
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {telemetry.phaseAlignmentDeg < 15 ? 'Когерентно' : 'Дисперсия'}
                    </span>
                  </div>
                </div>

                {/* 6. Cursor Disturbance & Affected Particles Meter */}
                <div className="flex flex-col border-l border-slate-800/80 pl-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Возмущение Поля</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold font-mono ${disturbedParticlesCount > 0 ? (interactionMode === 'push' ? 'text-rose-400 animate-pulse' : 'text-amber-400') : 'text-slate-300'}`}>
                      {disturbedParticlesCount} част.
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {interactionMode === 'pull' ? '🧲 Притяжение' : interactionMode === 'push' ? '💥 Рассеивание' : interactionMode === 'vortex' ? '🌀 Вихрь' : '✨ Выравнивание'}
                    </span>
                  </div>
                </div>

                {/* 7. Collisions & Trajectory Deflections Meter */}
                <div className="flex flex-col border-l border-slate-800/80 pl-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Столкновения Частиц</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold font-mono ${collisionRate > 20 ? 'text-amber-300 animate-pulse' : 'text-slate-200'}`}>
                      {enableCollisions ? `${collisionRate} / сек` : 'Откл.'}
                    </span>
                    {enableCollisions && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-sky-400 border border-slate-700">
                        e = {collisionElasticity}
                      </span>
                    )}
                  </div>
                </div>

                {/* 8. Dynamic Color Cycle & Movement Speed Meter */}
                <div className="flex flex-col border-l border-slate-800/80 pl-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Цветовой Ритм Скорости</span>
                  <div className="flex items-center gap-2">
                    <span 
                      className="w-3.5 h-3.5 rounded-full shadow-sm animate-pulse transition-colors duration-300"
                      style={{ 
                        backgroundColor: enableColorCycle ? liveCycleColor : currentAccentColor,
                        boxShadow: `0 0 10px ${enableColorCycle ? liveCycleColor : currentAccentColor}`
                      }}
                      title={`Фаза спектра: ${telemetry.colorCyclePhase}° | Темп: ${telemetry.colorCycleTempo}x`}
                    />
                    <span className="text-sm font-bold font-mono text-slate-200">
                      {telemetry.avgParticleSpeed} <span className="text-[10px] text-slate-400 font-normal">px/f</span>
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                      {enableColorCycle ? `${telemetry.colorCyclePhase}°` : 'Фикс.'}
                    </span>
                  </div>
                </div>

                {/* 9. Historical Resonance Light Trails Status */}
                <div className="flex flex-col border-l border-slate-800/80 pl-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Исторический Резонанс</span>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-sm font-bold font-mono ${showHistoricalResonance ? 'text-sky-300' : 'text-slate-400'}`}>
                      {showHistoricalResonance ? `${resonanceDurationSec} сек` : 'Откл.'}
                    </span>
                    {showHistoricalResonance && (
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-950/70 text-sky-400 border border-sky-800/60">
                        Шлейф траекторий
                      </span>
                    )}
                  </div>
                </div>

                {/* 10. Daily Coherence Goal Mini-Monitor */}
                <div className="flex flex-col border-l border-slate-800/80 pl-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Дневная Цель</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-bold font-mono ${isGoalReached ? 'text-emerald-400' : 'text-sky-300'}`}>
                      {goalProgressPct}%
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      ({formatMinSec(dailyResonanceSeconds)} / {dailyGoalTargetMin}м)
                    </span>
                    <div className="w-16 h-1.5 rounded-full bg-slate-800 overflow-hidden border border-slate-700/50">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${
                          isGoalReached ? 'bg-emerald-400' : 'bg-gradient-to-r from-sky-400 to-cyan-400'
                        }`}
                        style={{ width: `${goalProgressPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* 11. Personal Quantum Aura Profile Status */}
                <div className="flex flex-col border-l border-slate-800/80 pl-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Квантовая Аура</span>
                  <button
                    type="button"
                    onClick={() => setIsAuraModalOpen(true)}
                    className="flex items-center gap-2 hover:opacity-85 transition cursor-pointer text-left"
                    title="Открыть интерактивный цветовой круг для настройки палитры"
                  >
                    <div 
                      className="w-3.5 h-3.5 rounded-full border border-white shadow-sm flex-shrink-0"
                      style={{ backgroundColor: quantumAuraProfile.hex, boxShadow: `0 0 8px ${quantumAuraProfile.hex}` }}
                    />
                    <span className="text-sm font-bold font-mono text-white">
                      {quantumAuraProfile.name.split(' ')[0]}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300">
                      {quantumAuraProfile.frequencyHz} Гц
                    </span>
                  </button>
                </div>

                {/* 12. Quantum Audio Layer Real-time Phase-Lock Meter */}
                <div className="flex flex-col border-l border-slate-800/80 pl-4">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Квантовый Аудио-Слой</span>
                  <a
                    href="#quantumAudioLayerSection"
                    className="flex items-center gap-2 hover:opacity-85 transition cursor-pointer text-left"
                    title="Перейти к управлению Квантовым Аудио-Слоем"
                  >
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                      quantumAudioSync.isActive ? 'bg-cyan-400 animate-ping shadow-md shadow-cyan-400' : 'bg-slate-600'
                    }`} />
                    <span className={`text-sm font-bold font-mono ${
                      quantumAudioSync.isActive ? 'text-cyan-300' : 'text-slate-400'
                    }`}>
                      {quantumAudioSync.isActive ? `${quantumAudioSync.beatHz.toFixed(1)} Гц` : 'Ожидание'}
                    </span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                      quantumAudioSync.isActive 
                        ? (quantumAudioSync.trend === 'rising' ? 'bg-cyan-950/80 text-cyan-300 border-cyan-800/80' : quantumAudioSync.trend === 'falling' ? 'bg-purple-950/80 text-purple-300 border-purple-800/80' : 'bg-emerald-950/80 text-emerald-300 border-emerald-800/80')
                        : 'bg-slate-900 text-slate-500 border-slate-800'
                    }`}>
                      {quantumAudioSync.isActive 
                        ? (quantumAudioSync.trend === 'rising' ? '↗ Рост' : quantumAudioSync.trend === 'falling' ? '↘ Спад' : '→ Баланс') 
                        : 'Выкл'}
                    </span>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Tuning Strip: Simulation Controls & Switches */}
        <div className="px-3 sm:px-6 py-2.5 sm:py-3.5 border-t border-slate-800/80 bg-slate-900/60 flex flex-wrap items-center justify-between gap-3 sm:gap-4 text-xs">
          {/* Particle Count Slider */}
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <span className="text-slate-400 font-mono text-[10px] sm:text-[11px] shrink-0">Частицы:</span>
            <div className="flex items-center gap-1 sm:gap-1.5">
              {[90, 160, 240, 360].map(cnt => (
                <button
                  key={cnt}
                  onClick={() => setParticleCount(cnt)}
                  className={`px-1.5 sm:px-2 py-0.5 rounded-md font-mono text-[10px] sm:text-[11px] transition-colors ${
                    particleCount === cnt
                      ? 'bg-sky-500/30 text-sky-200 border border-sky-400/50'
                      : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>

          {/* Visual Layer & Physics Toggles */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-slate-300">
            {/* Particle Collisions & Bounce Toggle */}
            <label className="flex items-center gap-1.5 sm:gap-2 cursor-pointer hover:text-white transition-colors shrink-0">
              <input
                type="checkbox"
                checked={enableCollisions}
                onChange={e => setEnableCollisions(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900 text-sky-500 focus:ring-0 cursor-pointer"
              />
              <span className="flex items-center gap-1 font-medium text-slate-200">
                <span>💥 Соударения</span>
              </span>
            </label>

            {/* Elasticity Switcher (if collisions enabled) */}
            {enableCollisions && (
              <div className="flex items-center gap-1 bg-slate-950/70 px-1.5 sm:px-2 py-0.5 rounded-lg border border-slate-800 text-[10px] font-mono">
                <span className="text-slate-400">Упругость:</span>
                {[
                  { label: '0.5', val: 0.5, name: 'Мягко' },
                  { label: '0.85', val: 0.85, name: 'Стандарт' },
                  { label: '1.15', val: 1.15, name: 'Сверх' }
                ].map(el => (
                  <button
                    key={el.label}
                    onClick={() => setCollisionElasticity(el.val)}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors ${
                      collisionElasticity === el.val 
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' 
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                    title={`Коэффициент упругости e=${el.val} (${el.name})`}
                  >
                    {el.label}
                  </button>
                ))}
              </div>
            )}

            {/* Dynamic Speed-Driven Color Cycle Controls */}
            <div className="flex items-center gap-2 sm:border-l sm:border-slate-800/80 sm:pl-3 flex-wrap">
              <label className="flex items-center gap-1.5 cursor-pointer hover:text-white transition-colors shrink-0">
                <input
                  type="checkbox"
                  checked={enableColorCycle}
                  onChange={e => setEnableColorCycle(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-sky-500 focus:ring-0 cursor-pointer"
                />
                <span className="flex items-center gap-1 font-medium text-slate-200">
                  <span>🌈 Цветовой Ритм</span>
                </span>
              </label>

              {enableColorCycle && (
                <>
                  <div className="flex items-center gap-1 bg-slate-950/70 p-0.5 rounded-lg border border-slate-800">
                    {[
                      { id: 'spectral', label: 'Спектр 360°' },
                      { id: 'doppler', label: 'Допплер' },
                      { id: 'octave', label: 'Октава' }
                    ].map(m => (
                      <button
                        key={m.id}
                        onClick={() => setColorCycleMode(m.id as ColorCycleMode)}
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors whitespace-nowrap ${
                          colorCycleMode === m.id
                            ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1 bg-slate-950/70 px-1.5 py-0.5 rounded-lg border border-slate-800 text-[10px] font-mono">
                    <span className="text-slate-400">Темп:</span>
                    {[0.5, 1.0, 2.0].map(rate => (
                      <button
                        key={rate}
                        onClick={() => setColorCycleRate(rate)}
                        className={`px-1 rounded transition-colors ${
                          colorCycleRate === rate
                            ? 'text-amber-300 font-bold bg-amber-500/20'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                        title={`Скорость цветового цикла ${rate}x`}
                      >
                        {rate}x
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Interactive Quantum Aura Color Wheel Trigger */}
            <div className="flex items-center gap-2 sm:border-l sm:border-slate-800/80 sm:pl-3">
              <button
                type="button"
                onClick={() => setIsAuraModalOpen(true)}
                className="flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-700/80 hover:border-cyan-500/50 transition cursor-pointer text-xs max-w-full"
                title="Настроить базовую палитру частиц через интерактивный цветовой круг (Квантовая Аура)"
              >
                <div 
                  className="w-3.5 h-3.5 rounded-full border border-white shadow-sm flex-shrink-0"
                  style={{ backgroundColor: quantumAuraProfile.hex, boxShadow: `0 0 8px ${quantumAuraProfile.hex}` }}
                />
                <span className="font-semibold text-white flex items-center gap-1 max-w-[110px] sm:max-w-none truncate">
                  <Palette className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate">Аура: {quantumAuraProfile.name.split(' ')[0]}</span>
                </span>
                <span className="text-[10px] font-mono text-cyan-300 shrink-0">
                  {quantumAuraProfile.baseHue}°
                </span>
              </button>
            </div>

            {/* Historical Resonance Light Trails Toggle & Duration */}
            <div className="flex items-center gap-2 sm:border-l sm:border-slate-800/80 sm:pl-3 flex-wrap">
              <label className="flex items-center gap-1.5 cursor-pointer hover:text-white transition-colors shrink-0">
                <input
                  type="checkbox"
                  checked={showHistoricalResonance}
                  onChange={e => setShowHistoricalResonance(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-sky-500 focus:ring-0 cursor-pointer"
                />
                <span className="flex items-center gap-1 font-medium text-slate-200">
                  <span>✨ Шлейф Траекторий</span>
                </span>
              </label>

              {showHistoricalResonance && (
                <div className="flex items-center gap-1 bg-slate-950/70 px-1.5 py-0.5 rounded-lg border border-slate-800 text-[10px] font-mono">
                  <span className="text-slate-400">Шлейф:</span>
                  {[
                    { sec: 3, label: '3с' },
                    { sec: 6, label: '6с' },
                    { sec: 10, label: '10с' }
                  ].map(dur => (
                    <button
                      key={dur.sec}
                      onClick={() => setResonanceDurationSec(dur.sec)}
                      className={`px-1.5 py-0.5 rounded transition-colors ${
                        resonanceDurationSec === dur.sec
                          ? 'text-sky-300 font-bold bg-sky-500/20 border border-sky-500/40'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                      title={`Глубина исторического следа частиц: ${dur.sec} сек`}
                    >
                      {dur.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Delaunay Mesh */}
            <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
              <input
                type="checkbox"
                checked={showDelaunayMesh}
                onChange={e => setShowDelaunayMesh(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900 text-sky-500 focus:ring-0 cursor-pointer"
              />
              <span>Сетка Делоне</span>
            </label>

            {/* Standing Wave Rings */}
            <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
              <input
                type="checkbox"
                checked={showHarmonicRings}
                onChange={e => setShowHarmonicRings(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900 text-sky-500 focus:ring-0 cursor-pointer"
              />
              <span>Стоячие Кольца</span>
            </label>

            {/* Vector Orientation Axis */}
            <label className="flex items-center gap-2 cursor-pointer hover:text-white transition-colors">
              <input
                type="checkbox"
                checked={showVectorFlow}
                onChange={e => setShowVectorFlow(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900 text-sky-500 focus:ring-0 cursor-pointer"
              />
              <span>Ось Меридиана</span>
            </label>
          </div>

          {/* Neurological Benefit Status Card */}
          <div className="flex items-center gap-2 text-slate-400 text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-slate-300">
              {PRESET_STAGES.find(s => s.band === hemiSyncState.waveBand)?.desc || 'Активная фазовая балансировка нейронных сетей'}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Quantum Aura Color Wheel Modal */}
      <QuantumAuraColorWheelModal
        isOpen={isAuraModalOpen}
        onClose={() => setIsAuraModalOpen(false)}
        currentProfile={quantumAuraProfile}
        onProfileChange={(newProf) => {
          setQuantumAuraProfile(newProf);
          setLiveCycleColor(newProf.hex);
          if (adaptiveThemeEngine.getSyncMode() === 'quantum_aura' || adaptiveThemeEngine.getSyncMode() === 'hybrid_reactive') {
            adaptiveThemeEngine.applyQuantumAuraTheme(newProf);
          }
        }}
      />
    </section>
  );
};
