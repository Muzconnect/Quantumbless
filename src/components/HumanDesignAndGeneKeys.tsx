import React, { useState, useEffect } from 'react';
import { engine } from '../quantumbless';

interface GeneKeyInfo {
  number: number;
  name: string;
  shadow: string;
  gift: string;
  siddhi: string;
  wealthDesc: string;
  frequency: string;
  practice: string;
}

const WEALTH_GENE_KEYS: GeneKeyInfo[] = [
  {
    number: 14,
    name: 'Плодородное Поле (Золото в руках)',
    shadow: 'Компромисс (согласие на меньшее, нелюбимая работа)',
    gift: 'Компетентность (страсть к мастерству, мощная продуктивность)',
    siddhi: 'Щедрость (способность генерировать неисчерпаемое изобилие для мира)',
    wealthDesc: '14-й Генный Ключ — один из главных денежных архетипов. Он раскрывает внутренний реактор созидания. Когда вы вкладываете энергию только в то, что вас зажигает, деньги приходят лавинообразно.',
    frequency: '528 Гц (Частота Манифестации Ресурсов)',
    practice: 'Откажитесь от компромиссов в любимом деле хотя бы на 1 день. Делайте работу с максимальной любовью к деталям.'
  },
  {
    number: 44,
    name: 'Кармическое Взаимодействие (Синархия)',
    shadow: 'Помехи (недоверие, страх предательства, изоляция)',
    gift: 'Взаимодействие (чутьё на правильных людей и партнёров)',
    siddhi: 'Синархия (оркестровка глобального успеха)',
    wealthDesc: '44-й Ключ управляет родовыми денежными сценариями и коммерческими союзами. Вы обладаете обонянием на таланты других людей и создаёте сильные команды.',
    frequency: '639 Гц (Частота Партнёрства и Связей)',
    practice: 'Позвоните или напишите человеку, с которым хотите создать совместный проект. Доверьтесь чутью.'
  },
  {
    number: 55,
    name: 'Освобождение Духа (Изобилие из Ничего)',
    shadow: 'Жертва дефицита (страх бедности, зажимание денег)',
    gift: 'Свобода (легкость отношения к материальным благам)',
    siddhi: 'Эманация (состояние богача по праву рождения)',
    wealthDesc: '55-й Ключ знаменует переход от сознания нужды к квантовому сознанию изобилия. Деньги следуют за внутренней радостью, а не за тяжелым трудом.',
    frequency: '963 Гц (Частота Космического Потока)',
    practice: 'Сделайте спонтанный акт щедрости: оставьте щедрые чаевые или подарите подарок без повода.'
  },
  {
    number: 21,
    name: 'Благородный Контроль (Властелин Ресурсов)',
    shadow: 'Контроль и микроменеджмент (напряжение и выгорание)',
    gift: 'Авторитет (делегирование, уверенное управление активами)',
    siddhi: 'Доблесть (служение общему благу через богатство)',
    wealthDesc: '21-й Ключ — архитектор капитала. Учит не контролировать каждую копейку из страха, а мудро распределять потоки инвестиций.',
    frequency: '741 Гц (Частота Уверенности и Власти)',
    practice: 'Наведите идеальный порядок в своих финансовых записях и освободите время от рутины.'
  },
  {
    number: 45,
    name: 'Королевское Изобилие (Синергия)',
    shadow: 'Доминирование или жадность (удержание ресурсов силой)',
    gift: 'Синергия (создание платформ, где богатеют все участники)',
    siddhi: 'Причастие (слияние личного богатства с благом человечества)',
    wealthDesc: '45-й Ключ олицетворяет архетип мудрого правителя, который аккумулирует богатство, чтобы строить школы, развивать технологии и поддерживать культуру.',
    frequency: '852 Гц (Частота Возвышенного Сознания)',
    practice: 'Подумайте, как ваш проект может обогатить жизни десятков и сотен других людей.'
  }
];

export const HumanDesignAndGeneKeys: React.FC = () => {
  const [selectedKey, setSelectedKey] = useState<GeneKeyInfo>(WEALTH_GENE_KEYS[0]);
  const [hdType, setHdType] = useState<string>('Генератор');
  const [hdProfile, setHdProfile] = useState<string>('3 / 5 (Экспериментатор - Еретик)');
  const [hdAuthority, setHdAuthority] = useState<string>('Сакральный авторитет (Отклик тела)');
  const [hdStrategy, setHdStrategy] = useState<string>('Ждать отклика и не инициировать из ума');

  useEffect(() => {
    // Determine profile from date of birth if available
    if (engine.state.dob) {
      const parts = engine.state.dob.split('-');
      const day = parseInt(parts[2] || '1', 10);
      const types = ['Генератор', 'Манифестирующий Генератор', 'Проектор', 'Манифестор', 'Рефлектор'];
      const profiles = ['1 / 3 (Исследователь - Мученик)', '3 / 5 (Экспериментатор - Еретик)', '4 / 6 (Оппортунист - Ролевая модель)', '2 / 4 (Отшельник - Оппортунист)', '5 / 1 (Еретик - Исследователь)', '6 / 2 (Ролевая модель - Отшельник)'];
      
      setHdType(types[day % types.length]);
      setHdProfile(profiles[day % profiles.length]);
      if (types[day % types.length] === 'Проектор') {
        setHdAuthority('Селезеночный / Эмоциональный');
        setHdStrategy('Ждать искреннего приглашения и признания');
      } else if (types[day % types.length] === 'Манифестор') {
        setHdAuthority('Эмоциональный авторитет');
        setHdStrategy('Информировать окружающих перед действием');
      }
    }
  }, []);

  const handleActivateKey = (key: GeneKeyInfo) => {
    setSelectedKey(key);
    engine.addQuanta(15, `Активация Генного Ключа №${key.number}: ${key.name}`);
    engine.triggerQuantumFlash();
    engine.playTone(528, 0.4);
    engine.unlockAchievement('ach_genekey', 'Квантовая ДНК', `Активирован денежный Генный Ключ ${key.number}`, 15);
  };

  return (
    <section id="hdGeneKeysSec" className="sec reveal in" aria-labelledby="hdTitle">
      <div className="head">
        <div>
          <h2 id="hdTitle">Human Design & 64 Генных Ключа</h2>
          <div className="desc">бодиграф · энергетический тип · разблокировка Генного Ключа Изобилия и Денег</div>
        </div>
        <span className="badge">ГЕНЕТИЧЕСКАЯ МАТРИЦА</span>
      </div>

      <div className="hd-grid panel">
        {/* Left: Human Design BodyGraph Summary */}
        <div className="hd-left-col">
          <div className="hd-card-header">
            <span className="hdc-badge">БОДИГРАФ ОПЕРАТОРА</span>
            <h3 className="hdc-title">{hdType}</h3>
          </div>

          <div className="hd-params-list">
            <div className="hd-param-row">
              <span className="hdp-label">Профиль:</span>
              <span className="hdp-val">{hdProfile}</span>
            </div>
            <div className="hd-param-row">
              <span className="hdp-label">Внутренний Авторитет:</span>
              <span className="hdp-val">{hdAuthority}</span>
            </div>
            <div className="hd-param-row">
              <span className="hdp-label">Стратегия Жизни:</span>
              <span className="hdp-val">{hdStrategy}</span>
            </div>
          </div>

          <div className="hd-insight-box">
            <span className="hdi-icon">💡</span>
            <div className="hdi-text">
              <b>Финансовый секрет вашего типа:</b>{' '}
              {hdType.includes('Генератор')
                ? 'Деньги приходят к вам только через искренний телесный отклик. Если вы делаете то, что приносит драйв, энергетический реактор Сакрала привлекает любые ресурсы.'
                : hdType === 'Проектор'
                ? 'Ваш достаток растёт не от физических сверхусилий, а от точного направления чужих энергий и экспертного видения. Цените свои консультации.'
                : 'Ваша финансовая мощь — в смелой инициативе и создании новых направлений.'}
            </div>
          </div>
        </div>

        {/* Right: Wealth Gene Keys Selector & Decryption */}
        <div className="hd-right-col">
          <div className="gk-head-row">
            <div>
              <span className="gkh-badge">ГЕННЫЕ КЛЮЧИ ИЗОБИЛИЯ</span>
              <h3 className="gkh-title">Разблокировка финансового кода ДНК</h3>
            </div>
          </div>

          {/* Gene Keys Tabs */}
          <div className="gk-tabs-row">
            {WEALTH_GENE_KEYS.map((gk) => (
              <button
                key={gk.number}
                className={`gk-tab-btn ${selectedKey.number === gk.number ? 'active' : ''}`}
                onClick={() => handleActivateKey(gk)}
              >
                <span className="gk-num">№{gk.number}</span>
                <span className="gk-btn-name">{gk.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>

          {/* Active Gene Key Card */}
          <div className="gk-active-card sigil-frame">
            <div className="sigil-corners">
              <span className="sigil-corner-tl"></span>
              <span className="sigil-corner-tr"></span>
              <span className="sigil-corner-bl"></span>
              <span className="sigil-corner-br"></span>
            </div>
            <div className="sigil-watermark"></div>

            <div className="gka-header">
              <span className="gka-icon">🔑</span>
              <div>
                <div className="gka-title">Генный Ключ №{selectedKey.number} — {selectedKey.name}</div>
                <div className="gka-freq">{selectedKey.frequency}</div>
              </div>
            </div>

            <div className="gka-spectrum">
              <div className="gks-step shadow">
                <span className="gks-label">🌑 Тень (Блок):</span>
                <span className="gks-val">{selectedKey.shadow}</span>
              </div>
              <div className="gks-step gift">
                <span className="gks-label">⚡ Дар (Прорыв):</span>
                <span className="gks-val">{selectedKey.gift}</span>
              </div>
              <div className="gks-step siddhi">
                <span className="gks-label">✨ Сиддхи (Изобилие):</span>
                <span className="gks-val">{selectedKey.siddhi}</span>
              </div>
            </div>

            <div className="sigil-divider">
              <span className="sigil-divider-glyph">⟡ ── ✧ ── ⟡</span>
            </div>

            <p className="gka-desc illuminated-lead">{selectedKey.wealthDesc}</p>

            <div className="gka-practice-box sigil-box">
              <span className="gkp-title">✦ Квантовая практика дня:</span>
              <span className="gkp-text">{selectedKey.practice}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
