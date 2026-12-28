import React from 'react';

export const ActFourField: React.FC = () => {
  return (
    <>
      <div className="act-bar reveal in" id="act4" aria-label="Акт IV">
        <span className="act-num">АКТ IV</span>
        <span className="act-title">КВАНТОВОЕ ПОЛЕ И РЕЗОНАТОРЫ</span>
        <span className="act-sub">золотое сечение · частоты сольфеджио · планетарное поле · путь оператора</span>
      </div>

      <section id="phiSec" className="sec reveal in" aria-labelledby="phiH">
        <div className="head">
          <div>
            <h2 id="phiH">Резонатор золотого сечения (Phi & Fibonacci)</h2>
            <div className="desc">
              гармония пропорций φ = 1.6180339887... · логарифмическая спираль творения в Ultra HD разрешении
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" id="btnDownloadPhiSpiral" style={{ fontSize: '12px', fontWeight: 600 }}>
              📥 Скачать Спираль (8K Ultra HD)
            </button>
            <span className="badge">САКРАЛЬНАЯ ФОРМА</span>
          </div>
        </div>
        <div className="panel phi-box">
          <canvas id="phiCanvas" className="phi-c" aria-label="Золотая спираль"></canvas>
          <div className="phi-controls">
            <div className="pc-param">
              <span>Гармоники спирали (ветви Фибоначчи):</span>
              <input type="range" id="phiHarmRange" min="1" max="13" defaultValue="8" />
              <span id="phiHarmVal">8</span>
            </div>
            <div className="pc-param">
              <span>Скорость квантового вращения:</span>
              <input type="range" id="phiSpeedRange" min="0" max="20" defaultValue="5" />
              <span id="phiSpeedVal">5</span>
            </div>
            <div className="pc-param">
              <span>Квантовое свечение & частицы:</span>
              <input type="range" id="phiGlowRange" min="1" max="5" defaultValue="3" />
              <span id="phiGlowVal">3x</span>
            </div>
          </div>
        </div>
      </section>

      <section id="solfSec" className="sec reveal in" aria-labelledby="solfH">
        <div className="head">
          <div>
            <h2 id="solfH">Звуковой генератор Сольфеджио</h2>
            <div className="desc">9 сакральных частот исцеления и квантового резонанса</div>
          </div>
          <span className="badge">АУДИОРЕЗОНАТОР</span>
        </div>
        <div className="solf-grid" id="solfGrid"></div>
      </section>

      <section id="planeSec" className="sec reveal in" aria-labelledby="planeH">
        <div className="head">
          <div>
            <h2 id="planeH">Глобальное планетарное квантовое поле</h2>
            <div className="desc">ноосфера · сумма квантов всех осознанных людей Земли</div>
          </div>
          <span className="badge">НООСФЕРА</span>
        </div>
        <div className="panel plane-box">
          <div className="plane-dedication-bar" style={{ display: 'flex', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
            <input
              type="text"
              id="inPlaneDedication"
              placeholder="Кому или чему вы посвящаете квантовый импульс? (Например: Мир на Земле, Семья, Исцеление...)"
              style={{ flex: '1 1 280px', padding: '10px 14px', background: 'rgba(9, 21, 36, 0.8)', border: '1px solid var(--line2)', borderRadius: '4px', color: 'var(--txt)', fontSize: '13px' }}
            />
            <button id="btnSendPlanePulse" className="btn gold" style={{ padding: '10px 18px', fontSize: '12px' }}>
              ✨ Посвятить импульс в Ноосферу (+10 ◈)
            </button>
          </div>
          <canvas id="planeCanvas" className="plane-c" aria-label="Планетарное поле"></canvas>
          <div className="plane-stats" id="planeStats"></div>
        </div>
      </section>

      <section id="pathSec" className="sec reveal in" aria-labelledby="pathH">
        <div className="head">
          <div>
            <h2 id="pathH">Путь оператора и ступени посвящения</h2>
            <div className="desc">10 ступеней духовного и квантового роста · от Наблюдателя к Демиургу</div>
          </div>
          <span className="badge">ИНИЦИАЦИЯ</span>
        </div>
        <div className="panel path-box" id="pathBox"></div>
      </section>
    </>
  );
};
