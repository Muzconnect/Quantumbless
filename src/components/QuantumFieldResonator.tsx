import React, { useState, useEffect, useRef, useId, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, Headphones, Play, Pause, RotateCcw, Sparkles, 
  Waves, Activity, Sliders, Volume2, VolumeX, Shield, Award, 
  Smartphone, MousePointer, Orbit, CheckCircle2, Zap, ArrowDown, 
  ArrowUp, Minimize2, Maximize2, Info, Bell, Trophy, Gift, Star
} from 'lucide-react';
import { engine } from '../quantumbless';
import { QuantumFieldParticleSystem3D, QuantumFieldTopology, ParticleSystemTelemetry } from './QuantumFieldParticleSystem3D';
import { QuantumFieldDiagnosticPanel, ParticleDensityTier } from './QuantumFieldDiagnosticPanel';
import { 
  QuantumFieldCoherenceAlert, 
  CoherenceAlertConfig, 
  ActiveCoherenceAlert, 
  COHERENCE_THRESHOLDS 
} from './QuantumFieldCoherenceAlert';
import {
  QuantumFieldCoherenceSparkline,
  CoherenceHistoryPoint
} from './QuantumFieldCoherenceSparkline';
import { QuantumFieldSonification } from './QuantumFieldSonification';
import { QuantumFieldAchievements } from './QuantumFieldAchievements';
import { QuantumAchievementCelebrationModal } from './QuantumAchievementCelebrationModal';
import { 
  QuantumCoherenceBadge, 
  UserBadgeProgress, 
  CoherenceSessionStreakState 
} from '../types/quantumCoherenceBadges';
import { 
  getUserBadgeProgressMap, 
  evaluateBadgesProgress, 
  claimBadgeReward,
  QUANTUM_COHERENCE_BADGES 
} from '../utils/quantumCoherenceBadgesEngine';

// Brainwave Band Definitions mapped to Monroe Institute Focus Levels
export interface BrainwaveBand {
  id: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';
  name: string;
  symbol: string;
  rangeHz: [number, number];
  targetHz: number;
  pitchRange: [number, number]; // Pitch tilt degrees mapped to this band
  color: string;
  focusLevel: string;
  monroeDesc: string;
  spiritualMeaning: string;
}

export const BRAINWAVE_BANDS: BrainwaveBand[] = [
  {
    id: 'delta',
    name: 'Дельта (Delta)',
    symbol: 'Δ',
    rangeHz: [0.5, 3.8],
    targetHz: 2.0,
    pitchRange: [-60, -25], // Tilted down steeply
    color: '#38bdf8', // Sky Cyan
    focusLevel: 'Focus 10',
    monroeDesc: 'Mind Awake, Body Asleep (Тело Спит, Разум Бодрствует)',
    spiritualMeaning: 'Глубокая клеточная регенерация, восстановление биополя, контакт с бессознательным.'
  },
  {
    id: 'theta',
    name: 'Тета (Theta)',
    symbol: 'Θ',
    rangeHz: [4.0, 7.5],
    targetHz: 5.5,
    pitchRange: [-25, -5], // Tilted down gently
    color: '#818cf8', // Indigo / Purple
    focusLevel: 'Focus 12',
    monroeDesc: 'Expanded Awareness (Врата Расширенного Сознания)',
    spiritualMeaning: 'Шаманские инсайты, доступ к хроникам Акаши, глубокий транс и визуализация намерений.'
  },
  {
    id: 'alpha',
    name: 'Альфа (Alpha / Schumann)',
    symbol: 'α',
    rangeHz: [7.83, 12.0],
    targetHz: 7.83,
    pitchRange: [-5, 12], // Level horizon
    color: '#34d399', // Emerald
    focusLevel: 'Focus 10/11',
    monroeDesc: 'The Gateway Channel & Resonance (Квантовый Мост & Шуман)',
    spiritualMeaning: 'Частота 7.83 Гц гармонии Земли, кристальная ясность, баланс полушарий и состояние потока.'
  },
  {
    id: 'beta',
    name: 'Бета (Beta)',
    symbol: 'β',
    rangeHz: [13.0, 28.0],
    targetHz: 18.0,
    pitchRange: [12, 35], // Tilted up gently
    color: '#fbbf24', // Amber
    focusLevel: 'Focus 1',
    monroeDesc: 'Active Consciousness & Perception (Лазерная Концентрация)',
    spiritualMeaning: 'Высокая когнитивная продуктивность, ментальный синтез, обострённое восприятие реальности.'
  },
  {
    id: 'gamma',
    name: 'Гамма (Gamma / Samadhi)',
    symbol: 'γ',
    rangeHz: [30.0, 50.0],
    targetHz: 40.0,
    pitchRange: [35, 75], // Tilted up skyward
    color: '#c084fc', // Violet / Magenta
    focusLevel: 'Focus 15 & 21',
    monroeDesc: 'State of No-Time & Other Realities (Вне Времени & Самадхи)',
    spiritualMeaning: '40 Гц частота тибетских мастеров: трансцендентное единство со Вселенной, пиковые озарения.'
  }
];

export interface CarrierFrequency {
  hz: number;
  name: string;
  description: string;
}

export const CARRIER_FREQUENCIES: CarrierFrequency[] = [
  { hz: 108, name: '108 Гц · Ведическое Ядро', description: 'Сакральное число 108, глубокий суб-басовый резонанс Вселенной' },
  { hz: 136.1, name: '136.1 Гц · OM (Частота Земного Года)', description: 'Период обращения Земли вокруг Солнца, открытие Анахаты и покой' },
  { hz: 174, name: '174 Гц · Сольфеджио Фундамент', description: 'Естественный анестетик, растворение глубинного соматического стресса' },
  { hz: 216, name: '216 Гц · Октава Земли (2 × 108)', description: 'Гармонический удвоитель, идеальный несущий тон для Тета-волн' },
  { hz: 432, name: '432 Гц · Вердиев Строй & Золотое Сечение', description: 'Математическая гармония мироздания, когерентность нейронных сетей' },
  { hz: 528, name: '528 Гц · Трансформация & Исцеление ДНК', description: 'Частота чудес и безусловной любви, репарация биоинформационных структур' }
];

export const QuantumFieldResonator: React.FC = () => {
  const headingId = useId();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Audio state
  const [isPlaying, setIsPlaying] = useState(false);
  const [masterVolume, setMasterVolume] = useState(0.75);
  const [selectedCarrier, setSelectedCarrier] = useState<number>(432);
  const [pinkNoiseEnabled, setPinkNoiseEnabled] = useState(true);
  const [pinkNoiseVolume, setPinkNoiseVolume] = useState(0.2);

  // Steering Mode: 'sensor' (gyro/accel) | 'virtual' (mouse/touch pad) | 'autopilot' (resonant cruise)
  const [steeringMode, setSteeringMode] = useState<'sensor' | 'virtual' | 'autopilot'>('sensor');
  const [sensorAvailable, setSensorAvailable] = useState<boolean | null>(null);
  const [sensorActive, setSensorActive] = useState<boolean>(false);
  const [permissionRequired, setPermissionRequired] = useState(false);

  // Device motion angles (Degrees)
  const [rawPitch, setRawPitch] = useState(0);   // Beta: -180 to 180 (tilt front/back)
  const [rawRoll, setRawRoll] = useState(0);     // Gamma: -90 to 90 (tilt left/right)
  const [rawYaw, setRawYaw] = useState(0);       // Alpha: 0 to 360 (heading)

  // Calibration Zero Offsets
  const [pitchOffset, setPitchOffset] = useState(0);
  const [rollOffset, setRollOffset] = useState(0);

  // Effective calibrated angles
  const effectivePitch = rawPitch - pitchOffset;
  const effectiveRoll = rawRoll - rollOffset;

  // Accelerometer data & Stillness calculation
  const [jitter, setJitter] = useState(0.04);
  const [stillnessCoherence, setStillnessCoherence] = useState(96); // 0 - 100%
  const lastAccelRef = useRef<{ x: number; y: number; z: number }>({ x: 0, y: 0, z: 9.8 });
  const shakeTimeoutRef = useRef<number | null>(null);
  const [isPurgingField, setIsPurgingField] = useState(false);

  // Current Binaural Beat parameters
  const [binauralHz, setBinauralHz] = useState(7.83); // Target Delta f
  const [currentBand, setCurrentBand] = useState<BrainwaveBand>(BRAINWAVE_BANDS[2]); // Alpha default
  const [hemisphericCoherence, setHemisphericCoherence] = useState(98.5); // % sync

  // Composite Coherence Score & Sparkline Fluctuation Tracking (Recharts)
  const [compositeCoherence, setCompositeCoherence] = useState(96.5);
  const [sessionCoherenceHistory, setSessionCoherenceHistory] = useState<CoherenceHistoryPoint[]>(() => {
    // Generate initial smooth session baseline
    const points: CoherenceHistoryPoint[] = [];
    const now = Date.now();
    for (let i = 16; i >= 1; i--) {
      const secAgo = i * 2;
      const totalSec = Math.max(0, 60 - secAgo);
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      const variance = Math.sin(i * 0.8) * 3.2 - Math.cos(i * 0.5) * 1.8;
      const score = Math.max(86, Math.min(99.2, Math.round((95.8 + variance) * 10) / 10));
      points.push({
        id: now - secAgo * 1000,
        seconds: totalSec,
        time: timeStr,
        score,
        hemispheric: Math.round(score * 0.98),
        stillness: Math.round(score * 0.97),
        band: 'Альфа (Alpha / Schumann)',
        binauralHz: 7.83
      });
    }
    return points;
  });
  const sessionElapsedSecondsRef = useRef<number>(60);

  // Coherence Alert State
  const [alertConfig, setAlertConfig] = useState<CoherenceAlertConfig>({
    enabled: true,
    enableVisualFlash: true,
    enableNotificationToast: true,
    enableAudioChime: true,
    enableVibration: true,
    minThreshold: 90
  });
  const [activeAlert, setActiveAlert] = useState<ActiveCoherenceAlert | null>(null);
  const [isVisualFlashActive, setIsVisualFlashActive] = useState(false);
  const [flashColor, setFlashColor] = useState('#10b981');
  const lastAlertTimestampRef = useRef<number>(0);

  // Meditation timer state
  const [timerPreset, setTimerPreset] = useState<number | null>(10); // minutes (null = inf)
  const [sessionSecondsRemaining, setSessionSecondsRemaining] = useState<number | null>(600);
  const [sessionActive, setSessionActive] = useState(false);
  const [totalQuantaHarvested, setTotalQuantaHarvested] = useState(0);

  // Fullscreen / expanded view toggle
  const [isExpanded, setIsExpanded] = useState(false);

  // Visualizer view: 'particles3d' (Three.js 3D Particle System) | 'gimbal' (2D/3D Canvas Gimbal)
  const [visualizerMode, setVisualizerMode] = useState<'particles3d' | 'gimbal'>('particles3d');
  const [selectedDensity, setSelectedDensity] = useState<ParticleDensityTier>('standard');
  const [selectedTopology, setSelectedTopology] = useState<QuantumFieldTopology>('torus');
  const [particleTelemetry, setParticleTelemetry] = useState<ParticleSystemTelemetry | null>(null);

  // Quantum Coherence Achievements & Badges state
  const [badgeProgressMap, setBadgeProgressMap] = useState<Record<string, UserBadgeProgress>>(() => getUserBadgeProgressMap());
  const [streakState, setStreakState] = useState<CoherenceSessionStreakState>({
    currentScore: 80,
    streak85Sec: 0,
    streak90Sec: 0,
    streak95Sec: 0,
    streak98Sec: 0,
    totalSessionSec: 0,
    continuousSessionHighSec: 0,
    zeroJitterSec: 0,
    bestStreak90Sec: 0,
    bestStreak95Sec: 0
  });
  const [celebrationBadge, setCelebrationBadge] = useState<QuantumCoherenceBadge | null>(null);
  const [celebrationModalOpen, setCelebrationModalOpen] = useState(false);

  const handleVirtualSteer = (pitch: number, roll: number) => {
    setRawPitch(pitch);
    setRawRoll(roll);
    setPitchOffset(0);
    setRollOffset(0);
  };

  // Web Audio Context References
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const oscLeftRef = useRef<OscillatorNode | null>(null);
  const oscRightRef = useRef<OscillatorNode | null>(null);
  const subBassOscRef = useRef<OscillatorNode | null>(null);
  const pannerLeftRef = useRef<StereoPannerNode | null>(null);
  const pannerRightRef = useRef<StereoPannerNode | null>(null);
  const pinkGainRef = useRef<GainNode | null>(null);
  const pinkFilterRef = useRef<BiquadFilterNode | null>(null);
  const currentBinauralRef = useRef<number>(7.83);
  const currentCarrierRef = useRef<number>(432);

  // Virtual Steering drag state
  const isDraggingRef = useRef(false);
  const padRef = useRef<HTMLDivElement | null>(null);

  // -------------------------------------------------------------
  // COHERENCE COMPUTATION, SAMPLING & EXPORT
  // -------------------------------------------------------------
  // Update live composite coherence score from physical and sensor parameters
  useEffect(() => {
    const deviation = Math.sqrt(effectivePitch * effectivePitch + effectiveRoll * effectiveRoll);
    const centerFactor = Math.max(25, Math.min(100, 100 - deviation * 0.8));
    const smoothFactor = Math.max(20, Math.min(100, 100 - jitter * 35));
    const calculated = hemisphericCoherence * 0.45 + stillnessCoherence * 0.25 + centerFactor * 0.20 + smoothFactor * 0.10;
    const bounded = Math.max(20, Math.min(99.6, Math.round(calculated * 10) / 10));
    setCompositeCoherence(bounded);

    // Auto-detect milestone coherence threshold achievements if enabled
    if (alertConfig.enabled && isPlaying && bounded >= alertConfig.minThreshold) {
      const now = Date.now();
      // Enforce 12 second throttle between milestone alerts to prevent spamming
      if (now - lastAlertTimestampRef.current > 12000) {
        let bestMilestone: 85 | 90 | 95 | 98 | null = null;
        if (bounded >= 98) bestMilestone = 98;
        else if (bounded >= 95) bestMilestone = 95;
        else if (bounded >= 90) bestMilestone = 90;
        else if (bounded >= 85) bestMilestone = 85;

        if (bestMilestone && bestMilestone >= alertConfig.minThreshold) {
          const info = COHERENCE_THRESHOLDS[bestMilestone];
          lastAlertTimestampRef.current = now;
          setActiveAlert({
            id: String(now),
            threshold: bestMilestone,
            score: bounded,
            info,
            timestamp: now
          });
          setFlashColor(info.colorHex);
          if (alertConfig.enableVisualFlash) {
            setIsVisualFlashActive(true);
            setTimeout(() => setIsVisualFlashActive(false), 2200);
          }
          if (alertConfig.enableAudioChime) {
            engine.playTone(info.chimeFrequencies[0], 0.6, 'sine');
          }
          if (info.bonusQuanta > 0) {
            engine.addQuanta(info.bonusQuanta, `Достигнут порог когерентности ${bestMilestone}%: ${info.levelTitle}`);
          }
        }
      }
    }
  }, [hemisphericCoherence, stillnessCoherence, effectivePitch, effectiveRoll, jitter, alertConfig, isPlaying]);

  // Periodic session sampler: collects real-time points for the Recharts sparkline
  useEffect(() => {
    const interval = setInterval(() => {
      sessionElapsedSecondsRef.current += 1.5;
      const totalSec = Math.floor(sessionElapsedSecondsRef.current);
      const mins = Math.floor(totalSec / 60);
      const secs = totalSec % 60;
      const timeStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

      setSessionCoherenceHistory(prev => {
        const newPoint: CoherenceHistoryPoint = {
          id: Date.now(),
          seconds: totalSec,
          time: timeStr,
          score: compositeCoherence,
          hemispheric: hemisphericCoherence,
          stillness: stillnessCoherence,
          band: currentBand.name,
          binauralHz
        };
        return [...prev.slice(-49), newPoint];
      });
    }, isPlaying ? 1500 : 3000);

    return () => clearInterval(interval);
  }, [isPlaying, compositeCoherence, hemisphericCoherence, stillnessCoherence, currentBand.name, binauralHz]);

  // -------------------------------------------------------------
  // QUANTUM COHERENCE DURATION & ACHIEVEMENT EVALUATION LOOP
  // -------------------------------------------------------------
  useEffect(() => {
    if (!isPlaying) return;

    const streakTimer = setInterval(() => {
      setStreakState(prev => {
        const is85 = compositeCoherence >= 85;
        const is90 = compositeCoherence >= 90;
        const is95 = compositeCoherence >= 95;
        const is98 = compositeCoherence >= 98;
        const is80 = compositeCoherence >= 80;
        const isZeroJitter = stillnessCoherence >= 98 && compositeCoherence >= 90;

        const nextStreak85 = is85 ? prev.streak85Sec + 1 : 0;
        const nextStreak90 = is90 ? prev.streak90Sec + 1 : 0;
        const nextStreak95 = is95 ? prev.streak95Sec + 1 : 0;
        const nextStreak98 = is98 ? prev.streak98Sec + 1 : 0;
        const nextCont80 = is80 ? prev.continuousSessionHighSec + 1 : 0;
        const nextZeroJitter = isZeroJitter ? prev.zeroJitterSec + 1 : 0;

        const nextState: CoherenceSessionStreakState = {
          currentScore: compositeCoherence,
          streak85Sec: nextStreak85,
          streak90Sec: nextStreak90,
          streak95Sec: nextStreak95,
          streak98Sec: nextStreak98,
          totalSessionSec: prev.totalSessionSec + 1,
          continuousSessionHighSec: nextCont80,
          zeroJitterSec: nextZeroJitter,
          bestStreak90Sec: Math.max(prev.bestStreak90Sec, nextStreak90),
          bestStreak95Sec: Math.max(prev.bestStreak95Sec, nextStreak95)
        };

        // Evaluate achievements
        const { newlyUnlocked, updatedMap } = evaluateBadgesProgress(
          nextState,
          selectedTopology,
          binauralHz
        );

        if (newlyUnlocked.length > 0) {
          setBadgeProgressMap({ ...updatedMap });
          setCelebrationBadge(newlyUnlocked[0]);
          setCelebrationModalOpen(true);
        } else {
          setBadgeProgressMap(updatedMap);
        }

        return nextState;
      });
    }, 1000);

    return () => clearInterval(streakTimer);
  }, [isPlaying, compositeCoherence, stillnessCoherence, selectedTopology, binauralHz]);

  const handleExportCoherenceCsv = () => {
    if (sessionCoherenceHistory.length === 0) return;
    const headers = 'Seconds,Time,CoherenceScore_Percent,HemisphericSync_Percent,Stillness_Percent,BrainwaveBand,BinauralHz\n';
    const rows = sessionCoherenceHistory.map(p => 
      `${p.seconds},"${p.time}",${p.score},${p.hemispheric},${p.stillness},"${p.band}",${p.binauralHz.toFixed(2)}`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `quantum_field_coherence_session_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleResetCoherenceHistory = () => {
    sessionElapsedSecondsRef.current = 0;
    setSessionCoherenceHistory([{
      id: Date.now(),
      seconds: 0,
      time: '00:00',
      score: compositeCoherence,
      hemispheric: hemisphericCoherence,
      stillness: stillnessCoherence,
      band: currentBand.name,
      binauralHz
    }]);
  };

  const handleTriggerTestAlert = () => {
    const info = COHERENCE_THRESHOLDS[95];
    setActiveAlert({
      id: String(Date.now()),
      threshold: 95,
      score: 96.4,
      info,
      timestamp: Date.now()
    });
    setFlashColor(info.colorHex);
    setIsVisualFlashActive(true);
    engine.playTone(639, 0.5, 'sine');
    setTimeout(() => {
      setIsVisualFlashActive(false);
    }, 2200);
  };

  // -------------------------------------------------------------
  // 1. HARDWARE SENSOR DETECTION & PERMISSION SETUP
  // -------------------------------------------------------------
  useEffect(() => {
    // Check if iOS 13+ permission request is required
    if (
      typeof window !== 'undefined' &&
      typeof (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> }).requestPermission === 'function'
    ) {
      setPermissionRequired(true);
      setSensorAvailable(true);
    } else if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
      setSensorAvailable(true);
      attachSensorListeners();
    } else {
      setSensorAvailable(false);
      setSteeringMode('virtual');
    }

    return () => {
      removeSensorListeners();
    };
  }, []);

  const requestIosPermission = async () => {
    try {
      const DOE = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
      if (typeof DOE.requestPermission === 'function') {
        const response = await DOE.requestPermission();
        if (response === 'granted') {
          setPermissionRequired(false);
          setSensorActive(true);
          attachSensorListeners();
        } else {
          alert('Доступ к гироскопу отклонён. Переключаемся в виртуальный режим 3D-штурвала.');
          setSteeringMode('virtual');
        }
      }
    } catch (err) {
      console.warn('Sensor permission error:', err);
      setSteeringMode('virtual');
    }
  };

  const handleOrientation = (e: DeviceOrientationEvent) => {
    if (steeringMode !== 'sensor') return;
    if (e.beta !== null || e.gamma !== null) {
      setSensorActive(true);
      setRawPitch(e.beta !== null ? Math.round(e.beta * 10) / 10 : 0);
      setRawRoll(e.gamma !== null ? Math.round(e.gamma * 10) / 10 : 0);
      setRawYaw(e.alpha !== null ? Math.round(e.alpha * 10) / 10 : 0);
    }
  };

  const handleMotion = (e: DeviceMotionEvent) => {
    if (steeringMode !== 'sensor') return;
    const acc = e.accelerationIncludingGravity || e.acceleration;
    if (!acc || acc.x === null || acc.y === null || acc.z === null) return;

    const dx = acc.x - lastAccelRef.current.x;
    const dy = acc.y - lastAccelRef.current.y;
    const dz = acc.z - lastAccelRef.current.z;
    lastAccelRef.current = { x: acc.x, y: acc.y, z: acc.z };

    const delta = Math.sqrt(dx * dx + dy * dy + dz * dz);
    setJitter(prev => prev * 0.8 + delta * 0.2);

    // Calculate Stillness Coherence (0 - 100%)
    const smoothStillness = Math.max(10, Math.min(100, Math.round(100 - delta * 18)));
    setStillnessCoherence(prev => Math.round(prev * 0.85 + smoothStillness * 0.15));

    // Shake detector: Intentional Quantum Field Purge
    if (delta > 22 && !isPurgingField) {
      triggerFieldPurge();
    }
  };

  const attachSensorListeners = () => {
    window.addEventListener('deviceorientation', handleOrientation);
    window.addEventListener('devicemotion', handleMotion);
  };

  const removeSensorListeners = () => {
    window.removeEventListener('deviceorientation', handleOrientation);
    window.removeEventListener('devicemotion', handleMotion);
  };

  // -------------------------------------------------------------
  // 2. CALIBRATE HORIZON & FIELD PURGE
  // -------------------------------------------------------------
  const calibrateHorizon = () => {
    setPitchOffset(rawPitch);
    setRollOffset(rawRoll);
    engine.playTone(528, 0.3, 'sine');
  };

  const triggerFieldPurge = () => {
    setIsPurgingField(true);
    engine.playTone(963, 1.2, 'sine');
    engine.triggerQuantumFlash();
    if (shakeTimeoutRef.current) window.clearTimeout(shakeTimeoutRef.current);
    shakeTimeoutRef.current = window.setTimeout(() => {
      setIsPurgingField(false);
      calibrateHorizon();
    }, 1500);
  };

  // -------------------------------------------------------------
  // 3. ANGLE TO FREQUENCY TRANSLATION & HEMISPHERIC COHERENCE
  // -------------------------------------------------------------
  useEffect(() => {
    // Pitch maps to Binaural Beat Frequency Delta f
    // Clamp effective pitch between -60 and +60 degrees
    const clampedPitch = Math.max(-60, Math.min(60, effectivePitch));

    let targetBeatHz = 7.83;
    let matchingBand = BRAINWAVE_BANDS[2];

    if (clampedPitch <= -25) {
      // Delta Band: 0.5 to 3.8 Hz (down to -60)
      const ratio = Math.max(0, Math.min(1, (clampedPitch - (-60)) / 35));
      targetBeatHz = 0.8 + ratio * 3.0;
      matchingBand = BRAINWAVE_BANDS[0];
    } else if (clampedPitch <= -5) {
      // Theta Band: 4.0 to 7.0 Hz
      const ratio = (clampedPitch - (-25)) / 20;
      targetBeatHz = 4.0 + ratio * 3.2;
      matchingBand = BRAINWAVE_BANDS[1];
    } else if (clampedPitch <= 12) {
      // Alpha Band: 7.83 to 12.0 Hz
      const ratio = (clampedPitch - (-5)) / 17;
      targetBeatHz = 7.83 + ratio * 4.17;
      matchingBand = BRAINWAVE_BANDS[2];
    } else if (clampedPitch <= 35) {
      // Beta Band: 13.0 to 28.0 Hz
      const ratio = (clampedPitch - 12) / 23;
      targetBeatHz = 13.0 + ratio * 15.0;
      matchingBand = BRAINWAVE_BANDS[3];
    } else {
      // Gamma Band: 30.0 to 50.0 Hz (Centered 40 Hz)
      const ratio = Math.max(0, Math.min(1, (clampedPitch - 35) / 25));
      targetBeatHz = 32.0 + ratio * 16.0;
      matchingBand = BRAINWAVE_BANDS[4];
    }

    targetBeatHz = Math.round(targetBeatHz * 100) / 100;
    setBinauralHz(targetBeatHz);
    setCurrentBand(matchingBand);
    currentBinauralRef.current = targetBeatHz;

    // Roll maps to Hemispheric Balance (0 = 100% sync, ±30 deg = 60% sync)
    const rollDeviation = Math.abs(effectiveRoll);
    const coherence = Math.max(50, Math.min(100, Math.round(100 - rollDeviation * 1.3)));
    setHemisphericCoherence(coherence);

    // Live update Web Audio oscillators
    updateAudioFrequencies(targetBeatHz, selectedCarrier, effectiveRoll);
  }, [effectivePitch, effectiveRoll, selectedCarrier]);

  // -------------------------------------------------------------
  // 4. AUTOPILOT RESONANT DRIFT LOOP
  // -------------------------------------------------------------
  useEffect(() => {
    if (steeringMode !== 'autopilot') return;

    let startTime = performance.now();
    let animId: number;

    const drift = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      // Gentle figure-8 breathing motion: Period of ~24 seconds
      const simulatedPitch = Math.sin(elapsed * 0.26) * 35; // Swings from Deep Theta to High Beta
      const simulatedRoll = Math.cos(elapsed * 0.18) * 8;   // Subtle left-right sway
      const simulatedYaw = (elapsed * 4) % 360;

      setRawPitch(Math.round(simulatedPitch * 10) / 10);
      setRawRoll(Math.round(simulatedRoll * 10) / 10);
      setRawYaw(Math.round(simulatedYaw * 10) / 10);

      animId = requestAnimationFrame(drift);
    };

    animId = requestAnimationFrame(drift);
    return () => cancelAnimationFrame(animId);
  }, [steeringMode]);

  // -------------------------------------------------------------
  // 5. WEB AUDIO SYNTHESIZER ENGINE (HEMI-SYNC DUAL CHANNEL)
  // -------------------------------------------------------------
  const initAudioEngine = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      // Master Gain
      const master = ctx.createGain();
      master.gain.setValueAtTime(masterVolume, ctx.currentTime);
      master.connect(ctx.destination);
      masterGainRef.current = master;

      // Channel Merger for true stereo separation
      const merger = ctx.createChannelMerger(2);

      // Stereo Panners for dynamic roll balance
      let pannerL: StereoPannerNode | null = null;
      let pannerR: StereoPannerNode | null = null;
      if (ctx.createStereoPanner) {
        pannerL = ctx.createStereoPanner();
        pannerR = ctx.createStereoPanner();
        pannerL.pan.setValueAtTime(-1.0, ctx.currentTime); // Hard Left
        pannerR.pan.setValueAtTime(1.0, ctx.currentTime);  // Hard Right
        pannerLeftRef.current = pannerL;
        pannerRightRef.current = pannerR;
      }

      // Left Channel Oscillator (Carrier Frequency f0)
      const oscL = ctx.createOscillator();
      const gainL = ctx.createGain();
      gainL.gain.setValueAtTime(0.35, ctx.currentTime);
      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(selectedCarrier, ctx.currentTime);
      oscL.connect(gainL);

      // Right Channel Oscillator (f0 + Delta f)
      const oscR = ctx.createOscillator();
      const gainR = ctx.createGain();
      gainR.gain.setValueAtTime(0.35, ctx.currentTime);
      oscR.type = 'sine';
      oscR.frequency.setValueAtTime(selectedCarrier + binauralHz, ctx.currentTime);
      oscR.connect(gainR);

      // Connect to stereo merger
      gainL.connect(merger, 0, 0); // Out 0 -> L
      gainR.connect(merger, 0, 1); // Out 0 -> R
      merger.connect(master);

      oscL.start();
      oscR.start();
      oscLeftRef.current = oscL;
      oscRightRef.current = oscR;

      // Sub-bass Anchor (Centered half-carrier for physical warmth)
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subGain.gain.setValueAtTime(0.12, ctx.currentTime);
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(selectedCarrier / 2, ctx.currentTime);
      subOsc.connect(subGain);
      subGain.connect(master);
      subOsc.start();
      subBassOscRef.current = subOsc;

      // Pink Noise Bed with Atmospheric Elevation Filter
      createPinkNoiseGenerator(ctx, master);

      currentCarrierRef.current = selectedCarrier;
    } catch (e) {
      console.warn('Audio Init Error:', e);
    }
  };

  const createPinkNoiseGenerator = (ctx: AudioContext, destination: GainNode) => {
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
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
      b6 = white * 0.115926;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const pinkFilter = ctx.createBiquadFilter();
    pinkFilter.type = 'lowpass';
    pinkFilter.frequency.setValueAtTime(650, ctx.currentTime);
    pinkFilter.Q.setValueAtTime(1.2, ctx.currentTime);
    pinkFilterRef.current = pinkFilter;

    const pinkGain = ctx.createGain();
    pinkGain.gain.setValueAtTime(pinkNoiseEnabled ? pinkNoiseVolume : 0.0001, ctx.currentTime);
    pinkGainRef.current = pinkGain;

    whiteNoise.connect(pinkFilter);
    pinkFilter.connect(pinkGain);
    pinkGain.connect(destination);
    whiteNoise.start();
  };

  const updateAudioFrequencies = (beatHz: number, carrierHz: number, rollDeg: number) => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state === 'closed') return;
    const now = ctx.currentTime;

    // Roll subtly biases the carrier pitch microtonally (±1.5 Hz) for natural acoustic feedback
    const rollDetune = (rollDeg / 45) * 1.5;

    if (oscLeftRef.current) {
      oscLeftRef.current.frequency.setTargetAtTime(carrierHz + rollDetune, now, 0.08);
    }
    if (oscRightRef.current) {
      oscRightRef.current.frequency.setTargetAtTime(carrierHz + beatHz - rollDetune, now, 0.08);
    }
    if (subBassOscRef.current) {
      subBassOscRef.current.frequency.setTargetAtTime(carrierHz / 2, now, 0.08);
    }

    // Dynamic elevation filter: Tilting up opens the atmospheric lowpass filter
    if (pinkFilterRef.current) {
      const targetFilterHz = Math.max(300, Math.min(2400, 700 + effectivePitch * 18));
      pinkFilterRef.current.frequency.setTargetAtTime(targetFilterHz, now, 0.1);
    }
  };

  const stopAudioEngine = () => {
    try {
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    } catch {
      // ignore
    }
  };

  const togglePlayback = () => {
    if (isPlaying) {
      stopAudioEngine();
      setIsPlaying(false);
      setSessionActive(false);
    } else {
      initAudioEngine();
      setIsPlaying(true);
      setSessionActive(true);
    }
  };

  // Update volume
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      masterGainRef.current.gain.setTargetAtTime(masterVolume, audioCtxRef.current.currentTime, 0.05);
    }
  }, [masterVolume]);

  useEffect(() => {
    if (pinkGainRef.current && audioCtxRef.current) {
      pinkGainRef.current.gain.setTargetAtTime(
        pinkNoiseEnabled ? pinkNoiseVolume : 0.0001,
        audioCtxRef.current.currentTime,
        0.05
      );
    }
  }, [pinkNoiseEnabled, pinkNoiseVolume]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      stopAudioEngine();
    };
  }, []);

  // -------------------------------------------------------------
  // 6. MEDITATION SESSION TIMER & QUANTA HARVESTING
  // -------------------------------------------------------------
  useEffect(() => {
    if (!sessionActive || sessionSecondsRemaining === null) return;

    const timer = setInterval(() => {
      setSessionSecondsRemaining(prev => {
        if (prev === null) return null;
        if (prev <= 1) {
          // Session Completed!
          completeMeditationSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [sessionActive, sessionSecondsRemaining]);

  const completeMeditationSession = () => {
    const earned = 45;
    setTotalQuantaHarvested(prev => prev + earned);
    engine.addQuanta(earned, `Завершена Hemi-Sync сессия: фокус ${currentBand.name}`);
    engine.triggerQuantumFlash();
    engine.playTone(963, 1.0, 'sine');
    setIsPlaying(false);
    setSessionActive(false);
    stopAudioEngine();

    try {
      const logs = JSON.parse(localStorage.getItem('qb_resonator_sessions') || '[]');
      logs.unshift({
        date: new Date().toISOString(),
        band: currentBand.name,
        targetHz: binauralHz,
        carrierHz: selectedCarrier,
        coherence: hemisphericCoherence,
        quantaEarned: earned
      });
      localStorage.setItem('qb_resonator_sessions', JSON.stringify(logs.slice(0, 30)));
    } catch {}
  };

  // -------------------------------------------------------------
  // 7. INTERACTIVE 3D GYRO GIMBAL CANVAS RENDERER
  // -------------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    let pulsePhase = 0;

    const render = () => {
      frameId = requestAnimationFrame(render);
      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.38;

      ctx.clearRect(0, 0, width, height);

      // Deep space grid background
      ctx.fillStyle = 'rgba(2, 6, 12, 0.96)';
      ctx.fillRect(0, 0, width, height);

      // Background concentric celestial circles
      ctx.strokeStyle = 'rgba(30, 58, 95, 0.25)';
      ctx.lineWidth = 1;
      for (let r = radius * 0.3; r <= radius * 1.15; r += radius * 0.25) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Compass Cardinal Directions
      const yawRad = (rawYaw * Math.PI) / 180;
      const cardinals = [
        { label: 'С (N)', angle: 0 },
        { label: 'В (E)', angle: Math.PI / 2 },
        { label: 'Ю (S)', angle: Math.PI },
        { label: 'З (W)', angle: (3 * Math.PI) / 2 }
      ];
      ctx.font = '10px monospace';
      ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      cardinals.forEach(card => {
        const theta = card.angle - yawRad;
        const tx = cx + Math.sin(theta) * (radius * 1.18);
        const ty = cy - Math.cos(theta) * (radius * 1.18);
        ctx.fillText(card.label, tx, ty);
      });

      // 3D Gimbal Rings:
      // Ring 1: Yaw Ring (Gold / Amber) - Rotates with Yaw
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-yawRad);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 1.05, radius * 1.05, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Ring 2: Pitch Ring (Vertical tilt - Cyan / Emerald)
      // Represented by an ellipse flattened by cos(effectivePitch)
      const pitchRad = (effectivePitch * Math.PI) / 180;
      const pitchFlatten = Math.cos(pitchRad);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = currentBand.color;
      ctx.lineWidth = 2.5;
      ctx.shadowColor = currentBand.color;
      ctx.shadowBlur = isPlaying ? 14 : 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 0.85, Math.abs(radius * 0.85 * pitchFlatten), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();

      // Ring 3: Roll Ring (Horizontal tilt - Purple / Violet)
      // Rotates around Z with effectiveRoll
      const rollRad = (effectiveRoll * Math.PI) / 180;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rollRad);
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, radius * 0.65, radius * 0.65, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Roll balance indicator ticks
      ctx.fillStyle = Math.abs(effectiveRoll) < 3 ? '#34d399' : '#f43f5e';
      ctx.beginPath();
      ctx.arc(0, -radius * 0.65, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Horizon Vector Marker (Center Crosshair)
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - 30, cy);
      ctx.lineTo(cx + 30, cy);
      ctx.moveTo(cx, cy - 30);
      ctx.lineTo(cx, cy + 30);
      ctx.stroke();

      // Dynamic Steering Vector Pointer (Device target indicator)
      const steerX = cx + (effectiveRoll / 45) * (radius * 0.45);
      const steerY = cy - (effectivePitch / 60) * (radius * 0.6);

      ctx.strokeStyle = currentBand.color;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(steerX, steerY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Target Reticle
      ctx.fillStyle = currentBand.color;
      ctx.beginPath();
      ctx.arc(steerX, steerY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Central Quantum Resonator Orb
      // Pulses at the exact frequency of the binaural beat!
      if (isPlaying) {
        pulsePhase += (binauralHz * 2 * Math.PI) / 60;
      }
      const beatPulseScale = 1 + Math.sin(pulsePhase) * 0.18;
      const coreRadius = radius * 0.22 * beatPulseScale;

      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, coreRadius);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, currentBand.color);
      grad.addColorStop(0.8, 'rgba(14, 165, 233, 0.4)');
      grad.addColorStop(1, 'rgba(2, 6, 12, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
      ctx.fill();

      // Central Frequency Readout inside orb
      ctx.font = 'bold 12px monospace';
      ctx.fillStyle = '#02060c';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${binauralHz.toFixed(1)}Hz`, cx, cy);

      // Stillness Golden Halo if high coherence
      if (stillnessCoherence > 90) {
        ctx.strokeStyle = `rgba(251, 191, 36, ${(stillnessCoherence - 90) / 25})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 0.45, 0, Math.PI * 2);
        ctx.stroke();
      }
    };

    render();
    return () => cancelAnimationFrame(frameId);
  }, [rawYaw, effectivePitch, effectiveRoll, binauralHz, currentBand, isPlaying, stillnessCoherence]);

  // -------------------------------------------------------------
  // 8. VIRTUAL TOUCH/MOUSE TRACKPAD CONTROLLER
  // -------------------------------------------------------------
  const handlePadPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    updateVirtualAngles(e);
  };

  const handlePadPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    updateVirtualAngles(e);
  };

  const handlePadPointerUp = () => {
    isDraggingRef.current = false;
  };

  const updateVirtualAngles = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!padRef.current) return;
    const rect = padRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;

    const normX = Math.max(-1, Math.min(1, x / (rect.width / 2)));
    const normY = Math.max(-1, Math.min(1, y / (rect.height / 2)));

    // Invert Y: dragging upward tilts phone backward (+Pitch / Gamma)
    // dragging downward tilts phone forward (-Pitch / Delta)
    const newPitch = Math.round(-normY * 60);
    const newRoll = Math.round(normX * 45);

    setRawPitch(newPitch);
    setRawRoll(newRoll);
    setPitchOffset(0);
    setRollOffset(0);
  };

  const snapToBand = (band: BrainwaveBand) => {
    // Snap pitch to the center of the band's range
    const centerPitch = (band.pitchRange[0] + band.pitchRange[1]) / 2;
    setRawPitch(centerPitch);
    setRawRoll(0);
    setPitchOffset(0);
    setRollOffset(0);
    engine.playTone(band.targetHz * 20, 0.15, 'sine');
  };

  const unlockedBadgesCount = useMemo(() => {
    return Object.values(badgeProgressMap).filter((b: UserBadgeProgress) => b.isUnlocked).length;
  }, [badgeProgressMap]);

  return (
    <section 
      id="quantumResonatorSec" 
      aria-labelledby={headingId}
      className={`relative w-full ${isExpanded ? 'fixed inset-0 z-50 overflow-y-auto bg-slate-950 p-4 sm:p-8' : 'sec-pad'} transition-all duration-300`}
      style={{
        background: isExpanded 
          ? '#02060d' 
          : 'linear-gradient(180deg, #020712 0%, #07152b 50%, #020714 100%)',
        position: 'relative'
      }}
    >
      {/* Background ambient sacred glow */}
      <div 
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-20"
        style={{ background: currentBand.color }}
      />

      {/* Visual Flash and Floating Alert Notifications */}
      <QuantumFieldCoherenceAlert
        activeAlert={activeAlert}
        onDismissAlert={() => setActiveAlert(null)}
        isVisualFlashActive={isVisualFlashActive}
        flashColor={flashColor}
        config={alertConfig}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* TOP HEADER */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-800/80">
          <div>
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400 shadow-lg shadow-purple-950/40">
                <Compass className="w-6 h-6 animate-pulse" />
              </span>
              <div>
                <h2 id={headingId} className="text-xl sm:text-2xl font-black tracking-wider text-slate-100 uppercase flex items-center gap-2">
                  <span>Quantum Field Resonator</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    HEMI-SYNC STEERING
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                  Физическое пилотирование медитативного состояния через гироскоп и акселерометр
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Achievements Badge counter & jump button */}
            <button
              id="resonatorAchievementsJumpBtn"
              type="button"
              onClick={() => {
                const el = document.getElementById('quantumAchievementsCard');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-amber-500/30 hover:border-amber-500/60 text-amber-400 hover:text-amber-300 text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-md"
              title="Открыть квантовые достижения и значки когерентности"
            >
              <Trophy className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Значки:</span>
              <span className="font-mono font-bold">{unlockedBadgesCount} / {QUANTUM_COHERENCE_BADGES.length}</span>
            </button>

            {/* Fullscreen Expand toggle */}
            <button
              id="resonatorFullscreenBtn"
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2.5 rounded-xl bg-slate-900 border border-slate-700/70 hover:border-slate-500 text-slate-300 hover:text-white transition cursor-pointer"
              title={isExpanded ? 'Свернуть окно' : 'Развернуть на весь экран'}
              aria-label={isExpanded ? 'Свернуть окно' : 'Развернуть на весь экран'}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Master Play/Stop Button */}
            <button
              id="resonatorMasterPlayBtn"
              onClick={togglePlayback}
              className={`px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 transition cursor-pointer shadow-lg ${
                isPlaying
                  ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-950/50'
                  : 'bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-slate-950 font-black shadow-cyan-950/50'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-current" />
                  <span>Остановить Поле</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Запустить Резонатор</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* HEADPHONES NOTICE & PERMISSION ALERT */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="md:col-span-2 p-3.5 rounded-2xl bg-slate-900/80 border border-cyan-500/30 flex items-center gap-3 text-cyan-300 text-xs">
            <Headphones className="w-5 h-5 shrink-0 text-cyan-400" />
            <div>
              <span className="font-bold text-white">Требуются стереонаушники: </span>
              Технология Hemi-Sync подаёт независимые частоты в левое и правое ухо. Мозг создаёт бинауральный резонанс{' '}
              <span className="font-mono text-cyan-200">Δf = {binauralHz.toFixed(1)} Гц</span>, стимулируя полушарную синхронизацию.
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${sensorActive ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`} />
              <span className="text-slate-300 font-medium">
                {steeringMode === 'sensor' 
                  ? (sensorActive ? 'Гироскоп: Активен' : 'Ожидание датчика...') 
                  : steeringMode === 'virtual' 
                    ? '3D-Штурвал (Мышь/Тач)' 
                    : 'Автопилот: Дрейф'}
              </span>
            </div>

            {permissionRequired && (
              <button
                id="resonatorPermissionBtn"
                onClick={requestIosPermission}
                className="px-2.5 py-1 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs hover:bg-cyan-400 transition"
              >
                Включить iOS
              </button>
            )}

            <button
              id="resonatorCalibrateBtn"
              onClick={calibrateHorizon}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs flex items-center gap-1 border border-slate-700 cursor-pointer"
              title="Зафиксировать текущее положение устройства как уровень 0°"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Обнулить Горизонт</span>
            </button>
          </div>
        </div>

        {/* MAIN INTERACTIVE WORKSPACE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* LEFT COLUMN: 3D GIMBAL & PHYSICAL READOUTS (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* 3D Visualizer Card */}
            <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  {/* View Mode Toggle: 3D Three.js Particles vs 3D Gyro Gimbal */}
                  <div className="flex items-center p-0.5 rounded-xl bg-slate-950/90 border border-slate-800">
                    <button
                      type="button"
                      id="visualizerModeParticlesBtn"
                      onClick={() => setVisualizerMode('particles3d')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        visualizerMode === 'particles3d'
                          ? 'bg-purple-500/25 text-purple-200 border border-purple-500/40 shadow-sm'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                      title="3D Квантовое Поле (Three.js Частицы)"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                      <span>3D Поле (Three.js)</span>
                    </button>
                    <button
                      type="button"
                      id="visualizerModeGimbalBtn"
                      onClick={() => setVisualizerMode('gimbal')}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                        visualizerMode === 'gimbal'
                          ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-500/40 shadow-sm'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                      title="3D Гироскопический Кардан"
                    >
                      <Compass className="w-3.5 h-3.5 text-cyan-400" />
                      <span>3D Кардан</span>
                    </button>
                  </div>

                  <span 
                    className="text-xs px-2 py-0.5 rounded-md font-mono font-bold"
                    style={{ background: `${currentBand.color}20`, color: currentBand.color }}
                  >
                    {currentBand.symbol} {currentBand.name}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-400">Бинауральный Ритм: </span>
                  <span className="font-mono font-bold text-sm text-cyan-300">
                    {binauralHz.toFixed(2)} Гц
                  </span>
                </div>
              </div>

              {/* VISUALIZER VIEWPORT: THREE.JS 3D PARTICLES OR 2D/3D GIMBAL */}
              {visualizerMode === 'particles3d' ? (
                <QuantumFieldParticleSystem3D
                  binauralHz={binauralHz}
                  currentBand={currentBand}
                  selectedCarrier={selectedCarrier}
                  isPlaying={isPlaying}
                  effectivePitch={effectivePitch}
                  effectiveRoll={effectiveRoll}
                  rawYaw={rawYaw}
                  hemisphericCoherence={hemisphericCoherence}
                  stillnessCoherence={stillnessCoherence}
                  jitter={jitter}
                  isPurgingField={isPurgingField}
                  selectedDensity={selectedDensity}
                  onSelectDensity={setSelectedDensity}
                  topology={selectedTopology}
                  onSelectTopology={setSelectedTopology}
                  steeringMode={steeringMode}
                  onVirtualSteer={handleVirtualSteer}
                  onTelemetryUpdate={setParticleTelemetry}
                />
              ) : (
                /* LIVE CANVAS 3D GIMBAL */
                <div className="relative w-full aspect-square max-h-[380px] mx-auto rounded-2xl overflow-hidden border border-slate-800/80 bg-slate-950 flex items-center justify-center">
                  <canvas 
                    ref={canvasRef} 
                    width={420} 
                    height={420} 
                    className="w-full h-full object-contain"
                  />

                  {/* Shake Purge Overlay Flash */}
                  <AnimatePresence>
                    {isPurgingField && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-cyan-400/25 backdrop-blur-sm flex flex-col items-center justify-center text-cyan-200 font-bold"
                      >
                        <Zap className="w-12 h-12 animate-bounce text-cyan-300" />
                        <span className="mt-2 text-sm uppercase tracking-wider">Квантовое Обнуление Поля</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Virtual Touch Pad overlay if in virtual mode */}
                  {steeringMode === 'virtual' && (
                    <div 
                      ref={padRef}
                      id="resonatorVirtualPad"
                      onPointerDown={handlePadPointerDown}
                      onPointerMove={handlePadPointerMove}
                      onPointerUp={handlePadPointerUp}
                      className="absolute inset-0 z-20 cursor-grab active:cursor-grabbing touch-none flex items-center justify-center"
                      title="Перетаскивайте пальцем или курсором для наклона устройства в 3D"
                    >
                      <div className="p-2 rounded-xl bg-slate-900/70 border border-slate-700/60 backdrop-blur-xs text-[11px] text-slate-300 pointer-events-none">
                        Перетаскивайте для наклона (Вверх = Гамма, Вниз = Дельта)
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* ANGLE READOUT METRICS */}
              <div className="grid grid-cols-3 gap-3 mt-4 text-center">
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[10px] uppercase text-slate-400 flex items-center justify-center gap-1">
                    {effectivePitch >= 0 ? <ArrowUp className="w-3 h-3 text-cyan-400" /> : <ArrowDown className="w-3 h-3 text-sky-400" />}
                    <span>Тангаж (Pitch β)</span>
                  </div>
                  <div className="text-base font-mono font-bold text-slate-200 mt-0.5">
                    {effectivePitch > 0 ? `+${effectivePitch.toFixed(1)}°` : `${effectivePitch.toFixed(1)}°`}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                    {effectivePitch < -15 ? 'Погружение в сон' : effectivePitch > 25 ? 'Пиковое озарение' : 'Горизонт покоя'}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[10px] uppercase text-slate-400 flex items-center justify-center gap-1">
                    <Activity className="w-3 h-3 text-purple-400" />
                    <span>Крен (Roll γ)</span>
                  </div>
                  <div className="text-base font-mono font-bold text-slate-200 mt-0.5">
                    {effectiveRoll > 0 ? `+${effectiveRoll.toFixed(1)}°` : `${effectiveRoll.toFixed(1)}°`}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                    {Math.abs(effectiveRoll) < 3 ? '100% Полушарный Баланс' : 'Смещение фокуса'}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
                  <div className="text-[10px] uppercase text-slate-400 flex items-center justify-center gap-1">
                    <Compass className="w-3 h-3 text-amber-400" />
                    <span>Рыскание (Yaw α)</span>
                  </div>
                  <div className="text-base font-mono font-bold text-slate-200 mt-0.5">
                    {rawYaw.toFixed(1)}°
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                    {rawYaw < 90 ? 'Север/Восток' : rawYaw < 180 ? 'Восток/Юг' : rawYaw < 270 ? 'Юг/Запад' : 'Запад/Север'}
                  </div>
                </div>
              </div>
            </div>

            {/* RECHARTS COHERENCE SCORE SPARKLINE: REAL-TIME SESSION FLUCTUATIONS */}
            <QuantumFieldCoherenceSparkline
              history={sessionCoherenceHistory}
              currentScore={compositeCoherence}
              currentBand={currentBand}
              isPlaying={isPlaying}
              onResetHistory={handleResetCoherenceHistory}
              onExportCsv={handleExportCoherenceCsv}
            />

            {/* QUANTUM FIELD GENERATIVE AMBIENT SONIFICATION (WEB AUDIO API FROM 3D PARTICLES) */}
            <QuantumFieldSonification
              binauralHz={binauralHz}
              carrierHz={selectedCarrier}
              currentBand={currentBand}
              isPlaying={isPlaying}
              topology={selectedTopology}
              densityTier={selectedDensity}
              effectivePitch={effectivePitch}
              effectiveRoll={effectiveRoll}
              rawYaw={rawYaw}
              hemisphericCoherence={hemisphericCoherence}
              stillnessCoherence={stillnessCoherence}
              jitter={jitter}
              isPurgingField={isPurgingField}
              compositeCoherence={compositeCoherence}
              particleTelemetry={particleTelemetry}
            />

            {/* DIAGNOSTIC PANEL: PARTICLE DENSITY ANALYSIS & 3D MOTION COHERENCE SCORE */}
            <QuantumFieldDiagnosticPanel
              effectivePitch={effectivePitch}
              effectiveRoll={effectiveRoll}
              rawYaw={rawYaw}
              jitter={jitter}
              stillnessCoherence={stillnessCoherence}
              hemisphericCoherence={hemisphericCoherence}
              binauralHz={binauralHz}
              currentBand={currentBand}
              selectedDensity={selectedDensity}
              onSelectDensity={setSelectedDensity}
              topology={selectedTopology}
              onSelectTopology={setSelectedTopology}
              onCalibrateZeroPoint={calibrateHorizon}
              onPurgeField={triggerFieldPurge}
              onCoherenceScoreChange={(score) => setCompositeCoherence(score)}
              alertConfig={alertConfig}
              onUpdateAlertConfig={setAlertConfig}
              onTriggerTestAlert={handleTriggerTestAlert}
              activeThreshold={activeAlert?.threshold ?? null}
            />

            {/* HEMISPHERIC SYNCHRONIZATION GAUGE */}
            <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs uppercase tracking-wider font-bold text-slate-300">
                    Синхронизация Полушарий Мозга (Hemi-Sync)
                  </span>
                </div>
                <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md ${
                  hemisphericCoherence > 92 
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' 
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                }`}>
                  {hemisphericCoherence.toFixed(1)}% Когерентность
                </span>
              </div>

              {/* Visual dual wave balance bar */}
              <div className="relative w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800 mb-3">
                <div 
                  className="absolute top-0 bottom-0 transition-all duration-150 rounded-full"
                  style={{
                    left: `${Math.max(0, 50 - (effectiveRoll / 45) * 45)}%`,
                    right: `${Math.max(0, 50 + (effectiveRoll / 45) * 45)}%`,
                    background: hemisphericCoherence > 92 
                      ? 'linear-gradient(90deg, #06b6d4, #10b981, #c084fc)' 
                      : 'linear-gradient(90deg, #f59e0b, #ef4444)'
                  }}
                />
                <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-0.5 bg-white shadow-xs" />
              </div>

              <div className="flex justify-between text-[11px] text-slate-400">
                <div className="flex items-center gap-1 text-cyan-400">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  <span>Левое: Логика & Анализ</span>
                </div>
                <span className="text-slate-400">Держите устройство ровно для 100% резонанса</span>
                <div className="flex items-center gap-1 text-purple-400">
                  <span className="w-2 h-2 rounded-full bg-purple-400" />
                  <span>Правое: Интуиция & Творчество</span>
                </div>
              </div>
            </div>

            {/* PHYSICAL STILLNESS & ACCELEROMETER COHERENCE */}
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-xs font-bold text-slate-200">
                    Индекс Квантовой Неподвижности (Stillness)
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {stillnessCoherence > 92 ? 'Глубокая тишина тела активирует чистоту поля' : 'Зафиксируйте руки для усиления кристального тона'}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="font-mono text-base font-bold text-amber-400">
                  {stillnessCoherence}%
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  Дрожание: {jitter.toFixed(2)} m/s²
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: STEERING CONTROLS & CONSCIOUSNESS TARGETS (5 cols) */}
          <div className="lg:col-span-5 space-y-6">

            {/* STEERING MODE SELECTOR */}
            <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl">
              <span className="text-xs uppercase tracking-wider font-bold text-slate-400 block mb-3">
                Метод Управления Полем
              </span>

              <div className="grid grid-cols-3 gap-2">
                <button
                  id="resonatorModeSensorBtn"
                  onClick={() => {
                    setSteeringMode('sensor');
                    if (permissionRequired) requestIosPermission();
                  }}
                  className={`p-3 rounded-2xl border text-center transition cursor-pointer ${
                    steeringMode === 'sensor'
                      ? 'bg-purple-500/20 border-purple-500 text-purple-200 shadow-lg shadow-purple-950/50'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <Smartphone className="w-5 h-5 mx-auto mb-1 text-purple-400" />
                  <div className="text-xs font-bold">Гироскоп</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">В руках</div>
                </button>

                <button
                  id="resonatorModeVirtualBtn"
                  onClick={() => setSteeringMode('virtual')}
                  className={`p-3 rounded-2xl border text-center transition cursor-pointer ${
                    steeringMode === 'virtual'
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200 shadow-lg shadow-cyan-950/50'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <MousePointer className="w-5 h-5 mx-auto mb-1 text-cyan-400" />
                  <div className="text-xs font-bold">3D-Штурвал</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Мышь / Тач</div>
                </button>

                <button
                  id="resonatorModeAutopilotBtn"
                  onClick={() => setSteeringMode('autopilot')}
                  className={`p-3 rounded-2xl border text-center transition cursor-pointer ${
                    steeringMode === 'autopilot'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-200 shadow-lg shadow-emerald-950/50'
                      : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <Orbit className="w-5 h-5 mx-auto mb-1 text-emerald-400" />
                  <div className="text-xs font-bold">Автопилот</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Дрейф поля</div>
                </button>
              </div>
            </div>

            {/* QUICK BAND SNAP BUTTONS (Target Brainwave Presets) */}
            <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-wider font-bold text-slate-400">
                  Спектр Сознания & Уровни Monroe
                </span>
                <span className="text-[11px] text-slate-400">Нажмите для быстрого перехода</span>
              </div>

              <div className="space-y-2.5">
                {BRAINWAVE_BANDS.map(band => {
                  const isCurrent = currentBand.id === band.id;
                  return (
                    <button
                      key={band.id}
                      onClick={() => snapToBand(band)}
                      className={`w-full text-left p-3 rounded-2xl border transition flex items-center justify-between cursor-pointer ${
                        isCurrent
                          ? 'border-cyan-500/60 bg-slate-950 shadow-md'
                          : 'border-slate-800/80 bg-slate-950/40 hover:bg-slate-950 hover:border-slate-700'
                      }`}
                      style={{
                        borderLeftColor: band.color,
                        borderLeftWidth: '4px'
                      }}
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span 
                            className="font-bold text-xs"
                            style={{ color: band.color }}
                          >
                            {band.symbol} {band.name}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                            {band.focusLevel}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-300 mt-0.5 line-clamp-1">
                          {band.monroeDesc}
                        </div>
                      </div>

                      <div className="text-right shrink-0 ml-3">
                        <div className="text-xs font-mono font-bold text-slate-300">
                          {band.targetHz} Гц
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {band.pitchRange[0]}° .. {band.pitchRange[1]}°
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* BASE CARRIER FREQUENCY SELECTOR */}
            <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl">
              <span className="text-xs uppercase tracking-wider font-bold text-slate-400 block mb-2">
                Несущая Частота (Carrier Wave f₀)
              </span>

              <div className="grid grid-cols-2 gap-2">
                {CARRIER_FREQUENCIES.map(carrier => {
                  const isSelected = selectedCarrier === carrier.hz;
                  return (
                    <button
                      key={carrier.hz}
                      onClick={() => setSelectedCarrier(carrier.hz)}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                          : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="font-mono text-xs font-bold text-slate-200">
                        {carrier.hz} Гц
                      </div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">
                        {carrier.name.split('·')[1]?.trim() || carrier.name}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SOUND ENVIRONMENT & TIMER */}
            <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider font-bold text-slate-400">
                  Акустическая Среда & Таймер
                </span>
                <span className="text-xs text-purple-400 flex items-center gap-1 font-mono">
                  <Award className="w-3.5 h-3.5" />
                  <span>+{totalQuantaHarvested} ◈ Собрано</span>
                </span>
              </div>

              {/* Volume Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-slate-300">
                  <span className="flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>Громкость Hemi-Sync</span>
                  </span>
                  <span className="font-mono text-slate-400">{Math.round(masterVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={masterVolume}
                  onChange={e => setMasterVolume(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              {/* Pink Noise Wash Toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <Waves className="w-4 h-4 text-sky-400" />
                  <span className="text-xs text-slate-300">Океанический Розовый Шум</span>
                </div>
                <button
                  onClick={() => setPinkNoiseEnabled(!pinkNoiseEnabled)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    pinkNoiseEnabled 
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40' 
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {pinkNoiseEnabled ? 'Включён' : 'Выкл'}
                </button>
              </div>

              {/* Meditation Timer Selectors */}
              <div className="pt-2 border-t border-slate-800">
                <div className="flex justify-between text-xs text-slate-400 mb-2">
                  <span>Таймер Медитации:</span>
                  <span className="font-mono text-cyan-300">
                    {sessionSecondsRemaining !== null 
                      ? `${Math.floor(sessionSecondsRemaining / 60)}:${String(sessionSecondsRemaining % 60).padStart(2, '0')}`
                      : '∞ Непрерывно'}
                  </span>
                </div>
                <div className="flex gap-2">
                  {[5, 10, 15, 30, null].map(mins => (
                    <button
                      key={mins ?? 'inf'}
                      onClick={() => {
                        setTimerPreset(mins);
                        setSessionSecondsRemaining(mins ? mins * 60 : null);
                      }}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-mono font-bold transition cursor-pointer ${
                        timerPreset === mins
                          ? 'bg-purple-500 text-slate-950'
                          : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {mins ? `${mins}м` : '∞'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* QUANTUM FIELD COHERENCE ACHIEVEMENTS & DIGITAL BADGES SYSTEM */}
        <div className="mt-8">
          <QuantumFieldAchievements
            streakState={streakState}
            badgeProgressMap={badgeProgressMap}
            onRefreshBadges={() => {
              setBadgeProgressMap(getUserBadgeProgressMap());
            }}
          />
        </div>

        {/* SCIENTIFIC REFERENCE & MONROE GATEWAY PROTOCOL FOOTER */}
        <div className="mt-8 p-6 rounded-3xl bg-slate-900/40 border border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-400">
          <div>
            <div className="font-bold text-slate-200 mb-1 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-cyan-400" />
              <span>Метод Полушарной Синхронизации</span>
            </div>
            <p className="leading-relaxed">
              Разработан Робертом Монро (Институт Монро). Разница частот между каналами L и R создаёт слуховой импульс в стволе мозга, выравнивающий электрическую активность обоих полушарий в фазовый резонанс.
            </p>
          </div>

          <div>
            <div className="font-bold text-slate-200 mb-1 flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-purple-400" />
              <span>Управление Тангажем (Pitch Steering)</span>
            </div>
            <p className="leading-relaxed">
              Наклон смартфона вниз погружает оператора в глубинные соматические и бессознательные тета/дельта слои. Подъём смартфона к небу ускоряет частоту до 40 Гц гамма-инсайтов (самадхи).
            </p>
          </div>

          <div>
            <div className="font-bold text-slate-200 mb-1 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Эффект Наблюдателя & Неподвижность</span>
            </div>
            <p className="leading-relaxed">
              Акселерометр отслеживает микро-вибрации тела. Чем глубже физический покой оператора, тем чище и ярче становится гармонический спектр, принося кванты в единое поле.
            </p>
          </div>
        </div>

      </div>

      {/* REAL-TIME ACHIEVEMENT UNLOCK CELEBRATION MODAL */}
      <QuantumAchievementCelebrationModal
        badge={celebrationBadge}
        isOpen={celebrationModalOpen}
        onClose={() => setCelebrationModalOpen(false)}
        onClaim={(badgeId) => {
          claimBadgeReward(badgeId);
          setBadgeProgressMap(getUserBadgeProgressMap());
        }}
        isClaimed={celebrationBadge ? (badgeProgressMap[celebrationBadge.id]?.isClaimed || false) : false}
      />
    </section>
  );
};
