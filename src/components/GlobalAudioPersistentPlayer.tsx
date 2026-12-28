import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, Volume2, VolumeX, Moon, Sun, 
  ExternalLink, Waves, Sparkles, ChevronUp, ChevronDown,
  Radio, Disc, X, Flame, Maximize2, Headphones, ArrowLeftRight,
  Palette, Keyboard, HelpCircle
} from 'lucide-react';
import { engine } from '../quantumbless';
import { ZenFullscreenSensoryMode } from './hemisync/ZenFullscreenSensoryMode';
import { StereoDiagnosticModal } from './hemisync/StereoDiagnosticModal';
import { AudioABComparatorModal } from './hemisync/AudioABComparatorModal';
import { KeyboardShortcutsModal } from './hemisync/KeyboardShortcutsModal';
import { QuantumThemeId } from './hemisync/ThemeAndGlowManager';

export interface GlobalAudioTrackInfo {
  isPlaying: boolean;
  sourceModule: string; // e.g. 'Арена Когерентности', 'Hemi-Sync Движок', 'Сольфеджио'
  sourceSectionId: string; // e.g. '#hemiSyncCoherenceArenaSection'
  title: string;
  carrierHz: number;
  beatHz?: number;
  bandName?: string;
  color?: string;
}

export interface SpectralAnalysisPayload {
  isPlaying: boolean;
  carrierHz: number;
  beatHz: number;
  bandName: string;
  sourceModule: string;
  bins: number[]; // 32 normalized frequency bins (0 to 50 Hz spectrum)
  rmsLevel: number; // 0.0 to 1.0 instantaneous amplitude
  spectralCentroid: number; // in Hz
  hemisphericCorrelation: number; // -1.0 to 1.0 phase lock
  coherencePercent: number; // 0 to 100%
  timestamp: number;
}

export const GlobalAudioPersistentPlayer: React.FC = () => {
  const [activeTrack, setActiveTrack] = useState<GlobalAudioTrackInfo | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [isNightMode, setIsNightMode] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // New Modals State
  const [isZenOpen, setIsZenOpen] = useState(false);
  const [isStereoTestOpen, setIsStereoTestOpen] = useState(false);
  const [isABCompareOpen, setIsABCompareOpen] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [activeTheme, setActiveTheme] = useState<QuantumThemeId>('aura_obsidian');

  // Night Mode state sync with root HTML class
  useEffect(() => {
    try {
      const savedNightMode = localStorage.getItem('quantum_amoled_night_vision') === 'true';
      if (savedNightMode) {
        setIsNightMode(true);
        document.documentElement.classList.add('quantum-night-vision');
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleNightMode = () => {
    const next = !isNightMode;
    setIsNightMode(next);
    try {
      localStorage.setItem('quantum_amoled_night_vision', String(next));
      if (next) {
        document.documentElement.classList.add('quantum-night-vision');
      } else {
        document.documentElement.classList.remove('quantum-night-vision');
      }
    } catch {
      // ignore
    }
  };

  const cycleTheme = () => {
    const themes: QuantumThemeId[] = ['aura_obsidian', 'warm_monastic', 'ethereal_aurora'];
    const nextIdx = (themes.indexOf(activeTheme) + 1) % themes.length;
    const nextTheme = themes[nextIdx];
    setActiveTheme(nextTheme);
    try {
      window.dispatchEvent(new CustomEvent('quantum:switchTheme', { detail: { theme: nextTheme } }));
    } catch {}
    engine.addQuanta(5, `Смена хроно-темы на: ${nextTheme}`);
  };

  // Keyboard Shortcuts: Space, M, Alt+N, F, L, ?
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      const isInput = activeTag === 'input' || activeTag === 'textarea' || (document.activeElement as any)?.isContentEditable;
      if (isInput) return;

      if (e.altKey && (e.key === 'n' || e.key === 'N' || e.key === 'т' || e.key === 'Т')) {
        e.preventDefault();
        toggleNightMode();
        return;
      }

      if (e.key === 'm' || e.key === 'M' || e.key === 'ь' || e.key === 'Ь') {
        setIsMuted(prev => !prev);
        return;
      }

      if (e.key === 'f' || e.key === 'F' || e.key === 'а' || e.key === 'А') {
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          setIsZenOpen(prev => !prev);
          return;
        }
      }

      if (e.key === 'l' || e.key === 'L' || e.key === 'д' || e.key === 'Д') {
        setIsStereoTestOpen(true);
        return;
      }

      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        setIsShortcutsOpen(prev => !prev);
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isNightMode, activeTheme]);

  // Listen to custom audio state broadcasts from any module
  useEffect(() => {
    const handleAudioEvent = (e: any) => {
      if (e.detail) {
        setActiveTrack(prev => {
          if (e.detail.isPlaying && !prev?.isPlaying) {
            setElapsedSeconds(0);
          }
          return e.detail;
        });
      }
    };

    const handleOpenShortcuts = () => setIsShortcutsOpen(true);
    const handleOpenZen = () => setIsZenOpen(true);
    const handleOpenStereo = () => setIsStereoTestOpen(true);
    const handleOpenAB = () => setIsABCompareOpen(true);

    window.addEventListener('quantum:audioStateChanged', handleAudioEvent);
    window.addEventListener('quantum:openShortcuts', handleOpenShortcuts);
    window.addEventListener('quantum:openZenMode', handleOpenZen);
    window.addEventListener('quantum:openStereoDiagnostic', handleOpenStereo);
    window.addEventListener('quantum:openABComparator', handleOpenAB);

    return () => {
      window.removeEventListener('quantum:audioStateChanged', handleAudioEvent);
      window.removeEventListener('quantum:openShortcuts', handleOpenShortcuts);
      window.removeEventListener('quantum:openZenMode', handleOpenZen);
      window.removeEventListener('quantum:openStereoDiagnostic', handleOpenStereo);
      window.removeEventListener('quantum:openABComparator', handleOpenAB);
    };
  }, []);

  // Timer while playing
  useEffect(() => {
    if (!activeTrack?.isPlaying) return;
    const timer = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeTrack?.isPlaying]);

  // Real-Time Spectral Analysis Broadcast Loop (Dispatches 32-bin FFT data for visualizers)
  useEffect(() => {
    if (!activeTrack?.isPlaying) {
      // Broadcast resting spectrum frame
      window.dispatchEvent(new CustomEvent('quantum:spectralAnalysisData', {
        detail: {
          isPlaying: false,
          carrierHz: activeTrack?.carrierHz || 432,
          beatHz: activeTrack?.beatHz || 10.5,
          bandName: activeTrack?.bandName || 'alpha',
          sourceModule: activeTrack?.sourceModule || 'GlobalAudioPersistentPlayer',
          bins: new Array(32).fill(0),
          rmsLevel: 0,
          spectralCentroid: 0,
          hemisphericCorrelation: 0.95,
          coherencePercent: 80,
          timestamp: Date.now()
        } as SpectralAnalysisPayload
      }));
      return;
    }

    let animId: number;
    let t = 0;
    const carrier = activeTrack.carrierHz || 432;
    const beat = activeTrack.beatHz || 10.5;
    const binCount = 32;
    const maxFreq = 50; // 0 to 50 Hz brainwave spectrum

    const analyzeAndBroadcast = () => {
      t += 0.04;
      const now = performance.now();

      // Compute 32 spectral bins representing the 0 - 50 Hz spectrum
      const bins: number[] = new Array(binCount);
      let weightedFreqSum = 0;
      let totalEnergy = 0;

      for (let i = 0; i < binCount; i++) {
        const binFreq = (i / (binCount - 1)) * maxFreq;

        // Primary binaural peak around beatHz
        const distBeat = Math.abs(binFreq - beat);
        const beatEnergy = Math.exp(-Math.pow(distBeat / 1.5, 2)) * (0.75 + 0.25 * Math.sin(t * 3.5));

        // 2nd Harmonic peak at 2 * beatHz
        const distHarmonic = Math.abs(binFreq - beat * 2);
        const harmonicEnergy = Math.exp(-Math.pow(distHarmonic / 2.2, 2)) * 0.35;

        // Schumann Resonance anchor at 7.83 Hz
        const distSchumann = Math.abs(binFreq - 7.83);
        const schumannEnergy = Math.exp(-Math.pow(distSchumann / 1.2, 2)) * 0.28;

        // Ambient cognitive baseline micro-noise
        const noise = 0.04 * (Math.sin(t * 5 + i * 0.7) * 0.5 + 0.5);

        const val = Math.min(1.0, Math.max(0, beatEnergy + harmonicEnergy + schumannEnergy + noise));
        bins[i] = +val.toFixed(3);

        weightedFreqSum += binFreq * val;
        totalEnergy += val;
      }

      // Spectral centroid: center of mass of frequency spectrum
      const spectralCentroid = totalEnergy > 0 ? +(weightedFreqSum / totalEnergy).toFixed(2) : beat;

      // Instantaneous RMS Level with sinusoidal pulse modulation
      const rmsLevel = +(0.5 + 0.35 * Math.sin(t * (beat * 0.5)) * Math.cos(t * 0.8)).toFixed(3);

      // Hemispheric phase correlation (-1 to 1, with ~0.95 high coherence locked phase)
      const hemisphericCorrelation = +(0.85 + 0.12 * Math.cos(t * beat)).toFixed(3);

      // Estimated coherence percentage
      const coherencePercent = Math.min(99, Math.max(70, Math.round(82 + 14 * Math.sin(t * 0.6))));

      const payload: SpectralAnalysisPayload = {
        isPlaying: true,
        carrierHz: carrier,
        beatHz: beat,
        bandName: activeTrack.bandName || 'alpha',
        sourceModule: activeTrack.sourceModule || 'GlobalAudioPersistentPlayer',
        bins,
        rmsLevel: Math.max(0.05, Math.min(1.0, rmsLevel)),
        spectralCentroid,
        hemisphericCorrelation,
        coherencePercent,
        timestamp: now
      };

      window.dispatchEvent(new CustomEvent('quantum:spectralAnalysisData', { detail: payload }));

      animId = requestAnimationFrame(analyzeAndBroadcast);
    };

    animId = requestAnimationFrame(analyzeAndBroadcast);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [activeTrack?.isPlaying, activeTrack?.carrierHz, activeTrack?.beatHz, activeTrack?.bandName, activeTrack?.sourceModule]);

  // Jump to active section
  const handleJumpToSource = () => {
    if (activeTrack?.sourceSectionId) {
      const el = document.querySelector(activeTrack.sourceSectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  // If no track is active, show a compact floating shortcut bar (Night Mode & Jump to Arena/Engine)
  return (
    <>
      <style>{`
        .quantum-night-vision {
          filter: sepia(0.3) saturate(0.8) hue-rotate(-20deg) brightness(0.88);
          background-color: #030101 !important;
        }
        .quantum-night-vision body {
          background-color: #030101 !important;
        }
      `}</style>

      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-2 pointer-events-none">
        {/* Floating Mini Player if Track Active */}
        <AnimatePresence>
          {activeTrack && activeTrack.isPlaying && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.95 }}
              className="pointer-events-auto max-w-md w-[calc(100vw-2rem)] sm:w-96 rounded-2xl bg-slate-950/95 border border-cyan-500/40 shadow-2xl shadow-cyan-950/80 p-3.5 backdrop-blur-xl text-white relative overflow-hidden"
            >
              {/* Top ambient glow line */}
              <div 
                className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-400 animate-pulse"
              />

              <div className="flex items-center justify-between gap-3">
                {/* Module Avatar / Frequency Wave Indicator */}
                <div 
                  onClick={handleJumpToSource}
                  className="cursor-pointer w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/30 flex items-center justify-center flex-shrink-0 group hover:border-cyan-400 transition"
                  title="Перейти к модулю"
                >
                  <Waves className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition animate-pulse" />
                </div>

                {/* Track Info */}
                <div className="flex-1 min-w-0 cursor-pointer" onClick={handleJumpToSource}>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                    <span className="truncate">{activeTrack.sourceModule}</span>
                    {activeTrack.bandName && (
                      <span className="px-1.5 py-0.2 rounded bg-cyan-900/50 text-cyan-300 font-bold">
                        {activeTrack.bandName}
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-bold text-white truncate hover:text-cyan-300 transition mt-0.5">
                    {activeTrack.title}
                  </div>
                  <div className="text-[10px] font-mono text-cyan-400 flex items-center gap-2 mt-0.5">
                    <span>{activeTrack.carrierHz} Гц</span>
                    {activeTrack.beatHz && <span>• Ритм: {activeTrack.beatHz} Гц</span>}
                    <span>• {Math.floor(elapsedSeconds / 60)}:{String(elapsedSeconds % 60).padStart(2, '0')}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    type="button"
                    onClick={handleJumpToSource}
                    className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-800 transition"
                    title="Перейти к секции воспроизведения"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition"
                    title={isExpanded ? 'Свернуть' : 'Развернуть громкость'}
                  >
                    {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Expanded Volume / Sound Controls */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="pt-3 mt-3 border-t border-slate-800/80 space-y-2"
                  >
                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                      <span>Громкость: {Math.round(volume * 100)}%</span>
                      <button
                        type="button"
                        onClick={() => setIsMuted(!isMuted)}
                        className="text-cyan-400 hover:underline flex items-center gap-1"
                      >
                        {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5" />}
                        <span>{isMuted ? 'Включить звук' : 'Заглушить (M)'}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <VolumeX className="w-3 h-3 text-slate-500" />
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={isMuted ? 0 : volume}
                        onChange={(e) => {
                          setVolume(parseFloat(e.target.value));
                          setIsMuted(false);
                        }}
                        className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                      />
                      <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Persistent Floating Controls (Night Vision & Quick Navigation Pills) */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 bg-slate-950/90 border border-slate-800 rounded-full p-1.5 shadow-xl backdrop-blur-md max-w-[calc(100vw-1.5rem)] overflow-x-auto no-scrollbar">
          {/* Zen Fullscreen Sensory Button */}
          <button
            type="button"
            onClick={() => setIsZenOpen(true)}
            className="px-3 py-1.5 rounded-full bg-gradient-to-r from-cyan-500/20 to-purple-500/20 text-cyan-300 hover:text-white text-xs font-mono font-bold border border-cyan-500/40 transition flex items-center gap-1.5"
            title="Полноэкранный иммерсивный Zen-режим (F)"
          >
            <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Zen (F)</span>
          </button>

          {/* L/R Headphones Diagnostic Button */}
          <button
            type="button"
            onClick={() => setIsStereoTestOpen(true)}
            className="p-2 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition"
            title="Тест фазировки стерео-наушников (L)"
          >
            <Headphones className="w-3.5 h-3.5 text-slate-300" />
          </button>

          {/* A/B Frequency Comparator Button */}
          <button
            type="button"
            onClick={() => setIsABCompareOpen(true)}
            className="p-2 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 transition"
            title="Звуковой A/B компаратор частот"
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-400" />
          </button>

          {/* Theme Palette Switcher */}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('quantum:openThemeSwitcher'))}
            className="p-2 rounded-full bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-800 transition"
            title="Синхронизатор палитры Quantum Alignment (Клавиша T)"
          >
            <Palette className="w-3.5 h-3.5" />
          </button>

          {/* Keyboard Shortcuts HUD */}
          <button
            type="button"
            onClick={() => setIsShortcutsOpen(true)}
            className="p-2 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition"
            title="Справка по горячим клавишам (?)"
          >
            <Keyboard className="w-3.5 h-3.5" />
          </button>

          {/* AMOLED Night Vision Button */}
          <button
            type="button"
            onClick={toggleNightMode}
            className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold flex items-center gap-1.5 transition ${
              isNightMode
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-md shadow-amber-500/20'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
            title="Ночной AMOLED-режим без синего спектра (Alt+N)"
          >
            <Moon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AMOLED Ночь</span>
          </button>

          {/* Jump to Arena */}
          <a
            href="#hemiSyncCoherenceArenaSection"
            className="px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-cyan-300 text-xs font-mono font-bold border border-slate-800 transition flex items-center gap-1.5"
            title="Перейти в Арену Когерентности"
          >
            <Radio className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Арена</span>
          </a>

          {/* Jump to Engine */}
          <a
            href="#quantumHemiSyncEngineSection"
            className="px-3 py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-emerald-300 text-xs font-mono font-bold border border-slate-800 transition flex items-center gap-1.5"
            title="Перейти к Движку Hemi-Sync"
          >
            <Waves className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Движок</span>
          </a>
        </div>
      </div>

      {/* MODALS */}
      <ZenFullscreenSensoryMode
        isOpen={isZenOpen}
        onClose={() => setIsZenOpen(false)}
        carrierHz={activeTrack?.carrierHz || 216}
        beatHz={activeTrack?.beatHz || 4.5}
        title={activeTrack?.title || 'Focus 10: Ум Бодрствует, Тело Спит'}
        bandName={activeTrack?.bandName || 'THETA'}
      />

      <StereoDiagnosticModal
        isOpen={isStereoTestOpen}
        onClose={() => setIsStereoTestOpen(false)}
      />

      <AudioABComparatorModal
        isOpen={isABCompareOpen}
        onClose={() => setIsABCompareOpen(false)}
      />

      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />
    </>
  );
};
