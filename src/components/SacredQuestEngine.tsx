import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, Sparkles, CheckCircle2, Shield, Zap, 
  Flame, Award, Lock, Unlock, ArrowRight, Star, RefreshCw
} from 'lucide-react';
import { engine } from '../quantumbless';
import { bioacousticEngine } from '../utils/quantumBioacoustics';
import { HoloMandala3D } from './HoloMandala3D';

interface QuantumQuest {
  id: string;
  title: string;
  category: 'breath' | 'mind' | 'heart' | 'dreams' | 'sound';
  description: string;
  quantaReward: number;
  xpReward: number;
  isCompleted: boolean;
  icon: string;
}

const INITIAL_DAILY_QUESTS: QuantumQuest[] = [
  {
    id: 'quest_breath_coherence',
    title: 'Сердечно-Дыхательный Резонанс',
    category: 'breath',
    description: 'Завершить 5 минут осознанного дыхания в режиме 5.5s Когерентности',
    quantaReward: 25,
    xpReward: 50,
    isCompleted: false,
    icon: '🫁'
  },
  {
    id: 'quest_sound_solfeggio',
    title: 'Звуковая Ванна Сольфеджио 528 Гц',
    category: 'sound',
    description: 'Погрузиться на 7 минут в целительную частоту ДНК в Bioacoustic Sound Lab',
    quantaReward: 20,
    xpReward: 45,
    isCompleted: false,
    icon: '🧬'
  },
  {
    id: 'quest_dream_journal',
    title: 'Якорь Подсознания',
    category: 'dreams',
    description: 'Записать ночной сон или утренний инсайт в дневнике снов',
    quantaReward: 20,
    xpReward: 40,
    isCompleted: false,
    icon: '🌙'
  },
  {
    id: 'quest_gratitude_trinity',
    title: 'Триединство Благодарности',
    category: 'heart',
    description: 'Отметить 3 дара поля в модуле Квантовой Благодарности',
    quantaReward: 15,
    xpReward: 30,
    isCompleted: false,
    icon: '✨'
  },
  {
    id: 'quest_oracle_inquiry',
    title: 'Расклад Квантового Оракула',
    category: 'mind',
    description: 'Открыть расклад синхроничности и определить 1 квантовый шаг на день',
    quantaReward: 25,
    xpReward: 50,
    isCompleted: false,
    icon: '🔮'
  }
];

const ASCENSION_RANKS = [
  { rank: 1, name: 'Квантовый Неофит', minXp: 0, maxXp: 200, badge: '🌱', perk: 'Доступ к базовым частотам и пранаямам' },
  { rank: 2, name: 'Искатель Резонанса', minXp: 200, maxXp: 600, badge: '🌊', perk: 'Разблокирована 3D Меркаба и частота 432 Гц' },
  { rank: 3, name: 'Мастер Пранаямы', minXp: 600, maxXp: 1400, badge: '⚡', perk: 'Разблокирован Икосаэдр и частота 528 Гц' },
  { rank: 4, name: 'Квантовый Алхимик', minXp: 1400, maxXp: 3000, badge: '👑', perk: 'Разблокирован Додекаэдр и МАК-Синтез' },
  { rank: 5, name: 'Архитектор Реальности', minXp: 3000, maxXp: 99999, badge: '🌌', perk: 'Полный доступ к Тору Метатрона и сиддхи' }
];

const QUEST_STORAGE_KEY = 'quantum_daily_quests_v1';
const XP_STORAGE_KEY = 'quantum_user_xp_v1';

export const SacredQuestEngine: React.FC = () => {
  const [quests, setQuests] = useState<QuantumQuest[]>(INITIAL_DAILY_QUESTS);
  const [userXp, setUserXp] = useState(380);
  const [activeTab, setActiveTab] = useState<'quests' | '3d_mandala' | 'ranks'>('quests');
  const [unlockedMandalas, setUnlockedMandalas] = useState<string[]>(['merkaba', 'icosahedron']);

  useEffect(() => {
    try {
      const storedQuests = localStorage.getItem(QUEST_STORAGE_KEY);
      if (storedQuests) {
        setQuests(JSON.parse(storedQuests));
      }
      const storedXp = localStorage.getItem(XP_STORAGE_KEY);
      if (storedXp) {
        setUserXp(parseInt(storedXp));
      }
    } catch (_) {}
  }, []);

  const currentRank = ASCENSION_RANKS.find(r => userXp >= r.minXp && userXp < r.maxXp) || ASCENSION_RANKS[ASCENSION_RANKS.length - 1];
  const nextRank = ASCENSION_RANKS.find(r => r.rank === currentRank.rank + 1);
  const rankProgress = nextRank 
    ? Math.min(100, Math.round(((userXp - currentRank.minXp) / (nextRank.minXp - currentRank.minXp)) * 100))
    : 100;

  const handleCompleteQuest = (questId: string) => {
    const quest = quests.find(q => q.id === questId);
    if (!quest || quest.isCompleted) return;

    bioacousticEngine.playInsightChime(963);

    const updated = quests.map(q => q.id === questId ? { ...q, isCompleted: true } : q);
    setQuests(updated);

    const newXp = userXp + quest.xpReward;
    setUserXp(newXp);

    try {
      localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(updated));
      localStorage.setItem(XP_STORAGE_KEY, newXp.toString());
      engine?.addQuanta?.(quest.quantaReward, `Квест: ${quest.title}`);
    } catch (_) {}
  };

  const handleResetQuests = () => {
    const reset = INITIAL_DAILY_QUESTS.map(q => ({ ...q, isCompleted: false }));
    setQuests(reset);
    try {
      localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(reset));
    } catch (_) {}
    bioacousticEngine.playInsightChime(528);
  };

  const completedCount = quests.filter(q => q.isCompleted).length;

  return (
    <div 
      id="sacredQuestEngineSection"
      className="panel"
      style={{
        borderRadius: '16px',
        border: '1px solid rgba(72, 187, 120, 0.3)',
        background: 'linear-gradient(180deg, rgba(10, 22, 28, 0.95) 0%, rgba(6, 12, 18, 0.98) 100%)',
        padding: '24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.45)',
        marginTop: '24px'
      }}
    >
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '22px' }}>🎮</span>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: 'var(--txt)' }}>
              Квантовые Квесты & 3D Голо-Мандала
            </h3>
            <span style={{ 
              fontSize: '10px', 
              fontFamily: 'var(--font-mono)', 
              background: 'rgba(72, 187, 120, 0.15)', 
              color: '#68d391', 
              padding: '2px 8px', 
              borderRadius: '6px',
              border: '1px solid rgba(72, 187, 120, 0.3)'
            }}>
              SACRED QUEST ENGINE
            </span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--txt-dim)' }}>
            Цепочки ежедневных квантовых ритуалов, уровни восхождения и 3D-генератор сакральной геометрии
          </p>
        </div>

        {/* View Toggle */}
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            type="button"
            onClick={() => setActiveTab('quests')}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              border: activeTab === 'quests' ? '1px solid #48bb78' : '1px solid var(--line2)',
              background: activeTab === 'quests' ? 'rgba(72, 187, 120, 0.2)' : 'transparent',
              color: activeTab === 'quests' ? '#68d391' : 'var(--txt-dim)',
              cursor: 'pointer'
            }}
          >
            🎯 Ежедневные Квесты ({completedCount}/{quests.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('3d_mandala')}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              border: activeTab === '3d_mandala' ? '1px solid var(--gold)' : '1px solid var(--line2)',
              background: activeTab === '3d_mandala' ? 'rgba(232, 180, 90, 0.2)' : 'transparent',
              color: activeTab === '3d_mandala' ? 'var(--gold)' : 'var(--txt-dim)',
              cursor: 'pointer'
            }}
          >
            ✡️ 3D Голо-Мандала
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ranks')}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              border: activeTab === 'ranks' ? '1px solid #b794f4' : '1px solid var(--line2)',
              background: activeTab === 'ranks' ? 'rgba(183, 148, 244, 0.2)' : 'transparent',
              color: activeTab === 'ranks' ? '#b794f4' : 'var(--txt-dim)',
              cursor: 'pointer'
            }}
          >
            👑 Ранги Восхождения
          </button>
        </div>
      </div>

      {/* Ascension Level Banner */}
      <div style={{
        padding: '16px',
        borderRadius: '12px',
        border: '1px solid var(--line2)',
        background: 'rgba(255, 255, 255, 0.02)',
        marginBottom: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '14px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '28px' }}>{currentRank.badge}</span>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 600, color: '#fff' }}>
              Ранг {currentRank.rank}: {currentRank.name}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>
              {currentRank.perk}
            </div>
          </div>
        </div>

        <div style={{ minWidth: '200px', flex: 1, maxWidth: '300px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' }}>
            <span style={{ color: 'var(--txt-dim)' }}>Опыт Эволюции (XP)</span>
            <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--gold)' }}>
              {userXp} / {nextRank ? nextRank.minXp : 'MAX'} XP
            </span>
          </div>
          <div style={{ height: '6px', borderRadius: '3px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden' }}>
            <div style={{ width: `${rankProgress}%`, height: '100%', background: 'linear-gradient(90deg, #48bb78, #e8b45a)', transition: 'width 0.4s' }} />
          </div>
        </div>
      </div>

      {/* TAB 1: Daily Quests */}
      {activeTab === 'quests' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <span style={{ fontSize: '12px', color: 'var(--txt-dim)' }}>
              Выполняйте ритуалы дня для накопления Квантов и открытия новых мандал
            </span>
            <button
              type="button"
              onClick={handleResetQuests}
              style={{
                fontSize: '11px',
                padding: '4px 8px',
                borderRadius: '6px',
                border: '1px solid var(--line2)',
                background: 'transparent',
                color: 'var(--txt-dim)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <RefreshCw size={12} />
              <span>Сбросить на новый день</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {quests.map(quest => (
              <div
                key={quest.id}
                style={{
                  padding: '14px 16px',
                  borderRadius: '10px',
                  border: quest.isCompleted ? '1px solid rgba(72, 187, 120, 0.4)' : '1px solid var(--line2)',
                  background: quest.isCompleted ? 'rgba(72, 187, 120, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '22px' }}>{quest.icon}</span>
                  <div>
                    <strong style={{ fontSize: '13px', color: quest.isCompleted ? '#9ae6b4' : '#fff' }}>
                      {quest.title}
                    </strong>
                    <p style={{ margin: '2px 0 0', fontSize: '11px', color: 'var(--txt-dim)' }}>
                      {quest.description}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                    <div style={{ color: 'var(--gold)' }}>+{quest.quantaReward} ⚡</div>
                    <div style={{ color: 'var(--cyan)' }}>+{quest.xpReward} XP</div>
                  </div>

                  {quest.isCompleted ? (
                    <span style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '4px', 
                      color: '#48bb78', 
                      fontSize: '11px', 
                      fontWeight: 600,
                      padding: '4px 10px',
                      background: 'rgba(72, 187, 120, 0.15)',
                      borderRadius: '20px'
                    }}>
                      <CheckCircle2 size={13} />
                      <span>Выполнено</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleCompleteQuest(quest.id)}
                      style={{
                        padding: '6px 14px',
                        borderRadius: '6px',
                        background: 'linear-gradient(135deg, #48bb78, #5cd6e8)',
                        border: 'none',
                        color: '#000',
                        fontWeight: 600,
                        fontSize: '11px',
                        cursor: 'pointer'
                      }}
                    >
                      Завершить
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: 3D Holo-Mandala */}
      {activeTab === '3d_mandala' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', alignItems: 'center' }}>
          <div>
            <h4 style={{ margin: '0 0 8px', fontSize: '14px', color: 'var(--gold)' }}>
              Интерактивный 3D-Генератор Сакрального Света
            </h4>
            <p style={{ margin: '0 0 14px', fontSize: '12px', color: 'var(--txt-dim)', lineHeight: 1.5 }}>
              Геометрия Меркабы, Икосаэдра и Тора Метатрона синхронизирована с фазами дыхания и звуковыми частотами.
              Вращайте фигуру в трехмерном пространстве для сонастройки правого и левого полушарий мозга.
            </p>
            <div style={{ background: 'rgba(255,255,255,0.03)', padding: '12px', borderRadius: '8px', border: '1px solid var(--line2)', fontSize: '11px', color: 'var(--txt)' }}>
              <strong>✨ Практика Созерцания:</strong> Запустите частоту 528 Гц в Bioacoustic Lab и удерживайте внимание на центральной сингулярности в течение 3 минут.
            </div>
          </div>

          <HoloMandala3D />
        </div>
      )}

      {/* TAB 3: Ascension Ranks */}
      {activeTab === 'ranks' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          {ASCENSION_RANKS.map(r => {
            const isCurrent = currentRank.rank === r.rank;
            const isUnlocked = userXp >= r.minXp;

            return (
              <div
                key={r.rank}
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  border: isCurrent ? '1.5px solid var(--gold)' : '1px solid var(--line2)',
                  background: isCurrent ? 'rgba(232, 180, 90, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                  opacity: isUnlocked ? 1 : 0.6
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '24px' }}>{r.badge}</span>
                  {isUnlocked ? <Unlock size={14} style={{ color: '#48bb78' }} /> : <Lock size={14} style={{ color: 'var(--txt-dim)' }} />}
                </div>

                <strong style={{ fontSize: '13px', color: isCurrent ? 'var(--gold)' : '#fff', display: 'block', marginBottom: '4px' }}>
                  {r.name}
                </strong>

                <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--cyan)', marginBottom: '8px' }}>
                  {r.minXp} - {r.maxXp === 99999 ? '∞' : `${r.maxXp} XP`}
                </div>

                <p style={{ margin: 0, fontSize: '11px', color: 'var(--txt-dim)', lineHeight: 1.4 }}>
                  {r.perk}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
