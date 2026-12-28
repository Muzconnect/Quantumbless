import React, { useState, useEffect } from 'react';
import { engine, ReferralStats } from '../quantumbless';

export const ReferralHub: React.FC = () => {
  const [stats, setStats] = useState<ReferralStats>(engine.state.referralStats);
  const [referralLink, setReferralLink] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [calcSubscribers, setCalcSubscribers] = useState<number>(25);
  const [showPayoutModal, setShowPayoutModal] = useState<boolean>(false);
  const [payoutAmount, setPayoutAmount] = useState<string>('');
  const [payoutMethod, setPayoutMethod] = useState<'sbp' | 'card'>('sbp');
  const [payoutDetails, setPayoutDetails] = useState<string>('+7 (999) 000-77-77');
  const [showSimulateModal, setShowSimulateModal] = useState<boolean>(false);
  const [newRefName, setNewRefName] = useState<string>('');
  const [newRefStatus, setNewRefStatus] = useState<'active' | 'trial'>('active');
  const [showQrModal, setShowQrModal] = useState<boolean>(false);

  useEffect(() => {
    setStats({ ...engine.state.referralStats });
    setReferralLink(engine.getReferralLink());
    setPayoutAmount(String(engine.state.referralStats.balanceAvailable || 466.2));

    const handleOperatorChanged = () => {
      setStats({ ...engine.state.referralStats });
      setReferralLink(engine.getReferralLink());
    };

    window.addEventListener('quantum:operatorChanged', handleOperatorChanged);
    return () => window.removeEventListener('quantum:operatorChanged', handleOperatorChanged);
  }, []);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    engine.toast('🔗 <b>Реферальная ссылка скопирована в буфер обмена!</b><br>Делитесь с друзьями и получайте 20% (155,40 ₽) с каждого платежа.');
    setTimeout(() => setCopied(false), 3000);
  };

  const handleShareTelegram = () => {
    const text = encodeURIComponent(`Привет! Открой персональные квантовые коды и сакральную матрицу в Quantumbless. 3 дня бесплатного пробного доступа: ${referralLink}`);
    window.open(`https://t.me/share/url?url=${encodeURIComponent(referralLink)}&text=${text}`, '_blank');
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(`Привет! Попробуй квантовую платформу Quantumbless (3 дня пробный доступ бесплатно): ${referralLink}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleShareVK = () => {
    window.open(`https://vk.com/share.php?url=${encodeURIComponent(referralLink)}`, '_blank');
  };

  const handleSimulateAddReferral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRefName.trim()) return;
    engine.addReferral(newRefName.trim(), newRefStatus);
    setStats({ ...engine.state.referralStats });
    setNewRefName('');
    setShowSimulateModal(false);
  };

  const handleExecutePayout = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(payoutAmount);
    if (isNaN(amt) || amt <= 0) {
      engine.toast('⚠️ Укажите корректную сумму для вывода');
      return;
    }
    const res = engine.requestPayout(amt, payoutMethod === 'sbp' ? 'СБП (Система быстрых платежей)' : 'Банковская карта МИР/Visa', payoutDetails);
    if (res.success) {
      engine.toast(`✅ <b>Выплата отправлена!</b><br>${res.message}`);
      setStats({ ...engine.state.referralStats });
      setShowPayoutModal(false);
    } else {
      engine.toast(`❌ Ошибка вывода: ${res.message}`);
    }
  };

  // Math variables
  const monthlyCalc = calcSubscribers * 155.4;
  const yearlyCalc = monthlyCalc * 12;

  return (
    <>
      <div className="act-bar reveal in" id="act6" aria-label="Партнёрский Хаб">
        <span className="act-num">АКТ VI</span>
        <span className="act-title">ПАРТНЁРСКИЙ ХАБ · 20% РЕФЕРАЛЬНАЯ ПРОГРАММА</span>
        <span className="act-sub">один продукт · одна цена (777 ₽/мес) · 155,40 ₽ с каждого ежемесячного платежа</span>
      </div>

      <section id="referralSec" className="sec reveal in" aria-labelledby="refHubH" style={{ scrollMarginTop: '100px' }}>
        <div className="head">
          <div>
            <h2 id="refHubH">Персональный реферальный хаб</h2>
            <div className="desc">
              Честная и прозрачная модель: получайте <b>20% (155,40 ₽)</b> каждый месяц с каждого приглашённого подписчика
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              className="btn btn-primary"
              onClick={() => setShowPayoutModal(true)}
              style={{ fontSize: '12px', fontWeight: 600, background: 'linear-gradient(135deg, #e8b45a, #d4932b)', color: '#050a12', border: 'none' }}
            >
              💳 Вывести {stats.balanceAvailable.toFixed(2)} ₽
            </button>
            <span className="badge">ПАРТНЁРСТВО 20%</span>
          </div>
        </div>

        {/* 1. PERSONAL LINK CARD */}
        <div className="panel" style={{ padding: '24px', marginBottom: '20px', background: 'radial-gradient(ellipse at 50% 0%, rgba(232,180,90,0.12), rgba(8,15,28,0.95))', border: '1px solid var(--gold-dim)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
            <div>
              <div style={{ fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--gold2)', textTransform: 'uppercase', letterSpacing: '0.14em' }}>
                🔗 Ваша уникальная реферальная ссылка:
              </div>
              <div style={{ fontSize: '13px', color: 'var(--mut)', marginTop: '4px' }}>
                Каждый, кто перейдёт по ней, получает 3 дня пробного периода. При оплате 777 ₽ вы мгновенно получаете 155,40 ₽.
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="chip"
                onClick={() => setShowQrModal(true)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
              >
                📱 QR-код ссылки
              </button>
              <button
                className="chip"
                onClick={() => setShowSimulateModal(true)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer', color: 'var(--teal)', borderColor: 'var(--teal)' }}
              >
                ➕ Тест: добавить реферала
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ flex: '1 1 320px', position: 'relative' }}>
              <input
                type="text"
                readOnly
                value={referralLink}
                style={{
                  width: '100%',
                  padding: '14px 18px',
                  background: '#060c18',
                  border: '1px solid var(--line2)',
                  borderRadius: '6px',
                  color: 'var(--cyan2)',
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
            </div>
            <button
              className="btn gold"
              onClick={handleCopyLink}
              style={{ padding: '14px 24px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              {copied ? '✓ Скопировано!' : '📋 Копировать ссылку'}
            </button>
          </div>

          {/* Social Share Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '16px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', textTransform: 'uppercase' }}>
              Поделиться в 1 клик:
            </span>
            <button
              onClick={handleShareTelegram}
              className="chip"
              style={{ background: 'rgba(0,136,204,0.15)', borderColor: '#0088cc', color: '#5cd6e8', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              ✈️ Telegram
            </button>
            <button
              onClick={handleShareWhatsApp}
              className="chip"
              style={{ background: 'rgba(37,211,102,0.15)', borderColor: '#25d366', color: '#46c39d', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              💬 WhatsApp
            </button>
            <button
              onClick={handleShareVK}
              className="chip"
              style={{ background: 'rgba(74,118,168,0.15)', borderColor: '#4a76a8', color: '#a8ecf6', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              🌐 ВКонтакте
            </button>
          </div>
        </div>

        {/* 2. STATS 4-GRID */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
          <div className="panel" style={{ padding: '18px 20px', borderLeft: '3px solid var(--cyan)' }}>
            <div style={{ fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Приглашено друзей
            </div>
            <div style={{ fontSize: '28px', fontFamily: "'Unbounded', sans-serif", fontWeight: 800, color: 'var(--txt)', marginTop: '4px' }}>
              {stats.totalInvited}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--mut)', marginTop: '2px' }}>
              включая 3-дневный триал
            </div>
          </div>

          <div className="panel" style={{ padding: '18px 20px', borderLeft: '3px solid var(--teal)' }}>
            <div style={{ fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Активных подписчиков
            </div>
            <div style={{ fontSize: '28px', fontFamily: "'Unbounded', sans-serif", fontWeight: 800, color: 'var(--teal)', marginTop: '4px' }}>
              {stats.activeSubscribers}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--mut)', marginTop: '2px' }}>
              оплачивают 777 ₽/мес
            </div>
          </div>

          <div className="panel" style={{ padding: '18px 20px', borderLeft: '3px solid var(--gold)' }}>
            <div style={{ fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Ваша выплата за каждого
            </div>
            <div style={{ fontSize: '28px', fontFamily: "'Unbounded', sans-serif", fontWeight: 800, color: 'var(--gold2)', marginTop: '4px' }}>
              155,40 ₽
            </div>
            <div style={{ fontSize: '11px', color: 'var(--gold-dim)', marginTop: '2px' }}>
              ровно 20% от 777 ₽ ежемесячно
            </div>
          </div>

          <div className="panel" style={{ padding: '18px 20px', borderLeft: '3px solid var(--rose)', background: 'linear-gradient(180deg, rgba(242,120,159,0.06), rgba(13,26,44,0.6))' }}>
            <div style={{ fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              Доступно к выводу
            </div>
            <div style={{ fontSize: '28px', fontFamily: "'Unbounded', sans-serif", fontWeight: 800, color: '#fff', marginTop: '4px' }}>
              {stats.balanceAvailable.toFixed(2)} ₽
            </div>
            <div style={{ fontSize: '11px', color: 'var(--teal)', marginTop: '2px' }}>
              {stats.totalPaidOut > 0 ? `Выплачено ранее: ${stats.totalPaidOut.toFixed(2)} ₽` : 'Мгновенный вывод СБП'}
            </div>
          </div>
        </div>

        {/* 3. BUSINESS MODEL & TRANSPARENCY CARD */}
        <div className="panel" style={{ padding: '24px', marginBottom: '24px', border: '1px solid var(--line2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <span style={{ fontSize: '20px' }}>⚖️</span>
            <h3 style={{ fontSize: '16px', fontFamily: "'Unbounded', sans-serif", color: 'var(--gold2)' }}>
              Математика и модель компании
            </h3>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', alignItems: 'start' }}>
            <div style={{ background: 'rgba(6,11,20,0.6)', padding: '16px', borderRadius: '8px', border: '1px solid var(--line)' }}>
              <div style={{ fontSize: '12px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', textTransform: 'uppercase', marginBottom: '8px' }}>
                Формула 1 продукта и 1 цены:
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', lineHeight: '1.6' }}>
                <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--line)', paddingBottom: '4px' }}>
                  <span>Стоимость подписки:</span>
                  <b style={{ color: 'var(--txt)' }}>777 ₽ / месяц</b>
                </li>
                <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--line)', paddingBottom: '4px' }}>
                  <span>Ваша комиссия (1-й уровень):</span>
                  <b style={{ color: 'var(--gold2)' }}>20% с каждого платежа</b>
                </li>
                <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--line)', paddingBottom: '4px' }}>
                  <span>Формула выплаты:</span>
                  <b style={{ color: 'var(--teal)' }}>777 ₽ × 20% = 155,40 ₽</b>
                </li>
                <li style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '4px' }}>
                  <span>Повторные начисления:</span>
                  <b style={{ color: 'var(--cyan2)' }}>Каждый месяц продления</b>
                </li>
              </ul>
            </div>

            <div style={{ background: 'rgba(6,11,20,0.6)', padding: '16px', borderRadius: '8px', border: '1px solid var(--line)' }}>
              <div style={{ fontSize: '12px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', textTransform: 'uppercase', marginBottom: '8px' }}>
                При 10 000 подписчиков (Масштаб платформы):
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', lineHeight: '1.6' }}>
                <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--line)', paddingBottom: '4px' }}>
                  <span>Выручка компании:</span>
                  <b style={{ color: 'var(--txt)' }}>7 770 000 ₽ / мес</b>
                </li>
                <li style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--line)', paddingBottom: '4px' }}>
                  <span>Реферальные выплаты (20%):</span>
                  <b style={{ color: 'var(--gold2)' }}>1 554 000 ₽ / мес</b>
                </li>
                <li style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '4px' }}>
                  <span>Чистый остаток компании:</span>
                  <b style={{ color: 'var(--teal)' }}>6 216 000 ₽ / мес</b>
                </li>
              </ul>
              <div style={{ fontSize: '11px', color: 'var(--mut)', marginTop: '8px', fontFamily: "'JetBrains Mono', monospace" }}>
                ✓ Прозрачная экономика без матриц, бинаров и скрытых коэффициентов.
              </div>
            </div>
          </div>
        </div>

        {/* 4. INTERACTIVE REVENUE CALCULATOR */}
        <div className="panel" style={{ padding: '24px', marginBottom: '24px', border: '1px solid rgba(70,195,157,0.3)', background: 'radial-gradient(circle at 80% 20%, rgba(70,195,157,0.06), rgba(8,15,28,0.9))' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
            <div>
              <div style={{ fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--teal)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                🧮 Интерактивный калькулятор дохода
              </div>
              <h3 style={{ fontSize: '18px', fontFamily: "'Unbounded', sans-serif", color: 'var(--txt)', marginTop: '2px' }}>
                Сколько вы будете зарабатывать каждый месяц?
              </h3>
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {[5, 10, 25, 50, 100, 500, 1000].map(val => (
                <button
                  key={val}
                  onClick={() => setCalcSubscribers(val)}
                  className={`chip ${calcSubscribers === val ? 'big' : ''}`}
                  style={{ fontSize: '11px', padding: '4px 10px', cursor: 'pointer' }}
                >
                  {val} чел
                </button>
              ))}
            </div>
          </div>

          <div style={{ margin: '20px 0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
              <span>Количество активных приглашённых подписчиков:</span>
              <b style={{ color: 'var(--gold2)', fontSize: '16px', fontFamily: "'JetBrains Mono', monospace" }}>{calcSubscribers} человек</b>
            </div>
            <input
              type="range"
              min="1"
              max="1000"
              value={calcSubscribers}
              onChange={(e) => setCalcSubscribers(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--gold)', cursor: 'pointer', height: '6px' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--dim)', fontFamily: "'JetBrains Mono', monospace", marginTop: '4px' }}>
              <span>1 чел</span>
              <span>100 чел</span>
              <span>500 чел</span>
              <span>1 000 чел</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginTop: '16px' }}>
            <div style={{ background: 'rgba(6,11,20,0.7)', padding: '16px', borderRadius: '8px', border: '1px solid var(--line)' }}>
              <div style={{ fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', textTransform: 'uppercase' }}>
                Ваш пассивный доход в месяц:
              </div>
              <div style={{ fontSize: '26px', fontFamily: "'Unbounded', sans-serif", fontWeight: 800, color: 'var(--gold2)', marginTop: '4px' }}>
                {monthlyCalc.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₽
              </div>
              <div style={{ fontSize: '11px', color: 'var(--mut)', marginTop: '2px' }}>
                {calcSubscribers} чел × 155,40 ₽ (20%)
              </div>
            </div>

            <div style={{ background: 'rgba(6,11,20,0.7)', padding: '16px', borderRadius: '8px', border: '1px solid var(--line)' }}>
              <div style={{ fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', textTransform: 'uppercase' }}>
                Ваш доход за 1 год:
              </div>
              <div style={{ fontSize: '26px', fontFamily: "'Unbounded', sans-serif", fontWeight: 800, color: 'var(--teal)', marginTop: '4px' }}>
                {yearlyCalc.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₽
              </div>
              <div style={{ fontSize: '11px', color: 'var(--mut)', marginTop: '2px' }}>
                при сохранении подписной базы
              </div>
            </div>
          </div>
        </div>

        {/* 5. INVITED REFERRALS LIST */}
        <div className="panel" style={{ padding: '24px', border: '1px solid var(--line2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontFamily: "'Unbounded', sans-serif", color: 'var(--txt)' }}>
                Приглашённые участники ({stats.referrals.length})
              </h3>
              <div style={{ fontSize: '12px', color: 'var(--mut)', marginTop: '2px' }}>
                История регистраций по вашей ссылке и статус начисления выплат
              </div>
            </div>
            <button
              onClick={() => setShowSimulateModal(true)}
              className="btn"
              style={{ fontSize: '11px', padding: '6px 12px' }}
            >
              + Добавить участника (симуляция)
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--line2)', color: 'var(--dim)', fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', textTransform: 'uppercase' }}>
                  <th style={{ padding: '10px 12px' }}>Имя участника</th>
                  <th style={{ padding: '10px 12px' }}>Дата</th>
                  <th style={{ padding: '10px 12px' }}>Статус подписки</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right' }}>Ваша комиссия</th>
                </tr>
              </thead>
              <tbody>
                {stats.referrals.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--line)', transition: 'background 0.2s' }}>
                    <td style={{ padding: '12px', fontWeight: 600, color: 'var(--txt)' }}>
                      {r.name}
                    </td>
                    <td style={{ padding: '12px', color: 'var(--mut)', fontFamily: "'JetBrains Mono', monospace", fontSize: '12px' }}>
                      {r.date}
                    </td>
                    <td style={{ padding: '12px' }}>
                      {r.status === 'active' ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(70,195,157,0.12)', color: 'var(--teal)', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", border: '1px solid rgba(70,195,157,0.3)' }}>
                          ✓ Активна (777 ₽/мес)
                        </span>
                      ) : r.status === 'trial' ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(232,180,90,0.12)', color: 'var(--gold2)', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", border: '1px solid rgba(232,180,90,0.3)' }}>
                          ⏳ Пробный период (3 дня)
                        </span>
                      ) : (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(255,111,97,0.12)', color: 'var(--red)', padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontFamily: "'JetBrains Mono', monospace" }}>
                          ✖ Не продлена
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '12px', textAlign: 'right', fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, color: r.amountEarned > 0 ? 'var(--gold2)' : 'var(--dim)' }}>
                      {r.amountEarned > 0 ? `+${r.amountEarned.toFixed(2)} ₽` : '0.00 ₽'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Payout History */}
          {stats.payoutHistory.length > 0 && (
            <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--line2)' }}>
              <div style={{ fontSize: '12px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', textTransform: 'uppercase', marginBottom: '10px' }}>
                История выплат:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {stats.payoutHistory.map((p) => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'rgba(6,11,20,0.4)', borderRadius: '4px', fontSize: '12px' }}>
                    <div>
                      <b style={{ color: 'var(--txt)' }}>{p.amount.toFixed(2)} ₽</b> · <span style={{ color: 'var(--mut)' }}>{p.method}</span>
                      <div style={{ fontSize: '10px', color: 'var(--dim)', fontFamily: "'JetBrains Mono', monospace" }}>{p.date} · {p.destination}</div>
                    </div>
                    <span style={{ color: 'var(--teal)', fontFamily: "'JetBrains Mono', monospace", fontSize: '11px' }}>✓ {p.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* MODAL: PAYOUT REQUEST */}
      {showPayoutModal && (
        <div className="mdl in" style={{ zIndex: 120 }}>
          <div className="mdl-box" style={{ maxWidth: '440px' }}>
            <div className="mdl-head">
              <div className="mdl-title">💳 Вывод партнёрского вознаграждения</div>
              <button className="mdl-x" onClick={() => setShowPayoutModal(false)}>✕</button>
            </div>
            <form onSubmit={handleExecutePayout}>
              <div style={{ marginBottom: '16px', background: 'rgba(70,195,157,0.08)', border: '1px solid rgba(70,195,157,0.3)', padding: '12px 16px', borderRadius: '6px' }}>
                <div style={{ fontSize: '11px', color: 'var(--dim)', fontFamily: "'JetBrains Mono', monospace" }}>ДОСТУПНЫЙ БАЛАНС:</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--teal)', fontFamily: "'Unbounded', sans-serif" }}>
                  {stats.balanceAvailable.toFixed(2)} ₽
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', marginBottom: '6px' }}>
                  СПОСОБ ВЫВОДА:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setPayoutMethod('sbp')}
                    className={`chip ${payoutMethod === 'sbp' ? 'big active' : ''}`}
                    style={{ padding: '10px', textAlign: 'center', justifyContent: 'center' }}
                  >
                    ⚡ СБП (0% комиссия)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayoutMethod('card')}
                    className={`chip ${payoutMethod === 'card' ? 'big active' : ''}`}
                    style={{ padding: '10px', textAlign: 'center', justifyContent: 'center' }}
                  >
                    💳 Карта МИР/РФ
                  </button>
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', marginBottom: '6px' }}>
                  {payoutMethod === 'sbp' ? 'НОМЕР ТЕЛЕФОНА (СБП):' : 'НОМЕР КАРТЫ:'}
                </label>
                <input
                  type="text"
                  value={payoutDetails}
                  onChange={(e) => setPayoutDetails(e.target.value)}
                  placeholder={payoutMethod === 'sbp' ? '+7 (999) 000-00-00' : '2200 **** **** 0000'}
                  style={{ width: '100%', padding: '10px 14px', background: '#091524', border: '1px solid var(--line2)', borderRadius: '4px', color: 'var(--txt)', fontSize: '13px' }}
                />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', marginBottom: '6px' }}>
                  СУММА ВЫВОДА (РУБ):
                </label>
                <input
                  type="number"
                  step="0.01"
                  max={stats.balanceAvailable}
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', background: '#091524', border: '1px solid var(--line2)', borderRadius: '4px', color: 'var(--txt)', fontSize: '14px', fontWeight: 700 }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" className="btn" onClick={() => setShowPayoutModal(false)} style={{ flex: 1 }}>
                  Отмена
                </button>
                <button type="submit" className="btn gold" style={{ flex: 1 }}>
                  Подтвердить вывод
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: QR CODE */}
      {showQrModal && (
        <div className="mdl in" style={{ zIndex: 120 }}>
          <div className="mdl-box" style={{ maxWidth: '380px', textAlign: 'center' }}>
            <div className="mdl-head">
              <div className="mdl-title">📱 QR-код реферальной ссылки</div>
              <button className="mdl-x" onClick={() => setShowQrModal(false)}>✕</button>
            </div>
            <div style={{ padding: '16px 0' }}>
              <div style={{ width: '200px', height: '200px', margin: '0 auto', background: '#fff', padding: '12px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px rgba(92,214,232,0.2)' }}>
                {/* Clean inline SVG QR mock representation */}
                <svg viewBox="0 0 100 100" width="100%" height="100%">
                  <rect width="100" height="100" fill="#ffffff" />
                  <rect x="10" y="10" width="25" height="25" fill="#050a12" />
                  <rect x="15" y="15" width="15" height="15" fill="#ffffff" />
                  <rect x="18" y="18" width="9" height="9" fill="#050a12" />
                  <rect x="65" y="10" width="25" height="25" fill="#050a12" />
                  <rect x="70" y="15" width="15" height="15" fill="#ffffff" />
                  <rect x="73" y="18" width="9" height="9" fill="#050a12" />
                  <rect x="10" y="65" width="25" height="25" fill="#050a12" />
                  <rect x="15" y="70" width="15" height="15" fill="#ffffff" />
                  <rect x="18" y="73" width="9" height="9" fill="#050a12" />
                  <rect x="45" y="15" width="8" height="20" fill="#050a12" />
                  <rect x="45" y="45" width="12" height="12" fill="#050a12" />
                  <rect x="65" y="45" width="20" height="10" fill="#050a12" />
                  <rect x="45" y="65" width="15" height="20" fill="#050a12" />
                  <rect x="70" y="70" width="18" height="18" fill="#050a12" />
                </svg>
              </div>
              <div style={{ fontSize: '12px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--gold2)', marginTop: '14px' }}>
                {engine.state.referralCode}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--mut)', marginTop: '4px' }}>
                Покажите этот QR-код собеседнику для мгновенного перехода со смартфона
              </div>
            </div>
            <button className="btn gold" onClick={() => setShowQrModal(false)} style={{ width: '100%' }}>
              Закрыть
            </button>
          </div>
        </div>
      )}

      {/* MODAL: SIMULATE INVITE */}
      {showSimulateModal && (
        <div className="mdl in" style={{ zIndex: 120 }}>
          <div className="mdl-box" style={{ maxWidth: '400px' }}>
            <div className="mdl-head">
              <div className="mdl-title">👤 Симуляция регистрации реферала</div>
              <button className="mdl-x" onClick={() => setShowSimulateModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSimulateAddReferral}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', marginBottom: '6px' }}>
                  ИМЯ ИЛИ КОНТАКТ ДРУГА:
                </label>
                <input
                  type="text"
                  required
                  placeholder="Например: Артём Николаев"
                  value={newRefName}
                  onChange={(e) => setNewRefName(e.target.value)}
                  style={{ width: '100%', padding: '10px 14px', background: '#091524', border: '1px solid var(--line2)', borderRadius: '4px', color: 'var(--txt)', fontSize: '13px' }}
                />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', marginBottom: '6px' }}>
                  СТАТУС ПОДПИСКИ:
                </label>
                <select
                  value={newRefStatus}
                  onChange={(e) => setNewRefStatus(e.target.value as 'active' | 'trial')}
                  style={{ width: '100%', padding: '10px 14px', background: '#091524', border: '1px solid var(--line2)', borderRadius: '4px', color: 'var(--txt)', fontSize: '13px' }}
                >
                  <option value="active">✓ Оплатил подписку 777 ₽ (вам +155,40 ₽)</option>
                  <option value="trial">⏳ Начал 3-дневный пробный период (0 ₽)</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" className="btn" onClick={() => setShowSimulateModal(false)} style={{ flex: 1 }}>
                  Отмена
                </button>
                <button type="submit" className="btn gold" style={{ flex: 1 }}>
                  Добавить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
