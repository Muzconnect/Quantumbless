import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Radio, Heart, Send, Sparkles, CheckCircle2, 
  Flame, Globe, MessageSquare, Shield, Clock, Award
} from 'lucide-react';
import { engine } from '../quantumbless';

interface TriadMember {
  id: string;
  name: string;
  avatar: string;
  city: string;
  archetype: string;
  todayPracticed: boolean;
  streakDays: number;
  lastInsight: string;
}

interface BroadcastRequest {
  id: string;
  author: string;
  avatar: string;
  category: 'Исцеление' | 'Запуск' | 'Защита' | 'Просветление';
  text: string;
  pulsesCount: number;
  hasSupported: boolean;
}

const INITIAL_TRIAD_MEMBERS: TriadMember[] = [
  {
    id: 'm1',
    name: 'Александр Д.',
    avatar: '🧘‍♂️',
    city: 'Санкт-Петербург',
    archetype: 'Квантовый Архитектор',
    todayPracticed: true,
    streakDays: 14,
    lastInsight: 'Когерентность 528 Гц мгновенно снимает сопротивление перед сложными задачами.'
  },
  {
    id: 'm2',
    name: 'Елена В.',
    avatar: '🧝‍♀️',
    city: 'Алматы',
    archetype: 'Хранительница Сердца',
    todayPracticed: true,
    streakDays: 14,
    lastInsight: 'Генный Ключ 55 помог распознать скрытую позицию жертвы в переговорах.'
  },
  {
    id: 'm3',
    name: 'Михаил Р.',
    avatar: '🧙‍♂️',
    city: 'Новосибирск',
    archetype: 'Алхимик Тени',
    todayPracticed: false,
    streakDays: 13,
    lastInsight: 'Пранаяма Огня вернула ясность после недельного спада витальности.'
  }
];

const INITIAL_BROADCASTS: BroadcastRequest[] = [
  {
    id: 'b1',
    author: 'Мария С. (Прага)',
    avatar: '🌸',
    category: 'Исцеление',
    text: 'Прошу направить квантовый сердечный луч 528 Гц на скорейшее восстановление мамы после операции.',
    pulsesCount: 142,
    hasSupported: false
  },
  {
    id: 'b2',
    author: 'Дмитрий К. (Москва)',
    avatar: '⚡',
    category: 'Запуск',
    text: 'Запуск образовательного ретрита по расширению осознанности. Прошу благословения на чистоту помыслов.',
    pulsesCount: 89,
    hasSupported: true
  },
  {
    id: 'b3',
    author: 'Анна Л. (Бали)',
    avatar: '🌊',
    category: 'Просветление',
    text: 'Глубокая трансмутация кармического узла в родовой системе. Благодарю каждого за импульс света!',
    pulsesCount: 231,
    hasSupported: false
  }
];

export const QuantumMastermindAndFieldBroadcast: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'triad' | 'broadcast'>('triad');
  const [triadMembers, setTriadMembers] = useState<TriadMember[]>(INITIAL_TRIAD_MEMBERS);
  const [broadcasts, setBroadcasts] = useState<BroadcastRequest[]>(INITIAL_BROADCASTS);
  const [newRequestText, setNewRequestText] = useState('');
  const [newCategory, setNewCategory] = useState<'Исцеление' | 'Запуск' | 'Защита' | 'Просветление'>('Исцеление');
  const [isSendingPulse, setIsSendingPulse] = useState<string | null>(null);

  const triadCompletedCount = triadMembers.filter(m => m.todayPracticed).length;
  const triadStreak = 14;

  const handleSendPulse = (id: string) => {
    setIsSendingPulse(id);
    setTimeout(() => {
      setBroadcasts(prev =>
        prev.map(b => {
          if (b.id === id && !b.hasSupported) {
            engine.addQuanta(15);
            return { ...b, pulsesCount: b.pulsesCount + 1, hasSupported: true };
          }
          return b;
        })
      );
      setIsSendingPulse(null);
    }, 700);
  };

  const handleCreateBroadcast = () => {
    if (!newRequestText.trim()) return;
    setBroadcasts(prev => [
      {
        id: `b_${Date.now()}`,
        author: 'Вы (Квантовый Центр)',
        avatar: '✨',
        category: newCategory,
        text: newRequestText,
        pulsesCount: 1,
        hasSupported: true
      },
      ...prev
    ]);
    setNewRequestText('');
  };

  return (
    <section id="quantumMastermindSection" className="sec-pad" style={{ background: 'linear-gradient(180deg, #030812 0%, #0c1d33 50%, #020710 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Users className="w-4 h-4 text-cyan-400" />
            <span>Квантовые Тройки & Сеть Трансляции Намерений</span>
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
            <span>Синергия Поля</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Мастермайнд Подотчетности & Коллективный Резонанс
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Круги взаимной поддержки на 21 день и глобальная биржа импульсов света. Синергия группы многократно усиливает квантовый отклик.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex justify-center gap-3 mb-8">
          <button
            onClick={() => setActiveTab('triad')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
              activeTab === 'triad'
                ? 'bg-gradient-to-r from-cyan-500 to-sky-600 text-slate-950 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>👥 Квантовая Тройка (Круг #42)</span>
          </button>
          <button
            onClick={() => setActiveTab('broadcast')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
              activeTab === 'broadcast'
                ? 'bg-gradient-to-r from-rose-500 to-purple-600 text-white shadow-lg shadow-rose-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Radio className="w-4 h-4" />
            <span>📡 Трансляция Импульсов Блага</span>
          </button>
        </div>

        {/* View 1: Mastermind Triad */}
        {activeTab === 'triad' && (
          <div className="space-y-6">
            {/* Triad Status Banner */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/70 border border-cyan-500/30 shadow-2xl flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">
                  21-Дневный Цикл Когерентности · День 14 из 21
                </span>
                <h3 className="text-xl font-bold text-white mt-0.5">
                  Тройка «Альфа-Резонанс 528»
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Общий командный страйк: <strong className="text-amber-300">{triadStreak} Дней подряд!</strong> Если все 3 участника выполняют практику, начисляется x1.5 Квантов.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-[11px] text-slate-400">Сегодня выполнили:</div>
                  <div className="text-lg font-black text-emerald-400 font-mono">
                    {triadCompletedCount} / 3 участников
                  </div>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <Award className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Triad Members Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {triadMembers.map((member) => (
                <div
                  key={member.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    member.todayPracticed
                      ? 'bg-slate-900/90 border-emerald-500/40 shadow-lg'
                      : 'bg-slate-950/70 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{member.avatar}</span>
                      <div>
                        <div className="text-sm font-bold text-white">{member.name}</div>
                        <div className="text-[11px] text-slate-400">{member.city}</div>
                      </div>
                    </div>

                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      member.todayPracticed
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    }`}>
                      {member.todayPracticed ? 'В Практике' : 'В Ожидании'}
                    </span>
                  </div>

                  <div className="text-[11px] text-cyan-300 font-semibold mb-2">
                    Архетип: {member.archetype}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 italic mb-4">
                    «{member.lastInsight}»
                  </div>

                  <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800">
                    <span className="text-slate-400">Личный страйк:</span>
                    <span className="font-bold text-amber-400">🔥 {member.streakDays} дн.</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* View 2: Field Broadcast */}
        {activeTab === 'broadcast' && (
          <div className="space-y-6">
            {/* Create Broadcast Post */}
            <div className="p-6 rounded-2xl bg-slate-900/90 border border-rose-500/30 shadow-2xl space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Radio className="w-4 h-4 text-rose-400" />
                <span>Отправить Запрос в Коллективное Поле</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-3">
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200"
                  >
                    <option value="Исцеление">💚 Исцеление</option>
                    <option value="Запуск">🚀 Запуск & Проект</option>
                    <option value="Защита">🛡️ Защита & Спокойствие</option>
                    <option value="Просветление">✨ Просветление & Ясность</option>
                  </select>
                </div>

                <div className="md:col-span-9 flex gap-2">
                  <input
                    type="text"
                    value={newRequestText}
                    onChange={(e) => setNewRequestText(e.target.value)}
                    placeholder="Напишите краткий запрос на ментальную поддержку..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-rose-400"
                  />
                  <button
                    onClick={handleCreateBroadcast}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-purple-600 hover:from-rose-400 hover:to-purple-500 text-white font-bold text-xs flex items-center gap-1.5 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Транслировать</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Broadcast Feed */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {broadcasts.map((item) => (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{item.avatar}</span>
                        <span className="text-xs font-bold text-white">{item.author}</span>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-rose-300 font-semibold">
                        {item.category}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      {item.text}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-mono">
                      ✨ {item.pulsesCount} импульсов
                    </span>

                    <button
                      onClick={() => handleSendPulse(item.id)}
                      disabled={item.hasSupported}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                        item.hasSupported
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : 'bg-gradient-to-r from-rose-500 to-purple-600 text-white hover:opacity-90 shadow-md shadow-rose-500/20'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${item.hasSupported ? 'fill-current' : ''}`} />
                      <span>{item.hasSupported ? 'Импульс Направлен' : 'Послать Свет (+15 ◈)'}</span>
                    </button>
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
