import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Flame, Droplets, Wind, Sparkles, Shield, Trophy, 
  Target, Calendar, CheckCircle2, RefreshCw, Zap, Lock
} from 'lucide-react';
import { engine } from '../quantumbless';

interface ElementCount {
  fire: number;
  water: number;
  air: number;
  earth: number;
  ether: number;
}

interface CraftedArtifact {
  id: string;
  name: string;
  icon: string;
  effect: string;
  recipe: string;
  tier: 'Rare' | 'Epic' | 'Legendary';
}

interface IntentionItem {
  id: string;
  title: string;
  deadlineDate: string;
  chargedPercent: number;
  affirmation: string;
  isManifested: boolean;
}

export const QuantumAlchemyAndAltar: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'alchemy' | 'altar'>('alchemy');

  // Alchemy Elements Storage
  const [elements, setElements] = useState<ElementCount>(() => {
    try {
      const saved = localStorage.getItem('qb_alchemy_elements');
      if (saved) return JSON.parse(saved);
    } catch { /* ignore */ }
    return { fire: 4, water: 6, air: 5, earth: 3, ether: 2 };
  });

  const [craftedArtifacts, setCraftedArtifacts] = useState<CraftedArtifact[]>([
    {
      id: 'art_1',
      name: 'Амулет Утренней Фокусировки',
      icon: '🧿',
      effect: '+25% к выносливости внимания в первой половине дня',
      recipe: '2 Огня + 1 Эфир',
      tier: 'Rare'
    }
  ]);

  const [isCrafting, setIsCrafting] = useState(false);
  const [alchemyLog, setAlchemyLog] = useState<string | null>(null);

  // Altar of Intentions State
  const [intentions, setIntentions] = useState<IntentionItem[]>([
    {
      id: 'int_1',
      title: 'Полная финансовая автономия и запуск мастер-группы',
      deadlineDate: '2026-10-01',
      chargedPercent: 65,
      affirmation: 'Я являюсь чистым проводником изобилия и приношу колоссальную ценность миру.',
      isManifested: false
    },
    {
      id: 'int_2',
      title: 'Тело в абсолютном ресурсе: HRV > 85%, сон 8 часов',
      deadlineDate: '2026-09-21',
      chargedPercent: 90,
      affirmation: 'Каждая клетка моего тела регенерирует на частоте 528 Гц.',
      isManifested: false
    }
  ]);

  const [newIntentionTitle, setNewIntentionTitle] = useState('');
  const [newAffirmation, setNewAffirmation] = useState('');

  const handleCraft = (type: 'lotus' | 'sun_seal' | 'mercury_vessel') => {
    setIsCrafting(true);
    setAlchemyLog(null);

    setTimeout(() => {
      setIsCrafting(false);
      if (type === 'lotus') {
        if (elements.water < 2 || elements.ether < 1) {
          setAlchemyLog('Недостаточно первоэлементов (нужно: 2 Воды, 1 Эфир). Завершайте дневник и дыхание!');
          return;
        }
        setElements(prev => ({ ...prev, water: prev.water - 2, ether: prev.ether - 1 }));
        setCraftedArtifacts(prev => [
          ...prev,
          {
            id: `art_${Date.now()}`,
            name: 'Кристальный Лотос Анахаты',
            icon: '🪷',
            effect: 'Снижает уровень стресса биополя на 30% во время вечерних практик',
            recipe: '2 Воды + 1 Эфир',
            tier: 'Epic'
          }
        ]);
        engine.addQuanta(50);
        setAlchemyLog('✨ Алхимический синтез успешен! Создан артефакт: «Кристальный Лотос Анахаты» (+50 ◈)');
      } else if (type === 'sun_seal') {
        if (elements.fire < 3 || elements.earth < 2) {
          setAlchemyLog('Недостаточно первоэлементов (нужно: 3 Огня, 2 Земли).');
          return;
        }
        setElements(prev => ({ ...prev, fire: prev.fire - 3, earth: prev.earth - 2 }));
        setCraftedArtifacts(prev => [
          ...prev,
          {
            id: `art_${Date.now()}`,
            name: 'Солнечная Печать Манипуры',
            icon: '🔱',
            effect: 'Удваивает ежедневный квантовый доход за непрерывный страйк',
            recipe: '3 Огня + 2 Земли',
            tier: 'Legendary'
          }
        ]);
        engine.addQuanta(80);
        setAlchemyLog('🔥 Создан легендарный артефакт: «Солнечная Печать Манипуры» (+80 ◈)!');
      }
    }, 1000);
  };

  const handleChargeIntention = (id: string) => {
    setIntentions(prev =>
      prev.map(item => {
        if (item.id === id) {
          const nextVal = Math.min(100, item.chargedPercent + 10);
          const isDone = nextVal >= 100;
          if (isDone && !item.isManifested) {
            engine.addQuanta(100);
          }
          return { ...item, chargedPercent: nextVal, isManifested: isDone };
        }
        return item;
      })
    );
  };

  const handleAddIntention = () => {
    if (!newIntentionTitle.trim()) return;
    setIntentions(prev => [
      ...prev,
      {
        id: `int_${Date.now()}`,
        title: newIntentionTitle,
        deadlineDate: '2026-11-01',
        chargedPercent: 10,
        affirmation: newAffirmation || 'Мое намерение поддержано вселенским полем изобилия.',
        isManifested: false
      }
    ]);
    setNewIntentionTitle('');
    setNewAffirmation('');
  };

  return (
    <section id="quantumAlchemySection" className="sec-pad" style={{ background: 'linear-gradient(180deg, #02060c 0%, #101c2e 50%, #030812 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>Алхимический Котёл & Алтарь Манифестации</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>5 Первоэлементов</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Синтез Артефактов & Зарядка Намерений
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Преобразуйте накопленные за практики стихии в постоянные реликвии силы и материализуйте квантовые цели на Алтаре.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex justify-center gap-3 mb-8">
          <button
            onClick={() => setActiveTab('alchemy')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
              activeTab === 'alchemy'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>⚗️ Алхимический Котёл (5 Стихий)</span>
          </button>
          <button
            onClick={() => setActiveTab('altar')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
              activeTab === 'altar'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Target className="w-4 h-4" />
            <span>🏛️ Алтарь Намерений & Манифестации</span>
          </button>
        </div>

        {/* View 1: Alchemy Cauldron */}
        {activeTab === 'alchemy' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Elements Vault */}
            <div className="lg:col-span-5 p-4 sm:p-6 rounded-2xl bg-slate-900/90 border border-amber-500/30 shadow-2xl space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <span>Первоэлементы в Вашем Поле</span>
              </h3>

              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 text-center">
                <div className="p-2 sm:p-3 rounded-xl bg-slate-950/80 border border-rose-500/30">
                  <div className="text-base sm:text-lg">🔥</div>
                  <div className="text-[10px] text-rose-300 font-bold">Огонь</div>
                  <div className="text-sm font-mono text-white font-extrabold mt-0.5">{elements.fire}</div>
                </div>
                <div className="p-2 sm:p-3 rounded-xl bg-slate-950/80 border border-cyan-500/30">
                  <div className="text-base sm:text-lg">💧</div>
                  <div className="text-[10px] text-cyan-300 font-bold">Вода</div>
                  <div className="text-sm font-mono text-white font-extrabold mt-0.5">{elements.water}</div>
                </div>
                <div className="p-2 sm:p-3 rounded-xl bg-slate-950/80 border border-sky-500/30">
                  <div className="text-base sm:text-lg">💨</div>
                  <div className="text-[10px] text-sky-300 font-bold">Воздух</div>
                  <div className="text-sm font-mono text-white font-extrabold mt-0.5">{elements.air}</div>
                </div>
                <div className="p-2 sm:p-3 rounded-xl bg-slate-950/80 border border-amber-500/30">
                  <div className="text-base sm:text-lg">🌿</div>
                  <div className="text-[10px] text-amber-300 font-bold">Земля</div>
                  <div className="text-sm font-mono text-white font-extrabold mt-0.5">{elements.earth}</div>
                </div>
                <div className="p-2 sm:p-3 rounded-xl bg-slate-950/80 border border-purple-500/30 col-span-2 sm:col-span-1">
                  <div className="text-base sm:text-lg">🌌</div>
                  <div className="text-[10px] text-purple-300 font-bold">Эфир</div>
                  <div className="text-sm font-mono text-white font-extrabold mt-0.5">{elements.ether}</div>
                </div>
              </div>

              {/* Recipes to Synthesize */}
              <div className="space-y-2.5 pt-2">
                <div className="text-xs font-bold text-slate-300">Доступные Рецепты Синтеза:</div>

                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white">🪷 Кристальный Лотос Анахаты</div>
                    <div className="text-[10px] text-slate-400">Требует: 2 Воды + 1 Эфир</div>
                  </div>
                  <button
                    onClick={() => handleCraft('lotus')}
                    disabled={isCrafting}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition disabled:opacity-50"
                  >
                    Синтезировать
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white">🔱 Солнечная Печать Манипуры</div>
                    <div className="text-[10px] text-slate-400">Требует: 3 Огня + 2 Земли</div>
                  </div>
                  <button
                    onClick={() => handleCraft('sun_seal')}
                    disabled={isCrafting}
                    className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition disabled:opacity-50"
                  >
                    Синтезировать
                  </button>
                </div>
              </div>

              {alchemyLog && (
                <div className="p-3 rounded-xl bg-indigo-950/60 border border-indigo-500/40 text-xs text-indigo-200">
                  {alchemyLog}
                </div>
              )}
            </div>

            {/* Active Artifacts Inventory */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center justify-between">
                <span>Инвентарь Активных Артефактов ({craftedArtifacts.length})</span>
                <span className="text-xs text-amber-400">Постоянные пассивные бонусы</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {craftedArtifacts.map(art => (
                  <div
                    key={art.id}
                    className="p-4 rounded-xl bg-slate-950/80 border border-amber-500/20 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{art.icon}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        art.tier === 'Legendary'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : art.tier === 'Epic'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      }`}>
                        {art.tier}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-white">{art.name}</div>
                    <p className="text-[11px] text-slate-300 leading-normal">{art.effect}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* View 2: Altar of Intentions */}
        {activeTab === 'altar' && (
          <div className="space-y-6">
            {/* New Intention Creator */}
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Положить Новое Намерение на Алтарь
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newIntentionTitle}
                  onChange={(e) => setNewIntentionTitle(e.target.value)}
                  placeholder="Формулировка цели в настоящем времени..."
                  className="px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-400"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newAffirmation}
                    onChange={(e) => setNewAffirmation(e.target.value)}
                    placeholder="Аффирмация-проводник..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    onClick={handleAddIntention}
                    className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition"
                  >
                    Положить на Алтарь
                  </button>
                </div>
              </div>
            </div>

            {/* Intentions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {intentions.map(item => (
                <div
                  key={item.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    item.isManifested
                      ? 'bg-emerald-950/40 border-emerald-500/40 shadow-emerald-500/10'
                      : 'bg-slate-900/80 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-slate-800 text-cyan-300 font-mono">
                      Дедлайн: {item.deadlineDate}
                    </span>
                    {item.isManifested ? (
                      <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" />
                        Манифестировано (+100 ◈)
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-cyan-400 font-mono">
                        Заряд: {item.chargedPercent}%
                      </span>
                    )}
                  </div>

                  <h4 className="text-sm font-bold text-white mb-2">{item.title}</h4>
                  <p className="text-xs text-slate-400 italic mb-4">«{item.affirmation}»</p>

                  <div className="space-y-3">
                    <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
                        style={{ width: `${item.chargedPercent}%` }}
                      />
                    </div>

                    {!item.isManifested && (
                      <button
                        onClick={() => handleChargeIntention(item.id)}
                        className="w-full py-2 rounded-xl bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-cyan-300 text-xs font-bold transition flex items-center justify-center gap-2 border border-cyan-500/30"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>Направить Фокус & Подзарядить (+10%)</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
