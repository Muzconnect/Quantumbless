import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Compass, Moon, Sun, Shield, 
  Layers, ChevronRight, CheckCircle2, Star, Info, Flame
} from 'lucide-react';
import { engine } from '../quantumbless';

// Human Design Center definition
interface HdCenter {
  id: string;
  name: string;
  isDefined: boolean;
  theme: string;
  notSelfTrap: string;
}

// Enneagram Type
interface EnneagramType {
  number: number;
  name: string;
  coreFear: string;
  coreDesire: string;
  integration: number; // growth
  disintegration: number; // stress
  virtue: string;
}

// Wheel of the Year Sabbat
interface WheelSabbat {
  name: string;
  approxDate: string;
  element: string;
  meaning: string;
  ritualFocus: string;
  isCurrent: boolean;
}

export const SacredTypologyNexus: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'hd' | 'enneagram' | 'lunar'>('hd');

  // --- 1. Human Design State ---
  const [hdType, setHdType] = useState('Манифестирующий Генератор');
  const [hdProfile, setHdProfile] = useState('5/1 (Еретик / Исследователь)');
  const [hdAuthority, setHdAuthority] = useState('Сакральный Отклик (Угу / Не-а)');
  const [centers, setCenters] = useState<HdCenter[]>([
    { id: 'head', name: 'Теменной (Вдохновение)', isDefined: false, theme: 'Прием ментального давления', notSelfTrap: 'Попытки думать над тем, что не имеет значения' },
    { id: 'ajna', name: 'Аджна (Концептуализация)', isDefined: true, theme: 'Фиксированный способ мышления', notSelfTrap: 'Попытка казаться уверенным в своих идеях' },
    { id: 'throat', name: 'Горловой (Манифестация)', isDefined: true, theme: 'Голос, действия и метаболизм', notSelfTrap: 'Попытки инициировать разговор без приглашения' },
    { id: 'g_center', name: 'Джи-Центр (Любовь & Направление)', isDefined: true, theme: 'Ясный компас идентичности', notSelfTrap: 'Поиск любви и направления вовне' },
    { id: 'ego', name: 'Эго / Сердечный (Сила Воли)', isDefined: false, theme: 'Материальное выживание', notSelfTrap: 'Попытка что-то доказать себе или миру' },
    { id: 'sacral', name: 'Сакрал (Жизненная Сила)', isDefined: true, theme: 'Генераторная энергия созидания', notSelfTrap: 'Неспособность вовремя сказать «стоп» работе' },
    { id: 'spleen', name: 'Селезенка (Интуиция & Иммунитет)', isDefined: true, theme: 'Спонтанное телохранение', notSelfTrap: 'Удержание того, что уже отжило' },
    { id: 'solar', name: 'Солнечное Сплетение (Эмоции)', isDefined: false, theme: 'Эмоциональная волна & Эмпатия', notSelfTrap: 'Избегание конфронтации и правды' },
    { id: 'root', name: 'Корневой (Давление & Адреналин)', isDefined: true, theme: 'Драйв преодоления стресса', notSelfTrap: 'Спешка освободиться от давления' }
  ]);
  const [selectedCenter, setSelectedCenter] = useState<HdCenter>(centers[5]); // Sacral default

  // --- 2. Enneagram State ---
  const enneagramTypes: EnneagramType[] = [
    { number: 1, name: 'Перфекционист (Реформатор)', coreFear: 'Быть испорченным или порочным', coreDesire: 'Быть целостным и справедливым', integration: 7, disintegration: 4, virtue: 'Безмятежность' },
    { number: 2, name: 'Помощник (Даритель)', coreFear: 'Быть ненужным и отверженным', coreDesire: 'Быть любимым и принятым', integration: 4, disintegration: 8, virtue: 'Смирение' },
    { number: 3, name: 'Достигатель (Образец)', coreFear: 'Быть несостоятельным или бесталанным', coreDesire: 'Быть ценным и признанным', integration: 6, disintegration: 9, virtue: 'Аутентичность' },
    { number: 4, name: 'Индивидуалист (Романтик)', coreFear: 'Не иметь уникальности и самости', coreDesire: 'Найти себя и свое истинное значение', integration: 1, disintegration: 2, virtue: 'Эквилибриум' },
    { number: 5, name: 'Наблюдатель (Мыслитель)', coreFear: 'Оказаться беспомощным или опустошенным', coreDesire: 'Обрести компетентность и знание', integration: 8, disintegration: 7, virtue: 'Непривязанность' },
    { number: 6, name: 'Лоялист (Скептик)', coreFear: 'Остаться без опоры и руководства', coreDesire: 'Обрести надежную безопасность', integration: 9, disintegration: 3, virtue: 'Мужество' },
    { number: 7, name: 'Энтузиаст (Авантюрист)', coreFear: 'Быть лишенным радости или страдать', coreDesire: 'Оставаться свободным и счастливым', integration: 5, disintegration: 1, virtue: 'Трезвость ума' },
    { number: 8, name: 'Босс (Защитник)', coreFear: 'Быть уязвимым или под контролем', coreDesire: 'Защитить себя и определять судьбу', integration: 2, disintegration: 5, virtue: 'Невинность' },
    { number: 9, name: 'Миротворец (Посредник)', coreFear: 'Утратить связь и гармонию', coreDesire: 'Сохранить внутренний покой', integration: 3, disintegration: 6, virtue: 'Истинное действие' }
  ];
  const [selectedEnnea, setSelectedEnnea] = useState<EnneagramType>(enneagramTypes[2]); // Type 3 default

  // --- 3. Lunar & Wheel of the Year State ---
  const sabbats: WheelSabbat[] = [
    { name: 'Остара (Весеннее Равноденствие)', approxDate: '20–22 марта', element: 'Воздух', meaning: 'Баланс света и тьмы, пробуждение семян намерения', ritualFocus: 'Закладка новых проектов на Алтарь', isCurrent: false },
    { name: 'Бельтайн (Огни Расцвета)', approxDate: '30 апреля – 1 мая', element: 'Огонь', meaning: 'Праздник плодородия, страсти и раскрытия чакр', ritualFocus: 'Пранаяма огня и зарядка кристаллов', isCurrent: false },
    { name: 'Лита (Летнее Солнцестояние)', approxDate: '20–22 июня', element: 'Огонь & Солнце', meaning: 'Пик солнечной силы, триумф витальности', ritualFocus: 'Благодарение за первые плоды и дары поля', isCurrent: false },
    { name: 'Лугнасад / Ламмас (Первый Урожай)', approxDate: '1–2 августа', element: 'Земля', meaning: 'Сбор первых плодов, благодарность за хлеб', ritualFocus: 'Фиксация финансовых квантовых побед', isCurrent: false },
    { name: 'Мабон (Осеннее Равноденствие)', approxDate: '21–23 сентября', element: 'Вода', meaning: 'Второе равноденствие, сбор плодов, заземление', ritualFocus: 'Медитация гармонизации инь и ян', isCurrent: true },
    { name: 'Самайн (Врата Предков)', approxDate: '31 октября – 1 ноября', element: 'Эфир', meaning: 'Истончение завесы между мирами, почитание предков', ritualFocus: 'Ритуал очищения кармических долгов', isCurrent: false },
    { name: 'Йоль (Зимнее Солнцестояние)', approxDate: '21–22 декабря', element: 'Земля & Свет', meaning: 'Рождение нового солнца в самой темной ночи', ritualFocus: 'Зажжение внутренней свечи духа', isCurrent: false },
    { name: 'Имболк (Праздник Первых Огней)', approxDate: '1–2 февраля', element: 'Белый Огонь', meaning: 'Первые признаки весны, очищение талой водой', ritualFocus: 'Голосовые мантры очищения пространства', isCurrent: false }
  ];

  const handleCenterClick = (c: HdCenter) => {
    setSelectedCenter(c);
    try { engine.playTone(528, 0.25, 'sine'); } catch { /* ignore */ }
  };

  const handleEnneaClick = (eType: EnneagramType) => {
    setSelectedEnnea(eType);
    try { engine.playTone(639, 0.25, 'sine'); } catch { /* ignore */ }
  };

  return (
    <section id="sacredTypologySection" className="sec-pad" style={{ background: 'linear-gradient(180deg, #020611 0%, #0c182c 50%, #030814 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Compass className="w-4 h-4 text-cyan-400" />
            <span>Сакральная Типология & Системы Самопознания</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>Дизайн Человека · Эннеаграмма · Колесо Года</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Интерактивный Бодиграф & Квантовая Эннеаграмма
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Определение уникальной энергетической механики: центры дифференциации, векторы интеграции сущности и лунно-солнечные циклы силы.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-8">
          <button
            onClick={() => setActiveTab('hd')}
            className={`w-full sm:w-auto px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              activeTab === 'hd'
                ? 'bg-gradient-to-r from-cyan-500 to-sky-600 text-slate-950 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>🧬 Бодиграф Human Design</span>
          </button>

          <button
            onClick={() => setActiveTab('enneagram')}
            className={`w-full sm:w-auto px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              activeTab === 'enneagram'
                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>⚛️ Квантовая Эннеаграмма</span>
          </button>

          <button
            onClick={() => setActiveTab('lunar')}
            className={`w-full sm:w-auto px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              activeTab === 'lunar'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>🌕 Лунные Стоянки & Колесо Года</span>
          </button>
        </div>

        {/* --- VIEW 1: HUMAN DESIGN BODYGRAPH --- */}
        {activeTab === 'hd' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* 9 Centers Grid Layout */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-bold text-white">9 Центров Дифференциации</h3>
                  <p className="text-xs text-slate-400">Нажмите на центр для просмотра механики и ложного Я</p>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="flex items-center gap-1 text-emerald-400">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Определен
                  </span>
                  <span className="flex items-center gap-1 text-slate-400 ml-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-700"></span> Открыт
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {centers.map(center => (
                  <button
                    key={center.id}
                    onClick={() => handleCenterClick(center)}
                    className={`p-3 rounded-xl text-left border transition-all ${
                      selectedCenter.id === center.id
                        ? 'border-cyan-400 bg-cyan-950/60 shadow-lg shadow-cyan-950/50'
                        : center.isDefined
                        ? 'bg-slate-950/90 border-emerald-500/40 hover:border-emerald-500/70'
                        : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] font-bold text-white truncate">{center.name.split(' ')[0]}</span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                        center.isDefined ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {center.isDefined ? 'Определен' : 'Открыт'}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">{center.theme}</div>
                  </button>
                ))}
              </div>

              {/* Core Parameters Summary */}
              <div className="mt-4 pt-4 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-cyan-400 font-bold uppercase">Тип Ауры:</div>
                  <div className="text-white font-bold mt-0.5">{hdType}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-emerald-400 font-bold uppercase">Профиль:</div>
                  <div className="text-white font-bold mt-0.5">{hdProfile}</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] text-amber-400 font-bold uppercase">Внутренний Авторитет:</div>
                  <div className="text-white font-bold mt-0.5">{hdAuthority}</div>
                </div>
              </div>
            </div>

            {/* Selected Center Deep Dive */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-cyan-400 font-bold uppercase">Анализ Центра</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase ${
                  selectedCenter.isDefined ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-400'
                }`}>
                  {selectedCenter.isDefined ? 'Фиксированная Энергия' : 'Приёмник Обуславливания'}
                </span>
              </div>

              <h3 className="text-lg font-extrabold text-white">{selectedCenter.name}</h3>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800">
                  <div className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider mb-1">
                    Тема Центра:
                  </div>
                  <div className="text-slate-200">{selectedCenter.theme}</div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-rose-500/30">
                  <div className="text-[10px] font-bold text-rose-400 uppercase tracking-wider mb-1">
                    Ловушка Ложного Я (Not-Self Theme):
                  </div>
                  <div className="text-slate-200 font-medium">{selectedCenter.notSelfTrap}</div>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30">
                  <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-1">
                    Ключ к Растождествлению:
                  </div>
                  <div className="text-slate-200">
                    {selectedCenter.isDefined 
                      ? 'Опирайтесь на эту постоянную энергию как на внутренний маяк, не требующий внешнего подтверждения.'
                      : 'Наблюдайте входящие эмоции и чужие мысли как проплывающие облака. Это не ваше — вы мудрый свидетель.'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  engine.addQuanta(15, `Осознание механики центра: ${selectedCenter.name}`);
                }}
                className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition"
              >
                Закрепить осознанность центра (+15 ◈)
              </button>
            </div>
          </div>
        )}

        {/* --- VIEW 2: ENNEAGRAM OF QUANTUM ESSENCES --- */}
        {activeTab === 'enneagram' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* 9 Types Dial */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-purple-500/30 shadow-2xl space-y-4">
              <h3 className="text-base font-bold text-white mb-2">9 Векторов Сущности Эннеаграммы</h3>
              
              <div className="grid grid-cols-3 gap-2.5">
                {enneagramTypes.map(t => (
                  <button
                    key={t.number}
                    onClick={() => handleEnneaClick(t)}
                    className={`p-3 rounded-xl text-left border transition-all ${
                      selectedEnnea.number === t.number
                        ? 'bg-purple-950/70 border-purple-400 shadow-lg shadow-purple-950/50'
                        : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 font-bold text-xs flex items-center justify-center font-mono">
                        {t.number}
                      </span>
                      <span className="text-[11px] font-bold text-white truncate">{t.name.split(' ')[0]}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">Добродетель: {t.virtue}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Type Dynamics */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/90 border border-purple-500/30 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-purple-400 font-bold">Тип {selectedEnnea.number}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold">
                  {selectedEnnea.virtue}
                </span>
              </div>

              <h3 className="text-lg font-black text-white">{selectedEnnea.name}</h3>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-rose-400 font-bold uppercase">Базовый Страх:</span>
                  <div className="text-slate-200 mt-0.5">{selectedEnnea.coreFear}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-emerald-400 font-bold uppercase">Глубинное Желание:</span>
                  <div className="text-slate-200 mt-0.5">{selectedEnnea.coreDesire}</div>
                </div>

                {/* Growth & Stress Arrows */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
                    <span className="text-[10px] text-emerald-400 font-bold uppercase">Стрела Роста (в ресурсе):</span>
                    <div className="text-white font-bold mt-1">→ Тип {selectedEnnea.integration}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/30">
                    <span className="text-[10px] text-rose-400 font-bold uppercase">Стрела Стресса:</span>
                    <div className="text-white font-bold mt-1">→ Тип {selectedEnnea.disintegration}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- VIEW 3: LUNAR STATIONS & WHEEL OF THE YEAR --- */}
        {activeTab === 'lunar' && (
          <div className="space-y-6">
            {/* Current Moon Phase Card */}
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-amber-500/30 shadow-2xl flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 text-3xl">
                  🌔
                </div>
                <div>
                  <div className="text-xs font-mono text-amber-400 uppercase tracking-wider font-bold">
                    Текущая Лунная Фаза & Стоянка
                  </div>
                  <h3 className="text-xl font-bold text-white">Растущая Луна (11-й Лунный День · Экадаши)</h3>
                  <div className="text-xs text-slate-400 mt-0.5">Накшатра: Рохини (Свет изобилия и созидания)</div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs font-mono text-emerald-400 font-bold">Освещенность диска: 84%</div>
                <div className="text-[11px] text-slate-400">Пик Полнолуния через 3 дня</div>
              </div>
            </div>

            {/* Wheel of the Year 8 Sabbats */}
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sun className="w-5 h-5 text-amber-400" />
                  <span>8 Сакральных Точек Колеса Года</span>
                </h3>
                <span className="text-xs text-amber-400 font-mono">Цикл Вечного Возвращения</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {sabbats.map(sabbat => (
                  <div
                    key={sabbat.name}
                    className={`p-4 rounded-xl border transition-all ${
                      sabbat.isCurrent
                        ? 'bg-amber-950/60 border-amber-400 shadow-lg shadow-amber-950/40'
                        : 'bg-slate-950/70 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white">{sabbat.name.split(' ')[0]}</span>
                      {sabbat.isCurrent && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-bold uppercase">
                          СЕЙЧАС
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-amber-300 font-mono mb-2">{sabbat.approxDate}</div>
                    <div className="text-[11px] text-slate-300 mb-2 leading-tight">{sabbat.meaning}</div>
                    <div className="text-[10px] text-emerald-400 font-semibold pt-1 border-t border-slate-800">
                      Алтарный фокус: {sabbat.ritualFocus}
                    </div>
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
