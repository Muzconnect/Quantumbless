import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as d3 from 'd3';
import { 
  Waves, Radio, Sparkles, Activity, Disc, Play, Pause, 
  Volume2, VolumeX, Eye, Maximize2, Minimize2, ArrowUpRight, 
  Compass, Zap, RotateCcw, ShieldCheck, Layers, Info,
  Camera, Film, Download
} from 'lucide-react';
import { engine } from '../quantumbless';
import { HemiSyncExportModal } from './hemisync/HemiSyncExportModal';
import { SpectralAnalysisPayload } from './GlobalAudioPersistentPlayer';

export type FrequencyBand = 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';
export type VisualizerMode = 'composite' | 'interference' | 'spectrum' | 'lissajous';

export interface BrainwaveBandInfo {
  band: FrequencyBand;
  name: string;
  rangeHz: [number, number];
  defaultBeatHz: number;
  color: string;
  gradient: string;
  stateDesc: string;
  cognitiveBenefit: string;
}

export const BRAINWAVE_BANDS: Record<FrequencyBand, BrainwaveBandInfo> = {
  delta: {
    band: 'delta',
    name: 'Дельта (0.5 – 4 Гц)',
    rangeHz: [0.5, 4.0],
    defaultBeatHz: 2.5,
    color: '#818cf8',
    gradient: 'linear-gradient(135deg, #6366f1, #818cf8)',
    stateDesc: 'Глубокий сон, соматическая регенерация, дельта-покой',
    cognitiveBenefit: 'Восстановление нейронов, выброс гормона роста, интеграция подсознания'
  },
  theta: {
    band: 'theta',
    name: 'Тета (4 – 8 Гц)',
    rangeHz: [4.0, 8.0],
    defaultBeatHz: 5.5,
    color: '#06b6d4',
    gradient: 'linear-gradient(135deg, #0891b2, #06b6d4)',
    stateDesc: 'Глубокая медитация, доступ к интуиции, метод Монро',
    cognitiveBenefit: 'Яркие визуализации, растворение ментальных блоков, шаманские инсайты'
  },
  alpha: {
    band: 'alpha',
    name: 'Альфа (8 – 13 Гц)',
    rangeHz: [8.0, 13.0],
    defaultBeatHz: 10.5,
    color: '#10b981',
    gradient: 'linear-gradient(135deg, #059669, #10b981)',
    stateDesc: 'Спокойная концентрация, поток, гармония полушарий',
    cognitiveBenefit: 'Снижение кортизола, творческая продуктивность, психоэмоциональный баланс'
  },
  beta: {
    band: 'beta',
    name: 'Бета (13 – 30 Гц)',
    rangeHz: [13.0, 30.0],
    defaultBeatHz: 18.0,
    color: '#f59e0b',
    gradient: 'linear-gradient(135deg, #d97706, #f59e0b)',
    stateDesc: 'Активное бодрствование, аналитический фокус, логика',
    cognitiveBenefit: 'Решение комплексных аналитических задач, быстрая реакция, острота внимания'
  },
  gamma: {
    band: 'gamma',
    name: 'Гамма (30 – 50 Гц)',
    rangeHz: [30.0, 50.0],
    defaultBeatHz: 40.0,
    color: '#c084fc',
    gradient: 'linear-gradient(135deg, #9333ea, #c084fc)',
    stateDesc: 'Пиковая когерентность, самадхи, озарение (40 Гц)',
    cognitiveBenefit: 'Гипер-синхронизация коры, синтез информации, трансцендентный опыт'
  }
};

export const SOLFEGGIO_OPTIONS = [
  { hz: 174, name: '174 Гц — Обезболивание & Фундамент' },
  { hz: 285, name: '285 Гц — Клеточная Регенерация' },
  { hz: 396, name: '396 Гц — Освобождение от Страха' },
  { hz: 417, name: '417 Гц — Трансформация & Очищение' },
  { hz: 432, name: '432 Гц — Сакральный Строй Верди' },
  { hz: 528, name: '528 Гц — ДНК Трансформация & Чудо' },
  { hz: 639, name: '639 Гц — Квантовый Мост Отношений' },
  { hz: 741, name: '741 Гц — Пробуждение Интуиции' },
  { hz: 852, name: '852 Гц — Порядок Света' },
  { hz: 963, name: '963 Гц — Чистое Сознание Источника' }
];

export const HemiSyncFrequencyVisualizer: React.FC = () => {
  // Frequency State
  const [carrierHz, setCarrierHz] = useState<number>(432);
  const [beatHz, setBeatHz] = useState<number>(10.5);
  const [waveBand, setWaveBand] = useState<FrequencyBand>('alpha');
  const [coherenceScore, setCoherenceScore] = useState<number>(88);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeMode, setActiveMode] = useState<VisualizerMode>('composite');
  const [timeZoom, setTimeZoom] = useState<number>(1.0);
  const [isAudioToned, setIsAudioToned] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);

  // Real-Time Spectral Analysis Stream from GlobalAudioPersistentPlayer
  const [isSpectralStreaming, setIsSpectralStreaming] = useState<boolean>(false);
  const [lastSpectralCentroid, setLastSpectralCentroid] = useState<number>(0);
  const [lastRmsLevel, setLastRmsLevel] = useState<number>(0);
  const liveSpectralRef = useRef<SpectralAnalysisPayload | null>(null);

  // SVG & Audio Refs
  const svgRef = useRef<SVGSVGElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const animFrameIdRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscLRef = useRef<OscillatorNode | null>(null);
  const oscRRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Helper to resolve frequency band from beat value
  const getBandFromBeat = useCallback((hz: number): FrequencyBand => {
    if (hz < 4.0) return 'delta';
    if (hz < 8.0) return 'theta';
    if (hz <= 13.0) return 'alpha';
    if (hz < 30.0) return 'beta';
    return 'gamma';
  }, []);

  // Listen to Global Hemi-Sync and Audio State changes
  useEffect(() => {
    const handleAudioState = (e: any) => {
      const detail = e.detail;
      if (!detail) return;
      if (typeof detail.carrierHz === 'number') setCarrierHz(detail.carrierHz);
      if (typeof detail.beatHz === 'number') {
        setBeatHz(detail.beatHz);
        setWaveBand(getBandFromBeat(detail.beatHz));
      }
      if (typeof detail.isPlaying === 'boolean') setIsPlaying(detail.isPlaying);
    };

    const handleHemiSyncActivity = (e: any) => {
      const detail = e.detail;
      if (!detail) return;
      if (typeof detail.carrierHz === 'number') setCarrierHz(detail.carrierHz);
      if (typeof detail.beatHz === 'number') {
        setBeatHz(detail.beatHz);
        setWaveBand(getBandFromBeat(detail.beatHz));
      }
      if (typeof detail.coherence === 'number') setCoherenceScore(detail.coherence);
      if (typeof detail.isPlaying === 'boolean') setIsPlaying(detail.isPlaying);
    };

    const handleQuantumAudioUpdate = (e: any) => {
      const detail = e.detail;
      if (!detail) return;
      if (typeof detail.carrierHz === 'number') setCarrierHz(detail.carrierHz);
      if (typeof detail.beatHz === 'number') {
        setBeatHz(detail.beatHz);
        setWaveBand(getBandFromBeat(detail.beatHz));
      }
      if (typeof detail.coherenceScore === 'number') setCoherenceScore(detail.coherenceScore);
    };

    const handleSpectralData = (e: any) => {
      const detail = e.detail as SpectralAnalysisPayload;
      if (!detail) return;
      liveSpectralRef.current = detail;

      if (detail.isPlaying) {
        setIsSpectralStreaming(true);
        setLastSpectralCentroid(detail.spectralCentroid);
        setLastRmsLevel(detail.rmsLevel);

        if (typeof detail.carrierHz === 'number' && detail.carrierHz > 0) {
          setCarrierHz(detail.carrierHz);
        }
        if (typeof detail.beatHz === 'number' && detail.beatHz > 0) {
          setBeatHz(detail.beatHz);
          setWaveBand(getBandFromBeat(detail.beatHz));
        }
        if (typeof detail.coherencePercent === 'number' && detail.coherencePercent > 0) {
          setCoherenceScore(detail.coherencePercent);
        }
      } else {
        setIsSpectralStreaming(false);
      }
    };

    window.addEventListener('quantum:audioStateChanged', handleAudioState);
    window.addEventListener('quantum:hemiSyncActivity', handleHemiSyncActivity);
    window.addEventListener('quantum:quantumAudioLayerUpdate', handleQuantumAudioUpdate);
    window.addEventListener('quantum:spectralAnalysisData', handleSpectralData);

    return () => {
      window.removeEventListener('quantum:audioStateChanged', handleAudioState);
      window.removeEventListener('quantum:hemiSyncActivity', handleHemiSyncActivity);
      window.removeEventListener('quantum:quantumAudioLayerUpdate', handleQuantumAudioUpdate);
      window.removeEventListener('quantum:spectralAnalysisData', handleSpectralData);
    };
  }, [getBandFromBeat]);

  // Audio Tone Synthesis (Web Audio API)
  const toggleAudioTone = () => {
    if (isAudioToned) {
      try {
        if (oscLRef.current) { oscLRef.current.stop(); oscLRef.current.disconnect(); oscLRef.current = null; }
        if (oscRRef.current) { oscRRef.current.stop(); oscRRef.current.disconnect(); oscRRef.current = null; }
        setIsAudioToned(false);
      } catch {}
    } else {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = audioCtxRef.current || new AudioCtx();
        audioCtxRef.current = ctx;
        if (ctx.state === 'suspended') ctx.resume();

        const merger = ctx.createChannelMerger(2);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.5);

        const oscL = ctx.createOscillator();
        oscL.type = 'sine';
        oscL.frequency.setValueAtTime(carrierHz, ctx.currentTime);
        oscL.connect(merger, 0, 0);

        const oscR = ctx.createOscillator();
        oscR.type = 'sine';
        oscR.frequency.setValueAtTime(carrierHz + beatHz, ctx.currentTime);
        oscR.connect(merger, 0, 1);

        merger.connect(gain);
        gain.connect(ctx.destination);

        oscL.start();
        oscR.start();

        oscLRef.current = oscL;
        oscRRef.current = oscR;
        gainNodeRef.current = gain;
        setIsAudioToned(true);
      } catch (e) {
        console.warn('Audio tone failed', e);
      }
    }
  };

  // Sync active tone frequencies when carrier or beat changes
  useEffect(() => {
    if (isAudioToned && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      if (oscLRef.current) oscLRef.current.frequency.setTargetAtTime(carrierHz, now, 0.1);
      if (oscRRef.current) oscRRef.current.frequency.setTargetAtTime(carrierHz + beatHz, now, 0.1);
    }
  }, [carrierHz, beatHz, isAudioToned]);

  // Clean up audio context
  useEffect(() => {
    return () => {
      try {
        if (oscLRef.current) { oscLRef.current.stop(); oscLRef.current.disconnect(); }
        if (oscRRef.current) { oscRRef.current.stop(); oscRRef.current.disconnect(); }
      } catch {}
    };
  }, []);

  // Update Beat Frequency and Broadcast
  const handleSelectBeat = (hz: number) => {
    const clamped = Math.max(0.5, Math.min(50, +hz.toFixed(2)));
    setBeatHz(clamped);
    const band = getBandFromBeat(clamped);
    setWaveBand(band);

    // Broadcast change
    window.dispatchEvent(new CustomEvent('quantum:audioStateChanged', {
      detail: {
        isPlaying: true,
        carrierHz,
        beatHz: clamped,
        bandName: band,
        title: `Hemi-Sync: ${clamped} Гц (${BRAINWAVE_BANDS[band].name})`,
        sourceModule: 'HemiSyncFrequencyVisualizer'
      }
    }));
  };

  const handleSelectCarrier = (hz: number) => {
    setCarrierHz(hz);
    window.dispatchEvent(new CustomEvent('quantum:audioStateChanged', {
      detail: {
        isPlaying: true,
        carrierHz: hz,
        beatHz,
        bandName: waveBand,
        sourceModule: 'HemiSyncFrequencyVisualizer'
      }
    }));
  };

  // --- D3.js REAL-TIME BINAURAL BEAT FREQUENCY RENDER LOOP ---
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    const width = 960;
    const height = 440;
    const margin = { top: 30, right: 30, bottom: 45, left: 55 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Clear previous elements
    svg.selectAll('*').remove();

    // Definitions: Gradients, Filters & Glows
    const defs = svg.append('defs');

    // Left Ear Cyan Glow Gradient
    const gradL = defs.append('linearGradient')
      .attr('id', 'gradWaveL')
      .attr('x1', '0%').attr('y1', '0%').attr('x2', '100%').attr('y2', '0%');
    gradL.append('stop').attr('offset', '0%').attr('stop-color', '#38bdf8').attr('stop-opacity', 0.9);
    gradL.append('stop').attr('offset', '100%').attr('stop-color', '#06b6d4').attr('stop-opacity', 0.9);

    // Right Ear Purple Glow Gradient
    const gradR = defs.append('linearGradient')
      .attr('id', 'gradWaveR')
      .attr('x1', '0%').attr('y1', '0%').attr('x2', '100%').attr('y2', '0%');
    gradR.append('stop').attr('offset', '0%').attr('stop-color', '#c084fc').attr('stop-opacity', 0.9);
    gradR.append('stop').attr('offset', '100%').attr('stop-color', '#e879f9').attr('stop-opacity', 0.9);

    // Binaural Beat Envelope Gold Gradient & Fill
    const gradBeat = defs.append('linearGradient')
      .attr('id', 'gradBeatEnvelope')
      .attr('x1', '0%').attr('y1', '0%').attr('x2', '100%').attr('y2', '0%');
    gradBeat.append('stop').attr('offset', '0%').attr('stop-color', '#fbbf24').attr('stop-opacity', 1.0);
    gradBeat.append('stop').attr('offset', '50%').attr('stop-color', '#f59e0b').attr('stop-opacity', 1.0);
    gradBeat.append('stop').attr('offset', '100%').attr('stop-color', '#10b981').attr('stop-opacity', 1.0);

    const gradBeatArea = defs.append('linearGradient')
      .attr('id', 'gradBeatAreaFill')
      .attr('x1', '0%').attr('y1', '0%').attr('x2', '0%').attr('y2', '100%');
    gradBeatArea.append('stop').attr('offset', '0%').attr('stop-color', '#fbbf24').attr('stop-opacity', 0.28);
    gradBeatArea.append('stop').attr('offset', '100%').attr('stop-color', '#10b981').attr('stop-opacity', 0.02);

    // Glow Filter
    const filter = defs.append('filter')
      .attr('id', 'd3GlowFilter')
      .attr('x', '-30%').attr('y', '-30%').attr('width', '160%').attr('height', '160%');
    filter.append('feGaussianBlur').attr('stdDeviation', '4').attr('result', 'blur');
    filter.append('feMerge').selectAll('feMergeNode')
      .data(['blur', 'SourceGraphic'])
      .enter().append('feMergeNode').attr('in', d => d);

    // Root Group
    const g = svg.append('g')
      .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // Background Grid Pattern
    const gridG = g.append('g').attr('class', 'd3-grid');

    // Main animation loop variables
    let startTime = performance.now();

    const tick = () => {
      const now = performance.now();
      const elapsed = (now - startTime) / 1000; // in seconds

      // D3 Scales
      const xScale = d3.scaleLinear()
        .domain([0, 1.0 * timeZoom])
        .range([0, innerWidth]);

      const yScale = d3.scaleLinear()
        .domain([-2.5, 2.5])
        .range([innerHeight, 0]);

      // Remove dynamic elements from previous frame
      g.selectAll('.d3-dynamic-frame').remove();

      const frameG = g.append('g').attr('class', 'd3-dynamic-frame');

      // 1. Grid Lines
      const xTicks = xScale.ticks(8);
      const yTicks = yScale.ticks(6);

      frameG.append('g')
        .attr('class', 'grid-x')
        .selectAll('line')
        .data(xTicks)
        .enter().append('line')
        .attr('x1', d => xScale(d))
        .attr('x2', d => xScale(d))
        .attr('y1', 0)
        .attr('y2', innerHeight)
        .attr('stroke', 'rgba(255, 255, 255, 0.05)')
        .attr('stroke-dasharray', '2 4');

      frameG.append('g')
        .attr('class', 'grid-y')
        .selectAll('line')
        .data(yTicks)
        .enter().append('line')
        .attr('x1', 0)
        .attr('x2', innerWidth)
        .attr('y1', d => yScale(d))
        .attr('y2', d => yScale(d))
        .attr('stroke', 'rgba(255, 255, 255, 0.05)')
        .attr('stroke-dasharray', '2 4');

      // Zero Baseline
      frameG.append('line')
        .attr('x1', 0).attr('x2', innerWidth)
        .attr('y1', yScale(0)).attr('y2', yScale(0))
        .attr('stroke', 'rgba(255, 255, 255, 0.18)')
        .attr('stroke-width', 1);

      // 2. Generate Wave Data Samples across innerWidth
      const samplePoints = 280;
      const waveData: Array<{
        t: number;
        x: number;
        waveL: number;
        waveR: number;
        interference: number;
        envelopeUpper: number;
        envelopeLower: number;
      }> = [];

      // Normalized display frequency for visual clarity on canvas
      const carrierVis = 18.0; // Scaled carrier visualization
      const beatVis = beatHz;

      for (let i = 0; i < samplePoints; i++) {
        const normT = (i / (samplePoints - 1)) * (1.0 * timeZoom);
        const t = normT + elapsed * 0.45;

        // Left ear sine wave: sin(w1 * t)
        const wL = Math.sin(2 * Math.PI * carrierVis * t);
        // Right ear sine wave: sin(w2 * t), where w2 = w1 + beat
        const wR = Math.sin(2 * Math.PI * (carrierVis + beatVis) * t);

        // Interference waveform: superposition of Left and Right
        const interp = wL + wR;

        // Acoustic beat envelope modulated by live RMS from GlobalAudioPersistentPlayer
        const liveSpectral = liveSpectralRef.current;
        const liveRmsMod = (liveSpectral && liveSpectral.isPlaying) ? (0.65 + liveSpectral.rmsLevel * 0.55) : 1.0;
        const envelopeAmp = 2 * Math.cos(Math.PI * beatVis * t) * liveRmsMod;

        waveData.push({
          t: normT,
          x: xScale(normT),
          waveL: wL,
          waveR: wR,
          interference: interp,
          envelopeUpper: Math.abs(envelopeAmp),
          envelopeLower: -Math.abs(envelopeAmp)
        });
      }

      // 3. Render Views based on activeMode
      if (activeMode === 'composite' || activeMode === 'interference') {
        
        // --- BINAURAL BEAT ENVELOPE AREA ---
        const envelopeAreaGen = d3.area<any>()
          .x(d => d.x)
          .y0(d => yScale(d.envelopeLower))
          .y1(d => yScale(d.envelopeUpper))
          .curve(d3.curveBasis);

        frameG.append('path')
          .datum(waveData)
          .attr('d', envelopeAreaGen)
          .attr('fill', 'url(#gradBeatAreaFill)');

        // --- ENVELOPE UPPER & LOWER CRESTS ---
        const envelopeUpperLine = d3.line<any>()
          .x(d => d.x)
          .y(d => yScale(d.envelopeUpper))
          .curve(d3.curveBasis);

        const envelopeLowerLine = d3.line<any>()
          .x(d => d.x)
          .y(d => yScale(d.envelopeLower))
          .curve(d3.curveBasis);

        frameG.append('path')
          .datum(waveData)
          .attr('d', envelopeUpperLine)
          .attr('fill', 'none')
          .attr('stroke', 'url(#gradBeatEnvelope)')
          .attr('stroke-width', 2.0)
          .attr('stroke-dasharray', '4 2')
          .attr('filter', 'url(#d3GlowFilter)');

        frameG.append('path')
          .datum(waveData)
          .attr('d', envelopeLowerLine)
          .attr('fill', 'none')
          .attr('stroke', 'url(#gradBeatEnvelope)')
          .attr('stroke-width', 2.0)
          .attr('stroke-dasharray', '4 2');

        // --- SUPERPOSITION INTERFERENCE WAVE ---
        const interpLine = d3.line<any>()
          .x(d => d.x)
          .y(d => yScale(d.interference))
          .curve(d3.curveBasis);

        frameG.append('path')
          .datum(waveData)
          .attr('d', interpLine)
          .attr('fill', 'none')
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 1.8)
          .attr('stroke-opacity', 0.95);

        // --- INDIVIDUAL STEREO CARRIER WAVES (LEFT: Cyan, RIGHT: Purple) ---
        if (activeMode === 'composite') {
          const lineL = d3.line<any>()
            .x(d => d.x)
            .y(d => yScale(d.waveL * 0.75 + 1.25))
            .curve(d3.curveBasis);

          const lineR = d3.line<any>()
            .x(d => d.x)
            .y(d => yScale(d.waveR * 0.75 - 1.25))
            .curve(d3.curveBasis);

          frameG.append('path')
            .datum(waveData)
            .attr('d', lineL)
            .attr('fill', 'none')
            .attr('stroke', 'url(#gradWaveL)')
            .attr('stroke-width', 1.4)
            .attr('stroke-opacity', 0.75);

          frameG.append('path')
            .datum(waveData)
            .attr('d', lineR)
            .attr('fill', 'none')
            .attr('stroke', 'url(#gradWaveR)')
            .attr('stroke-width', 1.4)
            .attr('stroke-opacity', 0.75);
        }

      } else if (activeMode === 'lissajous') {
        
        // --- D3 LISSAJOUS PHASE LOOP (LEFT vs RIGHT HEMISPHERIC TRAJECTORY) ---
        const lissajousPoints = 220;
        const lissajousData: Array<{ x: number; y: number }> = [];
        const centerX = innerWidth / 2;
        const centerY = innerHeight / 2;
        const radius = Math.min(innerWidth, innerHeight) * 0.42;

        const liveSpectral = liveSpectralRef.current;
        const phaseCorr = (liveSpectral && liveSpectral.isPlaying) ? liveSpectral.hemisphericCorrelation : 0.95;
        const phaseDelta = 2 * Math.PI * beatHz * (elapsed * 0.2) + (1 - phaseCorr) * Math.PI * 0.5;

        for (let j = 0; j < lissajousPoints; j++) {
          const theta = (j / (lissajousPoints - 1)) * Math.PI * 4;
          // Left vs Right phase modulation
          const lx = Math.sin(theta);
          const ly = Math.sin(theta + phaseDelta);

          lissajousData.push({
            x: centerX + lx * radius,
            y: centerY + ly * radius
          });
        }

        const lissajousLine = d3.line<any>()
          .x(d => d.x)
          .y(d => d.y)
          .curve(d3.curveBasisClosed);

        // Circular boundary guides
        frameG.append('circle')
          .attr('cx', centerX).attr('cy', centerY).attr('r', radius)
          .attr('fill', 'none')
          .attr('stroke', 'rgba(255, 255, 255, 0.08)')
          .attr('stroke-dasharray', '4 4');

        frameG.append('circle')
          .attr('cx', centerX).attr('cy', centerY).attr('r', radius * 0.5)
          .attr('fill', 'none')
          .attr('stroke', 'rgba(255, 255, 255, 0.05)');

        // Lissajous Trajectory Line with Gradient
        frameG.append('path')
          .datum(lissajousData)
          .attr('d', lissajousLine)
          .attr('fill', 'rgba(56, 189, 248, 0.04)')
          .attr('stroke', BRAINWAVE_BANDS[waveBand].color)
          .attr('stroke-width', 2.8)
          .attr('filter', 'url(#d3GlowFilter)');

      } else if (activeMode === 'spectrum') {
        
        // --- D3 POWER SPECTRAL DENSITY (PSD) BARS & SCHUMANN RESONANCE PEAKS ---
        const maxFreq = 50;
        const freqScale = d3.scaleLinear()
          .domain([0, maxFreq])
          .range([0, innerWidth]);

        const powerScale = d3.scaleLinear()
          .domain([0, 100])
          .range([innerHeight, 20]);

        // Background Band Zones
        const bandsList = Object.values(BRAINWAVE_BANDS);
        bandsList.forEach(b => {
          const xStart = freqScale(b.rangeHz[0]);
          const xEnd = freqScale(b.rangeHz[1]);
          const isCurrentBand = b.band === waveBand;

          frameG.append('rect')
            .attr('x', xStart)
            .attr('y', 0)
            .attr('width', Math.max(2, xEnd - xStart))
            .attr('height', innerHeight)
            .attr('fill', b.color)
            .attr('fill-opacity', isCurrentBand ? 0.12 : 0.03);

          frameG.append('text')
            .attr('x', (xStart + xEnd) / 2)
            .attr('y', 18)
            .attr('text-anchor', 'middle')
            .attr('fill', b.color)
            .attr('font-size', '10px')
            .attr('font-family', 'monospace')
            .attr('font-weight', isCurrentBand ? 'bold' : 'normal')
            .text(b.name.split(' ')[0]);
        });

        // Current Active Beat Frequency Spectral Line
        const activeX = freqScale(beatHz);
        const beatPower = Math.min(95, 45 + (coherenceScore / 100) * 50);

        // Peak Gaussian spectral curve dynamically modulated by live FFT bins from GlobalAudioPersistentPlayer
        const liveSpectral = liveSpectralRef.current;
        const curvePoints: Array<{ f: number; p: number }> = [];

        for (let f = 0; f <= maxFreq; f += 0.25) {
          // Fundamental peak
          const dist1 = Math.abs(f - beatHz);
          const g1 = Math.exp(-Math.pow(dist1 / 1.2, 2)) * beatPower;

          // 2nd Harmonic peak
          const dist2 = Math.abs(f - beatHz * 2);
          const g2 = Math.exp(-Math.pow(dist2 / 1.8, 2)) * (beatPower * 0.35);

          // Schumann Resonance 7.83 Hz background peak
          const distS = Math.abs(f - 7.83);
          const gS = Math.exp(-Math.pow(distS / 1.0, 2)) * 32;

          let baseP = g1 + g2 + gS;

          // Dynamically blend live FFT bins from GlobalAudioPersistentPlayer
          if (liveSpectral && liveSpectral.isPlaying && liveSpectral.bins?.length) {
            const binIdx = Math.min(liveSpectral.bins.length - 1, Math.floor((f / maxFreq) * liveSpectral.bins.length));
            const liveBinPower = liveSpectral.bins[binIdx] * 78;
            baseP = baseP * 0.42 + liveBinPower * 0.58;
          }

          curvePoints.push({ f, p: Math.min(98, Math.max(0, baseP)) });
        }

        // Live Real-Time FFT Spectral Bars
        if (liveSpectral && liveSpectral.isPlaying && liveSpectral.bins?.length) {
          const binWidth = Math.max(3, (innerWidth / liveSpectral.bins.length) - 3);
          frameG.append('g')
            .attr('class', 'live-fft-bars')
            .selectAll('rect')
            .data(liveSpectral.bins)
            .enter()
            .append('rect')
            .attr('x', (_, i) => freqScale((i / liveSpectral.bins.length) * maxFreq))
            .attr('y', (d: number) => powerScale(Math.min(92, (d || 0) * 82)))
            .attr('width', binWidth)
            .attr('height', (d: number) => Math.max(0, innerHeight - powerScale(Math.min(92, (d || 0) * 82))))
            .attr('fill', BRAINWAVE_BANDS[waveBand].color)
            .attr('fill-opacity', 0.22)
            .attr('rx', 2);
        }

        const psdAreaGen = d3.area<any>()
          .x(d => freqScale(d.f))
          .y0(innerHeight)
          .y1(d => powerScale(d.p))
          .curve(d3.curveMonotoneX);

        frameG.append('path')
          .datum(curvePoints)
          .attr('d', psdAreaGen)
          .attr('fill', 'url(#gradBeatAreaFill)')
          .attr('stroke', BRAINWAVE_BANDS[waveBand].color)
          .attr('stroke-width', 2.2)
          .attr('filter', 'url(#d3GlowFilter)');

        // Vertical Indicator Marker
        frameG.append('line')
          .attr('x1', activeX).attr('x2', activeX)
          .attr('y1', 0).attr('y2', innerHeight)
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 1.8)
          .attr('stroke-dasharray', '3 3');

        frameG.append('circle')
          .attr('cx', activeX)
          .attr('cy', powerScale(beatPower))
          .attr('r', 5)
          .attr('fill', '#ffffff')
          .attr('stroke', BRAINWAVE_BANDS[waveBand].color)
          .attr('stroke-width', 2);
      }

      // 4. Time Domain / Frequency Axis at Bottom
      const xAxis = d3.axisBottom(xScale)
        .ticks(activeMode === 'spectrum' ? 10 : 8)
        .tickFormat(d => activeMode === 'spectrum' ? `${d} Гц` : `${(+d).toFixed(2)} с`);

      const axisG = frameG.append('g')
        .attr('transform', `translate(0, ${innerHeight})`)
        .call(xAxis);

      axisG.select('.domain').attr('stroke', 'rgba(255, 255, 255, 0.2)');
      axisG.selectAll('.tick line').attr('stroke', 'rgba(255, 255, 255, 0.15)');
      axisG.selectAll('.tick text')
        .attr('fill', '#94a3b8')
        .attr('font-size', '10px')
        .attr('font-family', 'monospace');

      animFrameIdRef.current = requestAnimationFrame(tick);
    };

    animFrameIdRef.current = requestAnimationFrame(tick);

    return () => {
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
    };
  }, [carrierHz, beatHz, waveBand, coherenceScore, activeMode, timeZoom]);

  const activeBandInfo = useMemo(() => BRAINWAVE_BANDS[waveBand], [waveBand]);

  return (
    <section 
      id="hemiSyncFrequencyVisualizerSection"
      ref={containerRef}
      className={`relative px-3 sm:px-6 py-6 max-w-7xl mx-auto text-slate-100 transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 bg-slate-950 p-6 overflow-y-auto max-w-none' : ''
      }`}
    >
      {/* Container Card */}
      <div className="relative rounded-2xl sm:rounded-3xl bg-slate-950/90 border border-slate-800 backdrop-blur-xl shadow-2xl p-4 sm:p-7 space-y-6 overflow-hidden">
        
        {/* Ambient Top Glow */}
        <div 
          className="absolute -top-32 -left-32 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-700"
          style={{ backgroundColor: activeBandInfo.color }}
        />
        <div 
          className="absolute -bottom-32 -right-32 w-80 h-80 rounded-full blur-3xl opacity-15 pointer-events-none transition-all duration-700"
          style={{ backgroundColor: '#38bdf8' }}
        />

        {/* --- HEADER BAR: TITLE, TELEMETRY & VIEW CONTROLS --- */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-700 text-sky-400 text-xs font-mono font-bold uppercase tracking-wider">
                <Radio className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
                <span>D3.js Hemi-Sync Спектрограф</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border bg-slate-900/80 text-emerald-400 border-emerald-500/40">
                Двусторонняя Фазовая Синхронизация
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-purple-950/60 border border-purple-500/30 text-purple-300">
                CoherenceFieldVisualizer Sync
              </span>

              {/* Real-time Global Audio Player Spectral Stream Badge */}
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono border transition ${
                isSpectralStreaming 
                  ? 'bg-emerald-950/80 border-emerald-500/50 text-emerald-300 shadow-sm shadow-emerald-950' 
                  : 'bg-slate-900/80 border-slate-800 text-slate-400'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isSpectralStreaming ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
                <span>FFT Поток: {isSpectralStreaming ? `LIVE (${lastSpectralCentroid} Гц · RMS ${(lastRmsLevel * 100).toFixed(0)}%)` : 'Синхронизирован'}</span>
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2 pt-1 break-words">
              <span>Спектральный Анализатор Бинауральных Частот Hemi-Sync</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
              D3-визуализация интерференционной огибающей бинаурального ритма между левым и правым слуховыми каналами, плотности мощности спектра и фазовой траектории Лиссажу.
            </p>
          </div>

          {/* Action Buttons: Sound, Zoom & Fullscreen */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 shrink-0">
            {/* Audio Tone Toggle */}
            <button
              onClick={toggleAudioTone}
              className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 border transition cursor-pointer ${
                isAudioToned
                  ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 shadow-md shadow-amber-500/20'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
              title="Воспроизвести бинауральный звук несущей и дельты прямо в визуализаторе"
            >
              {isAudioToned ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4" />}
              <span>{isAudioToned ? 'Звук: Вкл' : 'Звук: Выкл'}</span>
            </button>

            {/* Export Visualization Capture (PNG, GIF, SVG, WebM) */}
            <button
              onClick={() => setIsExportModalOpen(true)}
              className="px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 bg-gradient-to-r from-cyan-500/20 via-sky-500/20 to-amber-500/20 hover:from-cyan-500/30 hover:to-amber-500/30 border border-cyan-500/50 text-cyan-200 hover:text-white transition cursor-pointer shadow-md shadow-cyan-950/40"
              title="Экспортировать спектрограмму в PNG Ultra-HD, анимированный GIF или векторный SVG"
            >
              <Camera className="w-4 h-4 text-cyan-400" />
              <span>Экспорт Спектра</span>
            </button>

            {/* Jump to Coherence Field Visualizer */}
            <a
              href="#coherenceFieldVisualizerSection"
              className="px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 bg-sky-950/60 border border-sky-600/40 text-sky-300 hover:bg-sky-900/60 transition shadow-sm"
              title="Перейти к D3-полю частиц когерентности"
            >
              <span>Поле частиц</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            {/* Fullscreen Toggle */}
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
              title={isFullscreen ? 'Свернуть' : 'Развернуть на весь экран'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* --- 1. D3 VISUALIZATION MODE SWITCHER & REAL-TIME HUD READOUT --- */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 sm:gap-4">
          
          {/* Card 1: Active Beat Frequency (Delta f) */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Бинауральная Дельта (Δf):</span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase" style={{
                backgroundColor: `${activeBandInfo.color}20`,
                color: activeBandInfo.color
              }}>
                {waveBand}
              </span>
            </div>
            <div className="flex items-baseline justify-between pt-0.5">
              <div className="text-3xl font-black font-mono tracking-tight" style={{ color: activeBandInfo.color }}>
                {beatHz} <span className="text-xs text-slate-400 font-normal">Гц</span>
              </div>
              <div className="text-xs font-mono text-slate-400">
                Диапазон: {activeBandInfo.rangeHz[0]}–{activeBandInfo.rangeHz[1]} Гц
              </div>
            </div>
            <div className="text-[11px] text-slate-400 truncate mt-1">
              {activeBandInfo.stateDesc}
            </div>
          </div>

          {/* Card 2: Stereo Carrier Channels */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Стерео Каналы (L / R):</span>
              <span className="text-emerald-400 font-bold text-[10px]">100% ФАЗОВЫЙ ЗАМОК</span>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-0.5 text-xs font-mono">
              <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-sky-400">ЛЕВЫЙ (L)</div>
                <div className="text-sm font-bold text-white mt-0.5">{carrierHz} Гц</div>
              </div>
              <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-purple-400">ПРАВЫЙ (R)</div>
                <div className="text-sm font-bold text-white mt-0.5">{(carrierHz + beatHz).toFixed(2)} Гц</div>
              </div>
            </div>
          </div>

          {/* Card 3: Hemispheric Coherence Ratio */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Когерентность Полушарий:</span>
              <span className="text-emerald-400 font-bold">{coherenceScore}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden mt-2">
              <div 
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${coherenceScore}%`,
                  backgroundColor: activeBandInfo.color,
                  boxShadow: `0 0 10px ${activeBandInfo.color}`
                }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1">
              <span>Фазовый сдвиг:</span>
              <span className="text-white font-bold">{((beatHz / 10) * 12).toFixed(1)}°</span>
            </div>
          </div>

          {/* Card 4: Cognitive State Benefit */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-1 flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Эффект Нейромодуляции:</span>
              </span>
            </div>
            <div className="text-xs text-slate-200 leading-snug line-clamp-2 my-1">
              {activeBandInfo.cognitiveBenefit}
            </div>
            <div className="text-[10px] font-mono text-slate-400">
              Гармоника Шумана: <strong className="text-emerald-300">7.83 Гц (Земля)</strong>
            </div>
          </div>
        </div>

        {/* --- 2. D3 VISUALIZER STAGE & CANVAS --- */}
        <div className="relative rounded-2xl bg-slate-950 border border-slate-800/90 p-3 sm:p-4 overflow-hidden shadow-inner">
          
          {/* Visualizer Mode Tabs Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3 border-b border-slate-800/80 pb-2.5">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {[
                { id: 'composite' as VisualizerMode, label: 'Комплексный Анализ', desc: 'Волны L, R и огибающая биения' },
                { id: 'interference' as VisualizerMode, label: 'Интерференция & Пульс', desc: 'Чистая акустическая огибающая биения' },
                { id: 'spectrum' as VisualizerMode, label: 'Спектрограмма (PSD)', desc: 'Плотность мощности частот 0–50 Гц' },
                { id: 'lissajous' as VisualizerMode, label: 'Фаза Лиссажу', desc: 'Траектория фазовой корреляции полушарий' }
              ].map(m => (
                <button
                  key={m.id}
                  onClick={() => setActiveMode(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition cursor-pointer ${
                    activeMode === m.id
                      ? 'bg-slate-800 text-white border border-sky-400/50 shadow-md shadow-sky-950/40'
                      : 'bg-slate-900/60 text-slate-400 border border-slate-800/80 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                  title={m.desc}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Time Zoom Controls */}
            {activeMode !== 'spectrum' && activeMode !== 'lissajous' && (
              <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-xl border border-slate-800 text-[11px] font-mono text-slate-400">
                <span>Масштаб времени:</span>
                {[0.5, 1.0, 2.0].map(z => (
                  <button
                    key={z}
                    onClick={() => setTimeZoom(z)}
                    className={`px-1.5 py-0.5 rounded transition ${
                      timeZoom === z ? 'bg-sky-500/20 text-sky-300 font-bold' : 'hover:text-white'
                    }`}
                  >
                    {z}x
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* D3 SVG Canvas Container */}
          <div className="w-full overflow-x-auto flex justify-center">
            <svg
              ref={svgRef}
              viewBox="0 0 960 440"
              className="w-full h-auto max-h-[460px] select-none block"
            />
          </div>

          {/* Bottom Interactive Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80 text-xs font-mono text-slate-400 mt-2">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 rounded bg-sky-400"></span>
                <span>Левый слуховой канал ({carrierHz} Гц)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 rounded bg-purple-400"></span>
                <span>Правый слуховой канал ({(carrierHz + beatHz).toFixed(2)} Гц)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-1 rounded bg-amber-400 shadow-sm shadow-amber-400"></span>
                <span className="text-amber-300 font-bold">Огибающая Hemi-Sync ({beatHz} Гц)</span>
              </span>
            </div>

            <div className="text-[11px] text-slate-400">
              Ритм коры: <strong className="text-white uppercase">{waveBand}</strong> · 100% Phase-Locked
            </div>
          </div>
        </div>

        {/* --- 3. QUICK TUNING STRIP: BRAINWAVE PRESETS & SOLFEGGIO CARRIERS --- */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-1">
          
          {/* Left Column: Quick Brainwave Rhythm Selectors (8 Cols) */}
          <div className="lg:col-span-8 p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase text-white flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Быстрые Нейро-Ритмы Hemi-Sync (Brainwave Stages)</span>
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                Кликните для переключения биения
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { band: 'delta', hz: 2.0, name: 'Дельта', note: '2.0 Гц' },
                { band: 'theta', hz: 5.5, name: 'Тета', note: '5.5 Гц' },
                { band: 'alpha', hz: 7.83, name: 'Шуман', note: '7.83 Гц' },
                { band: 'alpha', hz: 10.5, name: 'Альфа', note: '10.5 Гц' },
                { band: 'gamma', hz: 40.0, name: 'Гамма', note: '40.0 Гц' }
              ].map(preset => {
                const info = BRAINWAVE_BANDS[preset.band as FrequencyBand];
                const isSelected = Math.abs(beatHz - preset.hz) < 0.2;
                return (
                  <button
                    key={preset.note}
                    onClick={() => handleSelectBeat(preset.hz)}
                    className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-slate-800 border-white shadow-lg ring-1 ring-white/50'
                        : 'bg-slate-950/80 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black font-mono text-white">{preset.name}</span>
                      <span 
                        className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                        style={{ backgroundColor: info.color, boxShadow: `0 0 8px ${info.color}` }}
                      />
                    </div>
                    <div className="text-[11px] font-mono font-bold mt-1" style={{ color: info.color }}>
                      {preset.note}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Solfeggio Carrier Frequencies (4 Cols) */}
          <div className="lg:col-span-4 p-4 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase text-white flex items-center gap-1.5">
                <Disc className="w-3.5 h-3.5 text-cyan-400" />
                <span>Несущая Частота (Carrier)</span>
              </span>
              <span className="text-xs font-mono text-cyan-300 font-bold">{carrierHz} Гц</span>
            </div>

            <select
              value={carrierHz}
              onChange={(e) => handleSelectCarrier(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-500/60 cursor-pointer"
            >
              {SOLFEGGIO_OPTIONS.map(c => (
                <option key={c.hz} value={c.hz}>
                  {c.name}
                </option>
              ))}
            </select>

            <div className="text-[10px] text-slate-400 leading-relaxed font-mono">
              Несущая частота подается в оба слуховых канала с математическим сдвигом Δf={beatHz} Гц, создавая точную стоячую волну в оливарных ядрах мозга.
            </div>
          </div>

        </div>

      </div>

      {/* Export Visualization Capture Modal */}
      <HemiSyncExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        svgElement={svgRef.current}
        carrierHz={carrierHz}
        beatHz={beatHz}
        waveBand={waveBand}
        coherenceScore={coherenceScore}
        activeMode={activeMode}
        bandColor={activeBandInfo.color}
      />
    </section>
  );
};
export default HemiSyncFrequencyVisualizer;
