import React from 'react';
import { BreathingHistory } from './BreathingHistory';
import { SacredGeometryBreathAnchor } from './SacredGeometryBreathAnchor';
import { BreathingAmbientSoundLab } from './BreathingAmbientSoundLab';
import { BreathingQuantumBadges } from './BreathingQuantumBadges';

export const BreathingSection: React.FC = () => {
  return (
    <section id="breathSec" className="sec reveal in" aria-labelledby="breathH">
      <div className="head">
        <div>
          <h2 id="breathH">Квантовая практика осознанного дыхания</h2>
          <div className="desc">
            синхронизация полушарий мозга · когерентность сердца и квантового поля · сакральный геометрический круг
          </div>
        </div>
        <span className="badge">САКРАЛЬНОЕ ДЫХАНИЕ</span>
      </div>

      <div className="panel breath-master-panel">
        <div className="breath-grid-layout">
          {/* Visual Sacred Breathing Stage with Procedural Sacred Geometry Anchor */}
          <div className="breath-stage-wrapper">
            <SacredGeometryBreathAnchor>
              <div className="breath-circle-container" id="breathCircleContainer">
                <div className="breath-rings-bg"></div>
                <div className="breath-expanding-ring" id="breathExpandingRing"></div>
                <div className="breath-inner-mandala" id="breathInnerMandala">
                  <svg viewBox="0 0 100 100" className="breath-svg-mandala" id="breathSvgMandala">
                    <circle cx="50" cy="50" r="45" stroke="rgba(232,180,90,0.35)" strokeWidth="1" fill="none" />
                    <circle cx="50" cy="50" r="30" stroke="rgba(92,214,232,0.45)" strokeWidth="1" fill="none" />
                    <circle cx="50" cy="50" r="15" stroke="rgba(232,180,90,0.65)" strokeWidth="1.5" fill="none" />
                    <polygon points="50,10 85,75 15,75" stroke="rgba(232,180,90,0.55)" strokeWidth="1" fill="none" />
                    <polygon points="50,90 85,25 15,25" stroke="rgba(92,214,232,0.55)" strokeWidth="1" fill="none" />
                  </svg>
                </div>
                <div className="breath-text-overlay">
                  <div className="breath-phase-badge" id="breathPhaseBadge">ГОТОВНОСТЬ</div>
                  <div className="breath-countdown" id="breathCountdown">—</div>
                  <div className="breath-sub-prompt" id="breathSubPrompt">Выберите режим и нажмите Старт</div>
                </div>
              </div>
            </SacredGeometryBreathAnchor>

            {/* Cycle and session metrics */}
            <div className="breath-metrics-row">
              <div className="bm-item">
                <span className="bm-label">Циклов:</span>
                <span className="bm-val" id="breathCycleCount">0</span>
              </div>
              <div className="bm-item">
                <span className="bm-label">Время:</span>
                <span className="bm-val" id="breathTimerDisplay">00:00</span>
              </div>
              <div className="bm-item">
                <span className="bm-label">Когерентность:</span>
                <span className="bm-val" id="breathCoherenceVal" style={{ color: 'var(--teal)' }}>100%</span>
              </div>
            </div>

            {/* WEB BLUETOOTH HRM & BIO-ADAPTATION BIOMETRICS CARD */}
            <div className="breath-hrm-card" id="breathHrmCard">
              <div className="hrm-header-row">
                <div className="hrm-title">
                  <span>🫀 Биометрия & Web Bluetooth</span>
                </div>
                <div className="hrm-status-pill" id="hrmStatusPill">
                  <span className="hrm-status-dot"></span>
                  <span id="hrmStatusText">Датчик не подключен</span>
                </div>
              </div>

              {/* Real-time metrics */}
              <div className="hrm-metrics-grid">
                <div className="hrm-bpm-block">
                  <div className="hrm-heart-icon" id="hrmHeartIcon">❤️</div>
                  <div>
                    <div className="hrm-bpm-val" id="hrmBpmVal">--</div>
                    <div className="hrm-bpm-unit">уд / мин (BPM)</div>
                  </div>
                </div>
                <div className="hrm-sub-metric">
                  <div className="hrm-sm-label">ВСР (HRV / RMSSD)</div>
                  <div className="hrm-sm-val" id="hrmHrvVal">-- мс</div>
                </div>
                <div className="hrm-sub-metric">
                  <div className="hrm-sm-label">RR-Интервал</div>
                  <div className="hrm-sm-val" id="hrmRrVal">-- мс</div>
                </div>
              </div>

              {/* Live Real-Time ECG / Pulse Waveform Visualizer */}
              <div className="hrm-canvas-container">
                <canvas id="hrmPulseCanvas" className="hrm-pulse-canvas"></canvas>
              </div>

              {/* Dynamic Bio-adaptation active guidance */}
              <div className="hrm-adaptive-banner" id="hrmAdaptiveBanner" style={{ display: 'none' }}>
                <span style={{ fontSize: '14px' }}>⚡</span>
                <span id="hrmAdaptiveText">
                  Биоадаптация активна: темп дыхания автоматически масштабируется под резонансный сердечный ритм (0.1 Гц).
                </span>
              </div>

              {/* HRM Action Buttons & Bio-Adaptive Mode Checkbox */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '6px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--gold2)', cursor: 'pointer', userSelect: 'none' }}>
                  <input type="checkbox" id="chkBioAdaptation" defaultChecked />
                  <span style={{ fontWeight: 600 }}>⚡ Динамически адаптировать скорость дыхания к пульсу (HRV Bio-Pacing)</span>
                </label>

                <div className="hrm-btn-row">
                  <button className="btn gold" id="btnConnectBleHrm" type="button">
                    📶 Подключить Bluetooth HRM
                  </button>
                  <button className="btn" id="btnSimulateHrm" type="button" style={{ fontSize: '11px' }}>
                    🫀 Тест / Симуляция биодатчика
                  </button>
                  <button className="btn" id="btnDisconnectHrm" type="button" style={{ display: 'none', borderColor: 'var(--red)', color: 'var(--red)' }}>
                    ✖ Отключить датчик
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Controls & Mode Selection */}
          <div className="breath-controls-sidebar">
            <div className="bc-group-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>1. Пресеты квантового дыхания:</span>
              <span id="breathSavedNotice" style={{ fontSize: '10px', color: 'var(--teal)', fontFamily: 'JetBrains Mono, monospace', opacity: 0.9 }}>
                💾 Память активна
              </span>
            </div>
            
            <div className="breath-modes-list" id="breathModesList">
              {/* Coherence */}
              <div className="bmode-card active" data-mode="coherence">
                <div className="bmode-header">
                  <span className="bmode-icon">🌊</span>
                  <span className="bmode-name">Квантовая Когерентность</span>
                  <span className="bmode-pill-tag">5.5 · 5.5s</span>
                </div>
                <div className="bmode-desc">
                  Идеальная синхронизация ритма сердца (ВСР 0.1 Гц) и тета-ритмов мозга.
                </div>
                <div className="bmode-tags">
                  <span className="btag">Вдох 5.5с</span>
                  <span className="btag">Выдох 5.5с</span>
                </div>
              </div>

              {/* Box Breathing */}
              <div className="bmode-card" data-mode="box">
                <div className="bmode-header">
                  <span className="bmode-icon">⏹️</span>
                  <span className="bmode-name">Квадратное Дыхание (Box)</span>
                  <span className="bmode-pill-tag">4-4-4-4s</span>
                </div>
                <div className="bmode-desc">
                  Техника спецназа и йогов для мгновенной фокусировки и устранения тревоги.
                </div>
                <div className="bmode-tags">
                  <span className="btag">Вдох 4с</span>
                  <span className="btag">Задержка 4с</span>
                  <span className="btag">Выдох 4с</span>
                  <span className="btag">Пауза 4с</span>
                </div>
              </div>

              {/* 4-7-8 Relax */}
              <div className="bmode-card" data-mode="relax">
                <div className="bmode-header">
                  <span className="bmode-icon">🧘</span>
                  <span className="bmode-name">Метод 4-7-8 (Глубокий Релакс)</span>
                  <span className="bmode-pill-tag">4-7-8s</span>
                </div>
                <div className="bmode-desc">
                  Мощное торможение симпатической системы, антистресс и подготовка ко сну.
                </div>
                <div className="bmode-tags">
                  <span className="btag">Вдох 4с</span>
                  <span className="btag">Задержка 7с</span>
                  <span className="btag">Выдох 8с</span>
                </div>
              </div>

              {/* Pranayama Energy */}
              <div className="bmode-card" data-mode="prana">
                <div className="bmode-header">
                  <span className="bmode-icon">⚡</span>
                  <span className="bmode-name">Праническая Волна</span>
                  <span className="bmode-pill-tag">4-2-4-2s</span>
                </div>
                <div className="bmode-desc">
                  Активация пранического столба, балансировка полушарий и тонус внимания.
                </div>
                <div className="bmode-tags">
                  <span className="btag">Вдох 4с</span>
                  <span className="btag">Задержка 2с</span>
                  <span className="btag">Выдох 4с</span>
                  <span className="btag">Пауза 2с</span>
                </div>
              </div>

              {/* Calm Vagus 4-2-6-2 */}
              <div className="bmode-card" data-mode="calm">
                <div className="bmode-header">
                  <span className="bmode-icon">🫁</span>
                  <span className="bmode-name">Вагус Антистресс</span>
                  <span className="bmode-pill-tag">4-2-6-2s</span>
                </div>
                <div className="bmode-desc">
                  Удлинённый выдох для стимуляции блуждающего нерва и снижения кортизола.
                </div>
                <div className="bmode-tags">
                  <span className="btag">Вдох 4с</span>
                  <span className="btag">Задержка 2с</span>
                  <span className="btag">Выдох 6с</span>
                  <span className="btag">Пауза 2с</span>
                </div>
              </div>

              {/* Energizer 2-1-2-1 */}
              <div className="bmode-card" data-mode="energize">
                <div className="bmode-header">
                  <span className="bmode-icon">🔥</span>
                  <span className="bmode-name">Квантовый Тонус (Пробуждение)</span>
                  <span className="bmode-pill-tag">2-1-2-1s</span>
                </div>
                <div className="bmode-desc">
                  Быстрая оксигенация мозга, снятие утренней сонливости и ментальный драйв.
                </div>
                <div className="bmode-tags">
                  <span className="btag">Вдох 2с</span>
                  <span className="btag">Задержка 1с</span>
                  <span className="btag">Выдох 2с</span>
                  <span className="btag">Пауза 1с</span>
                </div>
              </div>

              {/* Custom Preset */}
              <div className="bmode-card" data-mode="custom">
                <div className="bmode-header">
                  <span className="bmode-icon">⚙️</span>
                  <span className="bmode-name">Пользовательский Ритм</span>
                  <span className="bmode-pill-tag" id="customTotalTimeBadge">16s цикл</span>
                </div>
                <div className="bmode-desc">
                  Собственная настройка таймингов вдоха, задержек и выдоха.
                </div>
              </div>
            </div>

            {/* Custom Timers Adjustment Subpanel */}
            <div className="breath-custom-panel" id="breathCustomPanel" style={{ display: 'none' }}>
              <div className="bc-custom-title">Настройка фаз цикла (сек):</div>
              <div className="bc-sliders-grid">
                <div className="bc-slider-row">
                  <label>Вдох: <span id="valCustomInhale">4</span>с</label>
                  <input type="range" id="rangeCustomInhale" min="1" max="10" step="0.5" defaultValue="4" />
                </div>
                <div className="bc-slider-row">
                  <label>Задержка (вдох): <span id="valCustomHoldIn">4</span>с</label>
                  <input type="range" id="rangeCustomHoldIn" min="0" max="10" step="0.5" defaultValue="4" />
                </div>
                <div className="bc-slider-row">
                  <label>Выдох: <span id="valCustomExhale">4</span>с</label>
                  <input type="range" id="rangeCustomExhale" min="1" max="12" step="0.5" defaultValue="4" />
                </div>
                <div className="bc-slider-row">
                  <label>Задержка (выдох): <span id="valCustomHoldOut">4</span>с</label>
                  <input type="range" id="rangeCustomHoldOut" min="0" max="10" step="0.5" defaultValue="4" />
                </div>
              </div>
            </div>

            <div className="bc-group-title" style={{ marginTop: '16px' }}>2. Длительность практики:</div>
            <div className="breath-duration-chips" id="breathDurationChips">
              <button className="chip active" data-duration="1">1 мин</button>
              <button className="chip" data-duration="3">3 мин</button>
              <button className="chip" data-duration="5">5 мин</button>
              <button className="chip" data-duration="10">10 мин</button>
              <button className="chip" data-duration="999">∞ Свободно</button>
            </div>

            <div className="bc-group-title" style={{ marginTop: '16px' }}>3. Звуковое и тактильное сопровождение:</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--txt)', cursor: 'pointer' }}>
                  <input type="checkbox" id="breathSoundBell" defaultChecked />
                  <span>🔔 Поющие чаши (смена фаз)</span>
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--gold2)', cursor: 'pointer' }}>
                  <input type="checkbox" id="breathSoundDrone" defaultChecked />
                  <span style={{ fontWeight: 600 }}>🎵 Непрерывный вибро-тон Сольфеджио & Мозговых волн</span>
                </label>
              </div>

              {/* BRAINWAVE PRESETS LIBRARY & AUDIO OSCILLATOR PANEL */}
              <div className="breath-oscillator-panel" id="breathOscillatorPanel">
                <div className="bosc-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px' }}>🧠</span>
                    <div>
                      <div className="bosc-title">Библиотека частот & Аудио-осциллятор</div>
                      <div className="bosc-sub">Волны мозга (Delta, Theta, Alpha, Beta, Gamma) + Несущие тона Сольфеджио</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <button
                      type="button"
                      id="btnToggleOscAudio"
                      className="btn btn-sm gold"
                      title="Включить/выключить звук осциллятора"
                      style={{ fontSize: '11px', padding: '3px 8px' }}
                    >
                      🔊 Звук: Вкл
                    </button>
                    <button
                      type="button"
                      id="btnPauseOscAudio"
                      className="btn btn-sm"
                      title="Поставить звук на паузу"
                      style={{ fontSize: '11px', padding: '3px 8px' }}
                    >
                      ⏸ Пауза
                    </button>
                  </div>
                </div>

                {/* Active Waveform Visualizer & Badge */}
                <div className="bosc-active-status">
                  <div className="bosc-live-badge">
                    <span className="bosc-pulse-dot" id="boscPulseDot"></span>
                    <span id="boscStateName">🧘 Альфа (Alpha 10.0 Гц)</span>
                  </div>
                  <div className="bosc-specs" id="boscActiveSpecs">
                    Несущая: <b id="boscActiveCarrierVal">432 Гц</b> · Пульсация: <b id="boscActiveBeatVal">10.0 Гц</b>
                  </div>
                </div>

                {/* Brainwave State Presets Selector Cards */}
                <div className="bosc-category-title">🎯 Пресеты состояний мозга (Brainwaves):</div>
                <div className="brainwave-presets-grid" id="brainwavePresetsGrid">
                  {/* Delta */}
                  <div
                    className="bwave-card"
                    data-bwave="delta"
                    data-carrier="174"
                    data-beat="2.5"
                    data-label="Дельта (Delta 2.5 Гц)"
                    data-desc="Глубокое соматическое восстановление, клеточная регенерация и сон"
                  >
                    <div className="bwave-top">
                      <span className="bwave-symbol">🌙</span>
                      <span className="bwave-name">Дельта (Delta)</span>
                      <span className="bwave-hz">0.5–4 Гц</span>
                    </div>
                    <div className="bwave-goal">Глубокое исцеление, клеточная регенерация, фаза глубокого сна</div>
                    <div className="bwave-footer">Carrier: 174 Гц + 2.5 Гц pulse</div>
                  </div>

                  {/* Theta */}
                  <div
                    className="bwave-card"
                    data-bwave="theta"
                    data-carrier="528"
                    data-beat="6.0"
                    data-label="Тета (Theta 6.0 Гц)"
                    data-desc="Глубокая интуиция, доступ к подсознанию, Дзен-медитация и озарения"
                  >
                    <div className="bwave-top">
                      <span className="bwave-symbol">🌌</span>
                      <span className="bwave-name">Тета (Theta)</span>
                      <span className="bwave-hz">4–8 Гц</span>
                    </div>
                    <div className="bwave-goal">Глубокая интуиция, подсознание, осознанные сновидения, медитация</div>
                    <div className="bwave-footer">Carrier: 528 Гц + 6.0 Гц pulse</div>
                  </div>

                  {/* Alpha - default active */}
                  <div
                    className="bwave-card active"
                    data-bwave="alpha"
                    data-carrier="432"
                    data-beat="10.0"
                    data-label="Альфа (Alpha 10.0 Гц)"
                    data-desc="Квантовое состояние потока (Flow), спокойная ясность и снятие стресса"
                  >
                    <div className="bwave-top">
                      <span className="bwave-symbol">🧘</span>
                      <span className="bwave-name">Альфа (Alpha)</span>
                      <span className="bwave-hz">8–14 Гц</span>
                    </div>
                    <div className="bwave-goal">Состояние потока (Flow), спокойная ясность, гармония ума</div>
                    <div className="bwave-footer">Carrier: 432 Гц + 10.0 Гц pulse</div>
                  </div>

                  {/* Beta */}
                  <div
                    className="bwave-card"
                    data-bwave="beta"
                    data-carrier="639"
                    data-beat="18.0"
                    data-label="Бета (Beta 18.0 Гц)"
                    data-desc="Высокая концентрация, активная умственная деятельность и когнитивный фокус"
                  >
                    <div className="bwave-top">
                      <span className="bwave-symbol">⚡</span>
                      <span className="bwave-name">Бета (Beta)</span>
                      <span className="bwave-hz">14–30 Гц</span>
                    </div>
                    <div className="bwave-goal">Когнитивный фокус, быстрая концентрация, бодрость и продуктивность</div>
                    <div className="bwave-footer">Carrier: 639 Гц + 18.0 Гц pulse</div>
                  </div>

                  {/* Gamma */}
                  <div
                    className="bwave-card"
                    data-bwave="gamma"
                    data-carrier="963"
                    data-beat="40.0"
                    data-label="Гамма (Gamma 40.0 Гц)"
                    data-desc="Сверхсознание, квантовые инсайты, трансцендентная синхронизация полушарий"
                  >
                    <div className="bwave-top">
                      <span className="bwave-symbol">🔮</span>
                      <span className="bwave-name">Гамма (Gamma)</span>
                      <span className="bwave-hz">30–100 Гц</span>
                    </div>
                    <div className="bwave-goal">Сверхсознание, пиковые озарения, трансцендентная когерентность</div>
                    <div className="bwave-footer">Carrier: 963 Гц + 40.0 Гц pulse</div>
                  </div>

                  {/* Schumann Resonance */}
                  <div
                    className="bwave-card"
                    data-bwave="schumann"
                    data-carrier="432"
                    data-beat="7.83"
                    data-label="Шуман (7.83 Гц)"
                    data-desc="Биоритм планеты Земля, заземление, синхронизация с ноосферой"
                  >
                    <div className="bwave-top">
                      <span className="bwave-symbol">🌍</span>
                      <span className="bwave-name">Резонанс Шумана</span>
                      <span className="bwave-hz">7.83 Гц</span>
                    </div>
                    <div className="bwave-goal">Синхронизация с электромагнитным биоритмом Земли, заземление</div>
                    <div className="bwave-footer">Carrier: 432 Гц + 7.83 Гц pulse</div>
                  </div>
                </div>

                {/* Solfeggio Continuous Frequency Selector Chips */}
                <div className="bosc-category-title" style={{ marginTop: '10px' }}>
                  💎 Несущие частоты Сольфеджио (Carrier Hz):
                </div>
                <div className="breath-freq-chips" id="breathFreqChips" style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                  {[
                    { hz: 174, label: '174 Гц (Основа)' },
                    { hz: 285, label: '285 Гц (Регенерация)' },
                    { hz: 396, label: '396 Гц (Освобождение)' },
                    { hz: 417, label: '417 Гц (Трансформация)' },
                    { hz: 432, label: '432 Гц (Верди)' },
                    { hz: 528, label: '528 Гц (ДНК)' },
                    { hz: 639, label: '639 Гц (Связи)' },
                    { hz: 741, label: '741 Гц (Интуиция)' },
                    { hz: 852, label: '852 Гц (Ясность)' },
                    { hz: 963, label: '963 Гц (Свет)' },
                  ].map((f) => (
                    <button
                      key={f.hz}
                      type="button"
                      className={`chip bdrone-freq-btn ${f.hz === 432 ? 'active' : ''}`}
                      data-hz={f.hz}
                      style={{ fontSize: '11px', padding: '3px 7px' }}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Fine Tuning Controls for Audio Oscillator */}
                <div className="bosc-tuning-grid">
                  <div className="bosc-control-group">
                    <div className="bosc-cg-header">
                      <span>Базовая частота (Carrier):</span>
                      <span id="valOscCarrier" className="bosc-val-disp">432 Гц</span>
                    </div>
                    <input
                      type="range"
                      id="rangeOscCarrier"
                      min="100"
                      max="1000"
                      step="1"
                      defaultValue="432"
                      className="bosc-slider"
                    />
                  </div>

                  <div className="bosc-control-group">
                    <div className="bosc-cg-header">
                      <span>Вибрация мозговой волны (LFO Beat):</span>
                      <span id="valOscBeat" className="bosc-val-disp">10.0 Гц</span>
                    </div>
                    <input
                      type="range"
                      id="rangeOscBeat"
                      min="0"
                      max="50"
                      step="0.5"
                      defaultValue="10"
                      className="bosc-slider"
                    />
                  </div>

                  <div className="bosc-control-group" style={{ gridColumn: '1 / -1' }}>
                    <div className="bosc-cg-header">
                      <span>Громкость вибрационного поля:</span>
                      <span id="valOscVolume" className="bosc-val-disp">70%</span>
                    </div>
                    <input
                      type="range"
                      id="rangeOscVolume"
                      min="5"
                      max="100"
                      step="5"
                      defaultValue="70"
                      className="bosc-slider"
                    />
                  </div>
                </div>

                {/* Independent Play / Direct Meditation Trigger */}
                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  <button
                    type="button"
                    className="btn gold"
                    id="btnTestOscillator"
                    style={{ flex: 1, fontSize: '12px', padding: '8px 12px' }}
                  >
                    🔊 Запустить / Проверить резонанс
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', paddingTop: '2px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--gold2)', cursor: 'pointer' }}>
                  <input type="checkbox" id="breathVibrationFeedback" defaultChecked />
                  <span style={{ fontWeight: 600 }}>📳 Тактильная виброотдача (Vibration API)</span>
                </label>
                <button type="button" className="btn" id="btnTestVibration" style={{ fontSize: '10px', padding: '4px 10px', height: 'auto', lineHeight: '1.2' }}>
                  ⚡ Тест вибро
                </button>
              </div>
            </div>

            <div className="breath-actions-bar" style={{ marginTop: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button className="btn btn-primary" id="btnStartBreath" style={{ flex: '1 1 200px', padding: '14px 20px', fontSize: '13.5px', fontWeight: 700 }}>
                ▶ Начать практику дыхания
              </button>
              <button className="btn gold" id="btnOpenBreathModal" type="button" style={{ flex: '1 1 200px', padding: '14px 20px', fontSize: '13.5px', fontWeight: 700 }}>
                🌀 Полноэкранная Практика (Modal)
              </button>
              <button className="btn" id="btnStopBreath" style={{ display: 'none', borderColor: 'var(--gold)', color: 'var(--gold)' }}>
                ⏹ Завершить
              </button>
            </div>
          </div>
        </div>

        {/* Web Audio API Background Ambient Sound Generator & Rhythmic Breath Guidance */}
        <BreathingAmbientSoundLab />

        {/* Quantum Badges & Consistency Rewards System */}
        <BreathingQuantumBadges />

        {/* Breathing History: Total Minutes Practiced, Daily Streaks & Logs */}
        <BreathingHistory />
      </div>
    </section>
  );
};
