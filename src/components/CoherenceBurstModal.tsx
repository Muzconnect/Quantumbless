import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Zap, Sparkles, Volume2, Share2, CheckCircle2, 
  Users, Flame, Shield, Radio, Compass, Heart, ArrowUpRight 
} from 'lucide-react';
import { CoherenceBurst } from '../types/coherenceBurst';
import { coherenceBurstService } from '../utils/coherenceBurstService';
import { engine } from '../quantumbless';

interface CoherenceBurstModalProps {
  isOpen: boolean;
  burst: CoherenceBurst | null;
  onClose: () => void;
  onPublished?: () => void;
}

const BURST_INTENTIONS = [
  '#CoherenceBurst',
  '#ФазовыйЗамок',
  '#КвантовоеЕдинство',
  '#СинхронияПоля',
  '#Резонанс528Hz',
  '#Суперпозиция'
];

export const CoherenceBurstModal: React.FC<CoherenceBurstModalProps> = ({
  isOpen,
  burst,
  onClose,
  onPublished
}) => {
  const [reflectionText, setReflectionText] = useState<string>('');
  const [selectedTag, setSelectedTag] = useState<string>('#CoherenceBurst');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isDone, setIsDone] = useState<boolean>(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  useEffect(() => {
    if (burst) {
      const entity = burst.targetEntity;
      const defaultText = `Зафиксирован квантовый всплеск когерентности на уровне ${burst.matchedScore}% с ${entity.name}! Поле активировало взаимное усиление на частоте ${burst.resonanceHz || 528} Гц. Благодарю за резонанс!`;
      setReflectionText(defaultText);
      setIsDone(false);
    }
  }, [burst]);

  if (!isOpen || !burst) return null;

  const entity = burst.targetEntity;
  const isGroup = burst.type === 'group_match';

  const handlePlaySound = () => {
    setIsPlayingAudio(true);
    coherenceBurstService.playBurstHarmonicChime(burst.resonanceHz || 528);
    setTimeout(() => setIsPlayingAudio(false), 1200);
  };

  const handlePublishToFeed = async () => {
    if (!reflectionText.trim()) return;
    setIsSubmitting(true);

    const success = await coherenceBurstService.celebrateBurstInFeed(burst, reflectionText);
    setIsSubmitting(false);

    if (success) {
      setIsDone(true);
      if (onPublished) onPublished();
      setTimeout(() => {
        onClose();
      }, 1600);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 15 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="relative w-full max-w-2xl rounded-3xl bg-slate-900 border border-cyan-400/50 shadow-2xl shadow-cyan-950/80 overflow-hidden my-8"
        style={{
          boxShadow: '0 0 50px rgba(6, 182, 212, 0.25), inset 0 0 30px rgba(168, 85, 247, 0.15)'
        }}
      >
        {/* Top Header Glow Bar */}
        <div className="h-2 w-full bg-gradient-to-r from-cyan-400 via-purple-500 to-amber-400 animate-pulse" />

        {/* Ambient background spheres */}
        <div className="absolute top-10 -right-16 w-60 h-60 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 -left-16 w-60 h-60 rounded-full bg-purple-500/10 blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-2xl bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-white transition border border-slate-800 z-20 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-8 space-y-6 relative z-10">

          {/* Triumph Header */}
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/90 border border-cyan-400/50 text-cyan-300 text-xs font-mono font-black uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>COHERENCE BURST EVENT</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              <span>ФАЗОВЫЙ ЗАМОК</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Квантовый Всплеск Когерентности!
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto leading-relaxed">
              Ваш уровень когерентности синхронизировался с {isGroup ? 'группой' : 'оператором'}{' '}
              <strong className="text-cyan-300">{entity.name}</strong> на отметке{' '}
              <span className="text-amber-300 font-mono font-black">{burst.matchedScore}%</span> (дельта фазы Δ{burst.phaseDelta}%).
            </p>
          </div>

          {/* Synchrony Visualization Dual Halo */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-950/60 via-purple-950/40 to-slate-950 border border-cyan-500/30 flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
            
            {/* Operator Card */}
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="w-16 h-16 rounded-2xl bg-slate-950 border-2 border-cyan-400 flex items-center justify-center text-3xl shadow-xl shadow-cyan-950/60 flex-shrink-0">
                🧘
              </div>
              <div>
                <div className="text-[10px] font-mono uppercase text-slate-400">Вы (Оператор)</div>
                <div className="text-sm font-black text-white">Квантовый Центр</div>
                <div className="text-xs font-mono text-cyan-300 font-bold">
                  {burst.clientScore}% Когерентность
                </div>
              </div>
            </div>

            {/* Central Resonant Wave Connector */}
            <div className="flex flex-col items-center justify-center space-y-1">
              <div className="px-3 py-1 rounded-full bg-slate-950/90 border border-amber-400/50 text-amber-300 font-mono text-xs font-black shadow-md flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                <span>Δ {burst.phaseDelta}% РЕЗОНАНС</span>
              </div>
              <div className="text-[11px] font-mono text-purple-300">
                {burst.resonanceHz} Гц (Solfeggio)
              </div>
            </div>

            {/* Matched Peer/Group Card */}
            <div className="flex items-center gap-3 w-full sm:w-auto justify-end sm:justify-start">
              <div className="text-right">
                <div className="text-[10px] font-mono uppercase text-slate-400">
                  {isGroup ? 'Групповой Круг' : 'Оператор Поля'}
                </div>
                <div className="text-sm font-black text-white">{entity.name}</div>
                <div className="text-xs font-mono text-amber-300 font-bold">
                  {burst.matchedScore}% Когерентность
                </div>
              </div>
              <div className="w-16 h-16 rounded-2xl bg-slate-950 border-2 border-amber-400 flex items-center justify-center text-3xl shadow-xl shadow-amber-950/60 flex-shrink-0">
                {entity.avatar || (isGroup ? '🌐' : '⚡')}
              </div>
            </div>

          </div>

          {/* Reward Metrics Grid */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 text-center">
              <div className="text-[10px] font-mono uppercase text-slate-400">Кванты Блага</div>
              <div className="text-lg font-black text-amber-300 font-mono">
                +{burst.quantaReward} ◈
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 text-center">
              <div className="text-[10px] font-mono uppercase text-slate-400">Множитель Синергии</div>
              <div className="text-lg font-black text-cyan-300 font-mono">
                x{burst.multiplier}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 text-center">
              <div className="text-[10px] font-mono uppercase text-slate-400">Длительность Окна</div>
              <div className="text-lg font-black text-purple-300 font-mono">
                {burst.durationSeconds}с
              </div>
            </div>
          </div>

          {/* Sound Preview Action */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <Volume2 className="w-4 h-4 text-cyan-400" />
              <span>Звуковой отклик гармоники <strong>{burst.resonanceHz} Гц</strong></span>
            </div>
            <button
              type="button"
              onClick={handlePlaySound}
              disabled={isPlayingAudio}
              className="px-3 py-1.5 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/50 text-cyan-300 text-xs font-mono font-bold transition cursor-pointer"
            >
              {isPlayingAudio ? 'Звучит...' : 'Прослушать Частоту'}
            </button>
          </div>

          {/* Reflection Composer */}
          <div className="space-y-2">
            <label className="text-xs font-mono uppercase text-slate-400 font-bold block">
              Трансляция в Quantum Social Feed:
            </label>
            <textarea
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              rows={3}
              placeholder="Поделитесь вашим состоянием и вдохновением с сообществом..."
              className="w-full p-3.5 rounded-2xl bg-slate-950 border border-slate-800 focus:border-cyan-400 text-white text-xs sm:text-sm focus:outline-none placeholder:text-slate-500"
            />

            {/* Quick Intention Chips */}
            <div className="flex items-center gap-1.5 flex-wrap pt-1">
              {BURST_INTENTIONS.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition cursor-pointer ${
                    selectedTag === tag
                      ? 'bg-cyan-500 text-slate-950 font-black'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          {/* Modal Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-2xl bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white text-xs font-bold transition border border-slate-800 cursor-pointer"
            >
              Закрыть
            </button>

            <button
              type="button"
              onClick={handlePublishToFeed}
              disabled={isSubmitting || isDone}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-purple-500 to-amber-400 hover:from-cyan-300 hover:to-amber-300 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-xl shadow-cyan-950/60 transition cursor-pointer disabled:opacity-50"
            >
              {isDone ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-slate-950" />
                  <span>Опубликовано! (+{burst.quantaReward} ◈)</span>
                </>
              ) : isSubmitting ? (
                <span>Трансляция в поле...</span>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-slate-950" />
                  <span>Транслировать Всплеск (+{burst.quantaReward} ◈)</span>
                </>
              )}
            </button>
          </div>

        </div>
      </motion.div>
    </div>
  );
};
