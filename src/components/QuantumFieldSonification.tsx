import React, { useEffect, useRef, useState, useCallback } from 'react';
import { 
  Volume2, VolumeX, Sparkles, Waves, Radio, Activity, 
  Orbit, Disc, Sliders, Zap, Music, Compass, Shield,
  Layers, RefreshCw, Play, Pause
} from 'lucide-react';
import { BrainwaveBand } from './QuantumFieldResonator';
import { QuantumFieldTopology, ParticleSystemTelemetry } from './QuantumFieldParticleSystem3D';

export type SonificationPreset = 'ethereal_crystal' | 'cosmic_vacuum' | 'solar_wind' | 'schumann_terra';

export interface SonificationPresetInfo {
  id: SonificationPreset;
  title: string;
  subtitle: string;
  color: string;
  harmonicRatios: number[]; // Ratios relative to fundamental carrier
  filterType: BiquadFilterType;
  filterBaseQ: number;
  granularScale: number[]; // Scale notes relative to fundamental (semitones)
  reverbDecay: number; // Seconds
  waveType: OscillatorType;
  description: string;
}

export const SONIFICATION_PRESETS: Record<SonificationPreset, SonificationPresetInfo> = {
  ethereal_crystal: {
    id: 'ethereal_crystal',
    title: 'Эфирный Кристалл',
    subtitle: 'Высокие хрустальные обертоны & звон квантовых частиц',
    color: '#38bdf8',
    harmonicRatios: [1.0, 1.5, 2.0, 2.75, 3.5], // Fifth, Octave, 11th, 14th
    filterType: 'bandpass',
    filterBaseQ: 3.5,
    granularScale: [0, 2, 4, 7, 9, 12, 14, 16], // Pentatonic Major
    reverbDecay: 2.8,
    waveType: 'sine',
    description: 'Идеально для глубокой медитации, ясновидения и тонких альфа/тета состояний'
  },
  cosmic_vacuum: {
    id: 'cosmic_vacuum',
    title: 'Космический Вакуум',
    subtitle: 'Глубокий суб-гармонический гул & тороидальный вихрь',
    color: '#a855f7',
    harmonicRatios: [0.5, 1.0, 1.333, 1.5, 2.0], // Sub-octave, 4th, 5th, Octave
    filterType: 'lowpass',
    filterBaseQ: 1.8,
    granularScale: [0, 3, 5, 7, 10, 12], // Minor Pentatonic
    reverbDecay: 3.6,
    waveType: 'triangle',
    description: 'Плотное низкочастотное погружение, дельта-сон и синхронизация с нулевым полем'
  },
  solar_wind: {
    id: 'solar_wind',
    title: 'Солнечный Ветер',
    subtitle: 'Мерцающий поток фотонов & восходящие спирали',
    color: '#f59e0b',
    harmonicRatios: [1.0, 1.25, 1.5, 1.875, 2.25], // Just Major: 3rd, 5th, 7th, 9th
    filterType: 'peaking',
    filterBaseQ: 2.4,
    granularScale: [0, 2, 4, 6, 7, 9, 11, 12], // Lydian shimmer
    reverbDecay: 2.2,
    waveType: 'sine',
    description: 'Энергетический подъем, стимуляция гамма-инсайтов и творческого потока'
  },
  schumann_terra: {
    id: 'schumann_terra',
    title: 'Резонанс Шумана',
    subtitle: 'Акустический пульс Земли 7.83 Гц & органический шум',
    color: '#10b981',
    harmonicRatios: [1.0, 1.826, 2.656, 3.486, 4.316], // Earth ionospheric modes
    filterType: 'lowpass',
    filterBaseQ: 2.0,
    granularScale: [0, 4, 7, 11, 12, 16], // Natural harmonics
    reverbDecay: 3.0,
    waveType: 'sine',
    description: 'Заземление биополя, нормализация вегетативной системы и глубокий покой'
  }
};

export interface QuantumFieldSonificationProps {
  // Real-time 3D particle & resonator data
  binauralHz: number;
  carrierHz: number;
  currentBand: BrainwaveBand;
  isPlaying: boolean;
  topology: QuantumFieldTopology;
  densityTier?: 'sparse' | 'standard' | 'dense' | 'ultra';
  effectivePitch: number;
  effectiveRoll: number;
  rawYaw: number;
  hemisphericCoherence: number;
  stillnessCoherence: number;
  jitter: number;
  isPurgingField: boolean;
  compositeCoherence?: number;
  particleTelemetry?: ParticleSystemTelemetry | null;

  // Custom styling & defaults
  className?: string;
  defaultEnabled?: boolean;
}

export const QuantumFieldSonification: React.FC<QuantumFieldSonificationProps> = ({
  binauralHz,
  carrierHz,
  currentBand,
  isPlaying,
  topology,
  densityTier = 'standard',
  effectivePitch,
  effectiveRoll,
  rawYaw,
  hemisphericCoherence,
  stillnessCoherence,
  jitter,
  isPurgingField,
  compositeCoherence = 95,
  particleTelemetry,
  className = '',
  defaultEnabled = true
}) => {
  // -------------------------------------------------------------
  // USER SETTINGS & INTERACTION STATE
  // -------------------------------------------------------------
  const [isEnabled, setIsEnabled] = useState(defaultEnabled);
  const [activePreset, setActivePreset] = useState<SonificationPreset>('ethereal_crystal');
  const [volume, setVolume] = useState(0.42); // 0 to 1
  const [granularIntensity, setGranularIntensity] = useState(0.65); // 0 to 1
  const [droneIntensity, setDroneIntensity] = useState(0.75); // 0 to 1
  const [isMuted, setIsMuted] = useState(false);
  const [audioInitialized, setAudioInitialized] = useState(false);
  const [visualizerMode, setVisualizerMode] = useState<'wave' | 'spectrum'>('spectrum');

  // Real-time telemetry readouts for the HUD
  const [liveCutoffHz, setLiveCutoffHz] = useState(850);
  const [liveChimeRate, setLiveChimeRate] = useState(4.2); // chimes per second
  const [lastChimeNote, setLastChimeNote] = useState<string>('528 Гц');

  // -------------------------------------------------------------
  // WEB AUDIO ENGINE REFERENCES
  // -------------------------------------------------------------
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const compressorRef = useRef<DynamicsCompressorNode | null>(null);
  const pannerRef = useRef<StereoPannerNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);

  // Filter bank for topology and spatial coloring
  const mainFilterRef = useRef<BiquadFilterNode | null>(null);
  const topologyFilterRef = useRef<BiquadFilterNode | null>(null);
  const lfoFilterRef = useRef<OscillatorNode | null>(null);
  const lfoFilterGainRef = useRef<GainNode | null>(null);

  // Drone oscillator nodes (4 harmonically tuned layers)
  const droneOscsRef = useRef<{
    osc: OscillatorNode;
    gain: GainNode;
    ratio: number;
  }[]>([]);
  const droneMasterGainRef = useRef<GainNode | null>(null);

  // Delay / Reverb spatial feedback network
  const delayNodeRef = useRef<DelayNode | null>(null);
  const delayFeedbackGainRef = useRef<GainNode | null>(null);
  const delayFilterRef = useRef<BiquadFilterNode | null>(null);

  // Granular particle chime interval & noise refs
  const granularTimerRef = useRef<number | null>(null);
  const lastGranularTimeRef = useRef<number>(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // -------------------------------------------------------------
  // 1. INITIALIZE WEB AUDIO SYNTHESIS CHAIN
  // -------------------------------------------------------------
  const initAudio = useCallback(() => {
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      return;
    }

    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      const now = ctx.currentTime;

      // 1. Dynamics Compressor / Soft Limiter (Mastering bus)
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-14, now);
      compressor.knee.setValueAtTime(8, now);
      compressor.ratio.setValueAtTime(4.5, now);
      compressor.attack.setValueAtTime(0.003, now);
      compressor.release.setValueAtTime(0.25, now);
      compressor.connect(ctx.destination);
      compressorRef.current = compressor;

      // 2. Analyser Node for Real-time Audio Spectrum Visualization
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.85;
      analyser.connect(compressor);
      analyserRef.current = analyser;

      // 3. Master Sonification Gain Node
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(isMuted ? 0 : volume, now);
      masterGain.connect(analyser);
      masterGainRef.current = masterGain;

      // 4. Stereo Panner Node for 3D Spatial Particle Translation
      let panner: StereoPannerNode | null = null;
      if (ctx.createStereoPanner) {
        panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime((effectiveRoll / 45) * 0.75, now);
        panner.connect(masterGain);
        pannerRef.current = panner;
      }

      const sonificationBus: AudioNode = panner || masterGain;

      // 5. Ambient Delay / Diffusion Reverb Loop
      const delay = ctx.createDelay(4.0);
      delay.delayTime.setValueAtTime(0.38, now);

      const delayFeedback = ctx.createGain();
      delayFeedback.gain.setValueAtTime(0.42, now);

      const delayFilter = ctx.createBiquadFilter();
      delayFilter.type = 'lowpass';
      delayFilter.frequency.setValueAtTime(2400, now);

      delay.connect(delayFilter);
      delayFilter.connect(delayFeedback);
      delayFeedback.connect(delay);
      delayFilter.connect(sonificationBus);

      delayNodeRef.current = delay;
      delayFeedbackGainRef.current = delayFeedback;
      delayFilterRef.current = delayFilter;

      // 6. Resonant Multi-Mode Main Filter (Tracks particle kinetic energy & elevation)
      const mainFilter = ctx.createBiquadFilter();
      mainFilter.type = 'lowpass';
      mainFilter.frequency.setValueAtTime(800, now);
      mainFilter.Q.setValueAtTime(2.2, now);
      mainFilter.connect(sonificationBus);
      mainFilter.connect(delay); // Send part to delay loop
      mainFilterRef.current = mainFilter;

      // 7. Secondary Topology Morphing Filter (Vortex swirl / Schumann ground)
      const topologyFilter = ctx.createBiquadFilter();
      topologyFilter.type = 'peaking';
      topologyFilter.frequency.setValueAtTime(carrierHz * 1.5, now);
      topologyFilter.Q.setValueAtTime(3.0, now);
      topologyFilter.gain.setValueAtTime(4.0, now);
      topologyFilter.connect(mainFilter);
      topologyFilterRef.current = topologyFilter;

      // 8. Low-Frequency Modulation (LFO) for organic breathing swells
      const lfoFilter = ctx.createOscillator();
      const lfoFilterGain = ctx.createGain();
      lfoFilter.type = 'sine';
      lfoFilter.frequency.setValueAtTime(binauralHz * 0.25, now);
      lfoFilterGain.gain.setValueAtTime(140, now);
      lfoFilter.connect(lfoFilterGain);
      lfoFilterGain.connect(mainFilter.frequency);
      lfoFilter.start(now);
      lfoFilterRef.current = lfoFilter;
      lfoFilterGainRef.current = lfoFilterGain;

      // 9. Harmonic Drone Multi-Oscillator Bed
      const droneMasterGain = ctx.createGain();
      droneMasterGain.gain.setValueAtTime(droneIntensity * 0.22, now);
      droneMasterGain.connect(topologyFilter);
      droneMasterGainRef.current = droneMasterGain;

      const preset = SONIFICATION_PRESETS[activePreset];
      const newDroneOscs: { osc: OscillatorNode; gain: GainNode; ratio: number }[] = [];

      preset.harmonicRatios.forEach((ratio, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();

        osc.type = preset.waveType;
        const targetFreq = carrierHz * ratio;
        osc.frequency.setValueAtTime(targetFreq, now);

        // Gentle detuning for lush analogue warmth
        const detuneCents = (idx - 1.5) * 3.5;
        osc.detune.setValueAtTime(detuneCents, now);

        // Lower amplitude for higher harmonics
        const layerGain = (0.28 / Math.sqrt(idx + 1)) * (idx === 0 ? 1.0 : 0.7);
        g.gain.setValueAtTime(layerGain, now);

        osc.connect(g);
        g.connect(droneMasterGain);
        osc.start(now);

        newDroneOscs.push({ osc, gain: g, ratio });
      });

      droneOscsRef.current = newDroneOscs;
      setAudioInitialized(true);
    } catch (err) {
      console.warn('Web Audio Sonification Init Error:', err);
    }
  }, [volume, isMuted, effectiveRoll, activePreset, carrierHz, binauralHz, droneIntensity]);

  // -------------------------------------------------------------
  // 2. LIFECYCLE: START/STOP WITH RESONATOR OR USER TOGGLE
  // -------------------------------------------------------------
  useEffect(() => {
    if (isPlaying && isEnabled) {
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        initAudio();
      } else if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
    } else {
      if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
        // Soft pause via master gain fade
        if (masterGainRef.current) {
          masterGainRef.current.gain.setTargetAtTime(0.0001, audioCtxRef.current.currentTime, 0.08);
        }
      }
    }
  }, [isPlaying, isEnabled, initAudio]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (granularTimerRef.current) clearInterval(granularTimerRef.current);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        try {
          audioCtxRef.current.close();
        } catch {}
      }
    };
  }, []);

  // -------------------------------------------------------------
  // 3. DYNAMIC TRANSLATION OF 3D PARTICLE DATA INTO WEB AUDIO PARAMETERS
  // -------------------------------------------------------------
  useEffect(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // A. CARRIER & DRONE FREQUENCIES
    const preset = SONIFICATION_PRESETS[activePreset];
    droneOscsRef.current.forEach((drone, idx) => {
      const ratio = preset.harmonicRatios[idx] || (idx + 1);
      const targetFreq = carrierHz * ratio;
      drone.osc.frequency.setTargetAtTime(targetFreq, now, 0.12);

      // Micro-detuning from physical roll balance
      const rollDetune = (effectiveRoll / 45) * 4.0;
      drone.osc.detune.setTargetAtTime(rollDetune + (idx - 1.5) * 3, now, 0.12);
    });

    // B. ELEVATION & KINETIC ENERGY -> FILTER CUTOFF
    if (mainFilterRef.current) {
      // Pitch (-60 to +60) opens filter into bright cosmic register
      const pitchRatio = (effectivePitch + 60) / 120; // 0 to 1
      const kineticFactor = particleTelemetry ? (particleTelemetry.kineticEnergy / 100) : (jitter * 0.15 + (100 - stillnessCoherence) * 0.005);
      
      const baseMinHz = activePreset === 'cosmic_vacuum' ? 220 : 450;
      const baseMaxHz = activePreset === 'ethereal_crystal' ? 3800 : 2800;
      const computedCutoff = Math.round(baseMinHz + pitchRatio * (baseMaxHz - baseMinHz) + kineticFactor * 400);
      const safeCutoff = Math.max(180, Math.min(6500, computedCutoff));

      mainFilterRef.current.frequency.setTargetAtTime(safeCutoff, now, 0.1);
      setLiveCutoffHz(safeCutoff);

      // Q Resonance increases with stillness coherence (pure crystal resonance)
      const qValue = preset.filterBaseQ + (stillnessCoherence / 100) * 2.5;
      mainFilterRef.current.Q.setTargetAtTime(qValue, now, 0.15);
    }

    // C. TOPOLOGY FILTER MORPHING
    if (topologyFilterRef.current) {
      if (topology === 'torus') {
        // Swirling double-peaked resonance
        topologyFilterRef.current.type = 'peaking';
        topologyFilterRef.current.frequency.setTargetAtTime(carrierHz * 1.5, now, 0.15);
        topologyFilterRef.current.gain.setTargetAtTime(5.5, now, 0.15);
      } else if (topology === 'bloch_sphere') {
        // Warm sub-octave spherical resonance
        topologyFilterRef.current.type = 'lowshelf';
        topologyFilterRef.current.frequency.setTargetAtTime(carrierHz * 0.75, now, 0.15);
        topologyFilterRef.current.gain.setTargetAtTime(4.0, now, 0.15);
      } else if (topology === 'dual_helix') {
        // Ascending harmonic peak
        topologyFilterRef.current.type = 'bandpass';
        topologyFilterRef.current.frequency.setTargetAtTime(carrierHz * 2.0, now, 0.15);
        topologyFilterRef.current.Q.setTargetAtTime(4.5, now, 0.15);
      } else {
        // Schumann Earth Wave: tuned to 7.83Hz harmonic multiples
        topologyFilterRef.current.type = 'peaking';
        topologyFilterRef.current.frequency.setTargetAtTime(carrierHz * 1.826, now, 0.15);
        topologyFilterRef.current.gain.setTargetAtTime(6.0, now, 0.15);
      }
    }

    // D. STEREO PANNER: TRACKS GYRO ROLL & PARTICLE DRIFT
    if (pannerRef.current) {
      const targetPan = Math.max(-0.9, Math.min(0.9, (effectiveRoll / 45) * 0.85));
      pannerRef.current.pan.setTargetAtTime(targetPan, now, 0.08);
    }

    // E. LFO MODULATION FREQUENCY: TRACKS BINAURAL BEAT
    if (lfoFilterRef.current) {
      const lfoHz = Math.max(0.2, binauralHz * 0.33);
      lfoFilterRef.current.frequency.setTargetAtTime(lfoHz, now, 0.1);
    }

    // F. MASTER GAIN UPDATE
    if (masterGainRef.current) {
      const targetGain = isMuted || !isEnabled || !isPlaying ? 0.0001 : volume;
      masterGainRef.current.gain.setTargetAtTime(targetGain, now, 0.05);
    }

    if (droneMasterGainRef.current) {
      droneMasterGainRef.current.gain.setTargetAtTime(droneIntensity * 0.22, now, 0.08);
    }
  }, [
    carrierHz,
    binauralHz,
    effectivePitch,
    effectiveRoll,
    stillnessCoherence,
    jitter,
    topology,
    activePreset,
    volume,
    isMuted,
    isEnabled,
    isPlaying,
    droneIntensity,
    particleTelemetry
  ]);

  // -------------------------------------------------------------
  // 4. PURGE SHOCKWAVE DISPERSION WASH
  // -------------------------------------------------------------
  useEffect(() => {
    if (!isPurgingField || !audioCtxRef.current || audioCtxRef.current.state !== 'running') return;
    const ctx = audioCtxRef.current;
    const now = ctx.currentTime;

    try {
      // Trigger an expansive shimmering white/pink resonant wash that sweeps upward and fades
      const bufferSize = ctx.sampleRate * 1.8;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.6));
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;

      const sweepFilter = ctx.createBiquadFilter();
      sweepFilter.type = 'bandpass';
      sweepFilter.frequency.setValueAtTime(280, now);
      sweepFilter.frequency.exponentialRampToValueAtTime(3600, now + 0.7);
      sweepFilter.frequency.exponentialRampToValueAtTime(450, now + 1.8);
      sweepFilter.Q.setValueAtTime(5.0, now);

      const washGain = ctx.createGain();
      washGain.gain.setValueAtTime(0.001, now);
      washGain.gain.exponentialRampToValueAtTime(volume * 0.35, now + 0.12);
      washGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

      noiseSource.connect(sweepFilter);
      sweepFilter.connect(washGain);
      washGain.connect(compressorRef.current || ctx.destination);

      if (delayNodeRef.current) {
        washGain.connect(delayNodeRef.current);
      }

      noiseSource.start(now);
      noiseSource.stop(now + 1.8);
    } catch {
      // safe audio
    }
  }, [isPurgingField, volume]);

  // -------------------------------------------------------------
  // 5. GRANULAR QUANTUM CHIME GENERATOR (PARTICLE FLUX DROPLETS)
  // -------------------------------------------------------------
  const triggerGranularChime = useCallback((noteFreq: number, panVal: number, duration: number = 0.45) => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state !== 'running' || !isEnabled || isMuted || !isPlaying) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const oscOvertone = ctx.createOscillator();
      const chimeGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(noteFreq, now);

      // Crystalline overtone (Octave + 5th or 2.75x)
      oscOvertone.type = 'sine';
      oscOvertone.frequency.setValueAtTime(noteFreq * 2.75, now);

      // Bell envelope (snappy attack, exponential ringing decay)
      const maxChimeAmp = granularIntensity * 0.14 * volume;
      chimeGain.gain.setValueAtTime(0.0001, now);
      chimeGain.gain.exponentialRampToValueAtTime(maxChimeAmp, now + 0.015);
      chimeGain.gain.exponentialRampToValueAtTime(0.00001, now + duration);

      // Spatial micro-panning
      if (ctx.createStereoPanner) {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(Math.max(-1, Math.min(1, panVal)), now);
        osc.connect(chimeGain);
        oscOvertone.connect(chimeGain);
        chimeGain.connect(panner);
        panner.connect(masterGainRef.current || ctx.destination);

        // Feed some into spatial delay
        if (delayNodeRef.current) {
          panner.connect(delayNodeRef.current);
        }
      } else {
        osc.connect(chimeGain);
        oscOvertone.connect(chimeGain);
        chimeGain.connect(masterGainRef.current || ctx.destination);
      }

      osc.start(now);
      oscOvertone.start(now);
      osc.stop(now + duration);
      oscOvertone.stop(now + duration);
    } catch {}
  }, [isEnabled, isMuted, isPlaying, granularIntensity, volume]);

  // Periodic particle emission scheduler: density tier & speed drive droplet rate
  useEffect(() => {
    if (!isPlaying || !isEnabled || isMuted) {
      if (granularTimerRef.current) clearInterval(granularTimerRef.current);
      return;
    }

    // Particle density maps to chime frequency interval
    const densityMultipliers: Record<string, number> = {
      sparse: 0.6,
      standard: 1.0,
      dense: 1.6,
      ultra: 2.2
    };
    const mult = densityMultipliers[densityTier] || 1.0;
    const baseIntervalMs = Math.max(120, Math.min(1200, Math.round(550 / (mult * (0.5 + granularIntensity)))));

    setLiveChimeRate(Math.round((1000 / baseIntervalMs) * 10) / 10);

    const interval = setInterval(() => {
      const now = Date.now();
      if (now - lastGranularTimeRef.current < baseIntervalMs * 0.75) return;
      lastGranularTimeRef.current = now;

      // Select frequency from preset modal scale relative to carrier
      const preset = SONIFICATION_PRESETS[activePreset];
      const scale = preset.granularScale;
      const semitone = scale[Math.floor(Math.random() * scale.length)];
      const octaveShift = Math.random() > 0.65 ? 2 : 1;
      const noteFreq = Math.round(carrierHz * Math.pow(2, semitone / 12) * octaveShift);

      // Random micro-pan around gyro roll
      const baseRollPan = (effectiveRoll / 45) * 0.6;
      const jitterPan = (Math.random() * 2 - 1) * 0.35;
      const finalPan = baseRollPan + jitterPan;

      // Bell decay length depends on stillness coherence
      const decayTime = 0.35 + (stillnessCoherence / 100) * 0.55;

      triggerGranularChime(noteFreq, finalPan, decayTime);
      setLastChimeNote(`${noteFreq} Гц`);
    }, baseIntervalMs);

    granularTimerRef.current = window.setInterval(() => {}, 1000); // dummy for typing
    return () => clearInterval(interval);
  }, [
    isPlaying,
    isEnabled,
    isMuted,
    densityTier,
    granularIntensity,
    activePreset,
    carrierHz,
    effectiveRoll,
    stillnessCoherence,
    triggerGranularChime
  ]);

  // -------------------------------------------------------------
  // 6. REAL-TIME CANVAS SPECTROGRAM & AUDIO FLUX VISUALIZER
  // -------------------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const renderVisualizer = () => {
      animId = requestAnimationFrame(renderVisualizer);

      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Draw subtle background grid
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < width; x += 32) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = 0; y < height; y += 24) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      const analyser = analyserRef.current;
      const preset = SONIFICATION_PRESETS[activePreset];

      if (!analyser || !isPlaying || !isEnabled || isMuted) {
        // Idle gentle breathing line
        const time = Date.now() * 0.002;
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        for (let x = 0; x < width; x += 4) {
          const y = height / 2 + Math.sin(x * 0.03 + time) * 4;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        return;
      }

      if (visualizerMode === 'spectrum') {
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(dataArray);

        const barWidth = (width / (bufferLength * 0.7)) * 1.5;
        let x = 0;

        for (let i = 0; i < bufferLength * 0.7; i++) {
          const barHeight = (dataArray[i] / 255) * height * 0.88;

          // Gradient color from active preset
          const grad = ctx.createLinearGradient(0, height, 0, height - barHeight);
          grad.addColorStop(0, `${preset.color}20`);
          grad.addColorStop(0.7, preset.color);
          grad.addColorStop(1, '#ffffff');

          ctx.fillStyle = grad;
          ctx.fillRect(x, height - barHeight, Math.max(1.5, barWidth - 1), barHeight);

          x += barWidth;
        }
      } else {
        // Oscilloscope Waveform View
        const bufferLength = analyser.fftSize;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteTimeDomainData(dataArray);

        ctx.lineWidth = 2;
        ctx.strokeStyle = preset.color;
        ctx.beginPath();

        const sliceWidth = width / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const v = dataArray[i] / 128.0;
          const y = (v * height) / 2;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
          x += sliceWidth;
        }

        ctx.lineTo(width, height / 2);
        ctx.stroke();
      }
    };

    renderVisualizer();
    animFrameRef.current = animId;

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [activePreset, visualizerMode, isPlaying, isEnabled, isMuted]);

  // Test soundscape burst preview
  const handleTestBurst = () => {
    initAudio();
    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    const preset = SONIFICATION_PRESETS[activePreset];
    triggerGranularChime(carrierHz * 1.5, 0, 1.2);
    triggerGranularChime(carrierHz * 2.0, 0.4, 1.4);
    setTimeout(() => {
      triggerGranularChime(carrierHz * 2.75, -0.4, 1.6);
    }, 180);
  };

  const currentPresetInfo = SONIFICATION_PRESETS[activePreset];

  return (
    <div 
      id="quantumFieldSonificationCard"
      className={`p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-5 relative overflow-hidden select-none ${className}`}
    >
      {/* Background ambient lighting accent */}
      <div 
        className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-20 transition-all duration-700"
        style={{ background: currentPresetInfo.color }}
      />

      {/* HEADER: TITLE, BADGE & MAIN TOGGLE */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div 
            className="p-2.5 rounded-2xl border transition-colors shadow-lg"
            style={{ 
              backgroundColor: `${currentPresetInfo.color}15`,
              borderColor: `${currentPresetInfo.color}40`,
              color: currentPresetInfo.color 
            }}
          >
            <Music className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-black tracking-wider text-slate-100 uppercase flex items-center gap-1.5">
                <span>Сонификация Квантового Поля</span>
              </h3>
              <span 
                className="text-[10px] px-2 py-0.5 rounded-full font-bold font-mono border"
                style={{ 
                  backgroundColor: `${currentPresetInfo.color}20`,
                  color: currentPresetInfo.color,
                  borderColor: `${currentPresetInfo.color}40`
                }}
              >
                WEB AUDIO SYNTH
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Генеративный эмбиент-саундскейп из динамики 3D-частиц, углов ориентации и когерентности
            </p>
          </div>
        </div>

        {/* Master Sonification On/Off & Mute Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            id="sonificationMuteBtn"
            onClick={() => setIsMuted(!isMuted)}
            className={`p-2 rounded-xl border text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
              isMuted
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:border-slate-700'
            }`}
            title={isMuted ? 'Включить звук сонификации' : 'Заглушить саундскейп (Mute)'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            id="sonificationEnableToggleBtn"
            onClick={() => {
              if (!isEnabled) initAudio();
              setIsEnabled(!isEnabled);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-2 border shadow-md ${
              isEnabled
                ? 'bg-gradient-to-r from-cyan-500/30 to-purple-500/30 text-cyan-200 border-cyan-500/50'
                : 'bg-slate-950 text-slate-500 border-slate-800 hover:border-slate-700'
            }`}
          >
            <Radio className={`w-3.5 h-3.5 ${isEnabled && isPlaying ? 'text-cyan-400 animate-pulse' : 'text-slate-600'}`} />
            <span>{isEnabled ? 'Активна' : 'Отключена'}</span>
          </button>
        </div>
      </div>

      {/* AMBIENT SOUNDSCAPE PRESET SELECTOR TABS */}
      <div>
        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-2">
          <span className="font-bold uppercase tracking-wider">Пресет Акустической Среды</span>
          <span className="font-mono text-slate-500">{currentPresetInfo.subtitle}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(Object.keys(SONIFICATION_PRESETS) as SonificationPreset[]).map(key => {
            const preset = SONIFICATION_PRESETS[key];
            const isSelected = activePreset === key;
            return (
              <button
                key={key}
                type="button"
                id={`sonificationPresetBtn_${key}`}
                onClick={() => {
                  setActivePreset(key);
                  initAudio();
                }}
                className={`p-2.5 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-slate-950 shadow-md border-opacity-100'
                    : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-950/70 hover:border-slate-700'
                }`}
                style={{
                  borderColor: isSelected ? preset.color : undefined,
                  boxShadow: isSelected ? `0 0 16px ${preset.color}20` : undefined
                }}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span 
                    className="font-bold text-xs truncate"
                    style={{ color: isSelected ? preset.color : '#cbd5e1' }}
                  >
                    {preset.title}
                  </span>
                  <span 
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: preset.color }}
                  />
                </div>
                <div className="text-[10px] text-slate-400 line-clamp-1">
                  {key === 'ethereal_crystal' ? 'Светлые гармоники' : key === 'cosmic_vacuum' ? 'Суб-бас и глубина' : key === 'solar_wind' ? 'Мерцающие каскады' : 'Пульс Шумана'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* LIVE AUDIO SPECTRAL CANVAS & REAL-TIME PARAMETER READOUT */}
      <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 relative">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1 text-slate-300 font-bold">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              <span>Спектральный Поток Сонификации</span>
            </span>
            <span className="text-[10px] text-slate-500 font-mono">
              (Web Audio AnalyserNode)
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              id="sonificationVisualizerModeToggleBtn"
              onClick={() => setVisualizerMode(visualizerMode === 'spectrum' ? 'wave' : 'spectrum')}
              className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-700 text-[10px] text-slate-400 hover:text-slate-200 transition cursor-pointer"
              title="Переключить вид: Спектрограмма / Осциллограмма"
            >
              {visualizerMode === 'spectrum' ? '📊 Спектр' : '〰 Волна'}
            </button>

            <button
              type="button"
              id="sonificationTestBurstBtn"
              onClick={handleTestBurst}
              className="px-2 py-0.5 rounded-md bg-purple-500/20 border border-purple-500/40 text-[10px] text-purple-300 hover:bg-purple-500/30 transition cursor-pointer flex items-center gap-1"
              title="Проиграть тестовый хрустальный аккорд"
            >
              <Zap className="w-3 h-3 text-purple-400" />
              <span>Тест</span>
            </button>
          </div>
        </div>

        {/* Real-time Web Audio Canvas */}
        <div className="w-full h-24 rounded-xl overflow-hidden bg-slate-950/80 border border-slate-900 relative">
          <canvas
            ref={canvasRef}
            id="sonificationCanvas"
            width={480}
            height={96}
            className="w-full h-full object-cover"
          />

          {/* Floating watermarked telemetry badge */}
          <div className="absolute bottom-1 left-2 right-2 flex items-center justify-between text-[10px] font-mono pointer-events-none text-slate-400">
            <span>Срез фильтра: <b className="text-cyan-300">{liveCutoffHz} Гц</b></span>
            <span>Частичные капли: <b className="text-purple-300">{liveChimeRate} соб./сек</b> ({lastChimeNote})</span>
            <span>Панорама: <b className="text-emerald-300">{effectiveRoll > 0 ? `R +${effectiveRoll}°` : `L ${effectiveRoll}°`}</b></span>
          </div>
        </div>
      </div>

      {/* AUDIO DYNAMICS & SLIDER CONTROLS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
        {/* Master Sonification Volume */}
        <div className="space-y-1.5 p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80">
          <div className="flex justify-between text-xs text-slate-300">
            <span className="flex items-center gap-1 text-slate-400">
              <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Громкость Саундскейпа</span>
            </span>
            <span className="font-mono text-cyan-300 font-bold">{Math.round(volume * 100)}%</span>
          </div>
          <input
            type="range"
            id="sonificationVolumeRange"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={e => setVolume(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <div className="text-[10px] text-slate-400 truncate">
            Мастер-уровень генеративного слоя
          </div>
        </div>

        {/* Granular Particle Chimes Intensity */}
        <div className="space-y-1.5 p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80">
          <div className="flex justify-between text-xs text-slate-300">
            <span className="flex items-center gap-1 text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Звон Частиц (Капли)</span>
            </span>
            <span className="font-mono text-purple-300 font-bold">{Math.round(granularIntensity * 100)}%</span>
          </div>
          <input
            type="range"
            id="sonificationGranularRange"
            min="0"
            max="1"
            step="0.01"
            value={granularIntensity}
            onChange={e => setGranularIntensity(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-purple-400"
          />
          <div className="text-[10px] text-slate-400 truncate">
            Частота и яркость хрустальных колокольчиков
          </div>
        </div>

        {/* Harmonic Drone Intensity */}
        <div className="space-y-1.5 p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80">
          <div className="flex justify-between text-xs text-slate-300">
            <span className="flex items-center gap-1 text-slate-400">
              <Waves className="w-3.5 h-3.5 text-emerald-400" />
              <span>Глубина Дрона (Обертоны)</span>
            </span>
            <span className="font-mono text-emerald-300 font-bold">{Math.round(droneIntensity * 100)}%</span>
          </div>
          <input
            type="range"
            id="sonificationDroneRange"
            min="0"
            max="1"
            step="0.01"
            value={droneIntensity}
            onChange={e => setDroneIntensity(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-emerald-400"
          />
          <div className="text-[10px] text-slate-400 truncate">
            Плотность непрерывной гармонической подложки
          </div>
        </div>
      </div>

      {/* PHYSICS TO AUDIO TRANSLATION MATRIX LEGEND */}
      <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-[11px] text-slate-400 space-y-2">
        <div className="font-bold text-slate-200 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span>Матрица Трансляции: 3D-Частицы → Звуковые Параметры Web Audio</span>
          </span>
          <span className="text-[10px] font-mono text-emerald-400 font-bold">
            Топология: {topology === 'torus' ? 'Тор' : topology === 'bloch_sphere' ? 'Блох' : topology === 'dual_helix' ? 'Спираль' : 'Шуман'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 pt-1 font-mono text-[10px]">
          <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800/60">
            <div className="text-slate-400">Тангаж (Pitch β)</div>
            <div className="text-cyan-300 font-bold mt-0.5">→ Срез фильтра (Cutoff)</div>
            <div className="text-[9px] text-slate-400">Наклон открывает верхние частоты</div>
          </div>

          <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800/60">
            <div className="text-slate-400">Крен (Roll γ)</div>
            <div className="text-purple-300 font-bold mt-0.5">→ Стерео-панорама & расстройка</div>
            <div className="text-[9px] text-slate-400">Баланс L/R полушарий в пространстве</div>
          </div>

          <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800/60">
            <div className="text-slate-400">Плотность Частиц</div>
            <div className="text-amber-300 font-bold mt-0.5">→ Частота гранулярных капель</div>
            <div className="text-[9px] text-slate-400">{densityTier} плотность по шкале Pentatonic</div>
          </div>

          <div className="p-2 rounded-xl bg-slate-900/90 border border-slate-800/60">
            <div className="text-slate-400">Когерентность & Покой</div>
            <div className="text-emerald-300 font-bold mt-0.5">→ Резонанс Q & Чистота</div>
            <div className="text-[9px] text-slate-400">{stillnessCoherence}% покой = кристальный звон</div>
          </div>
        </div>
      </div>
    </div>
  );
};
