import React, { useState, useEffect } from 'react';
import { engine, StateVector } from '../quantumbless';
import { QuantumSynchronizationBadge } from './QuantumSynchronizationBadge';

interface Props {
  onOpenPayment: () => void;
}

export const StateVectorAndCourse: React.FC<Props> = ({ onOpenPayment }) => {
  const [vector, setVector] = useState<StateVector>(engine.state.stateVector);

  useEffect(() => {
    setVector(engine.state.stateVector);
  }, []);

  const handleChange = (key: keyof StateVector, val: number) => {
    const next = { ...vector, [key]: val };
    next.coherence = engine.calculateCoherence(next);
    next.lastMeasured = new Date().toLocaleDateString('ru-RU');
    setVector(next);
    engine.state.stateVector = next;
    engine.saveState();
  };

  const getDiagnosis = () => {
    const c = vector.coherence;
    if (c >= 85) {
      return {
        level: 'Высокая квантовая когерентность',
        color: '#46c39d',
        desc: 'Ваше поле находится в состоянии чистого созидания. Намерения материализуются быстро. Рекомендуется углубление в масштабирование денежного потока и лидерские арканы.'
      };
    } else if (c >= 65) {
      return {
        level: 'Умеренная суперпозиция',
        color: '#e8b45a',
        desc: 'Присутствуют локальные помехи и флуктуации тревожности. Энергия расходуется на сомнения. Необходима стабилизация праны и синхронизация финансового канала.'
      };
    } else {
      return {
        level: 'Фазовая декогеренция биополя',
        color: '#ff6f61',
        desc: 'Высокий уровень скрытого напряжения и утечки жизненной силы. Требуется срочная калибровка частотами Сольфеджио, снятие кармических блоков и перезагрузка вектора судьбы.'
      };
    }
  };

  const diag = getDiagnosis();

  return (
    <section id="stateVectorSec" className="sec reveal in" aria-labelledby="svTitle">
      <div className="head">
        <div>
          <h2 id="svTitle">Измерение Квантового Вектора Состояния</h2>
          <div className="desc">уровень счастья · тревожность · здоровье · финансы · энергия → переход на курс трансформации</div>
        </div>
        <div className="flex items-center gap-2">
          <QuantumSynchronizationBadge />
          <span className="badge">ВЕКТОР СОСТОЯНИЯ</span>
        </div>
      </div>

      <div className="state-vector-container panel">
        <div className="sv-grid">
          {/* Sliders Area */}
          <div className="sv-sliders-col">
            <h3 className="sv-col-title">1. Экспресс-измерение параметров поля:</h3>

            {/* Happiness */}
            <div className="sv-slider-row">
              <div className="ssr-top">
                <span className="ssr-label">😊 Уровень счастья и радости</span>
                <span className="ssr-val" style={{ color: '#f6d590' }}>{vector.happiness} / 10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={vector.happiness}
                onChange={(e) => handleChange('happiness', Number(e.target.value))}
                className="sv-range"
              />
            </div>

            {/* Anxiety */}
            <div className="sv-slider-row">
              <div className="ssr-top">
                <span className="ssr-label">⚡ Уровень тревожности и стресса</span>
                <span className="ssr-val" style={{ color: vector.anxiety > 6 ? '#ff6f61' : '#5cd6e8' }}>
                  {vector.anxiety} / 10
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={vector.anxiety}
                onChange={(e) => handleChange('anxiety', Number(e.target.value))}
                className="sv-range anxiety"
              />
              <span className="ssr-hint">Чем ниже тревожность, тем выше когерентность поля</span>
            </div>

            {/* Health */}
            <div className="sv-slider-row">
              <div className="ssr-top">
                <span className="ssr-label">🌿 Состояние здоровья и тела</span>
                <span className="ssr-val" style={{ color: '#46c39d' }}>{vector.health} / 10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={vector.health}
                onChange={(e) => handleChange('health', Number(e.target.value))}
                className="sv-range"
              />
            </div>

            {/* Finance */}
            <div className="sv-slider-row">
              <div className="ssr-top">
                <span className="ssr-label">💰 Финансовая гармония и достаток</span>
                <span className="ssr-val" style={{ color: '#e8b45a' }}>{vector.finance} / 10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={vector.finance}
                onChange={(e) => handleChange('finance', Number(e.target.value))}
                className="sv-range"
              />
            </div>

            {/* Energy */}
            <div className="sv-slider-row">
              <div className="ssr-top">
                <span className="ssr-label">🔋 Уровень жизненной энергии</span>
                <span className="ssr-val" style={{ color: '#b48ce8' }}>{vector.energy} / 10</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={vector.energy}
                onChange={(e) => handleChange('energy', Number(e.target.value))}
                className="sv-range"
              />
            </div>
          </div>

          {/* Biocoherence Indicator & Diagnosis */}
          <div className="sv-diag-col">
            <h3 className="sv-col-title">2. Коэффициент биокогерентности:</h3>
            
            <div className="coherence-meter-card">
              <div className="cm-circle">
                <svg viewBox="0 0 100 100" className="cm-svg">
                  <circle cx="50" cy="50" r="42" className="cm-bg" />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    className="cm-fill"
                    style={{
                      strokeDasharray: 264,
                      strokeDashoffset: 264 - (264 * vector.coherence) / 100,
                      stroke: diag.color
                    }}
                  />
                </svg>
                <div className="cm-val-text">
                  <span className="cm-num">{vector.coherence}%</span>
                  <span className="cm-psi">Ψ-когерентность</span>
                </div>
              </div>

              <div className="cm-diag-box" style={{ borderLeft: `3px solid ${diag.color}` }}>
                <div className="cmd-title" style={{ color: diag.color }}>{diag.level}</div>
                <div className="cmd-desc">{diag.desc}</div>
              </div>
            </div>

            {/* Direct Gateway to Transformative Course */}
            <div className="course-bridge-box">
              <div className="cbb-header">
                <span className="cbb-tag">КВАНТОВАЯ ПОДПИСКА</span>
                <h4 className="cbb-title">Quantumbless Pro · 777 ₽ в месяц</h4>
              </div>
              <p className="cbb-desc">
                Неограниченный доступ ко всем 5 сакральным кодам, 8K оберегам, дыхательным тренажёрам, ИИ-наставнику и 20% партнёрской программе (155,40 ₽ с каждого реферала).
              </p>
              <div className="cbb-features">
                <span>✓ 3 дня бесплатного триала</span>
                <span>✓ Доступ ко всем модулям</span>
                <span>✓ 20% партнёрская программа</span>
              </div>
              <button className="btn gold cbb-btn" onClick={onOpenPayment}>
                👑 Активировать подписку Pro (777 ₽ / мес)
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
