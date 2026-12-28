import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Sparkles, Waves, Volume2, VolumeX, Check, RefreshCw, 
  Layers, Sliders, Info, ShieldCheck, Sun, Moon, Radio,
  Palette, Type, Compass, Eye, Zap, Flame, Award, ArrowRight
} from 'lucide-react';
import { 
  QUANTUM_ALIGNMENT_THEMES, 
  QuantumAlignmentTheme, 
  getThemeById, 
  getThemeByScore, 
  applyAlignmentThemeToDOM, 
  THEME_STORAGE_KEY, 
  AUTO_SYNC_STORAGE_KEY 
} from './quantumThemePresets';
import { 
  adaptiveThemeEngine, 
  ThemeSyncMode, 
  TYPOGRAPHY_PROFILES, 
  TypographyProfile, 
  AppliedThemeSnapshot 
} from '../../utils/adaptiveThemeEngine';
import { 
  getSavedQuantumAuraProfile, 
  buildQuantumAuraProfile 
} from '../../utils/quantumAuraEngine';
import { QuantumAuraProfile } from '../../types/quantumAura';
import { engine } from '../../quantumbless';

interface ThemeSwitcherModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QuantumAlignmentThemeSwitcherModal: React.FC<ThemeSwitcherModalProps> = ({
  isOpen,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'adaptive_aura' | 'alignment_spectra'>('adaptive_aura');

  // Adaptive Theme Engine State
  const [syncMode, setSyncMode] = useState<ThemeSyncMode>(() => adaptiveThemeEngine.getSyncMode());
  const [isTypoEnabled, setIsTypoEnabled] = useState<boolean>(() => adaptiveThemeEngine.getIsTypographyEnabled());
  const [currentSnapshot, setCurrentSnapshot] = useState<AppliedThemeSnapshot | null>(() => adaptiveThemeEngine.getCurrentSnapshot());
  const [auraProfile, setAuraProfile] = useState<QuantumAuraProfile>(() => getSavedQuantumAuraProfile());

  // Legacy Alignment Themes State
  const [activeThemeId, setActiveThemeId] = useState<string>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) || 'phase_3_639';
    } catch {
      return 'phase_3_639';
    }
  });

  const [isAutoSync, setIsAutoSync] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTO_SYNC_STORAGE_KEY) === 'true';
    } catch {
      return true;
    }
  });

  const [playingAuditionHz, setPlayingAuditionHz] = useState<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  // Read current alignment score
  const [currentScore, setCurrentScore] = useState<number>(() => {
    try {
      const raw = localStorage.getItem('qb_quantum_alignment_latest_score');
      if (raw) return parseInt(raw, 10) || 68;
    } catch {}
    return 68;
  });

  // Calculate live alignment score
  const refreshCurrentScore = () => {
    try {
      let score = 0;
      const rawG = localStorage.getItem('qb_quantum_gratitude_log');
      if (rawG) {
        const parsed = JSON.parse(rawG);
        if (Array.isArray(parsed) && parsed.length > 0) {
          score += parsed.length >= 2 ? 20 : 10;
        }
      }
      const today = new Date().toLocaleDateString('ru-RU');
      const synced = localStorage.getItem('qb_daily_affirmation_synced_date') === today;
      const inquiry = localStorage.getItem(`qb_inquiry_done_${today}`) === 'true';
      if (synced && inquiry) score += 20;
      else if (synced || inquiry) score += 10;

      const rawB = localStorage.getItem('quantum_breath_session_logs') || localStorage.getItem('qb_breath_sessions');
      if (rawB && rawB !== '0') score += 20;

      if (engine.state.dailyIntention?.bridgeActivated) score += 20;
      else if (engine.state.dailyIntention?.text) score += 10;

      const deeds = (engine.state.deedsCompleted?.length || 0) + (engine.state.asceticisms?.length || 0);
      if (deeds > 0) score += 20;

      if (score === 0) score = 65;
      setCurrentScore(score);
    } catch {
      setCurrentScore(68);
    }
  };

  useEffect(() => {
    if (isOpen) {
      refreshCurrentScore();
      setSyncMode(adaptiveThemeEngine.getSyncMode());
      setIsTypoEnabled(adaptiveThemeEngine.getIsTypographyEnabled());
      setCurrentSnapshot(adaptiveThemeEngine.getCurrentSnapshot());
      setAuraProfile(getSavedQuantumAuraProfile());
    }
  }, [isOpen]);

  // Subscribe to theme shifts and aura updates
  useEffect(() => {
    const handleShift = (e: any) => {
      if (e.detail) {
        setCurrentSnapshot(e.detail);
      }
    };
    const handleAuraChange = (e: any) => {
      if (e.detail) {
        setAuraProfile(e.detail);
      }
    };

    window.addEventListener('quantum:themeShifted', handleShift);
    window.addEventListener('quantum:auraProfileChanged', handleAuraChange);
    return () => {
      window.removeEventListener('quantum:themeShifted', handleShift);
      window.removeEventListener('quantum:auraProfileChanged', handleAuraChange);
    };
  }, []);

  // Handle tone audition
  const stopTone = () => {
    if (oscRef.current) {
      try {
        oscRef.current.stop();
        oscRef.current.disconnect();
      } catch {}
      oscRef.current = null;
    }
    setPlayingAuditionHz(null);
  };

  const playToneAudition = (hz: number) => {
    if (playingAuditionHz === hz) {
      stopTone();
      return;
    }
    stopTone();

    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioContextClass();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }

      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (hz < 20) {
        osc.frequency.setValueAtTime(136.1, ctx.currentTime);
      } else {
        osc.frequency.setValueAtTime(hz, ctx.currentTime);
      }

      osc.type = 'sine';
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      oscRef.current = osc;
      gainRef.current = gain;
      setPlayingAuditionHz(hz);

      setTimeout(() => {
        if (oscRef.current === osc) {
          stopTone();
        }
      }, 4000);
    } catch (e) {
      console.warn('Audio tone audition failed', e);
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopTone();
    }
  }, [isOpen]);

  // Handle mode selection in Adaptive Theme Engine
  const handleSelectSyncMode = (mode: ThemeSyncMode) => {
    setSyncMode(mode);
    adaptiveThemeEngine.setSyncMode(mode);
    setCurrentSnapshot(adaptiveThemeEngine.getCurrentSnapshot());

    const names: Record<ThemeSyncMode, string> = {
      hybrid_reactive: 'Гибридный Реактивный (Следование за Hemi-Sync & Аура)',
      quantum_aura: 'Персональная Квантовая Аура',
      frequency: 'Частотный Резонанс Hemi-Sync',
      manual: 'Ручной Режим'
    };
    engine.toast(`🎨 <b>Режим темы изменён:</b> ${names[mode]}`);
  };

  // Handle typography toggle
  const handleToggleTypography = () => {
    const nextVal = !isTypoEnabled;
    setIsTypoEnabled(nextVal);
    adaptiveThemeEngine.setIsTypographyEnabled(nextVal);
    setCurrentSnapshot(adaptiveThemeEngine.getCurrentSnapshot());
    engine.toast(nextVal 
      ? '🔤 <b>Адаптивная типографика включена:</b> шрифты резонируют с частотами поля' 
      : '🔤 <b>Адаптивная типографика выключена:</b> стандартный шрифт');
  };

  // Open Aura Color Wheel
  const handleOpenColorWheel = () => {
    onClose();
    window.dispatchEvent(new CustomEvent('quantum:openAuraColorWheel'));
  };

  // Select legacy alignment theme
  const handleSelectTheme = (theme: QuantumAlignmentTheme) => {
    setActiveThemeId(theme.id);
    setIsAutoSync(false);
    applyAlignmentThemeToDOM(theme, false);
    adaptiveThemeEngine.applyFrequencyTheme(theme.frequency, theme.name, theme.primaryColor);
    setCurrentSnapshot(adaptiveThemeEngine.getCurrentSnapshot());
    engine.toast(`🎨 <b>Палитра обновлена:</b> ${theme.name} (${theme.frequency} Гц)`);
    playToneAudition(theme.frequency);
  };

  // Toggle auto-sync with alignment score
  const handleToggleAutoSync = () => {
    const nextAuto = !isAutoSync;
    setIsAutoSync(nextAuto);
    if (nextAuto) {
      refreshCurrentScore();
      const targetTheme = getThemeByScore(currentScore);
      setActiveThemeId(targetTheme.id);
      applyAlignmentThemeToDOM(targetTheme, true);
      adaptiveThemeEngine.applyFrequencyTheme(targetTheme.frequency, targetTheme.name, targetTheme.primaryColor);
      setCurrentSnapshot(adaptiveThemeEngine.getCurrentSnapshot());
      engine.toast(`⚡ <b>Авто-синхронизация включена:</b> (${currentScore}% · ${targetTheme.name})`);
    } else {
      localStorage.setItem(AUTO_SYNC_STORAGE_KEY, 'false');
      engine.toast('🎯 <b>Ручной режим:</b> палитра зафиксирована');
    }
  };

  if (!isOpen) return null;

  const currentActiveTheme = getThemeById(activeThemeId);
  const autoPredictedTheme = getThemeByScore(currentScore);
  const activeColor = currentSnapshot?.primaryColor || currentActiveTheme.primaryColor;
  const activeGlow = currentSnapshot?.glowColor || currentActiveTheme.glowColor;

  return (
    <div 
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md overflow-y-auto animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="themeSwitcherTitle"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-4xl bg-slate-950/95 border border-slate-700/80 rounded-2xl shadow-2xl p-4 sm:p-7 text-slate-100 my-auto overflow-hidden"
        style={{
          boxShadow: `0 0 50px ${activeGlow}25, 0 25px 60px rgba(0,0,0,0.85)`,
          borderColor: `${activeColor}50`
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sacred Corner Ornaments */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-amber-400/60 pointer-events-none" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-cyan-400/60 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-cyan-400/60 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-amber-400/60 pointer-events-none" />

        {/* Ambient Top Glow Banner */}
        <div 
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-48 rounded-full blur-3xl opacity-30 pointer-events-none"
          style={{ background: activeGlow }}
        />

        {/* Modal Header */}
        <div className="relative z-10 flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-widest bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                QUANTUM ADAPTIVE THEME & RESONANCE ENGINE
              </span>
              <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                Клавиша: <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-amber-300">T</kbd>
              </span>
            </div>
            <h2 id="themeSwitcherTitle" className="text-xl sm:text-2xl font-bold font-display text-white tracking-wide flex items-center gap-2.5">
              Хроматический Движок & Сонастройка Интерфейса
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Динамический перенос сакральных цветов Квантовой Ауры и бинауральных частот Hemi-Sync в палитру, свечение и типографику платформы.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition cursor-pointer"
            aria-label="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top Navigation Tabs */}
        <div className="relative z-10 flex flex-wrap sm:flex-nowrap items-center gap-2 my-4 border-b border-slate-800/80 pb-3 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('adaptive_aura')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-mono font-bold transition cursor-pointer border whitespace-nowrap ${
              activeTab === 'adaptive_aura'
                ? 'bg-gradient-to-r from-cyan-500/20 to-emerald-500/20 text-white border-cyan-500/60 shadow-lg shadow-cyan-950/40'
                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            <Palette className="w-4 h-4 text-cyan-400" />
            <span>Адаптивный Резонанс & Аура</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('alignment_spectra')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-mono font-bold transition cursor-pointer border whitespace-nowrap ${
              activeTab === 'alignment_spectra'
                ? 'bg-gradient-to-r from-amber-500/20 to-cyan-500/20 text-white border-amber-500/60 shadow-lg shadow-amber-950/40'
                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
            }`}
          >
            <Waves className="w-4 h-4 text-amber-400" />
            <span>Спектры Квантовой Сонастройки ({QUANTUM_ALIGNMENT_THEMES.length})</span>
          </button>
        </div>

        {/* --- TAB 1: ADAPTIVE RESONANCE & QUANTUM AURA ENGINE --- */}
        {activeTab === 'adaptive_aura' && (
          <div className="relative z-10 space-y-5 max-h-[60vh] overflow-y-auto pr-1">
            
            {/* 1. Theme Engine Sync Modes */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase tracking-wider text-slate-300 font-bold flex items-center gap-2">
                  <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                  Режим Автоматической Синхронизации Темы:
                </span>
                <span className="text-[10px] font-mono text-cyan-300">
                  Активен: <b>{syncMode}</b>
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Mode 1: Hybrid Reactive */}
                <button
                  type="button"
                  onClick={() => handleSelectSyncMode('hybrid_reactive')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    syncMode === 'hybrid_reactive'
                      ? 'bg-cyan-950/40 border-cyan-400/80 shadow-lg shadow-cyan-950/50'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>🌌</span> Гибридный Реактивный
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold">
                      РЕКОМЕНДУЕМЫЙ
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Во время воспроизведения Hemi-Sync или программ палитра и шрифты следуют за частотой, а в паузах мягко возвращаются к вашей Квантовой Ауре.
                  </p>
                </button>

                {/* Mode 2: Quantum Aura */}
                <button
                  type="button"
                  onClick={() => handleSelectSyncMode('quantum_aura')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    syncMode === 'quantum_aura'
                      ? 'bg-purple-950/40 border-purple-400/80 shadow-lg shadow-purple-950/50'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>🔮</span> Персональная Квантовая Аура
                    </span>
                    <span 
                      className="w-3 h-3 rounded-full border border-white"
                      style={{ backgroundColor: auraProfile.hex }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Постоянная фиксация темы на персональном спектре вашей ауры (Цветовой круг), отражая внутреннее архетипическое состояние.
                  </p>
                </button>

                {/* Mode 3: Frequency Resonance */}
                <button
                  type="button"
                  onClick={() => handleSelectSyncMode('frequency')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    syncMode === 'frequency'
                      ? 'bg-amber-950/40 border-amber-400/80 shadow-lg shadow-amber-950/50'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>⚡</span> Частотный Резонанс Hemi-Sync
                    </span>
                    <span className="text-[10px] font-mono text-amber-300">174–1111 Гц</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Строгая привязка хроматической среды к воспроизводимой несущей или бинауральной частоте без отката.
                  </p>
                </button>

                {/* Mode 4: Manual */}
                <button
                  type="button"
                  onClick={() => handleSelectSyncMode('manual')}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    syncMode === 'manual'
                      ? 'bg-slate-800 border-white shadow-lg'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>🎯</span> Ручной Режим
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">Фиксированный</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Статичная палитра без автоматических изменений. Выберите любую фиксированную тему во вкладке «Спектры».
                  </p>
                </button>
              </div>
            </div>

            {/* 2. Current Quantum Aura Card & Launch Color Wheel */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg border shadow-lg transition flex-shrink-0"
                  style={{
                    backgroundColor: `${auraProfile.hex}25`,
                    borderColor: auraProfile.hex,
                    boxShadow: `0 0 16px ${auraProfile.hex}50`
                  }}
                >
                  <Palette className="w-5 h-5" style={{ color: auraProfile.hex }} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
                      ВАША КВАНТОВАЯ АУРА
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {auraProfile.chakra.split(' ')[0]} · {auraProfile.frequencyHz} Гц
                    </span>
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5">
                    {auraProfile.name}
                  </div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full border border-white/40" style={{ backgroundColor: auraProfile.leftColor }} title="Левое полушарие" />
                      <div className="w-3 h-3 rounded-full border border-white/40" style={{ backgroundColor: auraProfile.centerColor }} title="Центральный меридиан" />
                      <div className="w-3 h-3 rounded-full border border-white/40" style={{ backgroundColor: auraProfile.rightColor }} title="Правое полушарие" />
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">
                      HEX: <b className="text-slate-200">{auraProfile.hex}</b>
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleOpenColorWheel}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500/20 to-emerald-500/20 hover:from-cyan-500/30 hover:to-emerald-500/30 text-cyan-200 hover:text-white border border-cyan-500/40 font-mono text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <span>Настроить в Цветовом Круге 💎</span>
                <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
              </button>
            </div>

            {/* 3. Adaptive Sacred Typography Engine */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Type className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
                    Адаптивная Сакральная Типографика:
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleToggleTypography}
                  className={`px-3 py-1 rounded-full text-xs font-mono font-bold transition border cursor-pointer ${
                    isTypoEnabled
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-md shadow-amber-950/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {isTypoEnabled ? '✓ ВКЛЮЧЕНА' : 'ВЫКЛЮЧЕНА'}
                </button>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Гарнитура интерфейса динамически перенастраивается под характер активной частоты, создавая целостный сенсорный контур восприятия.
              </p>

              {/* Typography Profiles Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {Object.values(TYPOGRAPHY_PROFILES).map((typo) => {
                  const isCurrent = currentSnapshot?.typography?.id === typo.id;
                  return (
                    <div
                      key={typo.id}
                      className={`p-2.5 rounded-lg border transition ${
                        isCurrent
                          ? 'bg-slate-800/90 border-amber-400/70 shadow-sm'
                          : 'bg-slate-950/60 border-slate-800/80'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                          {isCurrent && <Check className="w-3 h-3 text-amber-400 stroke-[3]" />}
                          <span>{typo.name}</span>
                        </span>
                        <span className="text-[9px] font-mono text-slate-400 uppercase">
                          {typo.accentStyle}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 line-clamp-2">
                        {typo.description}
                      </div>
                      <div 
                        className="mt-1.5 pt-1 border-t border-slate-800 text-xs tracking-wide text-amber-300 truncate font-semibold"
                        style={{ fontFamily: typo.headingFont }}
                      >
                        QUANTUM RESONANCE · Квантовый Резонанс
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* --- TAB 2: QUANTUM ALIGNMENT SPECTRA CARDS --- */}
        {activeTab === 'alignment_spectra' && (
          <div className="relative z-10 space-y-4">
            
            {/* Alignment Score Auto-Sync Banner */}
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div 
                  className="w-11 h-11 rounded-xl flex items-center justify-center font-display font-black text-base border transition shadow-lg"
                  style={{
                    background: `${currentActiveTheme.primaryColor}20`,
                    borderColor: currentActiveTheme.primaryColor,
                    color: currentActiveTheme.accentColor,
                    boxShadow: `0 0 15px ${currentActiveTheme.glowColor}40`
                  }}
                >
                  {currentActiveTheme.frequency >= 100 ? `${Math.round(currentActiveTheme.frequency)}` : `${currentActiveTheme.frequency}`}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-amber-400">
                      {isAutoSync ? '⚡ АВТО-СИНХРОНИЗАЦИЯ С ПОЛЕМ' : '🎯 РУЧНОЙ ВЫБОР'}
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      · Индекс дня: <b className="text-white">{currentScore}%</b>
                    </span>
                  </div>
                  <div className="text-sm font-semibold text-slate-200 mt-0.5">
                    Спектр: <span style={{ color: currentActiveTheme.accentColor }}>{currentActiveTheme.name}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleToggleAutoSync}
                className={`w-full sm:w-auto px-4 py-2 rounded-xl font-mono text-xs font-bold transition flex items-center justify-center gap-2 border cursor-pointer ${
                  isAutoSync
                    ? 'bg-gradient-to-r from-amber-500/20 to-cyan-500/20 text-white border-amber-500/60 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-slate-600'
                }`}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isAutoSync ? 'text-amber-400 animate-spin' : 'text-slate-400'}`} style={{ animationDuration: '6s' }} />
                <span>{isAutoSync ? 'Авто-резонанс (ВКЛ)' : 'Включить Авто-резонанс'}</span>
              </button>
            </div>

            {/* Theme Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[48vh] overflow-y-auto pr-1">
              {QUANTUM_ALIGNMENT_THEMES.map((theme) => {
                const isSelected = activeThemeId === theme.id;
                const isPlayingThis = playingAuditionHz === theme.frequency;
                const isAutoMatch = isAutoSync && autoPredictedTheme.id === theme.id;

                return (
                  <div
                    key={theme.id}
                    className={`group relative p-3 rounded-xl border transition-all duration-300 flex flex-col justify-between cursor-pointer ${
                      isSelected
                        ? 'bg-slate-900/90 shadow-xl'
                        : 'bg-slate-900/50 hover:bg-slate-900/80 border-slate-800 hover:border-slate-700'
                    }`}
                    style={{
                      borderColor: isSelected ? theme.primaryColor : undefined,
                      boxShadow: isSelected ? `0 0 20px ${theme.glowColor}30` : undefined
                    }}
                    onClick={() => handleSelectTheme(theme)}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <span 
                            className="font-mono font-black text-sm px-2 py-0.5 rounded-md border"
                            style={{
                              color: theme.primaryColor,
                              borderColor: `${theme.primaryColor}50`,
                              backgroundColor: `${theme.primaryColor}15`
                            }}
                          >
                            {theme.frequency} Гц
                          </span>
                          {isAutoMatch && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                              Авто
                            </span>
                          )}
                        </div>

                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                          {theme.tierCode}
                        </span>
                      </div>

                      <h3 className="font-display text-xs sm:text-sm font-bold text-slate-100 group-hover:text-white transition leading-snug mb-1">
                        {theme.name}
                      </h3>
                      <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mb-2.5">
                        {theme.description}
                      </p>
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5 mb-2.5 p-1 rounded-lg bg-slate-950/80 border border-slate-800/80">
                        <div className="w-4 h-4 rounded-md flex-shrink-0" style={{ backgroundColor: theme.primaryColor }} title="Primary" />
                        <div className="w-4 h-4 rounded-md flex-shrink-0" style={{ backgroundColor: theme.secondaryColor }} title="Secondary" />
                        <div className="w-4 h-4 rounded-md flex-shrink-0" style={{ backgroundColor: theme.accentColor }} title="Accent" />
                        <div 
                          className="flex-1 h-4 rounded-md" 
                          style={{ background: `linear-gradient(90deg, ${theme.primaryColor}, ${theme.accentColor})` }} 
                        />
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            playToneAudition(theme.frequency);
                          }}
                          className={`px-2 py-1 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition border cursor-pointer ${
                            isPlayingThis
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-md shadow-amber-500/20'
                              : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300 border-slate-700/80'
                          }`}
                          title="Прослушать тон частоты"
                        >
                          {isPlayingThis ? <Volume2 className="w-3 h-3 text-amber-400 animate-pulse" /> : <VolumeX className="w-3 h-3 text-slate-400" />}
                          <span className="text-[10px]">{isPlayingThis ? 'Играет' : 'Тон'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectTheme(theme);
                          }}
                          className={`flex-1 py-1 px-2.5 rounded-lg text-xs font-mono font-bold transition flex items-center justify-center gap-1.5 border cursor-pointer ${
                            isSelected
                              ? 'bg-white text-slate-950 border-white font-black shadow-md'
                              : 'bg-slate-800/90 hover:bg-slate-800 text-slate-200 border-slate-700'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                              <span>Активна</span>
                            </>
                          ) : (
                            <span>Выбрать</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="relative z-10 mt-4 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-cyan-400 flex-shrink-0" />
            <span>Палитра мгновенно адаптирует фоновые световые градиенты, границы карточек и типографику.</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition border border-slate-700 cursor-pointer"
          >
            Готово
          </button>
        </div>

      </div>
    </div>
  );
};

export default QuantumAlignmentThemeSwitcherModal;
