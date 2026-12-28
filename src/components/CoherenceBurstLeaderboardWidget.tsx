import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, Zap, Flame, Sparkles, Award, Star, 
  TrendingUp, Radio, ChevronDown, ChevronUp, 
  Heart, CheckCircle2, Shield, Calendar, Users, 
  RefreshCw, Info
} from 'lucide-react';
import { 
  CoherenceBurstPerformer, 
  LeaderboardSortMetric, 
  LeaderboardTimeframe 
} from '../types/coherenceBurst';
import { 
  getLeaderboardPerformers, 
  saveLeaderboardPerformers 
} from '../utils/coherenceLeaderboardData';
import { engine } from '../quantumbless';

interface CoherenceBurstLeaderboardWidgetProps {
  userCoherence: number;
  onTuneCoherence: (targetScore: number) => void;
  onTriggerBurst?: () => void;
}

export const CoherenceBurstLeaderboardWidget: React.FC<CoherenceBurstLeaderboardWidgetProps> = ({
  userCoherence,
  onTuneCoherence,
  onTriggerBurst
}) => {
  const [performers, setPerformers] = useState<CoherenceBurstPerformer[]>(() => getLeaderboardPerformers());
  const [sortMetric, setSortMetric] = useState<LeaderboardSortMetric>('consistency');
  const [timeframe, setTimeframe] = useState<LeaderboardTimeframe>('week');
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [cheeredUsers, setCheeredUsers] = useState<Record<string, boolean>>({});
  const [selectedPerformerDetails, setSelectedPerformerDetails] = useState<CoherenceBurstPerformer | null>(null);

  // Sync user coherence with user record in performers
  const processedPerformers = useMemo(() => {
    return performers.map(p => {
      if (p.isCurrentUser) {
        return {
          ...p,
          peakCoherencePct: Math.max(p.peakCoherencePct, userCoherence),
          consistencyScore: Number(((p.consistencyScore * 0.95) + (userCoherence * 0.05)).toFixed(1))
        };
      }
      return p;
    });
  }, [performers, userCoherence]);

  // Sort performers based on selected metric
  const sortedPerformers = useMemo(() => {
    const list = [...processedPerformers];
    list.sort((a, b) => {
      if (sortMetric === 'consistency') {
        return b.consistencyScore - a.consistencyScore;
      } else if (sortMetric === 'bursts') {
        return b.totalBurstsLastWeek - a.totalBurstsLastWeek;
      } else if (sortMetric === 'quanta') {
        return b.quantaGenerated - a.quantaGenerated;
      } else if (sortMetric === 'streak') {
        return b.consecutiveDays - a.consecutiveDays || b.consistencyScore - a.consistencyScore;
      }
      return 0;
    });

    return list.map((p, idx) => ({ ...p, rank: idx + 1 }));
  }, [processedPerformers, sortMetric]);

  const topThree = sortedPerformers.slice(0, 3);
  const remainingPerformers = sortedPerformers.slice(3);
  const currentUserStanding = sortedPerformers.find(p => p.isCurrentUser);

  // Handle Send Quantum Cheer / Bless
  const handleSendCheer = (performer: CoherenceBurstPerformer) => {
    if (cheeredUsers[performer.id]) return;

    setCheeredUsers(prev => ({ ...prev, [performer.id]: true }));

    // Award quanta and trigger harmonic Solfeggio chord
    try {
      engine.addQuanta(10, `Квантовое Благословение оператору ${performer.name}`);
      engine.playTone(performer.dominantFrequencyHz || 528, 0.45, 'sine');
      setTimeout(() => {
        engine.playTone((performer.dominantFrequencyHz || 528) * 1.5, 0.55, 'sine');
      }, 140);
      engine.toast(`💖 Квантовый импульс отправлен оператору ${performer.name}! +10 ◈`);
      engine.triggerQuantumFlash();
    } catch {}

    // Update performer quanta
    setPerformers(prev => {
      const next = prev.map(p => {
        if (p.id === performer.id) {
          return { ...p, quantaGenerated: p.quantaGenerated + 15 };
        }
        return p;
      });
      saveLeaderboardPerformers(next);
      return next;
    });
  };

  // Medal styling helper
  const getRankBadgeStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return {
          bg: 'bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 shadow-lg shadow-amber-500/40 border border-amber-300',
          ring: 'border-amber-400/80 shadow-amber-500/30',
          title: 'Золотой Резонатор'
        };
      case 2:
        return {
          bg: 'bg-gradient-to-br from-slate-200 to-slate-400 text-slate-950 shadow-lg shadow-slate-400/30 border border-slate-200',
          ring: 'border-slate-300/70 shadow-slate-400/20',
          title: 'Серебряный Гармонизатор'
        };
      case 3:
        return {
          bg: 'bg-gradient-to-br from-amber-600 to-amber-800 text-amber-100 shadow-lg shadow-amber-700/30 border border-amber-600',
          ring: 'border-amber-600/70 shadow-amber-700/20',
          title: 'Бронзовый Синхронизатор'
        };
      default:
        return {
          bg: 'bg-slate-800 text-slate-300 border border-slate-700',
          ring: 'border-slate-800',
          title: `Оператор #${rank}`
        };
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900/90 border border-cyan-500/30 p-5 sm:p-6 shadow-2xl backdrop-blur-xl relative overflow-hidden space-y-6">
      {/* Background ambient lighting */}
      <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

      {/* --- HEADER BAR --- */}
      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-amber-950/70 border border-amber-500/40 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-wider">
            <Trophy className="w-3 h-3 text-amber-400" />
            <span>Недельный Лидерборд Когерентности</span>
            <span className="w-1 h-1 rounded-full bg-cyan-400" />
            <span>7-Day Consistency</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span>Топ Операторов: Coherence Bursts</span>
            <span className="text-xs px-2 py-0.5 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono font-bold">
              TOP PERFORMERS
            </span>
          </h3>

          <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
            Пользователи с наиболее стабильными и непрерывными всплесками когерентности за прошедшие 7 дней. Держите фазовый замок ежедневно для подъёма в Зал Славы поля.
          </p>
        </div>

        {/* Action Controls & Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Timeframe selector */}
          <div className="flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono">
            <button
              type="button"
              onClick={() => setTimeframe('week')}
              className={`px-2.5 py-1 rounded-lg transition cursor-pointer font-bold ${
                timeframe === 'week'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              7 Дней
            </button>
            <button
              type="button"
              onClick={() => setTimeframe('all_time')}
              className={`px-2.5 py-1 rounded-lg transition cursor-pointer font-bold ${
                timeframe === 'all_time'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Всё время
            </button>
          </div>

          {/* Metric Selector Dropdown */}
          <div className="flex items-center gap-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs font-mono text-slate-300">
            <span className="text-slate-500 text-[10px] uppercase">Сортировка:</span>
            <select
              value={sortMetric}
              onChange={(e) => setSortMetric(e.target.value as LeaderboardSortMetric)}
              className="bg-transparent text-cyan-300 font-bold focus:outline-none cursor-pointer text-xs"
            >
              <option value="consistency" className="bg-slate-900 text-white">Стабильность %</option>
              <option value="bursts" className="bg-slate-900 text-white">Всего Всплесков</option>
              <option value="quanta" className="bg-slate-900 text-white">Кванты ◈</option>
              <option value="streak" className="bg-slate-900 text-white">Стрик Дней</option>
            </select>
          </div>

          {/* Collapse/Expand Toggle */}
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/70 text-slate-300 hover:text-white transition cursor-pointer"
            title={isExpanded ? 'Свернуть детали лидерборда' : 'Развернуть полный лидерборд'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* --- TOP 3 PODIUM (ЗАЛ СЛАВЫ ПЬЕДЕСТАЛ) --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {topThree.map((performer, idx) => {
          const medal = getRankBadgeStyle(performer.rank);
          const isCheered = cheeredUsers[performer.id];

          return (
            <motion.div
              key={performer.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.08 }}
              className={`relative rounded-2xl p-4 transition-all duration-300 border flex flex-col justify-between space-y-3.5 ${
                performer.rank === 1
                  ? 'bg-gradient-to-b from-amber-950/50 via-slate-950/80 to-slate-950/90 border-amber-500/50 shadow-xl shadow-amber-950/40 ring-1 ring-amber-400/30'
                  : performer.rank === 2
                  ? 'bg-gradient-to-b from-slate-900/60 via-slate-950/80 to-slate-950/90 border-slate-400/40 shadow-lg shadow-slate-900/40'
                  : 'bg-gradient-to-b from-amber-950/30 via-slate-950/80 to-slate-950/90 border-amber-700/40 shadow-lg shadow-amber-950/30'
              }`}
            >
              {/* Crown for #1 */}
              {performer.rank === 1 && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-md shadow-amber-500/50">
                  <Star className="w-3 h-3 fill-slate-950" />
                  <span>Лидер Поля Недели</span>
                </div>
              )}

              {/* Performer Header */}
              <div className="flex items-start justify-between gap-3 pt-1">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-2xl shadow-inner">
                      {performer.avatar}
                    </div>
                    <span className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${medal.bg}`}>
                      {performer.rank}
                    </span>
                  </div>

                  <div>
                    <div className="text-sm font-black text-white flex items-center gap-1.5">
                      <span>{performer.name}</span>
                      <span className="text-[10px] text-amber-400" title={performer.badge.title}>
                        {performer.badge.icon}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono">
                      {performer.handle}
                    </div>
                    <div className="text-[10px] text-cyan-400 font-mono mt-0.5">
                      {performer.dominantBand} • {performer.dominantFrequencyHz} Гц
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xl font-black font-mono text-cyan-300">
                    {performer.consistencyScore}%
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase font-mono">
                    Стабильность
                  </div>
                </div>
              </div>

              {/* 7-Day Sparkline Dots */}
              <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-cyan-400" />
                    <span>Стрик всплесков (7 дней):</span>
                  </span>
                  <span className="text-emerald-400 font-bold">{performer.consecutiveDays}/7 дней</span>
                </div>

                <div className="flex items-center justify-between gap-1">
                  {performer.dayActivity.map((day, dIdx) => (
                    <div
                      key={dIdx}
                      className="flex-1 flex flex-col items-center gap-1"
                      title={`${day.day}: ${day.active ? `${day.burstsCount} всплесков (${day.avgCoherence}%)` : 'Без всплесков'}`}
                    >
                      <div
                        className={`w-full h-2 rounded-full transition-all duration-300 ${
                          day.active
                            ? 'bg-gradient-to-t from-cyan-500 to-emerald-400 shadow-sm shadow-cyan-400/40'
                            : 'bg-slate-800'
                        }`}
                      />
                      <span className="text-[9px] font-mono text-slate-500">{day.day}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2 rounded-xl bg-slate-950/50 border border-slate-800">
                  <div className="text-[10px] text-slate-500 uppercase flex items-center gap-1">
                    <Zap className="w-3 h-3 text-cyan-400" />
                    <span>Всплески</span>
                  </div>
                  <div className="text-sm font-black text-white mt-0.5">
                    {performer.totalBurstsLastWeek} <span className="text-[10px] font-normal text-slate-400">за 7д</span>
                  </div>
                </div>

                <div className="p-2 rounded-xl bg-slate-950/50 border border-slate-800">
                  <div className="text-[10px] text-slate-500 uppercase flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>Кванты</span>
                  </div>
                  <div className="text-sm font-black text-amber-300 mt-0.5">
                    +{performer.quantaGenerated.toLocaleString()} ◈
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onTuneCoherence(performer.peakCoherencePct)}
                  className="flex-1 py-1.5 px-2.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
                  title={`Сонастроиться на пиковый уровень когерентности ${performer.peakCoherencePct}%`}
                >
                  <Radio className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Синхрон ({performer.peakCoherencePct}%)</span>
                </button>

                <button
                  type="button"
                  disabled={isCheered}
                  onClick={() => handleSendCheer(performer)}
                  className={`p-2 rounded-xl border transition cursor-pointer flex items-center justify-center ${
                    isCheered
                      ? 'bg-rose-950/60 border-rose-500/50 text-rose-300'
                      : 'bg-slate-900/90 hover:bg-rose-950/40 border-slate-800 hover:border-rose-500/40 text-slate-300 hover:text-rose-300'
                  }`}
                  title={isCheered ? 'Вы уже отправили благословение' : 'Послать квантовый импульс (+10 ◈)'}
                >
                  <Heart className={`w-3.5 h-3.5 ${isCheered ? 'fill-rose-400 text-rose-400' : ''}`} />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* --- EXTENDED LEADERBOARD (RANKS 4-8) & USER STANDING --- */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-3 pt-2"
          >
            {/* Table / List View */}
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 overflow-hidden divide-y divide-slate-800/80">
              <div className="px-4 py-2.5 bg-slate-950/90 flex items-center justify-between text-[10px] font-mono uppercase text-slate-400">
                <div className="flex items-center gap-6">
                  <span className="w-6 text-center">Ранг</span>
                  <span>Оператор Поля</span>
                </div>
                <div className="flex items-center gap-8 pr-2">
                  <span className="hidden sm:inline">Стрик (7д)</span>
                  <span>Всплески</span>
                  <span className="w-20 text-right">Стабильность</span>
                  <span>Действие</span>
                </div>
              </div>

              {remainingPerformers.map((performer) => {
                const isCheered = cheeredUsers[performer.id];
                const isUser = performer.isCurrentUser;

                return (
                  <div
                    key={performer.id}
                    className={`px-4 py-3 flex items-center justify-between transition ${
                      isUser
                        ? 'bg-cyan-950/40 border-l-4 border-l-cyan-400'
                        : 'hover:bg-slate-900/60'
                    }`}
                  >
                    {/* Rank & User Info */}
                    <div className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                        isUser
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        #{performer.rank}
                      </span>

                      <div className="text-xl">{performer.avatar}</div>

                      <div>
                        <div className="text-xs font-bold text-white flex items-center gap-1.5">
                          <span>{performer.name}</span>
                          {isUser && (
                            <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[9px] font-mono font-bold border border-cyan-500/40">
                              ВЫ
                            </span>
                          )}
                          <span className="text-[10px] text-slate-400">{performer.badge.icon}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono flex items-center gap-2">
                          <span>{performer.handle}</span>
                          <span>•</span>
                          <span className="text-cyan-400">{performer.dominantBand}</span>
                        </div>
                      </div>
                    </div>

                    {/* Performance metrics & actions */}
                    <div className="flex items-center gap-4 sm:gap-8">
                      {/* 7-Day Dots for tablet/desktop */}
                      <div className="hidden sm:flex items-center gap-1">
                        {performer.dayActivity.map((day, idx) => (
                          <span
                            key={idx}
                            className={`w-2 h-2 rounded-full ${
                              day.active ? 'bg-emerald-400 shadow-sm shadow-emerald-400/50' : 'bg-slate-800'
                            }`}
                            title={`${day.day}: ${day.active ? `${day.burstsCount} всплесков` : '0'}`}
                          />
                        ))}
                      </div>

                      {/* Bursts Count */}
                      <div className="text-xs font-mono font-bold text-slate-200 flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 text-cyan-400" />
                        <span>{performer.totalBurstsLastWeek}</span>
                      </div>

                      {/* Consistency % */}
                      <div className="w-20 text-right">
                        <div className="text-sm font-black font-mono text-cyan-300">
                          {performer.consistencyScore}%
                        </div>
                        <div className="text-[9px] font-mono text-slate-500">
                          {performer.consecutiveDays}/7 дней
                        </div>
                      </div>

                      {/* Quick Sync & Cheer CTA */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onTuneCoherence(performer.peakCoherencePct)}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-cyan-950 border border-slate-700 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-300 text-xs font-mono transition cursor-pointer"
                          title={`Сонастроиться на ${performer.peakCoherencePct}%`}
                        >
                          Синхр.
                        </button>

                        <button
                          type="button"
                          disabled={isCheered || isUser}
                          onClick={() => handleSendCheer(performer)}
                          className={`p-1.5 rounded-lg border transition cursor-pointer ${
                            isCheered
                              ? 'bg-rose-950/60 border-rose-500/50 text-rose-300'
                              : isUser
                              ? 'opacity-40 cursor-not-allowed border-slate-800 text-slate-600'
                              : 'bg-slate-900 hover:bg-rose-950/40 border-slate-800 text-slate-400 hover:text-rose-300'
                          }`}
                          title={isUser ? 'Ваш профиль' : 'Послать квантовый импульс'}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isCheered ? 'fill-rose-400 text-rose-400' : ''}`} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* --- USER PERSONAL STANDING CALLOUT --- */}
            {currentUserStanding && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/60 via-purple-950/50 to-slate-950 border border-cyan-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/50 flex items-center justify-center text-cyan-300 font-black font-mono text-base">
                    #{currentUserStanding.rank}
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-black text-white flex items-center gap-2">
                      <span>Ваша позиция в Недельном Лидерборде</span>
                      <span className="text-cyan-400 font-mono">({currentUserStanding.consistencyScore}% Стабильности)</span>
                    </h4>
                    <p className="text-[11px] text-slate-300 mt-0.5">
                      {currentUserStanding.rank <= 3 ? (
                        <span className="text-amber-300 font-semibold">
                          🌟 Вы находитесь на пьедестале Зала Славы! Сохраняйте фазовый замок для удержания кубка.
                        </span>
                      ) : (
                        <span>
                          До Топ-3 (Елена В.): <strong className="text-white font-mono">+8 всплесков</strong> когерентности. Зафиксируйте ещё один всплеск сегодня!
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  {onTriggerBurst && (
                    <button
                      type="button"
                      onClick={onTriggerBurst}
                      className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs font-mono transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-cyan-950/50"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Активировать Всплеск</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
