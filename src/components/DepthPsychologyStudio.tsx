import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, Brain, Users, Sparkles, Heart, Shield, 
  ArrowRight, RefreshCw, CheckCircle2, AlertTriangle, Eye, Flame
} from 'lucide-react';
import { engine } from '../quantumbless';

// IFS Types
interface SubpersonalityPart {
  id: string;
  name: string;
  category: 'manager' | 'firefighter' | 'exile';
  trigger: string;
  hiddenGift: string;
  dialogueState: 'unintegrated' | 'heard' | 'integrated';
  affirmation: string;
}

// CBT Distortion Types
interface CognitiveDistortion {
  id: string;
  name: string;
  definition: string;
  example: string;
  antidote: string;
}

// Ancestral Field Node
interface AncestralNode {
  generation: string;
  relation: string;
  legacyGift: string;
  karmicKnot: string;
  isHealed: boolean;
}

export const DepthPsychologyStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'ifs' | 'cbt' | 'ancestral'>('ifs');

  // --- 1. IFS Subpersonalities State ---
  const [parts, setParts] = useState<SubpersonalityPart[]>([
    {
      id: 'part_critic',
      name: 'Внутренний Перфекционист / Цензор',
      category: 'manager',
      trigger: 'Страх критики, боязнь показаться некомпетентным при запуске проектов',
      hiddenGift: 'Истинное мастерство, внимательность к детализации и безопасность',
      dialogueState: 'heard',
      affirmation: 'Я благодарю тебя за заботу о моем статусе. Сейчас руль у Селф, мы в безопасности.'
    },
    {
      id: 'part_firefighter',
      name: 'Импульсивный Прокрастинатор',
      category: 'firefighter',
      trigger: 'Перегрузка рутиной, сенсорный стресс, эмоциональное выгорание',
      hiddenGift: 'Глубокая потребность в спонтанной игре, отдыхе и радости жизни',
      dialogueState: 'unintegrated',
      affirmation: 'Я признаю твою усталость. Давай запланируем честную паузу без чувства вины.'
    },
    {
      id: 'part_exile',
      name: 'Одинокий Внутренний Ребенок',
      category: 'exile',
      trigger: 'Моменты неопределенности, тишины или разрыва контакта с близкими',
      hiddenGift: 'Первозданная детская чистота, творческий экстаз и чуткость сердца',
      dialogueState: 'unintegrated',
      affirmation: 'Я вижу тебя, я рядом. Тебе больше не нужно прятаться в темноте.'
    }
  ]);

  const [activePartId, setActivePartId] = useState<string>('part_critic');
  const [ifsJournalNote, setIfsJournalNote] = useState('');

  // --- 2. CBT Reframe State ---
  const distortions: CognitiveDistortion[] = [
    {
      id: 'catastrophizing',
      name: 'Катастрофизация (Фокус на худшем)',
      definition: 'Вера в то, что неизбежно случится наихудший сценарий из всех возможных.',
      example: '«Если этот проект задержится, моя репутация рухнет навсегда».',
      antidote: '«Каковы факты? Каков наиболее вероятный реалистичный исход? Что я смогу предпринять?»'
    },
    {
      id: 'mind_reading',
      name: 'Чтение Мыслей (Проекция)',
      definition: 'Убежденность, что другие думают о вас негативно, без реальных подтверждений.',
      example: '«Они молчат в переписке, значит, разочарованы во мне».',
      antidote: '«Я не умею читать чужие мысли. У людей есть сотни своих забот, не связанных со мной».'
    },
    {
      id: 'black_white',
      name: 'Черно-белое Мышление (Все или ничего)',
      definition: 'Оценка себя и мира только в крайностях: либо триумф, либо полный провал.',
      example: '«Если я нарушил режим сна один раз, все практики насмарку».',
      antidote: '«Жизнь — это спектр. Один сбой не перечеркивает недели дисциплины, а дает опыт».'
    }
  ];

  const [selectedDistortion, setSelectedDistortion] = useState<string>('catastrophizing');
  const [userNegativeThought, setUserNegativeThought] = useState('');
  const [reframedOutput, setReframedOutput] = useState<string | null>(null);

  // --- 3. Ancestral Line State ---
  const [ancestralLine, setAncestralLine] = useState<AncestralNode[]>([
    {
      generation: 'Поколение I',
      relation: 'Отец и Мать (Ближний круг)',
      legacyGift: 'Способность к выживанию, упорство в труде, сила слова',
      karmicKnot: 'Запрет на легкое проявление чувств и наслаждение плодами побед',
      isHealed: true
    },
    {
      generation: 'Поколение II',
      relation: 'Дедушки и Бабушки (Память корней)',
      legacyGift: 'Мудрость земли, целительская интуиция, стойкость перед штормами',
      karmicKnot: 'Страх раскулачивания / потери накоплений, запрет выделяться',
      isHealed: false
    },
    {
      generation: 'Поколение III',
      relation: 'Прадеды и Родовые Истоки',
      legacyGift: 'Первородная витальность рода, воинское бесстрашие, ясность взгляда',
      karmicKnot: 'Скрытое родовое горе утраты и невыплаканные слезы предков',
      isHealed: false
    }
  ]);

  const handleIntegratePart = (partId: string) => {
    setParts(prev =>
      prev.map(p => {
        if (p.id === partId) {
          const nextState = p.dialogueState === 'unintegrated' ? 'heard' : 'integrated';
          if (nextState === 'integrated') {
            engine.addQuanta(40, 'Интеграция субличности через поле Селф');
            try {
              engine.playTone(528, 0.4, 'sine');
            } catch { /* ignore */ }
          }
          return { ...p, dialogueState: nextState };
        }
        return p;
      })
    );
  };

  const handleTransmuteThought = () => {
    if (!userNegativeThought.trim()) return;

    const currentDist = distortions.find(d => d.id === selectedDistortion);
    const generated = `[Квантовый Рефрейм]: Мысль «${userNegativeThought}» распознана как ментальный фантом (${currentDist?.name}). \nОпора в реальности: ${currentDist?.antidote} \nВектор действия: Сохраняю позицию наблюдателя (Селф) и возвращаю внимание в дыхание 4-4-4-4.`;
    
    setReframedOutput(generated);
    engine.addQuanta(20, 'Трансмутация когнитивного искажения');
    try {
      engine.playTone(432, 0.3, 'triangle');
    } catch { /* ignore */ }
  };

  const handleHealAncestralNode = (index: number) => {
    setAncestralLine(prev =>
      prev.map((node, i) => {
        if (i === index && !node.isHealed) {
          engine.addQuanta(50, 'Благословение и гармонизация родового узла');
          try {
            engine.playTone(639, 0.4, 'sine');
          } catch { /* ignore */ }
          return { ...node, isHealed: true };
        }
        return node;
      })
    );
  };

  const currentActivePart = parts.find(p => p.id === activePartId) || parts[0];

  return (
    <section id="depthPsychologySection" className="sec-pad" style={{ background: 'linear-gradient(180deg, #020713 0%, #0d1a2d 50%, #020611 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Compass className="w-4 h-4 text-indigo-400" />
            <span>Психология Глубин & Процессуальная Трансформация</span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
            <span>IFS · КПТ · Родовое Поле</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Интеграция Субличностей & Квантовый Рефрейминг
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Работа с внутренним ландшафтом: перевод защитных частей в союзники, нейтрализация когнитивных ловушек и принятие силы рода.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-8">
          <button
            onClick={() => setActiveTab('ifs')}
            className={`w-full sm:w-auto px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              activeTab === 'ifs'
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Brain className="w-4 h-4" />
            <span>🎭 Внутренняя Семья (IFS)</span>
          </button>

          <button
            onClick={() => setActiveTab('cbt')}
            className={`w-full sm:w-auto px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              activeTab === 'cbt'
                ? 'bg-gradient-to-r from-cyan-500 to-sky-600 text-slate-950 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>⚡ Трансмутатор Искажений</span>
          </button>

          <button
            onClick={() => setActiveTab('ancestral')}
            className={`w-full sm:w-auto px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
              activeTab === 'ancestral'
                ? 'bg-gradient-to-r from-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>🌳 Родовое Поле & Генограмма</span>
          </button>
        </div>

        {/* --- VIEW 1: IFS SUBPERSONALITIES --- */}
        {activeTab === 'ifs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Parts Selector List */}
            <div className="lg:col-span-5 space-y-3">
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-white uppercase tracking-wider">Карта Внутренней Семьи</div>
                  <div className="text-[11px] text-slate-400">Части не враги, а хранители скрытой силы</div>
                </div>
                <span className="text-xs font-mono font-bold text-indigo-400">Селф-Лидерство</span>
              </div>

              {parts.map(part => (
                <button
                  key={part.id}
                  onClick={() => setActivePartId(part.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    activePartId === part.id
                      ? 'bg-indigo-950/70 border-indigo-500 shadow-lg shadow-indigo-950/50'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-bold text-white">{part.name}</span>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      part.category === 'manager'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        : part.category === 'firefighter'
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    }`}>
                      {part.category === 'manager' ? 'Менеджер' : part.category === 'firefighter' ? 'Пожарный' : 'Изгнанник'}
                    </span>
                  </div>
                  <div className="text-xs text-slate-300 line-clamp-1">{part.trigger}</div>

                  <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Статус:</span>
                    <span className={`font-semibold ${
                      part.dialogueState === 'integrated' ? 'text-emerald-400' : part.dialogueState === 'heard' ? 'text-cyan-400' : 'text-slate-400'
                    }`}>
                      {part.dialogueState === 'integrated' ? '✓ Интегрировано в Селф' : part.dialogueState === 'heard' ? '◉ В диалоге' : '○ Не исследовано'}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Part Dialogue & Integration Chamber */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-indigo-500/30 shadow-2xl space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-bold text-white">{currentActivePart.name}</h3>
                  <p className="text-xs text-indigo-300 font-medium">Процессуальный диалог из позиции чистого Селф (Сострадание, Ясность, Спокойствие)</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Shield className="w-5 h-5" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
                  <div className="text-[10px] font-bold text-rose-400 uppercase tracking-wider">Триггер активации:</div>
                  <div className="text-slate-200">{currentActivePart.trigger}</div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950/80 border border-emerald-500/20 space-y-1">
                  <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Скрытый дар & Позитивное намерение:</div>
                  <div className="text-slate-200">{currentActivePart.hiddenGift}</div>
                </div>
              </div>

              {/* Affirmation Key */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/50 to-purple-950/40 border border-indigo-500/30 text-xs space-y-2">
                <div className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider">Слова Селф к субличности:</div>
                <p className="text-slate-100 font-medium italic text-sm">
                  «{currentActivePart.affirmation}»
                </p>
              </div>

              {/* Action */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="text-xs text-slate-400">
                  Текущее состояние: <strong className="text-white">{currentActivePart.dialogueState}</strong>
                </div>

                <button
                  type="button"
                  onClick={() => handleIntegratePart(currentActivePart.id)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                    currentActivePart.dialogueState === 'integrated'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white shadow-lg shadow-indigo-500/30'
                  }`}
                >
                  <Heart className="w-4 h-4" />
                  <span>
                    {currentActivePart.dialogueState === 'integrated'
                      ? 'Субличность исцелена (+40 ◈)'
                      : currentActivePart.dialogueState === 'heard'
                      ? 'Завершить интеграцию (+40 ◈)'
                      : 'Выслушать часть & Установить контакт'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* --- VIEW 2: CBT COGNITIVE TRANSMUTATOR --- */}
        {activeTab === 'cbt' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Distortions Catalog */}
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-1">
                Выберите ментальную ловушку:
              </div>

              {distortions.map(d => (
                <div
                  key={d.id}
                  onClick={() => setSelectedDistortion(d.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    selectedDistortion === d.id
                      ? 'bg-cyan-950/60 border-cyan-400 shadow-lg shadow-cyan-950/40'
                      : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold text-white mb-1">{d.name}</div>
                  <div className="text-[11px] text-slate-400 mb-2">{d.definition}</div>
                  <div className="text-[10px] text-slate-500 italic">Пример: {d.example}</div>
                </div>
              ))}
            </div>

            {/* Transmutation Form */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>Алхимический Рефрейминг Мыслей</span>
              </h3>

              <div className="space-y-2">
                <label className="text-xs text-slate-300 font-medium">
                  Опишите автоматическую негативную мысль, вызывающую сжатие:
                </label>
                <textarea
                  value={userNegativeThought}
                  onChange={(e) => setUserNegativeThought(e.target.value)}
                  placeholder="Например: Я не успею подготовить отчет, все сорвется и я потеряю доверие..."
                  className="w-full h-24 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <button
                type="button"
                onClick={handleTransmuteThought}
                disabled={!userNegativeThought.trim()}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950 font-bold text-xs shadow-lg flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Трансмутировать Мысль в Ресурс (+20 ◈)</span>
              </button>

              {reframedOutput && (
                <div className="p-4 rounded-xl bg-slate-950 border border-cyan-500/40 space-y-2 mt-4 animate-in fade-in">
                  <div className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Квантовый Результат Рефрейминга</span>
                  </div>
                  <div className="text-xs text-slate-200 leading-relaxed whitespace-pre-line font-mono">
                    {reframedOutput}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* --- VIEW 3: ANCESTRAL FIELD & GENOGRAM --- */}
        {activeTab === 'ancestral' && (
          <div className="space-y-6">
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-amber-500/30 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-base font-bold text-white">Медитация Родового Поля (4 Поколения)</h3>
                  <p className="text-xs text-slate-300">
                    Энергия течет из прошлого в будущее как река. Освобождение предков от неосознанных клятв возвращает витальность телу оператора.
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-amber-400 bg-amber-950/40 px-3 py-1.5 rounded-xl border border-amber-500/30">
                  <Flame className="w-4 h-4" />
                  <span>Канал Родовой Силы: 78%</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {ancestralLine.map((node, index) => (
                  <div
                    key={index}
                    className={`p-5 rounded-2xl border transition-all ${
                      node.isHealed
                        ? 'bg-slate-950/90 border-emerald-500/40 shadow-emerald-950/20'
                        : 'bg-slate-950/70 border-slate-800 hover:border-amber-500/30'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-amber-300">{node.generation}</span>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        node.isHealed
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      }`}>
                        {node.isHealed ? 'Гармонизировано' : 'Кармический узел'}
                      </span>
                    </div>

                    <div className="text-sm font-bold text-white mb-2">{node.relation}</div>

                    <div className="space-y-2.5 text-xs text-slate-300 mb-4">
                      <div>
                        <div className="text-[10px] text-emerald-400 font-bold">Дар и Благословение:</div>
                        <p className="text-[11px] text-slate-300">{node.legacyGift}</p>
                      </div>
                      <div>
                        <div className="text-[10px] text-rose-400 font-bold">Ограничивающая программа:</div>
                        <p className="text-[11px] text-slate-400 italic">«{node.karmicKnot}»</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleHealAncestralNode(index)}
                      disabled={node.isHealed}
                      className={`w-full py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
                        node.isHealed
                          ? 'bg-slate-900 text-slate-500 cursor-default border border-slate-800'
                          : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                      }`}
                    >
                      <Heart className="w-3.5 h-3.5" />
                      <span>{node.isHealed ? 'Связь Чиста' : 'Благословить Род (+50 ◈)'}</span>
                    </button>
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
