import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe2, Users, Radio, Sparkles, Clock, Zap, Heart, 
  Volume2, VolumeX, Play, Pause, Compass, Share2, Award
} from 'lucide-react';
import { engine } from '../quantumbless';

interface NodeLocation {
  id: string;
  name: string;
  lat: number; // -90 to 90
  lng: number; // -180 to 180
  operators: number;
  frequencyHz: number;
  coherence: number;
  powerTier: string;
}

const SACRED_NODES: NodeLocation[] = [
  { id: 'kyoto', name: 'Киото (Святилище Фусими)', lat: 34.96, lng: 135.77, operators: 842, frequencyHz: 528, coherence: 97.4, powerTier: 'Альфа-Портал' },
  { id: 'sedona', name: 'Седона (Красные Скалы)', lat: 34.86, lng: -111.76, operators: 620, frequencyHz: 432, coherence: 96.1, powerTier: 'Вихревой Узел' },
  { id: 'altai', name: 'Алтай (Гора Белуха)', lat: 49.80, lng: 86.58, operators: 715, frequencyHz: 741, coherence: 98.8, powerTier: 'Сердце Евразии' },
  { id: 'giza', name: 'Гиза (Великая Пирамида)', lat: 29.97, lng: 31.13, operators: 954, frequencyHz: 963, coherence: 99.1, powerTier: 'Коронный Резонатор' },
  { id: 'glastonbury', name: 'Гластонбери (Тор Тора)', lat: 51.14, lng: -2.71, operators: 530, frequencyHz: 639, coherence: 95.8, powerTier: 'Сердечный Центр' },
  { id: 'rishikesh', name: 'Ришикеш (Долина Ганги)', lat: 30.08, lng: 78.26, operators: 1120, frequencyHz: 528, coherence: 98.5, powerTier: 'Пранический Исток' },
  { id: 'shasta', name: 'Гора Шаста (Калифорния)', lat: 41.40, lng: -122.19, operators: 670, frequencyHz: 852, coherence: 97.2, powerTier: 'Телос-Матрица' },
  { id: 'baikal', name: 'Озеро Байкал (Ольхон)', lat: 53.15, lng: 107.35, operators: 580, frequencyHz: 432, coherence: 96.9, powerTier: 'Кристальный Резервуар' },
  { id: 'bali', name: 'Бали (Храм Бесаких)', lat: -8.37, lng: 115.45, operators: 790, frequencyHz: 528, coherence: 98.1, powerTier: 'Океанический Резонанс' }
];

export const GlobalSynchronousPulse: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeTab, setActiveTab] = useState<'globe' | 'circle' | 'nodes'>('globe');
  const [isSessionActive, setIsSessionActive] = useState(false);
  const [isSoundMuted, setIsSoundMuted] = useState(false);
  const [pulsePhase, setPulsePhase] = useState<'inhale' | 'hold1' | 'exhale' | 'hold2'>('inhale');
  const [phaseSeconds, setPhaseSeconds] = useState(4);
  const [timeLeftToNextWave, setTimeLeftToNextWave] = useState({ minutes: 0, seconds: 0 });
  const [liveParticipants, setLiveParticipants] = useState(6842);
  const [collectiveFieldCoherence, setCollectiveFieldCoherence] = useState(98.6);
  const [sentBlessing, setSentBlessing] = useState(false);
  const [selectedNode, setSelectedNode] = useState<NodeLocation>(SACRED_NODES[0]);
  const [sessionDurationSec, setSessionDurationSec] = useState(0);

  // Audio synthesis for synchronized harmonic carrier wave
  const audioCtxRef = useRef<AudioContext | null>(null);
  const osc1Ref = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Calculate time until next synchronized 30-min global wave
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const mins = now.getMinutes();
      const secs = now.getSeconds();
      const nextTargetMin = mins < 30 ? 30 : 60;
      const totalSecsRemaining = (nextTargetMin - mins - 1) * 60 + (60 - secs);
      const m = Math.floor(totalSecsRemaining / 60);
      const s = totalSecsRemaining % 60;
      setTimeLeftToNextWave({ minutes: m, seconds: s });

      // Subtle fluctuation in participants & coherence
      if (Math.random() > 0.6) {
        setLiveParticipants(prev => Math.min(9999, Math.max(5000, prev + Math.floor(Math.random() * 5 - 2))));
        setCollectiveFieldCoherence(prev => Number((98.0 + Math.sin(Date.now() / 20000) * 1.5).toFixed(1)));
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Global Synchronized Breath Phase (Coherent 4-4-4-4 rhythm anchored to UTC seconds)
  useEffect(() => {
    if (!isSessionActive) return;

    const sessionTimer = setInterval(() => {
      setSessionDurationSec(s => s + 1);
    }, 1000);

    const breathCycle = () => {
      const nowSeconds = Math.floor(Date.now() / 1000);
      const cyclePos = nowSeconds % 16; // 16s cycle (4-4-4-4)

      if (cyclePos < 4) {
        setPulsePhase('inhale');
        setPhaseSeconds(4 - cyclePos);
      } else if (cyclePos < 8) {
        setPulsePhase('hold1');
        setPhaseSeconds(8 - cyclePos);
      } else if (cyclePos < 12) {
        setPulsePhase('exhale');
        setPhaseSeconds(12 - cyclePos);
      } else {
        setPulsePhase('hold2');
        setPhaseSeconds(16 - cyclePos);
      }
    };

    breathCycle();
    const interval = setInterval(breathCycle, 250);

    return () => {
      clearInterval(sessionTimer);
      clearInterval(interval);
    };
  }, [isSessionActive]);

  // Audio start/stop handler
  const toggleAudio = (start: boolean) => {
    try {
      if (start) {
        if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          audioCtxRef.current = new AudioContextClass();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }

        const now = ctx.currentTime;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(isSoundMuted ? 0.0001 : 0.12, now + 1.5);
        gain.connect(ctx.destination);
        gainNodeRef.current = gain;

        // 432 Hz + 528 Hz harmonic duo
        const osc1 = ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(432, now);
        osc1.connect(gain);
        osc1.start();
        osc1Ref.current = osc1;

        const osc2 = ctx.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(528, now);
        const osc2Gain = ctx.createGain();
        osc2Gain.gain.setValueAtTime(0.6, now);
        osc2.connect(osc2Gain);
        osc2Gain.connect(gain);
        osc2.start();
        osc2Ref.current = osc2;
      } else {
        if (gainNodeRef.current && audioCtxRef.current) {
          const now = audioCtxRef.current.currentTime;
          gainNodeRef.current.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
          setTimeout(() => {
            try {
              osc1Ref.current?.stop();
              osc2Ref.current?.stop();
              osc1Ref.current = null;
              osc2Ref.current = null;
            } catch { /* ignore */ }
          }, 800);
        }
      }
    } catch (e) {
      console.warn('Audio synthesis notice:', e);
    }
  };

  useEffect(() => {
    if (isSessionActive) {
      toggleAudio(true);
    } else {
      toggleAudio(false);
    }
    return () => toggleAudio(false);
  }, [isSessionActive]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        audioCtxRef.current = null;
        if (ctx.state !== 'closed') {
          ctx.close().catch(() => {});
        }
      }
    };
  }, []);

  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      gainNodeRef.current.gain.setTargetAtTime(isSoundMuted ? 0.00001 : 0.12, now, 0.2);
    }
  }, [isSoundMuted]);

  // Interactive 3D Holographic Globe Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let rotation = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;
      const radius = Math.min(width, height) * 0.38;

      rotation += 0.004;

      // Glow backdrop
      const bgGrad = ctx.createRadialGradient(centerX, centerY, radius * 0.2, centerX, centerY, radius * 1.5);
      bgGrad.addColorStop(0, 'rgba(30, 90, 140, 0.25)');
      bgGrad.addColorStop(0.5, 'rgba(10, 30, 60, 0.15)');
      bgGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Outer Pulse Wave
      const pulseT = (Date.now() / 1500) % 1;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius + pulseT * 35, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(92, 214, 232, ${0.4 * (1 - pulseT)})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Globe sphere boundary
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(92, 214, 232, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Atmospheric gradient
      const sphereGrad = ctx.createRadialGradient(
        centerX - radius * 0.3,
        centerY - radius * 0.3,
        radius * 0.1,
        centerX,
        centerY,
        radius
      );
      sphereGrad.addColorStop(0, 'rgba(35, 75, 115, 0.6)');
      sphereGrad.addColorStop(0.7, 'rgba(12, 28, 48, 0.85)');
      sphereGrad.addColorStop(1, 'rgba(4, 12, 22, 0.95)');
      ctx.fillStyle = sphereGrad;
      ctx.fill();

      // Latitude lines (Parallels)
      for (let lat = -60; lat <= 60; lat += 30) {
        const latRad = (lat * Math.PI) / 180;
        const y = centerY - Math.sin(latRad) * radius;
        const rLat = Math.cos(latRad) * radius;

        ctx.beginPath();
        ctx.ellipse(centerX, y, rLat, rLat * 0.25, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(92, 214, 232, 0.15)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Longitude lines (Meridians with 3D rotation)
      for (let lng = 0; lng < 360; lng += 45) {
        const totalLngRad = ((lng * Math.PI) / 180) + rotation;
        const xOffset = Math.sin(totalLngRad);
        const z = Math.cos(totalLngRad);

        if (z > -0.2) {
          ctx.beginPath();
          ctx.ellipse(centerX, centerY, radius * Math.abs(xOffset), radius, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(92, 214, 232, ${0.12 * Math.max(0.1, z + 0.3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Render Sacred Planetary Nodes
      SACRED_NODES.forEach((node) => {
        const latRad = (node.lat * Math.PI) / 180;
        const lngRad = ((node.lng * Math.PI) / 180) + rotation;

        const x3d = Math.cos(latRad) * Math.sin(lngRad);
        const y3d = -Math.sin(latRad);
        const z3d = Math.cos(latRad) * Math.cos(lngRad);

        // Only draw nodes on the visible hemisphere
        if (z3d > 0.05) {
          const screenX = centerX + x3d * radius;
          const screenY = centerY + y3d * radius;
          const nodePulse = Math.sin(Date.now() / 300 + node.frequencyHz) * 0.5 + 0.5;

          // Connecting light ray to earth core
          ctx.beginPath();
          ctx.moveTo(centerX, centerY);
          ctx.lineTo(screenX, screenY);
          ctx.strokeStyle = `rgba(212, 168, 83, ${0.15 * z3d})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Node aura ring
          ctx.beginPath();
          ctx.arc(screenX, screenY, 4 + nodePulse * 6, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(92, 214, 232, ${0.8 * z3d})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Node center core
          ctx.beginPath();
          ctx.arc(screenX, screenY, 3, 0, Math.PI * 2);
          ctx.fillStyle = node.id === selectedNode.id ? '#ffd700' : '#5cd6e8';
          ctx.shadowColor = '#5cd6e8';
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;

          // Node label for high z3d
          if (z3d > 0.5) {
            ctx.font = '10px "Plus Jakarta Sans", sans-serif';
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            ctx.fillText(node.name.split(' ')[0], screenX + 8, screenY + 3);
          }
        }
      });

      animId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animId);
  }, [selectedNode]);

  const handleSendGlobalBlessing = () => {
    setSentBlessing(true);
    engine.addQuanta(15);
    setTimeout(() => setSentBlessing(false), 4000);
  };

  return (
    <section id="quantumGlobalPulse" className="sec-pad" style={{ background: 'radial-gradient(ellipse at 50% 10%, #0d2238 0%, #06111e 60%, #03080f 100%)', position: 'relative', overflow: 'hidden' }}>
      {/* Background starlight particles */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(2px 2px at 20px 30px, #eee, rgba(0,0,0,0)), radial-gradient(2px 2px at 40px 70px, #5cd6e8, rgba(0,0,0,0)), radial-gradient(1px 1px at 90px 40px, #fff, rgba(0,0,0,0))', backgroundSize: '150px 150px' }} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header Badge & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span>Глобальный Синхронный Импульс</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span className="text-emerald-300">Live 7.83 Гц</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Синхронные Квантовые Сессии Планеты
          </h2>
          <p className="mt-2 text-sm sm:text-base text-cyan-100/70 max-w-2xl mx-auto">
            Тысячи операторов по всей Земле синхронизируют сердечный ритм в едином 4-4-4-4 цикле. Каждая волна усиливает планетарную решетку когерентности.
          </p>
        </div>

        {/* Global Live Counters Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
          <div className="p-4 rounded-xl bg-slate-900/70 border border-cyan-500/20 backdrop-blur-md text-center">
            <div className="text-xs uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              <span>В Поле Сейчас</span>
            </div>
            <div className="text-2xl font-bold text-white mt-1">
              {liveParticipants.toLocaleString()} <span className="text-xs font-normal text-cyan-400">душ</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-cyan-500/20 backdrop-blur-md text-center">
            <div className="text-xs uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Когерентность Сети</span>
            </div>
            <div className="text-2xl font-bold text-amber-300 mt-1">
              {collectiveFieldCoherence}%
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-cyan-500/20 backdrop-blur-md text-center">
            <div className="text-xs uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5 text-emerald-400" />
              <span>До Главного Импульса</span>
            </div>
            <div className="text-2xl font-bold text-emerald-300 font-mono mt-1">
              {String(timeLeftToNextWave.minutes).padStart(2, '0')}:{String(timeLeftToNextWave.seconds).padStart(2, '0')}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-cyan-500/20 backdrop-blur-md text-center">
            <div className="text-xs uppercase tracking-wider text-slate-400 flex items-center justify-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Бонус Квантов Поля</span>
            </div>
            <div className="text-2xl font-bold text-purple-300 mt-1">
              +15 ◈ <span className="text-xs text-slate-400 font-normal">/ сессия</span>
            </div>
          </div>
        </div>

        {/* View Toggle Tabs */}
        <div className="flex justify-center gap-2 mb-6">
          <button
            onClick={() => setActiveTab('globe')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'globe'
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50 shadow-lg shadow-cyan-950/50'
                : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Globe2 className="w-4 h-4" />
            <span>3D Решетка Земли</span>
          </button>
          <button
            onClick={() => setActiveTab('circle')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'circle'
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50 shadow-lg shadow-cyan-950/50'
                : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Синхронный Круг Дыхания</span>
          </button>
          <button
            onClick={() => setActiveTab('nodes')}
            className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
              activeTab === 'nodes'
                ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50 shadow-lg shadow-cyan-950/50'
                : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Сакральные Узлы ({SACRED_NODES.length})</span>
          </button>
        </div>

        {/* Main Interactive Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Canvas / Visualizer Area */}
          <div className="lg:col-span-8 p-4 sm:p-6 rounded-2xl bg-slate-900/80 border border-cyan-500/25 shadow-2xl relative">
            {activeTab === 'globe' && (
              <div className="relative flex flex-col items-center">
                <div className="w-full h-[360px] sm:h-[420px] relative">
                  <canvas
                    ref={canvasRef}
                    width={560}
                    height={420}
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-slate-950/70 border border-cyan-500/30 text-[11px] text-cyan-300">
                    🌐 Резонанс Шумана: 7.83 Гц · Режим Реального Времени
                  </div>
                  <div className="absolute bottom-3 right-3 text-right">
                    <div className="text-[11px] text-slate-400">Фокусный узел:</div>
                    <div className="text-xs font-bold text-amber-300">{selectedNode.name}</div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'circle' && (
              <div className="h-[360px] sm:h-[420px] flex flex-col items-center justify-center relative">
                {/* Synchronous Pulsing Breath Visualizer */}
                <div className="relative w-64 h-64 flex items-center justify-center">
                  {/* Expanding Ring */}
                  <motion.div
                    animate={{
                      scale: pulsePhase === 'inhale' ? 1.4 : pulsePhase === 'hold1' ? 1.4 : pulsePhase === 'exhale' ? 0.8 : 0.8,
                      opacity: [0.3, 0.7, 0.3]
                    }}
                    transition={{ duration: 4, ease: 'easeInOut' }}
                    className="absolute inset-0 rounded-full border-2 border-cyan-400/40 bg-gradient-to-tr from-cyan-500/10 via-blue-500/20 to-purple-500/10 blur-sm"
                  />

                  {/* Core Breathing Orb */}
                  <motion.div
                    animate={{
                      scale: pulsePhase === 'inhale' ? 1.25 : pulsePhase === 'hold1' ? 1.25 : pulsePhase === 'exhale' ? 0.85 : 0.85,
                      boxShadow: pulsePhase === 'inhale' || pulsePhase === 'hold1' 
                        ? '0 0 50px rgba(92,214,232,0.8)' 
                        : '0 0 20px rgba(92,214,232,0.3)'
                    }}
                    transition={{ duration: 4, ease: 'easeInOut' }}
                    className="w-36 h-36 rounded-full bg-gradient-to-br from-cyan-400 via-sky-600 to-indigo-800 flex flex-col items-center justify-center text-white shadow-2xl relative z-10"
                  >
                    <span className="text-2xl font-black font-mono">{phaseSeconds}</span>
                    <span className="text-xs font-semibold uppercase tracking-wider text-cyan-100">
                      {pulsePhase === 'inhale' && 'Вдох (4с)'}
                      {pulsePhase === 'hold1' && 'Задержка (4с)'}
                      {pulsePhase === 'exhale' && 'Выдох (4с)'}
                      {pulsePhase === 'hold2' && 'Покой (4с)'}
                    </span>
                  </motion.div>

                  {/* Synchronized orbital particles */}
                  {[...Array(8)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ rotate: 360 }}
                      transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
                      className="absolute inset-0 pointer-events-none"
                      style={{ transform: `rotate(${i * 45}deg)` }}
                    >
                      <div className="w-3 h-3 rounded-full bg-cyan-300 shadow-md shadow-cyan-400 -top-1.5 left-1/2 -translate-x-1/2" />
                    </motion.div>
                  ))}
                </div>

                <div className="mt-4 text-center">
                  <div className="text-xs text-slate-300 font-medium">
                    Синхронизировано по атомному времени UTC со всеми участниками
                  </div>
                  <div className="text-[11px] text-cyan-400 mt-0.5">
                    Частотная гармоника: 432 Гц + 528 Гц Сольфеджио
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'nodes' && (
              <div className="h-[360px] sm:h-[420px] overflow-y-auto pr-1 space-y-2.5">
                {SACRED_NODES.map((node) => (
                  <div
                    key={node.id}
                    onClick={() => setSelectedNode(node)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      selectedNode.id === node.id
                        ? 'bg-cyan-950/60 border-cyan-400 text-white shadow-lg'
                        : 'bg-slate-800/40 border-slate-700/50 text-slate-300 hover:bg-slate-800/70'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm text-cyan-200 flex items-center gap-2">
                        <span>{node.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-900/80 text-cyan-300 border border-cyan-500/30">
                          {node.powerTier}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1 flex items-center gap-3">
                        <span>👥 {node.operators} операторов</span>
                        <span>🎵 {node.frequencyHz} Гц</span>
                        <span>✨ Когерентность {node.coherence}%</span>
                      </div>
                    </div>
                    <button className="px-3 py-1 text-xs rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 hover:bg-cyan-500/40">
                      Фокус
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Action & Control Panel */}
          <div className="lg:col-span-4 space-y-4">
            {/* Session Controller Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-b from-slate-900/90 to-slate-950/90 border border-cyan-500/30 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-cyan-300 uppercase tracking-wider">
                  Сессия Когерентности
                </span>
                <button
                  onClick={() => setIsSoundMuted(!isSoundMuted)}
                  className="p-1.5 rounded-lg bg-slate-800 text-cyan-400 hover:bg-slate-700 transition"
                  title={isSoundMuted ? 'Включить звук' : 'Выключить звук'}
                >
                  {isSoundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>

              <div>
                <div className="text-sm font-medium text-slate-300">
                  Статус подключения:
                </div>
                <div className="text-base font-bold text-white mt-0.5 flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${isSessionActive ? 'bg-emerald-400 animate-ping' : 'bg-slate-500'}`} />
                  {isSessionActive ? 'Синхронизирован с Полем' : 'Ожидание подключения'}
                </div>
                {isSessionActive && (
                  <div className="text-xs text-emerald-400 font-mono mt-1">
                    Время в поле: {Math.floor(sessionDurationSec / 60)}м {sessionDurationSec % 60}с
                  </div>
                )}
              </div>

              {/* Main Join / Leave Button */}
              <button
                onClick={() => {
                  setIsSessionActive(!isSessionActive);
                  if (!isSessionActive) setActiveTab('circle');
                }}
                className={`w-full py-3 px-4 rounded-xl font-bold text-sm tracking-wide transition-all shadow-lg flex items-center justify-center gap-2 ${
                  isSessionActive
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50 hover:bg-rose-500/30'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-cyan-500/25'
                }`}
              >
                {isSessionActive ? (
                  <>
                    <Pause className="w-4 h-4" />
                    <span>Завершить Синхронизацию</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Войти в Глобальный Импульс</span>
                  </>
                )}
              </button>

              {/* Send Planetary Blessing Button */}
              <button
                onClick={handleSendGlobalBlessing}
                disabled={sentBlessing}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>{sentBlessing ? '✨ Импульс Блага Отправлен! (+15 ◈)' : 'Послать Импульс Любви Миру'}</span>
              </button>
            </div>

            {/* Field Wisdom Card */}
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 space-y-2">
              <div className="font-bold text-cyan-300 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-cyan-400" />
                <span>Эффект Махариши & Квантовая Нелокальность</span>
              </div>
              <p className="leading-relaxed text-slate-400">
                Когда всего √1% населения планеты медитируют в состоянии глубокой когерентности, уровень социальной напряженности и хаоса в ноосфере статистически снижается.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
