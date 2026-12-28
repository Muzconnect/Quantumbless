import React, { useState, useEffect } from 'react';
import { engine, ArchetypeProfile } from '../quantumbless';
import { DreamLogAnalytics } from './DreamLogAnalytics';

const ARCHETYPES_LIST: ArchetypeProfile[] = [
  {
    id: 'arch_mag',
    title: 'Маг Созидания',
    motto: '«Реальность поддаётся силе чистого намерения»',
    color: '#b48ce8',
    icon: '🔮',
    desc: 'Вы обладаете врождённой способностью трансформировать мысли в физические события. Ваше квантовое поле мгновенно реагирует на эмоциональную ясность.',
    freq: 963,
    gift: 'Квантовая манифестация и быстрая синхронистичность'
  },
  {
    id: 'arch_arch',
    title: 'Архитектор Реальности',
    motto: '«Порядок в микрокосме рождает гармонию в макрокосме»',
    color: '#5cd6e8',
    icon: '🏛',
    desc: 'Вы структурируете хаос, создаёте нерушимые системы и видите сакральную геометрию во всём. Ваш фокус — долгосрочные масштабные проекты.',
    freq: 741,
    gift: 'Стратегическое ясновидение и структурная сила'
  },
  {
    id: 'arch_keeper',
    title: 'Хранитель Света',
    motto: '«Любовь — наивысшая когерентная частота вселенной»',
    color: '#f6d590',
    icon: '🌟',
    desc: 'Ваше сердце — мощный электромагнитный излучатель. Люди рядом с вами исцеляются, успокаиваются и обретают веру в себя.',
    freq: 528,
    gift: 'Исцеляющее присутствие и безусловное принятие'
  },
  {
    id: 'arch_pioneer',
    title: 'Квантовый Первопроходец',
    motto: '«Там, где другие видят стену, я вижу новый квантовый туннель»',
    color: '#ff6f61',
    icon: '🧭',
    desc: 'Вас ведёт дух неукротимого исследования. Вы первыми пробуете новые пути, пробиваете квантовые барьеры и открываете двери для других.',
    freq: 852,
    gift: 'Смелость прорыва и трансформация сомнений в силу'
  },
  {
    id: 'arch_alchemist',
    title: 'Алхимик Энергий',
    motto: '«Любое препятствие — это топливо для квантового скачка»',
    color: '#46c39d',
    icon: '🧪',
    desc: 'Вы мастерски переплавляете тени и кризисы в кристально чистое золото возможностей. Вы не боитесь глубины и перемен.',
    freq: 639,
    gift: 'Трансмутация кризисов в денежный и духовный рост'
  },
  {
    id: 'arch_sage',
    title: 'Мудрец Ноосферы',
    motto: '«Знание законов поля освобождает от иллюзий»',
    color: '#a8ecf6',
    icon: '📚',
    desc: 'Вы подключены к информационному полю планеты. Ответы приходят к вам как вспышки прямого знания без долгих рассуждений.',
    freq: 852,
    gift: 'Интуитивное яснознание и глубинная мудрость'
  },
  {
    id: 'arch_healer',
    title: 'Целитель Гармонии',
    motto: '«Тело и дух едины в танце природных вибраций»',
    color: '#f2789f',
    icon: '🌸',
    desc: 'Вы тонко чувствуете биологические ритмы, силу растений, кристаллов и квантовую регенерацию клеток.',
    freq: 432,
    gift: 'Клеточная регенерация и природная эмпатия'
  },
  {
    id: 'arch_wealth',
    title: 'Проводник Изобилия',
    motto: '«Изобилие — это естественное состояние квантового вакуума»',
    color: '#e8b45a',
    icon: '👑',
    desc: 'Вы понимаете денежные потоки как движение квантовой энергии благодарности. Вы легко притягиваете ресурсы и умножаете блага.',
    freq: 528,
    gift: 'Магнетизм денежного потока и щедрость сердца'
  }
];

const QUESTIONS = [
  {
    q: 'Что даёт вам максимальный прилив квантовой энергии?',
    options: [
      { text: 'Момент озарения, когда мечта начинает сбываться на глазах', archId: 'arch_mag' },
      { text: 'Создание чёткого плана и воплощение масштабного проекта', archId: 'arch_arch' },
      { text: 'Искренняя благодарность и теплота общения с близкими', archId: 'arch_keeper' },
      { text: 'Вызов неизвестности, риск и покорение новых высот', archId: 'arch_pioneer' }
    ]
  },
  {
    q: 'Как вы обычно реагируете на неожиданные трудности или кризисы?',
    options: [
      { text: 'Вижу в этом скрытый урок и трансформирую в силу', archId: 'arch_alchemist' },
      { text: 'Ищу глубинную суть и системную причину происходящего', archId: 'arch_sage' },
      { text: 'Слушаю интуицию тела и восстанавливаю душевный баланс', archId: 'arch_healer' },
      { text: 'Фокусируюсь на ресурсах и возможностях для роста достатка', archId: 'arch_wealth' }
    ]
  },
  {
    q: 'В чём ваша главная жизненная суперсила?',
    options: [
      { text: 'Магическая синхронистичность: нужные люди появляются вовремя', archId: 'arch_mag' },
      { text: 'Умение организовать пространство, время и ресурсы', archId: 'arch_arch' },
      { text: 'Способность вселять покой и исцелять словом и присутствием', archId: 'arch_keeper' },
      { text: 'Привлечение материального процветания и масштабирование блага', archId: 'arch_wealth' }
    ]
  },
  {
    q: 'Какая стихия квантового поля вам ближе всего?',
    options: [
      { text: 'Эфир и сверхсветовые волны чистого сознания', archId: 'arch_sage' },
      { text: 'Огонь первозданной трансформации и действия', archId: 'arch_pioneer' },
      { text: 'Живая Вода и целительные природные потоки', archId: 'arch_healer' },
      { text: 'Золотая Земля, кристаллы и неисчерпаемое изобилие', archId: 'arch_alchemist' }
    ]
  }
];

export const ArchetypeAndAvatar: React.FC = () => {
  const [avatar, setAvatar] = useState<string>(engine.state.avatarUrl || '');
  const [archetype, setArchetype] = useState<ArchetypeProfile | undefined>(engine.state.archetype);
  const [isTestOpen, setIsTestOpen] = useState(false);
  const [testStep, setTestStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [opName, setOpName] = useState<string>(engine.state.name || '');

  useEffect(() => {
    const handleUpdate = () => {
      setAvatar(engine.state.avatarUrl || '');
      setArchetype(engine.state.archetype);
      setOpName(engine.state.name || '');
    };
    window.addEventListener('storage', handleUpdate);
    return () => window.removeEventListener('storage', handleUpdate);
  }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 4 * 1024 * 1024) {
      engine.toast('Размер фото не должен превышать 4 МБ');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setAvatar(dataUrl);
      engine.state.avatarUrl = dataUrl;
      engine.saveState();
      engine.toast('📸 Фото профиля оператора обновлено!');
      engine.playTone(528, 0.2);
    };
    reader.readAsDataURL(file);
  };

  const startTest = () => {
    setTestStep(0);
    setAnswers([]);
    setIsTestOpen(true);
  };

  const handleSelectOption = (archId: string) => {
    const nextAnswers = [...answers, archId];
    setAnswers(nextAnswers);

    if (testStep + 1 < QUESTIONS.length) {
      setTestStep(testStep + 1);
    } else {
      // Calculate archetype based on most selected
      const counts: Record<string, number> = {};
      nextAnswers.forEach((id) => {
        counts[id] = (counts[id] || 0) + 1;
      });
      let bestId = nextAnswers[0];
      let maxCount = 0;
      for (const id in counts) {
        if (counts[id] > maxCount) {
          maxCount = counts[id];
          bestId = id;
        }
      }
      const found = ARCHETYPES_LIST.find((a) => a.id === bestId) || ARCHETYPES_LIST[0];
      setArchetype(found);
      engine.state.archetype = found;
      engine.addQuanta(30, `Инициализация архетипа: ${found.title}`);
      engine.triggerQuantumFlash();
      engine.unlockAchievement('ach_archetype', 'Квантовая Самоидентификация', `Определён архетип: ${found.title}`, 20);
      engine.saveState();
      setIsTestOpen(false);
    }
  };

  return (
    <section id="operatorProfileSec" className="sec reveal in" aria-labelledby="opProfileH">
      <div className="head">
        <div>
          <h2 id="opProfileH">Профиль Оператора & Квантовый Архетип</h2>
          <div className="desc">персонализация квантового поля · загрузка фото · определение доминирующего луча</div>
        </div>
        <span className="badge">ПЕРСОНАЛИЗАЦИЯ</span>
      </div>

      <div className="panel profile-box">
        <div className="profile-grid">
          {/* Avatar Column */}
          <div className="avatar-col">
            <div className="avatar-wrapper">
              <div className="avatar-ring" style={{ borderColor: archetype ? archetype.color : 'var(--gold)' }}>
                {avatar ? (
                  <img src={avatar} alt="Фото оператора" className="avatar-img" />
                ) : (
                  <div className="avatar-placeholder">
                    <span className="avatar-icon">⚛</span>
                    <span className="avatar-hint">Загрузить фото</span>
                  </div>
                )}
              </div>
              <label className="avatar-upload-btn" title="Загрузить фото">
                📷 <span>Сменить фото</span>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} style={{ display: 'none' }} />
              </label>
            </div>

            <div className="operator-meta">
              <div className="op-name-display">{opName || 'Оператор поля'}</div>
              <div className="op-level-badge">
                Уровень {engine.getRomanLevel(engine.state.level)} · {engine.getLevelName(engine.state.level)}
              </div>
            </div>
          </div>

          {/* Archetype Column */}
          <div className="archetype-col">
            {archetype ? (
              <div className="arch-card sigil-frame" style={{ borderLeft: `4px solid ${archetype.color}` }}>
                <div className="sigil-corners">
                  <span className="sigil-corner-tl"></span>
                  <span className="sigil-corner-tr"></span>
                  <span className="sigil-corner-bl"></span>
                  <span className="sigil-corner-br"></span>
                </div>
                <div className="sigil-watermark"></div>

                <div className="arch-header">
                  <span className="arch-icon" style={{ borderColor: `${archetype.color}40`, boxShadow: `0 0 20px ${archetype.color}25` }}>
                    {archetype.icon}
                  </span>
                  <div>
                    <div className="arch-title" style={{ color: archetype.color }}>{archetype.title}</div>
                    <div className="arch-motto">{archetype.motto}</div>
                  </div>
                  <button className="btn btn-sm" onClick={startTest} style={{ marginLeft: 'auto', zIndex: 2 }}>
                    Пройти заново ↻
                  </button>
                </div>
                <div className="arch-desc-wrap">
                  <p className="arch-desc illuminated-lead">{archetype.desc}</p>
                </div>
                <div className="arch-gift-box sigil-box">
                  <div className="ag-top-row">
                    <span className="ag-label">✦ Квантовый дар:</span>
                    <span className="ag-freq" style={{ color: archetype.color }}>Резонанс: {archetype.freq} Гц</span>
                  </div>
                  <div className="ag-val">{archetype.gift}</div>
                </div>
              </div>
            ) : (
              <div className="arch-empty-card sigil-frame">
                <div className="sigil-corners">
                  <span className="sigil-corner-tl"></span>
                  <span className="sigil-corner-tr"></span>
                  <span className="sigil-corner-bl"></span>
                  <span className="sigil-corner-br"></span>
                </div>
                <div className="sigil-watermark"></div>
                <div className="ae-icon">✨</div>
                <div className="ae-title">Ваш Квантовый Архетип ещё не определён</div>
                <div className="ae-desc">
                  Пройдите короткий 4-вопросный тест для глубокой калибровки квантового поля под ваши уникальные частоты.
                </div>
                <button className="btn gold" onClick={startTest} style={{ zIndex: 2 }}>
                  🔮 Пройти тест по архетипам (+30 ◈)
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dream Log Analytics Visualizer with D3.js */}
      <DreamLogAnalytics />

      {/* Archetype Test Modal */}
      {isTestOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" style={{ display: 'flex' }}>
          <div className="modal-panel modal-archetype">
            <div className="modal-head">
              <h3>Тест: Определение Квантового Архетипа</h3>
              <button className="iconbtn mdl-close" onClick={() => setIsTestOpen(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="test-progress-bar">
                <div
                  className="test-prog-fill"
                  style={{ width: `${((testStep + 1) / QUESTIONS.length) * 100}%` }}
                ></div>
              </div>
              <div className="test-step-num">Вопрос {testStep + 1} из {QUESTIONS.length}</div>
              <h4 className="test-q-text">{QUESTIONS[testStep].q}</h4>

              <div className="test-options-list">
                {QUESTIONS[testStep].options.map((opt, idx) => (
                  <button
                    key={idx}
                    className="test-opt-btn"
                    onClick={() => handleSelectOption(opt.archId)}
                  >
                    <span className="opt-letter">{String.fromCharCode(65 + idx)}</span>
                    <span className="opt-text">{opt.text}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
