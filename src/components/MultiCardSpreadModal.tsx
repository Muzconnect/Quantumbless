import React, { useState } from 'react';
import {
  Sparkles,
  Layers,
  Flame,
  Droplets,
  Wind,
  Mountain,
  PlusCircle,
  HelpCircle,
  ArrowRight,
  Shuffle
} from 'lucide-react';
import { VEDIC_MAC_CARDS, VedicMacCard } from '../data/vedicMacCardsData';
import { bioacousticEngine } from '../utils/quantumBioacoustics';

export interface MultiCardSpreadDefinition {
  id: string;
  name: string;
  title: string;
  subtitle: string;
  category: 'trinity' | 'elements_cross' | 'timeline' | 'shadow_transmute';
  icon: string;
  description: string;
  slots: {
    positionTitle: string;
    roleDesc: string;
    suggestedColor: string;
    elementIcon?: string;
  }[];
}

export const ADVANCED_SPREADS: MultiCardSpreadDefinition[] = [
  {
    id: 'trinity_consciousness',
    name: 'Тринити Квантового Сознания (3 карты)',
    title: 'Тринити Квантового Сознания',
    subtitle: 'Текущее состояние · Скрытая тень · Точка квантового прорыва',
    category: 'trinity',
    icon: '🔮',
    description: 'Классический трехмерный срез для раскрытия неочевидного пути развития и снятия внутренней блокировки.',
    slots: [
      {
        positionTitle: '1. Точка Входа (Текущее Поле)',
        roleDesc: 'Где находится ваша энергия и сознание в данное мгновение',
        suggestedColor: 'var(--cyan)'
      },
      {
        positionTitle: '2. Скрытая Тень (Слепое Пятно)',
        roleDesc: 'Что неосознанно тормозит поток реализации намерения',
        suggestedColor: '#f2789f'
      },
      {
        positionTitle: '3. Вектор Прорыва (Инсайт)',
        roleDesc: 'Ключ высшего порядка и действие, открывающее квантовый скачок',
        suggestedColor: 'var(--gold)'
      }
    ]
  },
  {
    id: 'elements_cross',
    name: 'Крест Четырех Первостихий (4 карты)',
    title: 'Крест Четырех Первостихий',
    subtitle: 'Огонь · Вода · Воздух · Земля в балансе сущего',
    category: 'elements_cross',
    icon: '🧭',
    description: 'Глубокий интегральный аудит 4 планов бытия оператора: дух, эмоции, разум и тело.',
    slots: [
      {
        positionTitle: '🔥 Огонь (Воля & Намерение)',
        roleDesc: 'Какая сила ведет ваш дух и творческий импульс прямо сейчас',
        suggestedColor: '#fc8181',
        elementIcon: '🔥'
      },
      {
        positionTitle: '💧 Вода (Чувства & Интуиция)',
        roleDesc: 'Что требует эмоционального принятия и сердечного тепла',
        suggestedColor: '#63b3ed',
        elementIcon: '💧'
      },
      {
        positionTitle: '💨 Воздух (Мысли & Ясность)',
        roleDesc: 'Ментальная установка, которую необходимо обновить или переосмыслить',
        suggestedColor: '#90cdf4',
        elementIcon: '💨'
      },
      {
        positionTitle: '⛰️ Земля (Материализация & Тело)',
        roleDesc: 'Заземление намерения в конкретную форму и заботу о физическом носителе',
        suggestedColor: '#68d391',
        elementIcon: '⛰️'
      }
    ]
  },
  {
    id: 'shadow_alchemy',
    name: 'Алхимия Тени & Дара (2 карты)',
    title: 'Алхимия Тени & Дара',
    subtitle: 'Подавленный аспект ➔ Проявленный ресурс в Золото',
    category: 'shadow_transmute',
    icon: '✨',
    description: 'Точечная психологическая работа по извлечению ресурса из теневого переживания.',
    slots: [
      {
        positionTitle: '🌑 Теневой Узел',
        roleDesc: 'Страх, сопротивление или проекция, готовая к распаду',
        suggestedColor: '#a0aec0'
      },
      {
        positionTitle: '👑 Золотой Дар',
        roleDesc: 'Скрытая драгоценность сознания, высвобождающаяся при принятии',
        suggestedColor: 'var(--gold)'
      }
    ]
  }
];

export interface SpreadResultPayload {
  spreadConfig: MultiCardSpreadDefinition;
  drawnCards: {
    position: { title: string; desc: string };
    card: VedicMacCard;
  }[];
}

interface MultiCardSpreadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplySpreadToJournal: (result: SpreadResultPayload) => void;
}

export const MultiCardSpreadModal: React.FC<MultiCardSpreadModalProps> = ({
  isOpen,
  onClose,
  onApplySpreadToJournal
}) => {
  const [selectedSpread, setSelectedSpread] = useState<MultiCardSpreadDefinition>(ADVANCED_SPREADS[0]);
  const [pickedCards, setPickedCards] = useState<{ [slotIndex: number]: VedicMacCard }>({});
  const [activeSlotPicker, setActiveSlotPicker] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  // Random pull for all slots
  const handleRandomizeAll = () => {
    const shuffled = [...VEDIC_MAC_CARDS].sort(() => 0.5 - Math.random());
    const next: { [slotIndex: number]: VedicMacCard } = {};
    selectedSpread.slots.forEach((_, idx) => {
      next[idx] = shuffled[idx];
    });
    setPickedCards(next);
    bioacousticEngine.playSingingBowl(528);
  };

  const handleSelectCardForSlot = (card: VedicMacCard) => {
    if (activeSlotPicker !== null) {
      setPickedCards(prev => ({ ...prev, [activeSlotPicker]: card }));
      setActiveSlotPicker(null);
      bioacousticEngine.playTone(card.frequencyHz || 639, 0.2);
    }
  };

  const handleApplyToJournal = () => {
    const drawn = selectedSpread.slots.map((slot, idx) => ({
      position: { title: slot.positionTitle, desc: slot.roleDesc },
      card: pickedCards[idx] || VEDIC_MAC_CARDS[idx % VEDIC_MAC_CARDS.length]
    }));

    onApplySpreadToJournal({
      spreadConfig: selectedSpread,
      drawnCards: drawn
    });
    onClose();
  };

  const filteredCards = VEDIC_MAC_CARDS.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.sanskritName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(2, 6, 15, 0.88)',
        backdropFilter: 'blur(10px)',
        zIndex: 100000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '860px',
          maxHeight: '92vh',
          background: 'linear-gradient(180deg, rgba(14, 25, 45, 0.98) 0%, rgba(6, 14, 26, 0.99) 100%)',
          border: '1.5px solid var(--gold)',
          borderRadius: '12px',
          boxShadow: '0 0 45px rgba(232, 180, 90, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '14px 18px',
            borderBottom: '1px solid var(--line2)',
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px' }}>🎴</span>
            <div>
              <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--gold)', fontWeight: 800 }}>
                КВАНТОВЫЙ РАСКЛАД ВЕДИЧЕСКИХ МАК-КАРТ
              </h3>
              <div style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>
                Сформируйте синхронистический срез сознания для глубокой записи в Дневнике
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: 'var(--txt-dim)', fontSize: '22px', cursor: 'pointer' }}
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Spread Type Selector */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '8px' }}>
            {ADVANCED_SPREADS.map(spread => {
              const isSel = selectedSpread.id === spread.id;
              return (
                <button
                  key={spread.id}
                  type="button"
                  onClick={() => {
                    setSelectedSpread(spread);
                    setPickedCards({});
                    setActiveSlotPicker(null);
                  }}
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    background: isSel ? 'rgba(232, 180, 90, 0.15)' : 'rgba(255,255,255,0.02)',
                    border: `1.5px solid ${isSel ? 'var(--gold)' : 'var(--line2)'}`,
                    textAlign: 'left',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span>{spread.icon}</span>
                    <strong style={{ fontSize: '12px', color: isSel ? 'var(--gold)' : '#fff' }}>{spread.title}</strong>
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--txt-dim)', lineHeight: 1.3 }}>{spread.subtitle}</div>
                </button>
              );
            })}
          </div>

          {/* Spread Slots Layout */}
          <div
            style={{
              padding: '14px',
              borderRadius: '10px',
              background: 'rgba(0,0,0,0.4)',
              border: '1px solid var(--line2)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <strong style={{ fontSize: '13px', color: '#fff' }}>{selectedSpread.title}</strong>
                <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--txt-dim)' }}>
                  {selectedSpread.description}
                </p>
              </div>
              <button
                type="button"
                onClick={handleRandomizeAll}
                style={{
                  padding: '5px 12px',
                  borderRadius: '6px',
                  background: 'rgba(92, 214, 232, 0.15)',
                  border: '1px solid var(--cyan)',
                  color: 'var(--cyan)',
                  fontSize: '11.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Shuffle size={13} />
                <span>Случайный расклад поля</span>
              </button>
            </div>

            {/* Slots Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(${selectedSpread.slots.length > 3 ? '180px' : '220px'}, 1fr))`, gap: '10px' }}>
              {selectedSpread.slots.map((slot, idx) => {
                const card = pickedCards[idx];
                const isPickingThis = activeSlotPicker === idx;

                return (
                  <div
                    key={idx}
                    onClick={() => setActiveSlotPicker(isPickingThis ? null : idx)}
                    style={{
                      padding: '12px',
                      borderRadius: '8px',
                      background: card ? `${card.color}15` : 'rgba(255,255,255,0.03)',
                      border: `1.5px dashed ${isPickingThis ? 'var(--gold)' : card ? card.color : 'var(--line2)'}`,
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      minHeight: '140px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '10.5px', fontWeight: 800, color: slot.suggestedColor, textTransform: 'uppercase' }}>
                        {slot.positionTitle}
                      </div>
                      <div style={{ fontSize: '9.5px', color: 'var(--txt-dim)', marginTop: '2px', lineHeight: 1.3 }}>
                        {slot.roleDesc}
                      </div>
                    </div>

                    {card ? (
                      <div style={{ marginTop: '10px', padding: '8px', borderRadius: '6px', background: 'rgba(0,0,0,0.5)', border: `1px solid ${card.color}50` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '16px' }}>{card.symbol}</span>
                          <div>
                            <div style={{ fontSize: '11.5px', fontWeight: 800, color: card.color }}>{card.name}</div>
                            <div style={{ fontSize: '9px', color: 'var(--txt-dim)' }}>{card.deckTitle}</div>
                          </div>
                        </div>
                        <div style={{ fontSize: '9.5px', color: '#cbd5e0', fontStyle: 'italic', marginTop: '4px' }}>
                          «{card.metaphor}»
                        </div>
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '14px 0', color: 'var(--txt-dim)', fontSize: '11px' }}>
                        {isPickingThis ? '👇 Выберите карту в каталоге ниже' : '+ Нажмите, чтобы выбрать'}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Picker Drawer when slot selected */}
          {activeSlotPicker !== null && (
            <div
              style={{
                padding: '12px',
                borderRadius: '8px',
                background: 'rgba(0,0,0,0.6)',
                border: '1px solid var(--gold)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: '11.5px', color: 'var(--gold)' }}>
                  ВЫБОР КАРТЫ ДЛЯ ПОЗИЦИИ: «{selectedSpread.slots[activeSlotPicker]?.positionTitle}»
                </strong>
                <button
                  type="button"
                  onClick={() => setActiveSlotPicker(null)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--txt-dim)', cursor: 'pointer', fontSize: '11px' }}
                >
                  ✕ Свернуть
                </button>
              </div>

              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="🔍 Поиск архетипа по названию, колоде или смыслу..."
                style={{
                  width: '100%',
                  background: 'rgba(0,0,0,0.5)',
                  border: '1px solid var(--line)',
                  borderRadius: '6px',
                  padding: '6px 10px',
                  color: '#fff',
                  fontSize: '11.5px'
                }}
              />

              <div style={{ maxHeight: '160px', overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '6px' }}>
                {filteredCards.map(card => (
                  <div
                    key={card.id}
                    onClick={() => handleSelectCardForSlot(card)}
                    style={{
                      padding: '6px 8px',
                      borderRadius: '6px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid var(--line2)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <span>{card.symbol}</span>
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: card.color }}>{card.name}</div>
                      <div style={{ fontSize: '9px', color: 'var(--txt-dim)' }}>{card.deckTitle}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: '12px 18px',
            borderTop: '1px solid var(--line2)',
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px'
          }}
        >
          <div style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>
            Карты будут автоматически встроены в текст и метаданные записи дневника
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                background: 'transparent',
                border: '1px solid var(--line2)',
                color: 'var(--txt-dim)',
                padding: '6px 14px',
                borderRadius: '6px',
                fontSize: '11.5px',
                cursor: 'pointer'
              }}
            >
              Отмена
            </button>
            <button
              type="button"
              onClick={handleApplyToJournal}
              style={{
                background: 'linear-gradient(135deg, var(--gold), #5cd6e8)',
                border: 'none',
                color: '#000',
                fontWeight: 800,
                padding: '6px 16px',
                borderRadius: '6px',
                fontSize: '11.5px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>Вставить Расклад в Дневник</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
