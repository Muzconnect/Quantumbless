import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Sparkles, Trophy, Award, Send, CheckCircle2, 
  Flame, Radio, Heart, Share2, Compass, Waves
} from 'lucide-react';
import { 
  SocialBadgeData, 
  BadgeRarity 
} from '../types/quantumSocialFeed';
import { 
  getUserShareableBadges, 
  publishBadgePost 
} from '../utils/quantumSocialFeedEngine';

interface QuantumSocialBadgeShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublished?: () => void;
  preselectedBadge?: SocialBadgeData | null;
}

const RARITY_COLORS: Record<BadgeRarity, { border: string; bg: string; text: string; glow: string }> = {
  bronze: { border: 'border-amber-700/60', bg: 'from-amber-950/40 to-slate-900', text: 'text-amber-400', glow: 'rgba(217, 119, 6, 0.25)' },
  silver: { border: 'border-slate-400/60', bg: 'from-slate-800/50 to-slate-900', text: 'text-slate-200', glow: 'rgba(148, 163, 184, 0.25)' },
  gold: { border: 'border-amber-400/70', bg: 'from-amber-900/40 to-slate-900', text: 'text-amber-300', glow: 'rgba(245, 158, 11, 0.35)' },
  platinum: { border: 'border-cyan-400/70', bg: 'from-cyan-950/50 to-slate-900', text: 'text-cyan-300', glow: 'rgba(6, 182, 212, 0.35)' },
  legendary: { border: 'border-purple-500/70', bg: 'from-purple-950/50 to-slate-900', text: 'text-purple-300', glow: 'rgba(168, 85, 247, 0.4)' },
  diamond: { border: 'border-rose-400/80', bg: 'from-rose-950/50 to-slate-900', text: 'text-rose-300', glow: 'rgba(244, 63, 94, 0.45)' }
};

const SUGGESTED_TAGS = [
  '#Focus10', '#DeepCoherence', '#StreakWarrior', 
  '#HemiSync', '#Samadhi', '#SchumannResonance', 
  '#Biohacking', '#InnerStillness'
];

export const QuantumSocialBadgeShareModal: React.FC<QuantumSocialBadgeShareModalProps> = ({
  isOpen,
  onClose,
  onPublished,
  preselectedBadge
}) => {
  const [availableBadges, setAvailableBadges] = useState<SocialBadgeData[]>([]);
  const [selectedBadge, setSelectedBadge] = useState<SocialBadgeData | null>(null);
  const [reflectionText, setReflectionText] = useState('');
  const [authorName, setAuthorName] = useState('Оператор Сознания');
  const [selectedTag, setSelectedTag] = useState('#DeepCoherence');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const badges = getUserShareableBadges();
      setAvailableBadges(badges);
      if (preselectedBadge) {
        setSelectedBadge(preselectedBadge);
      } else if (badges.length > 0) {
        setSelectedBadge(badges[0]);
      }
      // Load saved author name if available
      try {
        const saved = localStorage.getItem('quantum_operator_name');
        if (saved) setAuthorName(saved);
      } catch {}
    }
  }, [isOpen, preselectedBadge]);

  if (!isOpen) return null;

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBadge) return;

    setIsSubmitting(true);
    try {
      localStorage.setItem('quantum_operator_name', authorName.trim() || 'Оператор Сознания');
    } catch {}

    setTimeout(() => {
      publishBadgePost({
        authorName: authorName.trim() || 'Оператор Сознания',
        authorAvatar: selectedBadge.badgeIcon || '🧘',
        authorArchetype: selectedBadge.source === 'streak_tracker' ? 'Мастер Стрика' :
                         selectedBadge.source === 'coherence_arena' ? 'Гармонизатор Арены' : 'Пилот Квантового Поля',
        authorFrequencyHz: selectedBadge.frequencyHz || 528,
        badge: selectedBadge,
        reflectionText: reflectionText.trim() || `Успешно закреплен артефакт «${selectedBadge.badgeName}» в едином квантовом поле! Сохраняем резонанс и когерентность.`,
        intentionTag: selectedTag,
        locationOrChamber: selectedBadge.source === 'coherence_arena' ? 'HemiSync Coherence Arena' : 'Персональный Резонатор'
      });

      setIsSubmitting(false);
      setReflectionText('');
      if (onPublished) onPublished();
      onClose();
    }, 400);
  };

  const rarityStyle = selectedBadge 
    ? (RARITY_COLORS[selectedBadge.rarity] || RARITY_COLORS.gold)
    : RARITY_COLORS.gold;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          className="relative w-full max-w-2xl my-auto rounded-3xl bg-slate-900 border border-cyan-500/30 shadow-2xl shadow-cyan-950/50 overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                <Share2 className="w-5 h-5 animate-pulse" />
              </span>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                  <span>Трансляция Значка в Социальную Ленту</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-bold">
                    +20 ◈ КВАНТОВ
                  </span>
                </h3>
                <p className="text-xs text-slate-400">
                  Поделитесь личным рекордом и вдохновите глобальное сообщество
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handlePublish} className="p-6 overflow-y-auto space-y-6 flex-1">
            
            {/* 1. Badge Selector */}
            <div>
              <label className="block text-xs font-mono uppercase font-bold text-slate-400 mb-2 flex items-center justify-between">
                <span>Выберите Достижение для Публикации:</span>
                <span className="text-cyan-400 font-normal">Доступно: {availableBadges.length}</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1">
                {availableBadges.map((badge) => {
                  const isSelected = selectedBadge?.badgeId === badge.badgeId;
                  const bRarity = RARITY_COLORS[badge.rarity] || RARITY_COLORS.gold;

                  return (
                    <button
                      key={badge.badgeId}
                      type="button"
                      onClick={() => setSelectedBadge(badge)}
                      className={`p-3 rounded-2xl text-left border transition flex items-center gap-3 cursor-pointer ${
                        isSelected 
                          ? `${bRarity.border} bg-slate-800/90 shadow-md ring-1 ring-cyan-400/40` 
                          : 'border-slate-800 bg-slate-950/50 hover:bg-slate-800/50 text-slate-400'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-xl flex-shrink-0">
                        {badge.badgeIcon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                          {badge.badgeName}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono truncate flex items-center gap-1.5 mt-0.5">
                          <span className={bRarity.text}>{badge.sourceLabel}</span>
                          {badge.coherenceScore && (
                            <>
                              <span>•</span>
                              <span className="text-emerald-400 font-bold">{badge.coherenceScore}%</span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Holographic Preview Card */}
            {selectedBadge && (
              <div className="space-y-1.5">
                <span className="text-[11px] font-mono text-slate-400 uppercase font-semibold">
                  Предпросмотр Карточки в Ленте:
                </span>
                <div 
                  className={`p-4 rounded-2xl bg-gradient-to-br ${rarityStyle.bg} border ${rarityStyle.border} relative overflow-hidden`}
                  style={{ boxShadow: `0 0 20px ${rarityStyle.glow}` }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-slate-950/80 border border-slate-700 flex items-center justify-center text-3xl shadow-lg flex-shrink-0">
                      {selectedBadge.badgeIcon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[10px] uppercase font-mono font-black ${rarityStyle.text}`}>
                          {selectedBadge.rarity} артефакт
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-950/80 border border-slate-800 text-slate-400 font-mono">
                          {selectedBadge.sourceLabel}
                        </span>
                      </div>
                      <h4 className="text-sm sm:text-base font-black text-white truncate mt-0.5">
                        {selectedBadge.badgeName}
                      </h4>
                      <p className="text-xs text-slate-300 line-clamp-1 mt-0.5">
                        {selectedBadge.description}
                      </p>
                    </div>
                  </div>

                  {/* Telemetry pill */}
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-800/80 text-[11px] font-mono text-slate-400 flex-wrap">
                    {selectedBadge.coherenceScore && (
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-bold">
                        Когерентность: {selectedBadge.coherenceScore}%
                      </span>
                    )}
                    {selectedBadge.streakDays && (
                      <span className="px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 font-bold">
                        Стрик: {selectedBadge.streakDays} дн.
                      </span>
                    )}
                    {selectedBadge.sessionDurationSec && (
                      <span className="px-2 py-0.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">
                        Удержание: {Math.floor(selectedBadge.sessionDurationSec / 60)}м {selectedBadge.sessionDurationSec % 60}с
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 3. Operator Name & Tag */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase font-bold text-slate-400 mb-1.5">
                  Ваш Псевдоним в Поле:
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Оператор Сознания"
                  maxLength={30}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 text-white text-xs font-medium focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono uppercase font-bold text-slate-400 mb-1.5">
                  Квантовый Тег Намерения:
                </label>
                <input
                  type="text"
                  value={selectedTag}
                  onChange={(e) => setSelectedTag(e.target.value)}
                  placeholder="#Focus10"
                  maxLength={25}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-500 text-cyan-300 text-xs font-mono focus:outline-none"
                />
              </div>
            </div>

            {/* Suggested Tags */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-mono text-slate-500 uppercase">Быстрые теги:</span>
              {SUGGESTED_TAGS.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`text-[11px] font-mono px-2 py-0.5 rounded-lg border transition cursor-pointer ${
                    selectedTag === tag 
                      ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300' 
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* 4. Reflection / Note */}
            <div>
              <label className="block text-xs font-mono uppercase font-bold text-slate-400 mb-1.5 flex items-center justify-between">
                <span>Личное Осознание / Заметка к Значку:</span>
                <span className="text-slate-500 font-normal">{reflectionText.length}/350</span>
              </label>
              <textarea
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                placeholder="Опишите ваше состояние сознания, инсайт во время удержания фазы или слова благодарности общему полю..."
                maxLength={350}
                rows={3}
                className="w-full p-3 rounded-2xl bg-slate-950 border border-slate-800 focus:border-cyan-500 text-white text-xs leading-relaxed focus:outline-none resize-none"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition cursor-pointer"
              >
                Отмена
              </button>

              <button
                type="submit"
                disabled={!selectedBadge || isSubmitting}
                className={`flex-1 py-3 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-xl ${
                  !selectedBadge || isSubmitting
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-cyan-500 via-purple-500 to-amber-500 hover:from-cyan-400 hover:to-amber-400 text-slate-950 shadow-cyan-950/60'
                }`}
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'Публикация в поле...' : 'Опубликовать Значок в Ленту (+20 ◈)'}</span>
              </button>
            </div>

          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
