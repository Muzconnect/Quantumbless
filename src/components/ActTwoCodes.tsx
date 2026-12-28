import React from 'react';

export const ActTwoCodes: React.FC = () => {
  return (
    <>
      <div className="act-bar reveal in" id="act2" aria-label="Акт II">
        <span className="act-num">АКТ II</span>
        <span className="act-title">ПЕРСОНАЛЬНЫЕ КОДЫ И ПРАКТИКИ</span>
        <span className="act-sub">5 квантовых кодов · день · календарь · добрые дела · аффирмации · обереги</span>
      </div>

      <section id="codesSec" className="sec reveal in" aria-labelledby="codesH">
        <div className="head">
          <div>
            <h2 id="codesH">5 персональных квантовых кодов</h2>
            <div className="desc">вычислены на квантовом симуляторе под матрицу вибраций вашего имени и даты рождения</div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" id="btnDownloadCodesPassport" style={{ fontSize: '12px', fontWeight: 600 }}>
              📥 Скачать Квантовый Паспорт (Ultra HD)
            </button>
            <span className="badge">ПЕРСОНАЛЬНО</span>
          </div>
        </div>
        <div className="codes-grid" id="codesGrid"></div>
      </section>

      <section id="pdaySec" className="sec reveal in" aria-labelledby="pdayH">
        <div className="head">
          <div>
            <h2 id="pdayH">Персональный день и прогноз</h2>
            <div className="desc">нумерологический и квантовый резонанс сегодняшнего дня</div>
          </div>
          <span className="badge">СЕГОДНЯ</span>
        </div>
        <div className="pday-wrap">
          <div className="panel pday-hero" id="pdayHero"></div>
          <div className="panel pday-tasks" id="pdayTasks"></div>
        </div>
      </section>

      <section id="calSec" className="sec reveal in" aria-labelledby="calH">
        <div className="head">
          <div>
            <h2 id="calH">Квантово-лунный календарь месяца</h2>
            <div className="desc">благоприятные дни · лунные фазы · вибрации чисел</div>
          </div>
          <span className="badge">КАЛЕНДАРЬ</span>
        </div>
        <div className="panel cal-box">
          <div className="cal-head">
            <button className="iconbtn" id="btnCalPrev">‹</button>
            <span id="calMonthTitle" className="cal-mtitle">Март 2026</span>
            <button className="iconbtn" id="btnCalNext">›</button>
          </div>
          <div className="cal-weekdays">
            <span>Пн</span><span>Вт</span><span>Ср</span><span>Чт</span><span>Пт</span><span>Сб</span><span>Вс</span>
          </div>
          <div className="cal-grid" id="calGrid"></div>
          <div className="cal-detail" id="calDetail"></div>
        </div>
      </section>

      <section id="deedsSec" className="sec reveal in" aria-labelledby="deedsH">
        <div className="head">
          <div>
            <h2 id="deedsH">Генератор добрых квантовых дел & Аскеза</h2>
            <div className="desc">конкретные поступки · 4 категории блага · накопление квантовой силы через аскезу</div>
          </div>
          <span className="badge">+КВАНТЫ БЛАГА</span>
        </div>
        <div className="panel deeds-box">
          <div className="deeds-category-tabs" id="deedsCatTabs">
            <button className="dcat-tab active" data-cat="all">Все категории</button>
            <button className="dcat-tab" data-cat="family">👨‍👩‍👧‍👦 Семья и близкие</button>
            <button className="dcat-tab" data-cat="world">🤝 Незнакомцы и мир</button>
            <button className="dcat-tab" data-cat="nature">🌿 Природа и чистота</button>
            <button className="dcat-tab" data-cat="generosity">💛 Щедрость и донаты</button>
          </div>

          <div className="deeds-top">
            <div>
              <div className="dt-title">ДЕЙСТВИЕ ДНЯ</div>
              <div className="dt-desc">выполните доброе дело и подтвердите его — кванты блага увеличат уровень</div>
            </div>
            <button className="btn gold" id="btnRollDeed">🎲 другое дело</button>
          </div>
          <div className="deed-card" id="deedCard"></div>
          <div className="deeds-hist-head">Выполненные добрые дела</div>
          <div className="deeds-hist-list" id="deedsHist"></div>
        </div>

        {/* QUANTUM ASCETICISM SUB-MODULE */}
        <div className="panel asceticism-box" style={{ marginTop: '20px' }}>
          <div className="asc-head-row">
            <div>
              <div className="asc-badge">СИЛА НАМЕРЕНИЯ</div>
              <h3 className="asc-title">Квантовая Аскеза (Обет Силы)</h3>
              <div className="asc-desc">
                Добровольное ограничение ради высвобождения колоссальной квантовой энергии и направления её на вашу цель.
              </div>
            </div>
          </div>
          <div id="asceticismContainer"></div>
        </div>
      </section>

      <section id="affSec" className="sec reveal in" aria-labelledby="affH">
        <div className="head">
          <div>
            <h2 id="affH">Квантовые аффирмации & Благодарность</h2>
            <div className="desc">настроены на гармонизацию ваших полей · голосовая озвучка · вибрации признательности</div>
          </div>
          <span className="badge">МЕДИТАЦИЯ</span>
        </div>
        <div className="aff-filter-tabs" id="affFilterTabs">
          <button className="aftab active" data-cat="all">Все аффирмации</button>
          <button className="aftab" data-cat="gratitude">🌸 Аффирмации благодарности</button>
          <button className="aftab" data-cat="wealth">💎 Изобилие и богатство</button>
          <button className="aftab" data-cat="health">🌿 Здоровье и клетки</button>
          <button className="aftab" data-cat="love">💖 Любовь и родные души</button>
        </div>
        <div className="aff-grid" id="affGrid"></div>
      </section>

      <section id="amuSec" className="sec reveal in" aria-labelledby="amuH">
        <div className="head">
          <div>
            <h2 id="amuH">12 квантовых оберегов и янтр (Сакральная Геометрия)</h2>
            <div className="desc">
              рассчитаны на базе сакральной геометрии Вселенной · высокое разрешение · экспорт в 8K Ultra HD и векторный SVG
            </div>
          </div>
          <span className="badge">САКРАЛЬНАЯ ГЕОМЕТРИЯ</span>
        </div>
        <div className="amu-filter-bar" id="amuFilterBar" style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <button className="chip active" data-filter="all">Все 12 Оберегов</button>
          <button className="chip" data-filter="protection">🛡️ Защита & Щит</button>
          <button className="chip" data-filter="abundance">💎 Изобилие & Процветание</button>
          <button className="chip" data-filter="harmony">✨ Гармония & Пробуждение</button>
        </div>
        <div className="amu-grid" id="amuGrid"></div>
      </section>
    </>
  );
};
