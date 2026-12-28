import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Volume2, VolumeX, Waves, Sparkles, Activity, Radio, Play, Pause,
  RotateCcw, Sliders, Zap, Shield, ArrowUpRight, ArrowDownRight,
  ArrowRight, Compass, Disc, Layers, RefreshCw, Info, Heart
} from 'lucide-react';
import { engine } from '../quantumbless';

export type AudioLayerMode = 'auto_trend' | 'guided_resonance' | 'biofeedback_mirror';
export type BrainwaveBand = 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';

export interface SolfeggioCarrierOption {
  hz: number;
  name: string;
  chakra: string;
  color: string;
  benefit: string;
}

export const SOLFEGGIO_CARRIERS: SolfeggioCarrierOption[] = [
  { hz: 174, name: '174 Гц — Фундамент', chakra: 'Земля', color: '#64748b', benefit: 'Снятие физического напряжения и глубокое заземление' },
  { hz: 285, name: '285 Гц — Регенерация', chakra: 'Биополе', color: '#06b6d4', benefit: 'Клеточное восстановление и целостность энергоструктуры' },
  { hz: 396, name: '396 Гц — Освобождение', chakra: 'Муладхара', color: '#ef4444', benefit: 'Растворение страха, вины и подсознательных барьеров' },
  { hz: 417, name: '417 Гц — Трансформация', chakra: 'Свадхистана', color: '#f97316', benefit: 'Очищение от деструктивных программ и фазовый сдвиг' },
  { hz: 432, name: '432 Гц — Верди Резонанс', chakra: 'Сердце', color: '#10b981', benefit: 'Естественный строй вселенной и фрактальная гармония' },
  { hz: 528, name: '528 Гц — Чудо & ДНК', chakra: 'Анахата', color: '#38bdf8', benefit: 'Трансформация сознания, био-когерентность и любовь' },
  { hz: 639, name: '639 Гц — Квантовый Мост', chakra: 'Вишудха', color: '#818cf8', benefit: 'Гармонизация связей, эмпатия и взаимопонимание' },
  { hz: 741, name: '741 Гц — Интуиция', chakra: 'Аджна', color: '#a855f7', benefit: 'Пробуждение ясного видения и очищение ментала' },
  { hz: 852, name: '852 Гц — Порядок Света', chakra: 'Сахасрара', color: '#ec4899', benefit: 'Возвращение к изначальному духовному порядку' },
  { hz: 963, name: '963 Гц — Чистый Источник', chakra: 'Атман', color: '#fbbf24', benefit: 'Синхронизация с Единым Квантовым Полем' }
];

export interface CoherenceSample {
  time: number;
  score: number;
}

export interface QuantumAudioLayerState {
  isPlaying: boolean;
  mode: AudioLayerMode;
  carrierHz: number;
  beatHz: number;
  targetBeatHz: number;
  waveBand: BrainwaveBand;
  coherenceScore: number;
  trend: 'rising' | 'stable' | 'falling';
  trendSlope: number; // pts/sec
  frequencyShiftRate: number; // Hz/sec
  masterVolume: number;
  droneVolume: number;
  noiseVolume: number;
  sensitivity: number; // 0.5 to 2.0
  isPhaseLocked: boolean;
}

export const QuantumAudioLayer: React.FC = () => {
  // Web Audio Context & Node Refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscLRef = useRef<OscillatorNode | null>(null);
  const oscRRef = useRef<OscillatorNode | null>(null);
  const droneOscRef = useRef<OscillatorNode | null>(null);
  const noiseNodeRef = useRef<AudioBufferSourceNode | null>(null);
  const noiseGainRef = useRef<GainNode | null>(null);
  const droneGainRef = useRef<GainNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const mergerNodeRef = useRef<ChannelMergerNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  // Animation & Clock Refs
  const rafIdRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coherenceHistoryRef = useRef<CoherenceSample[]>([]);
  const beatPhaseRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(performance.now());
  const currentBeatHzRef = useRef<number>(10.5);
  const targetBeatHzRef = useRef<number>(10.5);

  // Component State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [mode, setMode] = useState<AudioLayerMode>('auto_trend');
  const [carrierHz, setCarrierHz] = useState<number>(432);
  const [beatHz, setBeatHz] = useState<number>(10.5);
  const [targetBeatHz, setTargetBeatHz] = useState<number>(10.5);
  const [waveBand, setWaveBand] = useState<BrainwaveBand>('alpha');
  const [coherenceScore, setCoherenceScore] = useState<number>(() => {
    return engine.state.stateVector?.coherence ?? 85;
  });
  const [trend, setTrend] = useState<'rising' | 'stable' | 'falling'>('stable');
  const [trendSlope, setTrendSlope] = useState<number>(0);
  const [frequencyShiftRate, setFrequencyShiftRate] = useState<number>(0);
  const [masterVolume, setMasterVolume] = useState<number>(0.22);
  const [droneVolume, setDroneVolume] = useState<number>(0.12);
  const [noiseVolume, setNoiseVolume] = useState<number>(0.06);
  const [sensitivity, setSensitivity] = useState<number>(1.0);
  const [isPhaseLocked, setIsPhaseLocked] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Synchronize refs
  useEffect(() => {
    currentBeatHzRef.current = beatHz;
  }, [beatHz]);

  useEffect(() => {
    targetBeatHzRef.current = targetBeatHz;
  }, [targetBeatHz]);

  // Helper to determine waveband from frequency
  const getBandFromHz = useCallback((hz: number): BrainwaveBand => {
    if (hz < 4.0) return 'delta';
    if (hz < 8.0) return 'theta';
    if (hz <= 13.0) return 'alpha';
    if (hz < 30.0) return 'beta';
    return 'gamma';
  }, []);

  // --- Dynamic Coherence Tracking & Trend Calculation ---
  useEffect(() => {
    const unsub = engine.subscribe(() => {
      const coh = engine.state.stateVector?.coherence;
      if (typeof coh === 'number') {
        const now = performance.now();
        const history = coherenceHistoryRef.current;
        history.push({ time: now, score: coh });

        // Keep last 25 seconds of samples
        const cutoff = now - 25000;
        while (history.length > 0 && history[0].time < cutoff) {
          history.shift();
        }

        // Calculate slope (linear regression or simple delta over window)
        let slope = 0;
        if (history.length >= 4) {
          const first = history[0];
          const last = history[history.length - 1];
          const dt = (last.time - first.time) / 1000; // seconds
          if (dt > 1.5) {
            slope = (last.score - first.score) / dt;
          }
        }

        let currentTrend: 'rising' | 'stable' | 'falling' = 'stable';
        if (slope > 0.22) currentTrend = 'rising';
        else if (slope < -0.22) currentTrend = 'falling';

        setCoherenceScore(coh);
        setTrend(currentTrend);
        setTrendSlope(+slope.toFixed(2));
      }
    });

    return () => unsub();
  }, []);

  // --- Dynamic Target Binaural Beat Mapping based on Trend & Coherence ---
  useEffect(() => {
    if (mode === 'auto_trend') {
      let nextTarget = 10.5; // Default Alpha baseline

      if (trend === 'rising') {
        // High & Rising Coherence: guide towards Alpha-Gamma flow & peak insight
        if (coherenceScore >= 90) {
          // Peak Samadhi Gamma
          nextTarget = 40.0;
        } else if (coherenceScore >= 80) {
          // High Alpha / SMR
          nextTarget = 12.5 + Math.min(2.5, trendSlope * sensitivity);
        } else {
          // Flowing Alpha
          nextTarget = 10.5 + Math.min(1.5, trendSlope * sensitivity);
        }
      } else if (trend === 'falling') {
        // Falling Coherence: soothing adaptive re-entrainment to calm mental entropy
        if (coherenceScore < 60) {
          // Deep restorative Delta
          nextTarget = 2.5 - Math.min(1.0, Math.abs(trendSlope) * sensitivity * 0.2);
          nextTarget = Math.max(1.2, nextTarget);
        } else if (coherenceScore < 75) {
          // Hypnagogic Theta
          nextTarget = 5.0 - Math.min(1.5, Math.abs(trendSlope) * sensitivity * 0.3);
          nextTarget = Math.max(3.8, nextTarget);
        } else {
          // Schumann Earth Grounding
          nextTarget = 7.83;
        }
      } else {
        // Stable Coherence: anchor in resonant harmonic states
        if (coherenceScore >= 88) nextTarget = 10.5; // Coherent Alpha
        else if (coherenceScore >= 75) nextTarget = 7.83; // Schumann Resonance
        else if (coherenceScore >= 60) nextTarget = 6.0;  // Relaxed Theta
        else nextTarget = 3.5;  // Grounding Delta
      }

      nextTarget = +nextTarget.toFixed(2);
      setTargetBeatHz(nextTarget);
      setWaveBand(getBandFromHz(nextTarget));
    }
  }, [mode, trend, trendSlope, coherenceScore, sensitivity, getBandFromHz]);

  // --- Web Audio Synthesizer Initialization & Control ---
  const startAudio = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime;

      // 1. Channel Merger for pure stereo separation
      const merger = ctx.createChannelMerger(2);
      mergerNodeRef.current = merger;

      // 2. Master Gain
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.exponentialRampToValueAtTime(isMuted ? 0.0001 : masterVolume, now + 0.6);
      masterGainRef.current = masterGain;

      // 3. Analyser Node for Visual Scope
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.85;
      analyserRef.current = analyser;

      // Connect Master chain
      merger.connect(masterGain);
      masterGain.connect(analyser);
      analyser.connect(ctx.destination);

      // 4. Left Oscillator (Carrier)
      const oscL = ctx.createOscillator();
      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(carrierHz, now);
      oscL.connect(merger, 0, 0); // Left channel (0)
      oscL.start(now);
      oscLRef.current = oscL;

      // 5. Right Oscillator (Carrier + Beat)
      const oscR = ctx.createOscillator();
      oscR.type = 'sine';
      oscR.frequency.setValueAtTime(carrierHz + currentBeatHzRef.current, now);
      oscR.connect(merger, 0, 1); // Right channel (1)
      oscR.start(now);
      oscRRef.current = oscR;

      // 6. Sub-bass Harmonic Drone (Carrier / 2)
      const droneOsc = ctx.createOscillator();
      droneOsc.type = 'triangle';
      droneOsc.frequency.setValueAtTime(carrierHz / 2, now);

      const droneFilter = ctx.createBiquadFilter();
      droneFilter.type = 'lowpass';
      droneFilter.frequency.setValueAtTime(180, now);

      const droneGain = ctx.createGain();
      droneGain.gain.setValueAtTime(0.0001, now);
      droneGain.gain.exponentialRampToValueAtTime(droneVolume, now + 1.2);
      droneGainRef.current = droneGain;

      droneOsc.connect(droneFilter);
      droneFilter.connect(droneGain);
      droneGain.connect(masterGain);
      droneOsc.start(now);
      droneOscRef.current = droneOsc;

      // 7. Quantum Pink Noise Buffer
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
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.035;
        b6 = white * 0.115926;
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(432, now);
      noiseFilter.Q.setValueAtTime(1.5, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.0001, now);
      noiseGain.gain.exponentialRampToValueAtTime(noiseVolume, now + 1.4);
      noiseGainRef.current = noiseGain;

      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(masterGain);
      noiseSource.start(now);
      noiseNodeRef.current = noiseSource;

      setIsPlaying(true);

      // Notify entire app of audio start
      window.dispatchEvent(new CustomEvent('quantum:audioStateChanged', {
        detail: {
          isPlaying: true,
          carrierHz,
          beatHz: currentBeatHzRef.current,
          title: `Quantum Audio Layer: ${currentBeatHzRef.current} Гц (${waveBand})`,
          sourceModule: 'Quantum Audio Layer'
        }
      }));
    } catch (err) {
      console.warn('Failed to start Quantum Audio Layer', err);
    }
  }, [carrierHz, masterVolume, droneVolume, noiseVolume, isMuted, waveBand]);

  const stopAudio = useCallback(() => {
    try {
      const ctx = audioCtxRef.current;
      if (ctx && masterGainRef.current) {
        const now = ctx.currentTime;
        masterGainRef.current.gain.linearRampToValueAtTime(0.0001, now + 0.35);

        setTimeout(() => {
          if (oscLRef.current) { oscLRef.current.stop(); oscLRef.current.disconnect(); oscLRef.current = null; }
          if (oscRRef.current) { oscRRef.current.stop(); oscRRef.current.disconnect(); oscRRef.current = null; }
          if (droneOscRef.current) { droneOscRef.current.stop(); droneOscRef.current.disconnect(); droneOscRef.current = null; }
          if (noiseNodeRef.current) { noiseNodeRef.current.stop(); noiseNodeRef.current.disconnect(); noiseNodeRef.current = null; }
          setIsPlaying(false);

          window.dispatchEvent(new CustomEvent('quantum:audioStateChanged', {
            detail: { isPlaying: false, sourceModule: 'Quantum Audio Layer' }
          }));
        }, 360);
      } else {
        setIsPlaying(false);
      }
    } catch {
      setIsPlaying(false);
    }
  }, []);

  const togglePlayback = () => {
    if (isPlaying) stopAudio();
    else startAudio();
  };

  // Sync carrier frequency adjustments
  useEffect(() => {
    if (isPlaying && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      if (oscLRef.current) {
        oscLRef.current.frequency.setTargetAtTime(carrierHz, now, 0.15);
      }
      if (oscRRef.current) {
        oscRRef.current.frequency.setTargetAtTime(carrierHz + currentBeatHzRef.current, now, 0.15);
      }
      if (droneOscRef.current) {
        droneOscRef.current.frequency.setTargetAtTime(carrierHz / 2, now, 0.2);
      }
    }
  }, [carrierHz, isPlaying]);

  // Sync volume adjustments
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      masterGainRef.current.gain.setTargetAtTime(isMuted ? 0.0001 : masterVolume, now, 0.08);
    }
  }, [masterVolume, isMuted]);

  useEffect(() => {
    if (droneGainRef.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      droneGainRef.current.gain.setTargetAtTime(droneVolume, now, 0.1);
    }
  }, [droneVolume]);

  useEffect(() => {
    if (noiseGainRef.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      noiseGainRef.current.gain.setTargetAtTime(noiseVolume, now, 0.1);
    }
  }, [noiseVolume]);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      try {
        if (oscLRef.current) { oscLRef.current.stop(); oscLRef.current.disconnect(); }
        if (oscRRef.current) { oscRRef.current.stop(); oscRRef.current.disconnect(); }
        if (droneOscRef.current) { droneOscRef.current.stop(); droneOscRef.current.disconnect(); }
        if (noiseNodeRef.current) { noiseNodeRef.current.stop(); noiseNodeRef.current.disconnect(); }
        if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
          audioCtxRef.current.close().catch(() => {});
        }
      } catch {}
    };
  }, []);

  // --- Real-Time Audio Clock Loop: Frequency Smoothing, Phase Calculation & Particle Sync Dispatch ---
  useEffect(() => {
    let animId: number;

    const tick = () => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTimeRef.current) / 1000); // delta in seconds
      lastTimeRef.current = now;

      // 1. Smoothly glide currentBeatHz towards targetBeatHz
      const cur = currentBeatHzRef.current;
      const target = targetBeatHzRef.current;
      const diff = target - cur;
      const lerpSpeed = 1.6; // responsiveness factor
      const shiftRate = diff * lerpSpeed;
      const nextBeat = cur + shiftRate * dt;

      currentBeatHzRef.current = nextBeat;
      setBeatHz(+nextBeat.toFixed(2));
      setFrequencyShiftRate(+shiftRate.toFixed(2));

      // Update right oscillator frequency in Web Audio context
      if (isPlaying && oscRRef.current && audioCtxRef.current) {
        const audioTime = audioCtxRef.current.currentTime;
        oscRRef.current.frequency.setValueAtTime(carrierHz + nextBeat, audioTime);
      }

      // 2. Accumulate beat phase (phi in [0, 2*PI])
      const phaseDelta = Math.PI * 2 * nextBeat * dt;
      beatPhaseRef.current = (beatPhaseRef.current + phaseDelta) % (Math.PI * 2);
      const currentPhase = beatPhaseRef.current;
      const beatPulse = 0.5 + 0.5 * Math.cos(currentPhase); // 0 to 1

      // 3. Broadcast synchronization event to CoherenceFieldVisualizer & other modules
      window.dispatchEvent(new CustomEvent('quantum:quantumAudioLayerUpdate', {
        detail: {
          isActive: isPlaying,
          carrierHz,
          beatHz: nextBeat,
          targetBeatHz: target,
          waveBand,
          coherenceScore,
          trend,
          trendSlope,
          frequencyShiftRate: shiftRate,
          beatPhase: currentPhase,
          beatPulse,
          isPhaseLocked,
          timestamp: now
        }
      }));

      // 4. Render oscilloscope on canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          // Grid lines
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, h / 2);
          ctx.lineTo(w, h / 2);
          ctx.stroke();

          if (isPlaying && analyserRef.current) {
            const bufferLength = analyserRef.current.frequencyBinCount;
            const dataArray = new Uint8Array(bufferLength);
            analyserRef.current.getByteTimeDomainData(dataArray);

            ctx.lineWidth = 2;
            ctx.strokeStyle = trend === 'rising' ? '#38bdf8' : trend === 'falling' ? '#a855f7' : '#10b981';
            ctx.shadowColor = ctx.strokeStyle;
            ctx.shadowBlur = 10;

            ctx.beginPath();
            const sliceWidth = w / bufferLength;
            let x = 0;
            for (let i = 0; i < bufferLength; i++) {
              const v = dataArray[i] / 128.0;
              const y = (v * h) / 2;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
              x += sliceWidth;
            }
            ctx.stroke();
            ctx.shadowBlur = 0;
          } else {
            // Idle simulated beating wave
            ctx.lineWidth = 1.5;
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
            ctx.beginPath();
            for (let x = 0; x < w; x++) {
              const envelope = Math.sin((x / w) * Math.PI * 2 * (nextBeat / 4) + currentPhase);
              const carrierWave = Math.sin((x / w) * Math.PI * 24);
              const y = h / 2 + envelope * carrierWave * (h * 0.32);
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }

          // Center pulse orb indicator
          const pulseR = 4 + beatPulse * 5;
          ctx.fillStyle = trend === 'rising' ? '#38bdf8' : trend === 'falling' ? '#c084fc' : '#34d399';
          ctx.beginPath();
          ctx.arc(w / 2, h / 2, pulseR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    rafIdRef.current = animId;

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isPlaying, carrierHz, waveBand, coherenceScore, trend, trendSlope, isPhaseLocked]);

  // Current active carrier profile
  const activeCarrierInfo = useMemo(() => {
    return SOLFEGGIO_CARRIERS.find(c => c.hz === carrierHz) || SOLFEGGIO_CARRIERS[4];
  }, [carrierHz]);

  // Manual coherence tester triggers for user exploration
  const simulateCoherenceShift = (delta: number) => {
    try {
      const cur = engine.state.stateVector?.coherence ?? 85;
      const next = Math.max(20, Math.min(100, Math.round(cur + delta)));
      if (engine.state.stateVector) {
        engine.state.stateVector.coherence = next;
        engine.saveState();
      }
    } catch {}
  };

  return (
    <section id="quantumAudioLayerSection" className="relative px-3 sm:px-6 py-6 max-w-7xl mx-auto text-slate-100">
      
      {/* Container Card */}
      <div className="relative rounded-2xl sm:rounded-3xl bg-slate-950/85 border border-cyan-500/30 backdrop-blur-xl shadow-2xl shadow-cyan-950/40 p-4 sm:p-7 space-y-6 overflow-hidden">
        
        {/* Ambient Glow */}
        <div 
          className="absolute -top-32 -left-32 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-700"
          style={{ backgroundColor: activeCarrierInfo.color }}
        />
        <div 
          className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full blur-3xl opacity-15 pointer-events-none transition-all duration-700"
          style={{ backgroundColor: trend === 'rising' ? '#38bdf8' : trend === 'falling' ? '#a855f7' : '#10b981' }}
        />

        {/* --- HEADER: TITLE, BADGES & MASTER POWER SWITCH --- */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/90 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-bold uppercase tracking-wider">
                <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span>Квантовый Аудио-Слой (Web Audio API)</span>
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                isPlaying 
                  ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-300' 
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}>
                {isPlaying ? '● СИНХРОНИЗАЦИЯ АКТИВНА' : 'ОЖИДАНИЕ ЗАПУСКА'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-purple-950/60 border border-purple-500/30 text-purple-300">
                Phase-Lock with CoherenceFieldVisualizer
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2 pt-1 break-words">
              <span>Динамический Бинауральный Синтезатор Резонанса</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              Модулирует разность бинауральных частот в реальном времени на основе тренда вашего индекса когерентности. При росте когерентности аудио-слой плавно ускоряет ритм в сторону состояния потока (Альфа/Гамма), а при турбулентности — мягко заземляет в глубокий Тета/Дельта покой.
            </p>
          </div>

          {/* Master Launch Button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={togglePlayback}
              className={`w-full sm:w-auto px-6 py-3.5 rounded-xl font-black text-xs font-mono flex items-center justify-center gap-2.5 transition-all shadow-xl cursor-pointer ${
                isPlaying
                  ? 'bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-400 hover:to-rose-400 text-slate-950 shadow-amber-950/60 scale-102'
                  : 'bg-gradient-to-r from-cyan-400 via-sky-500 to-emerald-400 hover:from-cyan-300 hover:to-emerald-300 text-slate-950 shadow-cyan-950/60 hover:scale-102'
              }`}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              <span>{isPlaying ? 'Приостановить Аудио-Слой' : 'Запустить Квантовый Аудио-Слой'}</span>
            </button>

            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`p-3 rounded-xl border transition cursor-pointer ${
                isMuted
                  ? 'bg-rose-950/60 border-rose-500/40 text-rose-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
              title={isMuted ? 'Включить звук' : 'Заглушить звук (Mute)'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* --- 1. REAL-TIME COHERENCE TREND & FREQUENCY SHIFT TELEMETRY HUD --- */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 sm:gap-4">
          
          {/* Card 1: Coherence & Trend Vector */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Индекс & Тренд:</span>
              <span className="flex items-center gap-1">
                {trend === 'rising' && <ArrowUpRight className="w-4 h-4 text-cyan-400" />}
                {trend === 'falling' && <ArrowDownRight className="w-4 h-4 text-purple-400" />}
                {trend === 'stable' && <ArrowRight className="w-4 h-4 text-emerald-400" />}
                <strong className={trend === 'rising' ? 'text-cyan-300' : trend === 'falling' ? 'text-purple-300' : 'text-emerald-300'}>
                  {trend === 'rising' ? 'Восходящий' : trend === 'falling' ? 'Нисходящий' : 'Стабильный'}
                </strong>
              </span>
            </div>

            <div className="flex items-baseline justify-between pt-1">
              <div className="text-3xl font-black font-mono text-white tracking-tight">
                {coherenceScore}%
              </div>
              <div className="text-xs font-mono text-slate-400">
                Δ {trendSlope > 0 ? `+${trendSlope}` : trendSlope} %/сек
              </div>
            </div>

            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div 
                className="h-full transition-all duration-500 rounded-full"
                style={{
                  width: `${coherenceScore}%`,
                  backgroundColor: trend === 'rising' ? '#38bdf8' : trend === 'falling' ? '#a855f7' : '#10b981'
                }}
              />
            </div>

            {/* Quick Simulation Nudges */}
            <div className="flex items-center justify-between gap-1 pt-1.5 text-[10px] font-mono text-slate-400">
              <span>Тест тренда:</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => simulateCoherenceShift(10)}
                  className="px-1.5 py-0.5 rounded bg-cyan-950/60 hover:bg-cyan-900 text-cyan-300 border border-cyan-800/60 cursor-pointer"
                  title="Симулировать скачок когерентности (+10%)"
                >
                  +10%
                </button>
                <button
                  onClick={() => simulateCoherenceShift(-10)}
                  className="px-1.5 py-0.5 rounded bg-purple-950/60 hover:bg-purple-900 text-purple-300 border border-purple-800/60 cursor-pointer"
                  title="Симулировать спад когерентности (-10%)"
                >
                  -10%
                </button>
                <button
                  onClick={() => simulateCoherenceShift(100)}
                  className="px-1.5 py-0.5 rounded bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/60 cursor-pointer"
                  title="Максимизировать когерентность (100%)"
                >
                  100%
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Dynamic Binaural Beat Delta */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/25 space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Бинауральная Дельта (Δf):</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase" style={{
                backgroundColor: `${activeCarrierInfo.color}22`,
                color: activeCarrierInfo.color
              }}>
                {waveBand} ритм
              </span>
            </div>

            <div className="flex items-baseline justify-between pt-1">
              <div className="text-3xl font-black font-mono text-cyan-300 tracking-tight flex items-center gap-1.5">
                <span>{beatHz}</span>
                <span className="text-xs text-slate-400 font-normal">Гц</span>
              </div>
              <div className="text-xs font-mono text-slate-300">
                Цель: <strong className="text-amber-300">{targetBeatHz} Гц</strong>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1">
              <span>Скорость сдвига:</span>
              <span className={`font-bold ${frequencyShiftRate !== 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                {frequencyShiftRate > 0 ? `+${frequencyShiftRate}` : frequencyShiftRate} Гц/сек
              </span>
            </div>

            <div className="text-[10px] text-slate-400 truncate">
              {waveBand === 'delta' && 'Глубокий сон, соматическая регенерация'}
              {waveBand === 'theta' && 'Интуиция, медитация, метод Монро'}
              {waveBand === 'alpha' && 'Спокойная концентрация, поток, легкость'}
              {waveBand === 'beta' && 'Аналитический фокус и бодрствование'}
              {waveBand === 'gamma' && 'Высокая когерентность и озарение (Самадхи)'}
            </div>
          </div>

          {/* Card 3: Stereo Separation & Carrier Channels */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800/80 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Стерео Каналы:</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                Стерео 100%
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-xs">
              <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-500">ЛЕВОЕ УХО (L)</div>
                <div className="text-sm font-bold text-white mt-0.5">{carrierHz} Гц</div>
                <div className="text-[9px] text-slate-400 truncate">Несущий синус</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-500">ПРАВОЕ УХО (R)</div>
                <div className="text-sm font-bold text-cyan-300 mt-0.5">{(carrierHz + beatHz).toFixed(1)} Гц</div>
                <div className="text-[9px] text-slate-400 truncate">Сдвиг фазы +Δf</div>
              </div>
            </div>

            <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between pt-0.5">
              <span>Несущая палитра:</span>
              <span className="text-white font-bold truncate max-w-[130px]">{activeCarrierInfo.name.split('—')[0]}</span>
            </div>
          </div>

          {/* Card 4: Real-time Audio Wave & Visualizer Sync Monitor */}
          <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800/80 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-1">
              <span className="flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span>Волновой Осциллограф:</span>
              </span>
              <span className="text-[10px] font-mono text-emerald-400">
                {isPlaying ? 'ACTIVE SYNC' : 'STANDBY'}
              </span>
            </div>

            <div className="relative w-full h-18 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center">
              <canvas
                ref={canvasRef}
                width={320}
                height={72}
                className="w-full h-full block"
              />
            </div>

            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mt-1">
              <span>Синхронизация частиц:</span>
              <span className="text-cyan-300 font-bold">100% Phase-Lock</span>
            </div>
          </div>
        </div>

        {/* --- 2. CONTROLS STRIP: CARRIERS, MODES, VOLUME & SENSITIVITY --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-1">
          
          {/* Left Column: Solfeggio Carrier Frequencies (8 Cols) */}
          <div className="lg:col-span-8 p-4 rounded-2xl bg-slate-900/70 border border-slate-800/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Disc className="w-4 h-4 text-cyan-400" />
                <h4 className="text-xs font-mono font-bold uppercase text-white">
                  Сакральная Несущая Частота (Solfeggio Frequencies)
                </h4>
              </div>
              <span className="text-[11px] font-mono text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded-lg border border-cyan-500/30">
                {activeCarrierInfo.benefit}
              </span>
            </div>

            {/* Carrier Buttons Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {SOLFEGGIO_CARRIERS.map(c => {
                const isSelected = carrierHz === c.hz;
                return (
                  <button
                    key={c.hz}
                    type="button"
                    onClick={() => setCarrierHz(c.hz)}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-slate-800 border-white shadow-lg shadow-cyan-950/60 ring-1 ring-white/50'
                        : 'bg-slate-950/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900/80'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black font-mono text-white">{c.hz} Гц</span>
                      <span 
                        className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                        style={{ backgroundColor: c.color, boxShadow: `0 0 8px ${c.color}` }}
                      />
                    </div>
                    <div className="text-[10px] text-slate-400 truncate mt-1">{c.name.split('—')[1] || c.chakra}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Audio Layer Sliders & Sensitivity (4 Cols) */}
          <div className="lg:col-span-4 p-4 rounded-2xl bg-slate-900/70 border border-slate-800/80 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase text-white flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span>Баланс Слоев Звука</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">
                Громкость: {Math.round(masterVolume * 100)}%
              </span>
            </div>

            {/* Sliders */}
            <div className="space-y-2.5 text-xs font-mono">
              {/* Master Volume Slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>Общая Громкость:</span>
                  <span className="text-white font-bold">{Math.round(masterVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="0.5"
                  step="0.01"
                  value={masterVolume}
                  onChange={(e) => setMasterVolume(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>

              {/* Sub-Bass Drone Volume */}
              <div className="space-y-1">
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>Суб-Басовый Дрон ({carrierHz / 2} Гц):</span>
                  <span className="text-purple-300 font-bold">{Math.round(droneVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="0.3"
                  step="0.01"
                  value={droneVolume}
                  onChange={(e) => setDroneVolume(Number(e.target.value))}
                  className="w-full accent-purple-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>

              {/* Quantum Pink Noise Volume */}
              <div className="space-y-1">
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>Квантовый Розовый Шум (Вакуум):</span>
                  <span className="text-emerald-300 font-bold">{Math.round(noiseVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="0.2"
                  step="0.01"
                  value={noiseVolume}
                  onChange={(e) => setNoiseVolume(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>

              {/* Sensitivity to Trend */}
              <div className="space-y-1 pt-1 border-t border-slate-800">
                <div className="flex justify-between text-slate-400 text-[11px]">
                  <span>Чувствительность к Тренду:</span>
                  <span className="text-amber-300 font-bold">{sensitivity}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={sensitivity}
                  onChange={(e) => setSensitivity(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>

        {/* --- 3. BOTTOM FOOTER & SYNERGY INFO WITH COHERENCE FIELD VISUALIZER --- */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Синхронизация визуализации:</span>
            <span className="text-white font-bold">Частицы поля когерентности пульсируют в такт фазе биения</span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="#coherenceFieldVisualizerSection"
              className="text-cyan-400 hover:text-cyan-300 transition flex items-center gap-1 underline underline-offset-4"
            >
              <span>Посмотреть поле частиц D3 ↑</span>
            </a>
          </div>
        </div>

      </div>
    </section>
  );
};
export default QuantumAudioLayer;
