import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  BarChart3, Award, Calendar, Sparkles, Download, 
  CheckCircle, Flame, Clock, Brain, Compass, Star, Share2 
} from 'lucide-react';
import { engine } from '../../quantumbless';

interface BrainwaveDistribution {
  band: string;
  nameRu: string;
  percentage: number;
  minutes: number;
  color: string;
}

const BRAINWAVE_DISTRIBUTION: BrainwaveDistribution[] = [
  { band: 'Delta (0.5–4 Гц)', nameRu: 'Глубокий Сон & Регенерация', percentage: 25, minutes: 240, color: '#6366f1' },
  { band: 'Theta (4–8 Гц)', nameRu: 'Focus 10 & Подсознание', percentage: 40, minutes: 385, color: '#38bdf8' },
  { band: 'Alpha (8–13 Гц)', nameRu: 'Спокойное Присутствие', percentage: 20, minutes: 190, color: '#34d399' },
  { band: 'Beta (14–30 Гц)', nameRu: 'Когнитивная Активность', percentage: 7, minutes: 65, color: '#fbbf24' },
  { band: 'Gamma (30–50 Гц)', nameRu: 'Сверхсознание & Инсайт', percentage: 8, minutes: 80, color: '#c084fc' }
];

interface QuantumMilestone {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progress: number;
  maxProgress: number;
  badge: string;
  rewardQuanta: number;
}

const MILESTONES: QuantumMilestone[] = [
  {
    id: 'ms_focus10_master',
    title: 'Адепт Состояния Focus 10',
    description: 'Накопите 300 минут практики в Тета-диапазоне с полной синхронизацией полушарий.',
    unlocked: true,
    progress: 385,
    maxProgress: 300,
    badge: '🔮',
    rewardQuanta: 100
  },
  {
    id: 'ms_schumann_guardian',
    title: 'Хранитель Резонанса Шумана',
    description: 'Синхронизируйтесь с теллурической частотой 7.83 Гц в моменты планетарных окон силы.',
    unlocked: true,
    progress: 12,
    maxProgress: 10,
    badge: '🌍',
    rewardQuanta: 75
  },
  {
    id: 'ms_overtone_resonance',
    title: 'Мастер Обертонного Пения',
    description: 'Удерживайте когерентность голосового резонатора выше 85% в течение 5 минут непрерывно.',
    unlocked: false,
    progress: 3,
    maxProgress: 5,
    badge: '🎙️',
    rewardQuanta: 50
  },
  {
    id: 'ms_circadian_anchor',
    title: 'Циркадный Мастер Равновесия',
    description: 'Выполните сессии во всех 4 временных окнах суток (Рассвет, Зенит, Закат, Полночь).',
    unlocked: true,
    progress: 4,
    maxProgress: 4,
    badge: '☀️',
    rewardQuanta: 80
  }
];

export const NeuroAnalyticsDashboard: React.FC = () => {
  const [selectedTimePeriod, setSelectedTimePeriod] = useState<'week' | 'month' | 'all'>('month');
  const [showCertificate, setShowCertificate] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Generate circadian week heatmap matrix (7 days x 4 periods: Morning, Day, Evening, Night)
  const heatmapData = [
    { day: 'Пн', slots: [3, 2, 4, 1] },
    { day: 'Вт', slots: [4, 1, 3, 2] },
    { day: 'Ср', slots: [2, 0, 4, 4] },
    { day: 'Чт', slots: [3, 2, 3, 1] },
    { day: 'Пт', slots: [4, 3, 4, 3] },
    { day: 'Сб', slots: [5, 4, 5, 2] },
    { day: 'Вс', slots: [4, 2, 5, 4] }
  ];

  const getSlotColor = (level: number) => {
    switch (level) {
      case 0: return 'bg-slate-900 border-slate-800';
      case 1: return 'bg-cyan-950/60 border-cyan-900 text-cyan-500';
      case 2: return 'bg-cyan-900/60 border-cyan-800 text-cyan-400';
      case 3: return 'bg-cyan-700/70 border-cyan-600 text-cyan-200';
      case 4: return 'bg-cyan-500/80 border-cyan-400 text-slate-950 font-bold';
      case 5: return 'bg-emerald-400 border-emerald-300 text-slate-950 font-black';
      default: return 'bg-slate-900 border-slate-800';
    }
  };

  const handleCopySummary = () => {
    const text = `◈ Квантовый Отчет Нейро-Когерентности:
- Всего времени в потоке: 960 минут
- Доминирующий диапазон: Тета (40%) • Focus 10
- Текущий стрик: 14 дней непрерывной гармонизации
- Разблокировано вех: 3/4
- Индекс интеграции: 94.2% (Гармонический)`;

    navigator.clipboard?.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
    engine.addQuanta(15, 'Копирование квантового отчета нейро-когерентности');
  };

  return (
    <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-2">
            <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Circadian Neuro-Analytics</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Циркадная Тепловая Карта & Баланс Ритмов
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Комплексный анализ распределения практик по времени суток, волновым диапазонам мозга и накопленным квантовым вехам.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-slate-800 text-xs font-mono font-bold transition flex items-center gap-1.5"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copiedSummary ? 'Скопировано!' : 'Экспорт Отчета'}</span>
          </button>
        </div>
      </div>

      {/* Grid: Heatmap + Brainwave Spectrum */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Circadian Heatmap */}
        <div className="lg:col-span-6 p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-950 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase font-bold text-slate-300">
              <Calendar className="w-4 h-4 text-cyan-400" />
              <span>Суточная Тепловая Карта Практик</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
              14 Дней Стрик 🔥
            </span>
          </div>

          <div className="w-full overflow-x-auto pb-1 no-scrollbar">
            <div className="min-w-[320px] space-y-2 pt-2">
              <div className="grid grid-cols-5 text-[10px] font-mono uppercase text-slate-500 text-center pb-1">
                <div>День</div>
                <div>Утро (5-11)</div>
                <div>День (11-17)</div>
                <div>Вечер (17-23)</div>
                <div>Ночь (23-5)</div>
              </div>

              {heatmapData.map(row => (
                <div key={row.day} className="grid grid-cols-5 gap-2 items-center text-center">
                  <span className="text-xs font-mono font-bold text-slate-400">{row.day}</span>
                  {row.slots.map((val, idx) => (
                    <div
                      key={idx}
                      className={`h-9 rounded-xl border flex items-center justify-center text-xs transition ${getSlotColor(val)}`}
                      title={`${val > 0 ? `${val * 20} мин практики` : 'Без практики'}`}
                    >
                      {val > 0 ? `${val * 20}м` : '—'}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-800/80">
            <span>Меньше</span>
            <div className="flex items-center gap-1.5">
              {[0, 1, 2, 3, 4, 5].map(lvl => (
                <div key={lvl} className={`w-3.5 h-3.5 rounded-sm border ${getSlotColor(lvl)}`} />
              ))}
            </div>
            <span>Больше</span>
          </div>
        </div>

        {/* Brainwave Spectrum Entrainment Radar / Bars */}
        <div className="lg:col-span-6 p-6 rounded-3xl bg-slate-950 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono uppercase font-bold text-slate-300">
              <Brain className="w-4 h-4 text-purple-400" />
              <span>Спектральный Баланс Мозговых Волн</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400">960 мин суммарно</span>
          </div>

          <div className="space-y-3.5 pt-2">
            {BRAINWAVE_DISTRIBUTION.map(wave => (
              <div key={wave.band} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-white flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: wave.color }} />
                    <span>{wave.band}</span>
                  </span>
                  <span className="font-mono text-slate-400">
                    <strong className="text-white">{wave.percentage}%</strong> ({wave.minutes} мин)
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-1000"
                    style={{
                      width: `${wave.percentage}%`,
                      backgroundColor: wave.color,
                      boxShadow: `0 0 10px ${wave.color}80`
                    }}
                  />
                </div>
                <div className="text-[10px] text-slate-500">{wave.nameRu}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quantum Milestones Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-mono uppercase font-bold text-slate-400">
          <Award className="w-4 h-4 text-amber-400" />
          <span>Квантовые Вехи & Достижения Оператора</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {MILESTONES.map(ms => (
            <div
              key={ms.id}
              className={`p-5 rounded-3xl border transition flex flex-col justify-between space-y-4 ${
                ms.unlocked
                  ? 'bg-slate-950/90 border-amber-500/40 shadow-lg shadow-amber-500/5'
                  : 'bg-slate-950/40 border-slate-800 opacity-70'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{ms.badge}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                    ms.unlocked
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'bg-slate-900 text-slate-500 border border-slate-800'
                  }`}>
                    {ms.unlocked ? 'Достигнуто' : `${ms.progress}/${ms.maxProgress}`}
                  </span>
                </div>

                <h5 className="text-sm font-black text-white mt-3">{ms.title}</h5>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{ms.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                <span className="text-amber-400 font-bold">+{ms.rewardQuanta} ◈</span>
                {ms.unlocked ? (
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                ) : (
                  <div className="w-16 h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-cyan-400"
                      style={{ width: `${Math.min(100, (ms.progress / ms.maxProgress) * 100)}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
