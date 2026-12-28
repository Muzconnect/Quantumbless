import React, { useState } from 'react';

export const ActOneMachine: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="act-bar reveal in" id="act1" aria-label="Квантовая Лаборатория">
        <span className="act-num">ЛАБОРАТОРИЯ QPU</span>
        <span className="act-title">ФИЗИКА И КВАНТОВАЯ МАШИНА</span>
        <span className="act-sub">криостат 12 мК · облако QPU 4 433Q · схемы · сфера Блоха · телеметрия</span>
        <button
          className="btn btn-sm gold lab-toggle-btn"
          onClick={() => setIsOpen(!isOpen)}
          style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          {isOpen ? '▲ Свернуть лабораторию' : '⚛ Развернуть лабораторию QPU'}
        </button>
      </div>

      <div id="quantumLabWrapper" style={{ display: isOpen ? 'block' : 'none' }}>
        <section id="cryoSec" className="sec reveal in" aria-labelledby="cryoH">
          <div className="head">
            <div>
              <h2 id="cryoH">Криостат растворения</h2>
              <div className="desc">5 температурных ступеней · охлаждение до 12 мК</div>
            </div>
            <span className="badge">КВАНТОВАЯ СРЕДА</span>
          </div>
          <div className="cryo-grid">
            <div className="panel cryo-left">
              <div className="cryo-tower" id="cryoTower" role="list"></div>
              <div className="cryo-live">
                <span className="cl-dot"></span>
                <span className="cl-txt">HE-3 / HE-4 КРУГОВОРОТ: <b>АКТИВЕН</b></span>
              </div>
            </div>
            <div className="panel cryo-detail" id="cryoDetail" aria-live="polite"></div>
          </div>
        </section>

        <section id="cloudSec" className="sec reveal" aria-labelledby="cloudH">
          <div className="head">
            <div>
              <h2 id="cloudH">Облако квантовых процессоров</h2>
              <div className="desc">4 процессора · 4 433 кубита суммарно · Heavy-Hex топология</div>
            </div>
            <span className="badge">QPU ОБЛАКО</span>
          </div>
          <div className="qpu-tabs" id="qpuTabs" role="tablist"></div>
          <div className="cloud-grid">
            <div className="panel cloud-topol">
              <div className="topo-head">
                <span id="topoQpuName">Kookaburra · 4 158 Q</span>
                <span className="topo-sub" id="topoQpuSub">heavy-hex · f = 99.85%</span>
              </div>
              <canvas id="topoCanvas" className="topo-c" aria-label="Топология процессора"></canvas>
              <div className="topo-legend">
                <span><i className="tld tld-ok"></i>кубит активен</span>
                <span><i className="tld tld-err"></i>калибровка</span>
                <span><i className="tld tld-coupl"></i>связь (coupler)</span>
              </div>
            </div>
            <div className="panel cloud-info" id="cloudInfo"></div>
          </div>
        </section>

        <section id="circuitSec" className="sec reveal" aria-labelledby="circH">
          <div className="head">
            <div>
              <h2 id="circH">Квантовая схема и вентили</h2>
              <div className="desc">соберите свою схему · запустите квантовую цепочку</div>
            </div>
            <span className="badge">ПЕСОЧНИЦА</span>
          </div>
          <div className="circ-grid">
            <div className="panel circ-palette">
              <div className="cph">Вентили (нажмите/перетащите)</div>
              <div className="gate-bank" id="gateBank"></div>
              <div className="cph" style={{ marginTop: '16px' }}>Пресеты цепочек</div>
              <div className="preset-list" id="presetList"></div>
            </div>
            <div className="panel circ-board">
              <div className="circ-tools">
                <span className="ct-info">5 кубитов · 6 шагов времени</span>
                <button className="btn" id="btnCircRun">⚛ выполнить схему</button>
                <button className="btn" id="btnCircReset">↻ сброс</button>
              </div>
              <div className="circ-grid-body" id="circGrid"></div>
              <div className="circ-prob" id="circProb" aria-live="polite"></div>
            </div>
          </div>
        </section>

        <section id="stateSec" className="sec reveal" aria-labelledby="stateH">
          <div className="head">
            <div>
              <h2 id="stateH">Квантовое состояние и сфера Блоха</h2>
              <div className="desc">амплитуды вероятностей · чистые и смешанные состояния</div>
            </div>
            <span className="badge">СОСТОЯНИЕ</span>
          </div>
          <div className="state-grid">
            <div className="panel state-bloch">
              <div className="sb-head">Сфера Блоха кубита Q0</div>
              <canvas id="blochCanvas" className="bloch-c" aria-label="Сфера Блоха"></canvas>
              <div className="bloch-angles" id="blochAngles">θ = 0.00π · φ = 0.00π</div>
            </div>
            <div className="panel state-bars">
              <div className="sb-head">Базисные состояния |x⟩</div>
              <div className="state-bars-list" id="stateBars"></div>
              <div className="state-stats" id="stateStats"></div>
            </div>
          </div>
        </section>

        <section id="logSec" className="sec reveal" aria-labelledby="logH">
          <div className="head">
            <div>
              <h2 id="logH">Журнал квантовых событий</h2>
              <div className="desc">телеметрия QPU в реальном времени</div>
            </div>
            <span className="badge">TELEMETRY</span>
          </div>
          <div className="panel tele-box">
            <div className="tele-head">
              <span>LIVE QPU STREAM</span>
              <span id="teleFreq">10 Гц · буфер 60</span>
            </div>
            <div className="tele-log" id="teleLog" aria-live="polite"></div>
          </div>
        </section>
      </div>
    </>
  );
};

