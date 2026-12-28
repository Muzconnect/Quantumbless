import React, { useState, useEffect } from 'react';
import { QuantumSynchronizationBadge } from './QuantumSynchronizationBadge';

export const Topbar: React.FC = () => {
  const [alignmentThemeInfo, setAlignmentThemeInfo] = useState<{ hz: number; name: string; color: string }>(() => {
    try {
      const savedHz = document.documentElement.getAttribute('data-quantum-hz');
      if (savedHz) return { hz: parseFloat(savedHz), name: 'Квантовый Резонанс', color: '#00f0ff' };
    } catch {}
    return { hz: 639, name: 'Квантовый Резонанс', color: '#00f0ff' };
  });

  useEffect(() => {
    const handleThemeChange = (e: any) => {
      if (e.detail?.theme) {
        setAlignmentThemeInfo({
          hz: e.detail.theme.frequency,
          name: e.detail.theme.name,
          color: e.detail.theme.primaryColor
        });
      }
    };
    const handleThemeShifted = (e: any) => {
      if (e.detail) {
        setAlignmentThemeInfo({
          hz: e.detail.frequencyHz || (e.detail.mode === 'quantum_aura' ? 528 : 432),
          name: e.detail.name || 'Квантовый Резонанс',
          color: e.detail.primaryColor || '#00f0ff'
        });
      }
    };
    window.addEventListener('quantum:alignmentThemeChanged', handleThemeChange);
    window.addEventListener('quantum:themeShifted', handleThemeShifted);
    return () => {
      window.removeEventListener('quantum:alignmentThemeChanged', handleThemeChange);
      window.removeEventListener('quantum:themeShifted', handleThemeShifted);
    };
  }, []);

  const handleOpenThemeSwitcher = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    window.dispatchEvent(new CustomEvent('quantum:openThemeSwitcher'));
  };

  return (
    <>
      <div id="scrollProg"></div>
      <canvas id="bg" aria-hidden="true"></canvas>
      <div id="recohFlash" aria-hidden="true"></div>

      {/* Floating Animated Quantum Tooltip Container */}
      <div id="quantumTooltip" className="quantum-tooltip" role="tooltip" aria-hidden="true">
        <div className="quantum-tooltip-arrow" id="quantumTooltipArrow"></div>
        <div className="quantum-tooltip-header">
          <span className="quantum-tooltip-title" id="quantumTooltipTitle"></span>
          <span className="quantum-tooltip-badge" id="quantumTooltipBadge"></span>
        </div>
        <p className="quantum-tooltip-desc" id="quantumTooltipDesc"></p>
      </div>

      <div id="topWrap">
        <header id="topbar" role="banner" className="topbar-two-row">
          {/* ROW 1: Brand & Identity (Left) + System Actions & Live Clock (Right) */}
          <div className="topbar-row topbar-row-upper">
            <div className="topbar-left">
              <div
                className="brand"
                data-qtip-title="Quantumbless Core"
                data-qtip-badge="v5.3 · 4.4k QPU"
                data-qtip-desc="Персональный квантовый генератор когерентности биополя и гармонизации реальности."
                aria-label="Quantumbless — Персональный квантовый генератор поля"
              >
                <svg className="atom" width="22" height="22" viewBox="0 0 30 30" aria-hidden="true">
                  <g stroke="#e8b45a" fill="none" strokeWidth="1.4" opacity=".95">
                    <ellipse cx="15" cy="15" rx="12" ry="4.8" />
                    <ellipse cx="15" cy="15" rx="12" ry="4.8" transform="rotate(60 15 15)" />
                    <ellipse cx="15" cy="15" rx="12" ry="4.8" transform="rotate(120 15 15)" />
                  </g>
                  <circle cx="15" cy="15" r="2.8" fill="#5cd6e8" />
                  <circle r="1.5" fill="#f6d590">
                    <animateMotion dur="4.8s" repeatCount="indefinite" path="M3,15 a12,4.8 0 1,0 24,0 a12,4.8 0 1,0 -24,0" />
                  </circle>
                  <g transform="rotate(60 15 15)">
                    <circle r="1.3" fill="#a8ecf6">
                      <animateMotion dur="6.6s" begin="-2.2s" repeatCount="indefinite" path="M3,15 a12,4.8 0 1,0 24,0 a12,4.8 0 1,0 -24,0" />
                    </circle>
                  </g>
                  <g transform="rotate(120 15 15)">
                    <circle r="1.3" fill="#f6d590">
                      <animateMotion dur="5.6s" begin="-1.1s" repeatCount="indefinite" path="M3,15 a12,4.8 0 1,0 24,0 a12,4.8 0 1,0 -24,0" />
                    </circle>
                  </g>
                </svg>
                <div className="brand-text-wrap">
                  <div className="name">
                    <span className="qb-w">Quantum</span>
                    <span className="brandA">b</span>
                    <span className="qb-w">less</span>
                  </div>
                  <span className="brand-badge-pill">v5.3 · 4.4k QPU</span>
                </div>
              </div>
            </div>

            <div className="topbar-right">
              <button
                className="iconbtn notif-btn"
                id="btnNotif"
                data-qtip-title="Квантовые уведомления"
                data-qtip-badge="Оповещения"
                data-qtip-desc="Астро-квантовые циклы, планетарные фазы и персональные напоминания о практиках."
                aria-label="Уведомления"
              >
                🔔
              </button>
              <button
                className="iconbtn"
                id="btnKeys"
                data-qtip-title="Горячие клавиши"
                data-qtip-badge="Клавиша [?]"
                data-qtip-desc="Быстрый вызов квантовых модулей, оракула И Цзин, дыхания и терминала с клавиатуры."
                aria-label="Горячие клавиши"
              >
                ?
              </button>
              <button
                className="iconbtn"
                id="btnSound"
                data-qtip-title="Акустический резонатор"
                data-qtip-badge="Частоты / Звук"
                data-qtip-desc="Включение гармонических звуковых частот, несущих тонов Шумана 7.83 Гц и поющих чаш."
                aria-label="Переключить звук"
              >
                🔊
              </button>
              {/* Command Palette Trigger */}
              <button
                type="button"
                className="command-palette-pill-btn"
                onClick={() => window.dispatchEvent(new CustomEvent('quantum:openCommandPalette'))}
                data-qtip-title="Квантовая Командная Палитра"
                data-qtip-badge="Ctrl+K / Cmd+K"
                data-qtip-desc="Мгновенный поиск и переход ко всем сакральным частотам, биометрии и модулям платформы."
                aria-label="Командная строка и поиск (Ctrl+K)"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '4px 8px',
                  borderRadius: '12px',
                  fontSize: '11px',
                  fontFamily: 'monospace',
                  background: 'rgba(6, 182, 212, 0.12)',
                  border: '1px solid rgba(6, 182, 212, 0.35)',
                  color: '#67e8f9',
                  cursor: 'pointer'
                }}
              >
                <span>🔍</span>
                <span className="hidden sm:inline">Поиск</span>
                <span style={{ fontSize: '9px', opacity: 0.8, background: 'rgba(0,0,0,0.35)', padding: '1px 4px', borderRadius: '4px' }}>⌘K</span>
              </button>
              <button
                className="theme-pill-btn"
                id="btnThemeMode"
                onClick={handleOpenThemeSwitcher}
                data-qtip-title="Квантовая Хроно-Палитра"
                data-qtip-badge={`${alignmentThemeInfo.hz} Гц · ${alignmentThemeInfo.name}`}
                data-qtip-desc="Синхронизация палитры интерфейса с частотой или фазой Quantum Alignment. Кликните для выбора частоты [T]."
                aria-label="Переключить тему и квантовую частоту"
                style={{
                  borderColor: `${alignmentThemeInfo.color}60`,
                  boxShadow: `0 0 12px ${alignmentThemeInfo.color}25`
                }}
              >
                <span className="theme-icon" id="themeModeIcon" style={{ color: alignmentThemeInfo.color }}>✨</span>
                <span className="theme-label" id="themeModeTxt" style={{ color: alignmentThemeInfo.color }}>
                  {alignmentThemeInfo.hz} Гц
                </span>
              </button>
              <button
                className="install-pill-btn"
                id="btnInstallPwa"
                data-qtip-title="PWA Приложение"
                data-qtip-badge="Оффлайн доступ"
                data-qtip-desc="Установка автономного приложения на рабочий стол или смартфон для оффлайн-практик."
                aria-label="Установить PWA"
              >
                📲 PWA
              </button>

              {/* Quantum Real-Time Synchronization Badge */}
              <QuantumSynchronizationBadge />

              {/* Precision Live Clock */}
              <div
                className="clock"
                data-qtip-title="Квантовое время & Аптайм"
                data-qtip-badge="Синхронизация"
                data-qtip-desc="Точное время квантовой синхронизации процессора и длительность текущей сессии оператора."
                aria-label="Время квантовой синхронизации и аптайм"
              >
                <span id="clock">--:--:--</span>
                <span id="up">00:00:00</span>
              </div>
            </div>
          </div>

          {/* ROW 2: Status Strip & Operator Metrics Ribbon */}
          <div className="topbar-row topbar-row-lower">
            <div className="status-track" role="status">
              {/* 3-Day Trial Countdown & Pro Pill */}
              <button
                id="trialTimerPill"
                className="st trial-pill"
                data-qtip-title="Quantumbless Pro"
                data-qtip-badge="777 ₽/мес · Безлимит"
                data-qtip-desc="Премиум-доступ: 28+ генераторов поля, частоты 432–963 Гц и сакральные практики."
                aria-label="Подписка и триал"
              >
                <i className="dot gold"></i>
                <span id="trialTimerText">⏳ 3 дня</span>
              </button>

              {/* Partner Hub Quick Pill */}
              <a
                href="#referralSec"
                className="st ref-hub-pill"
                data-qtip-title="Партнёрский хаб 20%"
                data-qtip-badge="155,40 ₽ с оплаты"
                data-qtip-desc="Реферальная программа: мгновенные квантовые вознаграждения за рекомендации системы."
                aria-label="Реферальный хаб"
                style={{ textDecoration: 'none' }}
              >
                <span>💎 20%</span>
              </a>

              {/* Operator Switcher */}
              <button
                id="btnSwitchOp"
                className="st op-switcher-pill"
                data-qtip-title="Профиль оператора"
                data-qtip-badge="Калибровка поля"
                data-qtip-desc="Смена активного оператора, индивидуальная настройка намерений и калибровка биополя."
                aria-label="Сменить оператора"
              >
                <i className="dot gold"></i>
                <span id="opNameDisplay">👤 Оператор</span>
              </button>

              <span className="st" id="opChip" hidden>
                <i className="dot gold"></i>
                <span id="opName">оператор</span>
              </span>

              {/* Cloud Status */}
              <span
                className="st st-cloud-badge"
                data-qtip-title="Квантовая сеть QPU"
                data-qtip-badge="4400 QPU активны"
                data-qtip-desc="Статус распределенного квантового кластера Kookaburra и сверхпроводящего криостата."
                aria-label="Статус квантового облака QPU"
              >
                <i className="dot ok" id="cloudDot"></i>
                <span id="cloudTxt">QPU 4.4k</span>
              </span>

              {/* Operator Path */}
              <span
                className="st"
                id="pathChip"
                tabIndex={0}
                role="button"
                data-qtip-title="Путь оператора"
                data-qtip-badge="Ступени эволюции"
                data-qtip-desc="Прогрессия квантовых рангов, уровни синхронизации и ежедневные вехи мастерства."
                aria-label="Путь оператора"
              >
                <i className="dot gold"></i>
                <span>✦ Путь</span>
              </span>

              {/* Quanta Balance */}
              <span
                className="st st-quanta-pill"
                data-qtip-title="Баланс квантов блага (◈)"
                data-qtip-badge="Энергия поля"
                data-qtip-desc="Накопленный потенциал синергии за добрые дела, благодарности и дыхательные практики."
                aria-label="Кванты блага"
              >
                <i className="dot ok"></i>
                <span id="quantaTxt" aria-label="Кванты">◈ 0</span>
              </span>

              {/* Community Field Quick Pill */}
              <a
                href="#quantumCommunitySec"
                className="st"
                data-qtip-title="Квантовое Сообщество"
                data-qtip-badge="Глобальная Сеть"
                data-qtip-desc="Анонимный обмен осознаниями, триумфами и озарениями единого поля."
                aria-label="Квантовое Сообщество"
                style={{ textDecoration: 'none', color: '#5cd6e8' }}
              >
                <i className="dot ok"></i>
                <span>🌌 Сообщество</span>
              </a>

              {/* Hemi-Sync Library Quick Pill */}
              <a
                href="#hemiSyncLibrarySection"
                className="st"
                data-qtip-title="Hemi-Sync® Библиотека"
                data-qtip-badge="Alpha · Theta · Gamma"
                data-qtip-desc="Многоэтапная аудио-библиотека нейро-модуляции с прогрессией состояний."
                aria-label="Библиотека Hemi-Sync"
                style={{ textDecoration: 'none', color: '#38bdf8' }}
              >
                <i className="dot ok"></i>
                <span>🎧 Hemi-Sync</span>
              </a>

              {/* Neuro-Modulation Journal Quick Pill */}
              <a
                href="#neuroModulationJournalSection"
                className="st"
                data-qtip-title="Дневник Нейро-Модуляции"
                data-qtip-badge="Корреляция Частот"
                data-qtip-desc="Субъективные феномены сознания и частотная корреляционная матрица."
                aria-label="Дневник Нейро-Модуляции"
                style={{ textDecoration: 'none', color: '#a78bfa' }}
              >
                <i className="dot ok"></i>
                <span>📓 Дневник</span>
              </a>

              {/* Hemi-Sync Streak & Badges Quick Pill */}
              <a
                href="#hemiSyncStreakSection"
                className="st"
                data-qtip-title="Стрик & Квантовый Резонанс"
                data-qtip-badge="XP & Бейджи"
                data-qtip-desc="Геймификация ежедневной нейро-практики, система рангов и наград."
                aria-label="Стрик и Бейджи Hemi-Sync"
                style={{ textDecoration: 'none', color: '#fbbf24' }}
              >
                <i className="dot ok"></i>
                <span>🔥 Стрик</span>
              </a>

              {/* Quantum Audio Layer Quick Pill */}
              <a
                href="#quantumAudioLayerSection"
                className="st"
                data-qtip-title="Квантовый Аудио-Слой"
                data-qtip-badge="Binaural Beats · Web Audio"
                data-qtip-desc="Динамические бинауральные биения по тренду когерентности, синхронизированные с частицами поля."
                aria-label="Квантовый Аудио-Слой"
                style={{ textDecoration: 'none', color: '#06b6d4' }}
              >
                <i className="dot ok"></i>
                <span>📻 Аудио-Слой</span>
              </a>

              {/* Meditation Sequencer Quick Pill */}
              <a
                href="#meditationSequencerSection"
                className="st"
                data-qtip-title="Программы Медитации & Цепочки"
                data-qtip-badge="Автоматический Секвенсор"
                data-qtip-desc="Многоэтапные автоматические программы: плавный спуск частот, ландшафты звука и дыхание."
                aria-label="Программы Медитации"
                style={{ textDecoration: 'none', color: '#22d3ee' }}
              >
                <i className="dot ok"></i>
                <span>🔁 Программы</span>
              </a>

              {/* 8D Spatial Sound Pill */}
              <a
                href="#spatialAudioSection"
                className="st"
                data-qtip-title="8D Пространственный Звук & WAV Экспорт"
                data-qtip-badge="3D/8D Panner Studio"
                data-qtip-desc="Вращение бинауральной несущей по круговой 8D орбите и автономный экспорт сессий в WAV."
                aria-label="8D Пространственный Звук"
                style={{ textDecoration: 'none', color: '#38bdf8' }}
              >
                <i className="dot ok"></i>
                <span>🧭 8D Звук</span>
              </a>

              {/* Optical PPG Scanner Pill */}
              <a
                href="#webcamScannerSection"
                className="st"
                data-qtip-title="Webcam PPG Сканер & Дыхание"
                data-qtip-badge="0.1 Гц Резонанс"
                data-qtip-desc="Бесконтактное считывание пульса через веб-камеру и метроном когерентного дыхания."
                aria-label="Webcam PPG Сканер"
                style={{ textDecoration: 'none', color: '#f43f5e' }}
              >
                <i className="dot" style={{ backgroundColor: '#f43f5e', boxShadow: '0 0 8px #f43f5e' }}></i>
                <span>📹 PPG Пульс</span>
              </a>

              {/* Quantum Skill Tree Pill */}
              <a
                href="#skillTreeSection"
                className="st"
                data-qtip-title="Древо Квантовых Навыков"
                data-qtip-badge="Эволюция Оператора"
                data-qtip-desc="Разблокировка скрытых сакральных частот, геометрий поля и студийных возможностей."
                aria-label="Древо Навыков"
                style={{ textDecoration: 'none', color: '#fbbf24' }}
              >
                <i className="dot gold"></i>
                <span>🌳 Древо</span>
              </a>

              {/* Quantum Oracle Pill */}
              <a
                href="#oracleSection"
                className="st"
                data-qtip-title="Синхронистический Оракул"
                data-qtip-badge="Карта Дня"
                data-qtip-desc="Ежедневные синхронистические карты-откровения с частотной медитацией дня."
                aria-label="Оракул Поля"
                style={{ textDecoration: 'none', color: '#c084fc' }}
              >
                <i className="dot" style={{ backgroundColor: '#c084fc', boxShadow: '0 0 8px #c084fc' }}></i>
                <span>🔮 Оракул</span>
              </a>

              {/* HRV Biometric Glow Quick Pill */}
              <button
                type="button"
                className="st hrv-glow-pill"
                onClick={() => window.dispatchEvent(new CustomEvent('quantum:openHrvGlowModal'))}
                data-qtip-title="HRV & Пульс (Фоновое Свечение)"
                data-qtip-badge="Биометрический Синхронизатор [H]"
                data-qtip-desc="Динамическая симуляция сердечного ритма и HRV для пульсации фонового ореола ThemeAndGlowManager. Нажмите для настройки [H]."
                aria-label="HRV Модулятор Свечения"
                style={{ textDecoration: 'none', color: '#fb7185', background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                <i className="dot" style={{ backgroundColor: '#f43f5e', boxShadow: '0 0 8px #f43f5e' }}></i>
                <span>💓 HRV Свечение</span>
              </button>

              {/* Hemi-Sync Coherence Arena Quick Pill */}
              <a
                href="#hemiSyncCoherenceArenaSection"
                className="st"
                data-qtip-title="Арена Когерентности"
                data-qtip-badge="LIVE Синхронизация"
                data-qtip-desc="Синхронизированные медитативные сессии и частотный радар глобальной сети."
                aria-label="Арена Когерентности Hemi-Sync"
                style={{ textDecoration: 'none', color: '#38bdf8' }}
              >
                <i className="dot ok"></i>
                <span>🌐 Арена</span>
              </a>

              {/* Hemi-Sync Analytics Dashboard Quick Pill */}
              <a
                href="#hemiSyncAnalyticsDashboardSection"
                className="st"
                data-qtip-title="Аналитический Дашборд"
                data-qtip-badge="Тренды & Достижения"
                data-qtip-desc="Интерактивные графики хронологии когерентности, баланс диапазонов мозговых волн и нейродинамические паттерны."
                aria-label="Аналитический Дашборд Когерентности"
                style={{ textDecoration: 'none', color: '#a78bfa' }}
              >
                <i className="dot ok" style={{ backgroundColor: '#a78bfa', boxShadow: '0 0 8px #a78bfa' }}></i>
                <span>📊 Аналитика</span>
              </a>

              {/* History Chip */}
              <span
                className="st"
                id="histChip"
                tabIndex={0}
                role="button"
                data-qtip-title="Хроники квантового поля"
                data-qtip-badge="Журнал сессий"
                data-qtip-desc="История совершенных манифестаций, активаций кодов и медитативных сессий оператора."
                aria-label="История записей"
              >
                <span id="histTxt">🕘 История</span>
              </span>

              {/* Achievements Chip */}
              <span
                className="st"
                id="achChip"
                tabIndex={0}
                role="button"
                data-qtip-title="Квантовые триумфы"
                data-qtip-badge="29 достижений"
                data-qtip-desc="Список открытых и скрытых вех оператора на пути духовной и квантовой эволюции."
                aria-label="Достижения оператора"
              >
                <span id="achTxt">🏆 0/29</span>
              </span>
            </div>
          </div>

          {/* Floating Menus / Dropdowns */}
          <div id="achPanel" className="panel" role="menu"></div>
          <div id="histPanel" className="panel" role="menu"></div>
        </header>

        {/* World-Class Slim Ticker */}
        <div id="ticker" aria-hidden="true">
          <div id="tickerIn"></div>
        </div>
      </div>

      <nav id="rail" aria-label="Навигация по разделам"></nav>
    </>
  );
};


