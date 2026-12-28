import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, CameraOff, Heart, Activity, Waves, Play, 
  Pause, RefreshCw, Check, Sparkles, Shield, Zap, Info
} from 'lucide-react';
import { engine } from '../quantumbless';
import { hrvSimulationEngine } from './hemisync/hrvSimulationEngine';

export const WebcamHeartRateScanner: React.FC = () => {
  // Webcam & Pulse States
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [detectedBpm, setDetectedBpm] = useState<number>(0);
  const [detectedHrv, setDetectedHrv] = useState<number>(0);
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // 0.1 Hz Resonant Breath Metronome States
  const [isBreathActive, setIsBreathActive] = useState<boolean>(false);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold1' | 'exhale' | 'hold2'>('inhale');
  const [breathPhaseTimeLeft, setBreathPhaseTimeLeft] = useState<number>(4);

  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const hiddenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanIntervalRef = useRef<number | null>(null);
  const greenSamplesRef = useRef<number[]>([]);
  const peakTimestampsRef = useRef<number[]>([]);
  const breathTimerRef = useRef<number | null>(null);

  // Start Webcam Optical PPG Scan
  const startCameraScan = async () => {
    setCameraError(null);
    greenSamplesRef.current = [];
    peakTimestampsRef.current = [];
    setScanProgress(0);
    setDetectedBpm(0);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240, facingMode: 'user' }
      });
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }

      setIsCameraActive(true);
      setIsScanning(true);
      engine.toast('📹 Веб-камера активирована. Держите лицо или палец перед объективом');

      // Optical PPG Sampling Loop (30 FPS)
      const canvas = hiddenCanvasRef.current || document.createElement('canvas');
      canvas.width = 80;
      canvas.height = 60;
      hiddenCanvasRef.current = canvas;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      let frameCount = 0;

      scanIntervalRef.current = window.setInterval(() => {
        if (!videoRef.current || !ctx) return;
        frameCount++;

        // Draw center crop of video frame
        ctx.drawImage(videoRef.current, 20, 20, 40, 40, 0, 0, 40, 40);
        const imgData = ctx.getImageData(0, 0, 40, 40);
        const data = imgData.data;

        // Calculate average green channel intensity (peak absorption for oxygenated hemoglobin)
        let greenSum = 0;
        for (let i = 1; i < data.length; i += 4) {
          greenSum += data[i];
        }
        const avgGreen = greenSum / (data.length / 4);

        const samples = greenSamplesRef.current;
        samples.push(avgGreen);
        if (samples.length > 180) samples.shift(); // Keep last 6 seconds at 30fps

        // Peak detection algorithm for pulse intervals
        if (samples.length >= 30) {
          const now = performance.now();
          const mean = samples.reduce((a, b) => a + b, 0) / samples.length;
          const currentVal = samples[samples.length - 1];
          const prevVal = samples[samples.length - 2];
          const prevPrev = samples[samples.length - 3];

          // Local maximum above threshold
          if (prevVal > mean && prevVal > currentVal && prevVal > prevPrev) {
            const peaks = peakTimestampsRef.current;
            const lastPeak = peaks[peaks.length - 1] || 0;
            if (now - lastPeak > 420 && now - lastPeak < 1500) { // Valid 40-140 BPM range
              peaks.push(now);
              if (peaks.length > 8) peaks.shift();

              // Calculate BPM
              if (peaks.length >= 3) {
                const intervals: number[] = [];
                for (let j = 1; j < peaks.length; j++) {
                  intervals.push(peaks[j] - peaks[j - 1]);
                }
                const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
                const bpm = Math.round(60000 / avgInterval);

                // Calculate RMSSD
                let diffSquares = 0;
                for (let k = 1; k < intervals.length; k++) {
                  const d = intervals[k] - intervals[k - 1];
                  diffSquares += d * d;
                }
                const rmssd = Math.round(Math.sqrt(diffSquares / (intervals.length - 1))) || 65;

                if (bpm >= 45 && bpm <= 140) {
                  setDetectedBpm(bpm);
                  setDetectedHrv(Math.max(15, Math.min(115, rmssd)));
                  hrvSimulationEngine.setTargetHeartRate(bpm);
                  if (rmssd > 0) hrvSimulationEngine.setTargetRmssd(rmssd);

                  window.dispatchEvent(new CustomEvent('quantum:heartRateUpdated', {
                    detail: {
                      bpm,
                      hrv: rmssd,
                      source: 'webcam_ppg',
                      isLive: true,
                      timestamp: Date.now()
                    }
                  }));
                }
              }
            }
          }
        }

        setScanProgress(Math.min(100, Math.round((frameCount / 180) * 100)));
      }, 33);

      window.dispatchEvent(new CustomEvent('quantum:webcamScannerStatusChanged', {
        detail: { isScanning: true }
      }));

    } catch (err: any) {
      console.warn('Camera error', err);
      setCameraError('Не удалось получить доступ к веб-камере. Проверьте разрешения в браузере.');
      stopCameraScan();
    }
  };

  const stopCameraScan = () => {
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
    setIsScanning(false);

    window.dispatchEvent(new CustomEvent('quantum:webcamScannerStatusChanged', {
      detail: { isScanning: false }
    }));
  };

  // Apply real detected biometric data to HrvSimulationEngine & Background Glow
  const handleApplyToField = () => {
    if (detectedBpm > 0) {
      hrvSimulationEngine.setTargetHeartRate(detectedBpm);
      if (detectedHrv > 0) {
        hrvSimulationEngine.setTargetRmssd(detectedHrv);
      }
      engine.addQuanta(20, `Реальная биометрическая калибровка пульса (${detectedBpm} BPM)`);
      engine.toast(`💓 <b>Биометрия синхронизирована!</b> Фоновое свечение теперь дышит в такт вашему пульсу (${detectedBpm} BPM)`);
    }
  };

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopCameraScan();
      if (breathTimerRef.current) clearInterval(breathTimerRef.current);
    };
  }, []);

  // Listen to remote activation triggers (e.g. from CoherenceFieldVisualizer pulse badge)
  useEffect(() => {
    const handleStart = () => {
      if (!isCameraActive) {
        startCameraScan();
      }
    };
    window.addEventListener('quantum:startWebcamScan', handleStart);
    return () => window.removeEventListener('quantum:startWebcamScan', handleStart);
  }, [isCameraActive]);

  // 0.1 Hz Coherent Breathing Metronome (Inhale 4s, Hold 2s, Exhale 4s, Hold 2s = 12s ~ 5 breaths/min)
  const toggleBreathMetronome = () => {
    if (isBreathActive) {
      if (breathTimerRef.current) clearInterval(breathTimerRef.current);
      setIsBreathActive(false);
    } else {
      setIsBreathActive(true);
      setBreathPhase('inhale');
      setBreathPhaseTimeLeft(4);

      let currentPhase: 'inhale' | 'hold1' | 'exhale' | 'hold2' = 'inhale';
      let secondsLeft = 4;

      breathTimerRef.current = window.setInterval(() => {
        secondsLeft--;
        if (secondsLeft <= 0) {
          if (currentPhase === 'inhale') {
            currentPhase = 'hold1';
            secondsLeft = 2;
            engine.playTone(528, 0.2);
          } else if (currentPhase === 'hold1') {
            currentPhase = 'exhale';
            secondsLeft = 4;
            engine.playTone(432, 0.2);
          } else if (currentPhase === 'exhale') {
            currentPhase = 'hold2';
            secondsLeft = 2;
            engine.playTone(396, 0.2);
          } else {
            currentPhase = 'inhale';
            secondsLeft = 4;
            engine.playTone(639, 0.2);
          }
          setBreathPhase(currentPhase);
        }
        setBreathPhaseTimeLeft(secondsLeft);
      }, 1000);
    }
  };

  return (
    <section id="webcamScannerSection" className="relative px-3 sm:px-6 py-6 max-w-7xl mx-auto text-slate-100">
      <div className="rounded-2xl sm:rounded-3xl bg-slate-950/90 border border-slate-800 backdrop-blur-xl shadow-2xl p-4 sm:p-7 space-y-6 overflow-hidden">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/80 border border-rose-500/40 text-rose-300 text-xs font-mono font-bold uppercase">
                <Camera className="w-3.5 h-3.5 text-rose-400" />
                <span>Webcam Optical PPG & Resonant Metronome</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-950 border border-emerald-500/40 text-emerald-300">
                0.1 ГЦ РЕЗОНАНС
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Оптический Сканер Пульса & Резонансное Дыхание
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Бесконтактное считывание пульса (BPM) и HRV через веб-камеру по спектру поглощения гемоглобина и метроном когерентного дыхания 0.1 Гц.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={isCameraActive ? stopCameraScan : startCameraScan}
              className={`px-4 py-2.5 rounded-2xl font-bold font-mono text-xs flex items-center gap-2 transition cursor-pointer ${
                isCameraActive
                  ? 'bg-rose-500 text-white shadow-lg shadow-rose-950/80'
                  : 'bg-slate-900 border border-rose-500/40 text-rose-300 hover:bg-slate-800'
              }`}
            >
              {isCameraActive ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
              <span>{isCameraActive ? 'Остановить камеру' : 'Сканировать пульс'}</span>
            </button>
          </div>
        </div>

        {/* Scanner & Breath Metronome Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          
          {/* Left: Optical PPG Camera View & Pulse Telemetry (6 Cols) */}
          <div className="lg:col-span-6 p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 flex flex-col justify-between">
            <div className="relative w-full h-48 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center">
              <video
                ref={videoRef}
                muted
                playsInline
                className={`w-full h-full object-cover ${isCameraActive ? 'block' : 'hidden'}`}
              />

              {!isCameraActive && (
                <div className="text-center p-4 space-y-2 text-slate-500 font-mono text-xs">
                  <Camera className="w-8 h-8 mx-auto text-slate-600" />
                  <p>Камера выключена. Нажмите «Сканировать пульс» для оптического считывания ЧСС через объектив.</p>
                </div>
              )}

              {/* Optical Reticle Target */}
              {isCameraActive && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-24 h-24 rounded-full border-2 border-dashed border-rose-500/60 animate-spin" />
                  <Heart className="w-6 h-6 text-rose-400 animate-pulse absolute" />
                </div>
              )}

              {cameraError && (
                <div className="absolute inset-0 bg-slate-950/90 flex items-center justify-center p-4 text-center text-xs text-rose-400 font-mono">
                  {cameraError}
                </div>
              )}
            </div>

            {/* Readout Metrics */}
            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400">СКАНИРОВАННЫЙ ПУЛЬС:</span>
                <div className="text-2xl font-black text-rose-400 mt-0.5">
                  {detectedBpm > 0 ? `${detectedBpm} BPM` : 'Ожидание...'}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <span className="text-[10px] text-slate-400">РАСЧЕТНАЯ HRV (RMSSD):</span>
                <div className="text-2xl font-black text-emerald-400 mt-0.5">
                  {detectedHrv > 0 ? `${detectedHrv} мс` : 'Калибровка...'}
                </div>
              </div>
            </div>

            {/* Apply Button */}
            <button
              onClick={handleApplyToField}
              disabled={detectedBpm === 0}
              className="w-full py-2.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-mono font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-40"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Применить реальный пульс к фоновому свечению (+20 ◈)</span>
            </button>
          </div>

          {/* Right: 0.1 Hz Resonant Breathing Metronome (6 Cols) */}
          <div className="lg:col-span-6 p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-cyan-500/30 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Waves className="w-4 h-4 text-cyan-400" />
                <h4 className="text-xs font-mono font-bold uppercase text-white">
                  Метроном Когерентного Дыхания (0.10 Гц)
                </h4>
              </div>
              <button
                onClick={toggleBreathMetronome}
                className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold transition cursor-pointer ${
                  isBreathActive ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-cyan-300 border border-cyan-500/30'
                }`}
              >
                {isBreathActive ? 'Пауза метронома' : 'Запустить дыхание'}
              </button>
            </div>

            {/* Expanding / Contracting Sacred Breath Circle */}
            <div className="flex flex-col items-center justify-center py-4">
              <div 
                className="w-32 h-32 rounded-full border-2 border-cyan-400 flex flex-col items-center justify-center transition-all duration-1000 shadow-lg shadow-cyan-500/30"
                style={{
                  transform: breathPhase === 'inhale' ? 'scale(1.3)' : breathPhase === 'exhale' ? 'scale(0.85)' : 'scale(1.15)',
                  backgroundColor: breathPhase === 'inhale' ? 'rgba(6, 182, 212, 0.25)' : 'rgba(6, 182, 212, 0.08)'
                }}
              >
                <span className="text-2xl font-black font-mono text-white">
                  {breathPhaseTimeLeft}s
                </span>
                <span className="text-[10px] font-mono text-cyan-300 uppercase tracking-widest mt-0.5">
                  {breathPhase === 'inhale' ? 'Вдох' : breathPhase === 'hold1' ? 'Задержка' : breathPhase === 'exhale' ? 'Выдох' : 'Покой'}
                </span>
              </div>
            </div>

            <div className="text-[11px] font-mono text-slate-400 leading-relaxed text-center">
              Ритм 0.1 Гц синхронизирует частоту сердечных сокращений с барорецепторами и дыханием (RSA), вводя мозг в оптимальный резонанс Hemi-Sync.
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
export default WebcamHeartRateScanner;
