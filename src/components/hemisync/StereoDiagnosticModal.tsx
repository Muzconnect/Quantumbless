import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Headphones, X, Play, CheckCircle2, AlertCircle, 
  Volume2, ArrowRight, RotateCcw, ShieldCheck, Sparkles 
} from 'lucide-react';
import { engine } from '../../quantumbless';

interface StereoDiagnosticModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StereoDiagnosticModal: React.FC<StereoDiagnosticModalProps> = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState<'idle' | 'left' | 'right' | 'binaural_center' | 'completed'>('idle');
  const [userConfirmedLeft, setUserConfirmedLeft] = useState<boolean | null>(null);
  const [userConfirmedRight, setUserConfirmedRight] = useState<boolean | null>(null);
  const [userPerceivesCenterBeat, setUserPerceivesCenterBeat] = useState<boolean | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);
  const pannerRef = useRef<StereoPannerNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const stopCurrentAudio = () => {
    try {
      if (oscRef.current) {
        oscRef.current.stop();
        oscRef.current.disconnect();
        oscRef.current = null;
      }
      if (osc2Ref.current) {
        osc2Ref.current.stop();
        osc2Ref.current.disconnect();
        osc2Ref.current = null;
      }
    } catch {}
  };

  useEffect(() => {
    return () => {
      stopCurrentAudio();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const initAudio = () => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  // Step 1: Play Left Channel
  const playLeftChannel = () => {
    initAudio();
    stopCurrentAudio();
    const ctx = audioCtxRef.current!;
    setCurrentStep('left');

    const osc = ctx.createOscillator();
    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, ctx.currentTime);

    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.1);

    if (panner) {
      panner.pan.setValueAtTime(-1, ctx.currentTime); // Left
      osc.connect(gain);
      gain.connect(panner);
      panner.connect(ctx.destination);
    } else {
      osc.connect(gain);
      gain.connect(ctx.destination);
    }

    osc.start();
    oscRef.current = osc;
    gainRef.current = gain;
  };

  // Step 2: Play Right Channel
  const playRightChannel = () => {
    initAudio();
    stopCurrentAudio();
    const ctx = audioCtxRef.current!;
    setCurrentStep('right');

    const osc = ctx.createOscillator();
    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, ctx.currentTime);

    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + 0.1);

    if (panner) {
      panner.pan.setValueAtTime(1, ctx.currentTime); // Right
      osc.connect(gain);
      gain.connect(panner);
      panner.connect(ctx.destination);
    } else {
      osc.connect(gain);
      gain.connect(ctx.destination);
    }

    osc.start();
    oscRef.current = osc;
    gainRef.current = gain;
  };

  // Step 3: Binaural Center Test (216 Hz L, 220.5 Hz R => 4.5 Hz theta beat inside the brain)
  const playBinauralCenter = () => {
    initAudio();
    stopCurrentAudio();
    const ctx = audioCtxRef.current!;
    setCurrentStep('binaural_center');

    const merger = ctx.createChannelMerger(2);

    const oscL = ctx.createOscillator();
    oscL.type = 'sine';
    oscL.frequency.setValueAtTime(216, ctx.currentTime);

    const oscR = ctx.createOscillator();
    oscR.type = 'sine';
    oscR.frequency.setValueAtTime(220.5, ctx.currentTime);

    const gainL = ctx.createGain();
    gainL.gain.setValueAtTime(0.18, ctx.currentTime);

    const gainR = ctx.createGain();
    gainR.gain.setValueAtTime(0.18, ctx.currentTime);

    oscL.connect(gainL);
    oscR.connect(gainR);

    gainL.connect(merger, 0, 0); // Left channel
    gainR.connect(merger, 0, 1); // Right channel

    merger.connect(ctx.destination);

    oscL.start();
    oscR.start();

    oscRef.current = oscL;
    osc2Ref.current = oscR;
  };

  const handleFinish = () => {
    stopCurrentAudio();
    setCurrentStep('completed');
    engine.addQuanta(20, 'Калибровка стерео-фазировки наушников Hemi-Sync');
  };

  const handleClose = () => {
    stopCurrentAudio();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg rounded-3xl bg-slate-950 border border-cyan-500/40 shadow-2xl p-6 sm:p-8 relative text-white space-y-6"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-2">
            <Headphones className="w-3.5 h-3.5 text-cyan-400" />
            <span>Stereo Phase Calibration</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Тест Фазировки и Наушников (L / R)
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Для эффективной работы технологии Hemi-Sync® левое и правое ухо должны принимать изолированные сигналы без фазового моно-смешения.
          </p>
        </div>

        {/* Visual Headphone Representation */}
        <div className="relative p-6 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-around">
          {/* Left Ear Indicator */}
          <div className={`flex flex-col items-center gap-2 transition ${currentStep === 'left' || currentStep === 'binaural_center' ? 'scale-110 text-cyan-400' : 'text-slate-500'}`}>
            <div className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center font-mono font-black text-lg transition ${
              currentStep === 'left' ? 'bg-cyan-500/20 border-cyan-400 animate-pulse text-cyan-300 shadow-lg shadow-cyan-500/20' : 'border-slate-700 bg-slate-950'
            }`}>
              L
            </div>
            <span className="text-xs font-bold uppercase">Левое Ухо</span>
            {userConfirmedLeft && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          </div>

          {/* Brain / Coherence Center */}
          <div className={`flex flex-col items-center gap-2 transition ${currentStep === 'binaural_center' ? 'scale-110 text-purple-400' : 'text-slate-600'}`}>
            <div className={`w-12 h-12 rounded-full border flex items-center justify-center transition ${
              currentStep === 'binaural_center' ? 'bg-purple-500/20 border-purple-400 animate-ping' : 'border-slate-800 bg-slate-950'
            }`}>
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono uppercase">Центр (4.5 Гц)</span>
          </div>

          {/* Right Ear Indicator */}
          <div className={`flex flex-col items-center gap-2 transition ${currentStep === 'right' || currentStep === 'binaural_center' ? 'scale-110 text-cyan-400' : 'text-slate-500'}`}>
            <div className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center font-mono font-black text-lg transition ${
              currentStep === 'right' ? 'bg-cyan-500/20 border-cyan-400 animate-pulse text-cyan-300 shadow-lg shadow-cyan-500/20' : 'border-slate-700 bg-slate-950'
            }`}>
              R
            </div>
            <span className="text-xs font-bold uppercase">Правое Ухо</span>
            {userConfirmedRight && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          </div>
        </div>

        {/* Step Controls & Instructions */}
        <div className="space-y-4">
          {currentStep === 'idle' && (
            <div className="space-y-4 text-center">
              <p className="text-xs text-slate-300">
                Наденьте наушники и нажмите кнопку «Начать тест». Проверка займет 15 секунд.
              </p>
              <button
                type="button"
                onClick={playLeftChannel}
                className="w-full py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Начать Калибровку Стерео-Каналов</span>
              </button>
            </div>
          )}

          {currentStep === 'left' && (
            <div className="p-4 rounded-2xl bg-slate-900 border border-cyan-500/30 space-y-3">
              <div className="text-xs text-cyan-300 font-bold">
                Шаг 1 из 3: Звучит ли чистый тон ИСКЛЮЧИТЕЛЬНО в левом ухе?
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUserConfirmedLeft(true);
                    playRightChannel();
                  }}
                  className="flex-1 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold"
                >
                  Да, звук строго слева
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserConfirmedLeft(false);
                    playRightChannel();
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-bold"
                >
                  Нет (переверните наушники)
                </button>
              </div>
            </div>
          )}

          {currentStep === 'right' && (
            <div className="p-4 rounded-2xl bg-slate-900 border border-cyan-500/30 space-y-3">
              <div className="text-xs text-cyan-300 font-bold">
                Шаг 2 из 3: Звучит ли тон ИСКЛЮЧИТЕЛЬНО в правом ухе?
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUserConfirmedRight(true);
                    playBinauralCenter();
                  }}
                  className="flex-1 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold"
                >
                  Да, звук строго справа
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserConfirmedRight(false);
                    playBinauralCenter();
                  }}
                  className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-bold"
                >
                  Слышу в обоих ушах (отключите моно)
                </button>
              </div>
            </div>
          )}

          {currentStep === 'binaural_center' && (
            <div className="p-4 rounded-2xl bg-slate-900 border border-purple-500/30 space-y-3">
              <div className="text-xs text-purple-300 font-bold">
                Шаг 3 из 3: Бинауральная иллюзия (Фантомный ритм 4.5 Гц в центре головы)
              </div>
              <p className="text-[11px] text-slate-400">
                Левое ухо слышит 216 Гц, правое 220.5 Гц. Вы должны ощущать волнообразную пульсацию прямо в глубине мозга, а не снаружи.
              </p>
              <button
                type="button"
                onClick={handleFinish}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-slate-950 font-black text-xs transition flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Ощущаю бинауральный ритм в центре (+20 ◈)</span>
              </button>
            </div>
          )}

          {currentStep === 'completed' && (
            <div className="p-5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <h4 className="text-base font-extrabold text-white">
                Калибровка Успешно Пройдена!
              </h4>
              <p className="text-xs text-slate-300">
                Ваша акустическая стереосистема полностью готова для глубокого входа в состояния Focus 10, Focus 12 и Focus 15.
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
              >
                Закрыть и продолжить практику
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
