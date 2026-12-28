import React, { useState, useEffect, useRef } from 'react';
import { 
  Compass, Disc, Download, Play, Pause, Volume2, 
  VolumeX, Sparkles, Waves, RefreshCw, Zap, Sliders, Radio, Check
} from 'lucide-react';
import { engine } from '../quantumbless';

export const SpatialAudioAndExporter: React.FC = () => {
  // Spatial Audio States
  const [isSpatialActive, setIsSpatialActive] = useState<boolean>(false);
  const [orbitSpeedHz, setOrbitSpeedHz] = useState<number>(0.12); // Rotation frequency in Hz (approx 8.3s per circle)
  const [carrierHz, setCarrierHz] = useState<number>(432);
  const [beatHz, setBeatHz] = useState<number>(10.5);
  const [isIsochronic, setIsIsochronic] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [sessionDurationMinutes, setSessionDurationMinutes] = useState<number>(5);

  // Audio Context & Nodes Refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const mergerRef = useRef<ChannelMergerNode | null>(null);
  const pannerLRef = useRef<StereoPannerNode | null>(null);
  const pannerRRef = useRef<StereoPannerNode | null>(null);
  const oscLRef = useRef<OscillatorNode | null>(null);
  const oscRRef = useRef<OscillatorNode | null>(null);
  const isochronicGainRef = useRef<GainNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const orbitAngleRef = useRef<number>(0);
  const [currentOrbitAngleDeg, setCurrentOrbitAngleDeg] = useState<number>(0);

  // Toggle Spatial 8D / 3D Binaural Playback
  const toggleSpatialPlayback = () => {
    if (isSpatialActive) {
      stopPlayback();
    } else {
      startPlayback();
    }
  };

  const startPlayback = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = audioCtxRef.current || new AudioCtx();
      audioCtxRef.current = ctx;
      if (ctx.state === 'suspended') ctx.resume();

      // Master Gain
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.4);
      master.connect(ctx.destination);
      masterGainRef.current = master;

      // Panners for Left and Right Channels (simulating 8D spatial binaural field orbit)
      const pannerL = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      const pannerR = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

      // Isochronic Chopper Gain
      const isoGain = ctx.createGain();
      isoGain.gain.setValueAtTime(1.0, ctx.currentTime);
      isochronicGainRef.current = isoGain;

      // Oscillators
      const oscL = ctx.createOscillator();
      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(carrierHz, ctx.currentTime);

      const oscR = ctx.createOscillator();
      oscR.type = 'sine';
      oscR.frequency.setValueAtTime(carrierHz + beatHz, ctx.currentTime);

      if (pannerL && pannerR) {
        oscL.connect(pannerL);
        oscR.connect(pannerR);
        pannerL.connect(isoGain);
        pannerR.connect(isoGain);
        pannerLRef.current = pannerL;
        pannerRRef.current = pannerR;
      } else {
        oscL.connect(isoGain);
        oscR.connect(isoGain);
      }

      isoGain.connect(master);

      oscL.start();
      oscR.start();
      oscLRef.current = oscL;
      oscRRef.current = oscR;

      setIsSpatialActive(true);
      engine.toast(`🌌 3D/8D Пространственный звук запущен (${carrierHz} Гц · Δ${beatHz} Гц)`);
    } catch (e) {
      console.warn('Spatial audio start error', e);
    }
  };

  const stopPlayback = () => {
    try {
      if (oscLRef.current) { oscLRef.current.stop(); oscLRef.current.disconnect(); oscLRef.current = null; }
      if (oscRRef.current) { oscRRef.current.stop(); oscRRef.current.disconnect(); oscRRef.current = null; }
      if (masterGainRef.current && audioCtxRef.current) {
        masterGainRef.current.gain.setTargetAtTime(0.001, audioCtxRef.current.currentTime, 0.1);
      }
    } catch {}
    setIsSpatialActive(false);
  };

  // Continuous Orbit & Isochronic Pulser Loop
  useEffect(() => {
    if (!isSpatialActive) {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      return;
    }

    let lastTime = performance.now();

    const loop = () => {
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      // Rotate orbit angle
      orbitAngleRef.current = (orbitAngleRef.current + orbitSpeedHz * 2 * Math.PI * dt) % (2 * Math.PI);
      const deg = Math.round((orbitAngleRef.current * 180) / Math.PI);
      setCurrentOrbitAngleDeg(deg);

      // Pan value between -1.0 (Left) and +1.0 (Right)
      const panL = Math.cos(orbitAngleRef.current);
      const panR = Math.sin(orbitAngleRef.current);

      if (pannerLRef.current && audioCtxRef.current) {
        pannerLRef.current.pan.setValueAtTime(panL * 0.85, audioCtxRef.current.currentTime);
      }
      if (pannerRRef.current && audioCtxRef.current) {
        pannerRRef.current.pan.setValueAtTime(panR * 0.85, audioCtxRef.current.currentTime);
      }

      // Isochronic Chopping Pulse
      if (isIsochronic && isochronicGainRef.current && audioCtxRef.current) {
        const pulsePeriod = 1 / beatHz;
        const phase = (now / 1000) % pulsePeriod;
        // On for first 65%, off for 35%
        const isPulseOn = phase < pulsePeriod * 0.65;
        isochronicGainRef.current.gain.setValueAtTime(isPulseOn ? 1.0 : 0.05, audioCtxRef.current.currentTime);
      } else if (isochronicGainRef.current && audioCtxRef.current) {
        isochronicGainRef.current.gain.setValueAtTime(1.0, audioCtxRef.current.currentTime);
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isSpatialActive, orbitSpeedHz, isIsochronic, beatHz]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, []);

  // --- OFFLINE AUDIO EXPORT TO STEREO WAV FILE ---
  const handleExportWav = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportProgress(10);

    try {
      const sampleRate = 44100;
      const durationSeconds = sessionDurationMinutes * 60;
      const totalSamples = sampleRate * durationSeconds;

      // OfflineAudioContext for ultrafast headless rendering
      const OfflineCtxClass = window.OfflineAudioContext || (window as any).webkitOfflineAudioContext;
      const offlineCtx = new OfflineCtxClass(2, totalSamples, sampleRate);

      const merger = offlineCtx.createChannelMerger(2);
      const oscL = offlineCtx.createOscillator();
      oscL.type = 'sine';
      oscL.frequency.setValueAtTime(carrierHz, 0);

      const oscR = offlineCtx.createOscillator();
      oscR.type = 'sine';
      oscR.frequency.setValueAtTime(carrierHz + beatHz, 0);

      const gain = offlineCtx.createGain();
      gain.gain.setValueAtTime(0.001, 0);
      gain.gain.exponentialRampToValueAtTime(0.35, 2.0); // 2s smooth intro
      gain.gain.setValueAtTime(0.35, durationSeconds - 3.0);
      gain.gain.exponentialRampToValueAtTime(0.001, durationSeconds); // 3s smooth fadeout

      oscL.connect(merger, 0, 0);
      oscR.connect(merger, 0, 1);
      merger.connect(gain);
      gain.connect(offlineCtx.destination);

      oscL.start(0);
      oscR.start(0);
      oscL.stop(durationSeconds);
      oscR.stop(durationSeconds);

      setExportProgress(45);
      const renderedBuffer = await offlineCtx.startRendering();
      setExportProgress(80);

      // Convert AudioBuffer to WAV Blob
      const wavBlob = audioBufferToWavBlob(renderedBuffer);
      setExportProgress(100);

      // Download trigger
      const url = URL.createObjectURL(wavBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Quantumbless_HemiSync_${carrierHz}Hz_Beat_${beatHz}Hz_${sessionDurationMinutes}min.wav`;
      a.click();
      URL.revokeObjectURL(url);

      engine.addQuanta(30, `Экспорт сакральной Hemi-Sync сессии (${sessionDurationMinutes} мин)`);
      engine.toast(`✨ <b>WAV Сессия готова!</b> Файл скачан на устройство (+30 ◈)`);
    } catch (e) {
      console.warn('WAV Export error', e);
      engine.toast('⚠️ Ошибка генерации аудио-файла');
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  // Helper: AudioBuffer to RIFF 16-bit PCM WAV
  const audioBufferToWavBlob = (buffer: AudioBuffer): Blob => {
    const numOfChan = buffer.numberOfChannels;
    const length = buffer.length * numOfChan * 2 + 44;
    const out = new DataView(new ArrayBuffer(length));
    const channels: Float32Array[] = [];
    let sampleRate = buffer.sampleRate;
    let offset = 0;
    let pos = 0;

    const setUint16 = (data: number) => { out.setUint16(pos, data, true); pos += 2; };
    const setUint32 = (data: number) => { out.setUint32(pos, data, true); pos += 4; };

    // RIFF chunk descriptor
    setUint32(0x46464952); // "RIFF"
    setUint32(length - 8); // file length - 8
    setUint32(0x45564157); // "WAVE"

    // FMT sub-chunk
    setUint32(0x20746d66); // "fmt "
    setUint32(16); // subchunk1size (16 for PCM)
    setUint16(1); // PCM format
    setUint16(numOfChan);
    setUint32(sampleRate);
    setUint32(sampleRate * 2 * numOfChan); // byte rate
    setUint16(numOfChan * 2); // block align
    setUint16(16); // bits per sample

    // Data sub-chunk
    setUint32(0x61746164); // "data"
    setUint32(length - pos - 4);

    for (let i = 0; i < buffer.numberOfChannels; i++) {
      channels.push(buffer.getChannelData(i));
    }

    while (offset < buffer.length) {
      for (let i = 0; i < numOfChan; i++) {
        let sample = Math.max(-1, Math.min(1, channels[i][offset]));
        sample = (0.5 + sample < 0 ? sample * 32768 : sample * 32767) | 0;
        out.setInt16(pos, sample, true);
        pos += 2;
      }
      offset++;
    }

    return new Blob([out], { type: 'audio/wav' });
  };

  return (
    <section id="spatialAudioSection" className="relative px-3 sm:px-6 py-6 max-w-7xl mx-auto text-slate-100">
      <div className="rounded-2xl sm:rounded-3xl bg-slate-950/90 border border-slate-800 backdrop-blur-xl shadow-2xl p-4 sm:p-7 space-y-6 overflow-hidden">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-bold uppercase">
                <Compass className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                <span>8D Spatial Panner & Studio Exporter</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-950 border border-purple-500/40 text-purple-300">
                PRO STUDIO
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Пространственный 3D/8D Звук & Экспорт Сессий в WAV
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Плавное вращение бинауральной несущей по круговой орбите 8D с поддержкой изохронных импульсов и экспортом готовых файлов для оффлайн-медитаций.
            </p>
          </div>

          {/* Master 8D Play Button */}
          <button
            onClick={toggleSpatialPlayback}
            className={`px-5 py-3 rounded-2xl font-bold font-mono text-sm flex items-center gap-2.5 transition-all shadow-lg cursor-pointer ${
              isSpatialActive
                ? 'bg-rose-500 text-white shadow-rose-950/80 ring-2 ring-rose-400'
                : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-cyan-950/80 hover:brightness-110'
            }`}
          >
            {isSpatialActive ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-slate-950" />}
            <span>{isSpatialActive ? 'Остановить 8D Поле' : 'Запустить 8D Звук'}</span>
          </button>
        </div>

        {/* Orbit Visualizer & Controls Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          
          {/* Left: 8D Spatial Orbit Compass Visualizer (5 Cols) */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col items-center justify-center relative min-h-[260px]">
            <div className="text-xs font-mono text-slate-400 mb-4 uppercase tracking-wider">
              Траектория Вращения 8D Поля: <strong className="text-cyan-300">{currentOrbitAngleDeg}°</strong>
            </div>

            {/* Circular Orbit Ring */}
            <div className="relative w-48 h-48 rounded-full border border-dashed border-cyan-500/30 flex items-center justify-center">
              {/* Central Listener Head */}
              <div className="w-16 h-16 rounded-full bg-slate-950 border border-slate-700 flex flex-col items-center justify-center shadow-inner text-[10px] font-mono text-slate-300">
                <span className="text-lg">🎧</span>
                <span>Центр</span>
              </div>

              {/* Orbiting Satellite Node */}
              <div 
                className="absolute w-6 h-6 rounded-full bg-cyan-400 border-2 border-white shadow-lg shadow-cyan-400/80 flex items-center justify-center transition-transform"
                style={{
                  transform: `rotate(${currentOrbitAngleDeg}deg) translate(96px) rotate(-${currentOrbitAngleDeg}deg)`
                }}
              >
                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              </div>
            </div>

            <div className="flex items-center justify-between w-full mt-4 text-[10px] font-mono text-slate-400">
              <span>Левый канал (-1.0)</span>
              <span>Скорость: {orbitSpeedHz} Гц</span>
              <span>Правый канал (+1.0)</span>
            </div>
          </div>

          {/* Right: Sound Controls & Studio WAV Exporter (7 Cols) */}
          <div className="lg:col-span-7 space-y-4 flex flex-col justify-between">
            
            {/* Controls Bar */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-300 font-bold">Скорость вращения 8D орбиты:</span>
                <span className="text-cyan-300">{orbitSpeedHz} Гц (~{(1 / orbitSpeedHz).toFixed(1)} сек/круг)</span>
              </div>
              <input
                type="range"
                min="0.04"
                max="0.35"
                step="0.01"
                value={orbitSpeedHz}
                onChange={(e) => setOrbitSpeedHz(Number(e.target.value))}
                className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />

              {/* Isochronic Pulser Toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs font-mono">
                <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                  <input
                    type="checkbox"
                    checked={isIsochronic}
                    onChange={(e) => setIsIsochronic(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-900 text-amber-400 focus:ring-0 cursor-pointer"
                  />
                  <span>Изохронные импульсы (Isochronic Pulses)</span>
                </label>
                <span className="text-[10px] text-slate-400">Работает без наушников</span>
              </div>
            </div>

            {/* Offline WAV Session Exporter Card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 border border-amber-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Disc className="w-4 h-4 text-amber-400" />
                  <h4 className="text-xs font-mono font-bold uppercase text-white">
                    Студийный Экспорт Сессии (WAV Lossless)
                  </h4>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950/80 border border-amber-500/40 text-amber-300 font-bold">
                  44.1 кГц · 16-bit
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Длительность:</span>
                  {[3, 5, 10, 15].map(mins => (
                    <button
                      key={mins}
                      onClick={() => setSessionDurationMinutes(mins)}
                      className={`px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                        sessionDurationMinutes === mins
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {mins} мин
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleExportWav}
                  disabled={isExporting}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-mono font-bold text-xs flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isExporting ? `Генерация (${exportProgress}%)...` : `Скачать WAV (${sessionDurationMinutes} мин)`}</span>
                </button>
              </div>

              {isExporting && (
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-amber-400 to-cyan-400 transition-all duration-300"
                    style={{ width: `${exportProgress}%` }}
                  />
                </div>
              )}
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};
export default SpatialAudioAndExporter;
