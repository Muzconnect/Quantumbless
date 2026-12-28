import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Square, Volume2, Sparkles, Activity, Radio, Waves, 
  Flame, Zap, Moon, Sun, Compass, Disc, Sliders, Bell, 
  CheckCircle2, RefreshCw, Shield, Timer
} from 'lucide-react';
import { 
  bioacousticEngine, 
  SOUNDSCAPE_PRESETS, 
  SOLFEGGIO_FREQUENCIES, 
  SoundscapePreset, 
  SolfeggioFrequencyDef, 
  NoiseType 
} from '../utils/quantumBioacoustics';

export const BioacousticSoundLab: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(bioacousticEngine.getIsPlaying());
  const [currentPreset, setCurrentPreset] = useState<SoundscapePreset>(bioacousticEngine.getCurrentPreset());
  const [volume, setVolume] = useState(bioacousticEngine.getVolume());
  
  const [activeTab, setActiveTab] = useState<'presets' | 'solfeggio' | 'custom' | 'ambience'>('presets');
  const [customBase, setCustomBase] = useState(432);
  const [customBeat, setCustomBeat] = useState(7.83);
  const [noiseType, setNoiseType] = useState<NoiseType>('pink');
  const [noiseVol, setNoiseVol] = useState(0.15);
  const [isochronicRate, setIsochronicRate] = useState(0); // 0 = off
  const [breathSync, setBreathSync] = useState(false);

  // Timer state
  const [timerMinutes, setTimerMinutes] = useState<number | null>(null);
  const [timerRemaining, setTimerRemaining] = useState<number | null>(null);
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const unsub = bioacousticEngine.subscribe(() => {
      setIsPlaying(bioacousticEngine.getIsPlaying());
      setCurrentPreset(bioacousticEngine.getCurrentPreset());
      setVolume(bioacousticEngine.getVolume());
    });
    return unsub;
  }, []);

  // Timer countdown handler
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying && timerRemaining !== null && timerRemaining > 0) {
      interval = setInterval(() => {
        setTimerRemaining(prev => {
          if (prev === null || prev <= 1) {
            bioacousticEngine.stopSoundscape();
            return null;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (!isPlaying) {
      setTimerRemaining(null);
      setTimerMinutes(null);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, timerRemaining]);

  const handleSetTimer = (minutes: number | null) => {
    setTimerMinutes(minutes);
    if (minutes === null) {
      setTimerRemaining(null);
    } else {
      setTimerRemaining(minutes * 60);
      if (!isPlaying) {
        bioacousticEngine.startSoundscape(currentPreset);
      }
    }
  };

  // Realtime Audio Canvas Visualizer (Oscilloscope & Lissajous waveform)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;

    const render = () => {
      const analyser = bioacousticEngine.getAnalyserNode();
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // Dark background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, 'rgba(8, 14, 28, 0.95)');
      bgGrad.addColorStop(1, 'rgba(4, 8, 16, 0.98)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Grid lines
      ctx.strokeStyle = 'rgba(92, 214, 232, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.moveTo(width / 2, 0);
      ctx.lineTo(width / 2, height);
      ctx.stroke();

      if (isPlaying && analyser) {
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteTimeDomainData(dataArray);

        // Draw Lissajous & Waveform
        ctx.lineWidth = 2.5;
        const waveGrad = ctx.createLinearGradient(0, 0, width, 0);
        waveGrad.addColorStop(0, '#5cd6e8');
        waveGrad.addColorStop(0.5, '#e8b45a');
        waveGrad.addColorStop(1, '#9b51e0');
        ctx.strokeStyle = waveGrad;
        ctx.shadowColor = '#5cd6e8';
        ctx.shadowBlur = 10;

        ctx.beginPath();
        const sliceWidth = width / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const v = dataArray[i] / 128.0;
          const y = (v * height) / 2;
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
          x += sliceWidth;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Draw frequency spectrum bars below
        const freqArray = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(freqArray);
        const barWidth = (width / bufferLength) * 2.5;
        let barX = 0;

        for (let i = 0; i < bufferLength / 2; i++) {
          const barHeight = (freqArray[i] / 255) * (height / 2.5);
          ctx.fillStyle = `rgba(232, 180, 90, ${0.15 + (freqArray[i] / 255) * 0.4})`;
          ctx.fillRect(barX, height - barHeight, barWidth - 1, barHeight);
          barX += barWidth;
        }
      } else {
        // Idle ambient gentle sine wave
        phase += 0.03;
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(92, 214, 232, 0.25)';
        ctx.beginPath();
        for (let x = 0; x < width; x++) {
          const y = height / 2 + Math.sin(x * 0.03 + phase) * 10 * Math.sin(x * 0.01);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
        ctx.font = '11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('STANDBY · АУДИОСИНТЕЗАТОР ГОТОВ К РЕЗОНАНСУ', width / 2, height / 2 + 25);
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying]);

  const handleToggle = (preset?: SoundscapePreset) => {
    bioacousticEngine.toggle(preset);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    bioacousticEngine.setVolume(val);
  };

  const handleApplyCustom = () => {
    bioacousticEngine.setCustomParams({
      baseFreq: customBase,
      beatFreq: customBeat,
      noiseType,
      noiseVol,
      isochronicRate,
      breathSync
    });
    bioacousticEngine.startCustomSoundscape(customBase, customBeat, 'Кастомный Резонанс');
  };

  const handlePlaySolfeggioTone = (freqDef: SolfeggioFrequencyDef) => {
    bioacousticEngine.playTone(freqDef.hz, 1.2);
  };

  const handleStartSolfeggioHold = (freqDef: SolfeggioFrequencyDef) => {
    const preset: SoundscapePreset = {
      id: `solfeggio${freqDef.hz}` as any,
      name: `${freqDef.hz} Гц · ${freqDef.nameRu}`,
      category: 'Частоты Сольфеджио',
      baseFreq: freqDef.hz,
      beatFreq: 0,
      description: freqDef.benefits,
      purpose: freqDef.chakraRu,
      color: freqDef.color,
      icon: '✨'
    };
    bioacousticEngine.startSoundscape(preset);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div 
      id="bioacousticSoundLab"
      className="panel"
      style={{
        borderRadius: '16px',
        border: '1px solid rgba(92, 214, 232, 0.25)',
        background: 'linear-gradient(180deg, rgba(12, 22, 40, 0.95) 0%, rgba(6, 12, 24, 0.98) 100%)',
        padding: '24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
        marginTop: '24px'
      }}
    >
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>🧬</span>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: 'var(--txt)' }}>
              Bioacoustic Sound Lab · Квантовая Звуковая Терапия
            </h3>
            <span style={{ 
              fontSize: '10px', 
              fontFamily: 'var(--font-mono)', 
              background: 'rgba(92, 214, 232, 0.15)', 
              color: 'var(--cyan)', 
              padding: '2px 8px', 
              borderRadius: '6px',
              border: '1px solid rgba(92, 214, 232, 0.3)'
            }}>
              WEB AUDIO API 64-BIT
            </span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--txt-dim)' }}>
            Генератор бинауральных ритмов, частот Сольфеджио (174–963 Гц), изохронных тонов и тибетских поющих чаш
          </p>
        </div>

        {/* Play/Stop & Volume Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <button
            type="button"
            onClick={() => handleToggle()}
            style={{
              padding: '8px 18px',
              borderRadius: '30px',
              background: isPlaying 
                ? 'linear-gradient(135deg, #e53e3e, #dd6b20)' 
                : 'linear-gradient(135deg, #e8b45a, #5cd6e8)',
              border: 'none',
              color: isPlaying ? '#fff' : '#000',
              fontWeight: 600,
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer',
              boxShadow: isPlaying ? '0 0 16px rgba(229, 62, 62, 0.5)' : '0 0 16px rgba(92, 214, 232, 0.4)',
              transition: 'all 0.2s'
            }}
          >
            {isPlaying ? (
              <>
                <Square size={14} fill="#fff" />
                <span>Остановить Звук</span>
              </>
            ) : (
              <>
                <Play size={14} fill="#000" />
                <span>Включить Поток</span>
              </>
            )}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '20px', border: '1px solid var(--line2)' }}>
            <Volume2 size={15} style={{ color: 'var(--txt-dim)' }} />
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={handleVolumeChange}
              style={{ width: '80px', accentColor: 'var(--cyan)', cursor: 'pointer' }}
              title={`Громкость: ${Math.round(volume * 100)}%`}
            />
            <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', minWidth: '28px', color: 'var(--txt-dim)' }}>
              {Math.round(volume * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Realtime Canvas Oscilloscope & Timer Display */}
      <div style={{ position: 'relative', marginBottom: '20px' }}>
        <canvas
          ref={canvasRef}
          width={800}
          height={110}
          style={{
            width: '100%',
            height: '110px',
            borderRadius: '12px',
            border: '1px solid rgba(92, 214, 232, 0.2)',
            display: 'block'
          }}
        />

        {/* Current State Overlay */}
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '14px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          pointerEvents: 'none'
        }}>
          <span style={{ fontSize: '16px' }}>{currentPreset.icon}</span>
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600, color: currentPreset.color || '#fff' }}>
              {currentPreset.name}
            </div>
            <div style={{ fontSize: '10px', color: 'var(--txt-dim)' }}>
              Базовая: {currentPreset.baseFreq} Гц · Сдвиг: {currentPreset.beatFreq > 0 ? `+${currentPreset.beatFreq} Гц` : 'Гармоника'}
            </div>
          </div>
        </div>

        {/* Timer Bar Overlay */}
        <div style={{ position: 'absolute', top: '10px', right: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          {timerRemaining !== null && (
            <span style={{ 
              fontSize: '11px', 
              fontFamily: 'var(--font-mono)', 
              background: 'rgba(232, 180, 90, 0.2)', 
              color: 'var(--gold)', 
              padding: '2px 8px', 
              borderRadius: '6px',
              border: '1px solid rgba(232, 180, 90, 0.4)'
            }}>
              ⏱️ {formatTime(timerRemaining)}
            </span>
          )}
          
          <div style={{ display: 'flex', gap: '4px' }}>
            {[5, 15, 30].map(min => (
              <button
                key={min}
                type="button"
                onClick={() => handleSetTimer(timerMinutes === min ? null : min)}
                style={{
                  fontSize: '10px',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  border: timerMinutes === min ? '1px solid var(--gold)' : '1px solid rgba(255,255,255,0.1)',
                  background: timerMinutes === min ? 'rgba(232, 180, 90, 0.25)' : 'rgba(0,0,0,0.4)',
                  color: timerMinutes === min ? 'var(--gold)' : 'var(--txt-dim)',
                  cursor: 'pointer'
                }}
              >
                {min}м
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--line)', paddingBottom: '12px', marginBottom: '18px', overflowX: 'auto' }}>
        <button
          type="button"
          onClick={() => setActiveTab('presets')}
          style={{
            padding: '8px 14px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 500,
            border: activeTab === 'presets' ? '1px solid var(--cyan)' : '1px solid transparent',
            background: activeTab === 'presets' ? 'rgba(92, 214, 232, 0.15)' : 'transparent',
            color: activeTab === 'presets' ? 'var(--cyan)' : 'var(--txt-dim)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer'
          }}
        >
          <Waves size={14} />
          <span>Бинауральные Ритмы</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('solfeggio')}
          style={{
            padding: '8px 14px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 500,
            border: activeTab === 'solfeggio' ? '1px solid var(--gold)' : '1px solid transparent',
            background: activeTab === 'solfeggio' ? 'rgba(232, 180, 90, 0.15)' : 'transparent',
            color: activeTab === 'solfeggio' ? 'var(--gold)' : 'var(--txt-dim)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer'
          }}
        >
          <Sparkles size={14} />
          <span>Матрица Сольфеджио (9 Ключей)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('custom')}
          style={{
            padding: '8px 14px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 500,
            border: activeTab === 'custom' ? '1px solid #9b51e0' : '1px solid transparent',
            background: activeTab === 'custom' ? 'rgba(155, 81, 224, 0.15)' : 'transparent',
            color: activeTab === 'custom' ? '#b794f4' : 'var(--txt-dim)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer'
          }}
        >
          <Sliders size={14} />
          <span>Тонкий Тюнинг & Изохроника</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ambience')}
          style={{
            padding: '8px 14px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 500,
            border: activeTab === 'ambience' ? '1px solid #48bb78' : '1px solid transparent',
            background: activeTab === 'ambience' ? 'rgba(72, 187, 120, 0.15)' : 'transparent',
            color: activeTab === 'ambience' ? '#68d391' : 'var(--txt-dim)',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            cursor: 'pointer'
          }}
        >
          <Bell size={14} />
          <span>Тибетские Чаши & Шумы</span>
        </button>
      </div>

      {/* TAB 1: Binaural Presets Grid */}
      {activeTab === 'presets' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
          {SOUNDSCAPE_PRESETS.map(preset => {
            const isCurrent = isPlaying && currentPreset.id === preset.id;
            return (
              <div
                key={preset.id}
                onClick={() => handleToggle(preset)}
                style={{
                  padding: '14px',
                  borderRadius: '12px',
                  border: isCurrent ? `1.5px solid ${preset.color}` : '1px solid var(--line2)',
                  background: isCurrent ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                  boxShadow: isCurrent ? `0 0 16px ${preset.color}33` : 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>{preset.icon}</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 600, color: isCurrent ? preset.color : '#fff' }}>
                        {preset.name}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>
                        {preset.category}
                      </div>
                    </div>
                  </div>
                  {isCurrent && (
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: preset.color, boxShadow: `0 0 8px ${preset.color}` }} />
                  )}
                </div>
                <p style={{ margin: '0 0 10px', fontSize: '11px', color: 'var(--txt-dim)', lineHeight: 1.4 }}>
                  {preset.description}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '10px', color: 'var(--cyan)' }}>
                  <span>🎯 {preset.purpose}</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{preset.baseFreq}Hz / {preset.beatFreq}Hz</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: 9 Solfeggio Keys */}
      {activeTab === 'solfeggio' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
            {SOLFEGGIO_FREQUENCIES.map(freq => {
              const isCurrent = isPlaying && currentPreset.baseFreq === freq.hz;
              return (
                <div
                  key={freq.hz}
                  style={{
                    padding: '14px',
                    borderRadius: '12px',
                    border: isCurrent ? `1.5px solid ${freq.color}` : '1px solid var(--line2)',
                    background: isCurrent ? `${freq.color}15` : 'rgba(255, 255, 255, 0.02)',
                    boxShadow: isCurrent ? `0 0 16px ${freq.color}33` : 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '10px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ 
                          fontFamily: 'var(--font-mono)', 
                          fontSize: '14px', 
                          fontWeight: 700, 
                          color: freq.color,
                          background: `${freq.color}22`,
                          padding: '2px 8px',
                          borderRadius: '6px',
                          border: `1px solid ${freq.color}44`
                        }}>
                          {freq.hz} Гц
                        </span>
                        <strong style={{ fontSize: '13px', color: '#fff' }}>{freq.nameRu}</strong>
                      </div>
                      <span style={{ fontSize: '10px', color: 'var(--txt-dim)' }}>{freq.chakraRu.split('/')[0]}</span>
                    </div>

                    <p style={{ margin: '0 0 8px', fontSize: '11px', color: 'var(--txt-dim)', lineHeight: 1.4 }}>
                      {freq.benefits}
                    </p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={() => handlePlaySolfeggioTone(freq)}
                      style={{
                        flex: 1,
                        padding: '6px 10px',
                        borderRadius: '8px',
                        background: 'rgba(255, 255, 255, 0.06)',
                        border: '1px solid var(--line2)',
                        color: '#fff',
                        fontSize: '11px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px'
                      }}
                    >
                      <span>🔔 Тест Тона</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartSolfeggioHold(freq)}
                      style={{
                        flex: 1.4,
                        padding: '6px 10px',
                        borderRadius: '8px',
                        background: isCurrent ? 'linear-gradient(135deg, #e53e3e, #dd6b20)' : `linear-gradient(135deg, ${freq.color}, #5cd6e8)`,
                        border: 'none',
                        color: '#000',
                        fontWeight: 600,
                        fontSize: '11px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '4px'
                      }}
                    >
                      {isCurrent ? <Square size={12} fill="#000" /> : <Play size={12} fill="#000" />}
                      <span>{isCurrent ? 'Стоп' : 'Удерживать Поток'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Custom Tuner & Isochronic Pulser */}
      {activeTab === 'custom' && (
        <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '20px', borderRadius: '12px', border: '1px solid var(--line2)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '20px' }}>
            {/* Carrier Base Frequency */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--txt)' }}>
                  Несущая Частота (Carrier Tone)
                </label>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--cyan)', fontSize: '12px' }}>
                  {customBase} Гц
                </span>
              </div>
              <input
                type="range"
                min="60"
                max="963"
                step="1"
                value={customBase}
                onChange={e => {
                  const val = parseInt(e.target.value);
                  setCustomBase(val);
                  bioacousticEngine.setCustomParams({ baseFreq: val });
                }}
                style={{ width: '100%', accentColor: 'var(--cyan)', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                {[108, 216, 432, 528, 963].map(hz => (
                  <button
                    key={hz}
                    type="button"
                    onClick={() => {
                      setCustomBase(hz);
                      bioacousticEngine.setCustomParams({ baseFreq: hz });
                    }}
                    style={{
                      fontSize: '10px',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: customBase === hz ? '1px solid var(--cyan)' : '1px solid var(--line2)',
                      background: customBase === hz ? 'rgba(92, 214, 232, 0.2)' : 'transparent',
                      color: customBase === hz ? 'var(--cyan)' : 'var(--txt-dim)',
                      cursor: 'pointer'
                    }}
                  >
                    {hz}Hz
                  </button>
                ))}
              </div>
            </div>

            {/* Binaural Beat Offset */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--txt)' }}>
                  Бинауральный Сдвиг (Brainwave Delta)
                </label>
                <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--gold)', fontSize: '12px' }}>
                  +{customBeat.toFixed(2)} Гц
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="40"
                step="0.1"
                value={customBeat}
                onChange={e => {
                  const val = parseFloat(e.target.value);
                  setCustomBeat(val);
                  bioacousticEngine.setCustomParams({ beatFreq: val });
                }}
                style={{ width: '100%', accentColor: 'var(--gold)', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
                {[
                  { label: 'Delta (2.5Hz)', val: 2.5 },
                  { label: 'Theta (6Hz)', val: 6.0 },
                  { label: 'Schumann (7.83Hz)', val: 7.83 },
                  { label: 'Alpha (10Hz)', val: 10.0 },
                  { label: 'Gamma (40Hz)', val: 40.0 }
                ].map(item => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setCustomBeat(item.val);
                      bioacousticEngine.setCustomParams({ beatFreq: item.val });
                    }}
                    style={{
                      fontSize: '10px',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      border: Math.abs(customBeat - item.val) < 0.1 ? '1px solid var(--gold)' : '1px solid var(--line2)',
                      background: Math.abs(customBeat - item.val) < 0.1 ? 'rgba(232, 180, 90, 0.2)' : 'transparent',
                      color: Math.abs(customBeat - item.val) < 0.1 ? 'var(--gold)' : 'var(--txt-dim)',
                      cursor: 'pointer'
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Isochronic Pulse Rate */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--txt)' }}>
                  Изохронная Пульсация (Pulses/Sec)
                </label>
                <span style={{ fontFamily: 'var(--font-mono)', color: '#b794f4', fontSize: '12px' }}>
                  {isochronicRate === 0 ? 'Выкл' : `${isochronicRate.toFixed(1)} имп/сек`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="15"
                step="0.5"
                value={isochronicRate}
                onChange={e => {
                  const val = parseFloat(e.target.value);
                  setIsochronicRate(val);
                  bioacousticEngine.setCustomParams({ isochronicRate: val });
                }}
                style={{ width: '100%', accentColor: '#9b51e0', cursor: 'pointer' }}
              />
              <p style={{ margin: '4px 0 0', fontSize: '10px', color: 'var(--txt-dim)' }}>
                Изохронные тона не требуют наушников и активируют синхронизацию полушарий через ритмичные щелчки.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button
              type="button"
              onClick={handleApplyCustom}
              style={{
                padding: '8px 18px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #00f0ff, #9b51e0)',
                border: 'none',
                color: '#000',
                fontWeight: 600,
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Zap size={14} fill="#000" />
              <span>Запустить Персональный Резонанс</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 4: Tibetan Bowls & Ambience */}
      {activeTab === 'ambience' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
          {/* Tibetan Singing Bowls */}
          <div style={{ padding: '16px', borderRadius: '12px', border: '1px solid var(--line2)', background: 'rgba(255,255,255,0.02)' }}>
            <h4 style={{ margin: '0 0 10px', fontSize: '13px', color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Bell size={15} />
              <span>Резонансные Тибетские Чаши</span>
            </h4>
            <p style={{ margin: '0 0 14px', fontSize: '11px', color: 'var(--txt-dim)', lineHeight: 1.4 }}>
              Физическое моделирование полифонического звона кованых поющих чаш с богатыми обертонами.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {[
                { label: 'Чаша Сердца (432 Гц)', hz: 432 },
                { label: 'Чаша ДНК (528 Гц)', hz: 528 },
                { label: 'Чаша Земли (194 Гц)', hz: 194 },
                { label: 'Чаша Венца (963 Гц)', hz: 963 }
              ].map(item => (
                <button
                  key={item.hz}
                  type="button"
                  onClick={() => bioacousticEngine.playSingingBowl(item.hz)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: '8px',
                    background: 'rgba(232, 180, 90, 0.1)',
                    border: '1px solid rgba(232, 180, 90, 0.3)',
                    color: '#fff',
                    fontSize: '11px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px'
                  }}
                >
                  <span>🔔 {item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Colored Noise Mixer */}
          <div style={{ padding: '16px', borderRadius: '12px', border: '1px solid var(--line2)', background: 'rgba(255,255,255,0.02)' }}>
            <h4 style={{ margin: '0 0 10px', fontSize: '13px', color: 'var(--cyan)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Radio size={15} />
              <span>Фоновый Генератор Шума</span>
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px', marginBottom: '12px' }}>
              {[
                { id: 'pink', label: '🌸 Розовый Шум (1/f)' },
                { id: 'brown', label: '🟤 Коричневый Шум' },
                { id: 'quantum_rain', label: '🌧️ Квантовый Дождь' },
                { id: 'white', label: '⚪ Белый Шум' }
              ].map(noise => (
                <button
                  key={noise.id}
                  type="button"
                  onClick={() => {
                    setNoiseType(noise.id as NoiseType);
                    bioacousticEngine.setCustomParams({ noiseType: noise.id as NoiseType });
                  }}
                  style={{
                    padding: '6px 8px',
                    borderRadius: '6px',
                    border: noiseType === noise.id ? '1px solid var(--cyan)' : '1px solid var(--line2)',
                    background: noiseType === noise.id ? 'rgba(92, 214, 232, 0.2)' : 'transparent',
                    color: noiseType === noise.id ? 'var(--cyan)' : 'var(--txt-dim)',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  {noise.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: 'var(--txt-dim)' }}>
              <span>Громкость шума:</span>
              <input
                type="range"
                min="0"
                max="0.4"
                step="0.02"
                value={noiseVol}
                onChange={e => {
                  const val = parseFloat(e.target.value);
                  setNoiseVol(val);
                  bioacousticEngine.setCustomParams({ noiseVol: val });
                }}
                style={{ width: '100px', accentColor: 'var(--cyan)', cursor: 'pointer' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
