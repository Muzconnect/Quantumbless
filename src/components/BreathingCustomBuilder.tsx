import React, { useState, useEffect } from 'react';
import { Sliders, Play, Save, Trash2, Sparkles, Heart, Activity, Check, Info } from 'lucide-react';
import { bioacousticEngine } from '../utils/quantumBioacoustics';

export interface CustomBreathPreset {
  id: string;
  name: string;
  inhale: number;
  holdIn: number;
  exhale: number;
  holdOut: number;
  cyclesTarget: number;
  description?: string;
  createdDate: string;
}

const STORAGE_CUSTOM_PRESETS_KEY = 'qb_custom_breath_presets';

export const BreathingCustomBuilder: React.FC<{
  onApplyPreset?: (preset: CustomBreathPreset) => void;
}> = ({ onApplyPreset }) => {
  const [inhale, setInhale] = useState<number>(4);
  const [holdIn, setHoldIn] = useState<number>(4);
  const [exhale, setExhale] = useState<number>(4);
  const [holdOut, setHoldOut] = useState<number>(4);
  const [cycles, setCycles] = useState<number>(10);
  const [presetName, setPresetName] = useState<string>('Мой Квантовый Ритм');
  const [savedPresets, setSavedPresets] = useState<CustomBreathPreset[]>([]);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CUSTOM_PRESETS_KEY);
      if (raw) {
        setSavedPresets(JSON.parse(raw));
      }
    } catch (_) {}
  }, []);

  const totalCycleTime = inhale + holdIn + exhale + holdOut;
  const breathsPerMin = totalCycleTime > 0 ? (60 / totalCycleTime).toFixed(1) : '0';
  const ieRatio = exhale > 0 ? (inhale / exhale).toFixed(2) : '1.0';

  // Somatic physiology calculation
  let stateTitle = 'Сбалансированное состояние (Когерентность)';
  let stateDesc = 'Гармония симпатической и парасимпатической систем.';
  let vagusIndex = 65;
  let stateColor = '#4fd1c5';

  if (exhale > inhale * 1.4) {
    stateTitle = 'Глубокий Парасимпатический Релакс (Вагус)';
    stateDesc = 'Длинный выдох резко замедляет пульс, снижает артериальное давление и уровень кортизола.';
    vagusIndex = 95;
    stateColor = '#9f7aea';
  } else if (inhale > exhale * 1.3) {
    stateTitle = 'Симпатическая Активация & Энергизация';
    stateDesc = 'Быстрая оксигенация, активация коры головного мозга и повышение бдительности.';
    vagusIndex = 35;
    stateColor = '#ed8936';
  } else if (holdIn >= 4 && holdOut >= 4) {
    stateTitle = 'Кумбхака & Квантовый Фокус (Box / Квадрат)';
    stateDesc = 'Двойная задержка тренирует углекислотную толерантность и останавливает ментальный диалог.';
    vagusIndex = 80;
    stateColor = '#ecc94b';
  }

  const handleSave = () => {
    if (!presetName.trim()) return;
    const newPreset: CustomBreathPreset = {
      id: `custom_${Date.now()}`,
      name: presetName.trim(),
      inhale,
      holdIn,
      exhale,
      holdOut,
      cyclesTarget: cycles,
      createdDate: new Date().toISOString()
    };

    const updated = [newPreset, ...savedPresets.filter(p => p.name !== newPreset.name)].slice(0, 10);
    setSavedPresets(updated);
    localStorage.setItem(STORAGE_CUSTOM_PRESETS_KEY, JSON.stringify(updated));

    setSaveSuccessMsg('Пресет успешно сохранен в память!');
    setTimeout(() => setSaveSuccessMsg(null), 3000);
    bioacousticEngine.playSingingBowl(528);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedPresets.filter(p => p.id !== id);
    setSavedPresets(updated);
    localStorage.setItem(STORAGE_CUSTOM_PRESETS_KEY, JSON.stringify(updated));
  };

  const handleLoadPreset = (p: CustomBreathPreset) => {
    setInhale(p.inhale);
    setHoldIn(p.holdIn);
    setExhale(p.exhale);
    setHoldOut(p.holdOut);
    setCycles(p.cyclesTarget || 10);
    setPresetName(p.name);
    bioacousticEngine.playInsightChime(639);
  };

  const handleApplyToEngine = () => {
    // Also dispatch to DOM custom sliders in BreathingSection if present
    const rIn = document.getElementById('rangeCustomInhale') as HTMLInputElement;
    const rHIn = document.getElementById('rangeCustomHoldIn') as HTMLInputElement;
    const rEx = document.getElementById('rangeCustomExhale') as HTMLInputElement;
    const rHOut = document.getElementById('rangeCustomHoldOut') as HTMLInputElement;

    if (rIn) { rIn.value = inhale.toString(); rIn.dispatchEvent(new Event('input')); }
    if (rHIn) { rHIn.value = holdIn.toString(); rHIn.dispatchEvent(new Event('input')); }
    if (rEx) { rEx.value = exhale.toString(); rEx.dispatchEvent(new Event('input')); }
    if (rHOut) { rHOut.value = holdOut.toString(); rHOut.dispatchEvent(new Event('input')); }

    // Click custom card in BreathingSection if present
    const customCard = document.querySelector('[data-mode="custom"]') as HTMLElement;
    if (customCard) customCard.click();

    if (onApplyPreset) {
      onApplyPreset({
        id: 'applied_custom',
        name: presetName,
        inhale,
        holdIn,
        exhale,
        holdOut,
        cyclesTarget: cycles,
        createdDate: new Date().toISOString()
      });
    }

    // Scroll to top breathing circle smoothly
    const circle = document.getElementById('breathSec');
    if (circle) {
      circle.scrollIntoView({ behavior: 'smooth' });
    }

    bioacousticEngine.playSingingBowl(741);
  };

  return (
    <div 
      style={{
        background: 'linear-gradient(135deg, rgba(14, 26, 42, 0.95) 0%, rgba(8, 16, 28, 0.98) 100%)',
        border: '1px solid rgba(79, 209, 197, 0.3)',
        borderRadius: '16px',
        padding: '24px',
        marginTop: '24px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.35)'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px' }}>⚙️</span>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: 'var(--gold2)' }}>
              Кастомный Конструктор Дыхательных Ритмов & Соматический Калькулятор
            </h3>
          </div>
          <div style={{ fontSize: '12.5px', color: '#a0aec0', marginTop: '4px' }}>
            Индивидуальная калибровка секундных фаз дыхания с мгновенным физиологическим моделированием влияния на блуждающий нерв.
          </div>
        </div>

        <button
          type="button"
          onClick={handleApplyToEngine}
          className="btn gold"
          style={{ padding: '10px 18px', fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}
        >
          <Play size={14} />
          <span>Применить к практике</span>
        </button>
      </div>

      {/* Grid: Left Sliders, Right Somatic Calculator */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        {/* SLIDERS COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Preset Name Input */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: '#cbd5e0', marginBottom: '6px' }}>
              Название вашего персонального ритма:
            </label>
            <input
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder="Например: Дзен 4-4-8-2 или Утренний Драйв"
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: '8px',
                background: 'rgba(5, 12, 20, 0.8)',
                border: '1px solid rgba(232, 180, 90, 0.3)',
                color: '#fff',
                fontSize: '13px',
                outline: 'none'
              }}
            />
          </div>

          {/* Phase 1: Inhale */}
          <div style={{ background: 'rgba(15, 30, 48, 0.6)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(79, 209, 197, 0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#4fd1c5' }}>🌬️ 1. Вдох (Inhale):</span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#fff', fontFamily: 'monospace' }}>{inhale} сек</span>
            </div>
            <input
              type="range"
              min="1"
              max="12"
              step="0.5"
              value={inhale}
              onChange={(e) => setInhale(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#4fd1c5' }}
            />
          </div>

          {/* Phase 2: Hold In */}
          <div style={{ background: 'rgba(15, 30, 48, 0.6)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(232, 180, 90, 0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#e8b45a' }}>⏸️ 2. Задержка на вдохе (Кумбхака):</span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#fff', fontFamily: 'monospace' }}>{holdIn} сек</span>
            </div>
            <input
              type="range"
              min="0"
              max="15"
              step="0.5"
              value={holdIn}
              onChange={(e) => setHoldIn(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#e8b45a' }}
            />
          </div>

          {/* Phase 3: Exhale */}
          <div style={{ background: 'rgba(15, 30, 48, 0.6)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(159, 122, 234, 0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#b794f4' }}>💨 3. Выдох (Exhale):</span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#fff', fontFamily: 'monospace' }}>{exhale} сек</span>
            </div>
            <input
              type="range"
              min="1"
              max="16"
              step="0.5"
              value={exhale}
              onChange={(e) => setExhale(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#b794f4' }}
            />
          </div>

          {/* Phase 4: Hold Out */}
          <div style={{ background: 'rgba(15, 30, 48, 0.6)', padding: '14px', borderRadius: '10px', border: '1px solid rgba(92, 214, 232, 0.2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#5cd6e8' }}>⏹️ 4. Задержка на выдохе (Шуньяка):</span>
              <span style={{ fontSize: '14px', fontWeight: 700, color: '#fff', fontFamily: 'monospace' }}>{holdOut} сек</span>
            </div>
            <input
              type="range"
              min="0"
              max="15"
              step="0.5"
              value={holdOut}
              onChange={(e) => setHoldOut(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#5cd6e8' }}
            />
          </div>

          {/* Cycles & Save buttons */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '6px' }}>
            <button
              type="button"
              onClick={handleSave}
              className="btn"
              style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '12px' }}
            >
              <Save size={13} />
              <span>Сохранить в Мои Пресеты</span>
            </button>
          </div>

          {saveSuccessMsg && (
            <div style={{ fontSize: '12px', color: '#4fd1c5', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Check size={14} />
              <span>{saveSuccessMsg}</span>
            </div>
          )}
        </div>

        {/* RIGHT SOMATIC PHYSIOLOGY CALCULATOR */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Somatic Card */}
          <div
            style={{
              background: 'rgba(10, 20, 34, 0.9)',
              border: `1px solid ${stateColor}`,
              borderRadius: '14px',
              padding: '20px',
              boxShadow: `0 0 20px ${stateColor}22`
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <Activity size={18} style={{ color: stateColor }} />
              <div style={{ fontSize: '15px', fontWeight: 700, color: stateColor }}>
                {stateTitle}
              </div>
            </div>

            <div style={{ fontSize: '13px', color: '#e2e8f0', lineHeight: 1.5, marginBottom: '16px' }}>
              {stateDesc}
            </div>

            {/* Metrics Row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '16px' }}>
              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#a0aec0' }}>ДЛИТ. ЦИКЛА</div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#fff', fontFamily: 'monospace' }}>
                  {totalCycleTime} с
                </div>
              </div>

              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#a0aec0' }}>ТЕМП ДЫХАНИЯ</div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#4fd1c5', fontFamily: 'monospace' }}>
                  {breathsPerMin} /мин
                </div>
              </div>

              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                <div style={{ fontSize: '10px', color: '#a0aec0' }}>I:E RATIO</div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: '#e8b45a', fontFamily: 'monospace' }}>
                  {ieRatio}
                </div>
              </div>
            </div>

            {/* Vagus Index Gauge */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
                <span style={{ color: '#cbd5e0' }}>Стимуляция Блуждающего Нерва (Vagus):</span>
                <span style={{ fontWeight: 700, color: stateColor }}>{vagusIndex}%</span>
              </div>
              <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ width: `${vagusIndex}%`, height: '100%', background: stateColor, transition: 'all 0.3s ease' }} />
              </div>
            </div>
          </div>

          {/* SAVED PRESETS LIST */}
          {savedPresets.length > 0 && (
            <div style={{ background: 'rgba(10, 20, 34, 0.6)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--gold2)', marginBottom: '10px' }}>
                ⭐ Ваши сохраненные ритмы ({savedPresets.length}):
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '160px', overflowY: 'auto' }}>
                {savedPresets.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => handleLoadPreset(p)}
                    style={{
                      background: 'rgba(15, 28, 45, 0.8)',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      transition: 'background 0.2s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(232, 180, 90, 0.15)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(15, 28, 45, 0.8)'}
                  >
                    <div>
                      <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#fff' }}>{p.name}</div>
                      <div style={{ fontSize: '11px', color: '#a0aec0', fontFamily: 'monospace' }}>
                        {p.inhale} - {p.holdIn} - {p.exhale} - {p.holdOut}s ({p.inhale + p.holdIn + p.exhale + p.holdOut}с)
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleDelete(p.id, e)}
                      title="Удалить"
                      style={{ background: 'transparent', border: 'none', color: '#e53e3e', cursor: 'pointer', padding: '4px' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
