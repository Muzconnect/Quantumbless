import React from 'react';

export const ActThreeSelf: React.FC = () => {
  return (
    <>
      <div className="act-bar reveal in" id="act3" aria-label="Акт III">
        <span className="act-num">АКТ III</span>
        <span className="act-title">САМОПОЗНАНИЕ И МАТРИЦА СУДЬБЫ</span>
        <span className="act-sub">матрица судьбы · зеркало · оракул · чакры · совместимость · звёзды · капсула · знаки</span>
      </div>

      <section id="matrixSec" className="sec reveal in" aria-labelledby="matH">
        <div className="head">
          <div>
            <h2 id="matH">Матрица судьбы и 22 старших аркана</h2>
            <div className="desc">октаграмма души · предназначение, таланты и кармические задачи</div>
          </div>
          <span className="badge">МАТРИЦА</span>
        </div>
        <div className="mat-wrap">
          <div className="panel mat-visual">
            <svg id="matSvg" viewBox="-200 -200 400 400" className="mat-svg" aria-label="Октаграмма матрицы судьбы"></svg>
            <div className="mat-legend" id="matLegend"></div>
          </div>
          <div className="panel mat-detail" id="matDetail" aria-live="polite"></div>
        </div>
      </section>

      <section id="mirrorSec" className="sec reveal in" aria-labelledby="mirH">
        <div className="head">
          <div>
            <h2 id="mirH">Квантовое зеркало души</h2>
            <div className="desc">восемь сфер вашего бытия · радарная диаграмма баланса</div>
          </div>
          <span className="badge">БАЛАНС</span>
        </div>
        <div className="mir-wrap">
          <div className="panel mir-chart">
            <canvas id="mirrorCanvas" className="mir-c" aria-label="Колесо баланса души"></canvas>
          </div>
          <div className="panel mir-sliders">
            <div className="msh">Оцените состояние ваших сфер (1–10)</div>
            <div id="mirSliders" className="mir-slist"></div>
            <div className="mir-recs" id="mirRecs"></div>
          </div>
        </div>
      </section>

      <section id="oracleSec" className="sec reveal in" aria-labelledby="oraH">
        <div className="head">
          <div>
            <h2 id="oraH">Квантовый оракул 64 гексаграмм</h2>
            <div className="desc">И Цзин + квантовое измерение суперпозиции шести линий</div>
          </div>
          <span className="badge">И ЦЗИН</span>
        </div>
        <div className="panel ora-box">
          <div className="ora-top">
            <div className="ora-inp-wrap">
              <input type="text" id="oraQuestion" maxLength={120} placeholder="Сформулируйте ваш вопрос Вселенной..." />
            </div>
            <button className="btn gold" id="btnCastHex">⚛ получить гексаграмму</button>
          </div>
          <div className="ora-body" id="oraBody"></div>
        </div>
      </section>

      <section id="energySec" className="sec reveal in" aria-labelledby="eneH">
        <div className="head">
          <div>
            <h2 id="eneH">Энергетические центры (7 чакр)</h2>
            <div className="desc">частоты Сольфеджио · резонанс · балансировка звуком</div>
          </div>
          <span className="badge">ЧАКРЫ</span>
        </div>
        <div className="panel energy-box">
          <div className="energy-grid" id="energyGrid"></div>
        </div>
      </section>

      <section id="compatSec" className="sec reveal in" aria-labelledby="comH">
        <div className="head">
          <div>
            <h2 id="comH">Квантовая совместимость двух душ</h2>
            <div className="desc">резонанс матриц · кармические узлы · гармония полей</div>
          </div>
          <span className="badge">СОЮЗ</span>
        </div>
        <div className="panel compat-box">
          <form id="compatForm" className="compat-form" autoComplete="off">
            <div className="compat-inputs">
              <div className="ci-col">
                <span className="cil">Первый человек (вы)</span>
                <input type="text" id="cp1Name" placeholder="Имя" defaultValue="" />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <input type="date" id="cp1Dob" defaultValue="" />
                  <input type="time" id="cp1Time" defaultValue="12:00" title="Время рождения" />
                </div>
              </div>
              <div className="ci-vs">⚛</div>
              <div className="ci-col">
                <span className="cil">Второй человек (партнёр / друг)</span>
                <input type="text" id="cp2Name" placeholder="Имя партнёра" />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <input type="date" id="cp2Dob" />
                  <input type="time" id="cp2Time" defaultValue="12:00" title="Время рождения" />
                </div>
              </div>
            </div>
            <button type="submit" className="btn gold" style={{ marginTop: '12px' }}>Рассчитать квантовую совместимость</button>
          </form>
          <div id="compatRes" className="compat-res"></div>
        </div>
      </section>

      <section id="starsSec" className="sec reveal in" aria-labelledby="starH">
        <div className="head">
          <div>
            <h2 id="starH">Квантовая карта звёздного неба</h2>
            <div className="desc">созвездия момента рождения · связь макрокосма и микрокосма</div>
          </div>
          <span className="badge">КОСМОС</span>
        </div>
        <div className="panel stars-box">
          <canvas id="starsCanvas" className="stars-c" aria-label="Карта созвездий"></canvas>
          <div className="stars-info" id="starsInfo"></div>
        </div>
      </section>

      <section id="capsuleSec" className="sec reveal in" aria-labelledby="capH">
        <div className="head">
          <div>
            <h2 id="capH">Квантовая капсула времени</h2>
            <div className="desc">запечатайте послание в квантовое будущее (зашифровано на устройстве)</div>
          </div>
          <span className="badge">ВРЕМЯ</span>
        </div>
        <div className="panel cap-box">
          <form id="capForm" autoComplete="off">
            <div className="cap-row">
              <input type="text" id="capTitle" placeholder="Тема послания самому себе..." maxLength={80} aria-required="true" />
              <select id="capDuration">
                <option value="1">Через 1 день</option>
                <option value="7">Через 7 дней</option>
                <option value="30">Через 30 дней</option>
                <option value="100">Через 100 дней</option>
                <option value="365">Через 1 год</option>
              </select>
            </div>
            <textarea id="capText" rows={4} placeholder="Напишите свои мысли, надежды, цели, сомнения или благодарность..."></textarea>
            <button type="submit" className="btn gold">🔒 Запечатать капсулу</button>
          </form>
          <div className="cap-list" id="capList"></div>
        </div>
      </section>

      <section id="synchroSec" className="sec reveal in" aria-labelledby="synH">
        <div className="head">
          <div>
            <h2 id="synH">Дневник квантовых синхроничностей</h2>
            <div className="desc">фиксируйте знаки Вселенной, совпадения и повторяющиеся числа</div>
          </div>
          <span className="badge">ЗНАКИ</span>
        </div>
        <div className="panel syn-box">
          <div className="syn-quick-chips" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '12px' }}>
            <span style={{ fontSize: '11px', color: 'var(--dim)', alignSelf: 'center' }}>Быстрый выбор:</span>
            {['11:11 (Врата Пробуждения)', '222 (Баланс и Вера)', '333 (Поддержка Мастеров)', '444 (Защита Ангелов)', '555 (Квантовый Сдвиг)', '777 (Чудеса и Удача)', '888 (Поток Изобилия)', '999 (Завершение Цикла)', '12:21 (Зеркало Поля)'].map((sign) => (
              <button
                key={sign}
                type="button"
                className="chip"
                style={{ fontSize: '10px', padding: '3px 8px' }}
                onClick={() => {
                  const input = document.getElementById('synSign') as HTMLInputElement;
                  if (input) {
                    input.value = sign;
                    input.focus();
                  }
                }}
              >
                {sign.split(' ')[0]}
              </button>
            ))}
          </div>
          <form id="synForm" autoComplete="off">
            <div className="syn-inputs">
              <input type="text" id="synSign" placeholder="Что произошло? (например: увидел 11:11, поступил неожиданный звонок...)" maxLength={140} />
              <button type="submit" className="btn gold">✦ Записать знак (+5 квантов)</button>
            </div>
          </form>
          <div className="syn-list" id="synList"></div>
        </div>
      </section>
    </>
  );
};
