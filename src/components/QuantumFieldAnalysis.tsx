import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as d3 from 'd3';
import { 
  Activity, Waves, Zap, Sparkles, Orbit, Radio, Headphones, 
  RotateCcw, ShieldCheck, Download, Play, Pause, Compass, 
  Flame, ChevronRight, Info, Award, BarChart2, Eye, Sliders, RefreshCw
} from 'lucide-react';
import { engine } from '../quantumbless';
import { 
  CoherenceSessionPoint, 
  CoherenceInputEvent, 
  RadarAxisMetric, 
  AnalysisViewMode, 
  NeuroSpectralBand 
} from '../types/quantumFieldAnalysis';

export const QuantumFieldAnalysis: React.FC = () => {
  // --- View Mode & Controls ---
  const [viewMode, setViewMode] = useState<AnalysisViewMode>('timeline');
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [userIntentFocus, setUserIntentFocus] = useState<number>(85); // 0 - 100%
  const [breathPacingMode, setBreathPacingMode] = useState<'5.5s' | '4-4-4' | '4-7-8'>('5.5s');
  const [breathPhase, setBreathPhase] = useState<'Вдох' | 'Задержка' | 'Выдох' | 'Пауза'>('Вдох');
  const [breathTimerProgress, setBreathTimerProgress] = useState<number>(0);

  // --- Tap Pad Synchrony State ---
  const [lastTapTime, setLastTapTime] = useState<number>(0);
  const [tapCadenceBpm, setTapCadenceBpm] = useState<number>(60);
  const [tapSyncScore, setTapSyncScore] = useState<number>(88);
  const [isTapPadActive, setIsTapPadActive] = useState<boolean>(false);

  // --- D3 SVG Container Refs ---
  const timelineSvgRef = useRef<SVGSVGElement | null>(null);
  const radarSvgRef = useRef<SVGSVGElement | null>(null);
  const attractorSvgRef = useRef<SVGSVGElement | null>(null);
  const spectralSvgRef = useRef<SVGSVGElement | null>(null);

  // Responsive container width tracking
  const [containerWidth, setContainerWidth] = useState<number>(() => typeof window !== 'undefined' ? window.innerWidth : 740);
  useEffect(() => {
    const handleResize = () => setContainerWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Tooltip state
  const [tooltipData, setTooltipData] = useState<{
    visible: boolean;
    x: number;
    y: number;
    point: CoherenceSessionPoint | null;
  }>({
    visible: false,
    x: 0,
    y: 0,
    point: null
  });

  // --- Real-time Session Points Stream ---
  // Seed with initial 24 historical points for a warm, live dashboard feel
  const [sessionPoints, setSessionPoints] = useState<CoherenceSessionPoint[]>(() => {
    const now = Date.now();
    const initial: CoherenceSessionPoint[] = [];
    const baseCoh = engine.state.stateVector?.coherence ?? 86;

    for (let i = 24; i >= 0; i--) {
      const ts = now - i * 2000;
      const d = new Date(ts);
      const timeLabel = `${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`;
      const noise = (Math.sin(i * 0.45) * 4) + (Math.cos(i * 0.8) * 3);
      const coh = Math.min(99.5, Math.max(68, baseCoh + noise - (i > 15 ? 6 : 0)));
      const entropy = +( Math.max(8, (100 - coh) * 0.85 + (Math.sin(i * 0.5) * 3)) ).toFixed(1);
      const stability = +( Math.min(100, Math.max(60, coh * 0.95 - entropy * 0.2)) ).toFixed(1);

      // Add a couple of sample input event badges in recent history
      let inputEvent: CoherenceInputEvent | undefined = undefined;
      if (i === 18) {
        inputEvent = {
          id: 'seed_1',
          type: 'preset',
          label: 'Калибровка: Alpha 10.5Hz',
          icon: '🎵',
          color: '#38bdf8',
          delta: 3.8,
          timestamp: ts
        };
      } else if (i === 8) {
        inputEvent = {
          id: 'seed_2',
          type: 'realign',
          label: 'Фазовый Замок',
          icon: '✨',
          color: '#10b981',
          delta: 6.2,
          timestamp: ts
        };
      }

      initial.push({
        timestamp: ts,
        timeLabel,
        coherence: +coh.toFixed(1),
        targetCoherence: 85,
        entropy,
        stability,
        phaseDeg: +(Math.max(1, (100 - coh) * 0.4)).toFixed(1),
        hemisphericBalance: +(50 + Math.sin(i * 0.3) * 3.5).toFixed(1),
        kineticFlux: +(65 + Math.cos(i * 0.4) * 12).toFixed(1),
        inputEvent
      });
    }

    return initial;
  });

  // Total session inputs counter
  const [totalInputsCount, setTotalInputsCount] = useState<number>(2);

  // Active Brainwave state
  const [activeBrainwave, setActiveBrainwave] = useState<{
    band: 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';
    beatHz: number;
    carrierHz: number;
  }>({
    band: 'alpha',
    beatHz: 10.5,
    carrierHz: 216
  });

  // --- Real-time Event Receiver for User Inputs from CoherenceFieldVisualizer & Engine ---
  useEffect(() => {
    const handleUserInput = (e: any) => {
      const detail: CoherenceInputEvent = e.detail;
      if (!detail) return;

      setTotalInputsCount(prev => prev + 1);

      setSessionPoints(prev => {
        const now = Date.now();
        const d = new Date(now);
        const timeLabel = `${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`;
        const lastPoint = prev[prev.length - 1];
        const prevCoh = lastPoint ? lastPoint.coherence : 88;

        // User input boosts coherence and reduces entropy
        const nextCoh = Math.min(99.8, Math.max(70, prevCoh + (detail.delta || 2.5)));
        const nextEntropy = +( Math.max(4.5, (100 - nextCoh) * 0.72) ).toFixed(1);
        const nextStability = +( Math.min(99.5, nextCoh * 0.98) ).toFixed(1);

        const newPoint: CoherenceSessionPoint = {
          timestamp: now,
          timeLabel,
          coherence: +nextCoh.toFixed(1),
          targetCoherence: 85,
          entropy: nextEntropy,
          stability: nextStability,
          phaseDeg: +( Math.max(0.5, (100 - nextCoh) * 0.35) ).toFixed(1),
          hemisphericBalance: 50.2,
          kineticFlux: 74.5,
          inputEvent: detail
        };

        const updated = [...prev, newPoint];
        if (updated.length > 50) updated.shift();
        return updated;
      });
    };

    const handleHemiSyncActivity = (e: any) => {
      if (e.detail) {
        setActiveBrainwave({
          band: e.detail.waveBand || 'alpha',
          beatHz: e.detail.beatHz || 10.5,
          carrierHz: e.detail.carrierHz || 216
        });
      }
    };

    window.addEventListener('quantum:userInputCoherence', handleUserInput);
    window.addEventListener('quantum:hemiSyncActivity', handleHemiSyncActivity);

    return () => {
      window.removeEventListener('quantum:userInputCoherence', handleUserInput);
      window.removeEventListener('quantum:hemiSyncActivity', handleHemiSyncActivity);
    };
  }, []);

  // --- Real-Time Stream Engine (Ticks every 1.5s when unpaused) ---
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setSessionPoints(prev => {
        const now = Date.now();
        const d = new Date(now);
        const timeLabel = `${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`;
        const lastPoint = prev[prev.length - 1];
        const currentCoh = lastPoint ? lastPoint.coherence : 88;

        // Gentle organic drift towards userIntentFocus with slight physiological wave fluctuation
        const drift = (userIntentFocus - currentCoh) * 0.08;
        const breathWave = Math.sin(now * 0.0015) * 1.8;
        const microNoise = (Math.random() - 0.5) * 0.9;
        const nextCoh = Math.min(99.6, Math.max(65, currentCoh + drift + breathWave + microNoise));

        const nextEntropy = +( Math.max(5.0, (100 - nextCoh) * 0.78 + Math.cos(now * 0.002) * 1.5) ).toFixed(1);
        const nextStability = +( Math.min(99.2, nextCoh * 0.96 - nextEntropy * 0.15) ).toFixed(1);
        const hemiBalance = +( 50 + Math.sin(now * 0.001) * 3.2 ).toFixed(1);

        const newPoint: CoherenceSessionPoint = {
          timestamp: now,
          timeLabel,
          coherence: +nextCoh.toFixed(1),
          targetCoherence: 85,
          entropy: nextEntropy,
          stability: nextStability,
          phaseDeg: +( Math.max(0.8, (100 - nextCoh) * 0.38) ).toFixed(1),
          hemisphericBalance: hemiBalance,
          kineticFlux: +( 68 + Math.cos(now * 0.0018) * 10 ).toFixed(1)
        };

        const updated = [...prev, newPoint];
        if (updated.length > 50) updated.shift();
        return updated;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [isPaused, userIntentFocus]);

  // --- Breath Pacing Cycle Engine ---
  useEffect(() => {
    const cycleDuration = breathPacingMode === '5.5s' ? 11000 : breathPacingMode === '4-4-4' ? 12000 : 19000;
    const interval = setInterval(() => {
      const now = Date.now();
      const progressInCycle = (now % cycleDuration) / cycleDuration;
      setBreathTimerProgress(progressInCycle);

      if (breathPacingMode === '5.5s') {
        setBreathPhase(progressInCycle < 0.5 ? 'Вдох' : 'Выдох');
      } else if (breathPacingMode === '4-4-4') {
        if (progressInCycle < 0.33) setBreathPhase('Вдох');
        else if (progressInCycle < 0.66) setBreathPhase('Задержка');
        else setBreathPhase('Выдох');
      } else {
        // 4-7-8
        if (progressInCycle < 0.21) setBreathPhase('Вдох');
        else if (progressInCycle < 0.58) setBreathPhase('Задержка');
        else setBreathPhase('Выдох');
      }
    }, 100);

    return () => clearInterval(interval);
  }, [breathPacingMode]);

  // --- User Tap Pulse Action (Rhythmic Tap Pad) ---
  const handleUserTapSync = () => {
    const now = Date.now();
    setIsTapPadActive(true);
    setTimeout(() => setIsTapPadActive(false), 200);

    let bpm = tapCadenceBpm;
    if (lastTapTime > 0) {
      const intervalMs = now - lastTapTime;
      if (intervalMs > 300 && intervalMs < 3000) {
        bpm = Math.round(60000 / intervalMs);
        setTapCadenceBpm(bpm);
        // Optimal coherence rhythm is ~6-10 breaths/taps per minute (~60 bpm or 0.1 Hz)
        const diffFromIdeal = Math.abs(bpm - 60);
        const score = Math.max(50, Math.min(100, 100 - diffFromIdeal * 1.5));
        setTapSyncScore(Math.round(score));
      }
    }
    setLastTapTime(now);

    // Audio chime
    try {
      engine.playTone(activeBrainwave.carrierHz, 0.45, 'sine');
    } catch {}

    // Add Quanta
    engine.addQuanta(3, 'Квантовый Такт Синхронизации Резонанса');

    // Trigger local user input event
    const inputEvt: CoherenceInputEvent = {
      id: `tap_${now}`,
      type: 'tap',
      label: `Такт Резонанса (${bpm} BPM)`,
      icon: '⚡',
      color: '#f59e0b',
      delta: +(Math.random() * 2.2 + 1.4).toFixed(1),
      timestamp: now
    };

    setTotalInputsCount(prev => prev + 1);

    setSessionPoints(prev => {
      const d = new Date(now);
      const timeLabel = `${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`;
      const lastPoint = prev[prev.length - 1];
      const prevCoh = lastPoint ? lastPoint.coherence : 88;
      const nextCoh = Math.min(99.8, prevCoh + inputEvt.delta);

      const newPoint: CoherenceSessionPoint = {
        timestamp: now,
        timeLabel,
        coherence: +nextCoh.toFixed(1),
        targetCoherence: 85,
        entropy: +(Math.max(4.0, (100 - nextCoh) * 0.7)).toFixed(1),
        stability: +(Math.min(99.5, nextCoh * 0.98)).toFixed(1),
        phaseDeg: +(Math.max(0.5, (100 - nextCoh) * 0.3)).toFixed(1),
        hemisphericBalance: 50.0,
        kineticFlux: 82.0,
        inputEvent: inputEvt
      };

      const updated = [...prev, newPoint];
      if (updated.length > 50) updated.shift();
      return updated;
    });
  };

  // --- Instant Sync Realign Action ---
  const handleInstantSyncPulse = () => {
    const now = Date.now();
    try {
      engine.playTone(528, 0.6, 'sine');
      setTimeout(() => engine.playTone(660, 0.65, 'sine'), 160);
      engine.addQuanta(15, 'Гармонический Фазовый Импульс D3');
      engine.triggerQuantumFlash();
    } catch {}

    const inputEvt: CoherenceInputEvent = {
      id: `realign_${now}`,
      type: 'realign',
      label: 'Фазовый Замок Резонанса (100%)',
      icon: '✨',
      color: '#10b981',
      delta: 6.5,
      timestamp: now
    };

    setTotalInputsCount(prev => prev + 1);

    setSessionPoints(prev => {
      const d = new Date(now);
      const timeLabel = `${d.getMinutes().toString().padStart(2, '0')}:${d.getSeconds().toString().padStart(2, '0')}`;
      const newPoint: CoherenceSessionPoint = {
        timestamp: now,
        timeLabel,
        coherence: 99.4,
        targetCoherence: 85,
        entropy: 4.8,
        stability: 99.1,
        phaseDeg: 0.6,
        hemisphericBalance: 50.1,
        kineticFlux: 88.0,
        inputEvent: inputEvt
      };

      const updated = [...prev, newPoint];
      if (updated.length > 50) updated.shift();
      return updated;
    });
  };

  // --- Statistical Summary Calculations ---
  const sessionStats = useMemo(() => {
    if (sessionPoints.length === 0) {
      return {
        avgCoherence: 88,
        peakCoherence: 95,
        minCoherence: 80,
        hyperCoherenceRatio: 75,
        currentCoherence: 88,
        entropyReduction: 38,
        stabilityIndex: 92
      };
    }

    const cohVals = sessionPoints.map(p => p.coherence);
    const sum = cohVals.reduce((acc, v) => acc + v, 0);
    const avg = +(sum / cohVals.length).toFixed(1);
    const peak = +Math.max(...cohVals).toFixed(1);
    const min = +Math.min(...cohVals).toFixed(1);
    const hyperCount = cohVals.filter(v => v >= 85).length;
    const hyperRatio = Math.round((hyperCount / cohVals.length) * 100);

    const firstEntropy = sessionPoints[0]?.entropy || 25;
    const lastEntropy = sessionPoints[sessionPoints.length - 1]?.entropy || 10;
    const entropyDrop = Math.max(0, Math.round(((firstEntropy - lastEntropy) / firstEntropy) * 100));

    const current = cohVals[cohVals.length - 1];

    return {
      avgCoherence: avg,
      peakCoherence: peak,
      minCoherence: min,
      hyperCoherenceRatio: hyperRatio,
      currentCoherence: current,
      entropyReduction: entropyDrop,
      stabilityIndex: Math.round(avg * 0.95 + hyperRatio * 0.05)
    };
  }, [sessionPoints]);

  // --- Radar Metrics Derived from Live State ---
  const radarMetrics: RadarAxisMetric[] = useMemo(() => {
    const current = sessionPoints[sessionPoints.length - 1];
    const coh = current ? current.coherence : 88;
    const entropyCtrl = current ? Math.max(10, Math.min(100, 100 - current.entropy * 1.5)) : 85;
    const hemiSym = current ? Math.max(20, Math.min(100, 100 - Math.abs(current.hemisphericBalance - 50) * 8)) : 94;
    const stability = current ? current.stability : 90;
    const harmonicResp = Math.min(100, Math.round(75 + totalInputsCount * 1.4));
    const focusMetric = userIntentFocus;

    return [
      {
        key: 'coherence',
        label: 'Фазовая Когерентность',
        shortLabel: 'Когерентность',
        value: Math.round(coh),
        description: 'Уровень синхронизации межполушарных стоячих волн'
      },
      {
        key: 'hemispheric',
        label: 'Билатеральная Симметрия',
        shortLabel: 'Симметрия',
        value: Math.round(hemiSym),
        description: 'Равновесие активности левого и правого полушарий'
      },
      {
        key: 'stability',
        label: 'Стабильность Резонанса',
        shortLabel: 'Стабильность',
        value: Math.round(stability),
        description: 'Устойчивость фазового замка во времени'
      },
      {
        key: 'entropy',
        label: 'Контроль Энтропии',
        shortLabel: 'Антиэнтропия',
        value: Math.round(entropyCtrl),
        description: 'Степень подавления хаотического шума поля'
      },
      {
        key: 'harmonic',
        label: 'Гармонический Отклик',
        shortLabel: 'Отклик',
        value: Math.round(harmonicResp),
        description: 'Чувствительность к вводам и импульсам оператора'
      },
      {
        key: 'focus',
        label: 'Фокус Намерения',
        shortLabel: 'Фокус',
        value: Math.round(focusMetric),
        description: 'Калибровка субъективного намерения оператора'
      }
    ];
  }, [sessionPoints, totalInputsCount, userIntentFocus]);

  // --- Spectral Neuro-Bands Matrix ---
  const spectralBands: NeuroSpectralBand[] = useMemo(() => {
    const isDelta = activeBrainwave.band === 'delta';
    const isTheta = activeBrainwave.band === 'theta';
    const isAlpha = activeBrainwave.band === 'alpha';
    const isBeta = activeBrainwave.band === 'beta';
    const isGamma = activeBrainwave.band === 'gamma';

    return [
      {
        band: 'delta',
        name: 'Дельта (Delta)',
        rangeHz: '0.5 - 4.0 Гц',
        power: isDelta ? 88 : 18,
        color: '#6366f1',
        meaning: 'Глубокая клеточная регенерация, соматический покой'
      },
      {
        band: 'theta',
        name: 'Тета (Theta Focus 10)',
        rangeHz: '4.0 - 8.0 Гц',
        power: isTheta ? 92 : 28,
        color: '#10b981',
        meaning: 'Пространство подсознания, озарения, глубокая медитация'
      },
      {
        band: 'alpha',
        name: 'Альфа (Alpha Resonance)',
        rangeHz: '8.0 - 13.0 Гц',
        power: isAlpha ? 96 : 38,
        color: '#38bdf8',
        meaning: 'Мост между мирами, спокойная бдительность, гармония полушарий'
      },
      {
        band: 'beta',
        name: 'Бета (Focused Beta)',
        rangeHz: '13.0 - 30.0 Гц',
        power: isBeta ? 85 : 22,
        color: '#f59e0b',
        meaning: 'Когнитивная фокусировка, аналитическое решение задач'
      },
      {
        band: 'gamma',
        name: 'Гамма (Super-Conscious)',
        rangeHz: '30.0 - 100 Гц',
        power: isGamma ? 94 : 26,
        color: '#d946ef',
        meaning: 'Квантовое схватывание гештальта, гипер-когерентность'
      }
    ];
  }, [activeBrainwave]);

  // =========================================================================
  // D3 VIEW 1: REAL-TIME TEMPORAL TIMELINE & INPUT EVENT GLYPHS (SVG)
  // =========================================================================
  useEffect(() => {
    if (viewMode !== 'timeline') return;
    const svgEl = timelineSvgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const width = svgEl.clientWidth || 740;
    const isMobile = width < 520;
    const height = 300;
    const margin = { top: 24, right: isMobile ? 12 : 36, bottom: 36, left: isMobile ? 38 : 48 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    if (sessionPoints.length < 2) return;

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Defs & Gradients
    const defs = svg.append('defs');

    // Area Gradient: Cyan to Emerald
    const areaGrad = defs.append('linearGradient')
      .attr('id', 'coherenceAreaGrad')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '0%').attr('y2', '100%');
    areaGrad.append('stop').attr('offset', '0%').attr('stop-color', '#38bdf8').attr('stop-opacity', 0.45);
    areaGrad.append('stop').attr('offset', '50%').attr('stop-color', '#10b981').attr('stop-opacity', 0.22);
    areaGrad.append('stop').attr('offset', '100%').attr('stop-color', '#0284c7').attr('stop-opacity', 0.0);

    // Line Gradient along X
    const lineGrad = defs.append('linearGradient')
      .attr('id', 'coherenceLineGrad')
      .attr('x1', '0%').attr('y1', '0%')
      .attr('x2', '100%').attr('y2', '0%');
    lineGrad.append('stop').attr('offset', '0%').attr('stop-color', '#06b6d4');
    lineGrad.append('stop').attr('offset', '60%').attr('stop-color', '#38bdf8');
    lineGrad.append('stop').attr('offset', '100%').attr('stop-color', '#10b981');

    // Glow Filter
    const filter = defs.append('filter').attr('id', 'glowEffect');
    filter.append('feGaussianBlur').attr('stdDeviation', '3.5').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Scales
    const [minDate, maxDate] = d3.extent(sessionPoints, (d: CoherenceSessionPoint) => new Date(d.timestamp));
    const xScale = d3.scaleTime()
      .domain([minDate || new Date(), maxDate || new Date()])
      .range([0, innerWidth]);

    const yScale = d3.scaleLinear()
      .domain([50, 100])
      .range([innerHeight, 0]);

    // Grid lines (horizontal)
    const yGridTicks = [60, 70, 80, 85, 90, 100];
    g.append('g')
      .attr('class', 'grid-lines')
      .selectAll('line')
      .data(yGridTicks)
      .enter()
      .append('line')
      .attr('x1', 0)
      .attr('x2', innerWidth)
      .attr('y1', d => yScale(d))
      .attr('y2', d => yScale(d))
      .attr('stroke', d => d === 85 ? 'rgba(56, 189, 248, 0.35)' : 'rgba(51, 65, 85, 0.4)')
      .attr('stroke-dasharray', d => d === 85 ? '4,4' : '2,4')
      .attr('stroke-width', d => d === 85 ? 1.5 : 1);

    // Hyper-Coherence Target threshold marker label (85%)
    g.append('text')
      .attr('x', innerWidth - 6)
      .attr('y', yScale(85) - 6)
      .attr('text-anchor', 'end')
      .attr('fill', '#38bdf8')
      .attr('font-size', isMobile ? '8.5px' : '10px')
      .attr('font-family', 'monospace')
      .text(isMobile ? '85% Порог' : 'Порог Гипер-Когерентности 85%');

    // D3 Area Generator
    const area = d3.area<CoherenceSessionPoint>()
      .x(d => xScale(new Date(d.timestamp)))
      .y0(innerHeight)
      .y1(d => yScale(d.coherence))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(sessionPoints)
      .attr('fill', 'url(#coherenceAreaGrad)')
      .attr('d', area);

    // D3 Line Generator
    const line = d3.line<CoherenceSessionPoint>()
      .x(d => xScale(new Date(d.timestamp)))
      .y(d => yScale(d.coherence))
      .curve(d3.curveMonotoneX);

    // Background Glow Line
    g.append('path')
      .datum(sessionPoints)
      .attr('fill', 'none')
      .attr('stroke', 'url(#coherenceLineGrad)')
      .attr('stroke-width', 4)
      .attr('filter', 'url(#glowEffect)')
      .attr('opacity', 0.6)
      .attr('d', line);

    // Main Sharp Line
    g.append('path')
      .datum(sessionPoints)
      .attr('fill', 'none')
      .attr('stroke', 'url(#coherenceLineGrad)')
      .attr('stroke-width', 2.5)
      .attr('d', line);

    // Y Axis labels
    g.append('g')
      .selectAll('text')
      .data(yGridTicks)
      .enter()
      .append('text')
      .attr('x', -8)
      .attr('y', d => yScale(d) + 3)
      .attr('text-anchor', 'end')
      .attr('fill', d => d === 85 ? '#38bdf8' : '#64748b')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .text(d => `${d}%`);

    // X Axis time labels
    const xTicks = xScale.ticks(6);
    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .selectAll('text')
      .data(xTicks)
      .enter()
      .append('text')
      .attr('x', d => xScale(d))
      .attr('y', 20)
      .attr('text-anchor', 'middle')
      .attr('fill', '#64748b')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .text(d => d3.timeFormat('%M:%S')(d));

    // Render D3 User Input Event Markers & Interactive Circles
    sessionPoints.forEach((point) => {
      const cx = xScale(new Date(point.timestamp));
      const cy = yScale(point.coherence);

      if (point.inputEvent) {
        const ev = point.inputEvent;
        // Event Outer Pulse Ring
        g.append('circle')
          .attr('cx', cx)
          .attr('cy', cy)
          .attr('r', 10)
          .attr('fill', 'none')
          .attr('stroke', ev.color || '#f59e0b')
          .attr('stroke-width', 1.5)
          .attr('opacity', 0.8)
          .attr('stroke-dasharray', '2,2');

        // Event Solid Center Dot
        const eventDot = g.append('circle')
          .attr('cx', cx)
          .attr('cy', cy)
          .attr('r', 5.5)
          .attr('fill', ev.color || '#f59e0b')
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 1.5)
          .attr('cursor', 'pointer');

        // Event Glyph Icon Label
        g.append('text')
          .attr('x', cx)
          .attr('y', cy - 14)
          .attr('text-anchor', 'middle')
          .attr('font-size', '12px')
          .attr('pointer-events', 'none')
          .text(ev.icon || '⚡');

        // Mouse hover interaction for event dot
        eventDot
          .on('mouseenter', (event) => {
            const rect = svgEl.getBoundingClientRect();
            setTooltipData({
              visible: true,
              x: event.clientX - rect.left,
              y: event.clientY - rect.top,
              point
            });
          })
          .on('mouseleave', () => {
            setTooltipData(prev => ({ ...prev, visible: false }));
          });
      }
    });

    // Current Live Head Dot (pulsing)
    const latest = sessionPoints[sessionPoints.length - 1];
    if (latest) {
      const headX = xScale(new Date(latest.timestamp));
      const headY = yScale(latest.coherence);

      g.append('circle')
        .attr('cx', headX)
        .attr('cy', headY)
        .attr('r', 8)
        .attr('fill', 'none')
        .attr('stroke', '#10b981')
        .attr('stroke-width', 2)
        .attr('opacity', 0.9);

      g.append('circle')
        .attr('cx', headX)
        .attr('cy', headY)
        .attr('r', 4.5)
        .attr('fill', '#ffffff')
        .attr('stroke', '#10b981')
        .attr('stroke-width', 2);
    }

  }, [viewMode, sessionPoints]);

  // =========================================================================
  // D3 VIEW 2: MULTI-DIMENSIONAL SPIDER / RADAR CHART (SVG)
  // =========================================================================
  useEffect(() => {
    if (viewMode !== 'radar') return;
    const svgEl = radarSvgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const width = svgEl.clientWidth || 540;
    const height = 320;
    const isMobile = width < 500;
    const radius = isMobile ? Math.min(width, height) / 2 - 58 : Math.min(width, height) / 2 - 42;
    const centerX = width / 2;
    const centerY = height / 2;

    const g = svg.append('g')
      .attr('transform', `translate(${centerX},${centerY})`);

    const axesCount = radarMetrics.length;
    const angleSlice = (Math.PI * 2) / axesCount;

    // Concentric Circular / Hexagonal Grid Levels (20%, 40%, 60%, 80%, 100%)
    const levels = [0.2, 0.4, 0.6, 0.8, 1.0];
    levels.forEach(level => {
      const levelRadius = radius * level;
      const levelPoints: [number, number][] = [];

      for (let i = 0; i < axesCount; i++) {
        const a = i * angleSlice - Math.PI / 2;
        levelPoints.push([Math.cos(a) * levelRadius, Math.sin(a) * levelRadius]);
      }

      g.append('polygon')
        .attr('points', levelPoints.map(p => p.join(',')).join(' '))
        .attr('fill', level === 1.0 ? 'rgba(15, 23, 42, 0.6)' : 'none')
        .attr('stroke', level === 0.8 ? 'rgba(56, 189, 248, 0.4)' : 'rgba(51, 65, 85, 0.5)')
        .attr('stroke-width', level === 0.8 ? 1.5 : 1)
        .attr('stroke-dasharray', level === 0.8 ? '4,4' : 'none');

      // Level Label
      g.append('text')
        .attr('x', 4)
        .attr('y', -levelRadius + 2)
        .attr('fill', level === 0.8 ? '#38bdf8' : '#64748b')
        .attr('font-size', '9px')
        .attr('font-family', 'monospace')
        .text(`${Math.round(level * 100)}%`);
    });

    // Radial Axis Spokes & Outer Labels
    radarMetrics.forEach((metric, i) => {
      const a = i * angleSlice - Math.PI / 2;
      const spokeX = Math.cos(a) * radius;
      const spokeY = Math.sin(a) * radius;

      // Spoke line
      g.append('line')
        .attr('x1', 0).attr('y1', 0)
        .attr('x2', spokeX).attr('y2', spokeY)
        .attr('stroke', 'rgba(71, 85, 105, 0.5)')
        .attr('stroke-width', 1.2);

      // Label position with offset
      const labelDist = radius + (isMobile ? 15 : 22);
      const labelX = Math.cos(a) * labelDist;
      const labelY = Math.sin(a) * labelDist;

      const textAnchor = Math.abs(labelX) < 10 ? 'middle' : labelX > 0 ? 'start' : 'end';

      const labelG = g.append('g')
        .attr('transform', `translate(${labelX},${labelY})`);

      labelG.append('text')
        .attr('text-anchor', textAnchor)
        .attr('fill', '#ffffff')
        .attr('font-size', isMobile ? '9.5px' : '11px')
        .attr('font-weight', 'bold')
        .text(metric.shortLabel);

      labelG.append('text')
        .attr('y', isMobile ? 10 : 12)
        .attr('text-anchor', textAnchor)
        .attr('fill', '#38bdf8')
        .attr('font-size', isMobile ? '8.5px' : '10px')
        .attr('font-family', 'monospace')
        .text(`${metric.value}%`);
    });

    // Draw Radar Value Polygon
    const valuePoints: [number, number][] = radarMetrics.map((m, i) => {
      const a = i * angleSlice - Math.PI / 2;
      const r = radius * (m.value / 100);
      return [Math.cos(a) * r, Math.sin(a) * r];
    });

    // Polygon Area
    g.append('polygon')
      .attr('points', valuePoints.map(p => p.join(',')).join(' '))
      .attr('fill', 'rgba(56, 189, 248, 0.28)')
      .attr('stroke', '#38bdf8')
      .attr('stroke-width', 2.2);

    // Glowing Vertex Nodes
    valuePoints.forEach(([vx, vy], i) => {
      g.append('circle')
        .attr('cx', vx)
        .attr('cy', vy)
        .attr('r', 5)
        .attr('fill', '#10b981')
        .attr('stroke', '#ffffff')
        .attr('stroke-width', 1.5)
        .attr('title', `${radarMetrics[i].label}: ${radarMetrics[i].value}%`);
    });

    // Center Core Singularity
    g.append('circle')
      .attr('cx', 0)
      .attr('cy', 0)
      .attr('r', 4)
      .attr('fill', '#ffffff');

  }, [viewMode, radarMetrics]);

  // =========================================================================
  // D3 VIEW 3: 2D PHASE SPACE ATTRACTOR & LIMIT CYCLES (SVG)
  // =========================================================================
  useEffect(() => {
    if (viewMode !== 'attractor') return;
    const svgEl = attractorSvgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const width = svgEl.clientWidth || 540;
    const height = 320;
    const margin = 36;
    const innerW = width - margin * 2;
    const innerH = height - margin * 2;
    const centerX = width / 2;
    const centerY = height / 2;

    const g = svg.append('g');

    // Axes lines
    g.append('line')
      .attr('x1', margin).attr('y1', centerY)
      .attr('x2', width - margin).attr('y2', centerY)
      .attr('stroke', 'rgba(71, 85, 105, 0.4)')
      .attr('stroke-dasharray', '2,4');

    g.append('line')
      .attr('x1', centerX).attr('y1', margin)
      .attr('x2', centerX).attr('y2', height - margin)
      .attr('stroke', 'rgba(71, 85, 105, 0.4)')
      .attr('stroke-dasharray', '2,4');

    g.append('text')
      .attr('x', width - margin - 4)
      .attr('y', centerY - 6)
      .attr('text-anchor', 'end')
      .attr('fill', '#64748b')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .text('Когерентность C(t)');

    g.append('text')
      .attr('x', centerX + 8)
      .attr('y', margin + 12)
      .attr('fill', '#64748b')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .text('Скорость dC/dt');

    // Ideal Limit Cycle Ellipse (Optimal 0.1Hz Coherent Attractor Ring)
    g.append('ellipse')
      .attr('cx', centerX)
      .attr('cy', centerY)
      .attr('rx', Math.min(innerW, innerH) * 0.38)
      .attr('ry', Math.min(innerW, innerH) * 0.26)
      .attr('fill', 'rgba(16, 185, 129, 0.05)')
      .attr('stroke', 'rgba(16, 185, 129, 0.4)')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '4,4');

    g.append('text')
      .attr('x', centerX)
      .attr('y', centerY - Math.min(innerW, innerH) * 0.28)
      .attr('text-anchor', 'middle')
      .attr('fill', '#10b981')
      .attr('font-size', '9px')
      .attr('font-family', 'monospace')
      .text('Аттрактор Предельного Цикла');

    // Build Attractor Points (C(t) vs delta C(t))
    const attractorPoints: [number, number][] = [];
    const scaleX = d3.scaleLinear().domain([60, 100]).range([margin + 20, width - margin - 20]);
    const scaleY = d3.scaleLinear().domain([-8, 8]).range([height - margin - 20, margin + 20]);

    for (let i = 1; i < sessionPoints.length; i++) {
      const p1 = sessionPoints[i - 1];
      const p2 = sessionPoints[i];
      const dC = p2.coherence - p1.coherence;
      attractorPoints.push([scaleX(p2.coherence), scaleY(dC)]);
    }

    if (attractorPoints.length > 1) {
      // Trajectory Path
      const attractorLine = d3.line<[number, number]>()
        .x(d => d[0])
        .y(d => d[1])
        .curve(d3.curveBasis);

      g.append('path')
        .datum(attractorPoints)
        .attr('fill', 'none')
        .attr('stroke', '#38bdf8')
        .attr('stroke-width', 2)
        .attr('opacity', 0.85);

      // Trajectory Nodes
      attractorPoints.forEach(([x, y], idx) => {
        const isLatest = idx === attractorPoints.length - 1;
        const pt = sessionPoints[idx + 1];

        if (pt?.inputEvent) {
          g.append('circle')
            .attr('cx', x).attr('cy', y)
            .attr('r', 6)
            .attr('fill', pt.inputEvent.color || '#f59e0b')
            .attr('stroke', '#ffffff')
            .attr('stroke-width', 1.5);
        } else if (isLatest) {
          g.append('circle')
            .attr('cx', x).attr('cy', y)
            .attr('r', 7)
            .attr('fill', '#10b981')
            .attr('stroke', '#ffffff')
            .attr('stroke-width', 2);
        } else if (idx % 2 === 0) {
          g.append('circle')
            .attr('cx', x).attr('cy', y)
            .attr('r', 2.5)
            .attr('fill', '#0284c7')
            .attr('opacity', 0.6);
        }
      });
    }

  }, [viewMode, sessionPoints]);

  // =========================================================================
  // D3 VIEW 4: NEURO-SPECTRAL FFT BANDS MATRIX (SVG)
  // =========================================================================
  useEffect(() => {
    if (viewMode !== 'spectral') return;
    const svgEl = spectralSvgRef.current;
    if (!svgEl) return;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const width = svgEl.clientWidth || 540;
    const isMobile = width < 480;
    const height = 320;
    const margin = { top: 25, right: isMobile ? 12 : 30, bottom: 40, left: isMobile ? 72 : 120 };
    const innerW = Math.max(100, width - margin.left - margin.right);
    const innerH = height - margin.top - margin.bottom;

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const yScale = d3.scaleBand()
      .domain(spectralBands.map(d => d.name))
      .range([0, innerH])
      .padding(0.28);

    const xScale = d3.scaleLinear()
      .domain([0, 100])
      .range([0, innerW]);

    // Bars
    spectralBands.forEach((band) => {
      const y = yScale(band.name) || 0;
      const barH = yScale.bandwidth();
      const barW = xScale(band.power);

      // Background rail
      g.append('rect')
        .attr('x', 0)
        .attr('y', y)
        .attr('width', innerW)
        .attr('height', barH)
        .attr('rx', 6)
        .attr('fill', 'rgba(15, 23, 42, 0.8)')
        .attr('stroke', 'rgba(51, 65, 85, 0.4)');

      // Value bar
      g.append('rect')
        .attr('x', 0)
        .attr('y', y)
        .attr('width', barW)
        .attr('height', barH)
        .attr('rx', 6)
        .attr('fill', band.color)
        .attr('opacity', 0.9);

      // Percentage label inside or at end of bar
      g.append('text')
        .attr('x', Math.max(8, barW - 6))
        .attr('y', y + barH / 2 + 4)
        .attr('text-anchor', barW > 38 ? 'end' : 'start')
        .attr('fill', '#ffffff')
        .attr('font-size', isMobile ? '10px' : '11px')
        .attr('font-weight', 'bold')
        .attr('font-family', 'monospace')
        .text(`${band.power}%`);

      // Band range tag (only if enough width)
      if (!isMobile || innerW > 160) {
        g.append('text')
          .attr('x', innerW + 6)
          .attr('y', y + barH / 2 + 3)
          .attr('fill', '#94a3b8')
          .attr('font-size', isMobile ? '8.5px' : '10px')
          .attr('font-family', 'monospace')
          .text(band.rangeHz);
      }
    });

    // Y Axis Band Names
    g.append('g')
      .selectAll('text')
      .data(spectralBands)
      .enter()
      .append('text')
      .attr('x', -8)
      .attr('y', d => (yScale(d.name) || 0) + yScale.bandwidth() / 2 + 4)
      .attr('text-anchor', 'end')
      .attr('fill', '#ffffff')
      .attr('font-size', isMobile ? '10px' : '11px')
      .attr('font-weight', 'bold')
      .text(d => isMobile ? d.name.split(' ')[0] : d.name.split(' ')[0]);

    // X Axis Power Scale
    const xTicks = [0, 25, 50, 75, 100];
    g.append('g')
      .attr('transform', `translate(0,${innerH})`)
      .selectAll('text')
      .data(xTicks)
      .enter()
      .append('text')
      .attr('x', d => xScale(d))
      .attr('y', 18)
      .attr('text-anchor', 'middle')
      .attr('fill', '#64748b')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace')
      .text(d => `${d}%`);

  }, [viewMode, spectralBands]);

  // --- Export Session Data ---
  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(sessionPoints, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `quantum_field_analysis_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    engine.toast('Экспорт данных текущей сессии когерентности выполнен');
  };

  // --- Clear / Reset Session ---
  const handleResetSession = () => {
    setSessionPoints([]);
    setTotalInputsCount(0);
    engine.toast('Сессия анализа квантового поля сброшена');
  };

  return (
    <section className="relative px-3 sm:px-6 py-4 sm:py-6 max-w-7xl mx-auto text-slate-100">
      
      {/* Container Card */}
      <div className="relative rounded-2xl sm:rounded-3xl bg-slate-950/80 border border-cyan-500/30 backdrop-blur-xl shadow-2xl shadow-cyan-950/40 p-4 sm:p-7 overflow-hidden space-y-5 sm:space-y-6">
        
        {/* Ambient Top Glow */}
        <div className="absolute -top-24 left-1/3 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

        {/* --- 1. HEADER & METRICS BAR --- */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-800/80">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 shadow-md shadow-cyan-500/20 flex-shrink-0">
                <BarChart2 className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
              </div>
              <h2 className="text-lg sm:text-2xl font-black text-white tracking-tight flex items-center gap-2 flex-wrap">
                <span>Анализ Квантового Поля (D3 Analysis)</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 font-bold uppercase">
                  Real-Time Engine
                </span>
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Математическая визуализация фазовой когерентности и нейродинамического отклика на действия оператора в текущей сессии.
            </p>
          </div>

          {/* Quick Metrics Badges */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs font-mono">
            {/* Live Indicator */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-slate-900 border border-slate-800">
              <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-400' : 'bg-emerald-400 animate-ping'}`} />
              <span className="text-slate-300 font-semibold">{isPaused ? 'Пауза' : 'Поток 1.5с'}</span>
            </div>

            {/* Current Coherence */}
            <div className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-cyan-950/50 border border-cyan-500/40 text-cyan-300 font-bold">
              <span>Когерентность: </span>
              <span className="text-white text-xs sm:text-sm">{sessionStats.currentCoherence}%</span>
            </div>

            {/* Total Inputs */}
            <div className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
              <span className="text-slate-400">Вводов: </span>
              <span className="text-amber-400 font-bold">{totalInputsCount}</span>
            </div>

            {/* Entropy Drop */}
            <div className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 font-bold">
              <span>ΔS: </span>
              <span className="text-white">-{sessionStats.entropyReduction}%</span>
            </div>
          </div>
        </div>

        {/* --- 2. VIEW SWITCHER & TOOLBAR --- */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          
          {/* View Mode Tabs (Touch-scrollable on mobile) */}
          <div className="flex items-center gap-1 sm:gap-1.5 bg-slate-900/90 p-1 rounded-2xl border border-slate-800 max-w-full overflow-x-auto scrollbar-none py-1">
            <button
              onClick={() => setViewMode('timeline')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'timeline'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Временной Спектр (SVG)</span>
              <span className="sm:hidden">Таймлайн</span>
            </button>

            <button
              onClick={() => setViewMode('radar')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'radar'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Orbit className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Многомерный Радар Поля</span>
              <span className="sm:hidden">Радар</span>
            </button>

            <button
              onClick={() => setViewMode('attractor')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'attractor'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Фазовый Аттрактор (Phase Space)</span>
              <span className="sm:hidden">Аттрактор</span>
            </button>

            <button
              onClick={() => setViewMode('spectral')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 ${
                viewMode === 'spectral'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Waves className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Спектральная Плотность FFT</span>
              <span className="sm:hidden">FFT Спектр</span>
            </button>
          </div>

          {/* Action Buttons: Pause, Reset, Export */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              title={isPaused ? 'Возобновить сбор данных' : 'Поставить поток на паузу'}
            >
              {isPaused ? <Play className="w-3.5 h-3.5 text-emerald-400" /> : <Pause className="w-3.5 h-3.5 text-amber-400" />}
              <span>{isPaused ? 'Старт' : 'Пауза'}</span>
            </button>

            <button
              onClick={handleResetSession}
              className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition cursor-pointer"
              title="Сбросить историю сессии"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={handleExportData}
              className="px-2.5 py-1.5 rounded-xl bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-800/60 text-cyan-300 transition flex items-center gap-1 cursor-pointer font-mono whitespace-nowrap"
              title="Экспорт точек в JSON"
            >
              <Download className="w-3.5 h-3.5" />
              <span>JSON</span>
            </button>
          </div>
        </div>

        {/* --- 3. D3 VISUALIZATION STAGE CONTAINER --- */}
        <div className="relative w-full rounded-2xl bg-slate-950/90 border border-slate-800/80 p-4 min-h-[340px] flex items-center justify-center overflow-hidden">
          
          {/* VIEW 1: TIMELINE SVG */}
          {viewMode === 'timeline' && (
            <div className="w-full relative">
              <svg 
                ref={timelineSvgRef} 
                className="w-full h-[300px] overflow-visible select-none block"
              />

              {/* D3 Tooltip Overlay */}
              {tooltipData.visible && tooltipData.point && (
                <div 
                  className="absolute z-20 pointer-events-none p-2.5 rounded-xl bg-slate-900 border border-cyan-500/50 shadow-xl text-xs font-mono transform -translate-x-1/2 -translate-y-full -mt-2 space-y-1"
                  style={{ left: `${tooltipData.x}px`, top: `${tooltipData.y}px` }}
                >
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <span>{tooltipData.point.inputEvent?.icon || '●'}</span>
                    <span>{tooltipData.point.inputEvent?.label || 'Замер Когерентности'}</span>
                  </div>
                  <div className="text-[11px] text-cyan-300">
                    Когерентность: <span className="font-bold text-white">{tooltipData.point.coherence}%</span>
                  </div>
                  {tooltipData.point.inputEvent?.delta && (
                    <div className="text-[10px] text-emerald-400">
                      Отклик: +{tooltipData.point.inputEvent.delta}%
                    </div>
                  )}
                  <div className="text-[10px] text-slate-400">
                    Время: {tooltipData.point.timeLabel} • Энтропия: {tooltipData.point.entropy}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 2: RADAR SVG */}
          {viewMode === 'radar' && (
            <div className="w-full flex items-center justify-center overflow-hidden">
              <svg 
                ref={radarSvgRef} 
                className="w-full max-w-[540px] h-[260px] sm:h-[320px] select-none block"
              />
            </div>
          )}

          {/* VIEW 3: ATTRACTOR SVG */}
          {viewMode === 'attractor' && (
            <div className="w-full flex items-center justify-center overflow-hidden">
              <svg 
                ref={attractorSvgRef} 
                className="w-full max-w-[540px] h-[260px] sm:h-[320px] select-none block"
              />
            </div>
          )}

          {/* VIEW 4: SPECTRAL FFT SVG */}
          {viewMode === 'spectral' && (
            <div className="w-full flex items-center justify-center overflow-hidden">
              <svg 
                ref={spectralSvgRef} 
                className="w-full max-w-[540px] h-[260px] sm:h-[320px] select-none block"
              />
            </div>
          )}
        </div>

        {/* --- 4. CURRENT SESSION INTERACTIVE INPUT CONSOLE --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4 pt-2">
          
          {/* INPUT 1: RHYTHMIC COHERENCE TAP PAD */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">Квантовый Такт Синхронизации</span>
                </span>
                <span className="text-[10px] font-mono text-amber-300 font-bold shrink-0 ml-1">
                  {tapCadenceBpm} BPM
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Ритмично нажимайте в такт дыханию или пульсу для выравнивания кардио-нейрального резонанса.
              </p>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <button
                onClick={handleUserTapSync}
                className={`flex-1 min-w-0 py-3 px-3 sm:px-4 rounded-xl font-bold font-mono text-[11px] sm:text-xs transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 sm:gap-2 shadow-lg ${
                  isTapPadActive
                    ? 'bg-amber-400 text-slate-950 scale-95 shadow-amber-400/50'
                    : 'bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-500/40 text-amber-300 hover:bg-amber-500/30 shadow-amber-950/40'
                }`}
              >
                <Flame className={`w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 ${isTapPadActive ? 'animate-bounce' : ''}`} />
                <span className="truncate">Нажать Такт</span>
              </button>

              <div className="text-center px-2 shrink-0">
                <div className="text-xs font-bold font-mono text-emerald-400">{tapSyncScore}%</div>
                <div className="text-[9px] font-mono text-slate-500">Синхрон</div>
              </div>
            </div>
          </div>

          {/* INPUT 2: RESONANCE INTENT DIAL */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate">Фокус Намерения Оператора</span>
                </span>
                <span className="text-xs font-mono text-cyan-300 font-bold shrink-0 ml-1">
                  {userIntentFocus}%
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Калибровка ментального намерения смещает центральную точку притяжения аттрактора.
              </p>
            </div>

            <div className="space-y-2">
              <input
                type="range"
                min="50"
                max="100"
                value={userIntentFocus}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setUserIntentFocus(val);
                }}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>Мягкий фокус (50%)</span>
                <span>Гипер-захват (100%)</span>
              </div>
            </div>
          </div>

          {/* INPUT 3: PACED BREATHING RHYTHM GUIDE & INSTANT SYNC */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Waves className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">Ритм: {breathPhase}</span>
                </span>
                <span className="text-[10px] font-mono text-emerald-300 font-bold shrink-0 ml-1">
                  {breathPacingMode}
                </span>
              </div>
              
              {/* Breath Animated Progress Bar */}
              <div className="relative w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-teal-400 to-emerald-400 transition-all duration-100"
                  style={{ width: `${breathTimerProgress * 100}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              {(['5.5s', '4-4-4', '4-7-8'] as const).map(mode => (
                <button
                  key={mode}
                  onClick={() => setBreathPacingMode(mode)}
                  className={`flex-1 min-w-0 py-1.5 rounded-lg text-[10px] font-mono transition cursor-pointer text-center ${
                    breathPacingMode === mode
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {mode}
                </button>
              ))}

              <button
                onClick={handleInstantSyncPulse}
                className="px-2 sm:px-2.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-[10px] font-mono font-bold transition cursor-pointer flex items-center gap-1 shrink-0"
                title="Мгновенный фазовый замок"
              >
                <Sparkles className="w-3 h-3 text-emerald-400" />
                <span>Замок</span>
              </button>
            </div>
          </div>

        </div>

        {/* --- 5. AI NEURO-ANALYTIC SYNTHESIS CARD --- */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs font-mono space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2">
            <span className="text-slate-400 uppercase tracking-wider flex items-center gap-1.5 font-bold">
              <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Нейродинамический Отчёт Сессии:</span>
            </span>
            <span className="text-slate-500 text-[10px] truncate">
              Диапазон: {activeBrainwave.band.toUpperCase()} ({activeBrainwave.beatHz} Гц)
            </span>
          </div>

          <p className="text-slate-300 leading-relaxed font-sans text-xs break-words">
            Сессия демонстрирует <strong className="text-white">устойчивую фазовую синхронизацию</strong> со средним значением когерентности <strong className="text-cyan-300">{sessionStats.avgCoherence}%</strong> (пик: {sessionStats.peakCoherence}%). На основе <strong className="text-amber-300">{totalInputsCount} вводов оператора</strong> зафиксировано падение энтропии поля на <strong className="text-emerald-300">-{sessionStats.entropyReduction}%</strong>. Фазовый аттрактор сходится к чистому предельному циклу в полосе Альфа/Тета. Рекомендуется удерживать частоту дыхания в окрестности 5.5 сек для максимального биорезонансного замка.
          </p>
        </div>

      </div>
    </section>
  );
};
export default QuantumFieldAnalysis;
