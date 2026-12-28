import React from 'react';

export const Modals: React.FC = () => {
  return (
    <>
      {/* Floating Action Buttons */}
      <button id="fabBreath" className="fab" title="Квантовое дыхание" aria-label="Квантовое дыхание">🫁</button>
      <button id="fabScroll" className="fab fab-up" title="Наверх" aria-label="Прокрутить наверх">▲</button>

      {/* Toasts */}
      <div id="toasts" aria-live="polite" role="region" aria-label="Уведомления"></div>

      {/* Modal: Switch Operator */}
      <div id="mdlSwitchUser" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="msuTitle" hidden>
        <div className="modal-panel">
          <div className="modal-head">
            <h3 id="msuTitle">👤 Сменить оператора</h3>
            <button className="iconbtn mdl-close" data-close="mdlSwitchUser" aria-label="Закрыть">✕</button>
          </div>
          <div className="modal-body">
            <p className="text-sm text-dim mb-4">
              Введите данные нового человека для мгновенного квантового перерасчёта всех 5 кодов, матрицы судьбы, Human Design и оберегов.
            </p>
            <form id="formSwitchUser" onSubmit={(e) => e.preventDefault()}>
              <label className="flab">
                <span>Имя и фамилия оператора</span>
                <input id="swName" type="text" placeholder="Например: Михаил Светлов" required />
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <label className="flab">
                  <span>Дата рождения</span>
                  <input id="swDob" type="date" required />
                </label>
                <label className="flab">
                  <span>Время рождения</span>
                  <input id="swBirthTime" type="time" defaultValue="12:00" />
                </label>
              </div>
              <label className="flab">
                <span>Город рождения</span>
                <input id="swBirthCity" type="text" placeholder="Например: Санкт-Петербург" />
              </label>
              <div className="flex gap-2 mt-4">
                <button type="submit" id="btnConfirmSwitchOp" className="btn gold" style={{ flex: 1 }}>
                  ⚛ Рассчитать для нового оператора
                </button>
                <button type="button" className="btn mdl-close" data-close="mdlSwitchUser">
                  Отмена
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Modal: Code Activation, Pulsing Stopwatch & Sacred Sound Practice */}
      <div id="mdlCodeActivation" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mcaTitle" hidden>
        <div className="modal-panel modal-lg mca-modal-custom">
          <div className="modal-head">
            <h3 id="mcaTitle">
              <span>🔮</span> Сакральная Практика & Активация Кода
            </h3>
            <button className="iconbtn mdl-close" data-close="mdlCodeActivation" aria-label="Закрыть">✕</button>
          </div>

          <div className="modal-body text-center" id="mcaBody">
            {/* Top Code Display Hero */}
            <div className="mca-hero-card">
              <div className="mca-badges-row">
                <span id="mcaCategoryBadge" className="badge">САКРАЛЬНАЯ МАТРИЦА</span>
                <span id="mcaFreqBadge" className="badge" style={{ borderColor: 'var(--cyan)', color: 'var(--cyan2)' }}>528 Гц · ДНК Резонанс</span>
              </div>

              <div className="mca-code-row">
                <div id="mcaCodeBadge" className="mca-code-display" title="Нажмите, чтобы скопировать">
                  ΞУД·4·8·60
                </div>
                <button id="mcaBtnCopyCode" className="btn btn-sm" title="Скопировать сакральный код">
                  📋 Скопировать
                </button>
              </div>

              <h4 id="mcaCodeTitle" className="mca-code-title">
                Код Абсолютной Удачи
              </h4>
            </div>

            {/* Main Interactive Stage: Pulsing Stopwatch & Sacred Visualizer */}
            <div className="mca-stage-grid">
              
              {/* Pulsing Visualizer Orb & Stopwatch */}
              <div className="mca-orb-container">
                <div className="mca-rings-bg"></div>
                <div className="mca-mandala-spin"></div>

                {/* Animated Pulsing Ring */}
                <div id="mcaBreathOrb" className="mca-breath-orb">
                  <div className="mca-orb-inner">
                    <div id="mcaBreathPhase" className="mca-phase-name">ВДОХ</div>
                    <div id="mcaBreathSec" className="mca-seconds-count">4</div>
                    <div id="mcaBreathHint" className="mca-phase-hint">Вдыхайте квантовый свет</div>
                  </div>
                </div>

                {/* Real-time Session Stopwatch & Cycle Trackers */}
                <div className="mca-metrics-bar">
                  <div className="mca-metric-item">
                    <span className="mca-m-lbl">Секундомер:</span>
                    <span id="mcaStopwatch" className="mca-m-val">00:00</span>
                  </div>
                  <div className="mca-metric-item">
                    <span className="mca-m-lbl">Циклов:</span>
                    <span id="mcaCycles" className="mca-m-val">0</span>
                  </div>
                  <div className="mca-metric-item">
                    <span className="mca-m-lbl">Когерентность:</span>
                    <span id="mcaCoherence" className="mca-m-val" style={{ color: 'var(--teal)' }}>98%</span>
                  </div>
                  <div className="mca-metric-item">
                    <span className="mca-m-lbl">Награда:</span>
                    <span id="mcaQuantaEarned" className="mca-m-val" style={{ color: 'var(--gold2)' }}>+0 ◈</span>
                  </div>
                </div>
              </div>

              {/* Sound Frequency Matrix & Practice Controls */}
              <div className="mca-controls-pane">
                
                {/* Frequency Matrix */}
                <div className="mca-sub-box">
                  <div className="mca-box-title">
                    <span>🔊 Частотная Звуковая Матрица</span>
                    <button id="mcaSoundToggle" className="btn btn-sm gold mca-sound-btn">
                      🔊 Звук включен
                    </button>
                  </div>
                  
                  <div className="mca-freq-chips" id="mcaFreqChips">
                    {[
                      { hz: 432, label: '432 Гц (Баланс)' },
                      { hz: 528, label: '528 Гц (ДНК)' },
                      { hz: 639, label: '639 Гц (Связи)' },
                      { hz: 741, label: '741 Гц (Интуиция)' },
                      { hz: 852, label: '852 Гц (Ясность)' },
                      { hz: 963, label: '963 Гц (Шишковидная)' },
                      { hz: 7.83, label: '7.83 Гц (Шуман)' },
                    ].map((f) => (
                      <button
                        key={f.hz}
                        type="button"
                        className="chip mca-freq-btn"
                        data-hz={f.hz}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Description & Spiritual Anchor */}
                <div className="mca-sub-box">
                  <div className="mca-box-title">
                    <span>📜 Сакральная Расшифровка</span>
                  </div>
                  <p id="mcaCodeDesc" className="mca-code-desc">
                    Удерживайте образ кода в межбровье во время задержки дыхания для закрепления волновой функции.
                  </p>
                </div>

                {/* Practice Action Buttons */}
                <div className="mca-action-buttons">
                  <button id="mcaBtnPause" className="btn" style={{ flex: 1 }}>
                    ⏸ Пауза
                  </button>
                  <button id="mcaBtnReset" className="btn" style={{ flex: 1 }}>
                    🔄 Сброс
                  </button>
                  <button id="btnDownloadCodeCard" className="btn gold" style={{ flex: 1.5 }}>
                    📥 Скачать HD карту
                  </button>
                </div>

                {/* Complete & Claim Reward Button */}
                <button id="mcaBtnComplete" className="btn gold mca-complete-btn">
                  ✦ Завершить практику и зафиксировать в Поле (+25 ◈)
                </button>

              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Modal: Smart Notifications */}
      <div id="mdlNotifications" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mnTitle" hidden>
        <div className="modal-panel">
          <div className="modal-head">
            <h3 id="mnTitle">🔔 Умные Квантовые Уведомления</h3>
            <button className="iconbtn mdl-close" data-close="mdlNotifications" aria-label="Закрыть">✕</button>
          </div>
          <div className="modal-body">
            <p className="text-xs text-mut mb-4">
              Мягкие напоминания для удержания высокой вибрации и биокогерентности. Без спама и навязчивости.
            </p>
            <div className="flex flex-col gap-3">
              <label className="flex items-center justify-between p-3 rounded border border-line bg-[#091524] cursor-pointer">
                <div>
                  <div className="text-sm font-semibold text-txt">🌅 Утреннее выравнивание (08:00)</div>
                  <div className="text-xs text-mut">Намерение дня и активация персонального кода</div>
                </div>
                <input type="checkbox" id="chkNotifMorning" defaultChecked className="accent-[#e8b45a] w-5 h-5" />
              </label>

              <label className="flex items-center justify-between p-3 rounded border border-line bg-[#091524] cursor-pointer">
                <div>
                  <div className="text-sm font-semibold text-txt">💨 Дневная перезагрузка (14:00)</div>
                  <div className="text-xs text-mut">2 минуты квантового дыхания 4-7-8</div>
                </div>
                <input type="checkbox" id="chkNotifBreath" defaultChecked className="accent-[#e8b45a] w-5 h-5" />
              </label>

              <label className="flex items-center justify-between p-3 rounded border border-line bg-[#091524] cursor-pointer">
                <div>
                  <div className="text-sm font-semibold text-txt">🌸 Вечерний сад благодарности (20:30)</div>
                  <div className="text-xs text-mut">Полив семени благодарности и фиксация доброго дела</div>
                </div>
                <input type="checkbox" id="chkNotifGratitude" defaultChecked className="accent-[#e8b45a] w-5 h-5" />
              </label>
            </div>

            <div className="flex gap-2 mt-5">
              <button id="btnEnableNotifications" className="btn gold text-xs" style={{ flex: 1 }}>
                ✓ Включить уведомления в браузере
              </button>
              <button id="btnTestNotif" className="btn text-xs">
                Тест 🔔
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: PWA Install */}
      <div id="mdlPwaInstall" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mpwaTitle" hidden>
        <div className="modal-panel">
          <div className="modal-head">
            <h3 id="mpwaTitle">📲 Установка Quantumbless</h3>
            <button className="iconbtn mdl-close" data-close="mdlPwaInstall" aria-label="Закрыть">✕</button>
          </div>
          <div className="modal-body text-xs leading-relaxed text-txt">
            <p className="mb-3">
              Quantumbless работает как автономное веб-приложение без установки из магазинов. Ваши данные хранятся локально.
            </p>
            <div className="p-3 mb-3 rounded border border-line bg-[#081525]">
              <strong className="text-gold block mb-1">📱 На iPhone (Safari):</strong>
              1. Нажмите кнопку <strong>«Поделиться»</strong> (квадрат со стрелкой вверх внизу экрана).<br />
              2. Прокрутите меню и выберите <strong>«На экран «Домой»» (Add to Home Screen)</strong>.<br />
              3. Нажмите <strong>«Добавить»</strong>.
            </div>
            <div className="p-3 mb-3 rounded border border-line bg-[#081525]">
              <strong className="text-cyan block mb-1">🤖 На Android (Chrome):</strong>
              1. Нажмите меню <strong>три точки (⋮)</strong> в верхнем правом углу.<br />
              2. Выберите <strong>«Установить приложение»</strong> или <strong>«Добавить на главный экран»</strong>.
            </div>
            <div className="p-3 rounded border border-line bg-[#081525]">
              <strong className="text-teal block mb-1">💻 На компьютере (Chrome / Edge / Safari):</strong>
              Нажмите иконку <strong>«Установить» (⊕)</strong> в правой части адресной строки браузера.
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Hotkeys */}
      <div id="mdlKeys" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mkTitle" hidden>
        <div className="modal-panel">
          <div className="modal-head">
            <h3 id="mkTitle">Горячие клавиши</h3>
            <button className="iconbtn mdl-close" data-close="mdlKeys" aria-label="Закрыть">✕</button>
          </div>
          <div className="modal-body">
            <div className="keys-list">
              <div className="key-row"><kbd>?</kbd> <span>Открыть эту справку</span></div>
              <div className="key-row"><kbd>M</kbd> <span>Вкл / выкл звук</span></div>
              <div className="key-row"><kbd>B</kbd> <span>Практика квантового дыхания</span></div>
              <div className="key-row"><kbd>R</kbd> <span>Запустить вычисление схемы</span></div>
              <div className="key-row"><kbd>H</kbd> <span>История запусков</span></div>
              <div className="key-row"><kbd>A</kbd> <span>Достижения оператора</span></div>
              <div className="key-row"><kbd>Esc</kbd> <span>Закрыть любое окно</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Tip */}
      <div id="mdlTip" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mtTitle" hidden>
        <div className="modal-panel">
          <div className="modal-head">
            <h3 id="mtTitle">Квантовая подсказка</h3>
            <button className="iconbtn mdl-close" data-close="mdlTip" aria-label="Закрыть">✕</button>
          </div>
          <div className="modal-body" id="mdlTipBody"></div>
        </div>
      </div>

      {/* Modal: Universal Quantum Breathing & Frequency Practice Modal */}
      <div id="mdlBreath" className="modal-backdrop modal-breath-backdrop" role="dialog" aria-modal="true" aria-labelledby="mbTitle" hidden>
        <div className="modal-panel modal-lg mca-modal-custom mca-breath-modal-panel">
          <div className="modal-head">
            <h3 id="mbTitle">
              <span>🌀</span> Квантовая Практика Осознанного Дыхания & Частотный Резонанс
            </h3>
            <button className="iconbtn mdl-close" data-close="mdlBreath" aria-label="Закрыть модальное окно">✕</button>
          </div>

          <div className="modal-body text-center" id="mbBody">
            {/* Top Practice Hero Info */}
            <div className="mca-hero-card">
              <div className="mca-badges-row">
                <span id="mbPresetBadge" className="badge">🌊 КВАНТОВАЯ КОГЕРЕНТНОСТЬ</span>
                <span id="mbFreqBadge" className="badge" style={{ borderColor: 'var(--cyan)', color: 'var(--cyan2)' }}>528 Гц · ДНК Резонанс</span>
                <span id="mbBrainwaveBadge" className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold2)' }}>🧘 Альфа-ритм (10 Гц)</span>
                <span id="mbDurationBadge" className="badge">⏱ 3 мин</span>
              </div>

              <h4 id="mbPracticeTitle" className="mca-code-title" style={{ marginTop: '6px', marginBottom: '2px' }}>
                Синхронизация Сердечно-Мозговой Когерентности
              </h4>
            </div>

            {/* Main Interactive Stage Grid */}
            <div className="mca-stage-grid">
              
              {/* Pulsing Visualizer Orb & Session Stopwatch */}
              <div className="mca-orb-container">
                <div className="mca-rings-bg"></div>
                <div className="mca-mandala-spin"></div>

                {/* Animated Pulsing Breath Orb with Glow and Live Timer inside */}
                <div id="modalBreathOrb" className="mca-breath-orb" role="status" aria-live="polite">
                  <div className="mca-orb-inner">
                    <div id="modalBreathPhase" className="mca-phase-name">ВДОХ</div>
                    <div id="modalBreathSec" className="mca-seconds-count">5.5</div>
                    <div id="modalBreathHint" className="mca-phase-hint">Вдыхайте квантовый свет через сердечный центр</div>
                  </div>
                </div>

                {/* Real-time Session Stopwatch & Trackers */}
                <div className="mca-metrics-bar">
                  <div className="mca-metric-item">
                    <span className="mca-m-lbl">Секундомер:</span>
                    <span id="modalBreathStopwatch" className="mca-m-val">00:00 / 03:00</span>
                  </div>
                  <div className="mca-metric-item">
                    <span className="mca-m-lbl">Циклов:</span>
                    <span id="modalBreathCycles" className="mca-m-val">0</span>
                  </div>
                  <div className="mca-metric-item">
                    <span className="mca-m-lbl">Когерентность:</span>
                    <span id="modalBreathCoherence" className="mca-m-val" style={{ color: 'var(--teal)' }}>100%</span>
                  </div>
                  <div className="mca-metric-item">
                    <span className="mca-m-lbl">Награда:</span>
                    <span id="modalBreathQuantaEarned" className="mca-m-val" style={{ color: 'var(--gold2)' }}>+0 ◈</span>
                  </div>
                </div>
              </div>

              {/* Controls & High-Contrast Frequency Matrix Sidebar */}
              <div className="mca-controls-pane">
                
                {/* HIGH-CONTRAST MASTER CONTROL PANEL */}
                <div className="mca-sub-box mca-control-panel-hc" role="region" aria-label="Панель управления генератором частот">
                  <div className="mca-box-title hc-panel-header">
                    <div className="hc-title-left">
                      <span className="hc-title-icon">🎛️</span>
                      <span className="hc-title-text">ПАНЕЛЬ УПРАВЛЕНИЯ ОСЦИЛЛЯТОРОМ</span>
                    </div>
                    {/* Live Status Indicator */}
                    <div id="mbOscLiveBadge" className="bosc-live-badge hc-live-badge">
                      <span id="mbOscDot" className="bosc-pulse-dot"></span>
                      <span id="mbOscStatusText">АКТИВЕН</span>
                    </div>
                  </div>

                  {/* Rapid Oscillator Power, Playback & Vibration Switches */}
                  <div className="hc-rapid-switches-grid">
                    <button
                      id="btnModalBreathSoundToggle"
                      type="button"
                      className="btn btn-sm gold hc-btn-toggle"
                      aria-label="Включить или выключить генератор звуковых частот"
                    >
                      <span className="hc-btn-icon">🔊</span>
                      <span id="mbSoundToggleText">Осциллятор: ВКЛ</span>
                    </button>
                    <button
                      id="btnModalBreathAudioPause"
                      type="button"
                      className="btn btn-sm hc-btn-pause"
                      title="Поставить звук осциллятора на паузу"
                      aria-label="Пауза звука"
                    >
                      <span className="hc-btn-icon">⏸</span>
                      <span id="mbAudioPauseText">Пауза аудио</span>
                    </button>
                    <button
                      id="btnModalBreathVibToggle"
                      type="button"
                      className="btn btn-sm hc-btn-vib active"
                      title="Физический вибро-резонанс (Navigator.vibrate)"
                      aria-label="Включить или выключить тактильный вибро-резонанс"
                    >
                      <span className="hc-btn-icon">📳</span>
                      <span id="mbVibToggleText">Вибро-резонанс: ВКЛ</span>
                    </button>
                  </div>

                  {/* Physical Vibration Resonance Mode Status */}
                  <div className="hc-vib-status-card" id="mbVibStatusCard">
                    <div className="hc-vib-status-left">
                      <span className="hc-vib-wave-icon">〰️</span>
                      <div className="hc-vib-info">
                        <div className="hc-vib-title">Тактильный Вибро-Пульс (Haptic)</div>
                        <div className="hc-vib-desc" id="mbVibPatternDesc">
                          Синхронизирован с 528 Гц & Альфа 10 Гц
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      id="btnModalBreathTestVib"
                      className="chip hc-test-vib-btn"
                      title="Протестировать физический вибро-импульс текущей частоты"
                      aria-label="Тест вибро-импульса"
                    >
                      Тест 📳
                    </button>
                  </div>

                  {/* Master Volume Slider & High-Contrast Readout */}
                  <div className="hc-volume-section">
                    <div className="hc-volume-header">
                      <label htmlFor="mbVolumeSlider" className="hc-vol-label">
                        <span className="hc-vol-icon">🎚️</span> Мастер-громкость резонатора:
                      </label>
                      <span id="mbVolumeVal" className="hc-vol-badge" aria-live="polite">75%</span>
                    </div>
                    <div className="hc-slider-wrapper">
                      <input
                        id="mbVolumeSlider"
                        type="range"
                        min="0"
                        max="100"
                        defaultValue="75"
                        className="hc-vol-slider"
                        aria-label="Регулятор громкости частотного генератора"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={75}
                      />
                    </div>
                    {/* Quick Volume Preset Chips */}
                    <div className="hc-vol-presets" role="group" aria-label="Быстрый выбор громкости">
                      <button type="button" className="chip hc-vol-preset-btn" data-vol="0" aria-label="Отключить звук">🔇 0% Mute</button>
                      <button type="button" className="chip hc-vol-preset-btn" data-vol="30" aria-label="Установить громкость 30 процентов">🔉 30%</button>
                      <button type="button" className="chip hc-vol-preset-btn active" data-vol="75" aria-label="Установить громкость 75 процентов">🔊 75%</button>
                      <button type="button" className="chip hc-vol-preset-btn" data-vol="100" aria-label="Установить громкость 100 процентов">⚡ 100%</button>
                    </div>
                  </div>

                  {/* Brainwave state buttons */}
                  <div className="hc-sub-heading">
                    <span>🧠 Пульсация мозговых волн (LFO Beat):</span>
                  </div>
                  <div className="breath-freq-chips" id="modalBreathBrainwaveChips" role="group" aria-label="Выбор модуляции ритмов мозга">
                    {[
                      { id: 'alpha', label: '🧘 Альфа 10 Гц', beat: 10 },
                      { id: 'theta', label: '🌌 Тета 6 Гц', beat: 6 },
                      { id: 'delta', label: '🌙 Дельта 2.5 Гц', beat: 2.5 },
                      { id: 'schumann', label: '🌍 Шуман 7.83 Гц', beat: 7.83 },
                      { id: 'beta', label: '⚡ Бета 18 Гц', beat: 18 },
                      { id: 'gamma', label: '🔮 Гамма 40 Гц', beat: 40 },
                      { id: 'pure', label: '💎 Чистый тон (0 Гц)', beat: 0 },
                    ].map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        className={`chip modal-bwave-btn hc-chip-bwave ${b.id === 'alpha' ? 'active' : ''}`}
                        data-beat={b.beat}
                        aria-label={`Активировать ${b.label}`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>

                  {/* Solfeggio Carrier Frequency chips */}
                  <div className="hc-sub-heading" style={{ marginTop: '8px' }}>
                    <span>🎵 Несущая частота Сольфеджио (Carrier):</span>
                  </div>
                  <div className="mca-freq-chips hc-freq-grid" id="modalBreathFreqChips" role="group" aria-label="Выбор несущей частоты Сольфеджио">
                    {[
                      { hz: 174, label: '174 Гц', note: 'База' },
                      { hz: 285, label: '285 Гц', note: 'Ткани' },
                      { hz: 396, label: '396 Гц', note: 'Страх' },
                      { hz: 417, label: '417 Гц', note: 'Транс' },
                      { hz: 432, label: '432 Гц', note: 'Космос' },
                      { hz: 528, label: '528 Гц', note: 'ДНК' },
                      { hz: 639, label: '639 Гц', note: 'Сердце' },
                      { hz: 741, label: '741 Гц', note: 'Интуиция' },
                      { hz: 852, label: '852 Гц', note: 'Дух' },
                      { hz: 963, label: '963 Гц', note: 'Свет' },
                    ].map((f) => (
                      <button
                        key={f.hz}
                        type="button"
                        className={`chip modal-freq-btn hc-chip-freq ${f.hz === 528 ? 'active' : ''}`}
                        data-hz={f.hz}
                        aria-label={`Выбрать частоту ${f.hz} Герц`}
                      >
                        <span className="hc-freq-val">{f.label}</span>
                        <span className="hc-freq-sub">{f.note}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Breath Presets Selection in Modal */}
                <div className="mca-sub-box">
                  <div className="mca-box-title">
                    <span>🫁 Пресеты квантового дыхания</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }} id="modalBreathPresetsGrid">
                    {[
                      { id: 'coherence', name: '🌊 Когерентность', sub: '5.5s · 5.5s' },
                      { id: 'box', name: '⏹️ Квадрат (Box)', sub: '4-4-4-4s' },
                      { id: 'relax', name: '🧘 Метод 4-7-8', sub: '4-7-8s релакс' },
                      { id: 'prana', name: '⚡ Праническая', sub: '4-2-4-2s' },
                      { id: 'calm', name: '🫁 Вагус Антистресс', sub: '4-2-6-2s' },
                      { id: 'energize', name: '🔥 Квантовый Тонус', sub: '2-1-2-1s' },
                    ].map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`chip modal-preset-btn ${p.id === 'coherence' ? 'active' : ''}`}
                        data-preset={p.id}
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', padding: '6px 8px', borderRadius: '6px', textAlign: 'left' }}
                      >
                        <span style={{ fontWeight: 700, fontSize: '11px' }}>{p.name}</span>
                        <span style={{ fontSize: '9px', opacity: 0.75, fontFamily: 'var(--font-mono)' }}>{p.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Duration Chips in Modal */}
                <div className="mca-sub-box">
                  <div className="mca-box-title">
                    <span>⏱ Длительность практики</span>
                  </div>
                  <div className="breath-duration-chips" id="modalBreathDurationChips" style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    <button className="chip" data-duration="1" style={{ fontSize: '11px', padding: '3px 8px' }}>1 мин</button>
                    <button className="chip active" data-duration="3" style={{ fontSize: '11px', padding: '3px 8px' }}>3 мин</button>
                    <button className="chip" data-duration="5" style={{ fontSize: '11px', padding: '3px 8px' }}>5 мин</button>
                    <button className="chip" data-duration="10" style={{ fontSize: '11px', padding: '3px 8px' }}>10 мин</button>
                    <button className="chip" data-duration="999" style={{ fontSize: '11px', padding: '3px 8px' }}>∞ Свободно</button>
                  </div>
                </div>

                {/* Practice Action Buttons */}
                <div className="mca-action-buttons hc-action-buttons">
                  <button id="modalBreathBtnPause" className="btn gold hc-action-btn" aria-label="Пауза или возобновление практики">
                    ⏸ Пауза практики
                  </button>
                  <button id="modalBreathBtnReset" className="btn hc-action-btn" aria-label="Сброс таймера и циклов">
                    🔄 Сброс
                  </button>
                </div>

                {/* Complete & Claim Reward Button */}
                <button id="modalBreathBtnComplete" className="btn gold mca-complete-btn hc-complete-btn" aria-label="Завершить практику и начислить кванты">
                  ✦ Завершить практику и зафиксировать в Поле (+25 ◈)
                </button>

              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Modal: How it works */}
      <div id="mdlHow" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mhTitle" hidden>
        <div className="modal-panel modal-lg">
          <div className="modal-head">
            <h3 id="mhTitle">Как устроен Quantumbless</h3>
            <button className="iconbtn mdl-close" data-close="mdlHow" aria-label="Закрыть">✕</button>
          </div>
          <div className="modal-body" id="mdlHowBody">
            <p><strong>Quantumbless v5.3</strong> — это передовая квантово-символическая платформа, объединяющая математику квантовых вычислений, сакральную геометрию, резонансные частоты Сольфеджио и методы глубинного самопознания.</p>
            <br />
            <h4>1. Архитектура вычислений:</h4>
            <p>Вычисления моделируют поведение матрицы суперпозиции и квантовой запутанности на базе Heavy-Hex архитектуры (более 4 433 виртуальных кубитов в симуляторе). Ваши личные параметры (имя и дата рождения) преобразуются в начальный фазовый вектор состояния.</p>
            <br />
            <h4>2. Абсолютная безопасность и приватность:</h4>
            <p>Персональные данные оператора надёжно защищены 256-битным шифрованием. Вычисления выполняются в реальном времени с поддержкой мгновенной синхронизации.</p>
            <br />
            <h4>3. Прозрачная модель & 20% партнёрская программа:</h4>
            <p>
              Подписка <strong>Quantumbless Pro</strong> стоит <strong>777 ₽ в месяц</strong>. При регистрации каждому оператору предоставляется <strong>3 дня бесплатного пробного периода</strong>.
              Каждый участник получает персональную реферальную ссылку. За каждого приглашённого человека, оплатившего подписку, начисляется <strong>20% (155,40 ₽) ежемесячно</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Modal: Terms & Offer */}
      <div id="mdlTerms" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mtermsTitle" hidden>
        <div className="modal-panel modal-lg" style={{ maxHeight: '85vh', display: 'flex', flexDirection: 'column' }}>
          <div className="modal-head">
            <h3 id="mtermsTitle">📜 Пользовательское соглашение и Публичная оферта</h3>
            <button className="iconbtn mdl-close" data-close="mdlTerms" aria-label="Закрыть">✕</button>
          </div>
          <div className="modal-body text-xs leading-relaxed text-txt" style={{ overflowY: 'auto', paddingRight: '8px' }}>
            <h4 className="text-gold font-bold mb-2">1. ОБЩИЕ ПОЛОЖЕНИЯ</h4>
            <p className="mb-3">
              Настоящий документ является официальным предложением (публичной офертой) сервиса Quantumbless на предоставление доступа к программному комплексу квантового анализа, генерации сакральных кодов и резонансных аудио-матриц.
            </p>

            <h4 className="text-gold font-bold mb-2">2. ТАРИФЫ И ПРОБНЫЙ ПЕРИОД (TRIAL)</h4>
            <p className="mb-3">
              2.1. Каждому новому Пользователю при первичной регистрации предоставляется <strong>3 (три) календарных дня ознакомительного бесплатного доступа (Trial)</strong>.<br />
              2.2. Стоимость регулярной подписки Quantumbless Pro составляет <strong>777 (семьсот семьдесят семь) рублей в месяц</strong>.<br />
              2.3. Оплата производится посредством электронного интернет-эквайринга (банковские карты, СБП, Mir Pay, Т-Pay).
            </p>

            <h4 className="text-gold font-bold mb-2">3. РЕФЕРАЛЬНАЯ (ПАРТНЁРСКАЯ) ПРОГРАММА</h4>
            <p className="mb-3">
              3.1. Каждый зарегистрированный Пользователь получает уникальную реферальную ссылку.<br />
              3.2. За каждого привлечённого Пользователя, совершившего оплату подписки, Рефереру начисляется вознаграждение в размере <strong>20% от суммы платежа (155,40 ₽ с каждой ежемесячной оплаты)</strong>.<br />
              3.3. Начисления производятся автоматически на баланс личного кабинета с возможностью вывода на банковскую карту или по СБП.
            </p>

            <h4 className="text-gold font-bold mb-2">4. ОТМЕНА ПОДПИСКИ И ВОЗВРАТ</h4>
            <p className="mb-3">
              Пользователь вправе в любой момент отказаться от автоматического продления подписки в личном кабинете.
            </p>
          </div>
        </div>
      </div>

      {/* Modal: Wisdom of the Day */}
      <div id="mdlWisdom" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mwTitle" hidden>
        <div className="modal-panel">
          <div className="modal-head">
            <h3 id="mwTitle">Послание поля на сегодня</h3>
            <button className="iconbtn mdl-close" data-close="mdlWisdom" aria-label="Закрыть">✕</button>
          </div>
          <div className="modal-body text-center" id="mdlWisdomBody"></div>
        </div>
      </div>

      {/* Modal: Sacred Amulet & Yantra Meditation with Continuous Vibrating Resonance */}
      <div id="mdlAmuletMeditation" className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mamTitle" hidden>
        <div className="modal-panel modal-lg mca-modal-custom">
          <div className="modal-head">
            <h3 id="mamTitle">
              <span id="mamIcon">🔯</span> <span id="mamAmuletName">Шри Янтра · Сакральная Медитация & Резонанс</span>
            </h3>
            <button className="iconbtn mdl-close" data-close="mdlAmuletMeditation" aria-label="Закрыть">✕</button>
          </div>

          <div className="modal-body text-center">
            {/* Top Amulet Hero */}
            <div className="mca-hero-card">
              <div className="mca-badges-row">
                <span id="mamCategoryBadge" className="badge">САКРАЛЬНАЯ ГЕОМЕТРИЯ</span>
                <span id="mamFreqBadge" className="badge" style={{ borderColor: 'var(--cyan)', color: 'var(--cyan2)' }}>
                  528 Гц · Непрерывный резонанс
                </span>
                <span id="mamWaveStateBadge" className="badge" style={{ borderColor: 'var(--gold)', color: 'var(--gold2)' }}>
                  🧘 Альфа (10.0 Гц)
                </span>
              </div>

              <div id="mamMantraText" className="mam-mantra-highlight">
                «ОМ ШРИМ ХРИМ КЛИМ ГЛАУМ ГАМ ГАНАПАТАЕ»
              </div>
            </div>

            {/* Main Interactive Stage */}
            <div className="mca-stage-grid">
              {/* Rotating Sacred Mandala Visualizer & Stopwatch */}
              <div className="mca-orb-container">
                <div className="mca-rings-bg"></div>
                <div className="mam-mandala-wrapper" id="mamMandalaWrapper">
                  <div className="mam-spinning-mandala" id="mamSpinningMandala"></div>
                </div>

                {/* Animated Pulsing Ring */}
                <div id="mamBreathOrb" className="mca-breath-orb">
                  <div className="mca-orb-inner">
                    <div id="mamBreathPhase" className="mca-phase-name">ВДОХ</div>
                    <div id="mamBreathSec" className="mca-seconds-count">4</div>
                    <div id="mamBreathHint" className="mca-phase-hint">Синхронизация с сакральным полем</div>
                  </div>
                </div>

                {/* Real-time Session Stopwatch & Trackers */}
                <div className="mca-metrics-bar">
                  <div className="mca-metric-item">
                    <span className="mca-m-lbl">Секундомер:</span>
                    <span id="mamStopwatch" className="mca-m-val">00:00</span>
                  </div>
                  <div className="mca-metric-item">
                    <span className="mca-m-lbl">Циклов:</span>
                    <span id="mamCycles" className="mca-m-val">0</span>
                  </div>
                  <div className="mca-metric-item">
                    <span className="mca-m-lbl">Когерентность:</span>
                    <span id="mamCoherence" className="mca-m-val" style={{ color: 'var(--teal)' }}>100%</span>
                  </div>
                  <div className="mca-metric-item">
                    <span className="mca-m-lbl">Награда:</span>
                    <span id="mamQuantaEarned" className="mca-m-val" style={{ color: 'var(--gold2)' }}>+0 ◈</span>
                  </div>
                </div>
              </div>

              {/* Sound Frequency Matrix & Practice Controls */}
              <div className="mca-controls-pane">
                {/* Frequency Matrix */}
                <div className="mca-sub-box">
                  <div className="mca-box-title">
                    <span>🔊 Непрерывный вибро-тон оберега</span>
                    <button id="mamSoundToggle" className="btn btn-sm gold mca-sound-btn">
                      🔊 Звук включен
                    </button>
                  </div>

                  {/* Brainwave state buttons */}
                  <div style={{ fontSize: '10.5px', color: 'var(--dim)', margin: '4px 0 6px', textAlign: 'left' }}>
                    Пульсация мозговых волн:
                  </div>
                  <div className="breath-freq-chips" id="mamBrainwaveChips" style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginBottom: '8px' }}>
                    {[
                      { id: 'alpha', label: '🧘 Альфа 10 Гц', beat: 10 },
                      { id: 'theta', label: '🌌 Тета 6 Гц', beat: 6 },
                      { id: 'delta', label: '🌙 Дельта 2.5 Гц', beat: 2.5 },
                      { id: 'gamma', label: '🔮 Гамма 40 Гц', beat: 40 },
                      { id: 'schumann', label: '🌍 Шуман 7.83 Гц', beat: 7.83 },
                      { id: 'pure', label: '💎 Чистый тон', beat: 0 },
                    ].map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        className={`chip mam-bwave-btn ${b.id === 'alpha' ? 'active' : ''}`}
                        data-beat={b.beat}
                        style={{ fontSize: '10px', padding: '2px 7px' }}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>

                  {/* Carrier Frequency chips */}
                  <div style={{ fontSize: '10.5px', color: 'var(--dim)', margin: '4px 0 6px', textAlign: 'left' }}>
                    Несущая частота Сольфеджио:
                  </div>
                  <div className="mca-freq-chips" id="mamFreqChips">
                    {[
                      { hz: 174, label: '174 Гц' },
                      { hz: 285, label: '285 Гц' },
                      { hz: 396, label: '396 Гц' },
                      { hz: 417, label: '417 Гц' },
                      { hz: 432, label: '432 Гц' },
                      { hz: 528, label: '528 Гц' },
                      { hz: 639, label: '639 Гц' },
                      { hz: 741, label: '741 Гц' },
                      { hz: 852, label: '852 Гц' },
                      { hz: 963, label: '963 Гц' },
                      { hz: 999, label: '999 Гц' },
                    ].map((f) => (
                      <button
                        key={f.hz}
                        type="button"
                        className="chip mam-freq-btn"
                        data-hz={f.hz}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Description & Spiritual Anchor */}
                <div className="mca-sub-box">
                  <div className="mca-box-title">
                    <span>📜 Значение & Настройка</span>
                  </div>
                  <p id="mamAmuletDesc" className="mca-code-desc">
                    Концентрируйтесь на центральной точке янтры (бинду). Позвольте звуковой вибрации гармонизировать клеточную структуру тела.
                  </p>
                </div>

                {/* Practice Action Buttons */}
                <div className="mca-action-buttons">
                  <button id="mamBtnPause" className="btn" style={{ flex: 1 }}>
                    ⏸ Пауза
                  </button>
                  <button id="mamBtnReset" className="btn" style={{ flex: 1 }}>
                    🔄 Сброс
                  </button>
                  <button id="mamBtnDownload8K" className="btn gold" style={{ flex: 1.5 }}>
                    📥 Скачать 8K HD
                  </button>
                </div>

                {/* Complete & Claim Reward Button */}
                <button id="mamBtnComplete" className="btn gold mca-complete-btn">
                  ✦ Завершить медитацию на оберег (+25 ◈)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
