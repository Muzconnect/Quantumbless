import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Check, Sparkles, RefreshCw, Palette, Radio, 
  Heart, Zap, Shield, Eye, Copy, Sliders, Award
} from 'lucide-react';
import { QuantumAuraProfile, AuraPreset } from '../types/quantumAura';
import { 
  AURA_PRESETS, 
  hslToHex, 
  hexToHsl, 
  buildQuantumAuraProfile, 
  saveQuantumAuraProfile 
} from '../utils/quantumAuraEngine';
import { adaptiveThemeEngine } from '../utils/adaptiveThemeEngine';
import { engine } from '../quantumbless';

interface QuantumAuraColorWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentProfile: QuantumAuraProfile;
  onProfileChange: (newProfile: QuantumAuraProfile) => void;
}

export const QuantumAuraColorWheelModal: React.FC<QuantumAuraColorWheelModalProps> = ({
  isOpen,
  onClose,
  currentProfile,
  onProfileChange
}) => {
  const [hue, setHue] = useState<number>(currentProfile.baseHue);
  const [saturation, setSaturation] = useState<number>(currentProfile.saturation);
  const [lightness, setLightness] = useState<number>(currentProfile.lightness);
  const [auraName, setAuraName] = useState<string>(currentProfile.name);
  const [hexInput, setHexInput] = useState<string>(currentProfile.hex);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isDraggingWheel, setIsDraggingWheel] = useState<boolean>(false);

  const wheelCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wheelContainerRef = useRef<HTMLDivElement | null>(null);

  // Sync internal state when currentProfile changes externally
  useEffect(() => {
    setHue(currentProfile.baseHue);
    setSaturation(currentProfile.saturation);
    setLightness(currentProfile.lightness);
    setAuraName(currentProfile.name);
    setHexInput(currentProfile.hex);
  }, [currentProfile]);

  // Recalculate profile on hue/sat/light change and notify parent
  const updateAura = useCallback((h: number, s: number, l: number, name?: string) => {
    const nextHex = hslToHex(h, s, l);
    setHexInput(nextHex);
    const profile = buildQuantumAuraProfile(h, s, l, name || auraName);
    onProfileChange(profile);
  }, [auraName, onProfileChange]);

  // Draw Chromatic Color Wheel on canvas
  useEffect(() => {
    if (!isOpen) return;
    const canvas = wheelCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const radius = size / 2;
    const centerX = radius;
    const centerY = radius;

    ctx.clearRect(0, 0, size, size);

    // Render radial conical chromatic spectrum
    for (let angle = 0; angle < 360; angle += 1) {
      const startAngle = ((angle - 1) * Math.PI) / 180;
      const endAngle = ((angle + 1) * Math.PI) / 180;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius - 4, startAngle, endAngle);
      ctx.closePath();

      // Conical slice gradient
      const grad = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      grad.addColorStop(0, `hsl(${angle}, 0%, ${lightness}%)`);
      grad.addColorStop(1, `hsl(${angle}, 100%, ${lightness}%)`);

      ctx.fillStyle = grad;
      ctx.fill();
    }

    // Outer subtle boundary ring
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius - 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Center core singularity
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = `hsl(${hue}, 100%, 90%)`;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

  }, [isOpen, lightness, hue]);

  // Handle Wheel Coordinate Calculation
  const handleWheelPointer = useCallback((clientX: number, clientY: number) => {
    const container = wheelContainerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const radius = rect.width / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const distance = Math.hypot(dx, dy);

    // Calculate angle in degrees (0 - 360)
    let angleRad = Math.atan2(dy, dx);
    let angleDeg = (angleRad * 180) / Math.PI;
    if (angleDeg < 0) angleDeg += 360;

    // Saturation based on radial distance
    const sat = Math.min(100, Math.max(15, Math.round((distance / radius) * 100)));

    setHue(Math.round(angleDeg));
    setSaturation(sat);
    updateAura(angleDeg, sat, lightness);
  }, [lightness, updateAura]);

  const onPointerDownWheel = (e: React.PointerEvent) => {
    setIsDraggingWheel(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    handleWheelPointer(e.clientX, e.clientY);
  };

  const onPointerMoveWheel = (e: React.PointerEvent) => {
    if (!isDraggingWheel) return;
    handleWheelPointer(e.clientX, e.clientY);
  };

  const onPointerUpWheel = (e: React.PointerEvent) => {
    setIsDraggingWheel(false);
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  // Select Preset
  const handleSelectPreset = (preset: AuraPreset) => {
    setHue(preset.hue);
    setSaturation(preset.saturation);
    setLightness(preset.lightness);
    setAuraName(preset.name);
    setHexInput(preset.hex);
    const profile = buildQuantumAuraProfile(preset.hue, preset.saturation, preset.lightness, preset.name);
    onProfileChange(profile);

    // Play resonant Solfeggio chime
    try {
      engine.playTone(preset.frequencyHz, 0.45, 'sine');
    } catch {}
  };

  // Hex input manual editing
  const handleHexChange = (val: string) => {
    setHexInput(val);
    if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
      const { h, s, l } = hexToHsl(val);
      setHue(h);
      setSaturation(s);
      setLightness(l);
      updateAura(h, s, l);
    }
  };

  // Save to Profile CTA
  const handleSaveToProfile = () => {
    const profile = buildQuantumAuraProfile(hue, saturation, lightness, auraName);
    saveQuantumAuraProfile(profile);
    window.dispatchEvent(new CustomEvent('quantum:auraProfileChanged', { detail: profile }));
    if (adaptiveThemeEngine.getSyncMode() === 'quantum_aura' || adaptiveThemeEngine.getSyncMode() === 'hybrid_reactive') {
      adaptiveThemeEngine.applyQuantumAuraTheme(profile);
    }
    onProfileChange(profile);

    try {
      engine.addQuanta(25, `Квантовая Аура «${profile.name}» сохранена`);
      engine.playTone(profile.frequencyHz, 0.5, 'sine');
      setTimeout(() => engine.playTone(profile.frequencyHz * 1.5, 0.6, 'sine'), 150);
      engine.toast(`✨ Профиль Квантовой Ауры «${profile.name}» успешно сохранен! +25 ◈`);
      engine.triggerQuantumFlash();
    } catch {}

    onClose();
  };

  // Copy Hex
  const handleCopyHex = () => {
    navigator.clipboard.writeText(hexInput);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1800);
  };

  // Selector Handle Position on Wheel
  const wheelRadius = 110; // visual radius (half of 220px)
  const angleRad = (hue * Math.PI) / 180;
  const currentR = (saturation / 100) * (wheelRadius - 12);
  const handleX = wheelRadius + Math.cos(angleRad) * currentR;
  const handleY = wheelRadius + Math.sin(angleRad) * currentR;

  // Active Meta derived info
  const previewProfile = buildQuantumAuraProfile(hue, saturation, lightness, auraName);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/85 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="relative w-full max-w-3xl rounded-2xl sm:rounded-3xl bg-slate-900 border border-cyan-500/40 shadow-2xl shadow-cyan-950/80 p-3.5 sm:p-7 overflow-hidden text-slate-200 space-y-5 sm:space-y-6 max-h-[92vh] overflow-y-auto"
        >
          {/* Ambient Background Aura Glow */}
          <div 
            className="absolute -top-32 -right-32 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-500"
            style={{ backgroundColor: previewProfile.hex }}
          />

          {/* Header */}
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
              <div 
                className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center border shadow-lg transition-all duration-300 flex-shrink-0"
                style={{ 
                  backgroundColor: `${previewProfile.hex}22`,
                  borderColor: previewProfile.hex,
                  boxShadow: `0 0 16px ${previewProfile.hex}44`
                }}
              >
                <Palette className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: previewProfile.hex }} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <h3 className="text-base sm:text-xl font-black text-white tracking-tight break-words">
                    Персональная Квантовая Аура
                  </h3>
                  <span className="text-[9px] sm:text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 font-bold uppercase">
                    COLOR WHEEL
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 line-clamp-2 sm:line-clamp-none">
                  Настройте базовую палитру поля частиц через интерактивный цветовой круг и сохраните её в свой профиль.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer flex-shrink-0"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          {/* Main Grid: Left = Color Wheel & Controls, Right = Aura Profile & Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            
            {/* --- LEFT: INTERACTIVE COLOR WHEEL --- */}
            <div className="flex flex-col items-center space-y-5">
              
              {/* Radial Wheel Container */}
              <div 
                ref={wheelContainerRef}
                onPointerDown={onPointerDownWheel}
                onPointerMove={onPointerMoveWheel}
                onPointerUp={onPointerUpWheel}
                className="relative w-[220px] h-[220px] rounded-full cursor-crosshair select-none touch-none shadow-2xl p-1 bg-slate-950/80 border border-slate-700/60"
                title="Перемещайте курсор по кругу для выбора тона (Hue) и насыщенности (Saturation)"
              >
                <canvas
                  ref={wheelCanvasRef}
                  width={220}
                  height={220}
                  className="rounded-full w-full h-full pointer-events-none"
                />

                {/* Draggable Selector Knob */}
                <div 
                  className="absolute w-6 h-6 -ml-3 -mt-3 rounded-full border-2 border-white shadow-lg pointer-events-none transition-transform"
                  style={{
                    left: `${handleX}px`,
                    top: `${handleY}px`,
                    backgroundColor: previewProfile.hex,
                    boxShadow: `0 0 12px ${previewProfile.hex}, 0 2px 6px rgba(0,0,0,0.8)`
                  }}
                />
              </div>

              {/* Sliders: Lightness & Saturation */}
              <div className="w-full space-y-3 px-2">
                {/* Lightness Slider */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Яркость / Свечение:</span>
                    <span className="text-white font-bold">{lightness}%</span>
                  </div>
                  <input
                    type="range"
                    min="30"
                    max="80"
                    value={lightness}
                    onChange={(e) => {
                      const l = parseInt(e.target.value);
                      setLightness(l);
                      updateAura(hue, saturation, l);
                    }}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                </div>

                {/* Saturation Slider */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">Насыщенность:</span>
                    <span className="text-white font-bold">{saturation}%</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="100"
                    value={saturation}
                    onChange={(e) => {
                      const s = parseInt(e.target.value);
                      setSaturation(s);
                      updateAura(hue, s, lightness);
                    }}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                  />
                </div>

                {/* Hex & Angle Indicators */}
                <div className="flex items-center justify-between gap-3 pt-1 text-xs font-mono">
                  <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800">
                    <span className="text-slate-500">Угол:</span>
                    <span className="font-bold text-cyan-300">{Math.round(hue)}°</span>
                  </div>

                  <div className="flex items-center gap-1.5 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800">
                    <span className="text-slate-500">HEX:</span>
                    <input
                      type="text"
                      value={hexInput}
                      onChange={(e) => handleHexChange(e.target.value)}
                      className="w-18 bg-transparent text-white font-bold focus:outline-none uppercase"
                      maxLength={7}
                    />
                    <button
                      onClick={handleCopyHex}
                      className="text-slate-400 hover:text-white transition cursor-pointer"
                      title="Скопировать HEX код"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* --- RIGHT: QUANTUM AURA PROFILE CARD & HARMONIC PREVIEW --- */}
            <div className="space-y-4">
              
              {/* Profile Card */}
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-3 relative overflow-hidden">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">
                      Профиль Ауры Оператора
                    </span>
                    <input
                      type="text"
                      value={auraName}
                      onChange={(e) => {
                        setAuraName(e.target.value);
                        updateAura(hue, saturation, lightness, e.target.value);
                      }}
                      className="text-base font-black text-white bg-transparent border-b border-slate-700/60 focus:border-cyan-400 focus:outline-none w-full pb-0.5"
                      placeholder="Имя Квантовой Ауры"
                    />
                  </div>

                  <div 
                    className="w-8 h-8 rounded-full border shadow-md flex-shrink-0"
                    style={{ 
                      backgroundColor: previewProfile.hex,
                      borderColor: '#ffffff',
                      boxShadow: `0 0 14px ${previewProfile.hex}`
                    }}
                  />
                </div>

                {/* Chakra & Solfeggio Metadata */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
                  <div className="p-2 rounded-xl bg-slate-900/70 border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 uppercase block">Чакра / Центр:</span>
                    <span className="text-white font-bold text-[11px] truncate block" title={previewProfile.chakra}>
                      {previewProfile.chakra.split(' ')[0]} ({previewProfile.chakraSanskrit})
                    </span>
                  </div>

                  <div className="p-2 rounded-xl bg-slate-900/70 border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 uppercase block">Частота Сольфеджио:</span>
                    <span className="text-amber-300 font-bold text-[11px] flex items-center gap-1">
                      <Zap className="w-3 h-3 text-amber-400" />
                      <span>{previewProfile.frequencyHz} Гц</span>
                    </span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-300 leading-relaxed border-t border-slate-900 pt-2 italic">
                  «{previewProfile.essence}»
                </div>
              </div>

              {/* Harmonic Tri-Hemispheric Particle Palette */}
              <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                  <span>Гармоническая Палитра Частиц Поля:</span>
                </span>

                <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono">
                  {/* Left Hemisphere */}
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800/80 space-y-1">
                    <div 
                      className="w-5 h-5 rounded-full mx-auto shadow-sm"
                      style={{ backgroundColor: previewProfile.leftColor, boxShadow: `0 0 8px ${previewProfile.leftColor}` }}
                    />
                    <div className="text-white font-bold">Левое</div>
                    <div className="text-slate-500 text-[9px]">-26° Тон</div>
                  </div>

                  {/* Center Meridian */}
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800/80 space-y-1">
                    <div 
                      className="w-5 h-5 rounded-full mx-auto shadow-sm"
                      style={{ backgroundColor: previewProfile.centerColor, boxShadow: `0 0 10px ${previewProfile.centerColor}` }}
                    />
                    <div className="text-amber-300 font-bold">Мост</div>
                    <div className="text-slate-500 text-[9px]">180° Резонанс</div>
                  </div>

                  {/* Right Hemisphere */}
                  <div className="p-2 rounded-xl bg-slate-900 border border-slate-800/80 space-y-1">
                    <div 
                      className="w-5 h-5 rounded-full mx-auto shadow-sm"
                      style={{ backgroundColor: previewProfile.rightColor, boxShadow: `0 0 8px ${previewProfile.rightColor}` }}
                    />
                    <div className="text-white font-bold">Правое</div>
                    <div className="text-slate-500 text-[9px]">+38° Тон</div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={handleSaveToProfile}
                  className="flex-1 py-3 px-3 sm:px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-400 hover:from-cyan-400 hover:to-emerald-300 text-slate-950 font-black text-[11px] sm:text-xs font-mono flex items-center justify-center gap-2 shadow-lg shadow-cyan-950/60 transition cursor-pointer text-center break-words"
                >
                  <Award className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate sm:whitespace-normal">Сохранить в Профиль (+25 ◈)</span>
                </button>
              </div>
            </div>
          </div>

          {/* --- BOTTOM: AURA MASTER PRESETS --- */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider">
              Священные Архетипические Пресеты Ауры:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
              {AURA_PRESETS.map((preset) => {
                const isSelected = Math.abs(hue - preset.hue) <= 6;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={`p-2 sm:p-2.5 rounded-xl border text-left flex items-center gap-2 sm:gap-2.5 transition cursor-pointer min-w-0 ${
                      isSelected
                        ? 'bg-slate-800 border-white shadow-md'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div 
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full flex-shrink-0"
                      style={{ backgroundColor: preset.hex, boxShadow: `0 0 6px ${preset.hex}` }}
                    />
                    <div className="overflow-hidden min-w-0 flex-1">
                      <div className="text-[11px] sm:text-xs font-bold text-white truncate">{preset.name}</div>
                      <div className="text-[8.5px] sm:text-[9px] font-mono text-slate-400 truncate">
                        {preset.frequencyHz} Гц • {preset.chakra.split(' ')[0]}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};
