import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, Activity, Waves, Sliders, Zap, X, ShieldCheck, 
  RotateCcw, Sparkles, RefreshCw, Radio, Check, Info, ArrowUpRight
} from 'lucide-react';
import { 
  hrvSimulationEngine, 
  HrvBiometricState, 
  HrvSimulationPreset, 
  HRV_PRESETS_INFO 
} from './hrvSimulationEngine';

interface HrvBiometricGlowModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeThemeColor?: string;
}

export const HrvBiometricGlowModal: React.FC<HrvBiometricGlowModalProps> = ({
  isOpen,
  onClose,
  activeThemeColor = '#00f0ff'
}) => {
  const [state, setState] = useState<HrvBiometricState>(() => hrvSimulationEngine.getState());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ecgHistoryRef = useRef<number[]>([]);
  const [tapCount, setTapCount] = useState<number>(0);
  const [tapFeedback, setTapFeedback] = useState<boolean>(false);

  useEffect(() => {
    const unsub = hrvSimulationEngine.subscribe((nextState) => {
      setState(nextState);
    });
    return () => unsub();
  }, []);

  // Real-time Canvas ECG / PPG Waveform Rendering
  useEffect(() => {
    if (!isOpen) return;

    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const history = ecgHistoryRef.current;
    const maxPoints = 240;

    const render = () => {
      const cur = hrvSimulationEngine.getState();
      history.push(cur.ecgVoltage);
      if (history.length > maxPoints) {
        history.shift();
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle Grid Lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      const step = 20;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // ECG Zero Baseline
      const midY = h * 0.58;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();

      // Draw ECG Path
      if (history.length > 1) {
        ctx.save();
        const strokeColor = cur.activePreset === 'stress_turbulence' 
          ? '#f43f5e' 
          : cur.coherencePercent >= 85 
            ? '#10b981' 
            : activeThemeColor;

        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = 2.2;
        ctx.shadowColor = strokeColor;
        ctx.shadowBlur = 8;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        ctx.beginPath();
        const dx = w / (maxPoints - 1);
        for (let i = 0; i < history.length; i++) {
          const x = i * dx;
          const y = midY - history[i] * (h * 0.38);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Current leading pulse point
        const lastX = (history.length - 1) * dx;
        const lastY = midY - history[history.length - 1] * (h * 0.38);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isOpen, activeThemeColor]);

  if (!isOpen) return null;

  const currentPresetInfo = HRV_PRESETS_INFO[state.activePreset];

  const handleTap = () => {
    hrvSimulationEngine.recordHeartbeatTap();
    setTapCount(prev => prev + 1);
    setTapFeedback(true);
    setTimeout(() => setTapFeedback(false), 140);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative w-full max-w-4xl rounded-3xl bg-slate-900 border border-cyan-500/40 shadow-2xl shadow-cyan-950/80 p-4 sm:p-7 overflow-hidden text-slate-200 space-y-6 max-h-[92vh] overflow-y-auto"
        >
          {/* Ambient Glow Bloom Behind Modal */}
          <div 
            className="absolute -top-32 -right-32 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-700"
            style={{ backgroundColor: currentPresetInfo?.color || activeThemeColor }}
          />

          {/* --- HEADER --- */}
          <div className="flex items-start justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-2xl flex items-center justify-center border shadow-lg transition-all duration-300 relative overflow-hidden"
                style={{ 
                  backgroundColor: `${currentPresetInfo?.color || activeThemeColor}20`,
                  borderColor: currentPresetInfo?.color || activeThemeColor,
                  boxShadow: `0 0 16px ${currentPresetInfo?.color || activeThemeColor}30`
                }}
              >
                <Heart 
                  className="w-6 h-6 transition-transform duration-75"
                  style={{ 
                    color: currentPresetInfo?.color || activeThemeColor,
                    transform: `scale(${1 + state.systolicImpulse * 0.35})`
                  }} 
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                    Биометрический HRV-Модулятор Свечения
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-bold uppercase">
                    CARDIAC GLOW SYNC
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Моделирование частоты пульса (BPM) и вариабельности (HRV) для динамического дыхания и пульсации фонового ореола ThemeAndGlowManager.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* --- TOP METRICS & LIVE ECG MONITOR --- */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            
            {/* Left 7 cols: Real-time ECG Trace & Heartbeat Impulse */}
            <div className="lg:col-span-7 p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
                  <span>Синтетическая ЭКГ / PPG Волна:</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-400">
                    Фаза: <strong className="text-white">{Math.round((state.cardiacPhase / (Math.PI * 2)) * 100)}%</strong>
                  </span>
                  <span 
                    className="w-2.5 h-2.5 rounded-full transition-all duration-75"
                    style={{
                      backgroundColor: currentPresetInfo?.color || activeThemeColor,
                      boxShadow: state.systolicImpulse > 0.4 ? `0 0 12px ${currentPresetInfo?.color || activeThemeColor}` : 'none',
                      transform: `scale(${1 + state.systolicImpulse * 0.8})`
                    }}
                  />
                </div>
              </div>

              {/* Canvas Waveform */}
              <div className="relative w-full h-28 rounded-xl bg-slate-950 border border-slate-800/80 overflow-hidden">
                <canvas 
                  ref={canvasRef} 
                  width={460} 
                  height={112} 
                  className="w-full h-full block"
                />
                
                {/* Systolic Beat Flash Pill */}
                <div className="absolute bottom-2 left-2.5 flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900/80 border border-slate-800 text-slate-300">
                  <span>Систолический импульс:</span>
                  <strong className="text-cyan-300 font-bold">{(state.systolicImpulse * 100).toFixed(0)}%</strong>
                </div>

                <div className="absolute top-2 right-2.5 text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900/80 border border-slate-800 text-slate-400">
                  RSA Дыхание: ~0.10 Гц
                </div>
              </div>

              {/* Real-time Tapper Button */}
              <div className="flex items-center justify-between gap-3 pt-1">
                <div className="text-[11px] text-slate-400 font-mono">
                  Задайте ритм сердца вручную:
                </div>
                <button
                  type="button"
                  onClick={handleTap}
                  className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 border transition-all cursor-pointer shadow-md ${
                    tapFeedback
                      ? 'bg-rose-500 text-slate-950 border-white scale-105'
                      : 'bg-slate-800 hover:bg-slate-700 text-rose-300 border-rose-500/40 hover:border-rose-400'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${tapFeedback ? 'fill-slate-950' : 'fill-rose-400'}`} />
                  <span>Тапнуть в такт пульса {tapCount > 0 ? `(${tapCount})` : ''}</span>
                </button>
              </div>
            </div>

            {/* Right 5 cols: Numerical Biometrics & Coherence Ratio */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              
              {/* Heart Rate Metric */}
              <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] font-mono uppercase text-slate-400">ЧСС (Пульс)</span>
                <div className="flex items-baseline gap-1 my-1">
                  <span className="text-3xl font-black font-mono text-white tracking-tight">
                    {Math.round(state.heartRate)}
                  </span>
                  <span className="text-xs font-mono text-slate-400">BPM</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  Цель: <strong className="text-cyan-300">{state.targetHeartRate} BPM</strong>
                </div>
              </div>

              {/* HRV Metric (RMSSD) */}
              <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] font-mono uppercase text-slate-400">HRV (RMSSD)</span>
                <div className="flex items-baseline gap-1 my-1">
                  <span className="text-3xl font-black font-mono text-emerald-400 tracking-tight">
                    {Math.round(state.rmssd)}
                  </span>
                  <span className="text-xs font-mono text-slate-400">мс</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400">
                  SDNN: <strong className="text-slate-200">{state.sdnn} мс</strong>
                </div>
              </div>

              {/* Physiological Coherence Gauge */}
              <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] font-mono uppercase text-slate-400">Когерентность Сердца</span>
                <div className="flex items-baseline gap-1 my-1">
                  <span className="text-2xl font-black font-mono text-cyan-300 tracking-tight">
                    {state.coherencePercent}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${state.coherencePercent}%`,
                      backgroundColor: currentPresetInfo?.color || '#10b981'
                    }}
                  />
                </div>
              </div>

              {/* Vagal Tone / Autonomic Balance */}
              <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex flex-col justify-between">
                <span className="text-[10px] font-mono uppercase text-slate-400">Вагусный Тонус</span>
                <div className="flex items-baseline gap-1 my-1">
                  <span className="text-2xl font-black font-mono text-purple-300 tracking-tight">
                    {Math.round(state.vagalTone * 100)}%
                  </span>
                </div>
                <span className="text-[10px] font-mono text-slate-400 truncate">
                  {state.vagalTone >= 0.75 ? 'Парасимпатика' : state.vagalTone >= 0.45 ? 'Равновесие' : 'Симпатика'}
                </span>
              </div>

            </div>

          </div>

          {/* --- PRESETS SELECTION --- */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>Физиологические Пресеты HRV & Биоритма:</span>
              </span>
              <span className="text-slate-400">
                Активен: <strong className="text-white">{currentPresetInfo.name}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {(Object.keys(HRV_PRESETS_INFO) as HrvSimulationPreset[]).map((pKey) => {
                const p = HRV_PRESETS_INFO[pKey];
                const isSelected = state.activePreset === pKey;
                return (
                  <button
                    key={pKey}
                    type="button"
                    onClick={() => hrvSimulationEngine.setPreset(pKey)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-slate-800 border-white shadow-lg shadow-cyan-950/60 ring-1 ring-white/40'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span 
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: p.color, boxShadow: `0 0 8px ${p.color}` }}
                        />
                        <span className="text-[10px] font-mono text-slate-400">
                          {p.defaultBpm} BPM
                        </span>
                      </div>
                      <div className="text-xs font-bold text-white line-clamp-1">{p.name}</div>
                      <div className="text-[10px] text-slate-400 line-clamp-2 mt-0.5">{p.subtitle}</div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-800/80 text-[9px] font-mono text-slate-400 flex items-center justify-between">
                      <span>HRV: {p.defaultRmssd} мс</span>
                      <span className="text-emerald-400">{p.expectedCoherence}%</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* --- SLIDERS & GLOW INTENSITY ADJUSTMENTS --- */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <h4 className="text-xs font-mono font-bold uppercase text-white">
                  Настройки Модуляции Свечения (Glow Dynamics)
                </h4>
              </div>

              {/* Master Sync Toggle */}
              <label className="flex items-center gap-2 text-xs font-mono cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={state.isSyncEnabled}
                  onChange={(e) => hrvSimulationEngine.toggleSync(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-cyan-400 focus:ring-0 cursor-pointer"
                />
                <span className={state.isSyncEnabled ? 'text-cyan-300 font-bold' : 'text-slate-400'}>
                  {state.isSyncEnabled ? '● Синхронизация с фоном ВКЛ' : '○ Синхронизация выключена'}
                </span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
              
              {/* Slider 1: Target Heart Rate */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-slate-300">
                  <span>Целевой Пульс:</span>
                  <strong className="text-white">{state.targetHeartRate} BPM</strong>
                </div>
                <input
                  type="range"
                  min="45"
                  max="140"
                  step="1"
                  value={state.targetHeartRate}
                  onChange={(e) => hrvSimulationEngine.setTargetHeartRate(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[9px] text-slate-500">
                  <span>45 (Дзен)</span>
                  <span>140 (Спринт)</span>
                </div>
              </div>

              {/* Slider 2: Target HRV RMSSD */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-slate-300">
                  <span>Вариабельность (HRV):</span>
                  <strong className="text-emerald-300">{state.targetRmssd} мс</strong>
                </div>
                <input
                  type="range"
                  min="15"
                  max="120"
                  step="1"
                  value={state.targetRmssd}
                  onChange={(e) => hrvSimulationEngine.setTargetRmssd(Number(e.target.value))}
                  className="w-full accent-emerald-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[9px] text-slate-500">
                  <span>15 мс (Стресс)</span>
                  <span>120 мс (Высокий тонус)</span>
                </div>
              </div>

              {/* Slider 3: Base Glow Multiplier */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-slate-300">
                  <span>Базовая Яркость:</span>
                  <strong className="text-amber-300">{state.baseGlowMultiplier.toFixed(2)}x</strong>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.05"
                  value={state.baseGlowMultiplier}
                  onChange={(e) => hrvSimulationEngine.setBaseGlowMultiplier(Number(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[9px] text-slate-500">
                  <span>0.5x (Мягко)</span>
                  <span>2.0x (Сияние)</span>
                </div>
              </div>

              {/* Slider 4: Heartbeat Pulse Bloom Amplitude */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-slate-300">
                  <span>Ударный Всплеск (Bloom):</span>
                  <strong className="text-purple-300">+{Math.round(state.pulseBloomAmplitude * 100)}%</strong>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="0.45"
                  step="0.05"
                  value={state.pulseBloomAmplitude}
                  onChange={(e) => hrvSimulationEngine.setPulseBloomAmplitude(Number(e.target.value))}
                  className="w-full accent-purple-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[9px] text-slate-500">
                  <span>0% (Статично)</span>
                  <span>+45% (Выраженный пульс)</span>
                </div>
              </div>

            </div>

            {/* Checkbox Toggles & Live Feedback Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-1.5 cursor-pointer select-none text-slate-300">
                  <input
                    type="checkbox"
                    checked={state.pulseBloomEnabled}
                    onChange={(e) => hrvSimulationEngine.togglePulseBloom(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-900 text-purple-400 focus:ring-0 cursor-pointer"
                  />
                  <span>Пульсация каждого сердечного удара</span>
                </label>

                <label className="flex items-center gap-1.5 cursor-pointer select-none text-slate-300">
                  <input
                    type="checkbox"
                    checked={state.chromaticHeartShift}
                    onChange={(e) => hrvSimulationEngine.toggleChromaticShift(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-900 text-emerald-400 focus:ring-0 cursor-pointer"
                  />
                  <span>Сердечный хроматический отклик (Изумруд/Роза)</span>
                </label>
              </div>

              {/* Live Effective Multiplier readout */}
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Текущий множитель свечения:</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-bold font-mono">
                  {state.effectiveGlowIntensity.toFixed(2)}x
                </span>
              </div>
            </div>

          </div>

          {/* --- FOOTER --- */}
          <div className="flex items-center justify-between pt-1 border-t border-slate-800 text-xs font-mono text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Модуль активен: фоновое свечение в ThemeAndGlowManager динамически пульсирует в ритм сердца</span>
            </div>

            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition cursor-pointer"
            >
              Закрыть
            </button>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};
export default HrvBiometricGlowModal;
