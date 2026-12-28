import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, Award, CheckCircle2, Lock, Sparkles, Trophy, 
  ArrowRight, Shield, Star, Calendar, Download, RefreshCw
} from 'lucide-react';
import { engine } from '../quantumbless';

interface ExpeditionTrack {
  id: string;
  title: string;
  durationDays: number;
  category: string;
  icon: string;
  themeColor: string;
  description: string;
  rewardQuanta: number;
  rewardBadge: string;
  days: {
    dayNumber: number;
    title: string;
    breathPractice: string;
    macArchetype: string;
    journalPrompt: string;
    isCompleted: boolean;
  }[];
}

const EXPEDITIONS_DATA: ExpeditionTrack[] = [
  {
    id: 'exp_7d_detox',
    title: '7 Дней Детокса Ума & Квантовой Тишины',
    durationDays: 7,
    category: 'Ментальная Чистота',
    icon: '🧘',
    themeColor: '#06b6d4',
    description: 'Освобождение от ментального шума, перезагрузка дофаминовой системы и сонастройка с частотой 432 Гц.',
    rewardQuanta: 150,
    rewardBadge: 'Мастер Квантовой Тишины',
    days: [
      { dayNumber: 1, title: 'Остановка Внутреннего Диалога', breathPractice: 'Самавритти 4-4-4-4 (5 мин)', macArchetype: 'Свидетель Поля', journalPrompt: 'От каких навязчивых мыслей я готов отказаться прямо сейчас?', isCompleted: true },
      { dayNumber: 2, title: 'Заземление Внимания', breathPractice: 'Когерентное 5.5s (7 мин)', macArchetype: 'Корни Земли', journalPrompt: 'Где в физическом теле я ощущаю наибольшую опору?', isCompleted: true },
      { dayNumber: 3, title: 'Очищение Эмоциональных Шумов', breathPractice: 'Капалабхати 3 цикла', macArchetype: 'Пламя Трансмутации', journalPrompt: 'Какая невыраженная эмоция требует признания без критики?', isCompleted: false },
      { dayNumber: 4, title: 'Священная Пауза', breathPractice: 'Пранаяма Нади Шодхана (10 мин)', macArchetype: 'Зеркало Истины', journalPrompt: 'Что открывается в пространстве между вдохом и выдохом?', isCompleted: false },
      { dayNumber: 5, title: 'Интуитивная Сенсорика', breathPractice: 'Брамари (гудение пчелы)', macArchetype: 'Внутренний Оракул', journalPrompt: 'Какой тихий голос интуиции я игнорировал последние дни?', isCompleted: false },
      { dayNumber: 6, title: 'Синхронистичность Дня', breathPractice: 'Дыхание 528 Гц Сольфеджио', macArchetype: 'Матрица Случайностей', journalPrompt: 'Какие 3 знака или совпадения подарило мне поле сегодня?', isCompleted: false },
      { dayNumber: 7, title: 'Интеграция Квантовой Чистоты', breathPractice: 'Полное Йоговское Дыхание (12 мин)', macArchetype: 'Кристальный Алхимик', journalPrompt: 'Как изменилась моя способность удерживать фокус в хаосе?', isCompleted: false }
    ]
  },
  {
    id: 'exp_21d_heart',
    title: '21 День Раскрытия Сердечного Портала (Анахата)',
    durationDays: 21,
    category: 'Сердечная Когерентность',
    icon: '💚',
    themeColor: '#10b981',
    description: 'Глубокая трансформация через прощение, сердечно-дыхательный резонанс и безусловную любовь 528 Гц.',
    rewardQuanta: 350,
    rewardBadge: 'Хранитель Сердечного Портала',
    days: Array.from({ length: 21 }, (_, i) => ({
      dayNumber: i + 1,
      title: `День ${i + 1}: ${i === 0 ? 'Снятие Брони Сердца' : i === 6 ? 'Врата Искреннего Прощения' : i === 13 ? 'Поле Безусловного Дарения' : i === 20 ? 'Единое Сердце Мироздания' : 'Углубление Резонанса'}`,
      breathPractice: 'Когерентное Сердечное Дыхание 5.5s (10 мин)',
      macArchetype: i % 2 === 0 ? 'Анахата Лотос' : 'Источник Милосердия',
      journalPrompt: 'Что мое сердце знает прямо сейчас, о чем молчит логический ум?',
      isCompleted: i < 3
    }))
  },
  {
    id: 'exp_14d_shadow',
    title: 'Алхимия Тени & Интеграция Высшего Я',
    durationDays: 14,
    category: 'Глубинная Психология',
    icon: '🪞',
    themeColor: '#a855f7',
    description: 'Интеграция подавленных архетипов, превращение страхов в ресурс и раскрытие скрытого потенциала.',
    rewardQuanta: 250,
    rewardBadge: 'Мастер Алхимии Тени',
    days: Array.from({ length: 14 }, (_, i) => ({
      dayNumber: i + 1,
      title: `Шаг ${i + 1}: ${i === 0 ? 'Встреча со Стражем Порога' : i === 6 ? 'Золото Скрытой Тени' : 'Интеграция Архетипа Силы'}`,
      breathPractice: 'Дыхание Огня + Задержка на выдохе (8 мин)',
      macArchetype: 'Теневой Мудрец',
      journalPrompt: 'Какое качество в других людях меня больше всего триггерит и где оно во мне?',
      isCompleted: i < 1
    }))
  },
  {
    id: 'exp_21d_abundance',
    title: 'Код Изобилия & Реализация Дхармы',
    durationDays: 21,
    category: 'Манифестация & Дхарма',
    icon: '⚜️',
    themeColor: '#eab308',
    description: 'Выравнивание энергетических центров с частотой процветания, служения и кристальной реализации призвания.',
    rewardQuanta: 400,
    rewardBadge: 'Архитектор Изобилия',
    days: Array.from({ length: 21 }, (_, i) => ({
      dayNumber: i + 1,
      title: `День ${i + 1}: ${i === 0 ? 'Исцеление Отношений с Энергией Денег' : i === 10 ? 'Квантовый Запрос во Вселенную' : 'Манифестация Предназначения'}`,
      breathPractice: 'Пранаяма Изобилия на 741 Гц (10 мин)',
      macArchetype: 'Владыка Дхармы',
      journalPrompt: 'Какую ценность я могу подарить миру из состояния избытка, а не дефицита?',
      isCompleted: false
    }))
  }
];

export const SacredExpeditions: React.FC = () => {
  const [expeditions, setExpeditions] = useState<ExpeditionTrack[]>(() => {
    try {
      const saved = localStorage.getItem('qb_expeditions_state');
      if (saved) return JSON.parse(saved);
    } catch { /* ignore */ }
    return EXPEDITIONS_DATA;
  });

  const [activeExpeditionId, setActiveExpeditionId] = useState('exp_7d_detox');
  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(3);
  const [showCertificate, setShowCertificate] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeTrack = expeditions.find(e => e.id === activeExpeditionId) || expeditions[0];
  const activeDay = activeTrack.days.find(d => d.dayNumber === selectedDayNumber) || activeTrack.days[0];
  const completedCount = activeTrack.days.filter(d => d.isCompleted).length;
  const progressPercent = Math.round((completedCount / activeTrack.durationDays) * 100);

  const toggleDayCompletion = (dayNum: number) => {
    setExpeditions(prev => {
      const updated = prev.map(exp => {
        if (exp.id === activeTrack.id) {
          const updatedDays = exp.days.map(d => {
            if (d.dayNumber === dayNum) {
              const nextState = !d.isCompleted;
              if (nextState) {
                engine.addQuanta(25);
              }
              return { ...d, isCompleted: nextState };
            }
            return d;
          });
          return { ...exp, days: updatedDays };
        }
        return exp;
      });

      try {
        localStorage.setItem('qb_expeditions_state', JSON.stringify(updated));
      } catch { /* ignore */ }

      return updated;
    });
  };

  // Generate Certificate on Canvas
  useEffect(() => {
    if (!showCertificate) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Background Luxury Border
    ctx.fillStyle = '#06111e';
    ctx.fillRect(0, 0, w, h);

    // Gold Border Frame
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    ctx.strokeStyle = '#5cd6e8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(30, 30, w - 60, h - 60);

    // Sacred Geometry Watermark
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 140, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(212, 168, 83, 0.15)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Texts
    ctx.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#5cd6e8';
    ctx.textAlign = 'center';
    ctx.fillText('СЕРТИФИКАТ КВАНТОВОЙ ИНИЦИАЦИИ', w / 2, 90);

    ctx.font = 'bold 28px "Playfair Display", serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(activeTrack.rewardBadge, w / 2, 140);

    ctx.font = '14px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`Успешно завершена экспедиция: «${activeTrack.title}»`, w / 2, 180);

    ctx.font = 'italic 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#ffd700';
    ctx.fillText('«Когерентность сознания подтверждена на частоте 528 Гц»', w / 2, 220);

    ctx.font = '12px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.fillText(`Дата фиксации: ${new Date().toLocaleDateString('ru-RU')} · Quantum Field Protocol`, w / 2, 280);
  }, [showCertificate, activeTrack]);

  return (
    <section id="quantumSacredExpeditions" className="sec-pad" style={{ background: 'linear-gradient(180deg, #03080f 0%, #091a2d 50%, #050f1c 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Compass className="w-4 h-4 text-emerald-400" />
            <span>Сакральные Экспедиции Сознания</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            <span>7 & 21-Дневные Квесты</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Тематические Квантовые Экспедиции
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Пошаговые марафоны глубокой трансформации: ежедневный микро-шаг пранаямы, ведическая МАК-карта и вопрос для квантового дневника.
          </p>
        </div>

        {/* Tracks Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {expeditions.map((exp) => {
            const isSelected = exp.id === activeExpeditionId;
            const comp = exp.days.filter(d => d.isCompleted).length;
            const pct = Math.round((comp / exp.durationDays) * 100);

            return (
              <div
                key={exp.id}
                onClick={() => {
                  setActiveExpeditionId(exp.id);
                  setSelectedDayNumber(1);
                }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-slate-900/90 border-cyan-400 shadow-xl shadow-cyan-950/50'
                    : 'bg-slate-950/50 border-slate-800 hover:bg-slate-900/50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-2xl">{exp.icon}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-cyan-300 border border-slate-700">
                      {exp.durationDays} Дней
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-white line-clamp-2">
                    {exp.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                    {exp.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800">
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <span className="text-slate-400">Прогресс</span>
                    <span className="font-bold text-cyan-300">{pct}% ({comp}/{exp.durationDays})</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Track Roadmap Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Day Roadmap Strip */}
          <div className="lg:col-span-4 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 max-h-[500px] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Карта Дней ({activeTrack.durationDays})
              </span>
              <span className="text-xs text-amber-300 font-semibold">
                Награда: +{activeTrack.rewardQuanta} ◈
              </span>
            </div>

            <div className="space-y-2">
              {activeTrack.days.map((day) => {
                const isSelected = day.dayNumber === selectedDayNumber;
                return (
                  <div
                    key={day.dayNumber}
                    onClick={() => setSelectedDayNumber(day.dayNumber)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-cyan-950/80 border-cyan-400 text-white shadow-md'
                        : day.isCompleted
                        ? 'bg-slate-900/50 border-emerald-500/30 text-slate-300'
                        : 'bg-slate-950/40 border-slate-800 text-slate-400 hover:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleDayCompletion(day.dayNumber);
                        }}
                        className={`w-6 h-6 rounded-full flex items-center justify-center transition ${
                          day.isCompleted
                            ? 'bg-emerald-500 text-slate-950'
                            : 'border border-slate-600 hover:border-cyan-400'
                        }`}
                      >
                        {day.isCompleted && <CheckCircle2 className="w-4 h-4 fill-current" />}
                      </button>

                      <div>
                        <div className="text-xs font-bold">
                          День {day.dayNumber}: {day.title}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate max-w-[180px]">
                          🫁 {day.breathPractice}
                        </div>
                      </div>
                    </div>

                    <ArrowRight className={`w-3.5 h-3.5 ${isSelected ? 'text-cyan-300' : 'text-slate-600'}`} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Day Detail Card */}
          <div className="lg:col-span-8 p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/80 border border-cyan-500/30 shadow-2xl space-y-5 text-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                  {activeTrack.title} · День {activeDay.dayNumber}
                </span>
                <h3 className="text-xl font-bold text-white mt-0.5">
                  {activeDay.title}
                </h3>
              </div>

              <button
                onClick={() => toggleDayCompletion(activeDay.dayNumber)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                  activeDay.isCompleted
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{activeDay.isCompleted ? 'День Выполнен (+25 ◈)' : 'Отметить Завершенным (+25 ◈)'}</span>
              </button>
            </div>

            {/* 3 Step Micro-Actions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Step 1: Breath */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                  <span>1. 🫁 Пранаяма Дня</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-semibold">
                  {activeDay.breathPractice}
                </p>
                <a
                  href="#quantumBreathHub"
                  className="inline-block text-[11px] text-cyan-400 hover:underline pt-1"
                >
                  Перейти в Резонатор Дыхания →
                </a>
              </div>

              {/* Step 2: MAC Card */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <span>2. 🎴 Архетип МАК</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-semibold">
                  «{activeDay.macArchetype}»
                </p>
                <a
                  href="#vedicMacSection"
                  className="inline-block text-[11px] text-amber-400 hover:underline pt-1"
                >
                  Открыть Оракул Карт →
                </a>
              </div>

              {/* Step 3: Journal */}
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
                  <span>3. ✍️ Вопрос Рефлексии</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed italic">
                  «{activeDay.journalPrompt}»
                </p>
                <a
                  href="#quantumJournalSec"
                  className="inline-block text-[11px] text-purple-400 hover:underline pt-1"
                >
                  Записать в Дневник →
                </a>
              </div>
            </div>

            {/* Expedition Milestone & Certificate */}
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Trophy className="w-6 h-6 text-amber-400" />
                <div>
                  <div className="text-xs font-bold text-white">
                    Финальный Артефакт: {activeTrack.rewardBadge}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Завершите все {activeTrack.durationDays} дней для получения именного сертификата
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowCertificate(true)}
                className="px-3.5 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-semibold hover:bg-amber-500/30 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Просмотреть Сертификат</span>
              </button>
            </div>

            {/* Certificate Modal */}
            <AnimatePresence>
              {showCertificate && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-6 rounded-2xl bg-slate-900 border border-amber-500/40 shadow-2xl max-w-lg w-full space-y-4 text-center"
                  >
                    <canvas
                      ref={canvasRef}
                      width={480}
                      height={320}
                      className="w-full rounded-xl border border-slate-800 shadow-lg"
                    />

                    <div className="flex justify-center gap-3">
                      <button
                        onClick={() => setShowCertificate(false)}
                        className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
                      >
                        Закрыть
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};
