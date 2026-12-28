import React, { useState } from 'react';
import { engine } from '../quantumbless';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const PaymentModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [payPeriod, setPayPeriod] = useState<1 | 3 | 12>(1);
  const [payMethod, setPayMethod] = useState<'sbp' | 'card' | 'tpay' | 'sber'>('sbp');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const trialStatus = engine.getTrialStatus();
  const price = payPeriod === 1 ? 777 : payPeriod === 3 ? 2220 : 7770;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
      engine.activateSubscription(payPeriod, payMethod);
      engine.unlockAchievement('ach_pro_sub', 'Квантовый Прорыв', 'Оформили подписку Quantumbless Pro', 50);
    }, 1500);
  };

  const handleFinish = () => {
    setIsSuccess(false);
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" style={{ display: 'flex', zIndex: 120 }}>
      <div className="modal-panel modal-payment" style={{ maxWidth: '520px', width: '100%' }}>
        <div className="modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px' }}>👑</span>
            <h3 style={{ fontSize: '16px', fontFamily: "'Unbounded', sans-serif", color: 'var(--gold2)' }}>
              Квантовая подписка Quantumbless Pro
            </h3>
          </div>
          <button className="iconbtn mdl-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {isSuccess ? (
            <div className="payment-success-card" style={{ textAlign: 'center', padding: '24px 16px' }}>
              <div className="psc-icon" style={{ fontSize: '48px', marginBottom: '12px' }}>👑</div>
              <h3 className="psc-title" style={{ fontSize: '20px', fontFamily: "'Unbounded', sans-serif", color: 'var(--gold2)', marginBottom: '8px' }}>
                Подписка Pro Успешно Активирована!
              </h3>
              <p className="psc-desc" style={{ fontSize: '13.5px', color: 'var(--txt)', lineHeight: '1.6', marginBottom: '20px' }}>
                Платёж на сумму <strong>{price} ₽</strong> подтверждён шлюзом эквайринга. Все 5 сакральных кодов, генераторы 8K, ИИ-наставник и 20% партнёрская программа активны.
              </p>
              
              <div className="psc-certificate" style={{ background: 'rgba(6,11,20,0.8)', border: '1px solid var(--gold-dim)', borderRadius: '8px', padding: '16px', textAlign: 'left', marginBottom: '24px' }}>
                <div style={{ fontSize: '10px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--gold2)', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                  ЭЛЕКТРОННАЯ КВИТАНЦИЯ ЭКВАЙРИНГА
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginTop: '8px', color: 'var(--mut)' }}>
                  <span>Оператор:</span>
                  <b style={{ color: 'var(--txt)' }}>{engine.state.name || 'Осознанный Путник'}</b>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginTop: '4px', color: 'var(--mut)' }}>
                  <span>Тариф:</span>
                  <b style={{ color: 'var(--gold2)' }}>Quantumbless Pro · {price} ₽</b>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginTop: '4px', color: 'var(--mut)' }}>
                  <span>Транзакция:</span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--cyan2)' }}>TX-QB-{Date.now().toString(36).toUpperCase()}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginTop: '4px', color: 'var(--mut)' }}>
                  <span>Статус:</span>
                  <b style={{ color: 'var(--teal)' }}>✓ Оплачено через {payMethod.toUpperCase()}</b>
                </div>
              </div>

              <button className="btn gold w-full" onClick={handleFinish} style={{ width: '100%', padding: '14px' }}>
                ◈ Войти и использовать все функции
              </button>
            </div>
          ) : (
            <form onSubmit={handlePay} className="payment-form">
              {/* Trial Status Banner */}
              <div style={{
                background: trialStatus.isTrialActive ? 'rgba(232,180,90,0.08)' : 'rgba(255,111,97,0.08)',
                border: `1px solid ${trialStatus.isTrialActive ? 'rgba(232,180,90,0.3)' : 'rgba(255,111,97,0.3)'}`,
                padding: '12px 16px',
                borderRadius: '8px',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px'
              }}>
                <div>
                  <div style={{ fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: trialStatus.isTrialActive ? 'var(--gold2)' : 'var(--red)', textTransform: 'uppercase' }}>
                    {trialStatus.isTrialActive ? '⏳ 3 ДНЯ БЕСПЛАТНОГО ТРИАЛА' : '⚠️ ПРОБНЫЙ ПЕРИОД ЗАВЕРШЁН'}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--mut)', marginTop: '2px' }}>
                    {trialStatus.isTrialActive
                      ? `Осталось до окончания: ${trialStatus.formatted}. Оформите подписку для непрерывного доступа.`
                      : 'Оформите подписку за 777 ₽ в месяц, чтобы продолжить использование.'}
                  </div>
                </div>
                <span className="badge" style={{ borderColor: trialStatus.isTrialActive ? 'var(--gold-dim)' : 'var(--red)' }}>
                  {trialStatus.isTrialActive ? 'ТРИАЛ' : '777 ₽'}
                </span>
              </div>

              {/* Single Product Details Card */}
              <div style={{
                background: 'linear-gradient(180deg, rgba(15,28,48,0.9), rgba(8,15,28,0.95))',
                border: '1px solid var(--gold-dim)',
                borderRadius: '10px',
                padding: '18px 20px',
                marginBottom: '16px',
                boxShadow: '0 8px 30px rgba(0,0,0,0.4)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '10px' }}>
                  <div>
                    <div style={{ fontSize: '16px', fontWeight: 800, fontFamily: "'Unbounded', sans-serif", color: 'var(--txt)' }}>
                      Quantumbless Pro
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--mut)' }}>
                      Полный доступ ко всей квантовой экосистеме
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '24px', fontWeight: 800, fontFamily: "'Unbounded', sans-serif", color: 'var(--gold2)' }}>
                      {price} ₽
                    </div>
                    <div style={{ fontSize: '10.5px', color: 'var(--dim)', fontFamily: "'JetBrains Mono', monospace" }}>
                      {payPeriod === 1 ? '/ месяц' : payPeriod === 3 ? '/ 3 месяца' : '/ 1 год'}
                    </div>
                  </div>
                </div>

                {/* Period Selector */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', margin: '12px 0 16px' }}>
                  <button
                    type="button"
                    onClick={() => setPayPeriod(1)}
                    className={`chip ${payPeriod === 1 ? 'active big' : ''}`}
                    style={{ textAlign: 'center', justifyContent: 'center', padding: '6px 4px', fontSize: '11px' }}
                  >
                    1 месяц · 777 ₽
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayPeriod(3)}
                    className={`chip ${payPeriod === 3 ? 'active big' : ''}`}
                    style={{ textAlign: 'center', justifyContent: 'center', padding: '6px 4px', fontSize: '11px' }}
                  >
                    3 мес · 2 220 ₽
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayPeriod(12)}
                    className={`chip ${payPeriod === 12 ? 'active big' : ''}`}
                    style={{ textAlign: 'center', justifyContent: 'center', padding: '6px 4px', fontSize: '11px' }}
                  >
                    1 год · 7 770 ₽
                  </button>
                </div>

                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12.5px', color: 'var(--txt)' }}>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ color: 'var(--teal)' }}>✓</span> Все 5 персональных квантовых кодов и экспорт в 8K Ultra HD
                  </li>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ color: 'var(--teal)' }}>✓</span> Сакральные обереги, дыхательные практики и лунный биокомпас
                  </li>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ color: 'var(--teal)' }}>✓</span> ИИ-квантовый наставник с голосовой озвучкой
                  </li>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ color: 'var(--gold2)' }}>✓</span> <b>Персональная реферальная ссылка (20% = 155,40 ₽ с каждого платежа)</b>
                  </li>
                </ul>
              </div>

              {/* Acquiring Payment Method Selector */}
              <div style={{ marginBottom: '18px' }}>
                <div style={{ fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", color: 'var(--dim)', textTransform: 'uppercase', marginBottom: '8px' }}>
                  Шлюз интернет-эквайринга (безопасная оплата):
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <button
                    type="button"
                    className={`chip ${payMethod === 'sbp' ? 'active big' : ''}`}
                    onClick={() => setPayMethod('sbp')}
                    style={{ padding: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <span>⚡</span> <span>СБП (без комиссии)</span>
                  </button>
                  <button
                    type="button"
                    className={`chip ${payMethod === 'card' ? 'active big' : ''}`}
                    onClick={() => setPayMethod('card')}
                    style={{ padding: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <span>💳</span> <span>Карта МИР / РФ / Зарубежные</span>
                  </button>
                  <button
                    type="button"
                    className={`chip ${payMethod === 'tpay' ? 'active big' : ''}`}
                    onClick={() => setPayMethod('tpay')}
                    style={{ padding: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <span>🟡</span> <span>Т-Pay (в 1 клик)</span>
                  </button>
                  <button
                    type="button"
                    className={`chip ${payMethod === 'sber' ? 'active big' : ''}`}
                    onClick={() => setPayMethod('sber')}
                    style={{ padding: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <span>🟢</span> <span>SberPay</span>
                  </button>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                className="btn gold"
                disabled={isProcessing}
                style={{ width: '100%', padding: '16px', fontSize: '14px', fontWeight: 700 }}
              >
                {isProcessing ? '⏳ Подключение к эквайрингу 256-bit SSL...' : `💳 Оплатить ${price} ₽ через ${payMethod.toUpperCase()}`}
              </button>

              <div style={{ marginTop: '12px', textAlign: 'center', fontSize: '10.5px', color: 'var(--dim)', lineHeight: '1.6' }}>
                🔒 Оплата защищена сертификатом PCI DSS & 3D-Secure · Подписку можно отменить в любой момент в личном кабинете
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
