import React, { useState, useEffect, useRef } from 'react';
import { engine, DailyIntention, MonthlyIntention, IntentionRecord } from '../quantumbless';
import { CalendarSyncModal } from './CalendarSyncModal';

export const DailyBridgeAndMonthGoal: React.FC = () => {
  const [dailyText, setDailyText] = useState('');
  const [dailyIntention, setDailyIntention] = useState<DailyIntention | undefined>(engine.state.dailyIntention);
  const [bridgeRunning, setBridgeRunning] = useState(false);
  const [bridgeSecondsLeft, setBridgeSecondsLeft] = useState(60);

  const [monthText, setMonthText] = useState('');
  const [monthlyIntention, setMonthlyIntention] = useState<MonthlyIntention | undefined>(engine.state.monthlyIntention);
  const [archive, setArchive] = useState<IntentionRecord[]>(engine.state.intentionsArchive || []);

  const [isCalendarModalOpen, setIsCalendarModalOpen] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    setDailyIntention(engine.state.dailyIntention);
    setMonthlyIntention(engine.state.monthlyIntention);
    setArchive(engine.state.intentionsArchive || []);
  }, []);

  // Bridge Timer Loop
  useEffect(() => {
    let timer: number;
    if (bridgeRunning && bridgeSecondsLeft > 0) {
      timer = window.setInterval(() => {
        setBridgeSecondsLeft((prev) => {
          if (prev <= 1) {
            setBridgeRunning(false);
            engine.addQuanta(20, 'Квантовый мост когерентности завершён!');
            engine.triggerQuantumFlash();
            engine.unlockAchievement('ach_bridge_focus', 'Квантовый Мост', 'Удерживали суперпозицию намерения 60 секунд', 20);
            if (engine.state.dailyIntention) {
              engine.state.dailyIntention.bridgeActivated = true;
              engine.saveState();
              setDailyIntention({ ...engine.state.dailyIntention });
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [bridgeRunning, bridgeSecondsLeft]);

  // Draw Probability Curve for Monthly Intention
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = (canvas.width = canvas.parentElement?.clientWidth || 400);
    const h = (canvas.height = 140);

    const loggedCount = monthlyIntention ? monthlyIntention.loggedDays.length : 0;
    const targetDays = monthlyIntention ? monthlyIntention.targetDays : 30;
    const prob = monthlyIntention ? Math.min(100, Math.round((loggedCount / targetDays) * 100 + (monthlyIntention.fulfilled ? 100 : 12))) : 15;

    ctx.clearRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = 'rgba(126, 168, 214, 0.12)';
    ctx.lineWidth = 1;
    for (let y = 20; y < h; y += 30) {
      ctx.beginPath();
      ctx.moveTo(30, y);
      ctx.lineTo(w - 20, y);
      ctx.stroke();
    }

    // Axis labels
    ctx.fillStyle = '#7e93a9';
    ctx.font = '10px JetBrains Mono, monospace';
    ctx.fillText('100%', 2, 25);
    ctx.fillText('50%', 8, 80);
    ctx.fillText('0%', 14, 130);

    // Probability curve
    const gradient = ctx.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, '#5cd6e8');
    gradient.addColorStop(0.7, '#e8b45a');
    gradient.addColorStop(1, '#46c39d');

    ctx.beginPath();
    ctx.moveTo(35, h - 20);

    const points = 24;
    for (let i = 0; i <= points; i++) {
      const x = 35 + (i / points) * (w - 60);
      const progRatio = i / points;
      const wave = Math.sin(i * 0.8) * 6;
      const targetY = h - 20 - ((progRatio * prob) / 100) * (h - 40) + wave;
      ctx.lineTo(x, Math.max(15, Math.min(h - 15, targetY)));
    }

    ctx.strokeStyle = gradient;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Fill under curve
    ctx.lineTo(w - 25, h - 20);
    ctx.lineTo(35, h - 20);
    ctx.fillStyle = 'rgba(232, 180, 90, 0.08)';
    ctx.fill();

    // Target beacon
    const lastX = w - 25;
    const lastY = Math.max(15, h - 20 - (prob / 100) * (h - 40));
    ctx.fillStyle = prob >= 80 ? '#46c39d' : '#e8b45a';
    ctx.beginPath();
    ctx.arc(lastX, lastY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [monthlyIntention]);

  // Set Daily Intention
  const handleSaveDaily = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dailyText.trim()) return;

    const newDaily: DailyIntention = {
      text: dailyText.trim(),
      date: new Date().toLocaleDateString('ru-RU'),
      bridgeActivated: false,
      bridgeSeconds: 60,
      fulfilled: false
    };
    engine.state.dailyIntention = newDaily;
    engine.addQuanta(10, 'Зафиксировано намерение дня (1 в день)');
    engine.saveState();
    setDailyIntention(newDaily);
    setDailyText('');
  };

  // Start Quantum Bridge
  const handleStartBridge = () => {
    setBridgeSecondsLeft(60);
    setBridgeRunning(true);
    engine.playTone(528, 60, 'sine');
    engine.toast('⚛ Квантовый мост когерентности активирован! Удерживайте образ намерения 60 секунд.');
  };

  // Fulfill Daily
  const handleFulfillDaily = () => {
    const ok = engine.fulfillDailyIntention();
    if (ok) {
      setDailyIntention({ ...engine.state.dailyIntention! });
      setArchive([...engine.state.intentionsArchive]);
      engine.toast('✨ Намерение дня успешно исполнено! Волновая функция сколлапсировала в физическую реальность.');
    }
  };

  // Set Monthly Intention
  const handleSaveMonth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!monthText.trim()) return;

    const newMonth: MonthlyIntention = {
      text: monthText.trim(),
      startDate: new Date().toLocaleDateString('ru-RU'),
      targetDays: 30,
      loggedDays: [new Date().toLocaleDateString('ru-RU')],
      fulfilled: false
    };
    engine.state.monthlyIntention = newMonth;
    engine.addQuanta(25, 'Запущена квантовая машина намерения на месяц');
    engine.saveState();
    setMonthlyIntention(newMonth);
    setMonthText('');
  };

  // Daily Consistency Pulse for Monthly Intention
  const handleDailyPulse = () => {
    if (!monthlyIntention || monthlyIntention.fulfilled) return;
    const today = new Date().toLocaleDateString('ru-RU');
    if (monthlyIntention.loggedDays.includes(today)) {
      engine.toast('Сегодняшний квантовый импульс уже зафиксирован!');
      return;
    }
    monthlyIntention.loggedDays.push(today);
    engine.addQuanta(15, 'Импульс регулярности: +1 день когерентности');
    engine.playTone(741, 0.4);
    engine.saveState();
    setMonthlyIntention({ ...monthlyIntention });
  };

  // Fulfill Monthly
  const handleFulfillMonth = () => {
    const ok = engine.fulfillMonthlyIntention();
    if (ok) {
      setMonthlyIntention({ ...engine.state.monthlyIntention! });
      setArchive([...engine.state.intentionsArchive]);
      engine.toast('🎉 КВАНТОВЫЙ ТРИУМФ! Намерение месяца воплощено в реальности!');
    }
  };

  return (
    <section id="intentionsSec" className="sec reveal in" aria-labelledby="intTitle">
      <div className="head">
        <div>
          <h2 id="intTitle">Квантовый Мост Намерений & Цель Месяца</h2>
          <div className="desc">фокус волновой функции · 1 намерение в день · коллапс вероятностей · график приближения</div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setIsCalendarModalOpen(true)}
            style={{
              borderColor: 'rgba(92, 214, 232, 0.45)',
              color: '#5cd6e8',
              background: 'rgba(92, 214, 232, 0.12)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              fontSize: '12px',
              padding: '6px 12px'
            }}
            title="Экспорт намерений и целей в Google Calendar, Apple Calendar, Outlook и iCal"
          >
            <span>🗓️</span>
            <span>Синхронизация с Календарём</span>
          </button>
          <span className="badge">СУПЕРПОЗИЦИЯ</span>
        </div>
      </div>

      <div className="intentions-dual-grid">
        {/* LEFT: DAILY QUANTUM BRIDGE (1 per day) */}
        <div className="panel intent-card">
          <div className="card-top-tag">
            <span className="ct-badge">ДЕНЬ · 1 НАМЕРЕНИЕ</span>
            <span className="ct-date">{new Date().toLocaleDateString('ru-RU')}</span>
          </div>

          <h3 className="card-title">Квантовый мост дня</h3>
          <p className="card-sub">
            Сформулируйте одно ключевое намерение на сегодня и включите квантовый мост для когерентной фиксации в поле.
          </p>

          {dailyIntention ? (
            <div className="active-intent-box">
              <div className="intent-text-block sigil-frame">
                <div className="sigil-corners">
                  <span className="sigil-corner-tl"></span>
                  <span className="sigil-corner-tr"></span>
                  <span className="sigil-corner-bl"></span>
                  <span className="sigil-corner-br"></span>
                </div>
                <div className="sigil-watermark"></div>
                <span className="it-quote">«</span>
                <span className="it-val" style={{ position: 'relative', zIndex: 1 }}>{dailyIntention.text}</span>
                <span className="it-quote">»</span>
              </div>

              {/* Quantum Bridge Active Visual */}
              {bridgeRunning ? (
                <div className="bridge-visual-box">
                  <div className="bridge-beam">
                    <div className="beam-particle"></div>
                    <div className="beam-particle p2"></div>
                    <div className="beam-particle p3"></div>
                  </div>
                  <div className="bridge-timer-wrap">
                    <div className="bridge-timer-num">{bridgeSecondsLeft} с</div>
                    <div className="bridge-timer-label">Удержание квантовой суперпозиции (528 Гц)</div>
                  </div>
                </div>
              ) : dailyIntention.fulfilled ? (
                <div className="intent-fulfilled-badge">
                  <span className="ifb-icon">✓</span>
                  <div>
                    <div className="ifb-title">НАМЕРЕНИЕ ИСПОЛНЕНО!</div>
                    <div className="ifb-sub">Зафиксировано в квантовом архиве {dailyIntention.fulfilledAt}</div>
                  </div>
                </div>
              ) : (
                <div className="bridge-status-row">
                  {dailyIntention.bridgeActivated ? (
                    <span className="bs-badge ok">⚛ Квантовый мост синхронизирован</span>
                  ) : (
                    <span className="bs-badge">Ожидание активации моста</span>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="intent-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {!dailyIntention.fulfilled && (
                  <>
                    {!bridgeRunning && (
                      <button className="btn gold" onClick={handleStartBridge}>
                        ⚛ Включить квантовый мост (60 сек)
                      </button>
                    )}
                    <button className="btn btn-fulfill" onClick={handleFulfillDaily}>
                      ✓ Намерение исполнено! (+35 ◈)
                    </button>
                  </>
                )}
                {dailyIntention.fulfilled && (
                  <button
                    className="btn"
                    onClick={() => {
                      engine.state.dailyIntention = undefined;
                      engine.saveState();
                      setDailyIntention(undefined);
                    }}
                  >
                    + Новое намерение на сегодня
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setIsCalendarModalOpen(true)}
                  style={{
                    borderColor: 'rgba(92, 214, 232, 0.4)',
                    color: '#5cd6e8',
                    background: 'rgba(92, 214, 232, 0.08)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '11.5px',
                    padding: '6px 12px'
                  }}
                  title="Синхронизировать это намерение с Google/Apple/Outlook календарём"
                >
                  <span>🗓️</span>
                  <span>В Календарь</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveDaily} className="intent-form">
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Например: Я с лёгкостью заключаю выгодную сделку..."
                  value={dailyText}
                  onChange={(e) => setDailyText(e.target.value)}
                  maxLength={160}
                  className="intent-input"
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" className="btn gold" style={{ flex: 1 }}>
                  Зафиксировать намерение (+10 ◈)
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setIsCalendarModalOpen(true)}
                  style={{
                    borderColor: 'rgba(92, 214, 232, 0.4)',
                    color: '#5cd6e8',
                    background: 'rgba(92, 214, 232, 0.08)',
                    padding: '0 12px'
                  }}
                  title="Настроить напоминание в личном календаре"
                >
                  🗓️
                </button>
              </div>
            </form>
          )}
        </div>

        {/* RIGHT: MONTHLY INTENTION & QUANTUM COLLAPSE ENGINE */}
        <div className="panel intent-card">
          <div className="card-top-tag">
            <span className="ct-badge month">МЕСЯЦ · КОЛЛАПС ЦЕЛИ</span>
            <span className="ct-date">30-дневный цикл QPU</span>
          </div>

          <h3 className="card-title">Квантовая машина цели на месяц</h3>
          <p className="card-sub">
            Машина фокусирует квантовую вероятность $P=|\psi|^2$ на вашей масштабной цели. Поддерживайте регулярность!
          </p>

          {monthlyIntention ? (
            <div className="active-intent-box">
              <div className="intent-text-block month-block sigil-frame">
                <div className="sigil-corners">
                  <span className="sigil-corner-tl"></span>
                  <span className="sigil-corner-tr"></span>
                  <span className="sigil-corner-bl"></span>
                  <span className="sigil-corner-br"></span>
                </div>
                <div className="sigil-watermark"></div>
                <span className="it-quote">«</span>
                <span className="it-val" style={{ position: 'relative', zIndex: 1 }}>{monthlyIntention.text}</span>
                <span className="it-quote">»</span>
              </div>

              {/* Dynamic Target Proximity Chart */}
              <div className="collapse-chart-box">
                <div className="chart-header">
                  <span className="ch-title">График приближения к цели:</span>
                  <span className="ch-prob">
                    Вероятность коллапса: <b>{Math.min(100, Math.round((monthlyIntention.loggedDays.length / monthlyIntention.targetDays) * 100 + (monthlyIntention.fulfilled ? 100 : 12)))}%</b>
                  </span>
                </div>
                <canvas ref={canvasRef} className="prob-canvas" height="140"></canvas>
              </div>

              {/* Regularity Tracker */}
              <div className="month-tracker-row">
                <div className="mtr-info">
                  <span>Регулярность удержания:</span>
                  <b>{monthlyIntention.loggedDays.length} / {monthlyIntention.targetDays} дней</b>
                </div>
                {!monthlyIntention.fulfilled && (
                  <button className="btn btn-sm gold" onClick={handleDailyPulse}>
                    ⚡ Импульс дня (+15 ◈)
                  </button>
                )}
              </div>

              {/* QPU Regularity Advice */}
              <div className="qpu-advice-box">
                <span className="qa-icon">💡</span>
                <span className="qa-text">
                  <b>Рекомендация QPU:</b> Сохраняйте эмоциональную когерентность. Декогеренция (сомнения) рассеивает квантовую волну. Каждый ежедневный импульс увеличивает плотность вероятности на +3.3%.
                </span>
              </div>

              {/* Action Buttons */}
              <div className="intent-actions" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {!monthlyIntention.fulfilled ? (
                  <button className="btn btn-fulfill gold-pulse" onClick={handleFulfillMonth}>
                    ✨ Намерение месяца исполнено! (+150 ◈)
                  </button>
                ) : (
                  <div className="intent-fulfilled-badge">
                    <span className="ifb-icon">🏆</span>
                    <div>
                      <div className="ifb-title">МЕСЯЧНАЯ ЦЕЛЬ ДОСТИГНУТА!</div>
                      <div className="ifb-sub">Квантовый скачок совершён {monthlyIntention.fulfilledAt}</div>
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setIsCalendarModalOpen(true)}
                  style={{
                    borderColor: 'rgba(180, 140, 232, 0.4)',
                    color: '#b48ce8',
                    background: 'rgba(180, 140, 232, 0.08)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    fontSize: '11.5px',
                    padding: '6px 12px'
                  }}
                  title="Экспортировать дедлайн и расписание цели в календарь"
                >
                  <span>🗓️</span>
                  <span>В Календарь</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveMonth} className="intent-form">
              <div className="input-group">
                <textarea
                  placeholder="Опишите масштабное намерение месяца (например: Мой ежемесячный доход превышает 500 000 руб, я полон энергии и здоровья)..."
                  value={monthText}
                  onChange={(e) => setMonthText(e.target.value)}
                  maxLength={240}
                  className="intent-textarea"
                  rows={3}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" className="btn gold" style={{ flex: 1 }}>
                  Запустить квантовую машину на месяц (+25 ◈)
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setIsCalendarModalOpen(true)}
                  style={{
                    borderColor: 'rgba(180, 140, 232, 0.4)',
                    color: '#b48ce8',
                    background: 'rgba(180, 140, 232, 0.08)',
                    padding: '0 12px'
                  }}
                  title="Синхронизировать с календарём"
                >
                  🗓️
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* MANIFESTATION ARCHIVE / BOOK */}
      {archive.length > 0 && (
        <div className="panel archive-box" style={{ marginTop: '20px' }}>
          <div className="archive-head">
            <div className="ah-title">📖 Квантовая книга исполненных намерений ({archive.length})</div>
            <div className="ah-sub">Хроника материализованных вероятностей</div>
          </div>
          <div className="archive-list">
            {archive.map((item) => (
              <div key={item.id} className="archive-item">
                <div className="ai-icon">✓</div>
                <div className="ai-body">
                  <div className="ai-text">{item.text}</div>
                  <div className="ai-meta">
                    <span className="ai-type">{item.type === 'monthly' ? 'Цель месяца' : 'Намерение дня'}</span>
                    <span className="ai-date">Материализовано: {item.fulfilledAt}</span>
                  </div>
                </div>
                <div className="ai-quanta">+{item.quantaEarned} ◈</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Calendar Sync Modal */}
      <CalendarSyncModal
        isOpen={isCalendarModalOpen}
        onClose={() => setIsCalendarModalOpen(false)}
        dailyIntention={dailyIntention}
        monthlyIntention={monthlyIntention}
      />
    </section>
  );
};
