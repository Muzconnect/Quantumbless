import React, { useState, useEffect } from 'react';
import { 
  Smartphone, Waves, Play, Check, Zap, Sparkles, 
  Flame, Sliders, X, Radio, Info, Activity, Volume2
} from 'lucide-react';
import { 
  hapticFeedback, 
  HAPTIC_RESONANCE_RHYTHMS, 
  HapticResonanceRhythmId 
} from '../utils/hapticFeedback';
import { engine } from '../quantumbless';

interface HapticResonanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentBeatHz?: number;
  currentCarrierHz?: number;
}

export const HapticResonanceModal: React.FC<HapticResonanceModalProps> = ({
  isOpen,
  onClose,
  currentBeatHz = 10.5,
  currentCarrierHz = 432
}) => {
  const [activeRhythmId, setActiveRhythmId] = useState<HapticResonanceRhythmId>(() => 
    hapticFeedback.getActiveRhythmId()
  );
  const [isLoopEnabled, setIsLoopEnabled] = useState<boolean>(() => 
    hapticFeedback.getIsRhythmLoopEnabled()
  );
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(() => 
    hapticFeedback.getRhythmSpeedMultiplier()
  );
  const [testingId, setTestingId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveRhythmId(hapticFeedback.getActiveRhythmId());
      setIsLoopEnabled(hapticFeedback.getIsRhythmLoopEnabled());
      setSpeedMultiplier(hapticFeedback.getRhythmSpeedMultiplier());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isSupported = hapticFeedback.isSupported();

  const handleSelectRhythm = (id: HapticResonanceRhythmId) => {
    setActiveRhythmId(id);
    hapticFeedback.setActiveRhythmId(id);
    hapticFeedback.testRhythm(id, currentBeatHz, currentCarrierHz);
    engine.toast(`📳 Выбран тактильный ритм: «${HAPTIC_RESONANCE_RHYTHMS[id].name}»`);
  };

  const handleToggleLoop = () => {
    const next = !isLoopEnabled;
    setIsLoopEnabled(next);
    hapticFeedback.setIsRhythmLoopEnabled(next);
    if (next) {
      hapticFeedback.startResonanceRhythmLoop(currentBeatHz, currentCarrierHz);
      engine.toast('📳 Фоновая вибро-пульсация сессии включена');
    } else {
      hapticFeedback.stopResonanceRhythmLoop();
      engine.toast('📳 Фоновая вибро-пульсация сессии выключена');
    }
  };

  const handleSpeedChange = (speed: number) => {
    setSpeedMultiplier(speed);
    hapticFeedback.setRhythmSpeedMultiplier(speed);
  };

  const handleTestPattern = (id: HapticResonanceRhythmId, e: React.MouseEvent) => {
    e.stopPropagation();
    setTestingId(id);
    hapticFeedback.testRhythm(id, currentBeatHz, currentCarrierHz);
    setTimeout(() => setTestingId(null), 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fadeIn">
      <div 
        className="max-w-2xl w-full bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl p-5 sm:p-7 space-y-6 max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400">
                <Smartphone className="w-5 h-5 animate-pulse" />
              </span>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
                  <span>Ритмы Резонанса (Vibration API)</span>
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Тактильные вибро-паттерны, синхронизированные с частотой сессии
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Device Support Status Notice */}
        {!isSupported && (
          <div className="p-3 rounded-2xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs font-mono flex items-center gap-2.5">
            <Info className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Web Vibration API поддерживается на мобильных устройствах (Android, Chrome/Opera mobile). На десктопе ритмы симулируются в логах и визуализаторе.
            </span>
          </div>
        )}

        {/* Current Meditation Frequency Sync Ribbon */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-3">
            <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Текущая Частота Сессии:</div>
              <div className="text-sm font-bold text-white">
                {currentCarrierHz} Гц (Несущая) <span className="text-cyan-400">• Δf: {currentBeatHz} Гц</span>
              </div>
            </div>
          </div>

          {/* Master Pulse Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleLoop}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold font-mono transition flex items-center gap-1.5 cursor-pointer ${
                isLoopEnabled
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-950/60'
                  : 'bg-slate-800 border border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{isLoopEnabled ? 'Пульсация: ВКЛ' : 'Пульсация: ВЫКЛ'}</span>
            </button>
          </div>
        </div>

        {/* Speed Multiplier Toolbar */}
        <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs font-mono">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span>Темп Пульсации:</span>
          </span>
          <div className="flex items-center gap-1.5">
            {[0.5, 1.0, 1.5, 2.0].map(spd => (
              <button
                key={spd}
                onClick={() => handleSpeedChange(spd)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition cursor-pointer ${
                  speedMultiplier === spd
                    ? 'bg-cyan-500/25 border border-cyan-400 text-cyan-200 font-bold'
                    : 'bg-slate-800/80 text-slate-400 hover:text-white'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        {/* Resonance Rhythms Cards Grid */}
        <div className="space-y-3">
          <div className="text-xs font-mono text-slate-400 uppercase tracking-wider">
            Библиотека Сакральных Тактильных Ритмов:
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.values(HAPTIC_RESONANCE_RHYTHMS).map(rhythm => {
              const isSelected = activeRhythmId === rhythm.id;
              const intervalMs = rhythm.getIntervalMs(currentBeatHz, speedMultiplier);
              const isTesting = testingId === rhythm.id;

              return (
                <div
                  key={rhythm.id}
                  onClick={() => handleSelectRhythm(rhythm.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between gap-3 relative ${
                    isSelected
                      ? 'bg-gradient-to-br from-rose-950/40 via-slate-900 to-slate-950 border-rose-500/60 shadow-lg shadow-rose-950/30'
                      : 'bg-slate-950/60 border-slate-800/90 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{rhythm.icon}</span>
                        <span className="font-bold text-white text-sm">{rhythm.name}</span>
                      </div>

                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center text-[10px] shadow-sm">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-400 line-clamp-2">
                      {rhythm.description}
                    </p>
                  </div>

                  {/* Formula and Interval Bar */}
                  <div className="space-y-2 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                      <span className="text-cyan-400 truncate max-w-[150px]">{rhythm.formula}</span>
                      <span className="text-slate-300">~{intervalMs} мс</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleTestPattern(rhythm.id, e)}
                        className={`w-full py-1.5 rounded-xl border text-[11px] font-mono font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                          isTesting
                            ? 'bg-rose-500 text-white border-rose-400 shadow-md animate-pulse'
                            : 'bg-slate-900 border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-800'
                        }`}
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>{isTesting ? 'Вибрация...' : 'Тест Тактильного Ритма'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer info & close */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs font-mono text-slate-400">
          <span>Синхронизировано с Hemi-Sync & Meditation Sequencer</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-mono text-xs cursor-pointer transition"
          >
            Готово
          </button>
        </div>
      </div>
    </div>
  );
};
export default HapticResonanceModal;
