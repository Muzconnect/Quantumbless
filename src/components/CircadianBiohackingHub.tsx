import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sun, Moon, Eye, Clock, Activity, Zap, Play, 
  Pause, RotateCcw, Sparkles, CheckCircle2, Shield, Radio
} from 'lucide-react';
import { engine } from '../quantumbless';

interface DreamRecord {
  id: string;
  date: string;
  title: string;
  type: 'lucid' | 'symbolic' | 'prophetic' | 'healing';
  isRealityChecked: boolean;
  notes: string;
}

export const CircadianBiohackingHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'circadian' | 'jacobson' | 'dreams'>('circadian');

  // --- 1. Circadian Windows State ---
  const [sunlightProgress, setSunlightProgress] = useState(12); // minutes out of 15
  const [ultradianMinutes, setUltradianMinutes] = useState(74); // minutes out of 90
  const [isUltradianRunning, setIsUltradianRunning] = useState(false);
  const [panoramicGazeActive, setPanoramicGazeActive] = useState(false);

  // --- 2. Jacobson Progressive Muscle Relaxation (PMR) ---
  const muscleZones = [
    { name: 'Стопы & Икроножные мышцы', hint: 'Натяните пальцы ног на себя и сожмите икры' },
    { name: 'Бёдра & Тазовое дно', hint: 'Напрягите квадрицепсы и мышцы промежности' },
    { name: 'Пресс & Диафрагма', hint: 'Сделайте выдох и втяните живот как броню' },
    { name: 'Кисти, Бицепсы & Грудь', hint: 'Сожмите кулаки и напрягите плечевой пояс' },
    { name: 'Шея, Трапеции & Плечи', hint: 'Поднимите плечи вверх к ушам до упора' },
    { name: 'Челюсть, Глаза & Лоб', hint: 'Зажмурьтесь, сожмите зубы и наморщите лоб' }
  ];

  const [pmrZoneIndex, setPmrZoneIndex] = useState(0);
  const [pmrPhase, setPmrPhase] = useState<'idle' | 'tense' | 'relax'>('idle');
  const [pmrTimer, setPmrTimer] = useState(5);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (pmrPhase === 'tense' || pmrPhase === 'relax') {
      interval = setInterval(() => {
        setPmrTimer(prev => {
          if (prev <= 1) {
            if (pmrPhase === 'tense') {
              // Switch to relax phase (15 seconds)
              setPmrPhase('relax');
              try { engine.playTone(432, 0.4, 'sine'); } catch { /* ignore */ }
              return 15;
            } else {
              // Done with this zone
              if (pmrZoneIndex < muscleZones.length - 1) {
                setPmrZoneIndex(idx => idx + 1);
                setPmrPhase('tense');
                try { engine.playTone(528, 0.4, 'triangle'); } catch { /* ignore */ }
                return 5;
              } else {
                setPmrPhase('idle');
                engine.addQuanta(45, 'Полный протокол мышечной релаксации по Джекобсону');
                return 0;
              }
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [pmrPhase, pmrZoneIndex]);

  const startPMR = () => {
    setPmrZoneIndex(0);
    setPmrPhase('tense');
    setPmrTimer(5);
    try { engine.playTone(528, 0.4, 'triangle'); } catch { /* ignore */ }
  };

  const stopPMR = () => {
    setPmrPhase('idle');
    setPmrTimer(5);
  };

  // --- 3. Lucid Dreams & Reality Checks State ---
  const [realityCheckCount, setRealityCheckCount] = useState(4);
  const [isRealityTriggered, setIsRealityTriggered] = useState(false);
  const [dreamRecords, setDreamRecords] = useState<DreamRecord[]>([
    {
      id: 'd1',
      date: 'Сегодня, 05:40',
      title: 'Полет над кристальным каньоном и зеркальные часы',
      type: 'lucid',
      isRealityChecked: true,
      notes: 'Взглянул на ладони во сне — пальцев было 6, произошла мгновенная стабилизация осознанности.'
    },
    {
      id: 'd2',
      date: 'Вчера, 06:15',
      title: 'Встреча с наставником у золотого океана',
      type: 'prophetic',
      isRealityChecked: false,
      notes: 'Передано ключевое послание: «Действуй не из дефицита, а из избытка света».'
    }
  ]);
  const [newDreamTitle, setNewDreamTitle] = useState('');
  const [newDreamNotes, setNewDreamNotes] = useState('');
  const [newDreamType, setNewDreamType] = useState<'lucid' | 'symbolic' | 'prophetic' | 'healing'>('lucid');

  const triggerRealityCheck = () => {
    setIsRealityTriggered(true);
    setRealityCheckCount(c => c + 1);
    engine.addQuanta(10, 'Проверка реальности осознанности (Reality Check)');
    try {
      engine.playTone(852, 0.3, 'sine');
    } catch { /* ignore */ }
    setTimeout(() => setIsRealityTriggered(false), 3000);
  };

  const handleAddDream = () => {
    if (!newDreamTitle.trim()) return;
    setDreamRecords(prev => [
      {
        id: `dream_${Date.now()}`,
        date: 'Сегодня, ' + new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        title: newDreamTitle,
        type: newDreamType,
        isRealityChecked: true,
        notes: newDreamNotes || 'Зафиксированы тонкие вибрационные паттерны.'
      },
      ...prev
    ]);
    engine.addQuanta(25, 'Фиксация сновидения в Сновидческом Инкубаторе');
    setNewDreamTitle('');
    setNewDreamNotes('');
  };

  return (
    <section id="circadianBiohackingSection" className="sec-pad" style={{ background: 'linear-gradient(180deg, #030814 0%, #0c1d2e 50%, #020710 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Sun className="w-4 h-4 text-amber-400" />
            <span>Нейробиология, Циркадные Ритмы & Биохакинг</span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
            <span>Хюберман · Джекобсон · Lucid Dreaming</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Циркадный Навигатор & Соматическая Релаксация
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Оптимизация дофамина, кортизола и мелатонина по природным солнечным окнам, прогрессивный сброс мышечной брони и осознанные сны.
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-8">
          <button
            onClick={() => setActiveTab('circadian')}
            className={`w-full sm:w-auto px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              activeTab === 'circadian'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Sun className="w-4 h-4" />
            <span>☀️ Циркадные Окна & Спринты</span>
          </button>

          <button
            onClick={() => setActiveTab('jacobson')}
            className={`w-full sm:w-auto px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              activeTab === 'jacobson'
                ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-slate-950 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>🧘 Релаксация (PMR Джекобсон)</span>
          </button>

          <button
            onClick={() => setActiveTab('dreams')}
            className={`w-full sm:w-auto px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              activeTab === 'dreams'
                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>🌌 Сновидческий Инкубатор</span>
          </button>
        </div>

        {/* --- VIEW 1: CIRCADIAN WINDOWS & ULTRADIAN SPRINTS --- */}
        {activeTab === 'circadian' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Sunlight & Melatonin Windows */}
            <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-900/90 border border-amber-500/30 shadow-2xl space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-amber-400">
                  <Sun className="w-5 h-5" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Утреннее Солнечное Окно (Люкс-Сетчатка)
                  </h3>
                </div>
                <span className="text-xs font-mono text-amber-400 font-bold">10 000+ Люкс</span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Попадание естественных фотонов в ганглионарные клетки сетчатки в первые 60 минут после пробуждения калибрует супрахиазматическое ядро, запуская таймер выработки вечернего мелатонина ровно через 14-16 часов.
              </p>

              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Прогресс пребывания на свету:</span>
                  <span className="text-amber-300 font-mono font-bold">{sunlightProgress} / 15 минут</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                  <div 
                    className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full transition-all duration-500"
                    style={{ width: `${(sunlightProgress / 15) * 100}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = Math.min(15, sunlightProgress + 3);
                    setSunlightProgress(next);
                    if (next === 15) engine.addQuanta(30, 'Завершение утреннего солнечного окна');
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition"
                >
                  +3 мин утреннего света
                </button>
                <button
                  type="button"
                  onClick={() => setSunlightProgress(0)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Сброс
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1 text-xs">
                <div className="text-[10px] text-sky-400 font-bold uppercase tracking-wider">Вечерний детокс синего спектра:</div>
                <div className="text-slate-300">Окно мелатонина начнется в <strong>21:30</strong>. Рекомендуется перевести экраны в режим 1800K и приглушить потолочный свет.</div>
              </div>
            </div>

            {/* 90-Min Ultradian Sprint & Panoramic Vision */}
            <div className="lg:col-span-6 p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-cyan-400">
                  <Clock className="w-5 h-5" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    90-минутный Ультрадианный Спринт
                  </h3>
                </div>
                <span className="text-xs font-mono text-cyan-300 font-bold">BRAC Цикл</span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Мозг функционирует пиками по 90 минут наивысшей когнитивной плотности. Завершение спринта требует 10 минут панорамного взгляда для снятия микро-спазмов цилиарной мышцы глаз.
              </p>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center space-y-2">
                <div className="text-3xl font-black text-white font-mono">
                  {ultradianMinutes} : 00
                </div>
                <div className="text-xs text-slate-400">До перехода в фазу декомпрессии</div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-xs text-slate-300">
                    <strong>Панорамный взгляд (Panoramic Gaze):</strong>
                    <div className="text-[11px] text-slate-400">Расфокусируйте взгляд на горизонт, замечая периферическое зрение</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPanoramicGazeActive(!panoramicGazeActive);
                      if (!panoramicGazeActive) engine.addQuanta(15, '10-минутный панорамный сброс стресса глаз');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      panoramicGazeActive
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                    }`}
                  >
                    {panoramicGazeActive ? 'Активно' : 'Начать'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- VIEW 2: JACOBSON PMR EXERCISE --- */}
        {activeTab === 'jacobson' && (
          <div className="max-w-3xl mx-auto p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950 border border-cyan-500/40 text-cyan-300 text-xs font-bold">
                <span>Протокол Эдмунда Джекобсона</span>
              </div>
              <h3 className="text-xl font-bold text-white">Прогрессивный Сброс Мышечной Брони</h3>
              <p className="text-xs text-slate-300 max-w-lg mx-auto">
                Через контраст предельного изометрического напряжения (5 сек) и мгновенного сброса (15 сек) парасимпатическая система принудительно обнуляет тонус блуждающего нерва.
              </p>
            </div>

            {/* Visual Zone Display */}
            <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-4">
              <div className="text-xs font-mono text-cyan-400 font-bold">
                Зона {pmrZoneIndex + 1} из {muscleZones.length}:
              </div>
              <div className="text-2xl font-black text-white">
                {muscleZones[pmrZoneIndex].name}
              </div>
              <p className="text-xs text-slate-400 italic">
                {muscleZones[pmrZoneIndex].hint}
              </p>

              {/* Timer Dial */}
              <div className="py-4">
                <div className={`text-6xl font-black font-mono transition-colors ${
                  pmrPhase === 'tense' ? 'text-rose-400 animate-pulse' : pmrPhase === 'relax' ? 'text-emerald-400' : 'text-slate-600'
                }`}>
                  {pmrTimer}s
                </div>
                <div className="text-xs uppercase font-bold tracking-widest mt-2">
                  {pmrPhase === 'tense' ? (
                    <span className="text-rose-400">🔥 ПРЕДЕЛЬНОЕ НАПРЯЖЕНИЕ (5 СЕК)</span>
                  ) : pmrPhase === 'relax' ? (
                    <span className="text-emerald-400">🌊 ПОЛНЫЙ СБРОС И РАССЛАБЛЕНИЕ (15 СЕК)</span>
                  ) : (
                    <span className="text-slate-500">ОЖИДАНИЕ СТАРТА</span>
                  )}
                </div>
              </div>

              {/* Control Buttons */}
              <div className="flex justify-center gap-3">
                {pmrPhase === 'idle' ? (
                  <button
                    type="button"
                    onClick={startPMR}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 hover:opacity-90 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20"
                  >
                    <Play className="w-4 h-4" />
                    <span>Запустить Протокол Джекобсона (+45 ◈)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopPMR}
                    className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs flex items-center gap-2"
                  >
                    <Pause className="w-4 h-4" />
                    <span>Приостановить</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- VIEW 3: LUCID DREAMS & REALITY CHECKS --- */}
        {activeTab === 'dreams' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Reality Check Trigger & Journal */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/90 border border-purple-500/30 shadow-2xl space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-purple-400">
                  <Eye className="w-5 h-5" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Reality Check: «Сплю ли я сейчас?»
                  </h3>
                </div>
                <span className="text-xs font-mono text-purple-300 font-bold">
                  {realityCheckCount} раз(а) сегодня
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Закрепление рефлекса критической осознанности днем переносится в фазу REM (быстрого сна), мгновенно превращая обычный сон в осознанное сновидение (Lucid Dream).
              </p>

              <button
                type="button"
                onClick={triggerRealityCheck}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-purple-500/30 flex items-center justify-center gap-2 transition"
              >
                <Sparkles className="w-4 h-4" />
                <span>Выполнить Проверку Реальности (+10 ◈)</span>
              </button>

              {isRealityTriggered && (
                <div className="p-3.5 rounded-xl bg-purple-950/60 border border-purple-500/50 text-xs text-purple-200 text-center animate-in fade-in">
                  ✨ Взгляните на свои ладони, пересчитайте пальцы и задайте себе вопрос: «Как я сюда попал?». Вы в ясном сознании.
                </div>
              )}

              {/* Add Dream Input */}
              <div className="pt-3 border-t border-slate-800 space-y-3">
                <div className="text-xs font-bold text-white uppercase tracking-wider">
                  Записать утренний сон:
                </div>
                <input
                  type="text"
                  value={newDreamTitle}
                  onChange={(e) => setNewDreamTitle(e.target.value)}
                  placeholder="Заголовок сна или ключевой образ..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-purple-400"
                />
                <div className="flex gap-2">
                  <select
                    value={newDreamType}
                    onChange={(e) => setNewDreamType(e.target.value as any)}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200"
                  >
                    <option value="lucid">Осознанный (Lucid)</option>
                    <option value="symbolic">Символический</option>
                    <option value="prophetic">Вещий / Резонансный</option>
                    <option value="healing">Исцеляющий</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleAddDream}
                    className="flex-1 py-2 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-bold text-xs transition"
                  >
                    Сохранить (+25 ◈)
                  </button>
                </div>
              </div>
            </div>

            {/* Dreams Log */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center justify-between">
                <span>Журнал Сновидческого Поля ({dreamRecords.length})</span>
                <span className="text-xs text-purple-400">REM Theta Active</span>
              </h3>

              <div className="space-y-3">
                {dreamRecords.map(dream => (
                  <div
                    key={dream.id}
                    className="p-4 rounded-xl bg-slate-950/80 border border-purple-500/20 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{dream.title}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold uppercase">
                        {dream.type}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">{dream.date}</div>
                    <p className="text-xs text-slate-300 leading-relaxed italic">
                      «{dream.notes}»
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
