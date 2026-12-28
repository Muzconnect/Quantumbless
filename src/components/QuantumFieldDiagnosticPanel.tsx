import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Activity, Gauge, Sparkles, Layers, Zap, CheckCircle2, 
  AlertTriangle, RotateCcw, Copy, Check, ChevronDown, ChevronUp,
  Cpu, Waves, Compass, ArrowUpRight, BarChart3, Sliders, ShieldCheck,
  Bell, Eye, Volume2, Award, Radio
} from 'lucide-react';
import { BrainwaveBand } from './QuantumFieldResonator';
import { QuantumFieldTopology } from './QuantumFieldParticleSystem3D';
import { 
  CoherenceAlertConfig, 
  COHERENCE_THRESHOLDS, 
  CoherenceThresholdInfo 
} from './QuantumFieldCoherenceAlert';

export type ParticleDensityTier = 'sparse' | 'standard' | 'dense' | 'ultra';

export interface DensityTierConfig {
  tier: ParticleDensityTier;
  label: string;
  count: number;
  volumetricDensity: number; // quanta / dm³
  gpuLoadEstimate: string;
  description: string;
}

export const DENSITY_TIERS: Record<ParticleDensityTier, DensityTierConfig> = {
  sparse: {
    tier: 'sparse',
    label: 'Разреженное',
    count: 1400,
    volumetricDensity: 48.2,
    gpuLoadEstimate: 'Эконом (12% GPU)',
    description: 'Минимальное квантовое трение, высокий отклик для мобильных чипов'
  },
  standard: {
    tier: 'standard',
    label: 'Стандартное',
    count: 2400,
    volumetricDensity: 82.8,
    gpuLoadEstimate: 'Оптимально (28% GPU)',
    description: 'Гармоничный баланс визуальной плотности и квантового резонанса'
  },
  dense: {
    tier: 'dense',
    label: 'Насыщенное',
    count: 3600,
    volumetricDensity: 124.1,
    gpuLoadEstimate: 'Высокое (54% GPU)',
    description: 'Плотный тороидальный вихрь с чётким разделением полушарных потоков'
  },
  ultra: {
    tier: 'ultra',
    label: 'Сверхпроводящее',
    count: 5000,
    volumetricDensity: 172.4,
    gpuLoadEstimate: 'Максимум (82% GPU)',
    description: 'Квантовая сверхпроводимость: предельная детализация сингулярности'
  }
};

export interface QuantumFieldDiagnosticPanelProps {
  effectivePitch: number;
  effectiveRoll: number;
  rawYaw: number;
  jitter: number;
  stillnessCoherence: number;
  hemisphericCoherence: number;
  binauralHz: number;
  currentBand: BrainwaveBand;
  selectedDensity: ParticleDensityTier;
  onSelectDensity: (tier: ParticleDensityTier) => void;
  topology?: QuantumFieldTopology;
  onSelectTopology?: (topology: QuantumFieldTopology) => void;
  onCalibrateZeroPoint?: () => void;
  onPurgeField?: () => void;
  onCoherenceScoreChange?: (score: number) => void;
  alertConfig?: CoherenceAlertConfig;
  onUpdateAlertConfig?: (config: CoherenceAlertConfig) => void;
  onTriggerTestAlert?: () => void;
  activeThreshold?: number | null;
  className?: string;
}

export const QuantumFieldDiagnosticPanel: React.FC<QuantumFieldDiagnosticPanelProps> = ({
  effectivePitch,
  effectiveRoll,
  rawYaw,
  jitter,
  stillnessCoherence,
  hemisphericCoherence,
  binauralHz,
  currentBand,
  selectedDensity,
  onSelectDensity,
  topology = 'torus',
  onSelectTopology,
  onCalibrateZeroPoint,
  onPurgeField,
  onCoherenceScoreChange,
  alertConfig,
  onUpdateAlertConfig,
  onTriggerTestAlert,
  activeThreshold,
  className = ''
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [copiedReport, setCopiedReport] = useState(false);
  const [isAutoOptimizing, setIsAutoOptimizing] = useState(false);

  // Real-time Motion Physics Tracking
  const lastStateRef = useRef({
    pitch: effectivePitch,
    roll: effectiveRoll,
    yaw: rawYaw,
    time: performance.now()
  });

  const [angularVelocity, setAngularVelocity] = useState(0); // °/s
  const [motionSmoothness, setMotionSmoothness] = useState(94); // 0 - 100%
  const [coherenceScore, setCoherenceScore] = useState(91); // 0 - 100%
  const [historyScores, setHistoryScores] = useState<number[]>([88, 89, 90, 91, 92, 91, 93, 90, 92, 94]);

  // Track dynamic 3D motion velocity and compute real-time Coherence Score
  useEffect(() => {
    const now = performance.now();
    const dt = Math.max(0.016, (now - lastStateRef.current.time) / 1000); // in seconds

    const dPitch = effectivePitch - lastStateRef.current.pitch;
    const dRoll = effectiveRoll - lastStateRef.current.roll;
    
    // Yaw wrap-around delta
    let dYaw = Math.abs(rawYaw - lastStateRef.current.yaw);
    if (dYaw > 180) dYaw = 360 - dYaw;

    // 3D Angular displacement in degrees
    const angularDisplacement = Math.sqrt(dPitch * dPitch + dRoll * dRoll + dYaw * dYaw);
    const instVelocity = angularDisplacement / dt; // deg/sec

    // Smooth moving average for velocity
    setAngularVelocity(prev => prev * 0.75 + instVelocity * 0.25);

    // Calculate Motion Smoothness: penalizes jerky sudden spikes, rewards steady panning or meditative holding
    // Above 45 deg/s is turbulent, below 12 deg/s is smooth laminar
    const smoothnessFactor = Math.max(10, Math.min(100, 100 - (instVelocity / 45) * 65));
    setMotionSmoothness(prev => Math.round(prev * 0.8 + smoothnessFactor * 0.2));

    // Zero-point gravitational deviation (distance from level horizontal horizon)
    const deviation = Math.sqrt(effectivePitch * effectivePitch + effectiveRoll * effectiveRoll);
    const centeringFactor = Math.max(30, Math.min(100, 100 - deviation * 0.85));

    // Roll symmetry (left/right balance)
    const rollSymmetryFactor = Math.max(20, Math.min(100, 100 - Math.abs(effectiveRoll) * 1.5));

    // Micro-tremor damping (from physical accelerometer sensor)
    const tremorDampingFactor = Math.max(20, Math.min(100, 100 - jitter * 35));

    // Density factor: higher particle density demands higher stability to sustain coherence
    const densityConfig = DENSITY_TIERS[selectedDensity];
    const densitySensitivity = (densityConfig.count / 2400); // 0.58 to 2.08
    const densityPenalty = (100 - smoothnessFactor) * 0.15 * (densitySensitivity - 1);

    // Composite 3D Motion Coherence Score
    // Weightings: Smoothness (35%), Centering (25%), Symmetry (20%), Tremor (20%)
    const rawScore = 
      smoothnessFactor * 0.35 +
      centeringFactor * 0.25 +
      rollSymmetryFactor * 0.20 +
      tremorDampingFactor * 0.20 - 
      Math.max(0, densityPenalty);

    const boundedScore = Math.max(15, Math.min(99.4, Math.round(rawScore * 10) / 10));
    setCoherenceScore(boundedScore);
    if (onCoherenceScoreChange) {
      onCoherenceScoreChange(boundedScore);
    }

    // Update historical sparkline (keep 16 samples)
    setHistoryScores(prev => [...prev.slice(-15), Math.round(boundedScore)]);

    lastStateRef.current = {
      pitch: effectivePitch,
      roll: effectiveRoll,
      yaw: rawYaw,
      time: now
    };
  }, [effectivePitch, effectiveRoll, rawYaw, jitter, selectedDensity]);

  // Derived Density Analytics
  const densityMetrics = useMemo(() => {
    const config = DENSITY_TIERS[selectedDensity];
    
    // Core Singularity Compression: % of particles focused in central vortex (30-36%)
    const coreCompressionRatio = 28 + (coherenceScore / 100) * 10; 
    
    // Quantum Packing Factor: how closely particles assemble without phase clash
    const packingFactor = Math.min(96, Math.max(45, (coherenceScore * 0.85 + (stillnessCoherence * 0.15))));
    
    // Field Entropy (Shannon entropy representation: lower = higher crystalline order)
    const fieldEntropy = (1.4 - (coherenceScore / 100) * 1.15).toFixed(2);
    
    // Quantum Reynolds number: flow laminarity vs turbulence
    const reynoldsNumber = Math.round((angularVelocity * 15 + jitter * 200) / (coherenceScore / 50 + 0.1));
    const isLaminar = reynoldsNumber < 350;

    return {
      config,
      coreCompressionRatio: coreCompressionRatio.toFixed(1),
      packingFactor: packingFactor.toFixed(1),
      fieldEntropy,
      reynoldsNumber,
      isLaminar
    };
  }, [selectedDensity, coherenceScore, stillnessCoherence, angularVelocity, jitter]);

  // Coherence Status Category & Styling
  const coherenceStatus = useMemo(() => {
    if (coherenceScore >= 92) {
      return {
        title: 'Сверхпроводящий Резонанс',
        badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        textColor: 'text-emerald-400',
        flowType: 'Ламинарный Квантовый Вихрь',
        guidance: 'Идеальная пространственная стабильность. Фазовый порядок поля максимален.'
      };
    } else if (coherenceScore >= 78) {
      return {
        title: 'Гармонический Поток',
        badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
        textColor: 'text-cyan-400',
        flowType: 'Когерентная Орбитальная Циркуляция',
        guidance: 'Устойчивая ориентация. Плотность частиц находится в равновесии.'
      };
    } else if (coherenceScore >= 55) {
      return {
        title: 'Переходная Турбулентность',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        textColor: 'text-amber-400',
        flowType: 'Фазовый Дрейф с Частичной Диссипацией',
        guidance: 'Замедлите движение устройства и выровняйте крен для стабилизации вихря.'
      };
    } else {
      return {
        title: 'Фазовый Хаос / Рассеяние',
        badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        textColor: 'text-rose-400',
        flowType: 'Турбулентное Рассеяние Квантов',
        guidance: 'Слишком резкие движения. Рекомендуется калибровка нулевой точки.'
      };
    }
  }, [coherenceScore]);

  // Auto-optimize density: evaluates device motion & coherence to choose the optimal density tier
  const handleAutoOptimize = () => {
    setIsAutoOptimizing(true);
    setTimeout(() => {
      if (angularVelocity > 25 || jitter > 1.2) {
        // High movement: lower density to preserve smoothness
        onSelectDensity('standard');
      } else if (coherenceScore > 90 && stillnessCoherence > 85) {
        // High stillness: maximize visual density
        onSelectDensity('ultra');
      } else {
        onSelectDensity('dense');
      }
      setIsAutoOptimizing(false);
    }, 600);
  };

  // Copy telemetry report to clipboard
  const handleCopyDiagnosticReport = () => {
    const report = `=== КВАНТОВАЯ ДИАГНОСТИКА ПОЛЯ & ПЛОТНОСТИ ===
- Время: ${new Date().toLocaleTimeString()}
- Индекс 3D-Когерентности Движения: ${coherenceScore.toFixed(1)}% (${coherenceStatus.title})
- Тип потока: ${coherenceStatus.flowType}
- Плотность частиц: ${densityMetrics.config.label} (${densityMetrics.config.count} частиц, ${densityMetrics.config.volumetricDensity} квант/дм³)
- Степень компрессии ядра: ${densityMetrics.coreCompressionRatio}%
- Фактор упаковки поля: ${densityMetrics.packingFactor}%
- Квантовая энтропия: ${densityMetrics.fieldEntropy} bits
- Число Рейнольдса (Ритм): ${densityMetrics.reynoldsNumber} (${densityMetrics.isLaminar ? 'Ламинарный' : 'Турбулентный'})
- 3D Угловая скорость: ${angularVelocity.toFixed(1)}°/с (Плавность: ${motionSmoothness}%)
- Пространственный вектор: Тангаж ${effectivePitch.toFixed(1)}°, Крен ${effectiveRoll.toFixed(1)}°, Рыскание ${rawYaw.toFixed(1)}°
- Неподвижность: ${stillnessCoherence}% (Дрожание: ${jitter.toFixed(2)} m/s²)
- Резонансная частота: ${binauralHz.toFixed(1)} Гц (${currentBand.name})
- Топология: ${topology}
==============================================`;

    navigator.clipboard.writeText(report);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2500);
  };

  return (
    <div 
      id="quantumFieldDiagnosticPanel"
      className={`rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl overflow-hidden backdrop-blur-md transition-all ${className}`}
    >
      {/* HEADER BAR */}
      <div className="p-4 sm:p-5 border-b border-slate-800/80 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300">
            <Gauge className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-slate-100 flex items-center gap-1.5">
                <span>Диагностика Поля & Плотности</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                  3D TELEMETRY
                </span>
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Анализ плотности квантовых частиц и расчёт 3D-когерентности движения
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Collapse/Expand toggle */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-xl bg-slate-800/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700/60 transition cursor-pointer"
            title={isExpanded ? 'Свернуть панель' : 'Развернуть панель'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* MASTER 3D COHERENCE SCORE HERO BANNER */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-slate-800/60 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Left: Dynamic Coherence Score Radial Gauge Display */}
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative w-20 h-20 flex-shrink-0 flex items-center justify-center">
            {/* SVG Ring Meter */}
            <svg className="w-full h-full -rotate-90" viewBox="0 0 72 72">
              <circle
                cx="36"
                cy="36"
                r="30"
                className="stroke-slate-800"
                strokeWidth="5"
                fill="none"
              />
              <circle
                cx="36"
                cy="36"
                r="30"
                className={`transition-all duration-300 ${
                  coherenceScore >= 90 ? 'stroke-emerald-400' : coherenceScore >= 75 ? 'stroke-cyan-400' : 'stroke-amber-400'
                }`}
                strokeWidth="5.5"
                strokeDasharray={188.4}
                strokeDashoffset={188.4 - (188.4 * coherenceScore) / 100}
                strokeLinecap="round"
                fill="none"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`font-mono text-xl font-black ${coherenceStatus.textColor}`}>
                {coherenceScore.toFixed(0)}%
              </span>
              <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold">
                SCORE
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2.5 py-0.5 rounded-md font-bold font-mono border ${coherenceStatus.badgeColor}`}>
                {coherenceStatus.title}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                ω = {angularVelocity.toFixed(1)}°/с
              </span>
            </div>
            <div className="text-xs text-slate-200 font-medium">
              {coherenceStatus.flowType}
            </div>
            <div className="text-[11px] text-slate-400 max-w-sm">
              {coherenceStatus.guidance}
            </div>
          </div>
        </div>

        {/* Right: Live Sparkline Trend & Actions */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          {/* Sparkline History Bar Graph */}
          <div className="p-2.5 rounded-2xl bg-slate-950/80 border border-slate-800/90 space-y-1">
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span className="flex items-center gap-1 font-mono">
                <Activity className="w-3 h-3 text-cyan-400" />
                Тренд 3D-динамики
              </span>
              <span className="font-mono text-slate-300">16 тактов</span>
            </div>
            <div className="flex items-end gap-1 h-8 px-0.5">
              {historyScores.map((score, idx) => (
                <div 
                  key={idx} 
                  className="w-2 rounded-xs transition-all duration-200"
                  style={{
                    height: `${Math.max(15, (score / 100) * 32)}px`,
                    backgroundColor: score >= 90 ? '#10b981' : score >= 75 ? '#06b6d4' : score >= 60 ? '#f59e0b' : '#f43f5e',
                    opacity: 0.45 + (idx / historyScores.length) * 0.55
                  }}
                  title={`Такт ${idx + 1}: ${score}% когерентности`}
                />
              ))}
            </div>
          </div>

          {/* Quick Zero-Point Recalibrate & Purge buttons */}
          <div className="flex flex-col gap-1.5">
            {onCalibrateZeroPoint && (
              <button
                type="button"
                id="diagnosticCalibrateZeroBtn"
                onClick={onCalibrateZeroPoint}
                className="px-2.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 text-xs font-bold border border-slate-700/70 transition cursor-pointer flex items-center gap-1.5"
                title="Откалибровать нулевую точку гироскопа относительно текущего положения"
              >
                <Compass className="w-3.5 h-3.5 text-cyan-400" />
                <span>Ноль 3D</span>
              </button>
            )}

            <button
              type="button"
              id="diagnosticCopyReportBtn"
              onClick={handleCopyDiagnosticReport}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 text-xs font-bold border border-slate-700/70 transition cursor-pointer flex items-center gap-1.5"
              title="Скопировать диагностический отчёт в буфер обмена"
            >
              {copiedReport ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Скопировано</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Отчёт</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* EXPANDED SECTION */}
      {isExpanded && (
        <div className="p-4 sm:p-5 space-y-6">
          {/* 1. PARTICLE SYSTEM DENSITY ANALYZER */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                <h4 className="text-xs uppercase tracking-wider font-bold text-slate-300">
                  Анализ Плотности Квантовых Частиц
                </h4>
              </div>

              {/* Auto-Optimize Density Button */}
              <button
                type="button"
                id="diagnosticAutoOptimizeDensityBtn"
                onClick={handleAutoOptimize}
                disabled={isAutoOptimizing}
                className="px-2.5 py-1 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 text-xs font-bold border border-purple-500/30 transition cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                title="Автоматически подобрать плотность частиц под когерентность текущего движения"
              >
                <Sparkles className={`w-3.5 h-3.5 text-purple-400 ${isAutoOptimizing ? 'animate-spin' : ''}`} />
                <span>{isAutoOptimizing ? 'Оптимизация...' : 'Авто-Подбор Плотности'}</span>
              </button>
            </div>

            {/* Density Tier Selector Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(Object.keys(DENSITY_TIERS) as ParticleDensityTier[]).map((tierKey) => {
                const config = DENSITY_TIERS[tierKey];
                const isSelected = selectedDensity === tierKey;

                return (
                  <button
                    key={tierKey}
                    type="button"
                    id={`densityTierBtn_${tierKey}`}
                    onClick={() => onSelectDensity(tierKey)}
                    className={`p-3 rounded-2xl border text-left transition cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? 'bg-purple-950/40 border-purple-500/60 shadow-lg shadow-purple-950/50'
                        : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700/80'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-2 right-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
                      </div>
                    )}
                    <div className="text-xs font-bold text-slate-200">
                      {config.label}
                    </div>
                    <div className="font-mono text-sm font-black text-purple-300 mt-0.5">
                      {config.count.toLocaleString()} <span className="text-[10px] font-normal text-slate-400">частиц</span>
                    </div>
                    <div className="text-[10px] font-mono text-cyan-400 mt-1">
                      {config.volumetricDensity} кв/дм³
                    </div>
                    <div className="text-[9px] text-slate-400 mt-1 line-clamp-1">
                      {config.gpuLoadEstimate}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Live Volumetric Density Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] uppercase text-slate-400 font-bold block">
                  Сжатие Сингулярности
                </span>
                <span className="font-mono text-base font-bold text-cyan-400">
                  {densityMetrics.coreCompressionRatio}%
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  Частиц в квантовом ядре
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] uppercase text-slate-400 font-bold block">
                  Фактор Упаковки
                </span>
                <span className="font-mono text-base font-bold text-purple-400">
                  {densityMetrics.packingFactor}%
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  Степень упорядоченности
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] uppercase text-slate-400 font-bold block">
                  Квантовая Энтропия
                </span>
                <span className="font-mono text-base font-bold text-amber-400">
                  {densityMetrics.fieldEntropy} <span className="text-xs">бит</span>
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  {Number(densityMetrics.fieldEntropy) < 0.4 ? 'Минимальный шум' : 'Умеренный тепловой дрейф'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-[10px] uppercase text-slate-400 font-bold block">
                  Число Рейнольдса (Ритм)
                </span>
                <span className={`font-mono text-base font-bold ${densityMetrics.isLaminar ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {densityMetrics.reynoldsNumber}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  {densityMetrics.isLaminar ? 'Ламинарный поток' : 'Турбулентный сдвиг'}
                </span>
              </div>
            </div>
          </div>

          {/* 2. 3D MOTION TELEMETRY & COHERENCE BREAKDOWN */}
          <div className="space-y-3 pt-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <h4 className="text-xs uppercase tracking-wider font-bold text-slate-300">
                  Факторы 3D-Когерентности Движения
                </h4>
              </div>
              <span className="text-xs font-mono text-slate-400">
                Обновление 60 Гц
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* 1. Angular Smoothness */}
              <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">3D-Угловая Плавность (Smoothness)</span>
                  <span className="font-mono font-bold text-cyan-400">{motionSmoothness}%</span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className="h-full bg-cyan-400 transition-all duration-150 rounded-full"
                    style={{ width: `${motionSmoothness}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Скорость вращения: {angularVelocity.toFixed(1)}°/с</span>
                  <span>{motionSmoothness > 85 ? 'Гармоничный дрейф' : 'Резкие рывки'}</span>
                </div>
              </div>

              {/* 2. Zero-Vector Gravitational Centering */}
              <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Центровка Нулевого Вектора (Horizon)</span>
                  <span className="font-mono font-bold text-purple-400">
                    {Math.max(30, Math.min(100, Math.round(100 - Math.sqrt(effectivePitch**2 + effectiveRoll**2) * 0.85)))}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className="h-full bg-purple-400 transition-all duration-150 rounded-full"
                    style={{ 
                      width: `${Math.max(30, Math.min(100, Math.round(100 - Math.sqrt(effectivePitch**2 + effectiveRoll**2) * 0.85)))}%` 
                    }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Отклонение: {Math.sqrt(effectivePitch**2 + effectiveRoll**2).toFixed(1)}°</span>
                  <span>{Math.sqrt(effectivePitch**2 + effectiveRoll**2) < 10 ? 'Идеальный горизонт' : 'Наклон вектора'}</span>
                </div>
              </div>

              {/* 3. Hemispheric Roll Balance */}
              <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Полушарный Баланс Крена (Roll γ)</span>
                  <span className="font-mono font-bold text-emerald-400">{hemisphericCoherence.toFixed(1)}%</span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className="h-full bg-emerald-400 transition-all duration-150 rounded-full"
                    style={{ width: `${hemisphericCoherence}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Крен: {effectiveRoll > 0 ? `+${effectiveRoll.toFixed(1)}°` : `${effectiveRoll.toFixed(1)}°`}</span>
                  <span>{Math.abs(effectiveRoll) < 4 ? 'Симметрия каналов' : 'Перекос баланса'}</span>
                </div>
              </div>

              {/* 4. Tremor Damping / Physical Stillness */}
              <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">Подавление Микродрожания (Stillness)</span>
                  <span className="font-mono font-bold text-amber-400">{stillnessCoherence}%</span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                  <div 
                    className="h-full bg-amber-400 transition-all duration-150 rounded-full"
                    style={{ width: `${stillnessCoherence}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Дрожание: {jitter.toFixed(2)} m/s²</span>
                  <span>{stillnessCoherence > 90 ? 'Квантовая тишина' : 'Шум датчиков'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 3. COHERENCE THRESHOLD ALERT SYSTEM */}
          <div className="space-y-3 pt-2 border-t border-slate-800/80">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-emerald-400" />
                <h4 className="text-xs uppercase tracking-wider font-bold text-slate-300">
                  Система Оповещений Когерентности (Threshold Alerts)
                </h4>
              </div>

              {onTriggerTestAlert && (
                <button
                  type="button"
                  id="testCoherenceAlertBtn"
                  onClick={onTriggerTestAlert}
                  className="px-2.5 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-900/90 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-sm"
                  title="Проверить мягкую вспышку и UI-уведомление прямо сейчас"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Проверить Вспышку</span>
                </button>
              )}
            </div>

            {/* Threshold Milestones */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[85, 90, 95, 98].map(th => {
                const info = COHERENCE_THRESHOLDS[th];
                const isReached = coherenceScore >= th;
                const isSelectedMin = alertConfig?.minThreshold === th;

                return (
                  <div
                    key={`threshold-card-${th}`}
                    className={`p-3 rounded-xl border transition-all relative overflow-hidden ${
                      isReached
                        ? 'bg-slate-900/90 shadow-md'
                        : 'bg-slate-950/50 opacity-80'
                    }`}
                    style={{
                      borderColor: isReached ? `${info.colorHex}80` : '#33415550'
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span 
                        className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded"
                        style={{
                          backgroundColor: `${info.colorHex}25`,
                          color: info.colorHex
                        }}
                      >
                        {th}%
                      </span>
                      {isReached ? (
                        <CheckCircle2 className="w-3.5 h-3.5" style={{ color: info.colorHex }} />
                      ) : (
                        <span className="text-[10px] text-slate-400 font-mono">
                          +{Math.max(0, th - coherenceScore).toFixed(1)}%
                        </span>
                      )}
                    </div>

                    <div className="text-xs font-bold text-slate-200 truncate">
                      {info.levelTitle}
                    </div>

                    <div className="flex items-center justify-between mt-1 text-[10px]">
                      <span className="text-amber-400/90 font-mono font-bold flex items-center gap-0.5">
                        <Zap className="w-2.5 h-2.5" />
                        +{info.bonusQuanta}
                      </span>
                      <span className="text-slate-400 text-[9px] uppercase tracking-wider">
                        {info.badge.split(' ')[0]}
                      </span>
                    </div>

                    {isReached && (
                      <div 
                        className="absolute bottom-0 inset-x-0 h-0.5"
                        style={{ backgroundColor: info.colorHex }}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Alert Configuration Toggles */}
            {alertConfig && onUpdateAlertConfig && (
              <div className="p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3 flex-wrap">
                  {/* Visual Flash Toggle */}
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      id="toggleVisualFlashCheckbox"
                      checked={alertConfig.enableVisualFlash}
                      onChange={e => onUpdateAlertConfig({ ...alertConfig, enableVisualFlash: e.target.checked })}
                      className="rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                    />
                    <Eye className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Световая Вспышка (Аврора)</span>
                  </label>

                  {/* UI Toast Toggle */}
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      id="toggleToastNotificationCheckbox"
                      checked={alertConfig.enableNotificationToast}
                      onChange={e => onUpdateAlertConfig({ ...alertConfig, enableNotificationToast: e.target.checked })}
                      className="rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                    />
                    <Bell className="w-3.5 h-3.5 text-emerald-400" />
                    <span>UI Уведомление</span>
                  </label>

                  {/* Audio Chime Toggle */}
                  <label className="flex items-center gap-1.5 text-slate-300 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      id="toggleAudioChimeCheckbox"
                      checked={alertConfig.enableAudioChime}
                      onChange={e => onUpdateAlertConfig({ ...alertConfig, enableAudioChime: e.target.checked })}
                      className="rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                    />
                    <Volume2 className="w-3.5 h-3.5 text-purple-400" />
                    <span>Гармонический Звон</span>
                  </label>
                </div>

                {/* Min Threshold Selector */}
                <div className="flex items-center gap-1.5 text-slate-400">
                  <span>Мин. порог:</span>
                  <div className="flex items-center rounded-lg bg-slate-900 border border-slate-800 p-0.5">
                    {([85, 90, 95] as const).map(th => (
                      <button
                        key={`min-th-${th}`}
                        type="button"
                        onClick={() => onUpdateAlertConfig({ ...alertConfig, minThreshold: th })}
                        className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold transition cursor-pointer ${
                          alertConfig.minThreshold === th
                            ? 'bg-emerald-500/25 text-emerald-300 border border-emerald-500/40'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {th}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
