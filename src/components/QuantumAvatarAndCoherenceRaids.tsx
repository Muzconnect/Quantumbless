import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, Globe, ShoppingBag, Shield, Zap, 
  RotateCw, CheckCircle2, Lock, Flame, Heart, Radio
} from 'lucide-react';
import { engine } from '../quantumbless';

interface RaidItem {
  id: string;
  name: string;
  targetQuanta: number;
  currentQuanta: number;
  participants: number;
  timeLeft: string;
  blessingReward: string;
}

interface ArsenalItem {
  id: string;
  title: string;
  category: 'audio' | 'aura' | 'protocol';
  priceQuanta: number;
  description: string;
  isUnlocked: boolean;
}

export const QuantumAvatarAndCoherenceRaids: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'crystal' | 'raid' | 'arsenal'>('crystal');

  // --- 1. Soul Crystal State ---
  const [crystalPurity, setCrystalPurity] = useState(88);
  const [rotationSpeed, setRotationSpeed] = useState(1);
  const [isCleansing, setIsCleansing] = useState(false);

  const cleanseCrystal = () => {
    setIsCleansing(true);
    try {
      engine.playTone(528, 0.5, 'sine');
      engine.triggerQuantumFlash();
    } catch { /* ignore */ }

    setTimeout(() => {
      setCrystalPurity(prev => Math.min(100, prev + 5));
      setIsCleansing(false);
      engine.addQuanta(20, 'Очищение граней Кристалла Души тоном Сольфеджио 528 Гц');
    }, 1200);
  };

  // --- 2. Global Coherence Raid State ---
  const [raid, setRaid] = useState<RaidItem>({
    id: 'raid_planetary_healing',
    name: 'Всемирный Рейд Гармонизации Ноосферы (Синхрон 7.83 Гц)',
    targetQuanta: 500000,
    currentQuanta: 389420,
    participants: 12430,
    timeLeft: '14ч : 22м',
    blessingReward: 'Золотой ореол когерентности + Разблокировка Звукового Альбома 963 Гц'
  });
  const [userRaidContribution, setUserRaidContribution] = useState(250);

  const contributeToRaid = () => {
    const contribution = 50;
    setRaid(prev => ({
      ...prev,
      currentQuanta: Math.min(prev.targetQuanta, prev.currentQuanta + contribution),
      participants: prev.participants + 1
    }));
    setUserRaidContribution(c => c + contribution);
    engine.addQuanta(15, 'Вклад в Глобальный Рейд Когерентности');
    try {
      engine.playTone(639, 0.35, 'triangle');
    } catch { /* ignore */ }
  };

  // --- 3. Quantum Arsenal Items ---
  const [arsenal, setArsenal] = useState<ArsenalItem[]>([
    {
      id: 'arsenal_audio_963',
      title: 'Аудио-Ландшафт «Сверхновая 963 Гц»',
      category: 'audio',
      priceQuanta: 120,
      description: 'Гармонический волновой каскад для активации шишковидной железы и сахасрары.',
      isUnlocked: false
    },
    {
      id: 'arsenal_aura_neon',
      title: 'Визуальная Аура «Неоновый Эфир»',
      category: 'aura',
      priceQuanta: 200,
      description: 'Люминесцентное неоново-бирюзовое свечение квантового аватара в общем поле.',
      isUnlocked: true
    },
    {
      id: 'arsenal_protocol_delta',
      title: 'Протокол «Дельта-Инкубация Сна»',
      category: 'protocol',
      priceQuanta: 150,
      description: 'Специальный 4-ступенчатый вечерний скрипт программирования бессознательного.',
      isUnlocked: false
    },
    {
      id: 'arsenal_eternal_fire',
      title: 'Артефакт «Вечный Огонь Присутствия»',
      category: 'protocol',
      priceQuanta: 300,
      description: 'Пассивный бонус: +15% к генерации квантов при выполнении утренних практик.',
      isUnlocked: false
    }
  ]);

  const buyItem = (item: ArsenalItem) => {
    if (item.isUnlocked) return;
    if (engine.state.quanta < item.priceQuanta) {
      alert(`Недостаточно квантов для покупки. Требуется: ${item.priceQuanta} ◈ (У вас: ${engine.state.quanta} ◈)`);
      return;
    }

    engine.state.quanta -= item.priceQuanta;
    engine.saveState();
    setArsenal(prev => prev.map(i => i.id === item.id ? { ...i, isUnlocked: true } : i));
    try {
      engine.playTone(852, 0.4, 'sine');
      engine.triggerQuantumFlash();
    } catch { /* ignore */ }
  };

  const progressPercent = Math.round((raid.currentQuanta / raid.targetQuanta) * 100);

  return (
    <section id="quantumAvatarSection" className="sec-pad" style={{ background: 'linear-gradient(180deg, #020712 0%, #0d1b32 50%, #030713 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>Геймификация Осознанности & Эволюция Аватара</span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
            <span>Кристалл Души · Мировые Рейды · Арсенал</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Квантовый Кристалл Души & Рейды Света
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Очищение граней сакрального аватара регулярной практикой, участие в глобальных синхро-медитациях и обмен квантов в арсенале состояний.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-8">
          <button
            onClick={() => setActiveTab('crystal')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
              activeTab === 'crystal'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>💎 Квантовый Кристалл Души</span>
          </button>

          <button
            onClick={() => setActiveTab('raid')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
              activeTab === 'raid'
                ? 'bg-gradient-to-r from-cyan-500 to-sky-600 text-slate-950 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>🌍 Мировые Рейды Света (Global Coherence)</span>
          </button>

          <button
            onClick={() => setActiveTab('arsenal')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
              activeTab === 'arsenal'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>⚡ Квантовый Арсенал Состояний</span>
          </button>
        </div>

        {/* --- VIEW 1: SOUL CRYSTAL AVATAR --- */}
        {activeTab === 'crystal' && (
          <div className="max-w-4xl mx-auto p-6 rounded-2xl bg-slate-900/90 border border-emerald-500/30 shadow-2xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Сакральный Октаэдр Души (Меркаба)</h3>
                <p className="text-xs text-slate-400">Грани полируются чистотой помыслов, дыханием и дневником</p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-950/60 px-3 py-1 rounded-xl border border-emerald-500/30">
                  Чистота Граней: {crystalPurity}%
                </span>
              </div>
            </div>

            {/* Geometric SVG Crystal Canvas */}
            <div className="relative h-64 sm:h-80 w-full flex items-center justify-center rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden">
              {/* Radiant Aura Glow */}
              <div 
                className="absolute w-48 h-48 rounded-full bg-emerald-500/15 blur-3xl"
                style={{ transform: `scale(${crystalPurity / 80})` }}
              />

              {/* Rotating Octahedron Wireframe */}
              <motion.svg
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 25 / rotationSpeed, ease: 'linear' }}
                viewBox="0 0 200 200"
                className="w-48 h-48 sm:w-60 sm:h-60 drop-shadow-[0_0_20px_rgba(52,211,153,0.4)]"
              >
                {/* Upper Pyramid */}
                <polygon points="100,20 40,100 100,120" fill="rgba(16, 185, 129, 0.25)" stroke="#34d399" strokeWidth="1.5" />
                <polygon points="100,20 160,100 100,120" fill="rgba(5, 150, 105, 0.35)" stroke="#6ee7b7" strokeWidth="1.5" />
                {/* Lower Pyramid */}
                <polygon points="100,180 40,100 100,120" fill="rgba(4, 120, 87, 0.3)" stroke="#10b981" strokeWidth="1.5" />
                <polygon points="100,180 160,100 100,120" fill="rgba(6, 95, 70, 0.4)" stroke="#059669" strokeWidth="1.5" />
                {/* Inner Core Energy */}
                <circle cx="100" cy="100" r="12" fill="#a7f3d0" className="animate-pulse" />
              </motion.svg>
            </div>

            {/* Crystal Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span>Скорость вращения поля:</span>
                <button
                  onClick={() => setRotationSpeed(s => s === 1 ? 2 : s === 2 ? 3 : 1)}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 font-mono font-bold"
                >
                  {rotationSpeed}x
                </button>
              </div>

              <button
                type="button"
                onClick={cleanseCrystal}
                disabled={isCleansing}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg flex items-center gap-2 transition disabled:opacity-50"
              >
                <RotateCw className={`w-4 h-4 ${isCleansing ? 'animate-spin' : ''}`} />
                <span>{isCleansing ? 'Очищение 528 Гц...' : 'Очистить Грани Звуком 528 Гц (+20 ◈)'}</span>
              </button>
            </div>
          </div>
        )}

        {/* --- VIEW 2: GLOBAL COHERENCE RAIDS --- */}
        {activeTab === 'raid' && (
          <div className="max-w-4xl mx-auto p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-mono text-cyan-400 font-bold uppercase flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 animate-pulse" />
                  <span>Активный Мировой Рейд Света</span>
                </span>
                <h3 className="text-xl font-bold text-white mt-1">{raid.name}</h3>
              </div>

              <div className="text-right">
                <div className="text-xs text-slate-400">До закрытия портала:</div>
                <div className="text-sm font-mono font-bold text-cyan-300">{raid.timeLeft}</div>
              </div>
            </div>

            {/* Global Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-300">
                  Собрано: <strong className="text-cyan-300">{raid.currentQuanta.toLocaleString()} ◈</strong>
                </span>
                <span className="text-slate-400">
                  Цель: {raid.targetQuanta.toLocaleString()} ◈ ({progressPercent}%)
                </span>
              </div>

              <div className="w-full h-4 rounded-full bg-slate-950 overflow-hidden border border-slate-800 p-0.5">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 via-emerald-400 to-teal-400 rounded-full transition-all duration-700 shadow-[0_0_12px_#38bdf8]"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase">Участников в поле:</div>
                <div className="text-base font-black text-white font-mono mt-0.5">{raid.participants.toLocaleString()} чел.</div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase">Ваш личный вклад:</div>
                <div className="text-base font-black text-emerald-400 font-mono mt-0.5">{userRaidContribution} ◈</div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase">Коллективная Награда:</div>
                <div className="text-[11px] text-cyan-200 mt-0.5 font-medium">{raid.blessingReward}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={contributeToRaid}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 transition"
            >
              <Zap className="w-4 h-4" />
              <span>Направить Энергию Сердца в Рейд (+50 ◈)</span>
            </button>
          </div>
        )}

        {/* --- VIEW 3: QUANTUM ARSENAL (MARKETPLACE) --- */}
        {activeTab === 'arsenal' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-xs text-slate-300">
                Ваш доступный баланс квантов: <strong className="text-cyan-300 font-mono">{engine.state.quanta} ◈</strong>
              </span>
              <span className="text-xs text-amber-400 font-medium">Квантовый Арсенал Состояний</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {arsenal.map(item => (
                <div
                  key={item.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    item.isUnlocked
                      ? 'bg-slate-900/90 border-emerald-500/40'
                      : 'bg-slate-900/70 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-bold text-white">{item.title}</h4>
                    <span className="text-xs font-mono font-bold text-amber-400">
                      {item.priceQuanta} ◈
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 mb-4 leading-relaxed">
                    {item.description}
                  </p>

                  <button
                    type="button"
                    onClick={() => buyItem(item)}
                    disabled={item.isUnlocked}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                      item.isUnlocked
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                    }`}
                  >
                    {item.isUnlocked ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Разблокировано & Активно</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>Активировать за {item.priceQuanta} ◈</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
