import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Headphones, Waves, Play, Pause, RotateCcw, 
  Sparkles, Compass, Shield, Activity, Volume2, 
  VolumeX, CheckCircle2, Sliders, Zap, Clock, Info,
  Mic, Wind, Radio, Layers, Orbit
} from 'lucide-react';
import { engine, QuantumState } from '../quantumbless';
import { HemiSyncVocalTuner } from './HemiSyncVocalTuner';
import { HemiSyncBreathSync } from './HemiSyncBreathSync';
import { HemiSync3DSpatializer } from './HemiSync3DSpatializer';
import { CustomPresetLab, CustomAudioPreset } from './hemisync/CustomPresetLab';
import { HemiSyncBackgroundVisualizer } from './hemisync/HemiSyncBackgroundVisualizer';

export interface MentalStateStage {
  id: string;
  minuteMark: number; // Timeline position (0, 5, 12, 20, etc.)
  name: string;
  stateCategory: 'Awake Beta' | 'Lucid Alpha' | 'Deep Theta' | 'Delta Void' | 'Gamma Transcendence';
  targetBeatFreq: number; // Hz (Binaural difference)
  carrierMultiplier: number; // Factor applied to base Solfeggio frequency
  waveBand: string;
  description: string;
  neurologicalBenefit: string;
  visualColor: string;
}

const TIMELINE_STAGES: MentalStateStage[] = [
  {
    id: 'stage_1_grounding',
    minuteMark: 0,
    name: 'Заземление & Снятие Напряжения (Alpha 10.5 Hz)',
    stateCategory: 'Lucid Alpha',
    targetBeatFreq: 10.5,
    carrierMultiplier: 1.0,
    waveBand: 'Alpha (8-12 Гц)',
    description: 'Мягкий перевод коры из бета-гиперактивации в спокойный творческий фокус.',
    neurologicalBenefit: 'Снижение кортизола, стимуляция альфа-ритмов затылочной доли.',
    visualColor: '#38bdf8'
  },
  {
    id: 'stage_2_theta_gateway',
    minuteMark: 5,
    name: 'Тета-Погружение & Образная Память (Theta 6.3 Hz)',
    stateCategory: 'Deep Theta',
    targetBeatFreq: 6.3,
    carrierMultiplier: 0.85,
    waveBand: 'Theta (4-7 Гц)',
    description: 'Вход в сумеречную зону бессознательного (гипнагогическое состояние).',
    neurologicalBenefit: 'Активация гиппокампа, распаковка подавленных эмоций, интуиция.',
    visualColor: '#34d399'
  },
  {
    id: 'stage_3_monroe_mind_awake',
    minuteMark: 12,
    name: 'Mind Awake / Body Asleep (Deep Theta 4.2 Hz)',
    stateCategory: 'Deep Theta',
    targetBeatFreq: 4.2,
    carrierMultiplier: 0.72,
    waveBand: 'Low Theta (4 Гц)',
    description: 'Фундаментальное состояние Hemi-Sync Focus 10: физическое тело спит, ум бодрствует.',
    neurologicalBenefit: 'Полная фасциальная декомпрессия, соматическая невесомость.',
    visualColor: '#a855f7'
  },
  {
    id: 'stage_4_delta_void',
    minuteMark: 18,
    name: 'Дельта-Океан & Клеточная Регенерация (Delta 1.8 Hz)',
    stateCategory: 'Delta Void',
    targetBeatFreq: 1.8,
    carrierMultiplier: 0.5,
    waveBand: 'Delta (0.5-3 Гц)',
    description: 'Погружение в изначальную безмолвную пустоту квантового поля.',
    neurologicalBenefit: 'Выброс гормона роста (соматотропин), глубочайший нейрогенез.',
    visualColor: '#ec4899'
  },
  {
    id: 'stage_5_gamma_insight',
    minuteMark: 25,
    name: 'Гамма-Вспышка Самадхи (Gamma 40.0 Hz)',
    stateCategory: 'Gamma Transcendence',
    targetBeatFreq: 40.0,
    carrierMultiplier: 1.25,
    waveBand: 'Gamma (40 Гц)',
    description: 'Фазовое объединение всех сенсорных центров в единую синхронную вспышку озарения.',
    neurologicalBenefit: 'Максимальная когерентность 40 Гц, инсайт, квантовая ясность.',
    visualColor: '#f59e0b'
  }
];

export const QuantumHemiSyncEngine: React.FC = () => {
  // Synchronized Engine State (Vector: Coherence, Frequency, Quanta)
  const [engineState, setEngineState] = useState<QuantumState>(engine.state);

  // Active Selected Stage on the Interactive Timeline
  const [activeStage, setActiveStage] = useState<MentalStateStage>(TIMELINE_STAGES[0]);
  const [currentProgressMinutes, setCurrentProgressMinutes] = useState<number>(0);

  // Active Tab for Advanced Capabilities
  const [activeTab, setActiveTab] = useState<'timeline' | 'spatial' | 'vocal' | 'breath' | 'isochronic' | 'presets'>('timeline');

  // Audio Playback & Synthesis State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [masterVolume, setMasterVolume] = useState<number>(0.28);
  const [pinkNoiseVolume, setPinkNoiseVolume] = useState<number>(0.10);
  const [autoAdvanceTimeline, setAutoAdvanceTimeline] = useState<boolean>(true);

  // 1. Spatial 3D Audio State
  const [isSpatial3DActive, setIsSpatial3DActive] = useState<boolean>(true);
  const [orbitSpeed, setOrbitSpeed] = useState<number>(3.5); // rotations per minute
  const [elevation, setElevation] = useState<'eye' | 'parietal' | 'crown'>('parietal');
  const [currentOrbitAngle, setCurrentOrbitAngle] = useState<number>(0);

  // 2. Vocal Resonant Tuning State
  const [customVocalCarrier, setCustomVocalCarrier] = useState<number | null>(null);

  // 3. Dynamic Breath Synchronization State
  const [isBreathSyncActive, setIsBreathSyncActive] = useState<boolean>(false);
  const [breathBeatOffset, setBreathBeatOffset] = useState<number>(0);

  // 4. Tri-Sync / Isochronic Pulse State (for speakers & phone without headphones)
  const [isIsochronicActive, setIsIsochronicActive] = useState<boolean>(false);
  const [isochronicDepth, setIsochronicDepth] = useState<number>(0.65); // 0 to 1
  const [isochronicWaveform, setIsochronicWaveform] = useState<OscillatorType>('sine');

  // Web Audio Context & Nodes
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscLRef = useRef<OscillatorNode | null>(null);
  const oscRRef = useRef<OscillatorNode | null>(null);
  const gainLRef = useRef<GainNode | null>(null);
  const gainRRef = useRef<GainNode | null>(null);
  const noiseSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const noiseGainRef = useRef<GainNode | null>(null);
  const pannerNodeRef = useRef<PannerNode | null>(null);
  const isochronicGainRef = useRef<GainNode | null>(null);
  const isochronicLfoRef = useRef<OscillatorNode | null>(null);
  const isochronicDepthGainRef = useRef<GainNode | null>(null);

  // EEG Canvas Visualizer Ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Dynamic Base Carrier Frequency
  const baseFrequency = engineState.archetype?.freq || 528;
  const coherenceVal = engineState.stateVector?.coherence || 82;
  const calculatedCarrier = Math.max(90, Math.min(300, Math.round((baseFrequency / 2) * activeStage.carrierMultiplier)));
  const baseCarrier = customVocalCarrier || calculatedCarrier;

  // Final Beat Frequency with Coherence and Breath Modulation
  const baseTargetBeat = +(activeStage.targetBeatFreq * (0.9 + (coherenceVal / 100) * 0.2)).toFixed(2);
  const effectiveBeatFreq = Math.max(0.5, +(baseTargetBeat + (isBreathSyncActive ? breathBeatOffset : 0)).toFixed(2));

  // Subscribe to reactive store
  useEffect(() => {
    const unsub = engine.subscribe(() => {
      setEngineState({ ...engine.state });
    });
    return unsub;
  }, []);

  // Safe Panner Positioning helper (supports both modern Web Audio AudioParams and legacy setPosition)
  const setPannerCoordinates = (panner: PannerNode, x: number, y: number, z: number, time: number) => {
    try {
      if (panner.positionX) {
        panner.positionX.setValueAtTime(x, time);
        panner.positionY.setValueAtTime(y, time);
        panner.positionZ.setValueAtTime(z, time);
      } else if ((panner as any).setPosition) {
        (panner as any).setPosition(x, y, z);
      }
    } catch {
      // ignore
    }
  };

  // Initialize Web Audio API
  const initAudioCtx = () => {
    if (!audioCtxRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        audioCtxRef.current = new AudioContextClass();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  // Generate Pink Noise for Audio Grounding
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
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.07;
      b6 = white * 0.115926;
    }
    return buffer;
  };

  // Start Audio Synthesis with full Tri-Sync, 3D Spatial HRTF, and Noise Substratum
  const startEngine = () => {
    try {
      initAudioCtx();
      const ctx = audioCtxRef.current;
      if (!ctx) return;

      stopEngine();

      const merger = ctx.createChannelMerger(2);
      const masterOut = ctx.createGain();
      masterOut.gain.setValueAtTime(masterVolume, ctx.currentTime);

      // 1. Left Channel: Base Carrier
      const oscL = ctx.createOscillator();
      const gainL = ctx.createGain();
      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(baseCarrier, ctx.currentTime);
      gainL.gain.setValueAtTime(0.7, ctx.currentTime);
      oscL.connect(gainL);
      gainL.connect(merger, 0, 0); // Left channel

      // 2. Right Channel: Base Carrier + Effective Beat Frequency
      const oscR = ctx.createOscillator();
      const gainR = ctx.createGain();
      oscR.type = 'sine';
      oscR.frequency.setValueAtTime(baseCarrier + effectiveBeatFreq, ctx.currentTime);
      gainR.gain.setValueAtTime(0.7, ctx.currentTime);
      oscR.connect(gainR);
      gainR.connect(merger, 0, 1); // Right channel

      // 3. Pink Noise Substratum Layer
      const noiseBuffer = createPinkNoiseBuffer(ctx);
      const noiseNode = ctx.createBufferSource();
      noiseNode.buffer = noiseBuffer;
      noiseNode.loop = true;

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(pinkNoiseVolume, ctx.currentTime);
      noiseNode.connect(noiseGain);
      noiseGain.connect(merger, 0, 0);
      noiseGain.connect(merger, 0, 1);

      // 4. Tri-Sync Isochronic Modulation Stage
      const isochronicGain = ctx.createGain();
      if (isIsochronicActive) {
        // Base bias gain
        const bias = 1 - (isochronicDepth * 0.5);
        isochronicGain.gain.setValueAtTime(bias, ctx.currentTime);

        const lfo = ctx.createOscillator();
        lfo.type = isochronicWaveform;
        lfo.frequency.setValueAtTime(effectiveBeatFreq, ctx.currentTime);

        const lfoDepthGain = ctx.createGain();
        lfoDepthGain.gain.setValueAtTime(isochronicDepth * 0.5, ctx.currentTime);

        lfo.connect(lfoDepthGain);
        lfoDepthGain.connect(isochronicGain.gain);
        lfo.start();

        isochronicLfoRef.current = lfo;
        isochronicDepthGainRef.current = lfoDepthGain;
      } else {
        isochronicGain.gain.setValueAtTime(1.0, ctx.currentTime);
      }
      merger.connect(isochronicGain);

      // 5. 3D Spatial HRTF Panner Stage
      const panner = ctx.createPanner();
      panner.panningModel = 'HRTF';
      panner.distanceModel = 'inverse';
      panner.refDistance = 1;
      panner.maxDistance = 10000;
      panner.rolloffFactor = 1;

      // Set initial orientation & position
      const rad = (currentOrbitAngle * Math.PI) / 180;
      const radius = 1.5;
      const x = Math.sin(rad) * radius;
      const z = -Math.cos(rad) * radius;
      const y = elevation === 'eye' ? 0 : elevation === 'parietal' ? 0.8 : 1.8;
      setPannerCoordinates(panner, x, y, z, ctx.currentTime);

      isochronicGain.connect(panner);
      panner.connect(masterOut);
      masterOut.connect(ctx.destination);

      oscL.start();
      oscR.start();
      noiseNode.start();

      oscLRef.current = oscL;
      oscRRef.current = oscR;
      gainLRef.current = gainL;
      gainRRef.current = gainR;
      noiseSourceRef.current = noiseNode;
      noiseGainRef.current = noiseGain;
      pannerNodeRef.current = panner;
      isochronicGainRef.current = isochronicGain;

      setIsPlaying(true);
      engine.addQuanta(20, `Активация Quantum Hemi-Sync®: ${activeStage.name}`);

      try {
        window.dispatchEvent(new CustomEvent('quantum:audioStateChanged', {
          detail: {
            isPlaying: true,
            sourceModule: 'Hemi-Sync Движок',
            sourceSectionId: '#quantumHemiSyncEngineSection',
            title: activeStage.name,
            carrierHz: baseCarrier,
            beatHz: effectiveBeatFreq,
            bandName: activeStage.waveBand
          }
        }));

        window.dispatchEvent(new CustomEvent('quantum:hemiSyncActivity', {
          detail: {
            isPlaying: true,
            stageId: activeStage.id,
            stageName: activeStage.name,
            category: activeStage.stateCategory,
            waveBand: activeStage.id.includes('delta') ? 'delta' : activeStage.id.includes('theta') ? 'theta' : activeStage.id.includes('gamma') ? 'gamma' : activeStage.id.includes('beta') ? 'beta' : 'alpha',
            carrierHz: baseCarrier,
            beatHz: effectiveBeatFreq,
            coherence: coherenceVal,
            orbitAngle: currentOrbitAngle,
            sourceModule: 'Hemi-Sync Engine'
          }
        }));
      } catch {
        // ignore
      }
    } catch (e) {
      console.warn('Hemi-sync engine start error', e);
    }
  };

  // Stop Audio Synthesis
  const stopEngine = () => {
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
      if (isochronicLfoRef.current) {
        isochronicLfoRef.current.stop();
        isochronicLfoRef.current.disconnect();
        isochronicLfoRef.current = null;
      }
      if (isochronicDepthGainRef.current) {
        isochronicDepthGainRef.current.disconnect();
        isochronicDepthGainRef.current = null;
      }
      if (isochronicGainRef.current) {
        isochronicGainRef.current.disconnect();
        isochronicGainRef.current = null;
      }
      if (pannerNodeRef.current) {
        pannerNodeRef.current.disconnect();
        pannerNodeRef.current = null;
      }
      setIsPlaying(false);

      try {
        window.dispatchEvent(new CustomEvent('quantum:audioStateChanged', {
          detail: { isPlaying: false }
        }));
        window.dispatchEvent(new CustomEvent('quantum:hemiSyncActivity', {
          detail: {
            isPlaying: false,
            stageId: activeStage.id,
            stageName: activeStage.name,
            carrierHz: baseCarrier,
            beatHz: effectiveBeatFreq,
            coherence: coherenceVal,
            sourceModule: 'Hemi-Sync Engine'
          }
        }));
      } catch {
        // ignore
      }
    } catch (e) {
      console.warn('Hemi-sync engine stop error', e);
    }
  };

  // Smooth Frequency Transition when carrier or beat frequency shifts
  const updateFrequenciesSmoothly = (carrier: number, beat: number) => {
    if (!audioCtxRef.current || !isPlaying) return;
    const now = audioCtxRef.current.currentTime;
    if (oscLRef.current) {
      oscLRef.current.frequency.setTargetAtTime(carrier, now, 0.4);
    }
    if (oscRRef.current) {
      oscRRef.current.frequency.setTargetAtTime(carrier + beat, now, 0.4);
    }
    if (isochronicLfoRef.current) {
      isochronicLfoRef.current.frequency.setTargetAtTime(beat, now, 0.4);
    }
  };

  // 3D Spatial Orbit Loop Animation
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();

    const updateOrbit = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (isPlaying && isSpatial3DActive) {
        // orbitSpeed in rotations per minute -> deg/sec = (rpm * 360) / 60 = rpm * 6
        const degPerSec = orbitSpeed * 6;
        setCurrentOrbitAngle((prev) => {
          const next = (prev + degPerSec * dt) % 360;
          if (pannerNodeRef.current && audioCtxRef.current) {
            const rad = (next * Math.PI) / 180;
            const radius = 1.5;
            const x = Math.sin(rad) * radius;
            const z = -Math.cos(rad) * radius;
            const y = elevation === 'eye' ? 0 : elevation === 'parietal' ? 0.8 : 1.8;
            setPannerCoordinates(pannerNodeRef.current, x, y, z, audioCtxRef.current.currentTime);
          }
          return next;
        });
      }

      animId = requestAnimationFrame(updateOrbit);
    };

    animId = requestAnimationFrame(updateOrbit);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, isSpatial3DActive, orbitSpeed, elevation]);

  // Handle Dynamic Breath Offset or Vocal Carrier Change
  useEffect(() => {
    if (isPlaying) {
      updateFrequenciesSmoothly(baseCarrier, effectiveBeatFreq);
    }
  }, [baseCarrier, effectiveBeatFreq, isPlaying]);

  // Select Stage on Interactive Timeline
  const handleSelectStage = (stage: MentalStateStage) => {
    setActiveStage(stage);
    setCurrentProgressMinutes(stage.minuteMark);

    const newTargetBeat = +(stage.targetBeatFreq * (0.9 + (coherenceVal / 100) * 0.2)).toFixed(2);
    const newEffectiveBeat = Math.max(0.5, +(newTargetBeat + (isBreathSyncActive ? breathBeatOffset : 0)).toFixed(2));
    const newCarrier = customVocalCarrier || Math.max(90, Math.min(300, Math.round((baseFrequency / 2) * stage.carrierMultiplier)));

    if (isPlaying) {
      updateFrequenciesSmoothly(newCarrier, newEffectiveBeat);
    }

    try {
      window.dispatchEvent(new CustomEvent('quantum:hemiSyncActivity', {
        detail: {
          isPlaying,
          stageId: stage.id,
          stageName: stage.name,
          category: stage.stateCategory,
          waveBand: stage.id.includes('delta') ? 'delta' : stage.id.includes('theta') ? 'theta' : stage.id.includes('gamma') ? 'gamma' : stage.id.includes('beta') ? 'beta' : 'alpha',
          carrierHz: newCarrier,
          beatHz: newEffectiveBeat,
          coherence: coherenceVal,
          sourceModule: 'Hemi-Sync Engine'
        }
      }));
    } catch {
      // ignore
    }
  };

  // External control listener for Coherence Field Visualizer
  useEffect(() => {
    const handleExternalRequest = (e: any) => {
      const { action, stageId } = e.detail || {};
      if (action === 'toggle') {
        if (isPlaying) stopEngine();
        else startEngine();
      } else if (action === 'selectStage' && stageId) {
        const found = TIMELINE_STAGES.find(s => s.id === stageId || s.id.includes(stageId.replace('stage_', '')));
        if (found) {
          handleSelectStage(found);
        }
      }
    };

    window.addEventListener('quantum:requestHemiSyncChange', handleExternalRequest);
    return () => window.removeEventListener('quantum:requestHemiSyncChange', handleExternalRequest);
  }, [isPlaying, activeStage, baseCarrier, effectiveBeatFreq, coherenceVal]);

  // Timeline Auto-Advance Interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying && autoAdvanceTimeline) {
      interval = setInterval(() => {
        setCurrentProgressMinutes((prev) => {
          const next = prev + 0.25;
          if (next >= 30) {
            stopEngine();
            engine.addQuanta(50, 'Завершение полной нейро-модуляционной сессии Hemi-Sync Timeline');
            try { engine.playTone(528, 0.6, 'sine'); } catch { /* ignore */ }
            return 0;
          }
          const matchingStage = [...TIMELINE_STAGES].reverse().find(st => next >= st.minuteMark);
          if (matchingStage && matchingStage.id !== activeStage.id) {
            setActiveStage(matchingStage);
            const newTarget = +(matchingStage.targetBeatFreq * (0.9 + (coherenceVal / 100) * 0.2)).toFixed(2);
            const newEff = Math.max(0.5, +(newTarget + (isBreathSyncActive ? breathBeatOffset : 0)).toFixed(2));
            const newCarrier = customVocalCarrier || Math.max(90, Math.min(300, Math.round((baseFrequency / 2) * matchingStage.carrierMultiplier)));
            updateFrequenciesSmoothly(newCarrier, newEff);
          }
          return next;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, autoAdvanceTimeline, activeStage.id, baseFrequency, coherenceVal, isBreathSyncActive, breathBeatOffset, customVocalCarrier]);

  // Real-time Canvas Waveform & Hemispheric Coherence Visualizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let time = 0;

    const render = () => {
      time += 0.035;
      const w = canvas.width;
      const h = canvas.height;

      ctx.clearRect(0, 0, w, h);

      // Deep space canvas background
      ctx.fillStyle = '#020713';
      ctx.fillRect(0, 0, w, h);

      // Center baseline
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      const amp = h * 0.28;
      const freqL = 0.024;
      const freqR = 0.024 + (effectiveBeatFreq / 600);

      // 1. Left Channel (Cyan Waveform)
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const y = h / 2 + Math.sin(x * freqL + time) * amp * (isPlaying ? 1 : 0.35);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // 2. Right Channel (Emerald Waveform)
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const y = h / 2 + Math.sin(x * freqR + time + 0.15) * amp * (isPlaying ? 1 : 0.35);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // 3. Interference Envelope (Standing Beat Wave)
      ctx.strokeStyle = activeStage.visualColor;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const yL = Math.sin(x * freqL + time);
        const yR = Math.sin(x * freqR + time + 0.15);
        const beatEnvelope = (yL + yR) * 0.5 * amp * (isPlaying ? 1.1 : 0.4);
        const y = h / 2 + beatEnvelope;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isPlaying, effectiveBeatFreq, activeStage.visualColor]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopEngine();
      if (audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        audioCtxRef.current = null;
        if (ctx.state !== 'closed') {
          ctx.close().catch(() => {});
        }
      }
    };
  }, []);

  return (
    <section 
      id="quantumHemiSyncEngineSection" 
      className="sec-pad relative overflow-hidden transition-colors duration-1000" 
      style={{ 
        background: 'linear-gradient(180deg, #020712 0%, #061122 50%, #020713 100%)', 
        position: 'relative' 
      }}
    >
      {/* Dynamic Background Visualizer (Canvas & SVG Harmonic Gradients) */}
      <HemiSyncBackgroundVisualizer
        isPlaying={isPlaying}
        carrierHz={baseCarrier}
        beatHz={effectiveBeatFreq}
        waveBand={activeStage.waveBand}
        stageVisualColor={activeStage.visualColor}
        coherencePercent={coherenceVal}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-[10.5px] sm:text-xs font-semibold uppercase tracking-wider mb-3 shadow-lg shadow-cyan-950/40 max-w-full">
            <div className="flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
              <span>Квантовая Нейро-Модуляция Hemi-Sync® 2.0</span>
            </div>
            <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span className="text-slate-300 text-[9.5px] sm:text-[11px]">3D Spatial · Voice · Breath · Tri-Sync</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight break-words">
            Нейро-Лаборатория Hemi-Sync: Бинауральный Синхронизатор
          </h2>
          <p className="mt-2 text-xs sm:text-sm lg:text-base text-slate-300 max-w-2xl mx-auto px-1">
            Синтез частот полушарий мозга на базе Web Audio API. 4 передовые технологии: 3D-орбита звука вокруг головы, калибровка несущей микрофоном, плавающее дыхательное биение и режим для внешних динамиков.
          </p>

          {/* Technology Badges */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-mono max-w-full">
            <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-purple-950/60 border border-purple-500/30 text-purple-300">
              <Compass className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-purple-400" />
              <span>3D HRTF Орбита</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-300">
              <Mic className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400" />
              <span>Вокальная Калибровка (ОМ)</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-sky-950/60 border border-sky-500/30 text-sky-300">
              <Wind className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-sky-400" />
              <span>Дыхательный Вагус</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-amber-950/60 border border-amber-500/30 text-amber-300">
              <Radio className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
              <span>Tri-Sync Стерео</span>
            </span>
            <a
              href="#coherenceFieldVisualizerSection"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-sky-950/80 border border-sky-400/50 text-sky-200 hover:bg-sky-900/90 transition shadow-sm"
              title="Перейти к динамической визуализации Поля Когерентности D3"
            >
              <Orbit className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-sky-400" />
              <span>D3 Поле Когерентности</span>
            </a>
          </div>
        </div>

        {/* --- NAVIGATION TABS FOR ADVANCED MODULES --- */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-6 border-b border-slate-800 pb-4">
          {[
            { id: 'timeline', label: 'Таймлайн Состояний', icon: Clock, color: 'text-cyan-400' },
            { id: 'spatial', label: '1. 3D Звук', icon: Compass, color: 'text-purple-400' },
            { id: 'vocal', label: '2. Вокал (Микрофон)', icon: Mic, color: 'text-emerald-400' },
            { id: 'breath', label: '3. Дыхание', icon: Wind, color: 'text-sky-400' },
            { id: 'isochronic', label: '4. Tri-Sync', icon: Radio, color: 'text-amber-400' },
            { id: 'presets', label: '5. Пресеты', icon: Sliders, color: 'text-emerald-400' },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold transition ${
                  isActive
                    ? 'bg-slate-800 text-white border border-cyan-400/60 shadow-lg shadow-cyan-950/40'
                    : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800/80'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${tab.color}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* --- ACTIVE TAB CONTENT --- */}
        <div className="mb-8">
          {activeTab === 'timeline' && (
            /* --- 1. INTERACTIVE MENTAL STATES TIMELINE --- */
            <div className="p-3.5 sm:p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-4 sm:space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <span className="text-xs font-mono text-cyan-400 font-bold uppercase flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Интерактивный Таймлайн Нейро-Траектории (0 — 30 Мин)</span>
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-white mt-0.5">
                    Выберите целевое состояние сознания для мгновенного перехода:
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={autoAdvanceTimeline}
                      onChange={(e) => setAutoAdvanceTimeline(e.target.checked)}
                      className="rounded accent-cyan-400"
                    />
                    <span>Авто-продвижение таймлайна</span>
                  </label>

                  <span className="text-xs font-mono text-cyan-300 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                    {Math.floor(currentProgressMinutes)}:00 мин
                  </span>
                </div>
              </div>

              {/* Timeline Visual Progress Bar & Milestone Pins */}
              <div className="relative pt-4 sm:pt-6 pb-2">
                <div className="w-full h-2 rounded-full bg-slate-950 border border-slate-800 overflow-hidden relative">
                  <div 
                    className="h-full bg-gradient-to-r from-cyan-500 via-emerald-400 to-purple-500 rounded-full transition-all duration-300"
                    style={{ width: `${(currentProgressMinutes / 30) * 100}%` }}
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-2.5 mt-4">
                  {TIMELINE_STAGES.map((stage) => {
                    const isCurrent = activeStage.id === stage.id;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => handleSelectStage(stage)}
                        className={`p-3 rounded-xl border text-left transition-all relative ${
                          isCurrent
                            ? 'bg-slate-850 border-cyan-400 shadow-lg shadow-cyan-950/60 ring-1 ring-cyan-400'
                            : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                          <span className="text-slate-400">{stage.minuteMark} мин</span>
                          <span 
                            className="px-1.5 py-0.2 rounded text-[9px] font-bold"
                            style={{ color: stage.visualColor, backgroundColor: `${stage.visualColor}20` }}
                          >
                            {stage.targetBeatFreq} Гц
                          </span>
                        </div>

                        <div className="text-xs font-bold text-white truncate">
                          {stage.stateCategory}
                        </div>

                        <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                          {stage.waveBand}
                        </div>

                        {isCurrent && (
                          <span className="absolute -top-2 right-2 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'spatial' && (
            <HemiSync3DSpatializer
              isSpatialActive={isSpatial3DActive}
              onToggleSpatial={setIsSpatial3DActive}
              orbitSpeed={orbitSpeed}
              onChangeOrbitSpeed={setOrbitSpeed}
              elevation={elevation}
              onChangeElevation={setElevation}
              currentAngle={currentOrbitAngle}
            />
          )}

          {activeTab === 'vocal' && (
            <HemiSyncVocalTuner
              currentCarrier={baseCarrier}
              onApplyVocalCarrier={(freq) => {
                setCustomVocalCarrier(freq);
                if (isPlaying) {
                  updateFrequenciesSmoothly(freq, effectiveBeatFreq);
                }
              }}
            />
          )}

          {activeTab === 'breath' && (
            <HemiSyncBreathSync
              isActive={isBreathSyncActive}
              onToggleActive={setIsBreathSyncActive}
              onBeatOffsetChange={(offset) => {
                setBreathBeatOffset(offset);
                if (isPlaying) {
                  const newEff = Math.max(0.5, +(baseTargetBeat + offset).toFixed(2));
                  updateFrequenciesSmoothly(baseCarrier, newEff);
                }
              }}
              baseBeatFreq={baseTargetBeat}
            />
          )}

          {activeTab === 'isochronic' && (
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-amber-500/30 shadow-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-950/80 border border-amber-500/40 flex items-center justify-center text-amber-400">
                    <Radio className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-amber-400 font-bold uppercase">
                        Tri-Sync: Изохронический Режим
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950 text-amber-300 border border-amber-500/30">
                        Без Наушников
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white mt-0.5">
                      Амплитудная Модуляция для Внешних Динамиков & Смартфона
                    </h4>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isIsochronicActive}
                      onChange={(e) => {
                        setIsIsochronicActive(e.target.checked);
                        if (isPlaying) {
                          // restart to apply audio graph routing
                          startEngine();
                        }
                      }}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                    <span className="ml-2 text-xs font-semibold text-white">
                      {isIsochronicActive ? 'АКТИВЕН' : 'ОТКЛЮЧЕН'}
                    </span>
                  </label>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Бинауральные биения требуют стерео-наушников, так как частоты разделяются по ушам. <strong className="text-amber-400">Изохронические тона</strong> используют ритмичную пульсацию громкости и синхронизируют полушария <strong className="text-white">даже при прослушивании через внешнюю акустику, колонки или динамик смартфона</strong>.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>Глубина Пульсации (Depth):</span>
                    <span className="font-mono text-amber-300">{Math.round(isochronicDepth * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.2"
                    max="1.0"
                    step="0.05"
                    value={isochronicDepth}
                    onChange={(e) => {
                      setIsochronicDepth(Number(e.target.value));
                      if (isPlaying && isIsochronicActive) startEngine();
                    }}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                  <div className="text-[10px] text-slate-400">
                    При 100% сигнал полностью затухает между ударами, создавая максимальный нейро-отклик.
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="text-xs text-slate-300">Форма волны пульсации:</div>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    {[
                      { type: 'sine', label: 'Мягкий Синус' },
                      { type: 'triangle', label: 'Трансовая' },
                      { type: 'square', label: 'Импульс (Четкий)' }
                    ].map(shape => (
                      <button
                        key={shape.type}
                        type="button"
                        onClick={() => {
                          setIsochronicWaveform(shape.type as OscillatorType);
                          if (isPlaying && isIsochronicActive) startEngine();
                        }}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border transition ${
                          isochronicWaveform === shape.type
                            ? 'bg-amber-950 border-amber-400 text-amber-200 font-bold'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {shape.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'presets' && (
            <CustomPresetLab
              onApplyPreset={(p) => {
                setCustomVocalCarrier(p.carrierHz);
                setIsIsochronicActive(p.isochronicEnabled);
                setIsochronicDepth(p.isochronicDepth);
                setIsochronicWaveform(p.waveform);
                if (isPlaying) {
                  updateFrequenciesSmoothly(p.carrierHz, p.beatHz);
                }
              }}
            />
          )}
        </div>

        {/* --- 2. DUAL PANEL: AUDIO CONTROLS & REAL-TIME NEURO-TELEMETRY --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Panel: Web Audio Master Console */}
          <div className="lg:col-span-7 p-3.5 sm:p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-5 sm:space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">
                  Текущий Нейро-Профиль
                </span>
                <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">{activeStage.name}</h3>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="text-[11px] sm:text-xs font-mono text-emerald-400 font-bold bg-emerald-950/60 px-2.5 sm:px-3 py-1 rounded-xl border border-emerald-500/30">
                  Вектор Когерентности: {coherenceVal}%
                </span>
                {customVocalCarrier && (
                  <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950 px-2 py-1 rounded-lg border border-cyan-500/30">
                    Вокал: {customVocalCarrier} Гц
                  </span>
                )}
              </div>
            </div>

            {/* Real-time Oscilloscope Canvas */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
              <canvas
                ref={canvasRef}
                width={560}
                height={140}
                className="w-full h-36 block"
              />
              <div className="absolute top-2 left-2 right-2 sm:right-auto flex flex-wrap items-center gap-1.5 sm:gap-3 text-[9px] sm:text-[10px] font-mono bg-slate-950/85 backdrop-blur-sm px-2 sm:px-2.5 py-1 rounded-lg border border-slate-800/80">
                <span className="flex items-center gap-1 text-cyan-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                  Левое: {baseCarrier} Гц
                </span>
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  Правое: {+(baseCarrier + effectiveBeatFreq).toFixed(1)} Гц
                </span>
                <span className="flex items-center gap-1 font-bold" style={{ color: activeStage.visualColor }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activeStage.visualColor }}></span>
                  Δ: {effectiveBeatFreq} Гц ({activeStage.waveBand})
                </span>
              </div>

              {/* Status pill on canvas */}
              <div className="absolute bottom-2 right-2 text-[9px] sm:text-[10px] font-mono text-slate-400 bg-slate-950/90 px-2 py-0.5 rounded border border-slate-800">
                {isSpatial3DActive ? '3D Орбита' : 'Статика'} | {isBreathSyncActive ? 'Дыхание' : 'Без дыхания'} | {isIsochronicActive ? 'Tri-Sync' : 'Стерео'}
              </div>
            </div>

            {/* Primary Action Button & Volume Sliders */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => {
                    if (isPlaying) stopEngine();
                    else startEngine();
                  }}
                  className={`w-full sm:w-auto px-5 sm:px-8 py-3 sm:py-3.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition shadow-lg text-center ${
                    isPlaying
                      ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                      : 'bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950 shadow-cyan-500/30'
                  }`}
                >
                  {isPlaying ? <Pause className="w-4 h-4 flex-shrink-0" /> : <Play className="w-4 h-4 flex-shrink-0" />}
                  <span className="truncate">{isPlaying ? 'Остановить Нейро-Погружение' : 'Запустить Hemi-Sync Синхронизацию'}</span>
                </button>

                <div className="text-xs font-mono text-slate-400 text-center sm:text-right">
                  Статус: <strong className={isPlaying ? 'text-emerald-400' : 'text-slate-500'}>
                    {isPlaying ? 'СИНХРОНИЗАЦИЯ АКТИВНА' : 'ОЖИДАНИЕ ЗАПУСКА'}
                  </strong>
                </div>
              </div>

              {/* Sliders */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-850 text-xs">
                {/* Master Volume */}
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>Громкость Бинаурального Синуса:</span>
                    <span className="font-mono text-cyan-300">{Math.round(masterVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.0"
                    max="0.5"
                    step="0.02"
                    value={masterVolume}
                    onChange={(e) => setMasterVolume(Number(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>

                {/* Pink Noise Layer */}
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-300">
                    <span>Подложка Розового Шума (Pink Noise):</span>
                    <span className="font-mono text-purple-300">{Math.round(pinkNoiseVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.0"
                    max="0.3"
                    step="0.01"
                    value={pinkNoiseVolume}
                    onChange={(e) => setPinkNoiseVolume(Number(e.target.value))}
                    className="w-full accent-purple-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Neurological Benefits & State Vector Integration */}
          <div className="lg:col-span-5 space-y-4">
            {/* Neurological Benefit Card */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3 text-xs">
              <div className="flex items-center gap-2 font-bold text-white uppercase tracking-wider">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span>Эффект на Нейронную Сеть</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="text-slate-400 text-[10px] uppercase font-bold">Физиологический отклик:</div>
                <div className="text-white leading-relaxed font-medium">
                  {activeStage.neurologicalBenefit}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <div className="text-slate-400 text-[10px] uppercase font-bold">Субъективное состояние:</div>
                <div className="text-slate-200 leading-relaxed">
                  {activeStage.description}
                </div>
              </div>
            </div>

            {/* State Vector Integration Telemetry */}
            <div className="p-5 rounded-2xl bg-slate-900/90 border border-cyan-500/20 shadow-xl space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Калибровка Вектора |Ψ⟩</span>
                </span>
                <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-500/30">
                  Dynamic Carrier
                </span>
              </div>

              <p className="text-slate-400 leading-relaxed text-[11px]">
                Несущая частота вычисляется напрямую из вашего архетипического тона (<code className="text-cyan-300 font-mono">{baseFrequency} Гц</code>), а ширина бинаурального биения динамически адаптируется под уровень вашей текущей когерентности (<code className="text-emerald-400 font-mono">{coherenceVal}%</code>).
              </p>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Базовый тон:</div>
                  <div className="text-sm font-bold text-white font-mono mt-0.5">{baseCarrier} Гц</div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-slate-400">Фазовый захват:</div>
                  <div className="text-sm font-bold text-emerald-400 font-mono mt-0.5">FFR 100%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
