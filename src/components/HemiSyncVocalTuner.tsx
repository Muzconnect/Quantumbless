import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, Sparkles, Check, RefreshCw, Radio, Zap } from 'lucide-react';
import { engine } from '../quantumbless';

interface HemiSyncVocalTunerProps {
  currentCarrier: number;
  onApplyVocalCarrier: (frequency: number) => void;
}

// Sacred & Natural Harmonic Landmarks to match with voice
const HARMONIC_LANDMARKS = [
  { freq: 108, name: '108 Гц · Сакральный Код Вед', note: 'A2' },
  { freq: 128, name: '128 Гц · Камертон Рудольфа Штейнера (C3)', note: 'C3' },
  { freq: 136.1, name: '136.1 Гц · Космический ОМ (Чакра Сердца)', note: 'C#3' },
  { freq: 144, name: '144 Гц · Золотое Сечение Фибоначчи (D3)', note: 'D3' },
  { freq: 174, name: '174 Гц · Сольфеджио (Освобождение от боли)', note: 'F3' },
  { freq: 216, name: '216 Гц · Октава Любви 432 / 2 (A3)', note: 'A3' },
  { freq: 256, name: '256 Гц · Физический Эталон Верди (C4)', note: 'C4' }
];

export const HemiSyncVocalTuner: React.FC<HemiSyncVocalTunerProps> = ({
  currentCarrier,
  onApplyVocalCarrier
}) => {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [detectedPitch, setDetectedPitch] = useState<number | null>(null);
  const [pitchConfidence, setPitchConfidence] = useState<number>(0);
  const [closestLandmark, setClosestLandmark] = useState<{ freq: number; name: string; diff: number } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasApplied, setHasApplied] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Autocorrelation algorithm for robust fundamental pitch detection (Monroe Resonant Tuning)
  const autoCorrelate = (buffer: Float32Array, sampleRate: number): { pitch: number; confidence: number } => {
    const SIZE = buffer.length;
    let sumOfSquares = 0;
    for (let i = 0; i < SIZE; i++) {
      sumOfSquares += buffer[i] * buffer[i];
    }
    const rootMeanSquare = Math.sqrt(sumOfSquares / SIZE);
    // Noise gate threshold: require a definite sustained vocal sound
    if (rootMeanSquare < 0.015) {
      return { pitch: -1, confidence: 0 };
    }

    let r1 = 0, r2 = SIZE - 1;
    const threshold = 0.2;
    for (let i = 0; i < SIZE / 2; i++) {
      if (Math.abs(buffer[i]) < threshold) {
        r1 = i;
        break;
      }
    }
    for (let i = 1; i < SIZE / 2; i++) {
      if (Math.abs(buffer[SIZE - i]) < threshold) {
        r2 = SIZE - i;
        break;
      }
    }

    const trimmedBuffer = buffer.slice(r1, r2);
    const c = new Array(trimmedBuffer.length).fill(0);
    for (let i = 0; i < trimmedBuffer.length; i++) {
      for (let j = 0; j < trimmedBuffer.length - i; j++) {
        c[i] = c[i] + trimmedBuffer[j] * trimmedBuffer[j + i];
      }
    }

    let d = 0;
    while (c[d] > c[d + 1]) d++;
    let maxval = -1, maxpos = -1;
    for (let i = d; i < trimmedBuffer.length; i++) {
      if (c[i] > maxval) {
        maxval = c[i];
        maxpos = i;
      }
    }

    let T0 = maxpos;
    if (T0 > 0 && T0 < trimmedBuffer.length - 1) {
      const x1 = c[T0 - 1], x2 = c[T0], x3 = c[T0 + 1];
      const a = (x1 + x3 - 2 * x2) / 2;
      const b = (x3 - x1) / 2;
      if (a) T0 = T0 - b / (2 * a);
    }

    const pitch = sampleRate / T0;
    const confidence = Math.min(100, Math.round((maxval / c[0]) * 100));

    // Limit to human chest voice & fundamental vocal range (60 Hz to 450 Hz)
    if (pitch >= 60 && pitch <= 450) {
      return { pitch: Math.round(pitch * 10) / 10, confidence };
    }
    return { pitch: -1, confidence: 0 };
  };

  const startListening = async () => {
    setErrorMessage(null);
    setHasApplied(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { 
          echoCancellation: false, 
          noiseSuppression: false, 
          autoGainControl: false 
        } 
      });
      streamRef.current = stream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      setIsListening(true);

      const buffer = new Float32Array(analyser.fftSize);

      const checkPitch = () => {
        if (!analyserRef.current) return;
        analyserRef.current.getFloatTimeDomainData(buffer);
        const { pitch, confidence } = autoCorrelate(buffer, ctx.sampleRate);

        if (pitch > 0 && confidence > 55) {
          setDetectedPitch(pitch);
          setPitchConfidence(confidence);

          // Find closest harmonic landmark
          let closest = HARMONIC_LANDMARKS[0];
          let minDiff = Math.abs(pitch - closest.freq);
          for (const lm of HARMONIC_LANDMARKS) {
            const diff = Math.abs(pitch - lm.freq);
            if (diff < minDiff) {
              minDiff = diff;
              closest = lm;
            }
          }
          setClosestLandmark({ freq: closest.freq, name: closest.name, diff: Math.round(minDiff * 10) / 10 });
        }

        // Draw voice waveform on mini canvas
        const canvas = canvasRef.current;
        if (canvas) {
          const cCtx = canvas.getContext('2d');
          if (cCtx) {
            cCtx.clearRect(0, 0, canvas.width, canvas.height);
            cCtx.strokeStyle = pitch > 0 ? '#34d399' : '#38bdf8';
            cCtx.lineWidth = 1.5;
            cCtx.beginPath();
            const sliceWidth = canvas.width / buffer.length;
            let x = 0;
            for (let i = 0; i < buffer.length; i++) {
              const v = buffer[i] * 1.5;
              const y = (canvas.height / 2) + v * (canvas.height / 2);
              if (i === 0) cCtx.moveTo(x, y);
              else cCtx.lineTo(x, y);
              x += sliceWidth;
            }
            cCtx.stroke();
          }
        }

        animFrameRef.current = requestAnimationFrame(checkPitch);
      };

      checkPitch();
    } catch (err: any) {
      console.error('Microphone access failed', err);
      setErrorMessage('Не удалось получить доступ к микрофону. Проверьте разрешения браузера или выберите предустановленный тон ниже.');
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      audioCtxRef.current = null;
      if (ctx.state !== 'closed') {
        ctx.close().catch(() => {});
      }
    }
    setIsListening(false);
  };

  useEffect(() => {
    return () => {
      stopListening();
    };
  }, []);

  const handleApplyDetected = (freq: number) => {
    onApplyVocalCarrier(freq);
    setHasApplied(true);
    engine.addQuanta(30, `Вокальная Резонансная Настройка Hemi-Sync: ${freq} Гц`);
    try {
      engine.playTone(freq, 0.4, 'sine');
    } catch {
      // ignore
    }
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900/90 border border-emerald-500/30 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-950/80 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Radio className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-emerald-400 font-bold uppercase">
                Resonant Tuning (Институт Монро)
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                Голосовой Захват
              </span>
            </div>
            <h4 className="text-sm font-bold text-white mt-0.5">
              Вокальная Настройка Частоты Несущей Волны
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={isListening ? stopListening : startListening}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
              isListening
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold shadow-md shadow-emerald-500/20'
            }`}
          >
            {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{isListening ? 'Остановить Захват' : 'Калибровать Голосом (ОМ)'}</span>
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-300 leading-relaxed">
        Произнесите протяжный низкий звук <strong className="text-white">«О-О-О-М-М-М»</strong> или гудение с закрытым ртом. Алгоритм автокорреляции определит природный обертон вашей гортани и перестроит несущую Hemi-Sync точно в резонанс с черепной коробкой.
      </p>

      {errorMessage && (
        <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs">
          {errorMessage}
        </div>
      )}

      {/* Voice Scope & Detected Readout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-6 relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 p-2">
          <canvas
            ref={canvasRef}
            width={280}
            height={60}
            className="w-full h-14 block"
          />
          <div className="absolute top-2 right-2 flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
            <span className={`w-2 h-2 rounded-full ${isListening ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`}></span>
            <span>{isListening ? 'Слушаю вокал...' : 'Микрофон выключен'}</span>
          </div>
        </div>

        <div className="md:col-span-6 flex flex-col justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">Частота голоса:</span>
            <span className="text-base font-bold text-emerald-400 font-mono">
              {detectedPitch ? `${detectedPitch} Гц` : '—'}
            </span>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono mt-1 text-slate-400">
            <span>Стабильность тона:</span>
            <span className="text-cyan-300">{detectedPitch ? `${pitchConfidence}%` : '0%'}</span>
          </div>

          {closestLandmark && (
            <div className="mt-2 pt-2 border-t border-slate-850 flex items-center justify-between text-[11px]">
              <span className="text-slate-300 truncate max-w-[180px]">{closestLandmark.name}</span>
              <button
                type="button"
                onClick={() => handleApplyDetected(closestLandmark.freq)}
                className="px-2 py-1 rounded bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-mono text-[10px] font-bold flex items-center gap-1 border border-emerald-500/30"
              >
                <Zap className="w-3 h-3" />
                <span>Применить {closestLandmark.freq} Гц</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Manual Harmonic Tones Quick Selection */}
      <div className="pt-2 border-t border-slate-800/80">
        <div className="text-[11px] font-mono text-slate-400 mb-2 flex items-center justify-between">
          <span>Или выберите сакральный обертон вручную:</span>
          <span className="text-cyan-400 text-[10px]">Текущая несущая: {currentCarrier} Гц</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {HARMONIC_LANDMARKS.slice(0, 4).map((lm) => (
            <button
              key={lm.freq}
              type="button"
              onClick={() => handleApplyDetected(lm.freq)}
              className={`p-2 rounded-xl border text-left text-xs transition ${
                currentCarrier === lm.freq
                  ? 'bg-emerald-950/60 border-emerald-400 text-white font-bold ring-1 ring-emerald-400'
                  : 'bg-slate-950 border-slate-850 hover:border-slate-700 text-slate-300'
              }`}
            >
              <div className="font-mono text-emerald-400 font-bold">{lm.freq} Гц</div>
              <div className="text-[10px] text-slate-400 truncate mt-0.5">{lm.name.split('·')[1]?.trim() || lm.name}</div>
            </button>
          ))}
        </div>
      </div>

      {hasApplied && (
        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-500/30 animate-fade-in">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Несущая волна откалибрована под вокальный резонанс (+30 ◈).</span>
        </div>
      )}
    </div>
  );
};
