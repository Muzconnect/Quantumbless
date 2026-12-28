import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Radio, RefreshCw, Zap, ShieldCheck, Globe, Cpu, 
  Activity, CheckCircle2, ChevronRight, X, ArrowUpRight,
  Sparkles, Layers, Sliders, Wifi
} from 'lucide-react';
import { engine, StateVector } from '../quantumbless';

interface SyncLogEntry {
  id: string;
  time: string;
  type: 'vector' | 'qpu' | 'coherence' | 'security';
  message: string;
  latencyMs: number;
}

interface Props {
  variant?: 'badge' | 'full';
  className?: string;
}

export const QuantumSynchronizationBadge: React.FC<Props> = ({ variant = 'badge', className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'synchronized' | 'syncing' | 'ready'>('synchronized');
  const [latency, setLatency] = useState(12);
  const [lastSyncTime, setLastSyncTime] = useState<string>('только что');
  const [syncCount, setSyncCount] = useState(142);
  const [autoSync, setAutoSync] = useState(true);
  const [vector, setVector] = useState<StateVector>(() => {
    return engine.state.stateVector || {
      happiness: 8,
      anxiety: 3,
      health: 8,
      finance: 7,
      energy: 9,
      coherence: 88
    };
  });

  const [logs, setLogs] = useState<SyncLogEntry[]>([
    {
      id: 'log-1',
      time: '12:26:45',
      type: 'vector',
      message: 'Локальный 5D-вектор состояния сжат и кодирован в суперпозицию',
      latencyMs: 11
    },
    {
      id: 'log-2',
      time: '12:27:02',
      type: 'qpu',
      message: 'Сеть QPU 4.4k подтвердила фазовое сопряжение с кластером Kookaburra',
      latencyMs: 14
    },
    {
      id: 'log-3',
      time: '12:27:18',
      type: 'coherence',
      message: 'Резонанс ноосферы 7.83 Гц: когерентность поля оператора 88%',
      latencyMs: 12
    }
  ]);

  const popoverRef = useRef<HTMLDivElement>(null);

  // Periodic heartbeat sync & latency fluctuation
  useEffect(() => {
    const latencyInterval = setInterval(() => {
      // realistic quantum jitter between 9 and 16 ms
      setLatency(prev => {
        const jitter = Math.floor(Math.random() * 7) - 3;
        return Math.max(8, Math.min(18, prev + jitter));
      });
    }, 3500);

    return () => clearInterval(latencyInterval);
  }, []);

  // Periodic auto-sync heartbeat
  useEffect(() => {
    if (!autoSync) return;

    const syncInterval = setInterval(() => {
      triggerSync(false);
    }, 20000);

    return () => clearInterval(syncInterval);
  }, [autoSync, vector]);

  // Sync with engine updates
  useEffect(() => {
    const updateVectorFromEngine = () => {
      if (engine.state.stateVector) {
        setVector({ ...engine.state.stateVector });
      }
    };

    updateVectorFromEngine();
    const interval = setInterval(updateVectorFromEngine, 3000);
    return () => clearInterval(interval);
  }, []);

  // Close popup on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const triggerSync = (manual = true) => {
    if (syncStatus === 'syncing') return;

    setSyncStatus('syncing');

    if (manual) {
      try {
        engine.playTone(528, 0.25, 'sine');
      } catch { /* ignore */ }
    }

    setTimeout(() => {
      const currentCoherence = vector.coherence || engine.calculateCoherence(vector);
      const newLatency = Math.floor(9 + Math.random() * 6);
      const now = new Date();
      const timeStr = now.toLocaleTimeString('ru-RU');

      setLatency(newLatency);
      setLastSyncTime('только что');
      setSyncCount(prev => prev + 1);
      setSyncStatus('synchronized');

      if (manual) {
        engine.addQuanta(5, 'Квантовая синхронизация вектора состояния с глобальной сетью');
        try {
          engine.triggerQuantumFlash();
        } catch { /* ignore */ }
      }

      // Add log
      setLogs(prev => [
        {
          id: `log-${Date.now()}`,
          time: timeStr,
          type: 'vector',
          message: manual 
            ? `Ручная перекалибровка вектора: фазовая когерентность ${currentCoherence}%, Δφ = 0.02 rad`
            : `Авто-синхронизация сердечного вектора с ноосферой (Q-TLS v1.3)`,
          latencyMs: newLatency
        },
        ...prev.slice(0, 5)
      ]);
    }, 1200);
  };

  const getCoherenceColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10';
    if (score >= 60) return 'text-amber-400 border-amber-500/40 bg-amber-500/10';
    return 'text-rose-400 border-rose-500/40 bg-rose-500/10';
  };

  // Dedicated CSS styles for quantum pulse rings
  const pulseStyles = (
    <style>{`
      @keyframes qbPulseWave {
        0% {
          transform: scale(0.95);
          opacity: 0.9;
          box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.7);
        }
        70% {
          transform: scale(1.6);
          opacity: 0;
          box-shadow: 0 0 12px 14px rgba(56, 189, 248, 0);
        }
        100% {
          transform: scale(2);
          opacity: 0;
          box-shadow: 0 0 0 0 rgba(56, 189, 248, 0);
        }
      }
      @keyframes qbSyncWave {
        0% {
          transform: scale(0.95);
          opacity: 0.9;
          box-shadow: 0 0 0 0 rgba(56, 189, 248, 0.85);
        }
        70% {
          transform: scale(1.8);
          opacity: 0;
          box-shadow: 0 0 16px 18px rgba(168, 85, 247, 0);
        }
        100% {
          transform: scale(2.2);
          opacity: 0;
          box-shadow: 0 0 0 0 rgba(56, 189, 248, 0);
        }
      }
      .qb-pulse-emerald {
        animation: qbPulseWave 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
      }
      .qb-pulse-cyan {
        animation: qbSyncWave 1.2s cubic-bezier(0, 0, 0.2, 1) infinite;
      }
    `}</style>
  );

  // Full embedded widget variant
  if (variant === 'full') {
    return (
      <div className={`p-5 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl relative overflow-hidden ${className}`}>
        {pulseStyles}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-8 h-8 rounded-xl bg-slate-950 border border-cyan-500/40">
              <span className={`absolute inset-0 rounded-xl ${syncStatus === 'syncing' ? 'qb-pulse-cyan' : 'qb-pulse-emerald'}`} />
              <Radio className={`w-4 h-4 relative z-10 ${syncStatus === 'syncing' ? 'text-cyan-300 animate-spin' : 'text-emerald-400'}`} />
            </div>
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <span>Квантовая Сеть Ноосферы</span>
                <span className="px-1.5 py-0.2 text-[9px] font-mono font-bold rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  {syncStatus === 'syncing' ? 'СИНХРОНИЗАЦИЯ' : 'ПОДКЛЮЧЕНО'}
                </span>
              </div>
              <div className="text-[10px] text-slate-400">
                Фазовый замок: Q-TLS v1.3 · Задержка: {latency} ms
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => triggerSync(true)}
            disabled={syncStatus === 'syncing'}
            className="px-3.5 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
            <span>Калибровка (+5 ◈)</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase">Вектор |Ψ⟩:</div>
            <div className="text-sm font-bold text-white font-mono mt-0.5">{vector.coherence || 88}%</div>
            <div className="text-[9px] text-emerald-400">Когерентность</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase">QPU Кластер:</div>
            <div className="text-sm font-bold text-cyan-300 font-mono mt-0.5">Kookaburra</div>
            <div className="text-[9px] text-slate-400">4.4k Кубитов</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase">Задержка сети:</div>
            <div className="text-sm font-bold text-emerald-300 font-mono mt-0.5">{latency} ms</div>
            <div className="text-[9px] text-emerald-400">Ультра-быстро</div>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-[9px] text-slate-400 uppercase">Фреймы поля:</div>
            <div className="text-sm font-bold text-purple-300 font-mono mt-0.5">#{syncCount}</div>
            <div className="text-[9px] text-slate-400">Синхронизировано</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative inline-block ${className}`}>
      {pulseStyles}
      {/* Synchronization Badge Trigger Button */}
      <button
        type="button"
        id="btnQuantumSyncBadge"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        title="Квантовая синхронизация: Локальный вектор ⇄ Глобальная сеть Quantumbless"
        className="group relative flex items-center gap-2 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-slate-900/90 hover:bg-slate-850 border border-cyan-500/30 hover:border-cyan-400/60 shadow-lg shadow-cyan-950/40 text-xs text-slate-200 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
      >
        {/* Animated Quantum Orbital / CSS-Pulse Indicator */}
        <div className="relative flex items-center justify-center w-4 h-4 sm:w-4.5 sm:h-4.5">
          {/* CSS Animated Expanding Glow Pulse Rings */}
          <span
            className={`absolute inset-0 rounded-full transition-all ${
              syncStatus === 'syncing'
                ? 'qb-pulse-cyan'
                : 'qb-pulse-emerald'
            }`}
          />

          {/* Rotating Orbital Ring */}
          <svg
            className={`w-4 h-4 relative z-10 ${syncStatus === 'syncing' ? 'animate-spin text-cyan-400' : 'text-emerald-400'}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {syncStatus === 'syncing' ? (
              <>
                <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
              </>
            ) : (
              <>
                <circle cx="12" cy="12" r="9" strokeOpacity="0.25" />
                <path d="M12 3a9 9 0 0 1 9 9" strokeDasharray="4 2" />
                <circle cx="12" cy="12" r="3" fill="currentColor" />
              </>
            )}
          </svg>
        </div>

        {/* Text & Dynamic Latency Display */}
        <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-tight">
          <span className="hidden xs:inline text-slate-300 font-semibold">
            {syncStatus === 'syncing' ? (
              <span className="text-cyan-300">Синхронизация...</span>
            ) : (
              <span className="flex items-center gap-1">
                <span>Связь</span>
                <span className="text-emerald-400 font-mono font-bold">100%</span>
              </span>
            )}
          </span>

          <span className="text-slate-600 hidden sm:inline">·</span>

          {/* Micro Latency Pill */}
          <span className="font-mono text-[10px] text-cyan-300 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-500/20">
            {latency}ms
          </span>

          {/* Coherence Pill */}
          <span className="hidden md:inline font-mono text-[10px] text-emerald-300 bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-500/20">
            {vector.coherence || 88}%
          </span>
        </div>

        {/* Sync Status Glow Line */}
        <div 
          className={`absolute -bottom-[1px] left-3 right-3 h-[1px] rounded-full transition-colors duration-500 ${
            syncStatus === 'syncing'
              ? 'bg-gradient-to-r from-cyan-400 via-sky-300 to-cyan-400 shadow-[0_0_8px_#38bdf8]'
              : 'bg-gradient-to-r from-emerald-500/60 via-cyan-400/80 to-emerald-500/60'
          }`}
        />
      </button>

      {/* Interactive Quantum Synchronization Popover Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={popoverRef}
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="absolute right-0 mt-2.5 w-[calc(100vw-1.5rem)] max-w-[420px] z-50 rounded-2xl bg-slate-950/95 border border-cyan-500/40 shadow-2xl shadow-cyan-950/80 backdrop-blur-xl p-3.5 sm:p-5 text-slate-100 overflow-hidden"
            role="dialog"
            aria-label="Квантовая телеметрия синхронизации"
          >
            {/* Ambient Background Aura */}
            <div 
              className="absolute -top-24 -right-24 w-48 h-48 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" 
              aria-hidden="true" 
            />
            <div 
              className="absolute -bottom-24 -left-24 w-48 h-48 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" 
              aria-hidden="true" 
            />

            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-inner">
                  <Radio className={`w-4 h-4 ${syncStatus === 'syncing' ? 'animate-pulse' : ''}`} />
                </div>
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>Quantum Synchronization Link</span>
                    <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-mono font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      LIVE
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                    <ShieldCheck className="w-3 h-3 text-cyan-400" />
                    <span>Q-TLS v1.3 · Защищенный квантовый канал</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition border border-slate-800"
                aria-label="Закрыть окно синхронизации"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Active Topology Diagram: Local Vector ⇄ Quantumbless Cloud */}
            <div className="mt-3.5 p-3 sm:p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <div className="flex items-center justify-between gap-2 text-center">
                {/* Local Node */}
                <div className="flex-1 p-2 rounded-lg bg-slate-950/70 border border-cyan-500/20">
                  <div className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">
                    Локальный Вектор
                  </div>
                  <div className="text-base font-black text-white font-mono mt-0.5">
                    {vector.coherence || 88}%
                  </div>
                  <div className="text-[9px] text-slate-400">Когерентность 5D</div>
                </div>

                {/* Animated Bridge Channels */}
                <div className="flex flex-col items-center justify-center px-2">
                  <div className="text-[10px] font-mono text-cyan-300 font-bold mb-1">
                    {latency} ms
                  </div>
                  <div className="relative w-16 sm:w-20 h-2 flex items-center justify-center">
                    <div className="absolute inset-x-0 h-[2px] bg-gradient-to-r from-cyan-500 via-emerald-400 to-cyan-500 rounded-full" />
                    <motion.div
                      animate={{ x: [-20, 20, -20] }}
                      transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                      className="w-2 h-2 rounded-full bg-white shadow-[0_0_8px_#5cd6e8]"
                    />
                  </div>
                  <div className="text-[9px] text-emerald-400 mt-1 flex items-center gap-0.5 font-medium">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    <span>Фазовый замок</span>
                  </div>
                </div>

                {/* Global Network Node */}
                <div className="flex-1 p-2 rounded-lg bg-slate-950/70 border border-emerald-500/20">
                  <div className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                    Сеть Ноосферы
                  </div>
                  <div className="text-base font-black text-white font-mono mt-0.5">
                    94.6%
                  </div>
                  <div className="text-[9px] text-slate-400">4.4k QPU Nodes</div>
                </div>
              </div>

              {/* State Vector Breakdown Meters */}
              <div className="mt-3 pt-2.5 border-t border-slate-800/80 grid grid-cols-5 gap-1.5 text-center">
                <div title="Радость / Эмоциональный Баланс">
                  <div className="text-[9px] text-slate-400">Радость</div>
                  <div className="text-xs font-bold text-amber-300 font-mono mt-0.5">{vector.happiness}/10</div>
                </div>
                <div title="Спокойствие (Инвертированная тревожность)">
                  <div className="text-[9px] text-slate-400">Покой</div>
                  <div className="text-xs font-bold text-cyan-300 font-mono mt-0.5">{10 - (vector.anxiety || 3)}/10</div>
                </div>
                <div title="Витальность и Здоровье">
                  <div className="text-[9px] text-slate-400">Тело</div>
                  <div className="text-xs font-bold text-emerald-300 font-mono mt-0.5">{vector.health}/10</div>
                </div>
                <div title="Изобилие и Финансы">
                  <div className="text-[9px] text-slate-400">Поток</div>
                  <div className="text-xs font-bold text-yellow-300 font-mono mt-0.5">{vector.finance}/10</div>
                </div>
                <div title="Жизненная Энергия / Прана">
                  <div className="text-[9px] text-slate-400">Прана</div>
                  <div className="text-xs font-bold text-purple-300 font-mono mt-0.5">{vector.energy}/10</div>
                </div>
              </div>
            </div>

            {/* Telemetry Network Specs */}
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Cpu className="w-3 h-3 text-cyan-400" />
                  <span>Кластер QPU:</span>
                </span>
                <span className="text-[11px] font-mono font-bold text-slate-200">
                  Kookaburra 4.4k
                </span>
              </div>

              <div className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                <span className="text-[10px] text-slate-400 flex items-center gap-1">
                  <Globe className="w-3 h-3 text-emerald-400" />
                  <span>Пакеты поля:</span>
                </span>
                <span className="text-[11px] font-mono font-bold text-emerald-300">
                  #{syncCount} OK
                </span>
              </div>
            </div>

            {/* Live Sync Event Log */}
            <div className="mt-3">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
                  <Activity className="w-3 h-3 text-cyan-400" />
                  <span>Журнал Фазовых Синхро-Фреймов</span>
                </span>
                <span className="text-[9px] text-slate-500 font-mono">
                  Обновлено: {lastSyncTime}
                </span>
              </div>

              <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1 text-[10px] font-mono">
                {logs.map(log => (
                  <div 
                    key={log.id} 
                    className="p-1.5 rounded bg-slate-900/50 border border-slate-800/60 flex items-start justify-between gap-2"
                  >
                    <div className="text-slate-300 truncate">
                      <span className="text-cyan-400 mr-1">[{log.time}]</span>
                      <span>{log.message}</span>
                    </div>
                    <span className="text-slate-500 shrink-0 text-[9px]">
                      {log.latencyMs}ms
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Control Footer */}
            <div className="mt-3.5 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-[11px] text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoSync}
                  onChange={(e) => setAutoSync(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-cyan-400 focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5 accent-cyan-400"
                />
                <span>Авто-пульс (20 сек)</span>
              </label>

              <button
                type="button"
                id="btnForceQuantumSync"
                onClick={() => triggerSync(true)}
                disabled={syncStatus === 'syncing'}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/20 transition disabled:opacity-50 active:scale-95"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                <span>{syncStatus === 'syncing' ? 'Синхронизация...' : 'Синхронизировать (+5 ◈)'}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
