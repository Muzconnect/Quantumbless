import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, Sun, Moon, Zap, Activity, Clock, Bell, Sparkles, Check, ArrowRight } from 'lucide-react';
import { engine } from '../../quantumbless';

interface CosmicEvent {
  id: string;
  title: string;
  type: 'solstice' | 'full_moon' | 'new_moon' | 'schumann_spike' | 'planetary_transit';
  dateStr: string; // e.g. "21 Июня 2026"
  targetBeatHz: number;
  expectedParticipants: number;
  significance: string;
  recommendedFocus: string;
}

const UPCOMING_COSMIC_EVENTS: CosmicEvent[] = [
  {
    id: 'evt_full_moon_sync',
    title: 'Глобальная Полнолунная Волна Синхронизации',
    type: 'full_moon',
    dateStr: 'Ближайшее Полнолуние (через 3 дня)',
    targetBeatHz: 4.5, // Theta
    expectedParticipants: 48500,
    significance: 'Пик лунной гравитационной волны, активирующий правое образное полушарие и интуитивный квантовый отклик.',
    recommendedFocus: 'Очищение родовых программ, глубокая медитация Focus 10, интеграция Тени.'
  },
  {
    id: 'evt_equinox_resonance',
    title: 'Осеннее Равноденствие: Точка Нулевого Поля',
    type: 'solstice',
    dateStr: 'Точка Равноденствия',
    targetBeatHz: 7.83, // Шуман
    expectedParticipants: 84000,
    significance: 'Идеальный баланс дня и ночи, солнечного и лунного меридианов. Момент минимального теллурического сопротивления.',
    recommendedFocus: 'Синхронизация с основной модой резонанса Шумана 7.83 Гц, перепрошивка годовых целей.'
  },
  {
    id: 'evt_schumann_spike',
    title: 'Резонансный Всплеск Шумана (Гамма 40 Гц)',
    type: 'schumann_spike',
    dateStr: 'По расписанию вспышек',
    targetBeatHz: 40.0,
    expectedParticipants: 29000,
    significance: 'Гармонический всплеск ионосферы, вызывающий синхронную фазовую гиперсвязность нейронов коры.',
    recommendedFocus: 'Трансцендентные инсайты, озарения, квантовый скачок сознания.'
  },
  {
    id: 'evt_new_moon_void',
    title: 'Новолуние: Погружение в Дельта-Пустоту',
    type: 'new_moon',
    dateStr: 'Ближайшее Новолуние',
    targetBeatHz: 1.5,
    expectedParticipants: 35000,
    significance: 'Период максимальной тишины внешнего гравитационного поля. Идеальное время для клеточной перезагрузки.',
    recommendedFocus: 'Глубокая дельта-регенерация, восстановление соматического тела, перезагрузка ЦНС.'
  }
];

export const SolarWeatherAndCalendar: React.FC = () => {
  const [reminders, setReminders] = useState<string[]>([]);
  const [schumannLive, setSchumannLive] = useState(7.83);
  const [kpIndex, setKpIndex] = useState(2.4);

  // Organic live oscillation of Schumann and Kp index
  useEffect(() => {
    const interval = setInterval(() => {
      setSchumannLive(prev => +(7.83 + (Math.sin(Date.now() / 8000) * 0.42)).toFixed(2));
      setKpIndex(prev => +(2.2 + (Math.sin(Date.now() / 15000) * 0.35)).toFixed(1));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleReminder = (eventId: string, title: string) => {
    if (reminders.includes(eventId)) {
      setReminders(prev => prev.filter(id => id !== eventId));
    } else {
      setReminders(prev => [...prev, eventId]);
      engine.addQuanta(10, `Установлено напоминание на космическое событие: ${title}`);
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            <span>Космическая Погода & Планетарные Циклы</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Календарь Планетарных Выравниваний и Космической Погоды
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Синхронизируйте индивидуальные погружения с геомагнитным состоянием Земли и космическими ритмами для максимальной глубины нейро-модуляции.
          </p>
        </div>
      </div>

      {/* Live Space Weather Meters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Schumann Resonance */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
            <span>Резонанс Шумана</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          </div>
          <div className="text-2xl font-black font-mono text-cyan-300 mt-1">
            {schumannLive} Гц
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Базовая гармоника ионосферы Земли. Состояние: <span className="text-emerald-400 font-bold">Оптимальная когерентность</span>.
          </div>
        </div>

        {/* Kp Geomagnetic Index */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
            <span>Геомагнитный Индекс Kp</span>
            <Zap className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-2xl font-black font-mono text-amber-300 mt-1">
            Kp {kpIndex} <span className="text-xs font-normal text-slate-400">/ 9</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Спокойное геомагнитное поле. Идеально для тета-погружений без электромагнитного шума.
          </div>
        </div>

        {/* Solar Wind Speed */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 uppercase">
            <span>Солнечный Ветер</span>
            <Sun className="w-3.5 h-3.5 text-orange-400" />
          </div>
          <div className="text-2xl font-black font-mono text-orange-300 mt-1">
            412 км/с
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Плотность протонов 4.8 p/cm³. Нормальный фон для медитаций высокой осознанности.
          </div>
        </div>
      </div>

      {/* Upcoming Synchronization Events Cards */}
      <div className="space-y-3">
        <div className="text-xs font-mono text-slate-400 uppercase font-bold tracking-wider">
          Предстоящие Глобальные Волны Медитации:
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {UPCOMING_COSMIC_EVENTS.map(evt => {
            const hasReminder = reminders.includes(evt.id);

            return (
              <div
                key={evt.id}
                className="p-5 rounded-3xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 transition space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-cyan-400 font-bold">
                      {evt.type === 'full_moon' && <Moon className="w-3 h-3 text-cyan-300" />}
                      {evt.type === 'solstice' && <Sun className="w-3 h-3 text-amber-300" />}
                      {evt.type === 'schumann_spike' && <Zap className="w-3 h-3 text-purple-300" />}
                      {evt.type === 'new_moon' && <Moon className="w-3 h-3 text-slate-400" />}
                      <span>{evt.dateStr}</span>
                    </div>
                    <h4 className="text-base font-extrabold text-white mt-1">
                      {evt.title}
                    </h4>
                  </div>

                  <span className="px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-cyan-300 font-mono text-xs font-bold whitespace-nowrap">
                    {evt.targetBeatHz} Гц
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {evt.significance}
                </p>

                <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800/80 text-[11px] text-slate-300">
                  <strong className="text-amber-300 font-mono">Фокус сессии:</strong> {evt.recommendedFocus}
                </div>

                <div className="pt-2 border-t border-slate-850 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-slate-400">
                    Ожидается: <strong className="text-white">{evt.expectedParticipants.toLocaleString()}</strong> участников
                  </span>

                  <button
                    type="button"
                    onClick={() => handleToggleReminder(evt.id, evt.title)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition flex items-center gap-1.5 ${
                      hasReminder
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                    }`}
                  >
                    {hasReminder ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Напоминание активно</span>
                      </>
                    ) : (
                      <>
                        <Bell className="w-3.5 h-3.5 text-amber-400" />
                        <span>Уведомить (+10 ◈)</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
