import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Volume2, VolumeX, Sparkles, Activity, Play, Pause, Waves, Heart, Radio } from 'lucide-react';
import { engine } from '../../quantumbless';

export const HarmonicChantingCircle: React.FC = () => {
  const [isMicActive, setIsMicActive] = useState(false);
  const [isDronePlaying, setIsDronePlaying] = useState(false);
  const [detectedPitch, setDetectedPitch] = useState<number | null>(null);
  const [pitchConfidence, setPitchConfidence] = useState(0);
  const [vocalCoherenceScore, setVocalCoherenceScore] = useState(88);
  const [selectedDroneMode, setSelectedDroneMode] = useState<'om_136' | 'pythagorean_432' | 'solfeggio_528'>('om_136');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animIdRef = useRef<number | null>(null);

  // Drone oscillators
  const droneOscsRef = useRef<OscillatorNode[]>([]);
  const droneGainRef = useRef<GainNode | null>(null);

  const DRONE_PRESETS = {
    om_136: {
      name: 'Сакральный Ом (136.1 Гц)',
      description: 'Год Земли / Садашива. Резонанс сердечной анахаты и фасций.',
      frequencies: [136.1, 272.2, 408.3]
    },
    pythagorean_432: {
      name: 'Пифагорейская Квинта (432 Гц)',
      description: 'Чистая природная геометрия звука, снимающая напряжение коры.',
      frequencies: [216.0, 432.0, 648.0]
    },
    solfeggio_528: {
      name: 'Трансформация ДНК (528 Гц)',
      description: 'Золотой луч гармонии, пробуждающий клеточную витальность.',
      frequencies: [264.0, 528.0, 792.0]
    }
  };

  // Start Drone Audio
  const toggleDrone = () => {
    if (isDronePlaying) {
      droneOscsRef.current.forEach(osc => {
        try { osc.stop(); osc.disconnect(); } catch {}
      });
      droneOscsRef.current = [];
      setIsDronePlaying(false);
      return;
    }

    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtxClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.18, ctx.currentTime);
      masterGain.connect(ctx.destination);
      droneGainRef.current = masterGain;

      const preset = DRONE_PRESETS[selectedDroneMode];
      const oscs: OscillatorNode[] = [];

      preset.frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        const oscGain = ctx.createGain();
        oscGain.gain.setValueAtTime(idx === 0 ? 0.6 : 0.25, ctx.currentTime);

        osc.connect(oscGain);
        oscGain.connect(masterGain);
        osc.start();
        oscs.push(osc);
      });

      droneOscsRef.current = oscs;
      setIsDronePlaying(true);
      engine.addQuanta(10, 'Активация гармонического дрона для пения');
    } catch (e) {
      console.error('Failed to start chanting drone:', e);
    }
  };

  // Start Mic Listening
  const toggleMic = async () => {
    if (isMicActive) {
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach(t => t.stop());
        micStreamRef.current = null;
      }
      setIsMicActive(false);
      setDetectedPitch(null);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtxClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      setIsMicActive(true);
      engine.addQuanta(15, 'Подключение голоса к кругу пения');
    } catch (e) {
      console.error('Failed to access microphone:', e);
    }
  };

  // Canvas visualizer loop & pitch detection
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      if (analyserRef.current && isMicActive) {
        const bufferLength = analyserRef.current.fftSize;
        const timeData = new Float32Array(bufferLength);
        analyserRef.current.getFloatTimeDomainData(timeData);

        // Simple autocorrelation pitch detection
        let maxCorr = 0;
        let bestPeriod = 0;
        const sampleRate = audioCtxRef.current?.sampleRate || 44100;
        const minPeriod = Math.floor(sampleRate / 800); // 800 Hz max
        const maxPeriod = Math.floor(sampleRate / 60);  // 60 Hz min

        for (let period = minPeriod; period <= maxPeriod; period++) {
          let corr = 0;
          for (let i = 0; i < 512; i++) {
            corr += timeData[i] * timeData[i + period];
          }
          if (corr > maxCorr) {
            maxCorr = corr;
            bestPeriod = period;
          }
        }

        if (maxCorr > 15 && bestPeriod > 0) {
          const fundamental = Math.round(sampleRate / bestPeriod);
          setDetectedPitch(fundamental);
          setPitchConfidence(Math.min(100, Math.round(maxCorr * 3)));
          setVocalCoherenceScore(prev => Math.min(99.4, +(prev + 0.1).toFixed(1)));
        }

        // Draw Circular Vocal Mandala
        const radius = Math.min(w, h) * 0.32;
        ctx.beginPath();
        for (let i = 0; i < 360; i += 2) {
          const rad = (i * Math.PI) / 180;
          const val = Math.abs(timeData[i % bufferLength] || 0) * 80;
          const r = radius + val;
          const x = cx + r * Math.cos(rad);
          const y = cy + r * Math.sin(rad);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
        ctx.fill();
      } else {
        // Idle gentle breathing circle
        const radius = Math.min(w, h) * 0.3 + Math.sin(Date.now() * 0.003) * 12;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, radius * 0.7, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      if (droneOscsRef.current.length > 0) {
        droneOscsRef.current.forEach(osc => {
          try { osc.stop(); osc.disconnect(); } catch {}
        });
        droneOscsRef.current = [];
      }
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach(t => t.stop());
        micStreamRef.current = null;
      }
    };
  }, [isMicActive]);

  return (
    <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-2">
            <Waves className="w-3.5 h-3.5 text-purple-400" />
            <span>Голосовой Резонанс & Обертоны</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Круг Гармонического Пения (Vocal Chanting Circle)
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Совместное хоровое интонирование священных гласных (А-О-У-М) под гармонический фоновый дрон. Мощнейшая стимуляция блуждающего нерва (Vagus Nerve) и гармонизация межполушарного ритма.
          </p>
        </div>
      </div>

      {/* Main Grid: Visualizer + Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Visual Mandala Canvas */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-950 border border-slate-850 relative">
          <canvas
            ref={canvasRef}
            width={380}
            height={320}
            className="w-full max-w-[360px] h-[240px] sm:h-[280px] object-contain"
          />
          <div className="text-center mt-3">
            {detectedPitch ? (
              <div className="text-xs font-mono text-cyan-300 font-bold flex items-center justify-center gap-2">
                <span>Ваш тон: {detectedPitch} Гц</span>
                <span>• Когерентность: {vocalCoherenceScore}%</span>
              </div>
            ) : (
              <div className="text-xs font-mono text-slate-500">
                {isMicActive ? 'Пропойте долгий чистый звук «О-О-О-М»...' : 'Включите микрофон для голосовой обратной связи'}
              </div>
            )}
          </div>
        </div>

        {/* Controls & Drone Presets */}
        <div className="lg:col-span-6 space-y-4">
          {/* Preset Selector */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase font-bold text-slate-400">
              Базовый Гармонический Дрон:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {(Object.keys(DRONE_PRESETS) as Array<keyof typeof DRONE_PRESETS>).map(key => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSelectedDroneMode(key);
                    if (isDronePlaying) {
                      toggleDrone();
                    }
                  }}
                  className={`p-3 rounded-2xl border text-left transition ${
                    selectedDroneMode === key
                      ? 'bg-purple-950/80 border-purple-400 text-white shadow-md shadow-purple-500/20'
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="text-xs font-bold">{DRONE_PRESETS[key].name}</div>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {DRONE_PRESETS[selectedDroneMode].description}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {/* Toggle Drone Button */}
            <button
              type="button"
              onClick={toggleDrone}
              className={`py-3.5 px-4 rounded-2xl font-black text-xs transition flex items-center justify-center gap-2 ${
                isDronePlaying
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-600/30'
              }`}
            >
              {isDronePlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{isDronePlaying ? 'Остановить Дрон' : 'Запустить Гармонический Дрон'}</span>
            </button>

            {/* Toggle Mic Button */}
            <button
              type="button"
              onClick={toggleMic}
              className={`py-3.5 px-4 rounded-2xl font-black text-xs transition flex items-center justify-center gap-2 ${
                isMicActive
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm shadow-emerald-500/20'
                  : 'bg-slate-800 hover:bg-slate-700 text-white border border-slate-700'
              }`}
            >
              {isMicActive ? <Mic className="w-4 h-4 text-emerald-400 animate-pulse" /> : <MicOff className="w-4 h-4" />}
              <span>{isMicActive ? 'Микрофон Активен ◈' : 'Включить Микрофон'}</span>
            </button>
          </div>

          {/* Vagal Stimulation Guidance */}
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 text-xs text-slate-300 space-y-1.5 leading-relaxed">
            <strong className="text-purple-300 font-mono">Биоакустическая инструкция:</strong>
            <p>
              Сделайте вдох животом на 4 счёта, сомкните губы и тяните протяжное «М-М-М» на комфортной низкой высоте. Вибрация в области грудины и нёба мгновенно активирует парасимпатический тонус и синхронизирует левое и правое полушария.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
