import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Compass, Shield, Zap, BookOpen, RefreshCw, 
  HelpCircle, Eye, ChevronRight, Award, MessageSquare, ArrowRight
} from 'lucide-react';
import { engine } from '../quantumbless';

interface GeneKeyData {
  number: number;
  name: string;
  shadow: string;
  gift: string;
  siddhi: string;
  codonRing: string;
  aminoAcid: string;
  hexagramLines: [boolean, boolean, boolean, boolean, boolean, boolean]; // true = yang (solid), false = yin (broken)
  ichingTitle: string;
  quantumAdvice: string;
}

const GENE_KEYS_SAMPLES: GeneKeyData[] = [
  {
    number: 1,
    name: 'Первозданный Творческий Импульс',
    shadow: 'Энтропия (Застой & Бессмысленность)',
    gift: 'Свежесть (Чистый Креативный Поток)',
    siddhi: 'Красота (Единая Природа Творения)',
    codonRing: 'Кольцо Огня',
    aminoAcid: 'Лизин',
    hexagramLines: [true, true, true, true, true, true],
    ichingTitle: 'Гексаграмма 1 · Цянь (Творчество / Небо)',
    quantumAdvice: 'Когда вас накрывает апатия или застой, признайте энтропию как почву перед новым всплеском. Не форсируйте действие, настройтесь на искру новизны.'
  },
  {
    number: 2,
    name: 'Высшее Восприятие & Единство Направления',
    shadow: 'Потерянность (Изоляция от Целого)',
    gift: 'Ориентация (Доверие Космическому Вектору)',
    siddhi: 'Единство (Слияние с Волей Бытия)',
    codonRing: 'Кольцо Света',
    aminoAcid: 'Фенилаланин',
    hexagramLines: [false, false, false, false, false, false],
    ichingTitle: 'Гексаграмма 2 · Кунь (Восприимчивость / Земля)',
    quantumAdvice: 'Вы не можете заблудиться во Вселенной, так как являетесь её неотъемлемой частью. Отпустите попытку ума всё просчитать и примите входящие сигналы поля.'
  },
  {
    number: 22,
    name: 'Благодать & Алхимия Эмоционального Огня',
    shadow: 'Бесчестье (Подавление боли & Реактивность)',
    gift: 'Благородство (Искренность чувств)',
    siddhi: 'Благодать (Квантовое Сострадание)',
    codonRing: 'Кольцо Очищения',
    aminoAcid: 'Пролин',
    hexagramLines: [true, false, true, false, false, true],
    ichingTitle: 'Гексаграмма 22 · Би (Убранство / Изящество)',
    quantumAdvice: 'Примите глубину своей эмоциональной природы. Любая слеза и любое волнение преображаются в чистое благородство, если перестать их стыдиться.'
  },
  {
    number: 55,
    name: 'Стрекоза & Освобождение от Жертвы',
    shadow: 'Жертва (Драма нехватки & Меланхолия)',
    gift: 'Свобода (Легкость бытия)',
    siddhi: 'Эманация (Божественное Изобилие)',
    codonRing: 'Кольцо Воды',
    aminoAcid: 'Серин',
    hexagramLines: [true, false, true, true, false, true],
    ichingTitle: 'Гексаграмма 55 · Фэн (Изобилие)',
    quantumAdvice: 'Паттерн жертвы питается убеждением, что внешний мир управляет вашим состоянием. Переключите фокус на внутреннюю бесконечность и выберите свободу.'
  },
  {
    number: 64,
    name: 'Алхимия Прошлого & Сияющая Ясность',
    shadow: 'Замешательство (Ментальная перегрузка)',
    gift: 'Воображение (Синтез образов)',
    siddhi: 'Просветление (Кристальная Истина)',
    codonRing: 'Кольцо Алхимии',
    aminoAcid: 'Глицин',
    hexagramLines: [false, true, false, true, false, true],
    ichingTitle: 'Гексаграмма 64 · Вэй-цзи (Еще не конец)',
    quantumAdvice: 'Не пытайтесь разрешить все парадоксы логикой. Позвольте хаосу фрагментов прошлого сложиться в цельный шедевр искусства через творческое воображение.'
  }
];

export const QuantumGeneKeysIChing: React.FC = () => {
  const [selectedKey, setSelectedKey] = useState<GeneKeyData>(GENE_KEYS_SAMPLES[0]);
  const [isDivining, setIsDivining] = useState(false);
  const [shadowDialoguePrompt, setShadowDialoguePrompt] = useState('');
  const [shadowAnswer, setShadowAnswer] = useState<string | null>(null);

  const handleCastIChing = () => {
    setIsDivining(true);
    setShadowAnswer(null);
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * GENE_KEYS_SAMPLES.length);
      setSelectedKey(GENE_KEYS_SAMPLES[randomIndex]);
      setIsDivining(false);
      engine.addQuanta(35);
    }, 1200);
  };

  const handleTransmuteShadow = () => {
    if (!shadowDialoguePrompt.trim()) return;
    setShadowAnswer(`Юнгианский Квантовый Анализ: Ваша тень «${selectedKey.shadow.split(' ')[0]}» в контексте запроса «${shadowDialoguePrompt}» указывает на неосознаваемую силу. Вместо сопротивления направьте этот импульс в Дар «${selectedKey.gift.split(' ')[0]}». Вы свободны от старого сценария прямо сейчас.`);
    engine.addQuanta(20);
  };

  return (
    <section id="quantumGeneKeysSection" className="sec-pad" style={{ background: 'linear-gradient(180deg, #020710 0%, #07152b 50%, #030814 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-950/80 border border-purple-500/40 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Compass className="w-4 h-4 text-purple-400" />
            <span>Генные Ключи & Книга Перемен И Цзин</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            <span>64 Кодона ДНК</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Оракул Кодонов & Алхимия Тени
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Трансмутация теневых паттернов ДНК в Высшие Дары и Сиддхи. Квантовая проекция древней мудрости И Цзин для синхронизации с полем.
          </p>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Hexagram & Divination */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/90 border border-purple-500/30 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-purple-400 uppercase tracking-wider">
                  Кодон ДНК #{selectedKey.number}
                </span>
                <h3 className="text-xl font-bold text-white mt-0.5">
                  {selectedKey.ichingTitle}
                </h3>
              </div>

              <button
                onClick={handleCastIChing}
                disabled={isDivining}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-bold text-xs shadow-lg flex items-center gap-1.5 transition disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isDivining ? 'animate-spin' : ''}`} />
                <span>Бросить Монеты И Цзин</span>
              </button>
            </div>

            {/* Visual Hexagram Display */}
            <div className="p-6 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col items-center justify-center space-y-2.5">
              {selectedKey.hexagramLines.map((isYang, idx) => (
                <div key={idx} className="w-48 h-3.5 flex items-center justify-between">
                  {isYang ? (
                    <div className="w-full h-full rounded-sm bg-gradient-to-r from-amber-400 to-amber-200 shadow-sm shadow-amber-400/50" />
                  ) : (
                    <div className="w-full h-full flex justify-between gap-3">
                      <div className="w-[45%] h-full rounded-sm bg-gradient-to-r from-cyan-400 to-cyan-200 shadow-sm shadow-cyan-400/50" />
                      <div className="w-[45%] h-full rounded-sm bg-gradient-to-r from-cyan-400 to-cyan-200 shadow-sm shadow-cyan-400/50" />
                    </div>
                  )}
                </div>
              ))}
              <div className="text-[11px] text-slate-400 font-mono pt-2">
                Аминокислота: <span className="text-purple-300 font-bold">{selectedKey.aminoAcid}</span> · {selectedKey.codonRing}
              </div>
            </div>

            {/* Selector Pills */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                Выберите Ключ для Разбора:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {GENE_KEYS_SAMPLES.map(gk => (
                  <button
                    key={gk.number}
                    onClick={() => setSelectedKey(gk)}
                    className={`p-2 rounded-lg text-xs font-semibold truncate transition ${
                      selectedKey.number === gk.number
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-400'
                        : 'bg-slate-950/50 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    #{gk.number} {gk.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: 3-Tier Spectrum & Jungian Transmutation */}
          <div className="lg:col-span-7 space-y-6">
            {/* Spectrum Card */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-purple-950/70 border border-purple-500/30 shadow-2xl space-y-4">
              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Спектр Частоты Сознания</span>
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Shadow */}
                <div className="p-4 rounded-xl bg-slate-950/90 border border-rose-500/30 space-y-1">
                  <div className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">
                    1. Частота Тени
                  </div>
                  <div className="text-xs font-bold text-white">
                    {selectedKey.shadow}
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Реактивное поведение, страх, программа выживания
                  </p>
                </div>

                {/* Gift */}
                <div className="p-4 rounded-xl bg-slate-950/90 border border-cyan-500/30 space-y-1">
                  <div className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
                    2. Частота Дара
                  </div>
                  <div className="text-xs font-bold text-white">
                    {selectedKey.gift}
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Креативность, служение, осознанное авторство жизни
                  </p>
                </div>

                {/* Siddhi */}
                <div className="p-4 rounded-xl bg-slate-950/90 border border-amber-500/30 space-y-1">
                  <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                    3. Высшее Сиддхи
                  </div>
                  <div className="text-xs font-bold text-white">
                    {selectedKey.siddhi}
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    Просветление, трансцендентное слияние с Целым
                  </p>
                </div>
              </div>

              {/* Quantum Advice */}
              <div className="p-4 rounded-xl bg-purple-950/40 border border-purple-500/20 text-xs text-slate-200 leading-relaxed space-y-1">
                <div className="font-bold text-purple-300">Ключ к Трансмутации:</div>
                <p>{selectedKey.quantumAdvice}</p>
              </div>
            </div>

            {/* Shadow Dialogue Interactive Module */}
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-indigo-400" />
                <h4 className="text-sm font-bold text-white">
                  Юнгианский Диалог с Тенью (Алхимия Проекций)
                </h4>
              </div>

              <div className="space-y-2">
                <label className="text-xs text-slate-400">
                  Опишите триггерную ситуацию, страх или раздражение для квантового разбора:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={shadowDialoguePrompt}
                    onChange={(e) => setShadowDialoguePrompt(e.target.value)}
                    placeholder="Например: 'Чувствую страх критики перед запуском проекта'..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-purple-400"
                  />
                  <button
                    onClick={handleTransmuteShadow}
                    className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 transition"
                  >
                    <span>Трансмутировать</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {shadowAnswer && (
                <div className="p-4 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-xs text-indigo-200 leading-relaxed animate-fade-in">
                  {shadowAnswer}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
