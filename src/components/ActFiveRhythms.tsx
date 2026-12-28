import React from 'react';

export const ActFiveRhythms: React.FC = () => {
  return (
    <>
      <div className="act-bar reveal in" id="act5" aria-label="Акт V">
        <span className="act-num">АКТ V</span>
        <span className="act-title">РИТМЫ ВСЕЛЕННОЙ И ПРИРОДЫ</span>
        <span className="act-sub">лунный цикл · колесо года · биокомпас суток · сад благодарности</span>
      </div>

      <section id="moonSec" className="sec reveal in" aria-labelledby="moonH">
        <div className="head">
          <div>
            <h2 id="moonH">Точный лунный цикл и фазы</h2>
            <div className="desc">освещённость 82% · растущая луна · лунный день 12 · рекомендации</div>
          </div>
          <span className="badge">СЕЛЕНА</span>
        </div>
        <div className="panel moon-box">
          <div className="moon-vis">
            <div className="moon-orb" id="moonOrb">
              <div className="moon-shadow" id="moonShadow"></div>
            </div>
            <div className="moon-data" id="moonData"></div>
          </div>
          <div className="moon-recs" id="moonRecs"></div>
        </div>
      </section>

      <section id="wheelSec" className="sec reveal in" aria-labelledby="wheelH">
        <div className="head">
          <div>
            <h2 id="wheelH">Колесо года и 8 солнечных точек</h2>
            <div className="desc">равноденствия, солнцестояния и природные праздники сезонов</div>
          </div>
          <span className="badge">СОЛНЦЕ</span>
        </div>
        <div className="panel wheel-box">
          <canvas id="wheelCanvas" className="wheel-c" aria-label="Колесо года"></canvas>
          <div className="wheel-info" id="wheelInfo"></div>
        </div>
      </section>

      <section id="compSec" className="sec reveal in" aria-labelledby="compH">
        <div className="head">
          <div>
            <h2 id="compH">Суточный биокомпас активности</h2>
            <div className="desc">циркадные ритмы тела, разума и тонких энергий в течение 24 часов</div>
          </div>
          <span className="badge">БИОРИТМ</span>
        </div>
        <div className="panel comp-box" id="compBox"></div>
      </section>

      <section id="gratSec" className="sec reveal in" aria-labelledby="gratH">
        <div className="head">
          <div>
            <h2 id="gratH">Квантовый сад благодарности</h2>
            <div className="desc">постепенный рост: 🌱 Семя → 🌿 Росток → 🌷 Бутон → 🌸 Цветущий Лотос · полив благодарностью</div>
          </div>
          <span className="badge">САД ДУШИ</span>
        </div>
        <div className="panel grat-box">
          <div className="grat-stages-legend">
            <span className="gsl-item">🌱 1. Семя</span>
            <span className="gsl-arrow">→</span>
            <span className="gsl-item">🌿 2. Росток</span>
            <span className="gsl-arrow">→</span>
            <span className="gsl-item">🌷 3. Бутон</span>
            <span className="gsl-arrow">→</span>
            <span className="gsl-item">🌸 4. Цветущий Лотос</span>
          </div>
          <form id="gratForm" autoComplete="off">
            <div className="grat-row">
              <input type="text" id="gratText" placeholder="Посадите семя: за что вы искренне благодарны прямо сейчас?..." maxLength={140} />
              <button type="submit" className="btn gold">🌱 Посадить семя (+5 ◈)</button>
            </div>
          </form>
          <div className="grat-garden" id="gratGarden"></div>
        </div>
      </section>
    </>
  );
};
