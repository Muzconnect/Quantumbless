import React from 'react';
import { motion } from 'motion/react';
import { 
  Trophy, Sparkles, Flame, Zap, Shield, Crown, 
  CheckCircle2, ArrowRight, Star, Award, Lock, Eye
} from 'lucide-react';
import { STREAK_MILESTONES_DATA, StreakMilestoneDay, StreakMilestoneInfo } from './StreakMilestoneCelebrationModal';

export interface StreakMilestonesShowcaseProps {
  currentStreakDays: number;
  unlockedMilestoneDays: number[];
  onOpenMilestoneModal: (days: StreakMilestoneDay) => void;
  onSimulateStreak?: (days: number) => void;
}

export const StreakMilestonesShowcase: React.FC<StreakMilestonesShowcaseProps> = ({
  currentStreakDays,
  unlockedMilestoneDays,
  onOpenMilestoneModal,
  onSimulateStreak
}) => {
  const milestoneList: StreakMilestoneDay[] = [7, 30, 100];

  return (
    <div id="streakMilestonesShowcase" className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-6">
      {/* Header with Title and Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-400 mb-1">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Система Монументальных Рубежей (Milestone System)</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Квантовые Рубежи Нейропластичности: 7, 30 и 100 Дней
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            При достижении каждого ключевого рубежа активируется торжественная визуальная анимация, начисление бонусных квантов и очков XP, а также разблокируются постоянные перки когерентности.
          </p>
        </div>

        {/* Quick Simulation / Testing Trigger Bar */}
        {onSimulateStreak && (
          <div className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-slate-950/80 border border-slate-800 shrink-0">
            <span className="text-[10px] font-mono text-slate-400 uppercase px-1">
              Тест Рубежей:
            </span>
            <button
              type="button"
              id="simulate7DaysBtn"
              onClick={() => onSimulateStreak(7)}
              className="px-2.5 py-1 rounded-xl bg-emerald-950/80 hover:bg-emerald-900/80 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold transition cursor-pointer flex items-center gap-1 shadow-sm"
              title="Симулировать достижение 7-дневного стрика"
            >
              <span>⚡ 7 дн</span>
            </button>
            <button
              type="button"
              id="simulate30DaysBtn"
              onClick={() => onSimulateStreak(30)}
              className="px-2.5 py-1 rounded-xl bg-purple-950/80 hover:bg-purple-900/80 border border-purple-500/40 text-purple-300 text-xs font-mono font-bold transition cursor-pointer flex items-center gap-1 shadow-sm"
              title="Симулировать достижение 30-дневного стрика"
            >
              <span>🌙 30 дн</span>
            </button>
            <button
              type="button"
              id="simulate100DaysBtn"
              onClick={() => onSimulateStreak(100)}
              className="px-2.5 py-1 rounded-xl bg-amber-950/80 hover:bg-amber-900/80 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold transition cursor-pointer flex items-center gap-1 shadow-sm"
              title="Симулировать достижение 100-дневного стрика"
            >
              <span>👑 100 дн</span>
            </button>
          </div>
        )}
      </div>

      {/* 3 Major Milestone Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {milestoneList.map((day) => {
          const info = STREAK_MILESTONES_DATA[day];
          const isReached = currentStreakDays >= day;
          const isUnlocked = unlockedMilestoneDays.includes(day) || isReached;
          const progressPercent = Math.min(100, Math.round((currentStreakDays / day) * 100));
          const daysRemaining = Math.max(0, day - currentStreakDays);

          return (
            <div
              key={day}
              id={`milestoneCard${day}Days`}
              className={`p-5 rounded-3xl border transition-all flex flex-col justify-between relative overflow-hidden group ${
                isReached
                  ? 'bg-slate-900/95 shadow-xl shadow-slate-950'
                  : 'bg-slate-950/70 border-slate-850 hover:border-slate-700'
              }`}
              style={{
                borderColor: isReached ? info.themeColor : undefined,
                boxShadow: isReached ? `0 0 25px -5px ${info.accentGlow}` : undefined
              }}
            >
              {/* Subtle background glow */}
              <div 
                className="absolute top-0 right-0 w-36 h-36 rounded-full blur-3xl pointer-events-none opacity-15 transition-opacity"
                style={{ background: info.themeColor }}
              />

              <div>
                {/* Top Row: Rarity Badge & Day Chip */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span 
                    className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border"
                    style={{ 
                      borderColor: `${info.themeColor}55`, 
                      color: info.themeColor,
                      backgroundColor: `${info.themeColor}15`
                    }}
                  >
                    {info.rarity === 'legendary' ? 'Легендарный' : info.rarity === 'epic' ? 'Эпический' : 'Редкий'} рубеж
                  </span>

                  <span 
                    className="text-xs font-mono font-black px-2.5 py-0.5 rounded-full text-slate-950"
                    style={{ background: info.themeColor }}
                  >
                    {day} ДНЕЙ
                  </span>
                </div>

                {/* Milestone Icon & Title */}
                <div className="flex items-start gap-3 my-2">
                  <div 
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-lg border"
                    style={{ 
                      background: `linear-gradient(135deg, #0f172a 0%, ${info.themeColor}25 100%)`,
                      borderColor: `${info.themeColor}60`
                    }}
                  >
                    {info.icon}
                  </div>

                  <div>
                    <h4 className="text-base font-extrabold text-white leading-snug">
                      {info.title}
                    </h4>
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5" style={{ color: isReached ? info.themeColor : undefined }}>
                      {info.stageName}
                    </p>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-400">
                      Прогресс: <strong className="text-white">{currentStreakDays}</strong> / {day} дн
                    </span>
                    <span className="font-bold" style={{ color: info.themeColor }}>
                      {isReached ? 'Достигнуто! ✓' : `${progressPercent}%`}
                    </span>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${progressPercent}%`,
                        background: `linear-gradient(90deg, #f59e0b, ${info.themeColor})`
                      }}
                    />
                  </div>

                  {!isReached && (
                    <div className="text-[10px] font-mono text-slate-500 text-right">
                      Осталось: {daysRemaining} {daysRemaining === 1 ? 'день' : daysRemaining < 5 ? 'дня' : 'дней'}
                    </div>
                  )}
                </div>

                {/* Rewards Grid Pill */}
                <div className="mt-4 p-2.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-around text-xs font-mono">
                  <div className="text-center">
                    <span className="text-[10px] text-slate-500 block uppercase">XP Бонус</span>
                    <span className="font-bold text-amber-300">+{info.xpBonus}</span>
                  </div>
                  <div className="w-px h-6 bg-slate-800" />
                  <div className="text-center">
                    <span className="text-[10px] text-slate-500 block uppercase">Кванты</span>
                    <span className="font-bold text-cyan-300">+{info.quantaBonus} ◈</span>
                  </div>
                </div>

                {/* Key Perk preview */}
                <div className="mt-3 text-[11px] text-slate-400 flex items-center gap-1.5 line-clamp-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{info.perks[0]}</span>
                </div>
              </div>

              {/* Bottom Action Button: Open Congratulatory Modal / Animation */}
              <div className="mt-5 pt-3 border-t border-slate-800/80">
                <button
                  type="button"
                  id={`openMilestoneBtn${day}`}
                  onClick={() => onOpenMilestoneModal(day)}
                  className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs transition cursor-pointer flex items-center justify-center gap-2 select-none shadow-md ${
                    isReached
                      ? 'text-slate-950 hover:brightness-110 shadow-lg'
                      : 'bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700'
                  }`}
                  style={{
                    background: isReached ? `linear-gradient(90deg, #f59e0b 0%, ${info.themeColor} 100%)` : undefined,
                    boxShadow: isReached ? `0 4px 15px -2px ${info.accentGlow}` : undefined
                  }}
                >
                  {isReached ? (
                    <>
                      <Sparkles className="w-4 h-4 fill-current text-slate-950" />
                      <span>Запустить Торжество ({day}д)</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 text-slate-400" />
                      <span>Предпросмотр Триумфа</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
