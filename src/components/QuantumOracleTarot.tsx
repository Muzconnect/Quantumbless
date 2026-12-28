import React, { useState, useEffect } from 'react';
import { 
  Sparkles, Compass, Eye, RotateCw, ShieldCheck, 
  Volume2, Check, Star, RefreshCw, Zap, Award
} from 'lucide-react';
import { engine } from '../quantumbless';

export interface OracleCard {
  id: string;
  name: string;
  subtitle: string;
  hz: number;
  archetype: string;
  symbol: string;
  color: string;
  cosmicMessage: string;
  quantumPractice: string;
  affirmation: string;
}

const ORACLE_DECK: OracleCard[] = [
  {
    id: 'card_1',
    name: 'Сингулярность Истока',
    subtitle: 'Частота 432 Гц · Заземление Поля',
    hz: 432,
    archetype: 'Первичный Порядок',
    symbol: '🌌',
    color: '#38bdf8',
    cosmicMessage: 'Вселенная возвращает вас в точку абсолютного соматического покоя. Шум внешнего мира рассеивается.',
    quantumPractice: '5 минут когерентного дыхания 0.1 Гц с фиксацией внимания в центре груди.',
    affirmation: 'Я нахожусь в абсолютном согласии с природным ритмом Вселенной.'
  },
  {
    id: 'card_2',
    name: 'Матрица Трансформации',
    subtitle: 'Частота 528 Гц · ДНК Света',
    hz: 528,
    archetype: 'Квантовое Чудо',
    symbol: '✨',
    color: '#10b981',
    cosmicMessage: 'Старые паттерны сопротивления растворяются. Происходит спонтанная материализация намерения.',
    quantumPractice: 'Зафиксируйте одну благодарность в QuantumGratitude с кодом времени.',
    affirmation: 'Моё поле открыто для мгновенных синхроничностей и чудес.'
  },
  {
    id: 'card_3',
    name: 'Квантовый Мост Связи',
    subtitle: 'Частота 639 Гц · Сердечный Резонанс',
    hz: 639,
    archetype: 'Единство & Анахата',
    symbol: '💫',
    color: '#fbbf24',
    cosmicMessage: 'Связь между вами и ключевыми людьми в вашей судьбе сейчас находится на пике телепатической ясности.',
    quantumPractice: 'Пошлите мысленный импульс благословения человеку, о котором подумали первым.',
    affirmation: 'Любовь и синергия гармонизируют всё пространство вокруг меня.'
  },
  {
    id: 'card_4',
    name: 'Око Интуиции',
    subtitle: 'Частота 741 Гц · Пробуждение Видения',
    hz: 741,
    archetype: 'Ясновидение Поля',
    symbol: '🔮',
    color: '#c084fc',
    cosmicMessage: 'Неожиданный знак или совпадение укажет верный выход из сложной интеллектуальной задачи.',
    quantumPractice: 'Обратите внимание на повторяющиеся зеркальные цифры (11:11, 22:22).',
    affirmation: 'Я доверяю глубинному внутреннему руководству без сомнений.'
  },
  {
    id: 'card_5',
    name: 'Врата Метатрона',
    subtitle: 'Частота 963 Гц · Чистое Сознание',
    hz: 963,
    archetype: 'Венец Творения',
    symbol: '👑',
    color: '#f43f5e',
    cosmicMessage: 'Выход за пределы эго-иллюзий в пространство бесконечного потенциала и квантовой свободы.',
    quantumPractice: '10 минут созерцания сингулярности в CoherenceFieldVisualizer.',
    affirmation: 'Я есть вечный наблюдатель и творец своей реальности.'
  }
];

const STORAGE_KEY = 'qb_daily_oracle_card_v1';

export const QuantumOracleTarot: React.FC = () => {
  const [activeCard, setActiveCard] = useState<OracleCard | null>(() => {
    try {
      const today = new Date().toDateString();
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.date === today && parsed.card) return parsed.card;
      }
    } catch {}
    return null;
  });

  const [isFlipping, setIsFlipping] = useState<boolean>(false);

  const drawCard = () => {
    setIsFlipping(true);
    engine.playTone(528, 0.3);

    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * ORACLE_DECK.length);
      const chosen = ORACLE_DECK[randomIndex];
      setActiveCard(chosen);
      setIsFlipping(false);

      try {
        const today = new Date().toDateString();
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: today, card: chosen }));
      } catch {}

      engine.addQuanta(25, `Откровение Оракула: «${chosen.name}»`);
      engine.triggerQuantumFlash();
      engine.playTone(chosen.hz, 0.5, 'sine');
      engine.toast(`🔮 <b>Карта Дня Открыта!</b> «${chosen.name}» (${chosen.hz} Гц) +25 ◈`);
    }, 450);
  };

  const playCardSound = (hz: number) => {
    engine.playTone(hz, 0.6, 'sine');
  };

  return (
    <section id="oracleSection" className="relative px-3 sm:px-6 py-6 max-w-7xl mx-auto text-slate-100">
      <div className="rounded-2xl sm:rounded-3xl bg-slate-950/90 border border-slate-800 backdrop-blur-xl shadow-2xl p-4 sm:p-7 space-y-6 overflow-hidden">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 text-xs font-mono font-bold uppercase">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span>Synchronicity Arcana Oracle</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-950 border border-cyan-500/40 text-cyan-300">
                КВАНТОВЫЙ ОРАКУЛ ДНЯ
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Синхронистический Оракул Поля & Архетипы
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
              Ежедневное синхронистическое откровение квантовой матрицы с персональной практикой и точной резонансной частотой Сольфеджио.
            </p>
          </div>

          <button
            onClick={drawCard}
            disabled={isFlipping}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-mono font-bold text-xs flex items-center gap-2 transition shadow-lg shadow-purple-950/80 cursor-pointer disabled:opacity-50"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isFlipping ? 'animate-spin' : ''}`} />
            <span>{activeCard ? 'Получить Новый Импульс' : 'Вытянуть Карту Дня'}</span>
          </button>
        </div>

        {/* Oracle Card Display */}
        {activeCard ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Card Visual Plate (4 Cols) */}
            <div className="md:col-span-4 flex justify-center">
              <div 
                className="w-64 h-96 rounded-3xl border-2 p-6 flex flex-col justify-between items-center text-center shadow-2xl relative overflow-hidden transition-all duration-500"
                style={{
                  backgroundColor: 'rgba(15, 23, 42, 0.95)',
                  borderColor: activeCard.color,
                  boxShadow: `0 0 35px ${activeCard.color}40`
                }}
              >
                <div className="w-full flex justify-between items-center text-xs font-mono text-slate-400">
                  <span>АРКАН</span>
                  <span style={{ color: activeCard.color }}>{activeCard.hz} Гц</span>
                </div>

                <div className="my-auto space-y-3">
                  <div className="text-6xl animate-bounce">{activeCard.symbol}</div>
                  <h3 className="text-lg font-black text-white">{activeCard.name}</h3>
                  <div className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
                    {activeCard.archetype}
                  </div>
                </div>

                <button
                  onClick={() => playCardSound(activeCard.hz)}
                  className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono flex items-center justify-center gap-2 text-white transition cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" style={{ color: activeCard.color }} />
                  <span>Звучать {activeCard.hz} Гц</span>
                </button>
              </div>
            </div>

            {/* Oracle Interpretation & Daily Practice (8 Cols) */}
            <div className="md:col-span-8 space-y-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono uppercase text-slate-400">ПОСЛАНИЕ КВАНТОВОГО ПОЛЯ:</span>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed font-sans">
                  «{activeCard.cosmicMessage}»
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                <span className="text-[10px] font-mono uppercase text-cyan-400">РЕКОМЕНДОВАННАЯ ПРАКТИКА ДНЯ:</span>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-mono">
                  {activeCard.quantumPractice}
                </p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-emerald-500/30 space-y-2">
                <span className="text-[10px] font-mono uppercase text-emerald-400">САКРАЛЬНАЯ АФФИРМАЦИЯ:</span>
                <p className="text-sm font-semibold text-emerald-200 italic">
                  «{activeCard.affirmation}»
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-20 h-20 rounded-full bg-purple-950/60 border border-purple-500/40 flex items-center justify-center text-4xl shadow-xl shadow-purple-950/50">
              🔮
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white">Колода Квантового Оракула Готова</h3>
              <p className="text-xs text-slate-400 max-w-md">
                Нажмите «Вытянуть Карту Дня», чтобы синхронизировать своё сознание с преобладающей сакральной частотой сегодняшней матрицы.
              </p>
            </div>
            <button
              onClick={drawCard}
              className="px-6 py-3 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-mono font-bold text-xs shadow-lg shadow-purple-950/80 cursor-pointer"
            >
              Вытянуть Карту Дня (+25 ◈)
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
export default QuantumOracleTarot;
