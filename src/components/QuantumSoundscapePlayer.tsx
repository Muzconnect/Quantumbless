import React, { useState, useEffect } from 'react';
import { Play, Square, Volume2, Sparkles, Activity, Shield } from 'lucide-react';
import { bioacousticEngine, SOUNDSCAPE_PRESETS, SoundscapePreset } from '../utils/quantumBioacoustics';

interface QuantumSoundscapePlayerProps {
  compact?: boolean;
}

export const QuantumSoundscapePlayer: React.FC<QuantumSoundscapePlayerProps> = ({ compact = false }) => {
  const [isPlaying, setIsPlaying] = useState(bioacousticEngine.getIsPlaying());
  const [currentPreset, setCurrentPreset] = useState<SoundscapePreset>(bioacousticEngine.getCurrentPreset());
  const [volume, setVolume] = useState(bioacousticEngine.getVolume());
  const [isExpanded, setIsExpanded] = useState(!compact);

  useEffect(() => {
    const unsub = bioacousticEngine.subscribe(() => {
      setIsPlaying(bioacousticEngine.getIsPlaying());
      setCurrentPreset(bioacousticEngine.getCurrentPreset());
      setVolume(bioacousticEngine.getVolume());
    });
    return unsub;
  }, []);

  const handleToggle = (preset?: SoundscapePreset) => {
    bioacousticEngine.toggle(preset);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    bioacousticEngine.setVolume(val);
  };

  return (
    <div
      style={{
        borderRadius: '10px',
        border: '1px solid var(--line)',
        background: 'linear-gradient(135deg, rgba(14, 25, 45, 0.9) 0%, rgba(6, 14, 26, 0.98) 100%)',
        boxShadow: isPlaying ? '0 0 20px rgba(92, 214, 232, 0.18)' : '0 2px 10px rgba(0,0,0,0.3)',
        padding: '10px 14px',
        transition: 'all 0.3s ease'
      }}
    >
      {/* Top Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={() => handleToggle()}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: isPlaying ? 'linear-gradient(135deg, #e8b45a, #5cd6e8)' : 'rgba(255,255,255,0.08)',
              border: `1.5px solid ${isPlaying ? 'var(--gold)' : 'var(--line2)'}`,
              color: isPlaying ? '#000' : '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: isPlaying ? '0 0 12px rgba(232, 180, 90, 0.6)' : 'none',
              transition: 'all 0.2s'
            }}
            title={isPlaying ? 'Остановить бинауральный звук' : 'Запустить бинауральные ритмы для погружения'}
          >
            {isPlaying ? <Square size={13} fill="#000" /> : <Play size={14} fill="#fff" style={{ marginLeft: '2px' }} />}
          </button>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '14px' }}>{currentPreset.icon}</span>
              <strong style={{ fontSize: '12px', color: isPlaying ? currentPreset.color : '#e2e8f0' }}>
                {currentPreset.name}
              </strong>
              {isPlaying && (
                <span
                  style={{
                    fontSize: '9px',
                    fontFamily: 'var(--font-mono)',
                    background: 'rgba(92, 214, 232, 0.2)',
                    color: 'var(--cyan)',
                    padding: '1px 5px',
                    borderRadius: '4px',
                    border: '1px solid rgba(92, 214, 232, 0.4)',
                    animation: 'pulse 2s infinite'
                  }}
                >
                  LIVE RESONANCE
                </span>
              )}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--txt-dim)' }}>
              {currentPreset.category} · {currentPreset.purpose}
            </div>
          </div>
        </div>

        {/* Volume & Presets Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Volume2 size={12} color="var(--txt-dim)" />
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={volume}
              onChange={handleVolumeChange}
              style={{ width: '60px', height: '4px', accentColor: 'var(--gold)', cursor: 'pointer' }}
              title={`Громкость: ${Math.round(volume * 100)}%`}
            />
            <span style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', color: 'var(--txt-dim)', minWidth: '24px' }}>
              {Math.round(volume * 100)}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid var(--line2)',
              color: 'var(--txt-dim)',
              fontSize: '10.5px',
              padding: '2px 8px',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            {isExpanded ? 'Скрыть пресеты ▲' : 'Пресеты частот ▼'}
          </button>
        </div>
      </div>

      {/* Expanded Preset Selector Grid */}
      {isExpanded && (
        <div
          style={{
            marginTop: '10px',
            paddingTop: '8px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '6px'
          }}
        >
          {SOUNDSCAPE_PRESETS.map(preset => {
            const isCurrent = currentPreset.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  if (isPlaying && isCurrent) {
                    bioacousticEngine.stopSoundscape();
                  } else {
                    bioacousticEngine.startSoundscape(preset);
                  }
                }}
                style={{
                  textAlign: 'left',
                  padding: '6px 8px',
                  borderRadius: '6px',
                  background: isCurrent && isPlaying ? 'rgba(232, 180, 90, 0.18)' : 'rgba(0,0,0,0.3)',
                  border: isCurrent && isPlaying ? `1px solid ${preset.color}` : '1px solid var(--line2)',
                  color: isCurrent ? '#fff' : 'var(--txt-dim)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '11px', fontWeight: 600 }}>
                  <span>{preset.icon}</span>
                  <span style={{ color: isCurrent ? preset.color : '#e2e8f0' }}>{preset.name}</span>
                </div>
                <div style={{ fontSize: '9px', color: 'var(--txt-dim)', marginTop: '2px', lineHeight: 1.3 }}>
                  {preset.purpose}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
