import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { 
  QUANTUM_ALIGNMENT_THEMES, 
  QuantumAlignmentTheme, 
  getThemeById, 
  getThemeByScore, 
  applyAlignmentThemeToDOM, 
  THEME_STORAGE_KEY, 
  AUTO_SYNC_STORAGE_KEY 
} from './quantumThemePresets';
import { QuantumAlignmentThemeSwitcherModal } from './QuantumAlignmentThemeSwitcherModal';
import { HrvBiometricGlowModal } from './HrvBiometricGlowModal';
import { hrvSimulationEngine, HrvBiometricState, HRV_PRESETS_INFO } from './hrvSimulationEngine';
import { adaptiveThemeEngine } from '../../utils/adaptiveThemeEngine';
import { engine } from '../../quantumbless';
import { Heart, Activity } from 'lucide-react';

export type QuantumThemeId = 'aura_obsidian' | 'warm_monastic' | 'ethereal_aurora';

export const ThemeAndGlowManager: React.FC = () => {
  const [currentAlignmentTheme, setCurrentAlignmentTheme] = useState<QuantumAlignmentTheme>(() => {
    try {
      const savedId = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedId) return getThemeById(savedId);
    } catch {}
    return getThemeById('phase_3_639');
  });

  const [isAutoSync, setIsAutoSync] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTO_SYNC_STORAGE_KEY) === 'true';
    } catch {
      return true; // default enabled
    }
  });

  const [activeBandColor, setActiveBandColor] = useState<string>('#00f0ff');
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isHrvModalOpen, setIsHrvModalOpen] = useState<boolean>(false);
  const [isHrvWidgetVisible, setIsHrvWidgetVisible] = useState<boolean>(true);
  const [themeShiftBanner, setThemeShiftBanner] = useState<{ name: string; typography: string; color: string } | null>(null);

  // HRV Biometric State Subscription
  const [hrvState, setHrvState] = useState<HrvBiometricState>(() => hrvSimulationEngine.getState());

  useEffect(() => {
    const unsub = hrvSimulationEngine.subscribe((next) => {
      setHrvState(next);
    });
    return () => unsub();
  }, []);

  // Synchronize score and evaluate auto-sync theme
  const evaluateAutoSync = useCallback(() => {
    try {
      let score = 0;
      // 1. Gratitude
      const rawG = localStorage.getItem('qb_quantum_gratitude_log');
      if (rawG) {
        const parsed = JSON.parse(rawG);
        if (Array.isArray(parsed) && parsed.length > 0) {
          score += parsed.length >= 2 ? 20 : 10;
        }
      }
      // 2. Affirmation
      const today = new Date().toLocaleDateString('ru-RU');
      const synced = localStorage.getItem('qb_daily_affirmation_synced_date') === today;
      const inquiry = localStorage.getItem(`qb_inquiry_done_${today}`) === 'true';
      if (synced && inquiry) score += 20;
      else if (synced || inquiry) score += 10;

      // 3. Breath
      const rawB = localStorage.getItem('quantum_breath_session_logs') || localStorage.getItem('qb_breath_sessions');
      if (rawB && rawB !== '0') score += 20;

      // 4. Intention / Bridge
      if (engine.state.dailyIntention?.bridgeActivated) score += 20;
      else if (engine.state.dailyIntention?.text) score += 10;

      // 5. Deeds
      const deeds = (engine.state.deedsCompleted?.length || 0) + (engine.state.asceticisms?.length || 0);
      if (deeds > 0) score += 20;

      if (score === 0) score = 65; // baseline

      const themeForScore = getThemeByScore(score);
      setCurrentAlignmentTheme(themeForScore);
      applyAlignmentThemeToDOM(themeForScore, true);
    } catch (e) {
      console.warn('Auto-sync calculation error', e);
    }
  }, []);

  // Initial application on mount
  useEffect(() => {
    try {
      adaptiveThemeEngine.reapplyCurrentState();
      const savedAuto = localStorage.getItem(AUTO_SYNC_STORAGE_KEY);
      const shouldAuto = savedAuto === null ? true : savedAuto === 'true';
      setIsAutoSync(shouldAuto);

      if (shouldAuto) {
        evaluateAutoSync();
      } else {
        const savedId = localStorage.getItem(THEME_STORAGE_KEY) || 'phase_3_639';
        const t = getThemeById(savedId);
        setCurrentAlignmentTheme(t);
        applyAlignmentThemeToDOM(t, false);
      }
    } catch {}
  }, [evaluateAutoSync]);

  // Global listeners for audio state, keyboard shortcuts [T, H], and theme events
  useEffect(() => {
    const handleAudio = (e: any) => {
      if (e.detail) {
        setIsPlayingAudio(Boolean(e.detail.isPlaying));
        // Feed into Adaptive Theme & Typography Engine
        adaptiveThemeEngine.handleAudioStateChange(e.detail);

        if (e.detail.color) {
          setActiveBandColor(e.detail.color);
        } else if (e.detail.bandName) {
          const b = String(e.detail.bandName).toLowerCase();
          if (b.includes('delta')) setActiveBandColor('#6366f1');
          else if (b.includes('theta')) setActiveBandColor('#38bdf8');
          else if (b.includes('alpha')) setActiveBandColor('#34d399');
          else if (b.includes('beta')) setActiveBandColor('#fbbf24');
          else if (b.includes('gamma')) setActiveBandColor('#c084fc');
          else setActiveBandColor('#00f0ff');
        }
      }
    };

    const handleThemeShifted = (e: any) => {
      if (e.detail) {
        setThemeShiftBanner({
          name: e.detail.name || 'Квантовый Резонанс',
          typography: e.detail.typography?.name || '',
          color: e.detail.primaryColor || '#06b6d4'
        });
        const timer = setTimeout(() => setThemeShiftBanner(null), 3600);
        return () => clearTimeout(timer);
      }
    };

    const handleAuraProfileChanged = (e: any) => {
      if (e.detail) {
        const mode = adaptiveThemeEngine.getSyncMode();
        if (mode === 'quantum_aura' || mode === 'hybrid_reactive') {
          adaptiveThemeEngine.applyQuantumAuraTheme(e.detail);
        }
      }
    };

    const handleThemeSwitchEvent = (e: any) => {
      if (e.detail?.themeId) {
        const t = getThemeById(e.detail.themeId);
        setCurrentAlignmentTheme(t);
        setIsAutoSync(false);
        applyAlignmentThemeToDOM(t, false);
      } else if (e.detail?.theme) {
        // legacy theme trigger
        const tName = e.detail.theme;
        if (tName === 'warm_monastic') {
          const t = getThemeById('phase_4_741');
          setCurrentAlignmentTheme(t);
          applyAlignmentThemeToDOM(t, false);
        } else if (tName === 'ethereal_aurora') {
          const t = getThemeById('phase_2_528');
          setCurrentAlignmentTheme(t);
          applyAlignmentThemeToDOM(t, false);
        } else {
          const t = getThemeById('phase_1_432');
          setCurrentAlignmentTheme(t);
          applyAlignmentThemeToDOM(t, false);
        }
      }
    };

    const handleOpenModal = () => {
      setIsModalOpen(true);
    };

    const handleOpenHrvModal = () => {
      setIsHrvModalOpen(true);
    };

    const handleStateMutation = () => {
      try {
        const savedAuto = localStorage.getItem(AUTO_SYNC_STORAGE_KEY) === 'true';
        if (savedAuto) {
          evaluateAutoSync();
        }
      } catch {}
    };

    // Keyboard shortcuts:
    // 'T' = Theme Switcher
    // 'H' = HRV Biometric Glow Simulator
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      const isInput = activeTag === 'input' || activeTag === 'textarea' || (document.activeElement as any)?.isContentEditable;
      if (isInput) return;

      if ((e.key === 't' || e.key === 'T' || e.key === 'е' || e.key === 'Е') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setIsModalOpen(prev => !prev);
      } else if ((e.key === 'h' || e.key === 'H' || e.key === 'р' || e.key === 'Р') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setIsHrvModalOpen(prev => !prev);
      }
    };

    window.addEventListener('quantum:audioStateChanged', handleAudio);
    window.addEventListener('quantum:themeShifted', handleThemeShifted);
    window.addEventListener('quantum:auraProfileChanged', handleAuraProfileChanged);
    window.addEventListener('quantum:switchTheme', handleThemeSwitchEvent);
    window.addEventListener('quantum:openThemeSwitcher', handleOpenModal);
    window.addEventListener('quantum:openHrvGlowModal', handleOpenHrvModal);
    window.addEventListener('quantum:stateChanged', handleStateMutation);
    window.addEventListener('quantum:breathLogAdded', handleStateMutation);
    window.addEventListener('quantum:gratitudeAdded', handleStateMutation);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('quantum:audioStateChanged', handleAudio);
      window.removeEventListener('quantum:themeShifted', handleThemeShifted);
      window.removeEventListener('quantum:auraProfileChanged', handleAuraProfileChanged);
      window.removeEventListener('quantum:switchTheme', handleThemeSwitchEvent);
      window.removeEventListener('quantum:openThemeSwitcher', handleOpenModal);
      window.removeEventListener('quantum:openHrvGlowModal', handleOpenHrvModal);
      window.removeEventListener('quantum:stateChanged', handleStateMutation);
      window.removeEventListener('quantum:breathLogAdded', handleStateMutation);
      window.removeEventListener('quantum:gratitudeAdded', handleStateMutation);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [evaluateAutoSync]);

  // Compute active glow color with chromatic cardiac bio-blend
  const activeGlowColor = useMemo(() => {
    const baseColor = activeBandColor || currentAlignmentTheme.glowColor;
    if (!hrvState.isSyncEnabled || !hrvState.chromaticHeartShift) {
      return baseColor;
    }
    // Blend with heart resonance spectrum depending on coherence:
    // High coherence (>80%): Emerald / Rose heart bloom
    if (hrvState.coherencePercent >= 85) {
      return '#10b981'; // Heart Chakra Emerald
    } else if (hrvState.coherencePercent <= 35) {
      return '#f43f5e'; // Sympathetic Red/Rose
    }
    return baseColor;
  }, [activeBandColor, currentAlignmentTheme.glowColor, hrvState.isSyncEnabled, hrvState.chromaticHeartShift, hrvState.coherencePercent]);

  const secondaryGlowColor = useMemo(() => {
    return currentAlignmentTheme.secondaryColor || '#8338ec';
  }, [currentAlignmentTheme.secondaryColor]);

  // Real-time pulse bloom scale for the background glow
  const currentPulseScale = useMemo(() => {
    if (!hrvState.isSyncEnabled || !hrvState.pulseBloomEnabled) return 1.0;
    return 1 + hrvState.systolicImpulse * (hrvState.pulseBloomAmplitude * 0.35);
  }, [hrvState.isSyncEnabled, hrvState.pulseBloomEnabled, hrvState.systolicImpulse, hrvState.pulseBloomAmplitude]);

  return (
    <>
      <style>{`
        /* Smooth Global Palette Transitions & HRV Dynamic Glow Parameters */
        :root {
          --quantum-active-glow: ${activeGlowColor};
          --quantum-alignment-frequency: ${currentAlignmentTheme.frequency};
          --quantum-hrv-bpm: ${Math.round(hrvState.heartRate)};
          --quantum-hrv-rmssd: ${Math.round(hrvState.rmssd)}ms;
          --quantum-hrv-coherence: ${hrvState.coherencePercent}%;
          --quantum-hrv-glow-intensity: ${hrvState.isSyncEnabled ? hrvState.effectiveGlowIntensity : 1.0};
          --quantum-hrv-pulse-scale: ${currentPulseScale};
        }

        body, .app-root {
          transition: background 0.7s cubic-bezier(0.16, 1, 0.3, 1), 
                      border-color 0.5s ease, 
                      color 0.4s ease;
        }

        /* Ambient glow when audio or quantum generator is active */
        ${isPlayingAudio ? `
          .app-root {
            transition: box-shadow 0.8s ease-in-out;
          }
          .quantum-ambient-reactive {
            box-shadow: inset 0 0 30px ${activeBandColor}20, 0 0 25px ${activeBandColor}18 !important;
            border-color: ${activeBandColor}70 !important;
          }
        ` : ''}

        /* Ambient Aura Edge Accent */
        .quantum-alignment-aura-border {
          box-shadow: 0 0 25px ${activeGlowColor}25;
          border-color: ${currentAlignmentTheme.primaryColor}50;
        }

        /* Ambient HRV Pulsing Glow Filter */
        .quantum-hrv-pulsing-glow {
          filter: drop-shadow(0 0 ${Math.round(18 * (hrvState.isSyncEnabled ? hrvState.effectiveGlowIntensity : 1))}px ${activeGlowColor}40);
        }
      `}</style>

      {/* --- DYNAMIC AMBIENT HRV BACKGROUND GLOW LAYER --- */}
      <div 
        id="quantumHrvAmbientGlow" 
        className="quantum-hrv-ambient-glow-layer pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
        style={{
          opacity: hrvState.isSyncEnabled ? Math.min(0.95, 0.42 * hrvState.effectiveGlowIntensity) : 0.32,
          transition: 'opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1), transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          transform: `scale(${currentPulseScale})`,
          willChange: 'opacity, transform'
        }}
      >
        {/* Radial Orb 1: Upper Left / Center */}
        <div 
          className="absolute -top-[12%] left-[12%] w-[70vw] h-[70vw] max-w-[950px] max-h-[950px] rounded-full blur-[130px] pointer-events-none transition-colors duration-700"
          style={{
            background: `radial-gradient(circle, ${activeGlowColor}50 0%, ${activeGlowColor}18 45%, transparent 70%)`
          }}
        />
        {/* Radial Orb 2: Lower Right */}
        <div 
          className="absolute -bottom-[16%] right-[8%] w-[65vw] h-[65vw] max-w-[900px] max-h-[900px] rounded-full blur-[150px] pointer-events-none transition-colors duration-700"
          style={{
            background: `radial-gradient(circle, ${secondaryGlowColor}40 0%, ${secondaryGlowColor}12 50%, transparent 75%)`
          }}
        />
      </div>

      {/* --- FLOATING THEME & TYPOGRAPHY SHIFT NOTIFICATION BANNER --- */}
      {themeShiftBanner && (
        <div 
          className="fixed top-16 sm:top-20 right-3 sm:right-4 z-50 w-[calc(100vw-24px)] max-w-xs sm:max-w-sm p-3 rounded-2xl bg-slate-950/95 border backdrop-blur-2xl shadow-2xl flex items-center gap-3 transition-all duration-300 pointer-events-none"
          style={{
            borderColor: `${themeShiftBanner.color}60`,
            boxShadow: `0 0 30px ${themeShiftBanner.color}35`
          }}
        >
          <div 
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-sm shadow-inner"
            style={{
              backgroundColor: `${themeShiftBanner.color}25`,
              border: `1px solid ${themeShiftBanner.color}80`
            }}
          >
            🎨
          </div>
          <div className="overflow-hidden min-w-0">
            <div className="text-[9px] font-mono uppercase tracking-wider text-slate-400">
              Хроматический Сдвиг Поля
            </div>
            <div className="text-xs font-bold text-white truncate">
              {themeShiftBanner.name}
            </div>
            {themeShiftBanner.typography && (
              <div className="text-[10px] font-mono text-cyan-300 truncate">
                Шрифт: {themeShiftBanner.typography}
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- FLOATING BIOMETRIC HRV GLOW HUD DOCK --- */}
      {isHrvWidgetVisible && (
        <aside
          aria-label="HRV биометрический пульс и модулятор свечения"
          className="fixed bottom-4 left-3 sm:left-4 z-40 flex items-center gap-2 group max-w-[calc(100vw-24px)]"
        >
          <button
            type="button"
            onClick={() => setIsHrvModalOpen(true)}
            className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-950/85 hover:bg-slate-900 border border-slate-800 hover:border-rose-500/50 backdrop-blur-xl text-slate-200 text-xs font-mono shadow-xl transition-all hover:scale-103 cursor-pointer group"
            title="Открыть Биометрический HRV-Модулятор Свечения [H]"
          >
            {/* Heartbeat Animated Icon */}
            <div className="relative flex items-center justify-center">
              <Heart 
                className="w-4 h-4 transition-transform duration-75"
                style={{
                  color: hrvState.coherencePercent >= 85 ? '#10b981' : hrvState.activePreset === 'stress_turbulence' ? '#f43f5e' : '#fb7185',
                  fill: hrvState.coherencePercent >= 85 ? '#10b981' : hrvState.activePreset === 'stress_turbulence' ? '#f43f5e' : '#fb7185',
                  transform: `scale(${1 + hrvState.systolicImpulse * 0.45})`
                }}
              />
              {hrvState.isSyncEnabled && (
                <span 
                  className="absolute inset-0 rounded-full animate-ping opacity-60 pointer-events-none"
                  style={{
                    backgroundColor: hrvState.coherencePercent >= 85 ? '#10b981' : '#fb7185'
                  }}
                />
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="font-bold text-white">
                {Math.round(hrvState.heartRate)} <span className="text-[10px] text-slate-400 font-normal">BPM</span>
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-emerald-400 text-[11px]">
                {Math.round(hrvState.rmssd)} <span className="text-[9px] text-slate-400">мс</span>
              </span>
              <span className="hidden sm:inline text-slate-600">·</span>
              <span className="hidden sm:inline text-[10px] text-cyan-300 font-semibold">
                {hrvState.coherencePercent}% Когер.
              </span>
            </div>

            {/* Glowing Sync Pill */}
            <div 
              className="w-2 h-2 rounded-full transition-colors shrink-0"
              style={{
                backgroundColor: hrvState.isSyncEnabled ? activeGlowColor : '#64748b',
                boxShadow: hrvState.isSyncEnabled ? `0 0 8px ${activeGlowColor}` : 'none'
              }}
              title={hrvState.isSyncEnabled ? `Свечение: ${hrvState.effectiveGlowIntensity.toFixed(2)}x` : 'Синхронизация выкл.'}
            />
          </button>
        </aside>
      )}

      {/* Global Theme Switcher Modal [T] */}
      <QuantumAlignmentThemeSwitcherModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      {/* HRV Biometric Glow Simulator Modal [H] */}
      <HrvBiometricGlowModal
        isOpen={isHrvModalOpen}
        onClose={() => setIsHrvModalOpen(false)}
        activeThemeColor={activeGlowColor}
      />
    </>
  );
};
export default ThemeAndGlowManager;
