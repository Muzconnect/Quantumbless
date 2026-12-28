import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Music, Volume2, VolumeX, Sliders, Play, Pause, 
  Sparkles, Clock, Save, RefreshCw, Moon, Zap, Waves
} from 'lucide-react';

interface SolfeggioTrack {
  id: string;
  name: string;
  category: 'solfeggio' | 'binaural' | 'nature';
  hz: number;
  description: string;
  volume: number; // 0 to 1
  isMuted: boolean;
}

const INITIAL_TRACKS: SolfeggioTrack[] = [
  { id: 'solfeggio_528', name: '528 Гц · Репарация ДНК & Чудеса', category: 'solfeggio', hz: 528, description: 'Частота трансформации, клеточного исцеления и безусловной любви', volume: 0.7, isMuted: false },
  { id: 'solfeggio_432', name: '432 Гц · Природный Вердиев Строй', category: 'solfeggio', hz: 432, description: 'Сонастройка с геометрией Вселенной, снятие глубинного стресса', volume: 0.5, isMuted: true },
  { id: 'solfeggio_963', name: '963 Гц · Коронный Портал Сахасрары', category: 'solfeggio', hz: 963, description: 'Пробуждение шишковидной железы и связь с высшим Я', volume: 0.4, isMuted: true },
  { id: 'binaural_theta', name: 'Тета-Волны (6 Гц) · Глубокий Транс', category: 'binaural', hz: 6, description: 'Бинауральный ритм для медитации, шаманских снов и инсайтов', volume: 0.6, isMuted: false },
  { id: 'binaural_alpha', name: 'Альфа-Волны (10 Гц) · Состояние Потока', category: 'binaural', hz: 10, description: 'Кристальная фокусировка, креативность и ясность мышления', volume: 0.5, isMuted: true },
  { id: 'nature_ocean', name: 'Океанический Прилив Когерентности', category: 'nature', hz: 0.1, description: 'Процедурный шум волн для синхронизации с дыханием 5.5s', volume: 0.5, isMuted: false },
  { id: 'nature_bowls', name: 'Тибетские Поющие Чаши (Кварц)', category: 'nature', hz: 432, description: 'Обертональное гудение для очищения энергетического поля', volume: 0.4, isMuted: false }
];

export const SolfeggioSoundStudio: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [tracks, setTracks] = useState<SolfeggioTrack[]>(INITIAL_TRACKS);
  const [isPlaying, setIsPlaying] = useState(false);
  const [masterVolume, setMasterVolume] = useState(0.8);
  const [warmthFilter, setWarmthFilter] = useState(1800); // Low-pass filter Hz
  const [activePreset, setActivePreset] = useState('dna_repair');
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number | null>(null);

  // Web Audio Nodes
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const soundNodesRef = useRef<Map<string, { osc?: OscillatorNode; oscL?: OscillatorNode; oscR?: OscillatorNode; gain: GainNode }>>(new Map());
  const animFrameRef = useRef<number | null>(null);

  // Sleep Timer Countdown
  useEffect(() => {
    if (!isPlaying || timeLeftSeconds === null) return;
    if (timeLeftSeconds <= 0) {
      setIsPlaying(false);
      setTimeLeftSeconds(null);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeftSeconds(prev => (prev !== null && prev > 0 ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(timer);
  }, [isPlaying, timeLeftSeconds]);

  // Audio Engine Lifecycle
  useEffect(() => {
    if (isPlaying) {
      startAudioEngine();
    } else {
      stopAudioEngine();
    }
    return () => stopAudioEngine();
  }, [isPlaying]);

  // Live Canvas Wave Visualizer
  useEffect(() => {
    if (!isPlaying) return;
    const canvas = canvasRef.current;
    if (!canvas || !analyserRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      animFrameRef.current = requestAnimationFrame(render);
      analyser.getByteTimeDomainData(dataArray);

      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      ctx.fillStyle = 'rgba(6, 17, 30, 0.95)';
      ctx.fillRect(0, 0, width, height);

      ctx.lineWidth = 2;
      ctx.strokeStyle = '#5cd6e8';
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

      ctx.lineTo(width, height / 2);
      ctx.stroke();
    };

    render();
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isPlaying]);

  const startAudioEngine = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(masterVolume, ctx.currentTime);
      masterGainRef.current = masterGain;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(warmthFilter, ctx.currentTime);
      filterNodeRef.current = filter;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      analyserRef.current = analyser;

      masterGain.connect(filter);
      filter.connect(analyser);
      analyser.connect(ctx.destination);

      // Create generators for active tracks
      tracks.forEach(track => {
        if (!track.isMuted) {
          createTrackNode(ctx, track, masterGain);
        }
      });
    } catch (e) {
      console.warn('Audio Studio Init Error:', e);
    }
  };

  const createTrackNode = (ctx: AudioContext, track: SolfeggioTrack, masterGain: GainNode) => {
    const trackGain = ctx.createGain();
    trackGain.gain.setValueAtTime(track.volume * 0.25, ctx.currentTime);
    trackGain.connect(masterGain);

    if (track.category === 'solfeggio') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(track.hz, ctx.currentTime);
      osc.connect(trackGain);
      osc.start();
      soundNodesRef.current.set(track.id, { osc, gain: trackGain });
    } else if (track.category === 'binaural') {
      // Dual oscillators (left 200Hz, right 200 + beatHz)
      const baseHz = 216;
      const oscL = ctx.createOscillator();
      const oscR = ctx.createOscillator();
      oscL.type = 'sine';
      oscR.type = 'sine';
      oscL.frequency.setValueAtTime(baseHz, ctx.currentTime);
      oscR.frequency.setValueAtTime(baseHz + track.hz, ctx.currentTime);

      const merger = ctx.createChannelMerger(2);
      oscL.connect(merger, 0, 0);
      oscR.connect(merger, 0, 1);
      merger.connect(trackGain);

      oscL.start();
      oscR.start();
      soundNodesRef.current.set(track.id, { oscL, oscR, gain: trackGain });
    } else {
      // Ambient pink noise / ocean wave procedural synthesis
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        output[i] = (b0 + b1 + b2) * 0.15;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      // LFO for wave surging
      const lfo = ctx.createOscillator();
      lfo.frequency.setValueAtTime(0.1, ctx.currentTime);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(0.2, ctx.currentTime);
      lfo.connect(lfoGain.gain);

      whiteNoise.connect(trackGain);
      whiteNoise.start();
      lfo.start();
      soundNodesRef.current.set(track.id, { gain: trackGain });
    }
  };

  const stopAudioEngine = () => {
    soundNodesRef.current.forEach(node => {
      try {
        node.osc?.stop();
        node.oscL?.stop();
        node.oscR?.stop();
      } catch { /* ignore */ }
    });
    soundNodesRef.current.clear();

    if (audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      audioCtxRef.current = null;
      if (ctx.state !== 'closed') {
        ctx.close().catch(() => {});
      }
    }
  };

  const handleTrackToggle = (id: string) => {
    setTracks(prev =>
      prev.map(t => {
        if (t.id === id) {
          const updated = { ...t, isMuted: !t.isMuted };
          if (isPlaying) {
            // Update node live
            const node = soundNodesRef.current.get(id);
            if (node && audioCtxRef.current) {
              node.gain.gain.setValueAtTime(updated.isMuted ? 0 : updated.volume * 0.25, audioCtxRef.current.currentTime);
            } else if (!updated.isMuted && audioCtxRef.current && masterGainRef.current) {
              createTrackNode(audioCtxRef.current, updated, masterGainRef.current);
            }
          }
          return updated;
        }
        return t;
      })
    );
  };

  const handleTrackVolumeChange = (id: string, vol: number) => {
    setTracks(prev =>
      prev.map(t => {
        if (t.id === id) {
          const updated = { ...t, volume: vol };
          if (isPlaying && audioCtxRef.current) {
            const node = soundNodesRef.current.get(id);
            if (node) {
              node.gain.gain.setValueAtTime(t.isMuted ? 0 : vol * 0.25, audioCtxRef.current.currentTime);
            }
          }
          return updated;
        }
        return t;
      })
    );
  };

  const applyPreset = (presetKey: string) => {
    setActivePreset(presetKey);
    if (presetKey === 'dna_repair') {
      setTracks(prev => prev.map(t => ({
        ...t,
        isMuted: !(t.id === 'solfeggio_528' || t.id === 'binaural_alpha' || t.id === 'nature_ocean'),
        volume: t.id === 'solfeggio_528' ? 0.8 : 0.5
      })));
    } else if (presetKey === 'theta_transcend') {
      setTracks(prev => prev.map(t => ({
        ...t,
        isMuted: !(t.id === 'solfeggio_963' || t.id === 'binaural_theta' || t.id === 'nature_bowls'),
        volume: t.id === 'solfeggio_963' ? 0.7 : 0.6
      })));
    } else if (presetKey === 'deep_focus') {
      setTracks(prev => prev.map(t => ({
        ...t,
        isMuted: !(t.id === 'solfeggio_432' || t.id === 'binaural_alpha'),
        volume: 0.7
      })));
    }
  };

  return (
    <section id="quantumSoundStudio" className="sec-pad" style={{ background: 'linear-gradient(180deg, #02060b 0%, #081728 50%, #03080f 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Music className="w-4 h-4 text-cyan-400" />
            <span>Сольфеджио & Бинауральная Студия</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            <span>Многоканальный Микшер</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Интерактивный Сольфеджио-Микшер
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Настраивайте гармонические слои священных частот Сольфеджио, бинауральных волн и природных элементов для медитации, глубокого фокуса или сна.
          </p>
        </div>

        {/* Master Control Bar & Oscilloscope */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl mb-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Play/Pause & Oscilloscope */}
            <div className="md:col-span-5 flex items-center gap-4">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-xl ${
                  isPlaying
                    ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/25'
                    : 'bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950 shadow-cyan-400/25'
                }`}
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 fill-current ml-0.5" />}
              </button>

              <div className="flex-1 h-14 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 relative">
                <canvas
                  ref={canvasRef}
                  width={260}
                  height={56}
                  className="w-full h-full object-cover"
                />
                {!isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center text-[11px] text-slate-500">
                    Нажмите Play для запуска синтезатора
                  </div>
                )}
              </div>
            </div>

            {/* Presets Selector */}
            <div className="md:col-span-4 flex flex-wrap gap-2">
              <button
                onClick={() => applyPreset('dna_repair')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activePreset === 'dna_repair'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400'
                    : 'bg-slate-800/60 text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                🧬 Репарация ДНК (528 Гц)
              </button>
              <button
                onClick={() => applyPreset('theta_transcend')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activePreset === 'theta_transcend'
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-400'
                    : 'bg-slate-800/60 text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                🌌 Тета-Медитация (963 Гц)
              </button>
              <button
                onClick={() => applyPreset('deep_focus')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  activePreset === 'deep_focus'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-400'
                    : 'bg-slate-800/60 text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                🧠 Поток & Фокус (432 Гц)
              </button>
            </div>

            {/* Sleep Timer & Master Fader */}
            <div className="md:col-span-3 flex items-center justify-end gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-cyan-400" />
                <select
                  value={sleepTimerMinutes || ''}
                  onChange={(e) => {
                    const mins = e.target.value ? parseInt(e.target.value, 10) : null;
                    setSleepTimerMinutes(mins);
                    setTimeLeftSeconds(mins ? mins * 60 : null);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 text-xs"
                >
                  <option value="">Таймер: Без ограничений</option>
                  <option value="15">Таймер: 15 минут</option>
                  <option value="30">Таймер: 30 минут</option>
                  <option value="45">Таймер: 45 минут</option>
                  <option value="60">Таймер: 60 минут</option>
                </select>
              </div>

              {timeLeftSeconds !== null && (
                <span className="font-mono text-cyan-400 text-xs font-bold">
                  {Math.floor(timeLeftSeconds / 60)}:{String(timeLeftSeconds % 60).padStart(2, '0')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Individual Tracks Multi-Fader Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tracks.map((track) => (
            <div
              key={track.id}
              className={`p-4 rounded-xl border transition-all ${
                !track.isMuted
                  ? 'bg-slate-900/80 border-cyan-500/40 shadow-lg'
                  : 'bg-slate-950/40 border-slate-800/60 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="font-bold text-sm text-white truncate max-w-[200px]">
                  {track.name}
                </div>
                <button
                  onClick={() => handleTrackToggle(track.id)}
                  className={`p-1.5 rounded-lg text-xs font-semibold transition ${
                    !track.isMuted
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400'
                      : 'bg-slate-800 text-slate-500 border border-slate-700'
                  }`}
                >
                  {!track.isMuted ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>
              </div>

              <p className="text-[11px] text-slate-400 mb-3 line-clamp-2">
                {track.description}
              </p>

              {/* Volume Slider */}
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono text-slate-400 w-8">
                  {Math.round(track.volume * 100)}%
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={track.volume}
                  onChange={(e) => handleTrackVolumeChange(track.id, parseFloat(e.target.value))}
                  disabled={track.isMuted}
                  className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
