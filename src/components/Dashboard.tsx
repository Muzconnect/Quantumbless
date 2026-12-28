import React, { useState, useEffect } from 'react';

const MAC_DAILY_DRAWN_KEY = 'quantum_mac_last_drawn_date';

export const Dashboard: React.FC = () => {
  const [isMacDrawnToday, setIsMacDrawnToday] = useState<boolean>(false);

  useEffect(() => {
    const checkDrawn = () => {
      try {
        const todayStr = new Date().toISOString().slice(0, 10);
        const lastDrawn = localStorage.getItem(MAC_DAILY_DRAWN_KEY);
        setIsMacDrawnToday(lastDrawn === todayStr);
      } catch {
        setIsMacDrawnToday(false);
      }
    };

    checkDrawn();

    const handleMacDrawn = () => {
      setIsMacDrawnToday(true);
    };

    window.addEventListener('quantum:macDrawn', handleMacDrawn);
    window.addEventListener('storage', checkDrawn);

    return () => {
      window.removeEventListener('quantum:macDrawn', handleMacDrawn);
      window.removeEventListener('storage', checkDrawn);
    };
  }, []);

  const quickLinks = [
    { href: '#quantumAlignmentSec', label: '⚡ Индекс Сонастройки', color: '#ffd700', isInsightTrigger: false },
    { href: '#quantumFrequencyMappingSec', label: '🧠 Quantum Frequency Mapping (План Нейромодуляции)', color: '#38bdf8', isInsightTrigger: false },
    { href: '#quantumNeuroForecastCard', label: '🔮 Нейро-Прогноз Окон Восприимчивости', color: '#38bdf8', isInsightTrigger: false },
    { href: '#quantumCyclicHeatmapCard', label: '🔥 Циклическая Тепловая Карта (Peak Sessions)', color: '#fbbf24', isInsightTrigger: false },
    { href: '#quantumResonatorSec', label: '🧭 Hemi-Sync Резонатор Поля (Гироскоп)', color: '#c084fc', isInsightTrigger: false },
    { href: '#quantumCorrelationGraphSec', label: '🕸️ D3 Force-Граф Корреляций', color: '#06b6d4', isInsightTrigger: false },
    { href: '#quantumBiofeedbackSec', label: '🫀 Биофидбек Лаборатория', color: '#10b981', isInsightTrigger: false },
    { href: '#quantumAlignmentSec', label: '📊 Alignment Insight (Формула)', color: '#5cd6e8', isInsightTrigger: true },
    { href: '#quantumLogsSec', label: '📜 Quantum Logs (История & CSV)', color: '#b48ce8', isInsightTrigger: false },
    { href: '#quantumGratitudeSec', label: '🌌 Квантовая Благодарность', color: '#5cd6e8' },
    { href: '#dailyAffirmationSec', label: '🌸 Аффирмация Дня', color: '#f2789f' },
    { href: '#breathSec', label: '💨 Квантовое Дыхание', color: '#46c39d' },
    { href: '#amuSec', label: '🛡️ 12 Оберегов', color: '#5cd6e8' },
    { href: '#gratSec', label: '🌱 Сад Благодарности', color: '#46c39d' },
    { href: '#deedsSec', label: '💛 Добрые Дела & Аскеза', color: '#e8b45a' },
    { href: '#codesSec', label: '💎 5 Квантовых Кодов', color: '#a8ecf6' },
    { href: '#intentionsSec', label: '🎯 Квантовый Мост', color: '#e8b45a' },
    { href: '#hdGeneKeysSec', label: '🧬 Human Design & Ключи', color: '#b48ce8' },
    { href: '#vedicMacSec', label: '🎴 Ведические МАК Карты', color: '#ffd700', isMac: true },
    { href: '#quantumJournalSec', label: '📖 Квантовый Дневник', color: '#ffd700' },
    { href: '#quantumCommunitySec', label: '🌌 Квантовое Сообщество', color: '#5cd6e8' },
    { href: '#stateVectorSec', label: '📊 Вектор Состояния & Курс', color: '#46c39d' },
    { href: '#matrixSec', label: '🔮 Матрица Судьбы', color: '#b48ce8' },
    { href: '#moonSec', label: '🌙 Лунный Цикл', color: '#f6d590' }
  ];

  return (
    <>
      <div className="dash reveal in" id="dash" aria-label="Статус машины">
        <div className="panel dash-cell live" style={{ '--dc': '#e8b45a' } as React.CSSProperties}>
          <div className="dk">Температура</div>
          <div className="dv" id="dTemp">11.3</div>
          <div className="du">мК · смеш. камера</div>
        </div>
        <div className="panel dash-cell" style={{ '--dc': '#5cd6e8' } as React.CSSProperties}>
          <div className="dk">Кубиты</div>
          <div className="dv" id="dQubits">4 433</div>
          <div className="du">heavy-hex · облако</div>
        </div>
        <div className="panel dash-cell live" style={{ '--dc': '#46c39d' } as React.CSSProperties}>
          <div className="dk">Запутанность</div>
          <div className="dv" id="dEnt">0.00</div>
          <div className="du">энтропия фон Неймана</div>
        </div>
        <div className="panel dash-cell" style={{ '--dc': '#b48ce8' } as React.CSSProperties}>
          <div className="dk">Кванты блага</div>
          <div className="dv" id="dQuanta">0</div>
          <div className="du">◈ вклад в поле</div>
        </div>
        <div className="panel dash-cell" style={{ '--dc': '#f2789f' } as React.CSSProperties}>
          <div className="dk">Уровень</div>
          <div className="dv" id="dLevel">I</div>
          <div className="du" id="dLevelName">Наблюдатель</div>
        </div>
        <div className="panel dash-cell live" style={{ '--dc': '#f6d590' } as React.CSSProperties}>
          <div className="dk">Персональный день</div>
          <div className="dv" id="dDay">—</div>
          <div className="du" id="dDayTheme">введите дату рождения</div>
        </div>
      </div>

      <div className="panel quick-nav-panel reveal in" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
            ⚡ Быстрый переход по модулям:
          </div>
          <div style={{ fontSize: '10px', color: 'var(--mut)', fontFamily: "'JetBrains Mono', monospace" }}>
            Все практики и разделы активны
          </div>
        </div>

        {/* Daily MAC Card Banner if not drawn */}
        {!isMacDrawnToday ? (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              background: 'linear-gradient(90deg, rgba(255, 215, 0, 0.15), rgba(180, 140, 232, 0.08))',
              border: '1.5px solid rgba(255, 215, 0, 0.55)',
              boxShadow: '0 0 24px rgba(255, 215, 0, 0.2), inset 0 0 12px rgba(255, 215, 0, 0.06)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '8px',
              animation: 'pulseGlow 2.5s infinite ease-in-out'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '22px', filter: 'drop-shadow(0 0 10px #ffd700)' }}>🎴</span>
              <div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#ffd700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>Ведическая Карта Дня ещё не вытянута</span>
                  <span style={{ fontSize: '9.5px', padding: '1px 7px', borderRadius: '10px', background: '#ffd700', color: '#0b111e', fontWeight: 800 }}>
                    1 НОВАЯ
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                  Сонастройтесь с архетипическим импульсом, коаном подсознания и ресурсом на сегодня
                </div>
              </div>
            </div>
            <a
              href="#vedicMacSec"
              className="btn btn-sm gold"
              style={{
                fontSize: '11.5px',
                padding: '5px 14px',
                textDecoration: 'none',
                boxShadow: '0 0 14px rgba(255, 215, 0, 0.4)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <span>✨ Вытянуть Карту Дня</span>
              <span>→</span>
            </a>
          </div>
        ) : (
          <div
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              background: 'rgba(70, 195, 157, 0.08)',
              border: '1px solid rgba(70, 195, 157, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '11px',
              color: '#46c39d'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>✓</span>
              <span>Карта Дня вытянута · Ваше квантовое поле синхронизировано</span>
            </div>
            <a href="#vedicMacSec" style={{ color: 'var(--txt-dim)', textDecoration: 'none', fontSize: '10.5px' }}>
              Перейти к раскладам →
            </a>
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {quickLinks.map((q) => {
            const isMacChip = q.isMac;
            const isMacNeedsDraw = isMacChip && !isMacDrawnToday;

            return (
              <a
                key={q.label}
                href={q.href}
                onClick={(e) => {
                  if (q.isInsightTrigger) {
                    e.preventDefault();
                    window.dispatchEvent(new CustomEvent('quantum:openAlignmentInsight'));
                  }
                }}
                className="chip"
                style={{
                  borderColor: isMacNeedsDraw ? '#ffd700' : `${q.color}44`,
                  color: isMacNeedsDraw ? '#ffd700' : q.color,
                  background: isMacNeedsDraw ? 'rgba(255, 215, 0, 0.2)' : `${q.color}11`,
                  boxShadow: isMacNeedsDraw ? '0 0 16px rgba(255, 215, 0, 0.5), inset 0 0 8px rgba(255, 215, 0, 0.15)' : 'none',
                  padding: '6px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease'
                }}
              >
                <span>{q.label}</span>
                {isMacChip && (
                  isMacNeedsDraw ? (
                    <span
                      style={{
                        background: '#ffd700',
                        color: '#0a101d',
                        fontSize: '9px',
                        fontWeight: 800,
                        padding: '1px 5px',
                        borderRadius: '8px',
                        letterSpacing: '0.04em'
                      }}
                    >
                      НОВАЯ
                    </span>
                  ) : (
                    <span style={{ color: '#46c39d', fontSize: '10.5px' }}>✓</span>
                  )
                )}
              </a>
            );
          })}
        </div>
      </div>
    </>
  );
};

