import React from 'react';

export const TerminalSection: React.FC = () => {
  return (
    <section id="termSec" className="reveal in" aria-labelledby="termTitle">
      <div className="term-frame">
        <div className="term-bar">
          <span className="tb-dot"></span> Терминал оператора · QB-9{' '}
          <span className="tb-right">
            доступ: <b id="tbAccess">ОЖИДАНИЕ</b>
          </span>
        </div>
        <div className="term-wrap">
          <div className="term-left">
            <div className="term-fx" aria-hidden="true">
              <i></i><i></i><i></i><i></i><i></i>
            </div>
            <div>
              <h1 id="termTitle" className="term-name">
                <span className="qb-w">Квантовые коды</span>
                <span className="qb-w">вашей удачи</span>
              </h1>
              <div className="term-tag">
                платформа персональных кодов · v5.3<br />
                облако 4 433+ кубитов · удача · любовь · семья<br />
                <b>3 дня пробный доступ · подписка 777 ₽/мес</b>
              </div>
            </div>
            <div className="term-log" id="termLog" aria-live="polite"></div>
            <div className="term-chips">
              <span className="tchip"><i className="dot ok"></i>криостат 12 мК</span>
              <span className="tchip"><i className="dot ok"></i>QPU готов</span>
              <span className="tchip"><i className="dot gold"></i>5 кодов · 12 оберегов · 7 аффирмаций</span>
            </div>
          </div>
          <div className="term-right panel">
            <div id="phForm">
              <div className="term-step">
                <span className="sn">1</span> регистрация оператора <span className="sl"></span> шаг 1 / 3
              </div>
              <form id="termForm" autoComplete="off">
                <label className="flab">
                  <span>имя оператора</span>
                  <input id="inName" type="text" maxLength={60} placeholder="Имя и фамилия, например: Анна Иванова" aria-required="true" />
                  <span className="fhint">укажите имя и фамилию — так код будет точнее</span>
                </label>
                <div className="term-input-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <label className="flab">
                    <span>дата рождения</span>
                    <input id="inDob" type="date" aria-required="true" />
                  </label>
                  <label className="flab">
                    <span>время рождения</span>
                    <input id="inBirthTime" type="time" defaultValue="12:00" />
                    <span className="fhint">для точного Human Design</span>
                  </label>
                </div>
                <label className="flab">
                  <span>город / место рождения</span>
                  <input id="inBirthCity" type="text" placeholder="Например: Москва, Киев, Алматы, Минск" />
                </label>
                <div className="term-err" id="termErr" role="alert"></div>
                <button type="submit" className="btn gold term-go">⚛ запустить квантовое вычисление</button>
                <button type="button" className="btn term-cont" id="termCont" hidden></button>
                <button type="button" className="btn-how" id="btnHow">ⓘ как это устроено</button>
                <div className="term-note">
                  данные надёжно зашифрованы · вычисления — в реальном времени<br />
                  3 дня пробного периода включены · подписка 777 ₽/мес
                </div>
              </form>
            </div>
            <div id="phCalc" hidden>
              <div className="term-step">
                <span className="sn">2</span> квантовое вычисление <span className="sl"></span> <span id="calcPct">0%</span>
              </div>
              <div className="calc-atom">
                <i>⚛</i>
                <svg className="calc-ring" viewBox="0 0 80 80" aria-hidden="true">
                  <circle id="calcRingC" cx="40" cy="40" r="36" />
                </svg>
                <div className="calc-pct" id="calcPctBig">0%</div>
              </div>
              <div className="calc-bar"><i id="calcBar"></i></div>
              <div className="calc-log" id="calcLog" aria-live="polite"></div>
            </div>
            <div id="phDone" hidden>
              <div className="term-step">
                <span className="sn">3</span> результаты готовы <span className="sl"></span> ✓
              </div>
              <div className="done-badge">✓ ДОСТУП РАЗРЕШЁН · ВЫЧИСЛЕНИЕ ЗАВЕРШЕНО</div>
              <div className="res-codes" id="resCodes"></div>
              <blockquote className="res-aff" id="resAff"></blockquote>
              <div className="sigc-wrap" style={{ position: 'relative', marginBottom: '14px' }}>
                <canvas id="resSig" className="sigc" aria-hidden="true"></canvas>
                <div style={{ position: 'absolute', bottom: '6px', right: '10px', fontSize: '9px', fontFamily: 'JetBrains Mono, monospace', color: 'var(--gold2)', pointerEvents: 'none' }}>
                  ⚡ РЕЗОНАНС 417–528 Гц · КОГЕРЕНТНОСТЬ 99.4%
                </div>
              </div>
              <div className="res-actions">
                <button className="btn gold" id="btnOpenResults" style={{ flex: '1 1 100%' }}>◈ ОТКРЫТЬ ПОЛНЫЕ РЕЗУЛЬТАТЫ</button>
                <button className="btn" id="btnAgain" title="Повторить вычисление с анимацией">↻ новый запуск</button>
                <button className="btn" id="btnChangeUserTerm" style={{ borderColor: 'var(--gold-dim)', color: 'var(--gold2)' }}>👤 Сменить оператора</button>
                <button className="btn" id="btnPosterTerm">⤓ PNG</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
