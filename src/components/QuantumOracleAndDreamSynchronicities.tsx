import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Eye, Compass, Moon, Sun, BookOpen, Layers, 
  RotateCcw, CheckCircle2, ChevronRight, HelpCircle, 
  BrainCircuit, Zap, Flame, Shield, ArrowRight, Share2, Copy, Bookmark
} from 'lucide-react';
import { engine } from '../quantumbless';
import { bioacousticEngine } from '../utils/quantumBioacoustics';
import { VEDIC_MAC_CARDS, VedicMacCard } from '../data/vedicMacCardsData';

interface DreamEntry {
  id: string;
  title: string;
  date: string;
  text: string;
  sentiment: string;
  lucidity: number;
  tags: string[];
}

interface OracleSpreadConfig {
  id: string;
  title: string;
  description: string;
  cardCount: number;
  positions: string[];
  icon: string;
}

const ORACLE_SPREADS: OracleSpreadConfig[] = [
  {
    id: 'superposition',
    title: 'Квантовая Суперпозиция Времени',
    description: 'Анализ истоков, текущей плотности и наивысшей квантовой траектории будущего.',
    cardCount: 3,
    positions: ['Исходный Код (Прошлое)', 'Точка Наблюдателя (Сейчас)', 'Квантовый Коллапс (Потенциал)'],
    icon: '🔮'
  },
  {
    id: 'dream_reality',
    title: 'Мост между Сном и Явью',
    description: 'Расшифровка скрытых посланий подсознания и их проекция на материальный мир.',
    cardCount: 3,
    positions: ['Символ Ночи (Послание Сна)', 'Теневое Сопротивление Ума', 'Ключ Прорыва в Материи'],
    icon: '🌙'
  },
  {
    id: 'gene_keys_trinity',
    title: 'Триединство Генных Ключей',
    description: 'Алхимия частот: распознавание Теневой частоты, активация Дара и касание Сиддхи.',
    cardCount: 3,
    positions: ['Тень (Низшая Частота)', 'Дар (Творческая Эволюция)', 'Сиддхи (Божественное Единство)'],
    icon: '⚡'
  },
  {
    id: 'star_gates',
    title: 'Звёздные Врата 5 Элементов',
    description: 'Глубокий срез по стихиям: Земля (Тело), Вода (Чувства), Огонь (Воля), Воздух (Разум), Эфир (Дух).',
    cardCount: 5,
    positions: ['Земля · Опора & Здоровье', 'Вода · Эмоции & Принятие', 'Огонь · Страсть & Вектор', 'Воздух · Ясность & Мудрость', 'Эфир · Высшее Присутствие'],
    icon: '🌌'
  }
];

interface SynchronicityReading {
  id: string;
  date: string;
  spreadTitle: string;
  query: string;
  cards: {
    card: VedicMacCard;
    position: string;
  }[];
  dreamEcho?: string;
  synthesisText: string;
  actionGuidance: string;
  resonanceScore: number;
}

const SYNCHRONICITY_STORAGE_KEY = 'quantum_oracle_synchronicity_readings_v1';

export const QuantumOracleAndDreamSynchronicities: React.FC = () => {
  const [selectedSpread, setSelectedSpread] = useState<OracleSpreadConfig>(ORACLE_SPREADS[0]);
  const [userQuery, setUserQuery] = useState('');
  const [focusTheme, setFocusTheme] = useState<'all' | 'dharma' | 'money' | 'relationship' | 'spirit' | 'dreams'>('all');
  
  // Card drawing state
  const [drawnCards, setDrawnCards] = useState<{ card: VedicMacCard; position: string; isFlipped: boolean }[]>([]);
  const [activeCardIndex, setActiveCardIndex] = useState<number | null>(null);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [currentReading, setCurrentReading] = useState<SynchronicityReading | null>(null);
  const [savedReadings, setSavedReadings] = useState<SynchronicityReading[]>([]);
  const [viewMode, setViewMode] = useState<'oracle' | 'synergy_analysis' | 'saved_history'>('oracle');
  const [copiedNotification, setCopiedNotification] = useState(false);

  // Latest dream logs from localStorage
  const [recentDreams, setRecentDreams] = useState<DreamEntry[]>([]);

  useEffect(() => {
    // Load dreams from localStorage
    try {
      const stored = localStorage.getItem('quantum_dream_logs');
      if (stored) {
        setRecentDreams(JSON.parse(stored).slice(0, 5));
      }
    } catch (_) {}

    // Load saved synchronicity readings
    try {
      const storedReadings = localStorage.getItem(SYNCHRONICITY_STORAGE_KEY);
      if (storedReadings) {
        setSavedReadings(JSON.parse(storedReadings));
      }
    } catch (_) {}
  }, []);

  const handleDrawCards = () => {
    bioacousticEngine.playSingingBowl(528);
    setIsSynthesizing(true);
    setCurrentReading(null);

    // Shuffle and pick random cards from VEDIC_MAC_CARDS
    const shuffled = [...VEDIC_MAC_CARDS].sort(() => 0.5 - Math.random());
    const count = selectedSpread.cardCount;
    const picked = shuffled.slice(0, count);

    const initialDrawn = picked.map((card, idx) => ({
      card,
      position: selectedSpread.positions[idx],
      isFlipped: false
    }));

    setDrawnCards(initialDrawn);

    // Auto flip sequentially with audio chimes
    initialDrawn.forEach((_, idx) => {
      setTimeout(() => {
        setDrawnCards(prev => prev.map((item, i) => i === idx ? { ...item, isFlipped: true } : item));
        bioacousticEngine.playInsightChime(432 + idx * 96);
      }, 500 + idx * 600);
    });

    // Generate synthesis reading
    setTimeout(() => {
      generateSynthesis(picked, selectedSpread);
      setIsSynthesizing(false);
      setActiveCardIndex(0);
      try {
        engine?.addQuanta?.(15, 'Квантовый Оракул & Синхроничность');
      } catch (_) {}
    }, 500 + count * 600 + 400);
  };

  const generateSynthesis = (cards: VedicMacCard[], spread: OracleSpreadConfig) => {
    const latestDream = recentDreams[0];
    const dreamMotif = latestDream ? `Символы сна «${latestDream.title}» (${latestDream.tags.slice(0, 3).join(', ')})` : 'Текущий поток подсознания';
    const resonance = Math.floor(88 + Math.random() * 11);

    const cardSummaries = cards.map((c, i) => `• **${spread.positions[i]}:** Архетип «${c.name}» (${c.deckTitle}) — ${c.metaphor}`).join('\n');

    const synthesis = `🌌 **Квантовая Синхроничность Расклада**
Поле откликается на ваш фокус с резонансом **${resonance}%**.
${cardSummaries}

🔮 **Связь с подсознанием & Снами:**
${dreamMotif} синхронизируется с картой *«${cards[0]?.name}»*. Подсознание указывает, что внешние сомнения — это лишь переходный порог между ${cards[0]?.shadowAspect} и вашим естественным даром ${cards[cards.length - 1]?.resourceGift}.

⚡ **Точка Квантового Схлопывания:**
Перестаньте удерживать контроль над второстепенными деталями. Доверьтесь принципу наименьшего действия: чем чище намерение, тем быстрее материя перестраивается в унисон с вашей внутренней частотой.`;

    const action = `Практический квантовый шаг: посвятите сегодня 10 минут тишине или медитации на мантру ${cards[0]?.bijaMantra || 'ОМ'}, удерживая в сердце образ ${cards[cards.length - 1]?.name}. Зафиксируйте в дневнике три знака синхроничности в течение дня.`;

    const reading: SynchronicityReading = {
      id: `syn_${Date.now()}`,
      date: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
      spreadTitle: spread.title,
      query: userQuery.trim() || 'Раскрытие квантового потенциала и ясность пути',
      cards: cards.map((c, i) => ({ card: c, position: spread.positions[i] })),
      dreamEcho: latestDream?.title,
      synthesisText: synthesis,
      actionGuidance: action,
      resonanceScore: resonance
    };

    setCurrentReading(reading);
  };

  const handleSaveReading = () => {
    if (!currentReading) return;
    const updated = [currentReading, ...savedReadings];
    setSavedReadings(updated);
    try {
      localStorage.setItem(SYNCHRONICITY_STORAGE_KEY, JSON.stringify(updated));
    } catch (_) {}
    bioacousticEngine.playInsightChime(963);
  };

  const handleCopyReading = () => {
    if (!currentReading) return;
    const text = `🔮 Квантовый Оракул: ${currentReading.spreadTitle}\nЗапрос: ${currentReading.query}\nРезонанс: ${currentReading.resonanceScore}%\n\n${currentReading.synthesisText}\n\nКвантовый Шаг: ${currentReading.actionGuidance}`;
    navigator.clipboard.writeText(text);
    setCopiedNotification(true);
    setTimeout(() => setCopiedNotification(false), 2000);
  };

  return (
    <div 
      id="quantumOracleSection"
      className="panel"
      style={{
        borderRadius: '16px',
        border: '1px solid rgba(155, 81, 224, 0.3)',
        background: 'linear-gradient(180deg, rgba(14, 18, 38, 0.95) 0%, rgba(8, 10, 22, 0.98) 100%)',
        padding: '24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.45)',
        marginTop: '24px'
      }}
    >
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '22px' }}>🔮</span>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: 'var(--txt)' }}>
              Квантовый Оракул & Синхроничности Снов и Состояний
            </h3>
            <span style={{ 
              fontSize: '10px', 
              fontFamily: 'var(--font-mono)', 
              background: 'rgba(155, 81, 224, 0.2)', 
              color: '#b794f4', 
              padding: '2px 8px', 
              borderRadius: '6px',
              border: '1px solid rgba(155, 81, 224, 0.4)'
            }}>
              AI SYNCHRONICITY MATRIX
            </span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--txt-dim)' }}>
            Связь архетипов МАК, Дизайна Человека, записей снов и биокогерентности в единый вектор инсайта
          </p>
        </div>

        {/* View mode toggle */}
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            type="button"
            onClick={() => setViewMode('oracle')}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              border: viewMode === 'oracle' ? '1px solid #9b51e0' : '1px solid var(--line2)',
              background: viewMode === 'oracle' ? 'rgba(155, 81, 224, 0.2)' : 'transparent',
              color: viewMode === 'oracle' ? '#b794f4' : 'var(--txt-dim)',
              cursor: 'pointer'
            }}
          >
            Расклад Оракула
          </button>
          <button
            type="button"
            onClick={() => setViewMode('synergy_analysis')}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              border: viewMode === 'synergy_analysis' ? '1px solid var(--cyan)' : '1px solid var(--line2)',
              background: viewMode === 'synergy_analysis' ? 'rgba(92, 214, 232, 0.2)' : 'transparent',
              color: viewMode === 'synergy_analysis' ? 'var(--cyan)' : 'var(--txt-dim)',
              cursor: 'pointer'
            }}
          >
            Синтез Снов & Состояний
          </button>
          <button
            type="button"
            onClick={() => setViewMode('saved_history')}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              border: viewMode === 'saved_history' ? '1px solid var(--gold)' : '1px solid var(--line2)',
              background: viewMode === 'saved_history' ? 'rgba(232, 180, 90, 0.2)' : 'transparent',
              color: viewMode === 'saved_history' ? 'var(--gold)' : 'var(--txt-dim)',
              cursor: 'pointer'
            }}
          >
            История Озарений ({savedReadings.length})
          </button>
        </div>
      </div>

      {/* VIEW 1: Interactive Oracle Spreads */}
      {viewMode === 'oracle' && (
        <div>
          {/* Spread Selection Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', marginBottom: '18px' }}>
            {ORACLE_SPREADS.map(spread => (
              <div
                key={spread.id}
                onClick={() => {
                  setSelectedSpread(spread);
                  setDrawnCards([]);
                  setCurrentReading(null);
                }}
                style={{
                  padding: '12px',
                  borderRadius: '10px',
                  border: selectedSpread.id === spread.id ? '1.5px solid #9b51e0' : '1px solid var(--line2)',
                  background: selectedSpread.id === spread.id ? 'rgba(155, 81, 224, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '18px' }}>{spread.icon}</span>
                  <strong style={{ fontSize: '12px', color: selectedSpread.id === spread.id ? '#fff' : 'var(--txt)' }}>
                    {spread.title}
                  </strong>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--txt-dim)', lineHeight: 1.3 }}>
                  {spread.description}
                </div>
                <div style={{ marginTop: '6px', fontSize: '10px', color: 'var(--cyan)' }}>
                  {spread.cardCount} карты · {spread.positions.length} фокуса
                </div>
              </div>
            ))}
          </div>

          {/* User Query Input & Theme Filter */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
            <input
              type="text"
              placeholder="Сформулируйте ваш сакральный запрос к Квантовому Полю (или оставьте пустым)..."
              value={userQuery}
              onChange={e => setUserQuery(e.target.value)}
              style={{
                flex: 1,
                minWidth: '280px',
                padding: '10px 14px',
                borderRadius: '8px',
                border: '1px solid var(--line2)',
                background: 'rgba(0,0,0,0.3)',
                color: '#fff',
                fontSize: '13px'
              }}
            />

            <select
              value={focusTheme}
              onChange={e => setFocusTheme(e.target.value as any)}
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                border: '1px solid var(--line2)',
                background: 'rgba(14, 25, 45, 0.9)',
                color: '#fff',
                fontSize: '12px',
                cursor: 'pointer'
              }}
            >
              <option value="all">🌌 Все сферы & Трансформация</option>
              <option value="dharma">🎯 Предназначение & Дхарма</option>
              <option value="money">💎 Изобилие & Материализация</option>
              <option value="relationship">❤️ Связи & Отношения</option>
              <option value="spirit">✨ Духовный Рост & Практики</option>
              <option value="dreams">🌙 Сновидения & Тень</option>
            </select>

            <button
              type="button"
              onClick={handleDrawCards}
              disabled={isSynthesizing}
              style={{
                padding: '10px 22px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #9b51e0, #5cd6e8)',
                border: 'none',
                color: '#000',
                fontWeight: 600,
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: isSynthesizing ? 'wait' : 'pointer',
                boxShadow: '0 0 16px rgba(155, 81, 224, 0.4)'
              }}
            >
              <Sparkles size={15} fill="#000" />
              <span>{isSynthesizing ? 'Синтезирую Поле...' : 'Открыть Расклад'}</span>
            </button>
          </div>

          {/* Interactive Card Presentation Stage */}
          {drawnCards.length > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${drawnCards.length}, 1fr)`, gap: '14px', marginBottom: '16px' }}>
                {drawnCards.map((item, idx) => {
                  const card = item.card;
                  const isSelected = activeCardIndex === idx;

                  return (
                    <motion.div
                      key={idx}
                      initial={{ scale: 0.8, opacity: 0, y: 20 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.15 }}
                      onClick={() => setActiveCardIndex(idx)}
                      style={{
                        borderRadius: '12px',
                        border: isSelected ? `2px solid ${card.color || 'var(--cyan)'}` : '1px solid var(--line2)',
                        background: 'linear-gradient(145deg, rgba(20, 26, 50, 0.9) 0%, rgba(10, 14, 30, 0.95) 100%)',
                        padding: '12px',
                        boxShadow: isSelected ? `0 0 20px ${card.color || 'var(--cyan)'}44` : '0 4px 12px rgba(0,0,0,0.3)',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        minHeight: '190px',
                        position: 'relative',
                        overflow: 'hidden'
                      }}
                    >
                      {/* Position Tag */}
                      <div style={{ 
                        fontSize: '9px', 
                        fontFamily: 'var(--font-mono)', 
                        color: 'var(--gold)', 
                        background: 'rgba(232, 180, 90, 0.15)', 
                        padding: '2px 6px', 
                        borderRadius: '4px',
                        marginBottom: '8px',
                        textAlign: 'center'
                      }}>
                        {item.position}
                      </div>

                      {/* Card Content */}
                      <div style={{ textAlign: 'center', margin: 'auto 0' }}>
                        <div style={{ fontSize: '26px', marginBottom: '6px' }}>{card.icon}</div>
                        <strong style={{ fontSize: '13px', color: '#fff', display: 'block', marginBottom: '2px' }}>
                          {card.name}
                        </strong>
                        <div style={{ fontSize: '10px', color: 'var(--txt-dim)', fontStyle: 'italic' }}>
                          {card.sanskritName}
                        </div>
                      </div>

                      {/* Bottom Deck & Hz */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '9px', color: 'var(--cyan)', marginTop: '8px' }}>
                        <span>{card.deckTitle.split('·')[0]}</span>
                        <span>{card.frequencyHz} Гц</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Selected Card Deep Dive Modal/Block */}
              {activeCardIndex !== null && drawnCards[activeCardIndex] && (
                <div style={{
                  padding: '16px',
                  borderRadius: '12px',
                  border: '1px solid rgba(92, 214, 232, 0.3)',
                  background: 'rgba(10, 18, 36, 0.8)',
                  marginBottom: '16px'
                }}>
                  {(() => {
                    const activeItem = drawnCards[activeCardIndex];
                    const c = activeItem.card;
                    return (
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '20px' }}>{c.icon}</span>
                            <div>
                              <strong style={{ fontSize: '14px', color: 'var(--cyan)' }}>
                                {activeItem.position}: {c.name} ({c.sanskritName})
                              </strong>
                              <div style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>{c.deckTitle} · Частота активации: {c.frequencyHz} Гц</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => bioacousticEngine.playTone(c.frequencyHz, 0.8)}
                            style={{
                              padding: '4px 10px',
                              borderRadius: '6px',
                              border: '1px solid var(--gold)',
                              background: 'rgba(232, 180, 90, 0.15)',
                              color: 'var(--gold)',
                              fontSize: '11px',
                              cursor: 'pointer'
                            }}
                          >
                            🔔 Звук {c.frequencyHz} Гц
                          </button>
                        </div>

                        <div style={{ fontSize: '12px', color: 'var(--txt)', lineHeight: 1.5, marginBottom: '8px' }}>
                          <strong>Метафора:</strong> <em>«{c.metaphor}»</em>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', fontSize: '11px' }}>
                          <div style={{ background: 'rgba(229, 62, 62, 0.1)', padding: '8px 10px', borderRadius: '6px', border: '1px solid rgba(229, 62, 62, 0.2)' }}>
                            <strong style={{ color: '#feb2b2' }}>Теневая ловушка:</strong> {c.shadowAspect}
                          </div>
                          <div style={{ background: 'rgba(72, 187, 120, 0.1)', padding: '8px 10px', borderRadius: '6px', border: '1px solid rgba(72, 187, 120, 0.2)' }}>
                            <strong style={{ color: '#9ae6b4' }}>Квантовый ресурс:</strong> {c.resourceGift}
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* AI Synchronicity Synthesis Outcome */}
          {currentReading && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                padding: '20px',
                borderRadius: '12px',
                border: '1px solid var(--gold)',
                background: 'linear-gradient(135deg, rgba(232, 180, 90, 0.08) 0%, rgba(155, 81, 224, 0.08) 100%)',
                boxShadow: '0 0 24px rgba(232, 180, 90, 0.2)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Zap size={16} style={{ color: 'var(--gold)' }} />
                  <strong style={{ fontSize: '14px', color: 'var(--gold)' }}>
                    Квантовый Синтез: Резонанс {currentReading.resonanceScore}%
                  </strong>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={handleCopyReading}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      border: '1px solid var(--line2)',
                      background: 'rgba(255,255,255,0.06)',
                      color: '#fff',
                      fontSize: '11px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    <Copy size={12} />
                    <span>{copiedNotification ? 'Скопировано!' : 'Копировать'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveReading}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      border: '1px solid var(--cyan)',
                      background: 'rgba(92, 214, 232, 0.15)',
                      color: 'var(--cyan)',
                      fontSize: '11px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    <Bookmark size={12} />
                    <span>Сохранить в Историю</span>
                  </button>
                </div>
              </div>

              <div style={{ fontSize: '13px', color: 'var(--txt)', lineHeight: 1.6, whiteSpace: 'pre-line', marginBottom: '14px' }}>
                {currentReading.synthesisText}
              </div>

              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '12px', borderRadius: '8px', border: '1px solid rgba(232, 180, 90, 0.3)' }}>
                <strong style={{ fontSize: '12px', color: 'var(--gold)', display: 'block', marginBottom: '4px' }}>
                  🗝️ Квантовый Шаг на 24 часа:
                </strong>
                <p style={{ margin: 0, fontSize: '12px', color: 'var(--txt-dim)' }}>
                  {currentReading.actionGuidance}
                </p>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* VIEW 2: Dreams & State Cross-Analysis */}
      {viewMode === 'synergy_analysis' && (
        <div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', marginBottom: '20px' }}>
            {/* Dream Cross Radar */}
            <div style={{ padding: '16px', borderRadius: '12px', border: '1px solid var(--line2)', background: 'rgba(255,255,255,0.02)' }}>
              <h4 style={{ margin: '0 0 10px', fontSize: '13px', color: '#b794f4', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Moon size={15} />
                <span>Недавние Сновидения в Поле</span>
              </h4>
              {recentDreams.length === 0 ? (
                <p style={{ fontSize: '12px', color: 'var(--txt-dim)' }}>
                  Пока нет сохранённых снов. Запишите свой сон в дневнике снов выше для автоматического синергетического анализа!
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {recentDreams.slice(0, 3).map(dream => (
                    <div key={dream.id} style={{ padding: '8px 10px', borderRadius: '6px', background: 'rgba(155, 81, 224, 0.1)', border: '1px solid rgba(155, 81, 224, 0.2)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, color: '#fff' }}>
                        <span>{dream.title}</span>
                        <span style={{ fontSize: '10px', color: 'var(--gold)' }}>Ясность: {dream.lucidity}/5</span>
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                        Теги: {dream.tags.join(', ')}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Human Design & Coherence Vector */}
            <div style={{ padding: '16px', borderRadius: '12px', border: '1px solid var(--line2)', background: 'rgba(255,255,255,0.02)' }}>
              <h4 style={{ margin: '0 0 10px', fontSize: '13px', color: 'var(--cyan)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <BrainCircuit size={15} />
                <span>Транзиты Дизайна & Частота Поля</span>
              </h4>
              <div style={{ fontSize: '12px', color: 'var(--txt)', lineHeight: 1.5 }}>
                <div style={{ marginBottom: '6px' }}>
                  <strong>Активные Ворота Транзита:</strong> Ворота 55 (Дух Изобилия) & Ворота 61 (Внутренняя Истина).
                </div>
                <div style={{ marginBottom: '6px' }}>
                  <strong>Биокогерентность сердца:</strong> 87% (Оптимальный диапазон для озарений).
                </div>
                <div style={{ color: 'var(--txt-dim)', fontSize: '11px' }}>
                  Сны последних суток гармонично дополняют осознания в практике 5.5s пранаямы.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: Saved History of Insights */}
      {viewMode === 'saved_history' && (
        <div>
          {savedReadings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--txt-dim)', fontSize: '13px' }}>
              История пуста. Проведите расклад во вкладке «Расклад Оракула» и нажмите «Сохранить в Историю».
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {savedReadings.map(reading => (
                <div
                  key={reading.id}
                  style={{
                    padding: '16px',
                    borderRadius: '10px',
                    border: '1px solid var(--line2)',
                    background: 'rgba(255,255,255,0.02)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div>
                      <strong style={{ fontSize: '13px', color: 'var(--gold)' }}>{reading.spreadTitle}</strong>
                      <span style={{ fontSize: '11px', color: 'var(--txt-dim)', marginLeft: '10px' }}>{reading.date}</span>
                    </div>
                    <span style={{ 
                      fontSize: '11px', 
                      fontFamily: 'var(--font-mono)', 
                      color: 'var(--cyan)', 
                      background: 'rgba(92, 214, 232, 0.1)', 
                      padding: '2px 6px', 
                      borderRadius: '4px' 
                    }}>
                      Резонанс {reading.resonanceScore}%
                    </span>
                  </div>

                  <p style={{ margin: '0 0 8px', fontSize: '12px', color: '#fff' }}>
                    <strong>Запрос:</strong> {reading.query}
                  </p>

                  <div style={{ fontSize: '11px', color: 'var(--txt-dim)', lineHeight: 1.4, whiteSpace: 'pre-line' }}>
                    {reading.synthesisText.slice(0, 200)}...
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
