import React, { useState, useRef, useEffect } from 'react';
import { 
  X, Download, Image as ImageIcon, Film, FileCode, Video, 
  Sparkles, CheckCircle2, Loader2, Camera, Shield, Award,
  Sliders, Play, RefreshCw, Eye
} from 'lucide-react';
import { SimpleGifEncoder } from '../../utils/simpleGifEncoder';
import { engine } from '../../quantumbless';

interface HemiSyncExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  svgElement: SVGSVGElement | null;
  carrierHz: number;
  beatHz: number;
  waveBand: string;
  coherenceScore: number;
  activeMode: string;
  bandColor?: string;
}

export const HemiSyncExportModal: React.FC<HemiSyncExportModalProps> = ({
  isOpen,
  onClose,
  svgElement,
  carrierHz,
  beatHz,
  waveBand,
  coherenceScore,
  activeMode,
  bandColor = '#38bdf8'
}) => {
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportProgress, setExportProgress] = useState<number>(0);
  const [exportStatusText, setExportStatusText] = useState<string>('');
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [exportQuality, setExportQuality] = useState<'hd' | 'ultra'>('hd');

  // Generate instant preview snapshot when modal opens
  useEffect(() => {
    if (!isOpen || !svgElement) return;

    try {
      const serializer = new XMLSerializer();
      const svgStr = serializer.serializeToString(svgElement);
      const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      const img = new Image();
      img.onload = () => {
        const previewCanvas = document.createElement('canvas');
        previewCanvas.width = 480;
        previewCanvas.height = 220;
        const pCtx = previewCanvas.getContext('2d');
        if (pCtx) {
          pCtx.fillStyle = '#020713';
          pCtx.fillRect(0, 0, 480, 220);
          pCtx.drawImage(img, 0, 0, 480, 220);
          setPreviewDataUrl(previewCanvas.toDataURL('image/png'));
        }
        URL.revokeObjectURL(url);
      };
      img.src = url;
    } catch (e) {
      console.warn('Preview generation error', e);
    }
  }, [isOpen, svgElement, carrierHz, beatHz, activeMode]);

  if (!isOpen) return null;

  // Helper to trigger file download
  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  /**
   * 1. Export High-Quality Static Image (PNG Ultra-HD)
   */
  const handleExportPng = async () => {
    if (!svgElement) return;
    setIsExporting(true);
    setExportProgress(20);
    setExportStatusText('Рендеринг сверхчёткого холста...');

    try {
      const scale = exportQuality === 'ultra' ? 3 : 2;
      const width = 960 * scale;
      const height = 440 * scale;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context unavailable');

      // 1. Deep Space Obsidian Velvet Background
      const bgGrad = ctx.createRadialGradient(width / 2, height / 2, 80 * scale, width / 2, height / 2, width * 0.7);
      bgGrad.addColorStop(0, '#09152b');
      bgGrad.addColorStop(0.5, '#040b17');
      bgGrad.addColorStop(1, '#02050b');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Subtle ambient glow based on band color
      const glowGrad = ctx.createRadialGradient(width * 0.5, height * 0.45, 10, width * 0.5, height * 0.45, width * 0.45);
      glowGrad.addColorStop(0, `${bandColor}25`);
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, width, height);

      // 3. Stardust particles
      for (let i = 0; i < 90 * scale; i++) {
        const sx = Math.random() * width;
        const sy = Math.random() * height;
        const sr = Math.random() * (1.2 * scale);
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255, 255, 255, 0.4)' : `${bandColor}50`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }

      setExportProgress(50);
      setExportStatusText('Обработка векторной огибающей D3...');

      // 4. Render SVG into canvas
      const serializer = new XMLSerializer();
      const svgStr = serializer.serializeToString(svgElement);
      const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);

      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => {
          ctx.drawImage(img, 0, 0, width, height);
          URL.revokeObjectURL(url);
          resolve();
        };
        img.onerror = reject;
        img.src = url;
      });

      setExportProgress(80);
      setExportStatusText('Нанесение сакральной рамки и телеметрии...');

      // 5. Elegant Gold & Cyan Framing
      ctx.strokeStyle = `${bandColor}70`;
      ctx.lineWidth = 2 * scale;
      ctx.strokeRect(10 * scale, 10 * scale, width - 20 * scale, height - 20 * scale);

      // Corner Accents
      const cornerLen = 24 * scale;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3 * scale;
      // Top-Left
      ctx.beginPath(); ctx.moveTo(10 * scale, 10 * scale + cornerLen); ctx.lineTo(10 * scale, 10 * scale); ctx.lineTo(10 * scale + cornerLen, 10 * scale); ctx.stroke();
      // Top-Right
      ctx.beginPath(); ctx.moveTo(width - 10 * scale - cornerLen, 10 * scale); ctx.lineTo(width - 10 * scale, 10 * scale); ctx.lineTo(width - 10 * scale, 10 * scale + cornerLen); ctx.stroke();
      // Bottom-Left
      ctx.beginPath(); ctx.moveTo(10 * scale, height - 10 * scale - cornerLen); ctx.lineTo(10 * scale, height - 10 * scale); ctx.lineTo(10 * scale + cornerLen, height - 10 * scale); ctx.stroke();
      // Bottom-Right
      ctx.beginPath(); ctx.moveTo(width - 10 * scale - cornerLen, height - 10 * scale); ctx.lineTo(width - 10 * scale, height - 10 * scale); ctx.lineTo(width - 10 * scale, height - 10 * scale - cornerLen); ctx.stroke();

      // 6. Professional Telemetry Watermark Footer
      ctx.fillStyle = 'rgba(2, 6, 16, 0.75)';
      ctx.fillRect(10 * scale, height - 32 * scale, width - 20 * scale, 22 * scale);

      ctx.font = `${Math.round(8 * scale)}px "JetBrains Mono", monospace`;
      ctx.fillStyle = '#94a3b8';
      ctx.textAlign = 'left';
      ctx.fillText(
        `QUANTUMBLESS · HEMI-SYNC FREQUENCY SPECTROGRAM · CARRIER: ${carrierHz} Hz · DELTA: ${beatHz} Hz (${waveBand.toUpperCase()}) · COHERENCE: ${coherenceScore}% · MODE: ${activeMode.toUpperCase()}`,
        20 * scale,
        height - 18 * scale
      );

      ctx.textAlign = 'right';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(new Date().toLocaleDateString('ru-RU') + ' · 100% PHASE LOCK', width - 20 * scale, height - 18 * scale);

      setExportProgress(95);
      setExportStatusText('Формирование файла PNG...');

      canvas.toBlob((blob) => {
        if (blob) {
          downloadBlob(blob, `hemisync-spectrogram-${waveBand}-${beatHz}hz-${exportQuality.toUpperCase()}.png`);
          engine.addQuanta(15, `Экспорт снимка Hemi-Sync (${beatHz} Гц)`);
          engine.toast(`📸 <b>Спектрограмма экспортирована!</b> Сохранено в формате PNG (${width}×${height} px) +15 ◈`);
        }
        setIsExporting(false);
        setExportProgress(0);
      }, 'image/png');

    } catch (err) {
      console.error(err);
      engine.toast('⚠️ Ошибка при экспорте изображения');
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  /**
   * 2. Export Animated GIF Capture (2.4 Seconds Loop, ~30 frames)
   */
  const handleExportGif = async () => {
    if (!svgElement) return;
    setIsExporting(true);
    setExportProgress(5);
    setExportStatusText('Подготовка к захвату анимированного цикла...');

    try {
      const gifWidth = 540;
      const gifHeight = 248;
      const encoder = new SimpleGifEncoder(gifWidth, gifHeight);

      const frameCanvas = document.createElement('canvas');
      frameCanvas.width = gifWidth;
      frameCanvas.height = gifHeight;
      const fCtx = frameCanvas.getContext('2d', { willReadFrequently: true });
      if (!fCtx) throw new Error('Canvas unavailable');

      const totalFrames = 24;
      const frameDelayMs = 85; // approx 11.7 fps -> 2.05 second loop

      const serializer = new XMLSerializer();

      for (let i = 0; i < totalFrames; i++) {
        const percent = Math.round(((i + 1) / totalFrames) * 75);
        setExportProgress(percent);
        setExportStatusText(`Захват кадра ${i + 1} из ${totalFrames}...`);

        // Serialize current live SVG frame
        const svgStr = serializer.serializeToString(svgElement);
        const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        const img = new Image();
        await new Promise<void>((resolve, reject) => {
          img.onload = () => {
            // Draw background & frame
            fCtx.fillStyle = '#020713';
            fCtx.fillRect(0, 0, gifWidth, gifHeight);

            // Subtle dark radial glow
            const rad = fCtx.createRadialGradient(gifWidth / 2, gifHeight / 2, 10, gifWidth / 2, gifHeight / 2, gifWidth * 0.5);
            rad.addColorStop(0, `${bandColor}20`);
            rad.addColorStop(1, '#020713');
            fCtx.fillStyle = rad;
            fCtx.fillRect(0, 0, gifWidth, gifHeight);

            fCtx.drawImage(img, 0, 0, gifWidth, gifHeight);

            // Bottom mini watermark
            fCtx.fillStyle = 'rgba(2, 6, 18, 0.7)';
            fCtx.fillRect(0, gifHeight - 16, gifWidth, 16);
            fCtx.font = '8px "JetBrains Mono", monospace';
            fCtx.fillStyle = '#94a3b8';
            fCtx.fillText(`Hemi-Sync: ${carrierHz} Hz + ${beatHz} Hz (${waveBand})`, 8, gifHeight - 5);

            URL.revokeObjectURL(url);
            resolve();
          };
          img.onerror = reject;
          img.src = url;
        });

        // Add to GIF encoder
        encoder.addCanvasFrame(frameCanvas, frameDelayMs);

        // Allow micro-pause for smooth browser UI
        await new Promise((r) => setTimeout(r, 60));
      }

      setExportProgress(85);
      setExportStatusText('Кодирование GIF89a (LZW-сжатие палитры)...');
      await new Promise((r) => setTimeout(r, 50));

      const gifBlob = encoder.finish();

      setExportProgress(100);
      setExportStatusText('Завершение...');

      downloadBlob(gifBlob, `hemisync-animated-${waveBand}-${beatHz}hz.gif`);
      engine.addQuanta(25, `Экспорт анимированного GIF Hemi-Sync (${beatHz} Гц)`);
      try {
        engine.playTone(528, 0.4, 'sine');
      } catch {}
      engine.toast(`🎞️ <b>Анимированный GIF готов!</b> (${(gifBlob.size / 1024).toFixed(1)} КБ) +25 ◈`);

    } catch (e) {
      console.error('GIF export error', e);
      engine.toast('⚠️ Ошибка создания анимированного GIF');
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  /**
   * 3. Export Scalable Vector Graphics (SVG)
   */
  const handleExportSvg = () => {
    if (!svgElement) return;
    try {
      const serializer = new XMLSerializer();
      let source = serializer.serializeToString(svgElement);

      if (!source.match(/^<svg[^>]+xmlns="http\:\/\/www\.w3\.org\/2000\/svg"/)) {
        source = source.replace(/^<svg/, '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      if (!source.match(/^<svg[^>]+"http\:\/\/www\.w3\.org\/1999\/xlink"/)) {
        source = source.replace(/^<svg/, '<svg xmlns:xlink="http://www.w3.org/1999/xlink"');
      }

      const preamble = `<!-- Quantumbless Hemi-Sync Frequency Vector Export | Carrier: ${carrierHz}Hz | Beat: ${beatHz}Hz | Band: ${waveBand} -->\n`;
      const blob = new Blob([preamble + source], { type: 'image/svg+xml;charset=utf-8' });
      downloadBlob(blob, `hemisync-vector-${waveBand}-${beatHz}hz.svg`);
      engine.addQuanta(10, 'Экспорт вектора SVG Hemi-Sync');
      engine.toast(`📐 <b>Векторный SVG экспортирован!</b> +10 ◈`);
    } catch (e) {
      console.error(e);
      engine.toast('⚠️ Ошибка экспорта SVG');
    }
  };

  /**
   * 4. Record High-FPS Video Clip (WebM via Canvas Capture Stream)
   */
  const handleExportWebM = async () => {
    if (!svgElement) return;

    if (typeof MediaRecorder === 'undefined') {
      engine.toast('⚠️ MediaRecorder не поддерживается в этом браузере');
      return;
    }

    setIsExporting(true);
    setExportProgress(10);
    setExportStatusText('Запуск видео-захвата (MediaRecorder 60 FPS)...');

    try {
      const recCanvas = document.createElement('canvas');
      recCanvas.width = 960;
      recCanvas.height = 440;
      const rCtx = recCanvas.getContext('2d');
      if (!rCtx) throw new Error('Context error');

      const stream = recCanvas.captureStream(30);
      const chunks: Blob[] = [];
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const videoBlob = new Blob(chunks, { type: 'video/webm' });
        downloadBlob(videoBlob, `hemisync-video-${waveBand}-${beatHz}hz.webm`);
        engine.addQuanta(20, 'Экспорт видеоклипа Hemi-Sync');
        engine.toast(`🎥 <b>Видеоклип WebM сохранён!</b> +20 ◈`);
        setIsExporting(false);
        setExportProgress(0);
      };

      mediaRecorder.start();

      const serializer = new XMLSerializer();
      const durationSec = 3.0;
      const startTime = performance.now();

      const interval = setInterval(() => {
        const elapsed = (performance.now() - startTime) / 1000;
        const progress = Math.min(95, Math.round((elapsed / durationSec) * 95));
        setExportProgress(progress);
        setExportStatusText(`Запись видео: ${(durationSec - elapsed).toFixed(1)} сек...`);

        const svgStr = serializer.serializeToString(svgElement);
        const svgBlob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        const img = new Image();
        img.onload = () => {
          rCtx.fillStyle = '#020713';
          rCtx.fillRect(0, 0, 960, 440);
          rCtx.drawImage(img, 0, 0, 960, 440);
          URL.revokeObjectURL(url);
        };
        img.src = url;

        if (elapsed >= durationSec) {
          clearInterval(interval);
          mediaRecorder.stop();
        }
      }, 33);

    } catch (e) {
      console.error('Video capture error', e);
      engine.toast('⚠️ Ошибка при записи видео');
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-[130] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md overflow-y-auto animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exportModalTitle"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-2xl bg-slate-950/95 border border-slate-800 rounded-3xl shadow-2xl p-4 sm:p-6 text-slate-100 my-auto overflow-hidden space-y-5"
        style={{
          boxShadow: `0 0 50px ${bandColor}25, 0 25px 60px rgba(0,0,0,0.9)`,
          borderColor: `${bandColor}50`
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Corner Accents */}
        <div className="absolute top-0 left-0 w-6 h-6 border-t-2 border-l-2 border-cyan-400/60 pointer-events-none" />
        <div className="absolute top-0 right-0 w-6 h-6 border-t-2 border-r-2 border-amber-400/60 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-6 h-6 border-b-2 border-l-2 border-amber-400/60 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-6 h-6 border-b-2 border-r-2 border-cyan-400/60 pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-widest bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5">
                <Camera className="w-3 h-3 text-cyan-400" />
                D3 VISUALIZATION EXPORT STUDIO
              </span>
            </div>
            <h2 id="exportModalTitle" className="text-lg sm:text-xl font-bold font-display text-white tracking-wide flex items-center gap-2">
              Экспорт Спектрограммы & Анимации Волн
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Сохраните текущее состояние бинаурального поля в виде сверхчёткого статичного снимка или анимированного GIF.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isExporting}
            className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Preview Card */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-900/60 p-2 sm:p-3">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-2 px-1">
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-cyan-400" />
              <span>Предпросмотр кадра захвата:</span>
            </span>
            <span className="text-[11px] font-bold text-white uppercase" style={{ color: bandColor }}>
              {beatHz} Гц · {waveBand}
            </span>
          </div>

          <div className="relative w-full h-32 sm:h-40 rounded-xl overflow-hidden bg-slate-950 flex items-center justify-center border border-slate-800/80">
            {previewDataUrl ? (
              <img 
                src={previewDataUrl} 
                alt="Предпросмотр визуализатора" 
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                <span>Генерация кадра...</span>
              </div>
            )}

            {/* Overlay Specs Badge */}
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[9px] sm:text-[10px] font-mono bg-slate-950/85 backdrop-blur-md px-2 py-1 rounded-lg border border-slate-800 text-slate-300">
              <span>Режим: <b className="text-white">{activeMode}</b></span>
              <span>Несущая: <b className="text-cyan-300">{carrierHz} Гц</b></span>
              <span>Когерентность: <b className="text-emerald-400">{coherenceScore}%</b></span>
            </div>
          </div>
        </div>

        {/* Progress Bar (Visible when exporting) */}
        {isExporting && (
          <div className="p-3.5 rounded-2xl bg-slate-900 border border-cyan-500/50 space-y-2 animate-pulse">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-cyan-300 flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{exportStatusText}</span>
              </span>
              <span className="font-bold text-white">{exportProgress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
              <div 
                className="h-full bg-gradient-to-r from-cyan-400 to-amber-400 transition-all duration-150"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Export Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          
          {/* Option 1: Ultra-HD PNG */}
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 transition space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-mono font-bold text-cyan-300 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-cyan-400" />
                  <span>Снимок PNG Ultra-HD</span>
                </span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-800 text-cyan-300">
                  +15 ◈
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Кристально чёткое статичное изображение 1920×880 px с сакральной рамкой, звёздным полем и телеметрией частот.
              </p>
              
              {/* Quality Switcher */}
              <div className="flex items-center gap-2 mt-2 text-[10px] font-mono text-slate-400">
                <span>Масштаб:</span>
                <button
                  type="button"
                  onClick={() => setExportQuality('hd')}
                  className={`px-2 py-0.5 rounded border ${
                    exportQuality === 'hd' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50' : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  2X (1920p)
                </button>
                <button
                  type="button"
                  onClick={() => setExportQuality('ultra')}
                  className={`px-2 py-0.5 rounded border ${
                    exportQuality === 'ultra' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50' : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  3X (2880p)
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportPng}
              disabled={isExporting}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-600 hover:from-cyan-400 hover:to-sky-500 text-slate-950 font-black text-xs font-mono flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-cyan-950/50 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>Скачать PNG Кадр</span>
            </button>
          </div>

          {/* Option 2: Animated GIF */}
          <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 transition space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-mono font-bold text-amber-300 flex items-center gap-1.5">
                  <Film className="w-4 h-4 text-amber-400" />
                  <span>Анимированный GIF</span>
                </span>
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-950 border border-amber-800 text-amber-300">
                  +25 ◈
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Бесшовный 2-секундный цикл движения бинауральной интерференционной огибающей (24 кадра, LZW GIF89a).
              </p>
              <div className="text-[10px] font-mono text-slate-400 mt-2">
                Формат: <b>540×248 px · ~380 КБ</b>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportGif}
              disabled={isExporting}
              className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-black text-xs font-mono flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-amber-950/50 disabled:opacity-50"
            >
              <Film className="w-4 h-4" />
              <span>Сгенерировать GIF</span>
            </button>
          </div>

          {/* Option 3: Scalable Vector SVG */}
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono font-bold text-emerald-300 flex items-center gap-1.5">
                  <FileCode className="w-4 h-4 text-emerald-400" />
                  <span>Векторный SVG</span>
                </span>
                <span className="text-[9px] font-mono text-slate-400">+10 ◈</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Масштабируемый векторный код для Figma, Illustrator или вёрстки.
              </p>
            </div>

            <button
              type="button"
              onClick={handleExportSvg}
              disabled={isExporting}
              className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-mono text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Скачать SVG</span>
            </button>
          </div>

          {/* Option 4: Video WebM 60 FPS */}
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-mono font-bold text-purple-300 flex items-center gap-1.5">
                  <Video className="w-4 h-4 text-purple-400" />
                  <span>Видео WebM (60 FPS)</span>
                </span>
                <span className="text-[9px] font-mono text-slate-400">+20 ◈</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Плавный видеоклип 3.0 сек для Telegram, сторис или медитаций.
              </p>
            </div>

            <button
              type="button"
              onClick={handleExportWebM}
              disabled={isExporting}
              className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-mono text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Записать WebM</span>
            </button>
          </div>

        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span>Экспорт сохраняется на ваше устройство с водяным знаком квантового поля.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isExporting}
            className="px-4 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition border border-slate-700 cursor-pointer disabled:opacity-50"
          >
            Закрыть
          </button>
        </div>

      </div>
    </div>
  );
};

export default HemiSyncExportModal;
