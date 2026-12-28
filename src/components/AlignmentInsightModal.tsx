import React from 'react';

export interface AlignmentPillarInfo {
  id: string;
  title: string;
  category: string;
  icon: string;
  weight: number; // percentage weight, e.g. 20
  completed: boolean;
  currentProgress: number; // 0 to 100
  scoreContributed: number; // 0 to 20
  targetLabel: string;
  statusText: string;
  color: string;
  hz: number;
  actionHref: string;
  actionLabel: string;
}

export interface AlignmentScoreTier {
  name: string;
  code: string;
  color: string;
  textColor: string;
  glow: string;
  desc: string;
}

interface AlignmentInsightModalProps {
  isOpen: boolean;
  onClose: () => void;
  pillars: AlignmentPillarInfo[];
  totalScore: number;
  resonantHz: number;
  scoreTier: AlignmentScoreTier;
  onPlayHarmonic: () => void;
  isAudible: boolean;
  onClaimBonus?: () => void;
  claimedDailyBonus?: boolean;
}

export const AlignmentInsightModal: React.FC<AlignmentInsightModalProps> = ({
  isOpen,
  onClose,
  pillars,
  totalScore,
  resonantHz,
  scoreTier,
  onPlayHarmonic,
  isAudible,
  onClaimBonus,
  claimedDailyBonus
}) => {
  if (!isOpen) return null;

  const handleActionClick = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    onClose();
    setTimeout(() => {
      const el = document.querySelector(href);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  };

  const completedCount = pillars.filter((p) => p.completed).length;

  const tiersList = [
    {
      tier: 'Tier V',
      range: '95–100%',
      name: 'Абсолютная Суперпозиция',
      freq: '963 Гц',
      color: '#ffd700',
      bonus: '+50 ◈',
      desc: 'Максимальная фазовая когерентность с планетарной ноосферой. Мгновенная манифестация намерений.'
    },
    {
      tier: 'Tier IV',
      range: '80–94%',
      name: 'Высокая Когерентность',
      freq: '852 Гц',
      color: '#e8b45a',
      bonus: '+25 ◈',
      desc: 'Синхронизация биополя и ментального вектора. Поток благоприятных событий и совпадений.'
    },
    {
      tier: 'Tier III',
      range: '60–79%',
      name: 'Квантовый Резонанс',
      freq: '639 Гц',
      color: '#5cd6e8',
      bonus: '+15 ◈',
      desc: 'Устойчивая волновая функция. Базовые практики дня активированы.'
    },
    {
      tier: 'Tier II',
      range: '35–59%',
      name: 'Фазовая Синхронизация',
      freq: '528 Гц',
      color: '#b48ce8',
      bonus: '+10 ◈',
      desc: 'Сборка когерентного контура. Требуется завершение ключевых практик.'
    },
    {
      tier: 'Tier I',
      range: '0–34%',
      name: 'Инициация Поля',
      freq: '432 Гц',
      color: '#5c7ce8',
      bonus: '—',
      desc: 'Калибровка вектора состояния. Начните с фиксации благодарностей и утренней аффирмации.'
    }
  ];

  return (
    <div
      id="mdlAlignmentInsight"
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="maiTitle"
      style={{ display: 'flex', zIndex: 1050 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-panel modal-lg sigil-frame"
        style={{
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          padding: 0,
          overflow: 'hidden',
          border: `1px solid ${scoreTier.color}60`,
          boxShadow: `0 24px 60px rgba(0,0,0,0.8), ${scoreTier.glow}`
        }}
      >
        {/* Sacred Sigil Corners */}
        <div className="sigil-corners">
          <span className="sigil-corner-tl"></span>
          <span className="sigil-corner-tr"></span>
          <span className="sigil-corner-bl"></span>
          <span className="sigil-corner-br"></span>
        </div>

        {/* Modal Header */}
        <div
          className="modal-head"
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--line2)',
            background: 'linear-gradient(90deg, rgba(232,180,90,0.12), rgba(92,214,232,0.06))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px', filter: `drop-shadow(0 0 8px ${scoreTier.color})` }}>⚡</span>
            <div>
              <h3 id="maiTitle" style={{ margin: 0, fontSize: '17px', color: '#fff', fontFamily: 'var(--font-display)', letterSpacing: '0.02em' }}>
                Формула Сонастройки (Alignment Insight)
              </h3>
              <div style={{ fontSize: '11px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>
                МАТРИЦА ФАЗОВОЙ КОГЕРЕНТНОСТИ · ВЕСА 5 СТОЛПОВ
              </div>
            </div>
          </div>
          <button
            type="button"
            className="iconbtn mdl-close"
            onClick={onClose}
            aria-label="Закрыть аналитику"
            style={{ fontSize: '16px' }}
          >
            ✕
          </button>
        </div>

        {/* Modal Body (Scrollable) */}
        <div
          className="modal-body"
          style={{
            padding: '20px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}
        >
          {/* Top Hero Status & Real-Time Score Overview */}
          <div
            style={{
              padding: '18px 20px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, rgba(14,26,46,0.95), rgba(7,14,26,0.98))',
              border: `1px solid ${scoreTier.color}40`,
              display: 'grid',
              gridTemplateColumns: 'auto 1fr auto',
              gap: '20px',
              alignItems: 'center'
            }}
          >
            {/* Left Big Score Badge */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '12px 18px',
                borderRadius: '8px',
                background: 'rgba(0,0,0,0.5)',
                border: `1px solid ${scoreTier.color}50`,
                minWidth: '110px',
                textAlign: 'center'
              }}
            >
              <div style={{ fontSize: '10px', color: 'var(--mut)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                Индекс QAS
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '34px',
                  fontWeight: 800,
                  color: '#ffffff',
                  textShadow: `0 0 16px ${scoreTier.color}`,
                  lineHeight: 1.1
                }}
              >
                {totalScore}%
              </div>
              <div style={{ fontSize: '10.5px', color: scoreTier.color, fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                {resonantHz} Гц
              </div>
            </div>

            {/* Middle Tier Info */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                <span
                  className="badge"
                  style={{
                    borderColor: `${scoreTier.color}60`,
                    color: scoreTier.color,
                    background: `${scoreTier.color}15`,
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono)'
                  }}
                >
                  {scoreTier.code}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--teal)', fontWeight: 600 }}>
                  ✓ Выполнено: {completedCount} из 5 практик
                </span>
              </div>
              <h4 style={{ margin: '0 0 4px 0', fontSize: '18px', color: scoreTier.textColor, fontFamily: 'var(--font-display)' }}>
                {scoreTier.name}
              </h4>
              <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--txt-dim)', lineHeight: '1.5' }}>
                {scoreTier.desc}
              </p>
            </div>

            {/* Right Sound Button */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'flex-end' }}>
              <button
                type="button"
                onClick={onPlayHarmonic}
                className={`btn btn-sm ${isAudible ? 'active' : ''}`}
                style={{
                  padding: '6px 12px',
                  fontSize: '11px',
                  borderColor: `${scoreTier.color}60`,
                  color: scoreTier.color,
                  background: isAudible ? `${scoreTier.color}30` : 'rgba(0,0,0,0.4)',
                  boxShadow: isAudible ? `0 0 14px ${scoreTier.color}` : 'none',
                  whiteSpace: 'nowrap'
                }}
              >
                {isAudible ? '🔊 Резонирует...' : '🔈 Гармоника уровня'}
              </button>
              {totalScore >= 100 && onClaimBonus && (
                <button
                  type="button"
                  onClick={onClaimBonus}
                  disabled={claimedDailyBonus}
                  className="btn btn-sm gold"
                  style={{
                    padding: '6px 12px',
                    fontSize: '11px',
                    fontWeight: 700,
                    opacity: claimedDailyBonus ? 0.7 : 1
                  }}
                >
                  {claimedDailyBonus ? '✓ Бонус +50 ◈' : '✦ Забрать +50 ◈'}
                </button>
              )}
            </div>
          </div>

          {/* Mathematical Formula Breakdown Card */}
          <div
            style={{
              padding: '16px 18px',
              borderRadius: '8px',
              background: 'rgba(9,19,35,0.85)',
              border: '1px solid var(--line2)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'var(--font-mono)' }}>
                📐 Математическая Формула Индекса
              </div>
              <div style={{ fontSize: '11px', color: 'var(--mut)', fontFamily: 'var(--font-mono)' }}>
                Равновесная модель: 5 × 20% = 100%
              </div>
            </div>

            <div
              style={{
                padding: '10px 14px',
                borderRadius: '6px',
                background: 'rgba(0,0,0,0.4)',
                border: '1px solid rgba(255,255,255,0.06)',
                fontFamily: 'var(--font-mono)',
                fontSize: '12.5px',
                color: 'var(--cyan)',
                marginBottom: '10px',
                overflowX: 'auto',
                whiteSpace: 'nowrap'
              }}
            >
              QAS = (20% × W_Благодарность) + (20% × W_Аффирмация) + (20% × W_Дыхание) + (20% × W_Намерение) + (20% × W_Дела)
            </div>

            {/* Real-time Calculation Equation */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px',
                fontSize: '11.5px',
                color: 'var(--txt-dim)',
                fontFamily: 'var(--font-mono)'
              }}
            >
              <span>Ваш расчёт сегодня:</span>
              <span style={{ color: '#5cd6e8' }}>{pillars[0]?.scoreContributed || 0}</span>
              <span>+</span>
              <span style={{ color: '#f2789f' }}>{pillars[1]?.scoreContributed || 0}</span>
              <span>+</span>
              <span style={{ color: '#46c39d' }}>{pillars[2]?.scoreContributed || 0}</span>
              <span>+</span>
              <span style={{ color: '#e8b45a' }}>{pillars[3]?.scoreContributed || 0}</span>
              <span>+</span>
              <span style={{ color: '#b48ce8' }}>{pillars[4]?.scoreContributed || 0}</span>
              <span>=</span>
              <span style={{ color: scoreTier.color, fontWeight: 800, fontSize: '13px' }}>
                {totalScore} / 100 БАЛЛОВ ({totalScore}%)
              </span>
            </div>
          </div>

          {/* 5 Pillars In-Depth Progress List */}
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🏛️</span>
              <span>Детальный статус 5 столпов сонастройки:</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {pillars.map((p, idx) => {
                return (
                  <div
                    key={p.id}
                    style={{
                      padding: '14px 16px',
                      borderRadius: '8px',
                      background: p.completed
                        ? 'linear-gradient(90deg, rgba(14,26,46,0.9), rgba(8,16,30,0.95))'
                        : 'linear-gradient(90deg, rgba(10,18,32,0.7), rgba(6,12,22,0.85))',
                      border: `1px solid ${p.completed ? `${p.color}50` : 'var(--line)'}`,
                      borderLeft: `4px solid ${p.color}`,
                      display: 'grid',
                      gridTemplateColumns: 'auto 1fr auto',
                      gap: '16px',
                      alignItems: 'center'
                    }}
                  >
                    {/* Icon & Index */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '11px', color: 'var(--mut)', fontFamily: 'var(--font-mono)', minWidth: '16px' }}>
                        0{idx + 1}
                      </span>
                      <span style={{ fontSize: '24px' }}>{p.icon}</span>
                    </div>

                    {/* Pillar Details */}
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '3px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '13.5px', fontWeight: 700, color: p.completed ? '#fff' : 'var(--txt-dim)', fontFamily: 'var(--font-display)' }}>
                            {p.title}
                          </span>
                          <span style={{ fontSize: '10px', color: p.color, fontFamily: 'var(--font-mono)', background: `${p.color}15`, padding: '1px 6px', borderRadius: '3px' }}>
                            {p.category} · {p.hz} Гц
                          </span>
                        </div>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '11.5px',
                            fontWeight: 700,
                            color: p.completed ? p.color : 'var(--mut)'
                          }}
                        >
                          {p.completed ? `+20% (Выполнено)` : `${p.scoreContributed} / 20 баллов`}
                        </span>
                      </div>

                      {/* Progress Bar */}
                      <div style={{ width: '100%', height: '6px', background: 'rgba(0,0,0,0.4)', borderRadius: '3px', overflow: 'hidden', margin: '6px 0 8px' }}>
                        <div
                          style={{
                            height: '100%',
                            width: `${p.currentProgress}%`,
                            background: p.color,
                            boxShadow: p.completed ? `0 0 8px ${p.color}` : 'none',
                            transition: 'width 0.4s ease'
                          }}
                        />
                      </div>

                      {/* Status Text & Target */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px', flexWrap: 'wrap', gap: '4px' }}>
                        <span style={{ color: p.completed ? 'var(--teal)' : 'var(--mut)' }}>
                          {p.statusText}
                        </span>
                        <span style={{ color: 'var(--dim)', fontFamily: 'var(--font-mono)', fontSize: '10.5px' }}>
                          Норматив: <b>{p.targetLabel}</b>
                        </span>
                      </div>
                    </div>

                    {/* Quick Action Button */}
                    <div>
                      <button
                        type="button"
                        onClick={(e) => handleActionClick(e, p.actionHref)}
                        className={`btn btn-sm ${p.completed ? '' : 'gold'}`}
                        style={{
                          fontSize: '11px',
                          padding: '6px 12px',
                          whiteSpace: 'nowrap',
                          minWidth: '100px',
                          textAlign: 'center'
                        }}
                      >
                        {p.completed ? '✓ Открыть' : `→ ${p.actionLabel}`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Coherence Tiers & Rewards Matrix */}
          <div
            style={{
              padding: '16px 18px',
              borderRadius: '8px',
              background: 'rgba(8,16,30,0.85)',
              border: '1px solid var(--line2)'
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: 'var(--font-mono)', marginBottom: '12px' }}>
              🏆 Таблица Квантовых Уровней (Coherence Tiers)
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '10px' }}>
              {tiersList.map((t) => {
                const isCurrent = (t.tier === 'Tier V' && totalScore >= 95) ||
                  (t.tier === 'Tier IV' && totalScore >= 80 && totalScore < 95) ||
                  (t.tier === 'Tier III' && totalScore >= 60 && totalScore < 80) ||
                  (t.tier === 'Tier II' && totalScore >= 35 && totalScore < 60) ||
                  (t.tier === 'Tier I' && totalScore < 35);

                return (
                  <div
                    key={t.tier}
                    style={{
                      padding: '12px 14px',
                      borderRadius: '6px',
                      background: isCurrent ? `${t.color}15` : 'rgba(0,0,0,0.3)',
                      border: `1px solid ${isCurrent ? t.color : 'rgba(255,255,255,0.06)'}`,
                      boxShadow: isCurrent ? `0 0 14px ${t.color}30` : 'none',
                      position: 'relative'
                    }}
                  >
                    {isCurrent && (
                      <span
                        style={{
                          position: 'absolute',
                          top: '-8px',
                          right: '8px',
                          background: t.color,
                          color: '#000',
                          fontSize: '9px',
                          fontWeight: 800,
                          padding: '1px 5px',
                          borderRadius: '3px',
                          fontFamily: 'var(--font-mono)'
                        }}
                      >
                        ТЕКУЩИЙ
                      </span>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ fontSize: '11px', fontWeight: 700, color: t.color, fontFamily: 'var(--font-mono)' }}>
                        {t.tier} · {t.range}
                      </span>
                      <span style={{ fontSize: '10.5px', color: 'var(--cyan)', fontFamily: 'var(--font-mono)' }}>
                        {t.freq}
                      </span>
                    </div>
                    <div style={{ fontSize: '12.5px', fontWeight: 700, color: isCurrent ? '#fff' : 'var(--txt-dim)', marginBottom: '4px' }}>
                      {t.name}
                    </div>
                    <div style={{ fontSize: '10.5px', color: 'var(--mut)', lineHeight: '1.4' }}>
                      {t.desc}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '12px 20px',
            borderTop: '1px solid var(--line2)',
            background: 'rgba(5,10,20,0.9)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px'
          }}
        >
          <div style={{ fontSize: '11.5px', color: 'var(--mut)' }}>
            💡 Выполняйте все 5 практик ежедневно для стабильной когерентности поля и суточного бонуса <b>+50 ◈</b>.
          </div>
          <button
            type="button"
            className="btn gold"
            onClick={onClose}
            style={{ padding: '6px 18px', fontSize: '12px', fontWeight: 700 }}
          >
            Понятно, продолжить практики
          </button>
        </div>
      </div>
    </div>
  );
};
