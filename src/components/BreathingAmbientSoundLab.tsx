import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Square, Volume2, Waves, Radio, Bell, 
  Sparkles, Sliders, Zap, Moon, Sun, Wind, Activity, RefreshCw 
} from 'lucide-react';
import { 
  bioacousticEngine, 
  SoundscapePreset, 
  NoiseType,
  SOLFEGGIO_FREQUENCIES
} from '../utils/quantumBioacoustics';

export interface BreathingSoundscape {
  id: string;
  name: string;
  category: string;
  carrierHz: number;
  beatHz: number;
  noiseType: NoiseType;
  noiseVol: number;
  description: string;
  color: string;
  icon: string;
}

export const BREATHING_SOUNDSCAPES: BreathingSoundscape[] = [
  {
    id: 'ocean_prana',
    name: 'Океан Праны & Альфа-Волна',
    category: 'Природный Поток',
    carrierHz: 432,
    beatHz: 10.0,
    noiseType: 'pink',
    noiseVol: 0.18,
    description: 'Органический прибой розового шума и частота 432 Гц, идеально синхронизированные с дыхательным расширением легких.',
    color: '#4fd1c5',
    icon: '🌊'
  },
  {
    id: 'dna_miracle_528',
    name: 'Золотая ДНК 528 Гц & Тета',
    category: 'Сакральное Исцеление',
    carrierHz: 528,
    beatHz: 6.0,
    noiseType: 'pink',
    noiseVol: 0.12,
    description: 'Частота трансформации 528 Гц с тета-ритмом 6.0 Гц для глубокого расслабления и соматического клеточного баланса.',
    color: '#e8b45a',
    icon: '✨'
  },
  {
    id: 'zen_temple_bowls',
    name: 'Тибетский Храм & Поющие Чаши',
    category: 'Дзен & Осознанность',
    carrierHz: 639,
    beatHz: 7.83,
    noiseType: 'quantum_rain',
    noiseVol: 0.14,
    description: 'Гармоничный резонанс сердечного центра Анахаты с аутентичным звоном тибетских поющих чаш при смене фаз.',
    color: '#9f7aea',
    icon: '🪷'
  },
  {
    id: 'schumann_earth',
    name: 'Резонанс Шумана 7.83 Гц',
    category: 'Геомагнитное Заземление',
    carrierHz: 432,
    beatHz: 7.83,
    noiseType: 'brown',
    noiseVol: 0.20,
    description: 'Глубокий низкочастотный биоритм Земли и теплый коричневый шум для мгновенного снятия стресса и центрирования.',
    color: '#48bb78',
    icon: '🌍'
  },
  {
    id: 'delta_rest_174',
    name: 'Дельта-Регенерация 174 Гц',
    category: 'Глубокий Сон & Антистресс',
    carrierHz: 174,
    beatHz: 2.5,
    noiseType: 'quantum_rain',
    noiseVol: 0.16,
    description: 'Успокаивающий субгармонический тон снятия телесных зажимов в сочетании с умиротворяющим квантовым дождем.',
    color: '#63b3ed',
    icon: '🌙'
  },
  {
    id: 'cosmic_gamma_963',
    name: 'Квантовая Гамма 963 Гц',
    category: 'Сверхсознание & Ясность',
    carrierHz: 963,
    beatHz: 40.0,
    noiseType: 'white',
    noiseVol: 0.10,
    description: 'Высшая частота Сахасрары и гамма-пульсация 40 Гц для предельной ментальной ясности и раскрытия интуиции.',
    color: '#b794f4',
    icon: '🔮'
  }
];

export const BreathingAmbientSoundLab: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(bioacousticEngine.getIsPlaying());
  const [volume, setVolume] = useState(bioacousticEngine.getVolume());
  const [selectedSoundscape, setSelectedSoundscape] = useState<BreathingSoundscape>(BREATHING_SOUNDSCAPES[0]);
  const [rhythmGuidanceEnabled, setRhythmGuidanceEnabled] = useState(true);
  const [bowlChimesEnabled, setBowlChimesEnabled] = useState(bioacousticEngine.getBowlChimeEnabled());
  const [swellDepth, setSwellDepth] = useState(bioacousticEngine.getBreathSwellDepth());
  
  // Custom Fine Tuning State
  const [activeTab, setActiveTab] = useState<'presets' | 'solfeggio' | 'tuning'>('presets');
  const [carrierHz, setCarrierHz] = useState(selectedSoundscape.carrierHz);
  const [beatHz, setBeatHz] = useState(selectedSoundscape.beatHz);
  const [noiseType, setNoiseType] = useState<NoiseType>(selectedSoundscape.noiseType);
  const [noiseVol, setNoiseVol] = useState(selectedSoundscape.noiseVol);

  // Active breath phase tracking
  const [currentPhase, setCurrentPhase] = useState<'ГОТОВНОСТЬ' | 'ВДОХ' | 'ЗАДЕРЖКА' | 'ВЫДОХ' | 'ПАУЗА'>('ГОТОВНОСТЬ');
  const [phaseProgress, setPhaseProgress] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);

  // Subscribe to engine changes
  useEffect(() => {
    const unsub = bioacousticEngine.subscribe(() => {
      setIsPlaying(bioacousticEngine.getIsPlaying());
      setVolume(bioacousticEngine.getVolume());
      setBowlChimesEnabled(bioacousticEngine.getBowlChimeEnabled());
      setSwellDepth(bioacousticEngine.getBreathSwellDepth());
    });
    return unsub;
  }, []);

  // Listen to Global Breathing Events dispatched by quantumInit / BreathingSection
  useEffect(() => {
    const handleBreathStart = () => {
      if (rhythmGuidanceEnabled && !bioacousticEngine.getIsPlaying()) {
        applySoundscape(selectedSoundscape);
      }
    };

    const handleBreathTick = (e: CustomEvent) => {
      if (!e.detail) return;
      const { phase, progress } = e.detail;
      const upperPhase = (phase || '').toUpperCase();
      
      let normPhase: 'inhale' | 'hold' | 'exhale' | 'pause' = 'inhale';
      if (upperPhase.includes('ВДОХ') || upperPhase.includes('INHALE')) {
        setCurrentPhase('ВДОХ');
        normPhase = 'inhale';
      } else if (upperPhase.includes('ЗАДЕРЖ') || upperPhase.includes('HOLD')) {
        setCurrentPhase('ЗАДЕРЖКА');
        normPhase = 'hold';
      } else if (upperPhase.includes('ВЫДОХ') || upperPhase.includes('EXHALE')) {
        setCurrentPhase('ВЫДОХ');
        normPhase = 'exhale';
      } else {
        setCurrentPhase('ПАУЗА');
        normPhase = 'pause';
      }

      setPhaseProgress(progress || 0);

      if (rhythmGuidanceEnabled && bioacousticEngine.getIsPlaying()) {
        bioacousticEngine.applyBreathModulation(normPhase, progress || 0);
      }
    };

    const handlePhaseChange = (e: CustomEvent) => {
      if (!e.detail) return;
      const { phase, toneHz } = e.detail;
      if (rhythmGuidanceEnabled && bowlChimesEnabled) {
        bioacousticEngine.playBreathPhaseChime(phase, toneHz);
      }
    };

    const handleBreathStop = () => {
      setCurrentPhase('ГОТОВНОСТЬ');
      setPhaseProgress(0);
    };

    window.addEventListener('quantum:breathStarted' as any, handleBreathStart);
    window.addEventListener('quantum:breathTick' as any, handleBreathTick);
    window.addEventListener('quantum:breathPhaseChanged' as any, handlePhaseChange);
    window.addEventListener('quantum:breathStopped' as any, handleBreathStop);

    return () => {
      window.removeEventListener('quantum:breathStarted' as any, handleBreathStart);
      window.removeEventListener('quantum:breathTick' as any, handleBreathTick);
      window.removeEventListener('quantum:breathPhaseChanged' as any, handlePhaseChange);
      window.removeEventListener('quantum:breathStopped' as any, handleBreathStop);
    };
  }, [rhythmGuidanceEnabled, bowlChimesEnabled, selectedSoundscape]);

  // Audio Canvas Waveform & Spectrum Visualizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let timeOffset = 0;

    const render = () => {
      const analyser = bioacousticEngine.getAnalyserNode();
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // Dark Cosmic Canvas Gradient
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, 'rgba(10, 16, 32, 0.95)');
      bgGrad.addColorStop(1, 'rgba(5, 10, 20, 0.98)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Draw subtle grid lines
      ctx.strokeStyle = 'rgba(232, 180, 90, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      if (analyser && isPlaying) {
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);
        analyser.getByteTimeDomainData(dataArray);

        // Oscilloscope Waveform
        ctx.lineWidth = 2.5;
        const phaseColor = currentPhase === 'ВДОХ' ? '#4fd1c5' :
                           currentPhase === 'ЗАДЕРЖКА' ? '#e8b45a' :
                           currentPhase === 'ВЫДОХ' ? '#63b3ed' : '#9f7aea';

        ctx.strokeStyle = phaseColor;
        ctx.shadowColor = phaseColor;
        ctx.shadowBlur = 10;

        ctx.beginPath();
        const sliceWidth = (width * 1.0) / bufferLength;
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

        ctx.lineTo(width, height / 2);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Frequency Spectrum Bars underneath
        const freqArray = new Uint8Array(bufferLength);
        analyser.getByteFrequencyData(freqArray);
        const barWidth = (width / 32) - 2;
        let barX = 2;

        for (let i = 0; i < 32; i++) {
          const barHeight = (freqArray[i * 2] / 255) * (height * 0.45);
          const barGrad = ctx.createLinearGradient(0, height, 0, height - barHeight);
          barGrad.addColorStop(0, 'rgba(232, 180, 90, 0.15)');
          barGrad.addColorStop(1, phaseColor);
          ctx.fillStyle = barGrad;
          ctx.fillRect(barX, height - barHeight, barWidth, barHeight);
          barX += barWidth + 2;
        }
      } else {
        // Idling harmonic breath wave simulation
        timeOffset += 0.035;
        ctx.lineWidth = 2;
        ctx.strokeStyle = 'rgba(79, 209, 197, 0.4)';
        ctx.beginPath();
        for (let x = 0; x < width; x++) {
          const breathWave = Math.sin(x * 0.02 + timeOffset) * 12 + Math.cos(x * 0.01 - timeOffset * 0.5) * 6;
          const y = height / 2 + breathWave;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.fillStyle = 'rgba(232, 180, 90, 0.5)';
        ctx.font = '11px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ГЕНЕРАТОР ЗВУКА В РЕЖИМЕ ОЖИДАНИЯ · НАЖМИТЕ СТАРТ', width / 2, height / 2 + 25);
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying, currentPhase]);

  const applySoundscape = (soundscape: BreathingSoundscape) => {
    setSelectedSoundscape(soundscape);
    setCarrierHz(soundscape.carrierHz);
    setBeatHz(soundscape.beatHz);
    setNoiseType(soundscape.noiseType);
    setNoiseVol(soundscape.noiseVol);

    const preset: SoundscapePreset = {
      id: soundscape.id as any,
      name: soundscape.name,
      category: soundscape.category,
      baseFreq: soundscape.carrierHz,
      beatFreq: soundscape.beatHz,
      description: soundscape.description,
      purpose: 'Ритмическое аудио-сопровождение дыхания',
      color: soundscape.color,
      icon: soundscape.icon
    };

    bioacousticEngine.setCustomParams({
      baseFreq: soundscape.carrierHz,
      beatFreq: soundscape.beatHz,
      noiseType: soundscape.noiseType,
      noiseVol: soundscape.noiseVol,
      breathSync: rhythmGuidanceEnabled
    });

    bioacousticEngine.startSoundscape(preset);
  };

  const togglePlayback = () => {
    if (isPlaying) {
      bioacousticEngine.stopSoundscape();
    } else {
      applySoundscape(selectedSoundscape);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    bioacousticEngine.setVolume(newVol);
  };

  const handleSwellDepthChange = (newDepth: number) => {
    setSwellDepth(newDepth);
    bioacousticEngine.setBreathSwellDepth(newDepth);
  };

  const handleBowlChimeToggle = (checked: boolean) => {
    setBowlChimesEnabled(checked);
    bioacousticEngine.setBowlChimeEnabled(checked);
    if (checked) {
      bioacousticEngine.playSingingBowl(528);
    }
  };

  // Test Phase preview button handler
  const testPhaseSimulation = (phase: 'inhale' | 'hold' | 'exhale' | 'pause') => {
    if (!isPlaying) {
      applySoundscape(selectedSoundscape);
    }
    const nameMap: Record<string, string> = {
      inhale: 'ВДОХ',
      hold: 'ЗАДЕРЖКА',
      exhale: 'ВЫДОХ',
      pause: 'ПАУЗА'
    };
    bioacousticEngine.playBreathPhaseChime(nameMap[phase]);
    bioacousticEngine.applyBreathModulation(phase, 0.7);
  };

  return (
    <div className="breath-ambient-sound-lab panel" style={{ marginTop: '16px', border: '1px solid rgba(232, 180, 90, 0.25)', background: 'linear-gradient(135deg, rgba(14, 22, 40, 0.85) 0%, rgba(8, 14, 26, 0.95) 100%)', borderRadius: '12px', padding: '16px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(232, 180, 90, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', border: '1px solid rgba(232, 180, 90, 0.3)' }}>
            🎵
          </div>
          <div>
            <div style={{ fontSize: '14.5px', fontWeight: 700, color: 'var(--gold)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Фоновый Звуковой Генератор & Ритмический Гайд</span>
              <span className="badge" style={{ fontSize: '9px', padding: '2px 6px', background: 'rgba(79, 209, 197, 0.15)', color: '#4fd1c5', border: '1px solid rgba(79, 209, 197, 0.3)' }}>
                WEB AUDIO API
              </span>
            </div>
            <div style={{ fontSize: '11.5px', color: 'rgba(230, 235, 245, 0.7)' }}>
              Генеративные гармоники Сольфеджио, бинауральные волны и динамический звуковой прибой в ритме дыхания
            </div>
          </div>
        </div>

        {/* Master Play/Stop & Volume Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={togglePlayback}
            className={`btn ${isPlaying ? 'btn-primary' : 'gold'}`}
            style={{ fontSize: '12px', padding: '6px 14px', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}
          >
            {isPlaying ? (
              <>
                <Square size={13} fill="currentColor" />
                <span>Остановить Звук</span>
              </>
            ) : (
              <>
                <Play size={13} fill="currentColor" />
                <span>Запустить Звук</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Real-time Oscilloscope & Frequency Spectrum Canvas */}
      <div style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(232, 180, 90, 0.2)', marginBottom: '14px' }}>
        <canvas
          ref={canvasRef}
          width={640}
          height={85}
          style={{ width: '100%', height: '85px', display: 'block', background: '#050a14' }}
        />
        
        {/* Real-time Phase Watermark Badge */}
        <div style={{ position: 'absolute', top: '8px', left: '10px', display: 'flex', alignItems: 'center', gap: '8px', pointerEvents: 'none' }}>
          <span style={{ fontSize: '10.5px', fontFamily: 'JetBrains Mono, monospace', padding: '2px 8px', borderRadius: '12px', background: 'rgba(0,0,0,0.6)', border: '1px solid rgba(255,255,255,0.1)', color: currentPhase === 'ВДОХ' ? '#4fd1c5' : currentPhase === 'ЗАДЕРЖКА' ? '#e8b45a' : currentPhase === 'ВЫДОХ' ? '#63b3ed' : '#9f7aea' }}>
            ● РЕЗОНАНС: {currentPhase}
          </span>
          <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)', fontFamily: 'JetBrains Mono, monospace' }}>
            {carrierHz} Гц · {beatHz} Гц LFO · {noiseType.toUpperCase()}
          </span>
        </div>

        {/* Breath Swell depth visualizer */}
        <div style={{ position: 'absolute', bottom: '6px', right: '10px', fontSize: '9.5px', color: 'var(--gold2)', fontFamily: 'JetBrains Mono, monospace', background: 'rgba(0,0,0,0.65)', padding: '2px 6px', borderRadius: '4px' }}>
          Глубина модуляции: {Math.round(swellDepth * 100)}%
        </div>
      </div>

      {/* Tabs for Soundscapes, Solfeggio, and Fine-Tuning */}
      <div style={{ display: 'flex', gap: '6px', borderBottom: '1px solid rgba(232, 180, 90, 0.15)', paddingBottom: '8px', marginBottom: '12px' }}>
        <button
          type="button"
          onClick={() => setActiveTab('presets')}
          className={`chip ${activeTab === 'presets' ? 'active' : ''}`}
          style={{ fontSize: '11px', padding: '4px 10px' }}
        >
          🌊 Пресеты Звуковых Ландшафтов ({BREATHING_SOUNDSCAPES.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('solfeggio')}
          className={`chip ${activeTab === 'solfeggio' ? 'active' : ''}`}
          style={{ fontSize: '11px', padding: '4px 10px' }}
        >
          💎 Частоты Сольфеджио (174–963 Гц)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('tuning')}
          className={`chip ${activeTab === 'tuning' ? 'active' : ''}`}
          style={{ fontSize: '11px', padding: '4px 10px' }}
        >
          🎛️ Лаборатория Настройки & Шумов
        </button>
      </div>

      {/* TAB 1: Soundscape Presets Grid */}
      {activeTab === 'presets' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '8px', marginBottom: '14px' }}>
          {BREATHING_SOUNDSCAPES.map((sc) => {
            const isSelected = selectedSoundscape.id === sc.id;
            return (
              <div
                key={sc.id}
                onClick={() => applySoundscape(sc)}
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: isSelected ? `1.5px solid ${sc.color}` : '1px solid rgba(255,255,255,0.08)',
                  background: isSelected ? 'rgba(232, 180, 90, 0.08)' : 'rgba(255,255,255,0.02)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '15px' }}>{sc.icon}</span>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: isSelected ? sc.color : 'var(--txt)' }}>
                      {sc.name}
                    </span>
                  </div>
                  <span style={{ fontSize: '9.5px', padding: '1px 5px', borderRadius: '4px', background: 'rgba(255,255,255,0.06)', color: 'var(--gold2)', fontFamily: 'JetBrains Mono, monospace' }}>
                    {sc.carrierHz} Гц
                  </span>
                </div>
                <div style={{ fontSize: '10.5px', color: 'rgba(230, 235, 245, 0.65)', lineHeight: 1.4 }}>
                  {sc.description}
                </div>
                <div style={{ display: 'flex', gap: '6px', marginTop: '6px', fontSize: '9.5px', color: 'var(--gold2)' }}>
                  <span>+ {sc.beatHz} Гц волна</span>
                  <span>·</span>
                  <span>Шум: {sc.noiseType}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: Solfeggio Direct Harmonic Selector */}
      {activeTab === 'solfeggio' && (
        <div style={{ marginBottom: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '6px' }}>
            {SOLFEGGIO_FREQUENCIES.map((s) => {
              const isCurrent = carrierHz === s.hz;
              return (
                <button
                  key={s.hz}
                  type="button"
                  onClick={() => {
                    setCarrierHz(s.hz);
                    bioacousticEngine.setCustomParams({ baseFreq: s.hz });
                    if (!isPlaying) {
                      bioacousticEngine.startCustomSoundscape(s.hz, beatHz, s.nameRu);
                    } else {
                      bioacousticEngine.playInsightChime(s.hz);
                    }
                  }}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    padding: '8px 10px',
                    borderRadius: '6px',
                    border: isCurrent ? '1px solid var(--gold)' : '1px solid rgba(255,255,255,0.08)',
                    background: isCurrent ? 'rgba(232, 180, 90, 0.12)' : 'rgba(255,255,255,0.03)',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: '11.5px', color: s.color }}>{s.hz} Гц</span>
                    <span style={{ fontSize: '9px', color: 'var(--gold2)' }}>{s.chakraRu.split('/')[0]}</span>
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--txt)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', width: '100%' }}>
                    {s.nameRu}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: Fine-Tuning & Noise Controls */}
      {activeTab === 'tuning' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '14px' }}>
          {/* Carrier Slider */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--txt)', marginBottom: '4px' }}>
              <span>Базовый Тон (Carrier Hz):</span>
              <b style={{ color: 'var(--gold)' }}>{carrierHz} Гц</b>
            </div>
            <input
              type="range"
              min={100}
              max={1000}
              step={1}
              value={carrierHz}
              onChange={(e) => {
                const val = Number(e.target.value);
                setCarrierHz(val);
                bioacousticEngine.setCustomParams({ baseFreq: val });
              }}
              style={{ width: '100%', accentColor: 'var(--gold)' }}
            />
          </div>

          {/* Binaural Beat Slider */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--txt)', marginBottom: '4px' }}>
              <span>Бинауральный ритм (LFO Beat):</span>
              <b style={{ color: '#4fd1c5' }}>{beatHz.toFixed(1)} Гц</b>
            </div>
            <input
              type="range"
              min={0}
              max={45}
              step={0.5}
              value={beatHz}
              onChange={(e) => {
                const val = Number(e.target.value);
                setBeatHz(val);
                bioacousticEngine.setCustomParams({ beatFreq: val });
              }}
              style={{ width: '100%', accentColor: '#4fd1c5' }}
            />
          </div>

          {/* Colored Noise Selector */}
          <div>
            <div style={{ fontSize: '11px', color: 'var(--txt)', marginBottom: '4px' }}>
              Текстурный фоновый шум:
            </div>
            <div style={{ display: 'flex', gap: '4px' }}>
              {(['pink', 'brown', 'quantum_rain', 'white', 'none'] as NoiseType[]).map((nt) => (
                <button
                  key={nt}
                  type="button"
                  onClick={() => {
                    setNoiseType(nt);
                    bioacousticEngine.setCustomParams({ noiseType: nt });
                  }}
                  className={`chip ${noiseType === nt ? 'active' : ''}`}
                  style={{ fontSize: '9.5px', padding: '3px 6px', textTransform: 'capitalize' }}
                >
                  {nt === 'pink' ? 'Розовый' : nt === 'brown' ? 'Коричневый' : nt === 'quantum_rain' ? 'Дождь' : nt === 'white' ? 'Белый' : 'Выкл'}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Rhythmic Guidance & Audio Modulations Control Bar */}
      <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: '8px', padding: '10px 12px', border: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', justifyContent: 'space-between', alignItems: 'center' }}>
          {/* Checkbox Toggles */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: '#4fd1c5', cursor: 'pointer', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={rhythmGuidanceEnabled}
                onChange={(e) => setRhythmGuidanceEnabled(e.target.checked)}
              />
              <span>🌊 Ритмическая модуляция дыхания (Breath Swell)</span>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: 'var(--gold2)', cursor: 'pointer', fontWeight: 600 }}>
              <input
                type="checkbox"
                checked={bowlChimesEnabled}
                onChange={(e) => handleBowlChimeToggle(e.target.checked)}
              />
              <span>🔔 Тибетские колокола на смене фаз</span>
            </label>
          </div>

          {/* Swell Depth Slider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.7)' }}>Глубина волны:</span>
            <input
              type="range"
              min={0.1}
              max={1.0}
              step={0.05}
              value={swellDepth}
              onChange={(e) => handleSwellDepthChange(parseFloat(e.target.value))}
              style={{ width: '80px', accentColor: '#4fd1c5' }}
            />
            <span style={{ fontSize: '10.5px', color: '#4fd1c5', fontFamily: 'JetBrains Mono, monospace', minWidth: '32px' }}>
              {Math.round(swellDepth * 100)}%
            </span>
          </div>

          {/* Master Volume Slider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Volume2 size={14} color="var(--gold)" />
            <input
              type="range"
              min={0.0}
              max={1.0}
              step={0.05}
              value={volume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              style={{ width: '80px', accentColor: 'var(--gold)' }}
            />
            <span style={{ fontSize: '10.5px', color: 'var(--gold)', fontFamily: 'JetBrains Mono, monospace', minWidth: '32px' }}>
              {Math.round(volume * 100)}%
            </span>
          </div>
        </div>

        {/* Live Simulation / Test Phase Acoustic Pacing Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '10px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '10.5px', color: 'var(--gold2)', fontWeight: 600 }}>Тест звукового отклика фаз:</span>
          <button
            type="button"
            onClick={() => testPhaseSimulation('inhale')}
            className="chip"
            style={{ fontSize: '10px', padding: '2px 8px', color: '#4fd1c5', borderColor: 'rgba(79, 209, 197, 0.3)' }}
          >
            ↗ Вдох (Свип 528 Гц)
          </button>
          <button
            type="button"
            onClick={() => testPhaseSimulation('hold')}
            className="chip"
            style={{ fontSize: '10px', padding: '2px 8px', color: '#e8b45a', borderColor: 'rgba(232, 180, 90, 0.3)' }}
          >
            ⏹ Задержка (Кристалл 639 Гц)
          </button>
          <button
            type="button"
            onClick={() => testPhaseSimulation('exhale')}
            className="chip"
            style={{ fontSize: '10px', padding: '2px 8px', color: '#63b3ed', borderColor: 'rgba(99, 179, 237, 0.3)' }}
          >
            ↘ Выдох (Прибой 432 Гц)
          </button>
          <button
            type="button"
            onClick={() => testPhaseSimulation('pause')}
            className="chip"
            style={{ fontSize: '10px', padding: '2px 8px', color: '#9f7aea', borderColor: 'rgba(159, 122, 234, 0.3)' }}
          >
            ○ Пауза (Заземление 396 Гц)
          </button>
        </div>
      </div>
    </div>
  );
};
