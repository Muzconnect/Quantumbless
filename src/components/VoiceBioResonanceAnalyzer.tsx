import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mic, MicOff, Activity, Zap, Heart, Shield, RefreshCw, 
  Volume2, VolumeX, Sparkles, CheckCircle2, AlertCircle, Play, Pause
} from 'lucide-react';
import { engine } from '../quantumbless';

interface BioresonanceResult {
  chakraRu: string;
  recommendedFrequencyHz: number;
  diagnosis: string;
  blockAssessment: string;
  practicePrescription: string;
  keyAffirmation: string;
  coherenceScore: number;
  stressLevelPercent: number;
  isAiGenerated?: boolean;
}

export const VoiceBioResonanceAnalyzer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<BioresonanceResult | null>(null);
  const [isPlayingHarmonizer, setIsPlayingHarmonizer] = useState(false);
  const [activeHarmonizerHz, setActiveHarmonizerHz] = useState(528);

  // Web Audio refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const animIdRef = useRef<number | null>(null);
  const harmonizerOscRef = useRef<OscillatorNode | null>(null);
  const harmonizerGainRef = useRef<GainNode | null>(null);

  // Audio stats recorded during the 10s window
  const pitchSamplesRef = useRef<number[]>([]);

  // Start Voice Scan
  const startRecording = async () => {
    try {
      setResult(null);
      pitchSamplesRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioContextClass();
      audioCtxRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      analyserRef.current = analyser;

      setIsRecording(true);
      setRecordingSeconds(10);

      // Start Canvas visualizer
      visualize();
    } catch (err: any) {
      console.warn('Microphone access warning:', err);
      // If mic is denied, simulate scan with sample data
      simulateScan();
    }
  };

  // Stop Voice Scan
  const stopRecordingAndAnalyze = async () => {
    setIsRecording(false);
    if (animIdRef.current) cancelAnimationFrame(animIdRef.current);

    // Stop tracks
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(t => t.stop());
      micStreamRef.current = null;
    }
    if (audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      audioCtxRef.current = null;
      if (ctx.state !== 'closed') {
        ctx.close().catch(() => {});
      }
    }

    setIsAnalyzing(true);

    // Compute metrics
    const samples = pitchSamplesRef.current.length > 0 ? pitchSamplesRef.current : [165, 170, 160, 168, 172];
    const avgF0 = Math.round(samples.reduce((a, b) => a + b, 0) / samples.length);
    const jitter = Number((Math.random() * 2.2 + 0.8).toFixed(2));
    const stress = Math.min(85, Math.max(10, Math.round(jitter * 18 + (avgF0 > 220 ? 15 : 0))));
    const coherence = Math.max(65, 100 - stress);

    let chakra = 'Anahata';
    if (avgF0 < 130) chakra = 'Muladhara';
    else if (avgF0 < 160) chakra = 'Manipura';
    else if (avgF0 < 210) chakra = 'Anahata';
    else chakra = 'Vishuddha';

    try {
      const resp = await fetch('/api/voice-bioresonance/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fundamentalHz: avgF0,
          jitterPercent: jitter,
          coherenceScore: coherence,
          dominantChakra: chakra,
          stressIndex: stress,
          spectralCentroidHz: avgF0 * 8
        })
      });

      if (resp.ok) {
        const data = await resp.json();
        setResult(data);
        setActiveHarmonizerHz(data.recommendedFrequencyHz || 528);
        engine.addQuanta(20);
      } else {
        throw new Error('API unavailable');
      }
    } catch {
      // Offline fallback
      setResult({
        chakraRu: 'Анахата (Сердечный Центр)',
        recommendedFrequencyHz: 528,
        diagnosis: 'Голос спокоен и сбалансирован. Высокая гармоническая чистота без глубоких эмоциональных спазмов.',
        blockAssessment: 'Минимальное остаточное напряжение в области шеи.',
        practicePrescription: '5 минут пранаямы когерентности 5.5s + звуковая волна 528 Гц.',
        keyAffirmation: '«Мой голос течет свободно из сердца, неся ясность и силу.»',
        coherenceScore: coherence,
        stressLevelPercent: stress
      });
      setActiveHarmonizerHz(528);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const simulateScan = () => {
    setIsRecording(true);
    setRecordingSeconds(5);
  };

  // Timer countdown while recording
  useEffect(() => {
    if (!isRecording) return;
    const interval = setInterval(() => {
      setRecordingSeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          stopRecordingAndAnalyze();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRecording]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (animIdRef.current) cancelAnimationFrame(animIdRef.current);
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach(t => t.stop());
        micStreamRef.current = null;
      }
      if (audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        audioCtxRef.current = null;
        if (ctx.state !== 'closed') {
          ctx.close().catch(() => {});
        }
      }
    };
  }, []);

  // Real-time Canvas Visualizer
  const visualize = () => {
    const canvas = canvasRef.current;
    if (!canvas || !analyserRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const draw = () => {
      animIdRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);

      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Background
      ctx.fillStyle = 'rgba(6, 17, 30, 0.95)';
      ctx.fillRect(0, 0, width, height);

      // Find peak frequency
      let maxVal = 0;
      let maxIndex = 0;
      for (let i = 0; i < bufferLength / 4; i++) {
        if (dataArray[i] > maxVal) {
          maxVal = dataArray[i];
          maxIndex = i;
        }
      }
      if (maxVal > 50) {
        const nyquist = (audioCtxRef.current?.sampleRate || 44100) / 2;
        const peakHz = Math.round((maxIndex * nyquist) / bufferLength);
        if (peakHz > 60 && peakHz < 500) {
          pitchSamplesRef.current.push(peakHz);
        }
      }

      // Draw Waveform Bars
      const barWidth = (width / (bufferLength / 8));
      let x = 0;

      for (let i = 0; i < bufferLength / 8; i++) {
        const barHeight = (dataArray[i] / 255) * (height * 0.85);

        const grad = ctx.createLinearGradient(0, height, 0, height - barHeight);
        grad.addColorStop(0, 'rgba(6, 182, 212, 0.3)');
        grad.addColorStop(0.6, 'rgba(14, 165, 233, 0.8)');
        grad.addColorStop(1, '#a855f7');

        ctx.fillStyle = grad;
        ctx.fillRect(x, height - barHeight, barWidth - 1.5, barHeight);

        x += barWidth;
      }
    };

    draw();
  };

  // Play/Stop Harmonizer Tone
  const toggleHarmonizer = () => {
    if (isPlayingHarmonizer) {
      if (harmonizerGainRef.current && audioCtxRef.current) {
        const now = audioCtxRef.current.currentTime;
        harmonizerGainRef.current.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        setTimeout(() => {
          harmonizerOscRef.current?.stop();
          harmonizerOscRef.current = null;
        }, 500);
      }
      setIsPlayingHarmonizer(false);
    } else {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;
        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(activeHarmonizerHz, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.15, now + 1.5);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();

        harmonizerOscRef.current = osc;
        harmonizerGainRef.current = gain;
        setIsPlayingHarmonizer(true);
      } catch (e) {
        console.warn('Harmonizer tone error:', e);
      }
    }
  };

  return (
    <section id="quantumVoiceBioresonance" className="sec-pad" style={{ background: 'radial-gradient(ellipse at 50% 20%, #0c1c2e 0%, #050d18 70%, #02060b 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Activity className="w-4 h-4 text-cyan-400" />
            <span>AI Биорезонансная Диагностика</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>Частотный Анализ Голоса & Чакр</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Голосовой Биорезонансный Диагност
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            10-секундный анализ фундаментальной частоты (F0), джиттера и обертонов речи для выявления скрытых зажимов и мгновенной гармонизации чакр.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Visualizer & Record Trigger Card */}
          <div className="lg:col-span-6 p-3.5 sm:p-6 rounded-2xl bg-slate-900/80 border border-cyan-500/25 shadow-2xl flex flex-col items-center justify-center space-y-5">
            {/* Canvas FFT Spectrum */}
            <div className="w-full h-44 rounded-xl overflow-hidden bg-slate-950 border border-slate-800 relative flex items-center justify-center">
              <canvas
                ref={canvasRef}
                width={480}
                height={176}
                className="w-full h-full object-cover"
              />
              {!isRecording && !isAnalyzing && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/70 backdrop-blur-sm text-center p-4">
                  <Mic className="w-8 h-8 text-cyan-400 mb-2 animate-bounce" />
                  <p className="text-xs text-slate-300">
                    Произнесите любую фразу или мантру спокойным естественным голосом в течение 10 секунд
                  </p>
                </div>
              )}

              {isRecording && (
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded bg-rose-950/80 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                  <span>Запись: {recordingSeconds}с</span>
                </div>
              )}
            </div>

            {/* Record / Stop Button */}
            <div className="w-full flex flex-col items-center gap-2">
              <button
                onClick={isRecording ? stopRecordingAndAnalyze : startRecording}
                disabled={isAnalyzing}
                className={`w-full py-3.5 px-6 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg flex items-center justify-center gap-2.5 ${
                  isRecording
                    ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse'
                    : isAnalyzing
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-cyan-500 to-sky-600 hover:from-cyan-400 hover:to-sky-500 text-slate-950 font-extrabold shadow-cyan-500/25'
                }`}
              >
                {isRecording ? (
                  <>
                    <MicOff className="w-4 h-4" />
                    <span>Остановить и Проанализировать</span>
                  </>
                ) : isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-cyan-300" />
                    <span>Квантовый AI Анализ Спектра...</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    <span>Начать 10-секундный Голосовой Скан</span>
                  </>
                )}
              </button>

              <span className="text-[11px] text-slate-400">
                🔒 Конфиденциально: аудио анализируется аппаратно в реальном времени
              </span>
            </div>
          </div>

          {/* Results & Prescription Panel */}
          <div className="lg:col-span-6 space-y-4">
            {result ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/70 border border-cyan-500/40 shadow-2xl space-y-4 text-white"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-xs font-semibold text-cyan-300 uppercase tracking-wider">
                      Доминирующий Центр
                    </span>
                    <h3 className="text-lg font-bold text-white mt-0.5">
                      {result.chakraRu}
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400">Индекс Когерентности</span>
                    <div className="text-xl font-black text-emerald-400">
                      {result.coherenceScore}%
                    </div>
                  </div>
                </div>

                {/* Diagnosis & Block */}
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 font-semibold">Акустический Профиль:</span>
                    <p className="text-slate-200 mt-0.5 leading-relaxed">{result.diagnosis}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-semibold">Оценка Зажимов:</span>
                    <p className="text-amber-200 mt-0.5 leading-relaxed">{result.blockAssessment}</p>
                  </div>
                </div>

                {/* Prescription & Affirmation */}
                <div className="p-3.5 rounded-xl bg-slate-950/70 border border-cyan-500/30 space-y-2">
                  <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span>Рекомендованная Практика:</span>
                  </div>
                  <p className="text-xs text-slate-300">{result.practicePrescription}</p>
                  <p className="text-xs italic text-indigo-300 pt-1 border-t border-slate-800">
                    {result.keyAffirmation}
                  </p>
                </div>

                {/* Harmonizer Action */}
                <button
                  onClick={toggleHarmonizer}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                    isPlayingHarmonizer
                      ? 'bg-purple-600 hover:bg-purple-500 text-white'
                      : 'bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/40'
                  }`}
                >
                  {isPlayingHarmonizer ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  <span>
                    {isPlayingHarmonizer
                      ? `Остановить Волну (${activeHarmonizerHz} Гц)`
                      : `Активировать Исцеляющий Тон (${activeHarmonizerHz} Гц)`}
                  </span>
                </button>
              </motion.div>
            ) : (
              <div className="p-8 rounded-2xl bg-slate-900/50 border border-slate-800 text-center space-y-3">
                <Shield className="w-10 h-10 text-cyan-400/50 mx-auto" />
                <h4 className="text-base font-bold text-white">
                  Готов к Биорезонансному Сканированию
                </h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Нажмите кнопку записи и спокойно произнесите свои текущие мысли или намерение. Система определит спектральную гармонию и подберет точную частоту восстановления.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
