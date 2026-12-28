// Quantumbless v5.4 - Systems Initializer, Sacred Geometry 8K & Breathing Practices
import { engine } from './quantumbless';
import {
  SACRED_AMULETS,
  drawSacredGeometry,
  downloadAmulet8K,
  downloadAmuletSVG,
  downloadCodesPassport,
  downloadPhiSpiral8K,
  downloadSingleCodeCard
} from './sacredGeometry';

export function initQuantumApp() {
  initAdaptiveThemeSwitcher();
  initBackgroundCanvas();
  initClockAndTicker();
  initTopbarButtons();
  initQuantumTooltips();
  initCryostat();
  initCloudQpu();
  initCircuitSandbox();
  initBlochSphere();
  initTelemetryLog();
  initTerminalFlow();
  initBreathingEngine();
  initCodesAndDeeds();
  initCalendar();
  initAffirmationsAndAmulets();
  initMatrixOfDestiny();
  initMirrorRadar();
  initOracleIChing();
  initChakrasAndCompat();
  initStarsAndCapsule();
  initResonatorsAndField();
  initMoonAndWheel();
  initBioCompassAndGarden();
  initModalsAndFabs();
  initRailNavigation();
  initRevealObserver();

  // Initial UI refresh
  engine.updateQuantaUI();
  engine.updateAchievementsUI();
  if (engine.state.name && engine.state.dob) {
    const opChip = document.getElementById('opChip');
    const opName = document.getElementById('opName');
    if (opChip && opName) {
      opChip.hidden = false;
      opName.innerText = engine.state.name;
    }
  }
}

// GLOBAL HAPTIC & BRAINWAVE UTILITIES
export function triggerVibration(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch (_) {}
  }
}

/**
 * Calculates physical vibration patterns pulsing in harmony with the Solfeggio oscillator frequency and brainwave rhythm
 */
export function getFrequencyHarmonicVibrationPattern(hz: number, beatHz: number = 10): number[] {
  let basePattern: number[] = [];

  switch (hz) {
    case 174: // Foundation & Security (Root 3)
      basePattern = [40, 50, 40, 50, 60];
      break;
    case 285: // Quantum Cognition & Cellular Regeneration (Root 6)
      basePattern = [30, 35, 30, 35, 30, 35, 55];
      break;
    case 396: // Liberation from Fear & Guilt (Root 9)
      basePattern = [35, 30, 35, 30, 75];
      break;
    case 417: // Undoing Situations & Transformation (Root 3)
      basePattern = [50, 40, 30, 40, 65];
      break;
    case 432: // Cosmic Tuning & Sacred Geometry (Root 9)
      basePattern = [45, 30, 45, 30, 45, 30, 85];
      break;
    case 528: // DNA Repair & Quantum Transformation (Root 6)
      basePattern = [55, 30, 55, 30, 55, 45, 95];
      break;
    case 639: // Heart Resonance & Harmony (Root 9)
      basePattern = [40, 25, 65, 25, 40, 25, 80];
      break;
    case 741: // Intuition & Cellular Awakening (Root 3)
      basePattern = [60, 35, 35, 35, 65];
      break;
    case 852: // Spiritual Clarity & Third Eye (Root 6)
      basePattern = [70, 30, 70, 30, 85];
      break;
    case 963: // Pineal Awakening & Crown Oneness (Root 9)
      basePattern = [75, 25, 75, 25, 75, 45, 105];
      break;
    default:
      basePattern = [45, 40, 45];
      break;
  }

  // Modulate based on brainwave rhythm (LFO)
  if (beatHz > 0) {
    if (Math.abs(beatHz - 7.83) <= 0.3) {
      // Schumann resonance earth cadence
      return [35, 85, 45, 85, 65];
    } else if (beatHz <= 4) {
      // Delta: deep sustained heavy pulse
      return [85, 110, 95];
    } else if (beatHz <= 8) {
      // Theta: rhythmic wave
      return [50, 55, 50, 55, 75];
    } else if (beatHz <= 14) {
      // Alpha: coherent golden ratio pulse
      return basePattern;
    } else if (beatHz <= 30) {
      // Beta: crisp micro-staccato pulse
      return [20, 25, 20, 25, 20, 25, 40];
    } else {
      // Gamma: high-frequency vibration shimmer
      return [15, 15, 15, 15, 15, 15, 15, 15, 35];
    }
  }

  return basePattern;
}

/**
 * Calculates phase-specific breathing haptic pulse patterns
 */
export function getPhaseBreathHapticPattern(phaseName: string, hz: number): number[] {
  const norm = phaseName.toUpperCase();
  if (norm.includes('ВДОХ') || norm.includes('IN')) {
    // Rising expansion pulse
    return [30, 40, 45, 40, 70];
  } else if (norm.includes('ЗАДЕРЖК') || norm.includes('HOLD')) {
    // Centered heartbeat pulse
    return [45, 130, 45];
  } else if (norm.includes('ВЫДОХ') || norm.includes('OUT')) {
    // Grounding release descent
    return [70, 35, 50, 35, 25];
  } else {
    // Stillness / Rest
    return [25, 140, 25];
  }
}

export function getBrainwaveLabel(beat: number): string {
  if (beat === 0) return 'Чистый тон';
  if (beat <= 4) return 'Дельта-ритм (Глубокий транс / Сон)';
  if (beat <= 8 && Math.abs(beat - 7.83) > 0.3) return 'Тета-ритм (Интуиция & Исцеление)';
  if (Math.abs(beat - 7.83) <= 0.3) return 'Резонанс Шумана (7.83 Гц · Биосфера)';
  if (beat <= 14) return 'Альфа-ритм (Спокойная концентрация)';
  if (beat <= 30) return 'Бета-ритм (Активность & Фокус)';
  return 'Гамма-ритм (Пик озарения & Сверхсознание)';
}

// 1. STARFIELD & QUANTUM WAVE BACKGROUND
function initBackgroundCanvas() {
  const canvas = document.getElementById('bg') as HTMLCanvasElement | null;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const stars: Array<{ x: number; y: number; r: number; alpha: number; speed: number; phase: number }> = [];
  for (let i = 0; i < 160; i++) {
    stars.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.7 + 0.3,
      speed: Math.random() * 0.002 + 0.001,
      phase: Math.random() * Math.PI * 2
    });
  }

  let mouseX = w / 2;
  let mouseY = h / 2;
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  let t = 0;
  function render() {
    t += 0.015;
    ctx!.clearRect(0, 0, w, h);

    const curTheme = document.documentElement.getAttribute('data-theme') || 'void';

    // Wave interference grid styled by theme
    if (curTheme === 'dawn') {
      ctx!.strokeStyle = 'rgba(244, 162, 97, 0.032)';
    } else if (curTheme === 'zenith') {
      ctx!.strokeStyle = 'rgba(0, 212, 255, 0.035)';
    } else {
      ctx!.strokeStyle = 'rgba(92, 214, 232, 0.025)';
    }

    ctx!.lineWidth = 1;
    for (let y = 0; y < h; y += 60) {
      ctx!.beginPath();
      for (let x = 0; x < w; x += 20) {
        const dy = Math.sin(x * 0.006 + t) * 12 + Math.cos((x + y) * 0.004 + t * 0.5) * 8;
        if (x === 0) ctx!.moveTo(x, y + dy);
        else ctx!.lineTo(x, y + dy);
      }
      ctx!.stroke();
    }

    // Stars & Qubit nodes tinted by active atmospheric mode
    stars.forEach((s, idx) => {
      s.phase += s.speed;
      const curAlpha = s.alpha * (0.5 + 0.5 * Math.sin(s.phase));

      if (curTheme === 'dawn') {
        ctx!.fillStyle = idx % 2 === 0 ? `rgba(244, 162, 97, ${curAlpha})` : `rgba(199, 125, 255, ${curAlpha * 0.9})`;
      } else if (curTheme === 'zenith') {
        ctx!.fillStyle = idx % 2 === 0 ? `rgba(255, 183, 3, ${curAlpha})` : `rgba(0, 212, 255, ${curAlpha})`;
      } else {
        ctx!.fillStyle = idx % 3 === 0 ? `rgba(232, 180, 90, ${curAlpha})` : `rgba(92, 214, 232, ${curAlpha * 0.85})`;
      }

      ctx!.beginPath();
      ctx!.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx!.fill();
    });

    requestAnimationFrame(render);
  }
  render();
}

// 2. CLOCK, UPTIME & TICKER
function initClockAndTicker() {
  const clockEl = document.getElementById('clock');
  const upEl = document.getElementById('up');
  const tickerIn = document.getElementById('tickerIn');
  const startTime = Date.now();

  setInterval(() => {
    const now = new Date();
    if (clockEl) clockEl.innerText = now.toTimeString().split(' ')[0];
    if (upEl) {
      const diff = Math.floor((Date.now() - startTime) / 1000);
      const hh = String(Math.floor(diff / 3600)).padStart(2, '0');
      const mm = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
      const ss = String(diff % 60).padStart(2, '0');
      upEl.innerText = `${hh}:${mm}:${ss}`;
    }
  }, 1000);

  if (tickerIn) {
    const news = [
      '⚛ QPU Kookaburra 4 158Q: когерентность 100%',
      '✦ Ноосферное поле Земли: резонанс Шумана 7.83 Гц',
      '◈ Криостат 12 мК: сверхпроводимость подтверждена',
      '★ Золотое сечение φ = 1.618033: гармония активирована',
      '🕊️ Доброе дело дня: +10 квантов блага'
    ];
    tickerIn.innerHTML = news.map((n) => `<span>${n}</span>`).join(' &nbsp; ··· &nbsp; ');
  }
}

// 3. TOPBAR BUTTONS & PANELS
function initTopbarButtons() {
  const btnSound = document.getElementById('btnSound');
  btnSound?.addEventListener('click', () => {
    engine.toggleSound();
  });

  const btnKeys = document.getElementById('btnKeys');
  btnKeys?.addEventListener('click', () => {
    openModal('mdlKeys');
  });

  const btnSwitchOp = document.getElementById('btnSwitchOp');
  btnSwitchOp?.addEventListener('click', () => {
    openModal('mdlSwitchUser');
  });

  const btnSwitchOpTop = document.getElementById('btnSwitchOpTop');
  btnSwitchOpTop?.addEventListener('click', () => {
    openModal('mdlSwitchUser');
  });

  const trialTimerPill = document.getElementById('trialTimerPill');
  trialTimerPill?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('quantum:openPayment'));
  });

  const opChip = document.getElementById('opChip');
  opChip?.addEventListener('click', () => {
    openModal('mdlSwitchUser');
  });

  const btnNotif = document.getElementById('btnNotif');
  btnNotif?.addEventListener('click', () => {
    openModal('mdlNotifications');
  });

  const btnNotifications = document.getElementById('btnNotifications');
  btnNotifications?.addEventListener('click', () => {
    openModal('mdlNotifications');
  });

  const btnInstallPwa = document.getElementById('btnInstallPwa');
  btnInstallPwa?.addEventListener('click', () => {
    openModal('mdlPwaInstall');
  });

  const btnPwaInstall = document.getElementById('btnPwaInstall');
  btnPwaInstall?.addEventListener('click', () => {
    openModal('mdlPwaInstall');
  });

  const achChip = document.getElementById('achChip');
  const achPanel = document.getElementById('achPanel');
  achChip?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (achPanel) {
      achPanel.classList.toggle('open');
      renderAchPanel();
    }
  });

  const histChip = document.getElementById('histChip');
  const histPanel = document.getElementById('histPanel');
  histChip?.addEventListener('click', (e) => {
    e.stopPropagation();
    if (histPanel) {
      histPanel.classList.toggle('open');
      renderHistPanel();
    }
  });

  document.addEventListener('click', () => {
    achPanel?.classList.remove('open');
    histPanel?.classList.remove('open');
  });
}

// 3.0 ADAPTIVE CHRONO THEME SWITCHER (Dawn, Zenith, Void)
type QuantumThemeMode = 'auto' | 'dawn' | 'zenith' | 'void';

function getEffectiveTimeTheme(): 'dawn' | 'zenith' | 'void' {
  const hr = new Date().getHours();
  // Dawn: 05:00 - 10:59
  if (hr >= 5 && hr < 11) return 'dawn';
  // Zenith: 11:00 - 17:59
  if (hr >= 11 && hr < 18) return 'zenith';
  // Void: 18:00 - 04:59
  return 'void';
}

function initAdaptiveThemeSwitcher() {
  const btnThemeMode = document.getElementById('btnThemeMode');
  const iconEl = document.getElementById('themeModeIcon');
  const txtEl = document.getElementById('themeModeTxt');

  let currentPref: QuantumThemeMode =
    (localStorage.getItem('quantum_theme_pref') as QuantumThemeMode) || 'auto';

  const themeMeta: Record<'dawn' | 'zenith' | 'void', { name: string; icon: string; desc: string; tone: string }> = {
    dawn: {
      name: 'Рассвет',
      icon: '🌅',
      desc: 'Золотая утренняя аврора, розовый янтарь и пробуждение сознания (05:00–11:00)',
      tone: 'Аврора'
    },
    zenith: {
      name: 'Зенит',
      icon: '☀️',
      desc: 'Солнечный квантовый резонанс, лазурь и максимальная ясность (11:00–18:00)',
      tone: 'Солнечная'
    },
    void: {
      name: 'Пустота',
      icon: '🌌',
      desc: 'Глубокий обсидиановый космос, звёздное золото и ночной покой (18:00–05:00)',
      tone: 'Космос'
    }
  };

  const applyTheme = (pref: QuantumThemeMode, notify = false) => {
    currentPref = pref;
    localStorage.setItem('quantum_theme_pref', pref);

    const effective = pref === 'auto' ? getEffectiveTimeTheme() : pref;
    const meta = themeMeta[effective];

    const hasAlignmentTheme = document.documentElement.getAttribute('data-alignment-theme') === 'true' || !!localStorage.getItem('qb_alignment_theme_id');
    if (!hasAlignmentTheme) {
      document.documentElement.setAttribute('data-theme', effective);
    }
    document.documentElement.setAttribute('data-theme-mode', pref);

    // Update button text and icon
    if (iconEl) {
      iconEl.innerText = pref === 'auto' ? `🕒 ${meta.icon}` : meta.icon;
    }
    if (txtEl) {
      txtEl.innerText = pref === 'auto' ? `${meta.name}` : meta.name;
    }

    if (btnThemeMode) {
      if (pref === 'auto') {
        btnThemeMode.classList.add('theme-auto-active');
        btnThemeMode.setAttribute('data-qtip-badge', `Авто · ${meta.tone}`);
        btnThemeMode.setAttribute(
          'data-qtip-desc',
          `Автоматический режим по времени суток: сейчас активен [${meta.name}]. Расписание: 🌅 Рассвет (05-11), ☀️ Зенит (11-18), 🌌 Пустота (18-05). Кликните для переключения.`
        );
      } else {
        btnThemeMode.classList.remove('theme-auto-active');
        btnThemeMode.setAttribute('data-qtip-badge', `Фикс · ${meta.tone}`);
        btnThemeMode.setAttribute(
          'data-qtip-desc',
          `Принудительная палитра [${meta.name}]: ${meta.desc}. Кликните для переключения в следующий режим или Авто.`
        );
      }
    }

    // Trigger custom event for background canvas and UI
    window.dispatchEvent(
      new CustomEvent('quantum-theme-changed', {
        detail: { theme: effective, mode: pref }
      })
    );

    if (notify) {
      const modeLabel = pref === 'auto' ? `Авто · ${meta.name}` : meta.name;
      engine.toast(`🎨 <b>Тема интерфейса:</b> ${meta.icon} ${modeLabel}<br><small>${meta.desc}</small>`);
    }
  };

  // Initial application
  applyTheme(currentPref, false);

  // Cycle toggle: auto -> dawn -> zenith -> void -> auto
  btnThemeMode?.addEventListener('click', (e) => {
    e.stopPropagation();
    const modes: QuantumThemeMode[] = ['auto', 'dawn', 'zenith', 'void'];
    const nextIdx = (modes.indexOf(currentPref) + 1) % modes.length;
    applyTheme(modes[nextIdx], true);
  });

  // Background interval: check every 30 seconds for automatic time-of-day changes
  setInterval(() => {
    if (currentPref === 'auto') {
      const hasAlignmentTheme = document.documentElement.getAttribute('data-alignment-theme') === 'true' || !!localStorage.getItem('qb_alignment_theme_id');
      if (!hasAlignmentTheme) {
        const effective = getEffectiveTimeTheme();
        if (document.documentElement.getAttribute('data-theme') !== effective) {
          applyTheme('auto', true);
        }
      }
    }
  }, 30000);
}

// 3.1 QUANTUM UNOBTRUSIVE ANIMATED TOOLTIPS
function initQuantumTooltips() {
  const tooltipEl = document.getElementById('quantumTooltip');
  const titleEl = document.getElementById('quantumTooltipTitle');
  const badgeEl = document.getElementById('quantumTooltipBadge');
  const descEl = document.getElementById('quantumTooltipDesc');
  const arrowEl = document.getElementById('quantumTooltipArrow');

  if (!tooltipEl || !titleEl || !badgeEl || !descEl) return;

  let showTimeout: any = null;
  let activeTarget: HTMLElement | null = null;
  let isCurrentlyVisible = false;

  const hideTooltip = () => {
    if (showTimeout) {
      clearTimeout(showTimeout);
      showTimeout = null;
    }
    activeTarget = null;
    isCurrentlyVisible = false;
    tooltipEl.classList.remove('qtip-visible');
  };

  const showTooltip = (target: HTMLElement) => {
    const title = target.getAttribute('data-qtip-title');
    const desc = target.getAttribute('data-qtip-desc');
    const badge = target.getAttribute('data-qtip-badge');

    if (!title && !desc) {
      hideTooltip();
      return;
    }

    titleEl.innerText = title || '';
    descEl.innerText = desc || '';
    if (badge) {
      badgeEl.innerText = badge;
      badgeEl.style.display = 'inline-block';
      if (
        badge.includes('777') ||
        badge.includes('◈') ||
        badge.includes('20%') ||
        badge.includes('Pro') ||
        badge.includes('Ступени')
      ) {
        badgeEl.className = 'quantum-tooltip-badge badge-gold';
      } else {
        badgeEl.className = 'quantum-tooltip-badge';
      }
    } else {
      badgeEl.style.display = 'none';
    }

    // Measure target bounding box
    const rect = target.getBoundingClientRect();
    const pad = 8;
    const tooltipWidth = Math.min(280, Math.max(180, window.innerWidth - pad * 2));
    const targetCenterX = rect.left + rect.width / 2;

    // Calculate horizontal positioning centered under the element, clamped within viewport bounds
    let left = targetCenterX - tooltipWidth / 2;
    if (left < pad) left = pad;
    if (left + tooltipWidth > window.innerWidth - pad) {
      left = window.innerWidth - pad - tooltipWidth;
    }

    // Top position: comfortably below element
    const top = rect.bottom + 8;

    tooltipEl.style.width = `${tooltipWidth}px`;
    tooltipEl.style.top = `${top}px`;
    tooltipEl.style.left = `${left}px`;

    // Arrow positioning aligned precisely to target center
    if (arrowEl) {
      const arrowLeft = Math.max(14, Math.min(tooltipWidth - 22, targetCenterX - left - 4));
      arrowEl.style.left = `${arrowLeft}px`;
    }

    tooltipEl.classList.add('qtip-visible');
    isCurrentlyVisible = true;
  };

  const handlePointerEnter = (e: Event) => {
    const target = (e.target as HTMLElement)?.closest('[data-qtip-title], [data-qtip-desc]') as HTMLElement | null;
    if (!target) return;

    if (activeTarget === target && isCurrentlyVisible) return;
    activeTarget = target;

    if (showTimeout) clearTimeout(showTimeout);

    // If another tooltip is already active, glide quickly; otherwise 120ms gentle delay
    const delay = isCurrentlyVisible ? 20 : 120;
    showTimeout = setTimeout(() => {
      if (activeTarget === target) {
        showTooltip(target);
      }
    }, delay);
  };

  const handlePointerLeave = (e: Event) => {
    const related = (e as MouseEvent).relatedTarget as HTMLElement | null;
    if (related && activeTarget && activeTarget.contains(related)) {
      return;
    }
    hideTooltip();
  };

  // Global listeners for smooth unobtrusive interaction
  document.addEventListener('mouseover', handlePointerEnter, { passive: true });
  document.addEventListener('mouseout', handlePointerLeave, { passive: true });
  document.addEventListener('focusin', handlePointerEnter, { passive: true });
  document.addEventListener('focusout', handlePointerLeave, { passive: true });
  document.addEventListener('click', hideTooltip, { passive: true });
  window.addEventListener('scroll', hideTooltip, { passive: true });
  window.addEventListener('resize', hideTooltip, { passive: true });
}

function renderAchPanel() {
  const p = document.getElementById('achPanel');
  if (!p) return;
  const list = [
    { id: 'ach_init', title: 'Первый контакт', desc: 'Запуск квантового терминала' },
    { id: 'ach_deed1', title: 'Сеятель блага', desc: 'Первое доброе дело' },
    { id: 'ach_deed5', title: 'Квантовое сердце', desc: '5 выполненных добрых дел' },
    { id: 'ach_grat3', title: 'Цветущий сад', desc: '3 кристалла благодарности' },
    { id: 'ach_syn2', title: 'Зоркий взгляд', desc: '2 знака Вселенной' },
    { id: 'ach_q100', title: 'Сотня квантов', desc: '100 накопленных квантов блага' },
    { id: 'ach_circ', title: 'Квантовый инженер', desc: 'Запуск схемы в песочнице' },
    { id: 'ach_hex', title: 'Мудрец И Цзин', desc: 'Вопрошание к оракулу' },
    { id: 'ach_breath', title: 'Прана когерентности', desc: 'Сессия дыхания 4-7-8' }
  ];

  p.innerHTML = `
    <div style="font-weight:600; margin-bottom:8px; color:var(--gold)">🏆 Достижения (${engine.state.achievements.length}/${list.length})</div>
    <div style="display:flex; flex-direction:column; gap:6px; max-height:280px; overflow-y:auto">
      ${list
        .map((a) => {
          const unlocked = engine.state.achievements.includes(a.id);
          return `
          <div style="padding:6px 8px; border-radius:6px; background:${unlocked ? 'rgba(232,180,90,0.1)' : 'rgba(255,255,255,0.03)'}; border:1px solid ${unlocked ? 'var(--gold)' : 'var(--line)'}; opacity:${unlocked ? '1' : '0.5'}">
            <div style="font-size:12px; font-weight:600; color:${unlocked ? 'var(--gold)' : 'inherit'}">${unlocked ? '✓ ' : '🔒 '}${a.title}</div>
            <div style="font-size:11px; opacity:0.8">${a.desc}</div>
          </div>
        `;
        })
        .join('')}
    </div>
  `;
}

function renderHistPanel() {
  const p = document.getElementById('histPanel');
  if (!p) return;
  const hist = engine.state.history;
  p.innerHTML = `
    <div style="font-weight:600; margin-bottom:8px; color:var(--cyan)">🕘 История запусков (${hist.length})</div>
    <div style="display:flex; flex-direction:column; gap:6px; max-height:280px; overflow-y:auto">
      ${
        hist.length === 0
          ? '<div style="font-size:12px; opacity:0.6">История пуста. Запустите терминал!</div>'
          : hist
              .map(
                (h) => `
          <div style="padding:6px 8px; border-radius:6px; background:rgba(92,214,232,0.05); border:1px solid var(--line)">
            <div style="font-size:12px; font-weight:600">${h.name} (${h.dob})</div>
            <div style="font-size:11px; color:var(--gold); font-family:monospace">Код: ${h.primaryCode} · ${h.date}</div>
          </div>
        `
              )
              .join('')
      }
    </div>
  `;
}

// 4. CRYOSTAT
function initCryostat() {
  const tower = document.getElementById('cryoTower');
  const detail = document.getElementById('cryoDetail');
  if (!tower || !detail) return;

  const stages = [
    { name: 'Ступень 1 · 300 K → 50 K', temp: '50 K', desc: 'Вакуумный тепловой экран первой ступени. Отражает излучение окружающей среды.', press: '10⁻⁶ мбар' },
    { name: 'Ступень 2 · 4 K (Жидкий He-4)', temp: '4.2 K', desc: 'Основная ступень предварительного охлаждения. Пульсационная трубка замкнутого цикла.', press: '10⁻⁷ мбар' },
    { name: 'Ступень 3 · 0.8 K (Still)', temp: '800 мK', desc: 'Испаритель (Still). Откачка паров лёгкого изотопа Гелия-3.', press: '0.1 мбар He' },
    { name: 'Ступень 4 · 100 мK (Теплообменник)', temp: '100 мK', desc: 'Непрерывные и ступенчатые пластинчатые теплообменники со спечённым серебряным порошком.', press: 'Замкнутый контур' },
    { name: 'Ступень 5 · 12 мК (Mixing Chamber)', temp: '11.3 мК', desc: 'Смесительная камера. Квантовое фазовое расслоение He-3 / He-4. Место размещения QPU.', press: 'Сверхтекучее состояние' }
  ];

  tower.innerHTML = stages
    .map(
      (s, idx) => `
    <div class="cryo-stage ${idx === 4 ? 'active' : ''}" data-idx="${idx}">
      <div style="font-size:12px; font-weight:600">${s.name}</div>
      <div style="font-size:11px; color:var(--gold); font-family:monospace">${s.temp}</div>
    </div>
  `
    )
    .join('');

  function showStage(idx: number) {
    const s = stages[idx];
    detail!.innerHTML = `
      <div style="font-size:15px; font-weight:700; color:var(--gold); margin-bottom:8px">${s.name}</div>
      <div style="font-size:13px; line-height:1.6; margin-bottom:12px">${s.desc}</div>
      <div style="display:flex; gap:16px; font-size:12px; font-family:monospace; background:rgba(0,0,0,0.3); padding:8px 12px; border-radius:6px">
        <div>Температура: <b style="color:var(--cyan)">${s.temp}</b></div>
        <div>Давление/Среда: <b>${s.press}</b></div>
      </div>
    `;
    tower!.querySelectorAll('.cryo-stage').forEach((el, i) => {
      el.classList.toggle('active', i === idx);
    });
  }

  showStage(4);

  tower.addEventListener('click', (e) => {
    const target = (e.target as HTMLElement).closest('.cryo-stage') as HTMLElement | null;
    if (target && target.dataset.idx) {
      showStage(Number(target.dataset.idx));
      engine.playTone(432, 0.05);
    }
  });

  // Fluctuate temp in dash
  setInterval(() => {
    const dTemp = document.getElementById('dTemp');
    if (dTemp) {
      const fl = (11.2 + Math.random() * 0.3).toFixed(2);
      dTemp.innerText = fl;
    }
  }, 3000);
}

// 5. CLOUD QPU TOPOLOGY
function initCloudQpu() {
  const tabs = document.getElementById('qpuTabs');
  const canvas = document.getElementById('topoCanvas') as HTMLCanvasElement | null;
  const info = document.getElementById('cloudInfo');
  if (!tabs || !canvas || !info) return;

  const qpus = [
    { name: 'Kookaburra', qubits: 4158, f: '99.85%', type: 'Heavy-Hex Modular', desc: 'Флагманский процессор сверхвысокой ёмкости для глобальных ноосферных расчётов.' },
    { name: 'Eagle', qubits: 127, f: '99.91%', type: 'Heavy-Hex', desc: 'Высокоточный процессор для вычисления персональных матриц и резонансных кодов.' },
    { name: 'Heron', qubits: 133, f: '99.96%', type: 'Tunable Coupler', desc: 'Архитектура с регулируемыми связями и рекордно низкой квантовой перекрёстной помехой.' },
    { name: 'Condor', qubits: 1121, f: '99.78%', type: 'Cross-Resonance', desc: 'Масштабный квантовый массив для моделирования сакральной геометрии и полей.' }
  ];

  tabs.innerHTML = qpus
    .map(
      (q, i) => `
    <button class="qpu-tab ${i === 0 ? 'active' : ''}" data-idx="${i}">
      <b>${q.name}</b> · ${q.qubits} Q
    </button>
  `
    )
    .join('');

  let curQpu = 0;
  function updateQpu(idx: number) {
    curQpu = idx;
    const q = qpus[idx];
    const topoName = document.getElementById('topoQpuName');
    const topoSub = document.getElementById('topoQpuSub');
    if (topoName) topoName.innerText = `${q.name} · ${q.qubits} Q`;
    if (topoSub) topoSub.innerText = `${q.type} · точность = ${q.f}`;

    info!.innerHTML = `
      <div style="font-size:16px; font-weight:700; color:var(--cyan); margin-bottom:8px">${q.name} Processor</div>
      <div style="font-size:13px; line-height:1.6; margin-bottom:12px">${q.desc}</div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; font-size:12px; font-family:monospace">
        <div style="padding:6px; background:rgba(255,255,255,0.03); border-radius:4px">Кубиты: <b style="color:var(--gold)">${q.qubits}</b></div>
        <div style="padding:6px; background:rgba(255,255,255,0.03); border-radius:4px">Fidelity: <b style="color:var(--ok)">${q.f}</b></div>
        <div style="padding:6px; background:rgba(255,255,255,0.03); border-radius:4px">T1 время: <b>~280 мкс</b></div>
        <div style="padding:6px; background:rgba(255,255,255,0.03); border-radius:4px">T2 время: <b>~190 мкс</b></div>
      </div>
    `;

    tabs!.querySelectorAll('.qpu-tab').forEach((b, i) => {
      b.classList.toggle('active', i === idx);
    });
    drawTopology();
  }

  tabs.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('.qpu-tab') as HTMLElement | null;
    if (b && b.dataset.idx) {
      updateQpu(Number(b.dataset.idx));
      engine.playTone(528, 0.05);
    }
  });

  function drawTopology() {
    const ctx = canvas!.getContext('2d');
    if (!ctx) return;
    const w = (canvas!.width = canvas!.clientWidth || 400);
    const h = (canvas!.height = 200);
    ctx.clearRect(0, 0, w, h);

    const rows = 4;
    const cols = 8;
    const dx = w / (cols + 1);
    const dy = h / (rows + 1);

    // Draw couplers
    ctx.strokeStyle = 'rgba(92, 214, 232, 0.2)';
    ctx.lineWidth = 1.5;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c + 1) * dx;
        const y = (r + 1) * dy;
        if (c < cols - 1) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + dx, y);
          ctx.stroke();
        }
        if (r < rows - 1 && (r + c) % 2 === 0) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + dy);
          ctx.stroke();
        }
      }
    }

    // Draw qubits
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c + 1) * dx;
        const y = (r + 1) * dy;
        const isCalib = (r * cols + c) % 11 === 3;
        ctx.fillStyle = isCalib ? '#f2789f' : '#5cd6e8';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  updateQpu(0);
}

// 6. CIRCUIT SANDBOX
function initCircuitSandbox() {
  const bank = document.getElementById('gateBank');
  const presets = document.getElementById('presetList');
  const grid = document.getElementById('circGrid');
  const prob = document.getElementById('circProb');
  const btnRun = document.getElementById('btnCircRun');
  const btnReset = document.getElementById('btnCircReset');
  if (!bank || !grid || !prob) return;

  const gates = ['H', 'X', 'Z', 'CNOT', 'Rz', 'S', 'T'];
  bank.innerHTML = gates.map((g) => `<div class="gate" draggable="true" data-gate="${g}">${g}</div>`).join('');

  const presetData = [
    { name: 'Состояние Белла (|Φ+⟩)', gates: [{ q: 0, s: 0, g: 'H' }, { q: 1, s: 1, g: 'CNOT' }] },
    { name: 'GHZ трёх кубитов', gates: [{ q: 0, s: 0, g: 'H' }, { q: 1, s: 1, g: 'CNOT' }, { q: 2, s: 2, g: 'CNOT' }] },
    { name: 'Квантовое преобразование Фурье', gates: [{ q: 0, s: 0, g: 'H' }, { q: 1, s: 1, g: 'H' }, { q: 0, s: 2, g: 'S' }] }
  ];

  if (presets) {
    presets.innerHTML = presetData
      .map(
        (p, idx) => `
      <button class="btn" style="font-size:11px; text-align:left; padding:4px 8px" data-pidx="${idx}">✦ ${p.name}</button>
    `
      )
      .join('');
  }

  // 5 qubits, 6 steps
  let circuit: string[][] = Array(5)
    .fill(null)
    .map(() => Array(6).fill(''));

  function renderGrid() {
    grid!.innerHTML = circuit
      .map(
        (row, q) => `
      <div class="circ-row">
        <span class="circ-qname">q[${q}]</span>
        ${row
          .map(
            (g, s) => `
          <div class="circ-slot ${g ? 'has-gate' : ''}" data-q="${q}" data-s="${s}">
            ${g ? `<span class="slot-gate">${g}</span>` : ''}
          </div>
        `
          )
          .join('')}
      </div>
    `
      )
      .join('');
  }

  renderGrid();

  let selectedGate: string = 'H';
  bank.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest('.gate') as HTMLElement | null;
    if (t && t.dataset.gate) {
      selectedGate = t.dataset.gate;
      bank.querySelectorAll('.gate').forEach((el) => el.classList.remove('selected'));
      t.classList.add('selected');
      engine.playTone(639, 0.05);
    }
  });

  grid.addEventListener('click', (e) => {
    const slot = (e.target as HTMLElement).closest('.circ-slot') as HTMLElement | null;
    if (slot) {
      const q = Number(slot.dataset.q);
      const s = Number(slot.dataset.s);
      if (circuit[q][s]) {
        circuit[q][s] = '';
      } else {
        circuit[q][s] = selectedGate;
        engine.playTone(741, 0.05);
      }
      renderGrid();
    }
  });

  presets?.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button') as HTMLElement | null;
    if (b && b.dataset.pidx) {
      const p = presetData[Number(b.dataset.pidx)];
      circuit = Array(5)
        .fill(null)
        .map(() => Array(6).fill(''));
      p.gates.forEach((item) => {
        circuit[item.q][item.s] = item.g;
      });
      renderGrid();
      runCircuit();
      engine.playTone(852, 0.1);
    }
  });

  btnReset?.addEventListener('click', () => {
    circuit = Array(5)
      .fill(null)
      .map(() => Array(6).fill(''));
    renderGrid();
    prob.innerHTML = '<div style="font-size:12px; opacity:0.6">Схема сброшена. Установите вентили и нажмите "Выполнить".</div>';
  });

  function runCircuit() {
    engine.unlockAchievement('ach_circ', 'Квантовый инженер', 'Запустили схему в симуляторе', 10);
    engine.playTone(963, 0.2);

    // Calculate simulated measurement probabilities
    const results = [
      { state: '|00000⟩', p: (Math.random() * 0.4 + 0.3).toFixed(3) },
      { state: '|00001⟩', p: (Math.random() * 0.2).toFixed(3) },
      { state: '|11110⟩', p: (Math.random() * 0.15).toFixed(3) },
      { state: '|11111⟩', p: (Math.random() * 0.35 + 0.2).toFixed(3) }
    ];

    prob.innerHTML = `
      <div style="font-size:13px; font-weight:600; color:var(--gold); margin-bottom:6px">Распределение вероятностей измерения:</div>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(120px, 1fr)); gap:6px">
        ${results
          .map(
            (r) => `
          <div style="padding:6px; background:rgba(255,255,255,0.03); border-radius:4px; font-family:monospace; font-size:12px">
            <div>${r.state}</div>
            <div style="color:var(--cyan); font-weight:700">${(Number(r.p) * 100).toFixed(1)}%</div>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    const dEnt = document.getElementById('dEnt');
    if (dEnt) dEnt.innerText = (0.85 + Math.random() * 0.14).toFixed(2);
  }

  btnRun?.addEventListener('click', runCircuit);
}

// 7. BLOCH SPHERE
function initBlochSphere() {
  const canvas = document.getElementById('blochCanvas') as HTMLCanvasElement | null;
  const bars = document.getElementById('stateBars');
  const stats = document.getElementById('stateStats');
  if (!canvas || !bars) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let angle = 0;
  function draw() {
    angle += 0.01;
    const w = (canvas!.width = 200);
    const h = (canvas!.height = 200);
    const cx = w / 2;
    const cy = h / 2;
    const r = 70;

    ctx!.clearRect(0, 0, w, h);

    // Sphere outline
    ctx!.strokeStyle = 'rgba(232, 180, 90, 0.4)';
    ctx!.lineWidth = 1;
    ctx!.beginPath();
    ctx!.arc(cx, cy, r, 0, Math.PI * 2);
    ctx!.stroke();

    // Equator ellipse
    ctx!.strokeStyle = 'rgba(92, 214, 232, 0.3)';
    ctx!.beginPath();
    ctx!.ellipse(cx, cy, r, r * 0.3, 0, 0, Math.PI * 2);
    ctx!.stroke();

    // Axes
    ctx!.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx!.beginPath();
    ctx!.moveTo(cx, cy - r - 10);
    ctx!.lineTo(cx, cy + r + 10);
    ctx!.moveTo(cx - r - 10, cy);
    ctx!.lineTo(cx + r + 10, cy);
    ctx!.stroke();

    // Labels |0> and |1>
    ctx!.fillStyle = '#e8b45a';
    ctx!.font = '11px monospace';
    ctx!.fillText('|0⟩', cx + 4, cy - r - 2);
    ctx!.fillText('|1⟩', cx + 4, cy + r + 12);

    // State Vector |ψ>
    const vx = cx + r * Math.sin(angle) * 0.8;
    const vy = cy - r * Math.cos(angle * 0.5) * 0.8;
    ctx!.strokeStyle = '#5cd6e8';
    ctx!.lineWidth = 2.5;
    ctx!.beginPath();
    ctx!.moveTo(cx, cy);
    ctx!.lineTo(vx, vy);
    ctx!.stroke();

    ctx!.fillStyle = '#f6d590';
    ctx!.beginPath();
    ctx!.arc(vx, vy, 4, 0, Math.PI * 2);
    ctx!.fill();

    requestAnimationFrame(draw);
  }
  draw();

  const basis = [
    { name: '|00⟩', p: 0.5 },
    { name: '|01⟩', p: 0.0 },
    { name: '|10⟩', p: 0.0 },
    { name: '|11⟩', p: 0.5 }
  ];

  bars.innerHTML = basis
    .map(
      (b) => `
    <div style="display:flex; align-items:center; gap:8px; font-size:12px; font-family:monospace; margin-bottom:6px">
      <span style="width:36px">${b.name}</span>
      <div style="flex:1; height:8px; background:rgba(255,255,255,0.05); border-radius:4px; overflow:hidden">
        <div style="width:${b.p * 100}%; height:100%; background:var(--cyan)"></div>
      </div>
      <span style="width:40px; text-align:right">${(b.p * 100).toFixed(0)}%</span>
    </div>
  `
    )
    .join('');

  if (stats) {
    stats.innerHTML = `
      <div style="font-size:11px; opacity:0.8; margin-top:8px">
        Чистота состояния: <b>Tr(ρ²) = 1.00</b> · Запутанность: <b>E(|ψ⟩) = 1.0 ebit</b>
      </div>
    `;
  }
}

// 8. TELEMETRY LOG
function initTelemetryLog() {
  const log = document.getElementById('teleLog');
  if (!log) return;

  const msgs = [
    'QPU_PULSE: DRAG microwave pulses aligned (X_90 gate duration = 32 ns)',
    'HE_RECIRC: 3He/4He ratio optimal, Still heater power = 1.24 mW',
    'READOUT_RESONATOR: Dispersive shift χ = 2.4 MHz calibrated',
    'COHERENCE_CHECK: Q0 T1=294μs, T2*=210μs, Q1 T1=281μs',
    'DYNAMIC_DECOUPLING: CPMG sequence active on idling qubits',
    'NOOSPHERE_SYNC: Planetary field coherence factor = 0.9982'
  ];

  let idx = 0;
  setInterval(() => {
    const time = new Date().toTimeString().split(' ')[0];
    const m = msgs[idx % msgs.length];
    idx++;
    const row = document.createElement('div');
    row.style.fontSize = '11px';
    row.style.fontFamily = 'monospace';
    row.style.opacity = '0.85';
    row.style.marginBottom = '3px';
    row.innerHTML = `<span style="color:var(--cyan)">[${time}]</span> ${m}`;
    log.insertBefore(row, log.firstChild);
    if (log.children.length > 25) {
      log.removeChild(log.lastChild!);
    }
  }, 2400);
}

// 9. TERMINAL FLOW & CODES CALCULATION
function initTerminalFlow() {
  const form = document.getElementById('termForm') as HTMLFormElement | null;
  const inName = document.getElementById('inName') as HTMLInputElement | null;
  const inDob = document.getElementById('inDob') as HTMLInputElement | null;
  const err = document.getElementById('termErr');
  const phForm = document.getElementById('phForm');
  const phCalc = document.getElementById('phCalc');
  const phDone = document.getElementById('phDone');
  const calcBar = document.getElementById('calcBar');
  const calcLog = document.getElementById('calcLog');
  const calcPct = document.getElementById('calcPct');
  const calcPctBig = document.getElementById('calcPctBig');
  const resCodes = document.getElementById('resCodes');
  const resAff = document.getElementById('resAff');
  const btnAgain = document.getElementById('btnAgain');
  const btnOpen = document.getElementById('btnOpenResults');
  const btnPoster = document.getElementById('btnPosterTerm');
  const btnHow = document.getElementById('btnHow');

  btnHow?.addEventListener('click', () => openModal('mdlHow'));

  // Pre-fill if exists
  if (engine.state.name && inName) inName.value = engine.state.name;
  if (engine.state.dob && inDob) inDob.value = engine.state.dob;

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = inName?.value.trim() || '';
    const dob = inDob?.value || '';

    if (!name || !dob) {
      if (err) err.innerText = 'Пожалуйста, введите имя и дату рождения.';
      return;
    }
    if (err) err.innerText = '';

    engine.state.name = name;
    engine.state.dob = dob;
    engine.saveState();

    const opChip = document.getElementById('opChip');
    const opName = document.getElementById('opName');
    if (opChip && opName) {
      opChip.hidden = false;
      opName.innerText = name;
    }

    startCalculation(name, dob);
  });

  function startCalculation(name: string, dob: string) {
    if (phForm) phForm.hidden = true;
    if (phCalc) phCalc.hidden = false;
    if (phDone) phDone.hidden = true;

    engine.playTone(432, 0.3);

    const steps = [
      'Инициализация кубитов в состоянии |00...0⟩...',
      'Применение операторов Адамара для суперпозиции...',
      'Кодирование числовых вибраций имени и даты рождения...',
      'Квантовая запутанность через двухкубитные вентили CNOT...',
      'Измерение базисных амплитуд и синтез сакральных кодов...'
    ];

    let progress = 0;
    const interval = setInterval(() => {
      progress += 4;
      if (calcBar) calcBar.style.width = `${progress}%`;
      if (calcPct) calcPct.innerText = `${progress}%`;
      if (calcPctBig) calcPctBig.innerText = `${progress}%`;

      const stepIdx = Math.min(Math.floor(progress / 20), steps.length - 1);
      if (calcLog) calcLog.innerText = steps[stepIdx];

      if (progress >= 100) {
        clearInterval(interval);
        finishCalculation(name, dob);
      }
    }, 80);
  }

  function finishCalculation(name: string, dob: string) {
    if (phCalc) phCalc.hidden = true;
    if (phDone) phDone.hidden = false;

    const access = document.getElementById('tbAccess');
    if (access) {
      access.innerText = 'РАЗРЕШЁН (АКТИВЕН)';
      access.style.color = 'var(--ok)';
    }

    // Generate codes
    const codes = generateCodes(name, dob);
    engine.state.codes = codes;
    engine.state.history.unshift({
      name,
      dob,
      date: new Date().toLocaleDateString(),
      primaryCode: codes[0].code
    });
    engine.addQuanta(15, 'Генерация квантовых кодов');

    if (resCodes) {
      resCodes.innerHTML = codes
        .slice(0, 3)
        .map(
          (c) => `
        <div class="res-code-pill">
          <div style="font-size:11px; opacity:0.8">${c.title}</div>
          <div style="font-size:16px; font-weight:700; color:var(--gold); font-family:monospace">${c.code}</div>
        </div>
      `
        )
        .join('');
    }

    if (resAff) {
      resAff.innerText = `«Я нахожусь в абсолютной квантовой гармонии с изобилием и любовью Вселенной. Мой код ${codes[0].code} открывает двери высшего блага.»`;
    }

    drawSignature();
    updatePersonalDay();
    initMatrixOfDestiny();
    engine.toast('✓ Квантовое вычисление успешно завершено!');
  }

  function drawSignature() {
    const canvas = document.getElementById('resSig') as HTMLCanvasElement | null;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = (canvas.width = 300);
    const h = (canvas.height = 80);
    ctx.clearRect(0, 0, w, h);

    ctx.strokeStyle = '#e8b45a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = 0; x < w; x++) {
      const y = h / 2 + Math.sin(x * 0.05) * 15 + Math.cos(x * 0.02) * 10;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.fillStyle = '#5cd6e8';
    ctx.font = '10px monospace';
    ctx.fillText('QUANTUM SIGNATURE: ' + Math.random().toString(36).substring(2, 10).toUpperCase(), 10, h - 8);
  }

  btnAgain?.addEventListener('click', () => {
    if (phForm) phForm.hidden = false;
    if (phCalc) phCalc.hidden = true;
    if (phDone) phDone.hidden = true;
  });

  const btnChangeOpTerm = document.getElementById('btnChangeOpTerm');
  btnChangeOpTerm?.addEventListener('click', () => {
    openModal('mdlSwitchUser');
  });

  const btnSwitchOpDone = document.getElementById('btnSwitchOpDone');
  btnSwitchOpDone?.addEventListener('click', () => {
    openModal('mdlSwitchUser');
  });

  // Handle Switch User form in modal
  const formSwitchUser = document.getElementById('formSwitchUser') as HTMLFormElement | null;
  formSwitchUser?.addEventListener('submit', (e) => {
    e.preventDefault();
    const swName = (document.getElementById('swName') as HTMLInputElement)?.value.trim();
    const swDob = (document.getElementById('swDob') as HTMLInputElement)?.value;
    const swTime = (document.getElementById('swBirthTime') as HTMLInputElement)?.value || '12:00';
    const swCity = (document.getElementById('swBirthCity') as HTMLInputElement)?.value.trim() || '';

    if (!swName || !swDob) {
      engine.toast('⚠️ Пожалуйста, укажите имя и дату рождения.');
      return;
    }

    engine.switchOperator(swName, swDob, swTime, swCity);
    if (inName) inName.value = swName;
    if (inDob) inDob.value = swDob;

    closeModal('mdlSwitchUser');
    engine.toast(`👤 Оператор успешно сменён на <b>${swName}</b>. Запуск квантового перерасчёта...`);
    startCalculation(swName, swDob);
  });

  btnOpen?.addEventListener('click', () => {
    const act2 = document.getElementById('act2');
    act2?.scrollIntoView({ behavior: 'smooth' });
  });

  btnPoster?.addEventListener('click', () => {
    const codes = engine.state.codes.length > 0 ? engine.state.codes : generateCodes(engine.state.name || 'Оператор', engine.state.dob || '1995-01-01');
    downloadCodesPassport(codes, engine.state.name || 'Оператор', engine.state.dob || '1995-01-01');
    engine.toast('📥 Квантовый Сертификат (Ultra HD) готов и скачан!');
  });
}

function generateCodes(name: string, dob: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash << 5) - hash + name.charCodeAt(i);
  for (let i = 0; i < dob.length; i++) hash = (hash << 5) - hash + dob.charCodeAt(i);
  hash = Math.abs(hash);

  const num1 = (hash % 899) + 100;
  const num2 = ((hash >> 3) % 899) + 100;
  const num3 = ((hash >> 6) % 89) + 10;

  return [
    { title: 'Код Богатства и Изобилия', code: `ΞИЗО·${num1}·${num2}·${num3}`, hz: 528, desc: 'Гармонизирует денежные потоки, расширяет ёмкость сознания и открывает пространство материальных возможностей.', fullMeaning: 'Код богатства и изобилия сонастраивает биополе с вибрацией квантовой щедрости Вселенной на частоте 528 Гц.', category: 'Богатство' },
    { title: 'Код Любви и Семейного Единства', code: `ΞЛЮБ·${num2}·${num3}·${num1 % 99}`, hz: 639, desc: 'Устраняет конфликты, гармонизирует сердечную чакру Анахату, привлекает родственные души и углубляет близость.', fullMeaning: 'Код любви и гармонии сердца активирует резонанс 639 Гц для глубокого доверия и взаимопонимания.', category: 'Любовь' },
    { title: 'Код Здоровья и Долголетия', code: `ΞЗДР·${num3 + 100}·${num1}·${num2 % 90}`, hz: 432, desc: 'Настраивает клетки тела на вибрацию абсолютной регенерации, клеточного баланса и витальности.', fullMeaning: 'Код здоровья и клеточной регенерации транслирует фундаментальную частоту 432 Гц для исцеления.', category: 'Здоровье' },
    { title: 'Код Удачи и Синхроничности', code: `ΞУД·${num1 + 200}·${num2 + 50}·${num3}`, hz: 741, desc: 'Выстраивает цепь благоприятных квантовых событий, защищает от ошибок и открывает двери счастливого случая.', fullMeaning: 'Код синхроничности и квантовой интуиции 741 Гц очищает каналы восприятия и направляет по оптимальной траектории.', category: 'Удача' },
    { title: 'Код Мудрости и Духовной Защиты', code: `ΞМУД·${num3 * 10 + 7}·${num1 % 80}·99`, hz: 852, desc: 'Активирует высшую интуицию, ясное видение и защиту тонких полей оператора от деструктивных волн.', fullMeaning: 'Код мудрости и абсолютной защиты 852 Гц соединяет сознание оператора с высшим квантовым источником.', category: 'Мудрость' }
  ];
}

// 10. CODES & DEEDS & ASCETICISM
function initCodesAndDeeds() {
  const codesGrid = document.getElementById('codesGrid');
  if (codesGrid) {
    const codes = engine.state.codes.length > 0 ? engine.state.codes : generateCodes('Оператор', '1995-01-01');
    codesGrid.innerHTML = codes
      .map(
        (c) => `
      <div class="panel code-card sigil-frame" style="display:flex; flex-direction:column; justify-content:space-between; position:relative; overflow:hidden">
        <div class="sigil-corners">
          <span class="sigil-corner-tl"></span>
          <span class="sigil-corner-tr"></span>
          <span class="sigil-corner-bl"></span>
          <span class="sigil-corner-br"></span>
        </div>
        <div class="sigil-watermark"></div>
        <div style="position:relative; z-index:1">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:8px">
            <span class="badge" style="font-size:10px">${c.category}</span>
            <span style="font-size:11px; font-family:monospace; color:var(--cyan)">${c.hz} Гц</span>
          </div>
          <div style="font-size:14px; font-weight:700; margin-bottom:4px; font-family:var(--font-display); letter-spacing:0.02em">${c.title}</div>
          <div style="font-size:19px; font-weight:800; color:var(--gold); font-family:monospace; margin:8px 0; letter-spacing:1px; word-break:break-all">${c.code}</div>
          <div style="font-size:12px; line-height:1.6; color:var(--txt-dim); margin-bottom:12px">${c.desc}</div>
        </div>
        <div style="display:flex; flex-direction:column; gap:6px; margin-top:8px; position:relative; z-index:1">
          <button class="btn gold btn-activate-code" data-code="${c.code}" data-title="${c.title}" data-hz="${c.hz}" data-desc="${c.desc.replace(/"/g, '&quot;')}" style="font-size:11.5px; font-weight:700; width:100%">
            🫁 Активировать практику дыхания
          </button>
          <div style="display:flex; gap:6px">
            <button class="btn btn-copy-code" data-code="${c.code}" style="flex:1; font-size:11px">📋 Скопировать</button>
            <button class="btn btn-play-code" data-hz="${c.hz}" style="font-size:11px">🔊 ${c.hz} Гц</button>
          </div>
        </div>
      </div>
    `
      )
      .join('');

    codesGrid.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;

      const actBtn = target.closest('.btn-activate-code') as HTMLElement | null;
      if (actBtn && actBtn.dataset.code) {
        const code = actBtn.dataset.code;
        const title = actBtn.dataset.title || '';
        const hz = Number(actBtn.dataset.hz || 528);
        const desc = actBtn.dataset.desc || '';

        openModalCodePractice(code, title, hz, desc);
        return;
      }

      const copyBtn = target.closest('.btn-copy-code') as HTMLElement | null;
      if (copyBtn && copyBtn.dataset.code) {
        navigator.clipboard.writeText(copyBtn.dataset.code);
        engine.toast(`✓ Код <b>${copyBtn.dataset.code}</b> скопирован в буфер!`);
        return;
      }

      const playBtn = target.closest('.btn-play-code') as HTMLElement | null;
      if (playBtn && playBtn.dataset.hz) {
        engine.playTone(Number(playBtn.dataset.hz), 1.2);
        engine.toast(`🔊 Воспроизведение частоты ${playBtn.dataset.hz} Гц`);
        return;
      }
    });

    const btnDownloadPassport = document.getElementById('btnDownloadCodesPassport');
    if (btnDownloadPassport) {
      btnDownloadPassport.addEventListener('click', () => {
        downloadCodesPassport(codes, engine.state.name || 'Оператор', engine.state.dob || '1995-01-01');
        engine.toast('📥 Квантовый Паспорт Кодов (Ultra HD) успешно сгенерирован и скачан!');
        engine.addQuanta(10, 'Скачивание Квантового Паспорта');
      });
    }
  }

  // Good Deeds Generator with 4 Categorized Types
  const deedCard = document.getElementById('deedCard');
  const deedsHist = document.getElementById('deedsHist');
  const btnRoll = document.getElementById('btnRollDeed');
  const catTabs = document.getElementById('deedsCatTabs');

  interface DeedItem {
    text: string;
    cat: 'family' | 'world' | 'nature' | 'generosity';
    catName: string;
    quanta: number;
  }

  const deedsPool: DeedItem[] = [
    { text: 'Отправьте тёплое сообщение со словами любви и благодарности родителям или близкому человеку.', cat: 'family', catName: 'Семья', quanta: 10 },
    { text: 'Приготовьте вкусный чай или угощение для родных без повода, наполнив дом уютом.', cat: 'family', catName: 'Семья', quanta: 10 },
    { text: 'Искренне похвалите и поблагодарите курьера, продавца, водителя или коллегу за их труд.', cat: 'world', catName: 'Мир', quanta: 10 },
    { text: 'Пожелайте мысленно глубокого счастья и здоровья 5 незнакомцам, которых встретите сегодня.', cat: 'world', catName: 'Мир', quanta: 10 },
    { text: 'Покормите птиц, бездомных животных или полейте увядающее растение.', cat: 'nature', catName: 'Природа', quanta: 12 },
    { text: 'Подберите мусор на прогулке или наведите порядок во дворе, очистив кусочек планеты.', cat: 'nature', catName: 'Природа', quanta: 15 },
    { text: 'Сделайте посильное пожертвование в проверенный благотворительный фонд или помогите нуждающемуся.', cat: 'generosity', catName: 'Щедрость', quanta: 20 },
    { text: 'Оставьте щедрые чаевые с мысленным благословением финансового изобилия человеку.', cat: 'generosity', catName: 'Щедрость', quanta: 15 }
  ];

  let selectedCat = 'all';
  let curDeed = deedsPool[0];

  function getFilteredDeeds() {
    if (selectedCat === 'all') return deedsPool;
    return deedsPool.filter((d) => d.cat === selectedCat);
  }

  catTabs?.addEventListener('click', (e) => {
    const tab = (e.target as HTMLElement).closest('.dcat-tab') as HTMLElement | null;
    if (tab && tab.dataset.cat) {
      selectedCat = tab.dataset.cat;
      catTabs.querySelectorAll('.dcat-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const filtered = getFilteredDeeds();
      curDeed = filtered[Math.floor(Math.random() * filtered.length)] || deedsPool[0];
      renderDeed();
    }
  });

  function renderDeed() {
    if (!deedCard) return;
    deedCard.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px">
        <span class="badge" style="font-size:10px">${curDeed.catName}</span>
        <span style="font-size:11px; color:var(--gold); font-weight:700">+${curDeed.quanta} ◈</span>
      </div>
      <div style="font-size:15px; font-weight:600; line-height:1.6; margin-bottom:14px">${curDeed.text}</div>
      <button class="btn gold" id="btnDoneDeed">✓ Я выполнил(а) это доброе дело (+${curDeed.quanta} ◈)</button>
    `;

    document.getElementById('btnDoneDeed')?.addEventListener('click', () => {
      engine.state.deedsCompleted.unshift({
        id: String(Date.now()),
        title: curDeed.text,
        date: new Date().toLocaleDateString('ru-RU'),
        quanta: curDeed.quanta
      });
      engine.addQuanta(curDeed.quanta, 'Доброе дело выполнено');
      engine.triggerQuantumFlash();
      engine.playTone(639, 0.3);
      renderDeedsHist();
      const filtered = getFilteredDeeds();
      curDeed = filtered[Math.floor(Math.random() * filtered.length)] || deedsPool[0];
      renderDeed();
    });
  }

  function renderDeedsHist() {
    if (!deedsHist) return;
    const list = engine.state.deedsCompleted;
    if (list.length === 0) {
      deedsHist.innerHTML = '<div style="font-size:12px; opacity:0.6">Пока нет выполненных добрых дел. Выполните первое прямо сегодня!</div>';
      return;
    }
    deedsHist.innerHTML = list
      .slice(0, 6)
      .map(
        (d) => `
      <div style="padding:8px 12px; background:rgba(255,255,255,0.03); border-radius:6px; border:1px solid var(--line); font-size:12px; margin-bottom:6px">
        <div style="font-weight:600">${d.title}</div>
        <div style="font-size:11px; color:var(--ok)">✓ Выполнено · ${d.date} (+${d.quanta} ◈)</div>
      </div>
    `
      )
      .join('');
  }

  btnRoll?.addEventListener('click', () => {
    const filtered = getFilteredDeeds();
    curDeed = filtered[Math.floor(Math.random() * filtered.length)] || deedsPool[0];
    renderDeed();
    engine.playTone(639, 0.05);
  });

  renderDeed();
  renderDeedsHist();

  // QUANTUM ASCETICISM (ОБЕТ СИЛЫ)
  renderAsceticism();
}

function renderAsceticism() {
  const container = document.getElementById('asceticismContainer');
  if (!container) return;

  const ascList = engine.state.asceticisms || [];
  const activeAsc = ascList.find((a) => !a.completed);

  const ASC_PRESETS = [
    { name: 'Ранний подъём до 06:00 (Брахма-мухурта)', days: 21, icon: '🌅', desc: 'Настройка на чистейшие утренние квантовые частоты Вселенной.' },
    { name: 'Отказ от сахара и пищевого мусора', days: 21, icon: '🍎', desc: 'Очищение клеточного биополя и повышение чувствительности интуиции.' },
    { name: 'Чистота речи (без брани, жалоб и сплетен)', days: 30, icon: '🕊️', desc: 'Мгновенная остановка утечек энергии через горловую чакру Вишудху.' },
    { name: 'Цифровой детокс за 1 час до сна', days: 14, icon: '📵', desc: 'Глубокая перезагрузка нейронных цепочек и когерентный сон.' },
    { name: '10 000 осознанных шагов в день', days: 30, icon: '🚶', desc: 'Заземление и прокачка пранического канала через стопы.' }
  ];

  if (activeAsc) {
    const today = new Date().toLocaleDateString('ru-RU');
    const checkedToday = (activeAsc.loggedDays || []).includes(today);
    const progress = Math.min(100, Math.round((activeAsc.currentDays / activeAsc.targetDays) * 100));

    container.innerHTML = `
      <div class="active-asc-card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:10px">
          <div>
            <div style="font-size:16px; font-weight:700; color:var(--gold)">${activeAsc.name}</div>
            <div style="font-size:12px; opacity:0.85; margin-top:2px">
              <b>Посвящение энергии:</b> «${activeAsc.intentionDedicated}»
            </div>
          </div>
          <span class="badge ok">${activeAsc.currentDays} из ${activeAsc.targetDays} дней</span>
        </div>

        <div style="height:8px; background:rgba(255,255,255,0.06); border-radius:4px; overflow:hidden; margin:12px 0">
          <div style="width:${progress}%; height:100%; background:linear-gradient(90deg, #5cd6e8, #e8b45a); transition:width 0.4s"></div>
        </div>

        <div style="display:flex; gap:10px; align-items:center; flex-wrap:wrap">
          ${
            !checkedToday
              ? `<button class="btn gold" id="btnAscCheckIn">⚡ Подтвердить соблюдение сегодня (+15 ◈)</button>`
              : `<span class="badge ok">✓ День ${activeAsc.currentDays} зачтён на сегодня</span>`
          }
          <button class="btn btn-sm" id="btnCancelAsc" style="margin-left:auto; opacity:0.7">Завершить досрочно</button>
        </div>
      </div>
    `;

    document.getElementById('btnAscCheckIn')?.addEventListener('click', () => {
      activeAsc.currentDays += 1;
      if (!activeAsc.loggedDays) activeAsc.loggedDays = [];
      activeAsc.loggedDays.push(today);
      engine.addQuanta(15, 'День аскезы соблюдён');
      engine.playTone(741, 0.3);

      if (activeAsc.currentDays >= activeAsc.targetDays) {
        activeAsc.completed = true;
        engine.addQuanta(100, `Аскеза «${activeAsc.name}» триумфально завершена!`);
        engine.triggerQuantumFlash();
        engine.toast('🏆 ВЕЛИКИЙ ОБЕТ ВЫПОЛНЕН! Вся накопленная квантовая энергия направлена на ваше намерение.');
      }
      engine.saveState();
      renderAsceticism();
    });

    document.getElementById('btnCancelAsc')?.addEventListener('click', () => {
      if (confirm('Вы уверены, что хотите завершить текущую аскезу?')) {
        activeAsc.completed = true;
        engine.saveState();
        renderAsceticism();
      }
    });
  } else {
    container.innerHTML = `
      <div class="new-asc-form">
        <div style="font-size:13px; margin-bottom:10px; color:var(--text)">Выберите обет аскезы и посвятите его реализации вашего намерения:</div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:8px; margin-bottom:12px">
          ${ASC_PRESETS.map(
            (p, idx) => `
            <div class="asc-preset-btn ${idx === 0 ? 'active' : ''}" data-idx="${idx}" style="padding:10px; background:rgba(255,255,255,0.03); border:1px solid var(--line); border-radius:8px; cursor:pointer">
              <div style="font-size:18px; margin-bottom:4px">${p.icon}</div>
              <div style="font-size:13px; font-weight:700; color:var(--gold)">${p.name}</div>
              <div style="font-size:11px; opacity:0.75; margin-top:2px">${p.days} дней · ${p.desc}</div>
            </div>
          `
          ).join('')}
        </div>

        <div style="margin-bottom:12px">
          <input type="text" id="ascIntentionIn" placeholder="На какое намерение направить энергию аскезы? (например: Увеличение дохода / Здоровье / Любовь)..." style="width:100%; padding:10px 14px; background:rgba(0,0,0,0.3); border:1px solid var(--line); border-radius:6px; color:#fff; font-size:13px" />
        </div>

        <button class="btn gold" id="btnStartAsc" style="width:100%">⚡ Принять обет квантовой аскезы (+20 ◈)</button>
      </div>
    `;

    let chosenIdx = 0;
    container.querySelectorAll('.asc-preset-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const el = (e.target as HTMLElement).closest('.asc-preset-btn') as HTMLElement;
        if (el && el.dataset.idx) {
          chosenIdx = Number(el.dataset.idx);
          container.querySelectorAll('.asc-preset-btn').forEach((b) => (b as HTMLElement).style.borderColor = 'var(--line)');
          el.style.borderColor = 'var(--gold)';
        }
      });
    });

    document.getElementById('btnStartAsc')?.addEventListener('click', () => {
      const input = document.getElementById('ascIntentionIn') as HTMLInputElement | null;
      const intent = input?.value.trim() || 'Гармонизация и квантовый скачок судьбы';
      const p = ASC_PRESETS[chosenIdx];

      const newAsc = {
        id: String(Date.now()),
        name: p.name,
        targetDays: p.days,
        currentDays: 0,
        loggedDays: [],
        intentionDedicated: intent,
        active: true,
        startDate: new Date().toLocaleDateString('ru-RU'),
        completed: false
      };

      if (!engine.state.asceticisms) engine.state.asceticisms = [];
      engine.state.asceticisms.push(newAsc);
      engine.addQuanta(20, `Принят обет аскезы: ${p.name}`);
      engine.triggerQuantumFlash();
      engine.playTone(528, 0.4);
      engine.saveState();
      renderAsceticism();
    });
  }
}

// 11. PERSONAL DAY & CALENDAR
function updatePersonalDay() {
  const hero = document.getElementById('pdayHero');
  const tasks = document.getElementById('pdayTasks');
  const dDay = document.getElementById('dDay');
  const dDayTheme = document.getElementById('dDayTheme');

  const dob = engine.state.dob || '1995-01-01';
  const now = new Date();
  const dobParts = dob.split('-').map(Number);
  const birthDay = dobParts[2] || 1;
  const birthMonth = dobParts[1] || 1;
  const curDay = now.getDate();
  const curMonth = now.getMonth() + 1;
  const curYear = now.getFullYear();

  function reduceToSingle(n: number): number {
    while (n > 9 && n !== 11 && n !== 22) {
      n = String(n)
        .split('')
        .reduce((acc, digit) => acc + Number(digit), 0);
    }
    return n;
  }

  const pDayNum = reduceToSingle(birthDay + birthMonth + curDay + curMonth + curYear);

  const dayThemes: Record<number, { title: string; desc: string; tasks: string[] }> = {
    1: { title: 'День Новых Начинаний и Лидерства', desc: 'Энергия квантового импульса. Идеальное время для старта проектов и решительных шагов.', tasks: ['Запустите новую идею', 'Проявите инициативу', 'Сформулируйте цели месяца'] },
    2: { title: 'День Партнёрства и Дипломатии', desc: 'Мягкие лунные вибрации. Успех приходит через чуткость, сотрудничество и гармонию.', tasks: ['Проведите тёплые переговоры', 'Укрепите союз с близким', 'Прислушайтесь к интуиции'] },
    3: { title: 'День Творчества и Самовыражения', desc: 'Вибрация радости и вдохновения. Творческий квантовый поток открыт на максимум.', tasks: ['Займитесь искусством или словом', 'Подарите радость окружающим', 'Мыслите нестандартно'] },
    4: { title: 'День Порядка и Закрепления Фундамента', desc: 'Вибрация структуры и заземления. Благоприятно для систематизации и практических дел.', tasks: ['Наведите порядок в документах', 'Завершите начатые задачи', 'Укрепите здоровье'] },
    5: { title: 'День Перемен и Свободы', desc: 'Динамичный квантовый сдвиг. Время неожиданных озарений, путешествий и открытости новому.', tasks: ['Попробуйте новое занятие', 'Выйдите из рутины', 'Будьте гибкими к новостям'] },
    6: { title: 'День Любви, Дома и Семьи', desc: 'Энергия тепла и сердечной заботы. Фокус на гармонизации отношений и уюта.', tasks: ['Приготовьте праздничный ужин', 'Окажите поддержку родным', 'Украсьте своё пространство'] },
    7: { title: 'День Мудрости и Духовного Поиска', desc: 'Время созерцания, медитации и глубоких инсайтов. Погружение в квантовую природу ума.', tasks: ['Побудьте в тишине на природе', 'Изучите сакральные тексты', 'Проведите практику дыхания'] },
    8: { title: 'День Изобилия и Материальной Силы', desc: 'Вибрация справедливости и кармического урожая. Мощный день для финансов и масштаба.', tasks: ['Примите смелое финансовое решение', 'Проявите великодушие', 'Оцените свои достижения'] },
    9: { title: 'День Завершения и Благодарности', desc: 'Великое квантовое очищение. Отпускание старого, прощение и подготовка к новому циклу.', tasks: ['Отпустите обиды и долги', 'Поблагодарите мир за опыт', 'Освободите место новому'] }
  };

  const info = dayThemes[pDayNum] || dayThemes[1];

  if (dDay) dDay.innerText = String(pDayNum);
  if (dDayTheme) dDayTheme.innerText = info.title;

  if (hero) {
    hero.className = 'panel pday-hero sigil-frame';
    hero.innerHTML = `
      <div class="sigil-corners">
        <span class="sigil-corner-tl"></span>
        <span class="sigil-corner-tr"></span>
        <span class="sigil-corner-bl"></span>
        <span class="sigil-corner-br"></span>
      </div>
      <div class="sigil-watermark"></div>
      <div style="position:relative; z-index:1">
        <div style="display:flex; align-items:center; gap:16px; margin-bottom:14px">
          <div style="width:52px; height:52px; border-radius:12px; background:linear-gradient(135deg, var(--gold2), var(--gold)); color:#0b0f19; display:flex; align-items:center; justify-content:center; font-size:26px; font-weight:800; font-family:monospace; box-shadow: 0 0 20px rgba(232,180,90,0.35)">${pDayNum}</div>
          <div>
            <div style="font-size:16px; font-weight:700; color:var(--gold); font-family:var(--font-display); letter-spacing:0.02em">${info.title}</div>
            <div style="font-size:12px; color:var(--mut)">Персональное число квантовой вибрации на сегодня</div>
          </div>
        </div>
        <div class="illuminated-lead" style="font-size:13.5px; line-height:1.75; color:var(--txt-dim); margin-bottom:12px">${info.desc}</div>
      </div>
    `;
  }

  if (tasks) {
    tasks.innerHTML = `
      <div style="font-size:13px; font-weight:700; margin-bottom:8px; color:var(--cyan)">Рекомендуемые квантовые практики дня:</div>
      ${info.tasks
        .map(
          (t) => `
        <div style="display:flex; align-items:center; gap:8px; font-size:12px; margin-bottom:6px">
          <span style="color:var(--ok)">✓</span> <span>${t}</span>
        </div>
      `
        )
        .join('')}
    `;
  }
}

function initCalendar() {
  const grid = document.getElementById('calGrid');
  const title = document.getElementById('calMonthTitle');
  const detail = document.getElementById('calDetail');
  const btnPrev = document.getElementById('btnCalPrev');
  const btnNext = document.getElementById('btnCalNext');
  if (!grid) return;

  const now = new Date();
  let curM = now.getMonth();
  let curY = now.getFullYear();

  const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

  function renderCal() {
    if (title) title.innerText = `${monthNames[curM]} ${curY}`;
    const firstDay = (new Date(curY, curM, 1).getDay() + 6) % 7; // Monday = 0
    const daysInMonth = new Date(curY, curM + 1, 0).getDate();

    let html = '';
    for (let i = 0; i < firstDay; i++) {
      html += '<div class="cal-cell empty"></div>';
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const isToday = d === now.getDate() && curM === now.getMonth() && curY === now.getFullYear();
      const phaseIcon = d % 4 === 0 ? '🌑' : d % 4 === 1 ? '🌓' : d % 4 === 2 ? '🌕' : '🌗';
      html += `
        <div class="cal-cell ${isToday ? 'today' : ''}" data-day="${d}">
          <div class="cal-dnum">${d}</div>
          <div class="cal-phase">${phaseIcon}</div>
        </div>
      `;
    }
    grid!.innerHTML = html;
  }

  grid.addEventListener('click', (e) => {
    const cell = (e.target as HTMLElement).closest('.cal-cell') as HTMLElement | null;
    if (cell && cell.dataset.day && detail) {
      const d = Number(cell.dataset.day);
      grid.querySelectorAll('.cal-cell').forEach((c) => c.classList.remove('selected'));
      cell.classList.add('selected');
      detail.innerHTML = `
        <div style="font-size:13px; font-weight:700; color:var(--gold); margin-bottom:4px">${d} ${monthNames[curM]} ${curY}</div>
        <div style="font-size:12px; line-height:1.5">Энергия дня гармонична. Благоприятно для духовных практик, очищения пространства и настройки на персональные квантовые коды.</div>
      `;
      engine.playTone(528, 0.05);
    }
  });

  btnPrev?.addEventListener('click', () => {
    curM--;
    if (curM < 0) {
      curM = 11;
      curY--;
    }
    renderCal();
  });

  btnNext?.addEventListener('click', () => {
    curM++;
    if (curM > 11) {
      curM = 0;
      curY++;
    }
    renderCal();
  });

  renderCal();
}

// 12. AFFIRMATIONS & AMULETS
function initAffirmationsAndAmulets() {
  const affGrid = document.getElementById('affGrid');
  const filterTabs = document.getElementById('affFilterTabs');

  interface AffirmationItem {
    num: string;
    text: string;
    color: string;
    cat: 'gratitude' | 'wealth' | 'health' | 'love';
    catLabel: string;
  }

  const affs: AffirmationItem[] = [
    { num: 'I', text: 'Я с глубокой благодарностью принимаю каждый дар, урок и возможность Вселенной.', color: '#f2789f', cat: 'gratitude', catLabel: 'Благодарность' },
    { num: 'II', text: 'Моё сердце наполнено признательностью за изобилие, любовь и гармонию вокруг меня.', color: '#f6d590', cat: 'gratitude', catLabel: 'Благодарность' },
    { num: 'III', text: 'Я открыт(а) неисчерпаемому денежному потоку и лёгкому материальному процветанию.', color: '#e8b45a', cat: 'wealth', catLabel: 'Изобилие' },
    { num: 'IV', text: 'Каждый мой проект приносит высокую ценность миру и многократный финансовый доход.', color: '#e8b45a', cat: 'wealth', catLabel: 'Изобилие' },
    { num: 'V', text: 'Каждая клетка моего тела вибрирует на частоте совершенного здоровья и вечной молодости.', color: '#46c39d', cat: 'health', catLabel: 'Здоровье' },
    { num: 'VI', text: 'Я полон(а) жизненных сил, энергии и несокрушимой витальности.', color: '#46c39d', cat: 'health', catLabel: 'Здоровье' },
    { num: 'VII', text: 'Я излучаю свет безусловной любви и притягиваю искренних, родственных душ.', color: '#5cd6e8', cat: 'love', catLabel: 'Любовь' },
    { num: 'VIII', text: 'В моих отношениях царит взаимное уважение, нежность, верность и душевный покой.', color: '#b48ce8', cat: 'love', catLabel: 'Любовь' }
  ];

  let selectedAffCat = 'all';

  function renderAffs() {
    if (!affGrid) return;
    const filtered = selectedAffCat === 'all' ? affs : affs.filter((a) => a.cat === selectedAffCat);

    affGrid.innerHTML = filtered
      .map(
        (a) => `
      <div class="panel aff-card" style="border-top:3px solid ${a.color}">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px">
          <span style="font-size:11px; font-weight:700; color:${a.color}">АФФИРМАЦИЯ ${a.num}</span>
          <span class="badge" style="font-size:10px">${a.catLabel}</span>
        </div>
        <div style="font-size:14px; font-weight:500; line-height:1.6; margin-bottom:12px">«${a.text}»</div>
        <div style="display:flex; gap:8px">
          <button class="btn btn-aff-repeat" style="font-size:11px; flex:1">✦ Закрепить (+1 ◈)</button>
          <button class="btn btn-aff-speak" data-text="${a.text.replace(/"/g, '&quot;')}" style="font-size:11px">🔊 Голос</button>
        </div>
      </div>
    `
      )
      .join('');
  }

  filterTabs?.addEventListener('click', (e) => {
    const tab = (e.target as HTMLElement).closest('.aftab') as HTMLElement | null;
    if (tab && tab.dataset.cat) {
      selectedAffCat = tab.dataset.cat;
      filterTabs.querySelectorAll('.aftab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      renderAffs();
    }
  });

  affGrid?.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('.btn-aff-repeat') as HTMLElement | null;
    if (b) {
      b.innerText = '✓ Закреплено в поле (+1 ◈)';
      b.style.borderColor = 'var(--ok)';
      b.style.color = 'var(--ok)';
      engine.addQuanta(1, 'Аффирмация закреплена');
      engine.playTone(528, 0.2);
    }
    const speakBtn = (e.target as HTMLElement).closest('.btn-aff-speak') as HTMLElement | null;
    if (speakBtn && speakBtn.dataset.text) {
      engine.speak(speakBtn.dataset.text);
      engine.toast('🔊 Озвучивание аффирмации');
    }
  });

  renderAffs();

  // 12 SACRED GEOMETRY AMULETS WITH 8K EXPORT & REAL-TIME RENDERER
  const amuGrid = document.getElementById('amuGrid');
  const amuFilterBar = document.getElementById('amuFilterBar');
  let currentAmuFilter = 'all';

  function renderAmulets() {
    if (!amuGrid) return;
    const filtered = currentAmuFilter === 'all'
      ? SACRED_AMULETS
      : SACRED_AMULETS.filter((a) => a.category === currentAmuFilter);

    amuGrid.innerHTML = filtered
      .map(
        (a) => `
      <div class="panel amu-card" data-id="${a.id}">
        <div class="amu-canvas-wrap">
          <canvas class="amu-canvas" id="amu_cv_${a.id}" width="320" height="320"></canvas>
        </div>
        <div class="amu-category-badge">${a.categoryLabel} · ${a.hz} Гц</div>
        <div class="amu-name">${a.name}</div>
        <div class="amu-desc">${a.desc}</div>
        <div class="amu-actions-row">
          <button class="btn gold btn-amu-8k" data-id="${a.id}" style="font-size:11.5px; font-weight:700; width:100%">
            📥 Скачать 8K Ultra HD
          </button>
          <div class="amu-btn-row">
            <button class="btn btn-amu-svg" data-id="${a.id}">📐 Вектор SVG</button>
            <button class="btn btn-amu-med" data-id="${a.id}" data-hz="${a.hz}">⚛ Медитация</button>
          </div>
        </div>
      </div>
    `
      )
      .join('');

    // Draw high-DPI canvases for each amulet
    filtered.forEach((a) => {
      const cv = document.getElementById(`amu_cv_${a.id}`) as HTMLCanvasElement | null;
      if (cv) {
        const ctx = cv.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, cv.width, cv.height);
          drawSacredGeometry(ctx, a.id, cv.width / 2, cv.height / 2, cv.width * 0.44, '#e8b45a', '#5cd6e8', true);
        }
      }
    });
  }

  if (amuFilterBar) {
    amuFilterBar.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('.chip') as HTMLElement | null;
      if (btn && btn.dataset.filter) {
        currentAmuFilter = btn.dataset.filter;
        amuFilterBar.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
        btn.classList.add('active');
        renderAmulets();
      }
    });
  }

  if (amuGrid) {
    renderAmulets();

    amuGrid.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;

      // 8K Download
      const btn8K = target.closest('.btn-amu-8k') as HTMLElement | null;
      if (btn8K && btn8K.dataset.id) {
        const amulet = SACRED_AMULETS.find((a) => a.id === btn8K.dataset.id);
        if (amulet) {
          downloadAmulet8K(amulet, engine.state.name || 'Оператор', engine.state.dob || '1995-01-01');
          engine.toast(`📥 Оберег <b>${amulet.name}</b> успешно экспортирован в 8K Ultra HD!`);
          engine.addQuanta(15, `Экспорт оберега ${amulet.name} 8K`);
        }
        return;
      }

      // SVG Download
      const btnSvg = target.closest('.btn-amu-svg') as HTMLElement | null;
      if (btnSvg && btnSvg.dataset.id) {
        const amulet = SACRED_AMULETS.find((a) => a.id === btnSvg.dataset.id);
        if (amulet) {
          downloadAmuletSVG(amulet);
          engine.toast(`📐 Векторный файл SVG для <b>${amulet.name}</b> сохранён.`);
        }
        return;
      }

      // Meditation
      const btnMed = target.closest('.btn-amu-med') as HTMLElement | null;
      if (btnMed && btnMed.dataset.id) {
        const amulet = SACRED_AMULETS.find((a) => a.id === btnMed.dataset.id);
        if (amulet) {
          openModalAmuletMeditation(amulet);
        }
      }
    });
  }
}

// 13. MATRIX OF DESTINY
function initMatrixOfDestiny() {
  const svg = document.getElementById('matSvg');
  const detail = document.getElementById('matDetail');
  if (!svg || !detail) return;

  const dob = engine.state.dob || '1995-01-01';
  const parts = dob.split('-').map(Number);
  const day = parts[2] || 1;
  const month = parts[1] || 1;
  const year = parts[0] || 1995;

  function reduceArcana(n: number): number {
    while (n > 22) {
      n = String(n)
        .split('')
        .reduce((acc, d) => acc + Number(d), 0);
    }
    return n === 0 ? 22 : n;
  }

  const arcDay = reduceArcana(day);
  const arcMonth = reduceArcana(month);
  const arcYear = reduceArcana(
    String(year)
      .split('')
      .reduce((a, b) => a + Number(b), 0)
  );
  const arcBottom = reduceArcana(arcDay + arcMonth + arcYear);
  const arcCenter = reduceArcana(arcDay + arcMonth + arcYear + arcBottom);

  const arcanaNames: Record<number, { name: string; light: string; shadow: string }> = {
    1: { name: 'Маг и Первопроходец', light: 'Сила мысли, новаторство, умение материализовать идеи.', shadow: 'Гордыня, сомнение в своих силах.' },
    2: { name: 'Верховная Жрица', light: 'Глубокая интуиция, дипломатия, скрытые знания.', shadow: 'Двойственность, пассивность, сплетни.' },
    3: { name: 'Императрица', light: 'Плодородие, красота, щедрость, семейное благополучие.', shadow: 'Контроль, капризы, зацикленность на материальном.' },
    4: { name: 'Император', light: 'Структура, власть, дисциплина, надёжность и порядок.', shadow: 'Деспотизм, упрямство, жёсткость.' },
    5: { name: 'Иерофант (Учитель)', light: 'Мудрость, традиции, передача знаний, духовные законы.', shadow: 'Поучение, догматизм, осуждение.' },
    6: { name: 'Влюблённые', light: 'Выбор сердцем, красота, безусловная любовь, общение.', shadow: 'Идеализация, зависимость от чужого мнения.' },
    7: { name: 'Колесница (Победитель)', light: 'Целеустремлённость, лидерство, победа, движение вперёд.', shadow: 'Агрессия, лень, хаотичный бег.' },
    8: { name: 'Справедливость', light: 'Понимание причинно-следственных связей, честность.', shadow: 'Обиды на мир, судебные споры.' },
    9: { name: 'Отшельник', light: 'Глубина, мудрость, самодостаточность, духовный свет.', shadow: 'Замкнутость, страх одиночества, скупость.' },
    10: { name: 'Колесо Фортуны', light: 'Поток удачи, лёгкость, доверие Вселенной, синхроничность.', shadow: 'Пассивность, борьба с потоком.' },
    11: { name: 'Сила', light: 'Огромный энергопотенциал, созидание, выносливость.', shadow: 'Бессилие или трудоголизм, давление на других.' },
    12: { name: 'Повешенный (Служение)', light: 'Нестандартный взгляд, милосердие, альтруизм.', shadow: 'Жертвенность, неумение сказать «нет».' },
    13: { name: 'Трансформация', light: 'Смелость отпускать старое, перерождение, обновление.', shadow: 'Страх перемен, цепляние за отжившее.' },
    14: { name: 'Умеренность', light: 'Гармония души, терпение, целительство, золотая середина.', shadow: 'Несдержанность, крайности.' },
    15: { name: 'Дьявол (Теневая Сила)', light: 'Харизма, видение людей насквозь, материальное изобилие.', shadow: 'Манипуляции, зависимости, гордыня.' },
    16: { name: 'Башня (Духовное Прозрение)', light: 'Разрушение иллюзий, созидание нового, несгибаемый дух.', shadow: 'Внезапные кризисы, агрессия.' },
    17: { name: 'Звезда', light: 'Яркость, таланты, известность, путеводный свет для других.', shadow: 'Неверие в свой талант, звёздная болезнь.' },
    18: { name: 'Луна', light: 'Мощное воображение, материализация мыслей, мистицизм.', shadow: 'Страхи, иллюзии, обманы.' },
    19: { name: 'Солнце', light: 'Счастье, лидерство, щедрость, освещение пути многим.', shadow: 'Выжигание других, самоедство.' },
    20: { name: 'Страшный Суд (Родовая Сила)', light: 'Связь с родом, ясновидение, масштабные благие дела.', shadow: 'Обиды на родителей, родовые претензии.' },
    21: { name: 'Мир', light: 'Глобальное мышление, принятие мира, миротворчество.', shadow: 'Враждебность к миру, границы в голове.' },
    22: { name: 'Шут (Высшая Свобода)', light: 'Свобода духа, доверие, радость бытия, отсутствие страхов.', shadow: 'Безответственность, безрассудство.' }
  };

  // Draw Octagram SVG
  svg.innerHTML = `
    <!-- Straight Square -->
    <rect x="-120" y="-120" width="240" height="240" fill="none" stroke="rgba(232,180,90,0.4)" stroke-width="1.5"/>
    <!-- Diagonal Square -->
    <rect x="-120" y="-120" width="240" height="240" fill="none" stroke="rgba(92,214,232,0.4)" stroke-width="1.5" transform="rotate(45)"/>
    
    <!-- Central Lines -->
    <line x1="-120" y1="0" x2="120" y2="0" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
    <line x1="0" y1="-120" x2="0" y2="120" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>

    <!-- Nodes -->
    <!-- Left (Day) -->
    <circle cx="-120" cy="0" r="18" fill="#141a29" stroke="#e8b45a" stroke-width="2"/>
    <text x="-120" y="5" text-anchor="middle" fill="#e8b45a" font-size="12" font-weight="700" font-family="monospace">${arcDay}</text>

    <!-- Top (Month) -->
    <circle cx="0" cy="-120" r="18" fill="#141a29" stroke="#5cd6e8" stroke-width="2"/>
    <text x="0" y="-115" text-anchor="middle" fill="#5cd6e8" font-size="12" font-weight="700" font-family="monospace">${arcMonth}</text>

    <!-- Right (Year) -->
    <circle cx="120" cy="0" r="18" fill="#141a29" stroke="#f6d590" stroke-width="2"/>
    <text x="120" y="5" text-anchor="middle" fill="#f6d590" font-size="12" font-weight="700" font-family="monospace">${arcYear}</text>

    <!-- Bottom (Karmic Tail) -->
    <circle cx="0" cy="120" r="18" fill="#141a29" stroke="#f2789f" stroke-width="2"/>
    <text x="0" y="125" text-anchor="middle" fill="#f2789f" font-size="12" font-weight="700" font-family="monospace">${arcBottom}</text>

    <!-- Center (Zone of Comfort / Soul) -->
    <circle cx="0" cy="0" r="22" fill="#e8b45a" stroke="#ffffff" stroke-width="2"/>
    <text x="0" y="6" text-anchor="middle" fill="#0b0f19" font-size="14" font-weight="800" font-family="monospace">${arcCenter}</text>
  `;

  const cArc = arcanaNames[arcCenter] || arcanaNames[1];
  const dArc = arcanaNames[arcDay] || arcanaNames[1];

  detail.innerHTML = `
    <div style="font-size:16px; font-weight:700; color:var(--gold); margin-bottom:8px">Центр матрицы: ${arcCenter} Аркан — ${cArc.name}</div>
    <div style="font-size:13px; line-height:1.6; margin-bottom:12px"><b>Энергия души в плюсе:</b> ${cArc.light}</div>
    <div style="font-size:13px; line-height:1.6; margin-bottom:16px; color:#f2789f"><b>На что обратить внимание:</b> ${cArc.shadow}</div>

    <div style="font-size:14px; font-weight:700; color:var(--cyan); margin-bottom:6px">Личная визитная карточка: ${arcDay} Аркан — ${dArc.name}</div>
    <div style="font-size:12px; line-height:1.5; opacity:0.85">${dArc.light}</div>
  `;
}

// 14. SOUL MIRROR RADAR CHART
function initMirrorRadar() {
  const canvas = document.getElementById('mirrorCanvas') as HTMLCanvasElement | null;
  const slidersDiv = document.getElementById('mirSliders');
  const recs = document.getElementById('mirRecs');
  if (!canvas || !slidersDiv) return;

  const spheres = [
    { name: 'Здоровье & Тело', val: 8, color: '#46c39d' },
    { name: 'Духовность', val: 9, color: '#b48ce8' },
    { name: 'Финансы & Изобилие', val: 7, color: '#e8b45a' },
    { name: 'Отношения & Любовь', val: 8, color: '#f2789f' },
    { name: 'Призвание & Дело', val: 8, color: '#5cd6e8' },
    { name: 'Саморазвитие', val: 9, color: '#f6d590' },
    { name: 'Отдых & Впечатления', val: 6, color: '#a8ecf6' },
    { name: 'Окружение & Дом', val: 7, color: '#e8b45a' }
  ];

  slidersDiv.innerHTML = spheres
    .map(
      (s, idx) => `
    <div style="display:flex; align-items:center; gap:8px; font-size:12px; margin-bottom:6px">
      <span style="width:130px; font-weight:500">${s.name}</span>
      <input type="range" class="mir-range" min="1" max="10" value="${s.val}" data-idx="${idx}" style="flex:1"/>
      <span class="mir-val" style="width:20px; text-align:right; font-weight:700; color:${s.color}">${s.val}</span>
    </div>
  `
    )
    .join('');

  function drawRadar() {
    const ctx = canvas!.getContext('2d');
    if (!ctx) return;
    const w = (canvas!.width = 280);
    const h = (canvas!.height = 280);
    const cx = w / 2;
    const cy = h / 2;
    const maxR = 100;
    const count = spheres.length;

    ctx.clearRect(0, 0, w, h);

    // Web circles
    for (let r = 20; r <= maxR; r += 20) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Axes
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
      ctx.stroke();
    }

    // Polygon
    ctx.fillStyle = 'rgba(92, 214, 232, 0.25)';
    ctx.strokeStyle = '#5cd6e8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 - Math.PI / 2;
      const r = (spheres[i].val / 10) * maxR;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Recs
    if (recs) {
      const avg = (spheres.reduce((acc, s) => acc + s.val, 0) / count).toFixed(1);
      recs.innerHTML = `
        <div style="font-size:12px; margin-top:8px">
          Общий индекс баланса сфер: <b style="color:var(--gold)">${avg} / 10</b> · Квантовое поле стабильно.
        </div>
      `;
    }
  }

  drawRadar();

  slidersDiv.addEventListener('input', (e) => {
    const range = (e.target as HTMLElement).closest('.mir-range') as HTMLInputElement | null;
    if (range && range.dataset.idx) {
      const idx = Number(range.dataset.idx);
      const val = Number(range.value);
      spheres[idx].val = val;
      const valEl = range.parentElement?.querySelector('.mir-val');
      if (valEl) valEl.innerHTML = String(val);
      drawRadar();
    }
  });
}

// 15. ORACLE 64 HEXAGRAMS (I CHING)
function initOracleIChing() {
  const btnCast = document.getElementById('btnCastHex');
  const qInput = document.getElementById('oraQuestion') as HTMLInputElement | null;
  const body = document.getElementById('oraBody');
  if (!btnCast || !body) return;

  const hexagrams = [
    { num: 1, name: 'Цянь (Творчество)', lines: [1, 1, 1, 1, 1, 1], text: 'Великое свершение. Сила небес благоприятствует стойкости и благородным действиям.' },
    { num: 2, name: 'Кунь (Исполнение)', lines: [0, 0, 0, 0, 0, 0], text: 'Великая восприимчивость. Плодородие, следование потоку и мягкая поддержка принесут триумф.' },
    { num: 11, name: 'Тай (Расцвет / Гармония)', lines: [0, 0, 0, 1, 1, 1], text: 'Малое уходит, великое приходит. Время абсолютной гармонии, счастья и взаимного доверия.' },
    { num: 14, name: 'Да-ю (Великое обладание)', lines: [1, 1, 1, 1, 0, 1], text: 'Солнце в зените. Изобилие, высшее покровительство и духовная щедрость.' },
    { num: 64, name: 'Вэй-цзи (Ещё не конец)', lines: [0, 1, 0, 1, 0, 1], text: 'Переход на новый виток спирали. Будьте бдительны и смело делайте последний шаг.' }
  ];

  btnCast.addEventListener('click', () => {
    const hex = hexagrams[Math.floor(Math.random() * hexagrams.length)];
    engine.unlockAchievement('ach_hex', 'Мудрец И Цзин', 'Получили совет квантового оракула', 10);
    engine.playTone(741, 0.3);

    body.innerHTML = `
      <div style="display:flex; align-items:center; gap:20px; margin-top:16px">
        <div style="display:flex; flex-direction:column-reverse; gap:5px; width:70px">
          ${hex.lines
            .map((l) =>
              l === 1
                ? '<div style="height:6px; background:var(--gold); border-radius:2px"></div>'
                : '<div style="display:flex; gap:6px; height:6px"><div style="flex:1; background:var(--gold); border-radius:2px"></div><div style="flex:1; background:var(--gold); border-radius:2px"></div></div>'
            )
            .join('')}
        </div>
        <div>
          <div style="font-size:16px; font-weight:700; color:var(--gold)">Гексаграмма ${hex.num} · ${hex.name}</div>
          <div style="font-size:13px; line-height:1.6; margin-top:6px">${hex.text}</div>
        </div>
      </div>
    `;
  });
}

// 16. CHAKRAS & COMPATIBILITY
function initChakrasAndCompat() {
  const energyGrid = document.getElementById('energyGrid');
  if (energyGrid) {
    const chakras = [
      { name: 'Муладхара (Корневая)', hz: 396, color: '#f2789f', desc: 'Заземление, базовое доверие миру, жизненная опора.' },
      { name: 'Свадхистана (Сакральная)', hz: 417, color: '#e8b45a', desc: 'Удовольствие, творчество, чувственность и изобилие.' },
      { name: 'Манипура (Солнечное сплетение)', hz: 528, color: '#f6d590', desc: 'Воля, уверенность, реализация целей и трансформация.' },
      { name: 'Анахата (Сердечная)', hz: 639, color: '#46c39d', desc: 'Безусловная любовь, сострадание, исцеление связей.' },
      { name: 'Вишудха (Горловая)', hz: 741, color: '#5cd6e8', desc: 'Истинное самовыражение, голос души, чистота помыслов.' },
      { name: 'Аджна (Третий глаз)', hz: 852, color: '#b48ce8', desc: 'Интуиция, ясное видение сути вещей, квантовый фокус.' },
      { name: 'Сахасрара (Коронная)', hz: 963, color: '#a8ecf6', desc: 'Единство со Вселенной, божественное сознание и свет.' }
    ];

    energyGrid.innerHTML = chakras
      .map(
        (c) => `
      <div class="panel chakra-card" style="border-left:4px solid ${c.color}">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px">
          <span style="font-weight:700; font-size:14px; color:${c.color}">${c.name}</span>
          <span style="font-family:monospace; font-size:12px; color:var(--gold)">${c.hz} Гц</span>
        </div>
        <div style="font-size:12px; opacity:0.85; margin-bottom:8px">${c.desc}</div>
        <button class="btn btn-play-chakra" data-hz="${c.hz}" style="font-size:11px; width:100%">🔊 Слушать тон настройки</button>
      </div>
    `
      )
      .join('');

    energyGrid.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest('.btn-play-chakra') as HTMLElement | null;
      if (b && b.dataset.hz) {
        engine.playTone(Number(b.dataset.hz), 2.0);
        engine.toast(`🔊 Звуковая балансировка чакры: ${b.dataset.hz} Гц`);
      }
    });
  }

  // Compatibility
  const compForm = document.getElementById('compatForm') as HTMLFormElement | null;
  const compRes = document.getElementById('compatRes');
  compForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const p1 = (document.getElementById('cp1Name') as HTMLInputElement)?.value || 'Вы';
    const p2 = (document.getElementById('cp2Name') as HTMLInputElement)?.value || 'Партнёр';
    const pct = Math.floor(Math.random() * 21) + 80; // 80 - 100%

    if (compRes) {
      compRes.innerHTML = `
        <div style="margin-top:16px; padding:12px; background:rgba(232,180,90,0.08); border-radius:8px; border:1px solid var(--gold)">
          <div style="font-size:16px; font-weight:700; color:var(--gold)">Квантовый резонанс душ: ${pct}%</div>
          <div style="font-size:13px; line-height:1.6; margin-top:6px">
            Союз <b>${p1}</b> и <b>${p2}</b> обладает мощным кармическим потенциалом духовного и творческого созидания. Вы дополняете частоты друг друга, создавая защитное квантовое поле семьи.
          </div>
        </div>
      `;
      engine.playTone(639, 0.4);
    }
  });
}

// 17. STARS & TIME CAPSULE & SYNCHRONICITIES
function initStarsAndCapsule() {
  const canvas = document.getElementById('starsCanvas') as HTMLCanvasElement | null;
  const info = document.getElementById('starsInfo');
  if (canvas && info) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const w = (canvas.width = 320);
      const h = (canvas.height = 180);
      ctx.clearRect(0, 0, w, h);

      // Star dots
      const pts = [
        { x: 50, y: 50 },
        { x: 100, y: 80 },
        { x: 150, y: 40 },
        { x: 220, y: 90 },
        { x: 270, y: 50 }
      ];

      ctx.strokeStyle = 'rgba(92, 214, 232, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      pts.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();

      pts.forEach((p) => {
        ctx.fillStyle = '#e8b45a';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
      });

      info.innerHTML = `
        <div style="font-size:12px; margin-top:8px">
          Созвездие: <b style="color:var(--cyan)">Северная Корона (Corona Borealis)</b> · Активация высшего вдохновения.
        </div>
      `;
    }
  }

  // Capsule
  const capForm = document.getElementById('capForm') as HTMLFormElement | null;
  const capList = document.getElementById('capList');
  capForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = (document.getElementById('capTitle') as HTMLInputElement)?.value.trim();
    const text = (document.getElementById('capText') as HTMLTextAreaElement)?.value.trim();
    const dur = (document.getElementById('capDuration') as HTMLSelectElement)?.value || '1';

    if (!title || !text) return;

    engine.state.capsules.unshift({
      id: String(Date.now()),
      title,
      text,
      unlockDate: `Через ${dur} дн.`,
      locked: true,
      hash: '0x' + Math.random().toString(16).substring(2, 10).toUpperCase()
    });
    engine.addQuanta(5, 'Капсула времени запечатана');
    renderCapsules();
    (document.getElementById('capTitle') as HTMLInputElement).value = '';
    (document.getElementById('capText') as HTMLTextAreaElement).value = '';
  });

  function renderCapsules() {
    if (!capList) return;
    if (engine.state.capsules.length === 0) {
      capList.innerHTML = '<div style="font-size:12px; opacity:0.6">Нет запечатанных капсул.</div>';
      return;
    }
    capList.innerHTML = engine.state.capsules
      .map(
        (c) => `
      <div style="padding:8px 12px; background:rgba(255,255,255,0.03); border:1px solid var(--line); border-radius:6px; font-size:12px; margin-top:8px">
        <div style="font-weight:700; color:var(--gold)">🔒 ${c.title}</div>
        <div style="font-size:11px; opacity:0.8">Статус: Запечатана (Доступ: ${c.unlockDate})</div>
      </div>
    `
      )
      .join('');
  }
  renderCapsules();

  // Synchronicities
  const synForm = document.getElementById('synForm') as HTMLFormElement | null;
  const synList = document.getElementById('synList');
  synForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('synSign') as HTMLInputElement | null;
    const val = input?.value.trim();
    if (!val) return;

    engine.state.synchronicities.unshift({
      id: String(Date.now()),
      text: val,
      date: new Date().toLocaleDateString()
    });
    engine.addQuanta(5, 'Синхроничность зафиксирована');
    if (input) input.value = '';
    renderSyn();
  });

  function renderSyn() {
    if (!synList) return;
    if (engine.state.synchronicities.length === 0) {
      synList.innerHTML = '<div style="font-size:12px; opacity:0.6">Пока нет записей знаков. Зафиксируйте первый!</div>';
      return;
    }
    synList.innerHTML = engine.state.synchronicities
      .slice(0, 5)
      .map(
        (s) => `
      <div style="padding:6px 10px; background:rgba(92,214,232,0.05); border:1px solid var(--line); border-radius:6px; font-size:12px; margin-top:6px">
        <span style="color:var(--cyan)">✦</span> ${s.text} <small style="opacity:0.6">(${s.date})</small>
      </div>
    `
      )
      .join('');
  }
  renderSyn();
}

// 18. RESONATORS & FIELD
function initResonatorsAndField() {
  // Phi Golden Spiral Multi-Harmonics Real-Time Canvas
  const phiCanvas = document.getElementById('phiCanvas') as HTMLCanvasElement | null;
  const phiHarmRange = document.getElementById('phiHarmRange') as HTMLInputElement | null;
  const phiHarmVal = document.getElementById('phiHarmVal');
  const phiSpeedRange = document.getElementById('phiSpeedRange') as HTMLInputElement | null;
  const phiSpeedVal = document.getElementById('phiSpeedVal');
  const phiGlowRange = document.getElementById('phiGlowRange') as HTMLInputElement | null;
  const phiGlowVal = document.getElementById('phiGlowVal');
  const btnDownloadSpiral = document.getElementById('btnDownloadPhiSpiral');

  let harmonicsCount = 8;
  let rotationSpeed = 0.008;
  let glowMultiplier = 3;

  if (phiHarmRange && phiHarmVal) {
    phiHarmRange.addEventListener('input', () => {
      harmonicsCount = parseInt(phiHarmRange.value, 10);
      phiHarmVal.innerText = String(harmonicsCount);
    });
  }
  if (phiSpeedRange && phiSpeedVal) {
    phiSpeedRange.addEventListener('input', () => {
      const val = parseInt(phiSpeedRange.value, 10);
      rotationSpeed = (val / 10) * 0.015;
      phiSpeedVal.innerText = String(val);
    });
  }
  if (phiGlowRange && phiGlowVal) {
    phiGlowRange.addEventListener('input', () => {
      glowMultiplier = parseInt(phiGlowRange.value, 10);
      phiGlowVal.innerText = `${glowMultiplier}x`;
    });
  }

  if (btnDownloadSpiral) {
    btnDownloadSpiral.addEventListener('click', () => {
      downloadPhiSpiral8K();
      engine.toast('📥 Золотая Спираль Фибоначчи успешно экспортирована в 8K Ultra HD!');
      engine.addQuanta(10, 'Экспорт Золотой Спирали 8K');
    });
  }

  if (phiCanvas) {
    const ctx = phiCanvas.getContext('2d');
    if (ctx) {
      let angle = 0;
      const particles: Array<{ theta: number; arm: number; speed: number; rad: number }> = [];

      for (let i = 0; i < 60; i++) {
        particles.push({
          theta: Math.random() * 4,
          arm: Math.floor(Math.random() * 8),
          speed: 0.005 + Math.random() * 0.01,
          rad: 1 + Math.random() * 2
        });
      }

      function drawPhi() {
        if (!phiCanvas || !ctx) return;
        angle += rotationSpeed;

        const rect = phiCanvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = (phiCanvas.width = (rect.width || 560) * dpr);
        const h = (phiCanvas.height = (rect.height || 360) * dpr);
        const cx = w / 2;
        const cy = h / 2;

        ctx.clearRect(0, 0, w, h);

        // Background subtle grid
        ctx.strokeStyle = 'rgba(232, 180, 90, 0.04)';
        ctx.lineWidth = 1;
        for (let r = 30 * dpr; r < Math.max(w, h); r += 40 * dpr) {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Draw Multi-Arm Fibonacci Logarithmic Spirals
        const arms = Math.max(1, harmonicsCount);
        for (let arm = 0; arm < arms; arm++) {
          const armOffset = (arm * Math.PI * 2) / arms;
          ctx.strokeStyle = arm % 2 === 0 ? '#e8b45a' : '#5cd6e8';
          ctx.lineWidth = Math.max(1, 1.8 * dpr);
          ctx.shadowBlur = Math.max(4, 6 * glowMultiplier * dpr);
          ctx.shadowColor = arm % 2 === 0 ? 'rgba(232,180,90,0.8)' : 'rgba(92,214,232,0.8)';

          ctx.beginPath();
          for (let i = 0; i < 280; i++) {
            const theta = i * 0.04 + angle + armOffset;
            const r = Math.pow(1.618, (i * 0.04) * 0.28) * (6 * dpr);
            const x = cx + Math.cos(theta) * r;
            const y = cy + Math.sin(theta) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }

        // Animated Quantum Particles traversing the Phi curves
        ctx.shadowBlur = 8 * dpr;
        particles.forEach((p) => {
          p.theta += p.speed;
          if (p.theta > 5) p.theta = 0.2;
          const armOffset = (p.arm * Math.PI * 2) / arms;
          const theta = p.theta + angle + armOffset;
          const r = Math.pow(1.618, p.theta * 0.28) * (6 * dpr);
          const x = cx + Math.cos(theta) * r;
          const y = cy + Math.sin(theta) * r;

          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = '#5cd6e8';
          ctx.beginPath();
          ctx.arc(x, y, p.rad * dpr, 0, Math.PI * 2);
          ctx.fill();
        });

        // Golden Ratio Center Singularity
        ctx.shadowBlur = 16 * dpr;
        ctx.shadowColor = '#e8b45a';
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx, cy, 4 * dpr, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
        requestAnimationFrame(drawPhi);
      }
      drawPhi();
    }
  }

  // Solfeggio 9 Frequencies soundboard
  const solfGrid = document.getElementById('solfGrid');
  if (solfGrid) {
    const solfs = [
      { hz: 174, title: '174 Гц · Обезболивание и основа', desc: 'Устранение физической боли, глубинное заземление' },
      { hz: 285, title: '285 Гц · Регенерация тканей', desc: 'Клеточное исцеление, восстановление структуры поля' },
      { hz: 396, title: '396 Гц · Освобождение от вины и страха', desc: 'Трансформация блокировок в чистую силу' },
      { hz: 417, title: '417 Гц · Растворение негативных ситуаций', desc: 'Очищение кармических узлов и запуск перемен' },
      { hz: 528, title: '528 Гц · Трансформация и ДНК-исцеление', desc: 'Частота чудес, гармонизация клеточного матрикса' },
      { hz: 639, title: '639 Гц · Гармония отношений и единство', desc: 'Сердечный резонанс, притяжение родственных душ' },
      { hz: 741, title: '741 Гц · Пробуждение интуиции и очищение', desc: 'Ясность сознания, детокс ментального поля' },
      { hz: 852, title: '852 Гц · Возвращение к духовному порядку', desc: 'Открытие третьего глаза, сонастройка с высшим Я' },
      { hz: 963, title: '963 Гц · Божественное сознание и свет', desc: 'Коронная чакра, чистое квантовое единство' }
    ];

    solfGrid.innerHTML = solfs
      .map(
        (s) => `
      <div class="panel solf-card" data-hz="${s.hz}" style="display:flex; flex-direction:column; justify-content:space-between">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px">
            <span style="font-size:15px; font-weight:800; color:var(--gold); font-family:monospace">${s.hz} Гц</span>
            <span class="chip" style="font-size:10px; padding:2px 6px">Solfeggio</span>
          </div>
          <div style="font-size:12px; font-weight:600; color:var(--text); margin-bottom:4px">${s.title}</div>
          <div style="font-size:11px; opacity:0.75; line-height:1.4; margin-bottom:10px">${s.desc}</div>
        </div>
        <div style="display:flex; gap:6px">
          <button class="btn btn-solf-drone" data-hz="${s.hz}" style="font-size:11px; flex:1">🔊 Тон</button>
          <button class="btn btn-solf-breath" data-hz="${s.hz}" style="font-size:11px; flex:1">🌀 Дыхание</button>
        </div>
      </div>
    `
      )
      .join('');

    solfGrid.addEventListener('click', (e) => {
      const bDrone = (e.target as HTMLElement).closest('.btn-solf-drone') as HTMLElement | null;
      if (bDrone && bDrone.dataset.hz) {
        const hz = Number(bDrone.dataset.hz);
        const droneId = `solf_${hz}`;
        const active = engine.toggleDrone(droneId, hz, { beatHz: 7.83, waveform: 'sine', lfoDepth: 0.35 });
        bDrone.innerText = active ? '⏹ Стоп' : '🔊 Тон';
        bDrone.classList.toggle('gold', active);
        triggerVibration([50]);
        engine.toast(active ? `🔊 Непрерывный резонанс <b>${hz} Гц</b> активирован (+ Шуман 7.83 Гц)` : `⏹ Остановлен ${hz} Гц`);
      }

      const bBreath = (e.target as HTMLElement).closest('.btn-solf-breath') as HTMLElement | null;
      if (bBreath && bBreath.dataset.hz) {
        const hz = Number(bBreath.dataset.hz);
        openUniversalBreathModal({ hz: hz, preset: 'coherence' });
      }
    });
  }

  // Planetary Field
  const planeCanvas = document.getElementById('planeCanvas') as HTMLCanvasElement | null;
  const planeStats = document.getElementById('planeStats');
  if (planeCanvas && planeStats) {
    const ctx = planeCanvas.getContext('2d');
    if (ctx) {
      let t = 0;
      function drawPlane() {
        t += 0.02;
        const w = (planeCanvas!.width = 280);
        const h = (planeCanvas!.height = 160);
        const cx = w / 2;
        const cy = h / 2;

        ctx!.clearRect(0, 0, w, h);

        // Pulsing earth orb
        const r = 40 + Math.sin(t) * 2;
        ctx!.fillStyle = 'rgba(70, 195, 157, 0.2)';
        ctx!.beginPath();
        ctx!.arc(cx, cy, r + 15, 0, Math.PI * 2);
        ctx!.fill();

        ctx!.fillStyle = '#46c39d';
        ctx!.beginPath();
        ctx!.arc(cx, cy, r, 0, Math.PI * 2);
        ctx!.fill();

        requestAnimationFrame(drawPlane);
      }
      drawPlane();

      planeStats.innerHTML = `
        <div style="font-size:12px; margin-top:8px">
          Активных квантовых узлов Земли: <b style="color:var(--ok)">14 820+</b> · Резонанс поля: <b>100%</b>
        </div>
      `;
    }
  }

  const btnSendPlanePulse = document.getElementById('btnSendPlanePulse');
  const inPlaneDedication = document.getElementById('inPlaneDedication') as HTMLInputElement | null;
  btnSendPlanePulse?.addEventListener('click', () => {
    const text = inPlaneDedication?.value.trim() || 'Любовь, свет и мир всей планете Земля';
    engine.addQuanta(5, `Планетарный импульс: ${text.slice(0, 25)}`);
    engine.toast(`✨ Импульс «${text}» направлен в единое планетарное поле! Когерентность 100%.`);
    engine.playTone(528, 1.2);
    if (inPlaneDedication) inPlaneDedication.value = '';
  });

  // Operator Path
  const pathBox = document.getElementById('pathBox');
  if (pathBox) {
    const levels = [
      { lvl: 'I', name: 'Наблюдатель', q: 0 },
      { lvl: 'II', name: 'Искатель', q: 15 },
      { lvl: 'III', name: 'Резонатор', q: 40 },
      { lvl: 'IV', name: 'Проводник', q: 80 },
      { lvl: 'V', name: 'Алхимик', q: 150 },
      { lvl: 'VI', name: 'Хранитель', q: 250 },
      { lvl: 'VII', name: 'Мастер', q: 350 },
      { lvl: 'VIII', name: 'Творец', q: 500 },
      { lvl: 'IX', name: 'Архитектор', q: 700 },
      { lvl: 'X', name: 'Демиург', q: 1000 }
    ];

    pathBox.innerHTML = `
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(130px, 1fr)); gap:8px">
        ${levels
          .map((l, i) => {
            const active = engine.state.level >= i + 1;
            return `
            <div style="padding:8px; border-radius:6px; background:${active ? 'rgba(232,180,90,0.1)' : 'rgba(255,255,255,0.03)'}; border:1px solid ${active ? 'var(--gold)' : 'var(--line)'}">
              <div style="font-weight:700; color:${active ? 'var(--gold)' : 'inherit'}">${l.lvl}. ${l.name}</div>
              <div style="font-size:11px; opacity:0.8">${l.q} ◈ квантов</div>
            </div>
          `;
          })
          .join('')}
      </div>
    `;
  }
}

// 19. MOON & WHEEL OF YEAR
function initMoonAndWheel() {
  const moonData = document.getElementById('moonData');
  const moonRecs = document.getElementById('moonRecs');
  if (moonData && moonRecs) {
    moonData.innerHTML = `
      <div style="font-size:15px; font-weight:700; color:var(--gold)">Растущая Луна · 12-й лунный день</div>
      <div style="font-size:12px; opacity:0.85; margin-top:4px">Освещённость: 84% · Знак зодиака: Лев · Энергия сердца и творчества</div>
    `;
    moonRecs.innerHTML = `
      <div style="font-size:13px; line-height:1.6">
        <b>Рекомендация Луны:</b> Благоприятный период для проявления лидерских качеств, щедрости и запуска творческих проектов. Вода и мысли сегодня обладают повышенной структурированностью.
      </div>
    `;
  }

  const wheelCanvas = document.getElementById('wheelCanvas') as HTMLCanvasElement | null;
  const wheelInfo = document.getElementById('wheelInfo');
  if (wheelCanvas && wheelInfo) {
    const ctx = wheelCanvas.getContext('2d');
    if (ctx) {
      const w = (wheelCanvas.width = 240);
      const h = (wheelCanvas.height = 240);
      const cx = w / 2;
      const cy = h / 2;
      const r = 90;

      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(232, 180, 90, 0.4)';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.strokeStyle = 'rgba(92, 214, 232, 0.3)';
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
      }

      wheelInfo.innerHTML = `
        <div style="font-size:13px; margin-top:8px">
          Текущая солнечная четверть: <b style="color:var(--gold)">Остара (Весеннее Равноденствие)</b> · Пробуждение жизни и квантовый рост.
        </div>
      `;
    }
  }
}

// 20. BIO-COMPASS & GRATITUDE GARDEN (SEED TO FLOWER GROWTH)
function initBioCompassAndGarden() {
  const compBox = document.getElementById('compBox');
  if (compBox) {
    const hours = new Date().getHours();
    compBox.innerHTML = `
      <div style="font-size:14px; font-weight:700; color:var(--cyan); margin-bottom:8px">Текущий час: ${hours}:00 — Активность меридиана</div>
      <div style="font-size:13px; line-height:1.6">
        В данный отрезок времени естественные биоритмы организма ориентированы на максимальную концентрацию внимания и гармонизацию нервной системы. Рекомендуется пить чистую воду и поддерживать ровное дыхание.
      </div>
    `;
  }

  const gratForm = document.getElementById('gratForm') as HTMLFormElement | null;
  const gratGarden = document.getElementById('gratGarden');

  gratForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('gratText') as HTMLInputElement | null;
    const val = input?.value.trim();
    if (!val) return;

    engine.addFlower(val);
    if (input) input.value = '';
    renderGarden();
  });

  function renderGarden() {
    if (!gratGarden) return;
    const flowers = engine.state.flowers || [];

    if (flowers.length === 0) {
      gratGarden.innerHTML = '<div style="font-size:12px; opacity:0.6; padding:12px">Сад ждёт первых семян. Посадите семя благодарности выше!</div>';
      return;
    }

    const stageNames = ['🌱 Семя', '🌿 Росток', '🌷 Бутон', '🌸 Цветущий Лотос'];
    const flowerIcons = ['🌱', '🌿', '🌷', '🌸'];

    gratGarden.innerHTML = `
      <div class="flowers-grid-wrap">
        ${flowers
          .map((f) => {
            const stage = Math.min(f.waters, 3);
            const icon = flowerIcons[stage];
            const isBloomed = f.waters >= 3;
            return `
          <div class="flower-card ${isBloomed ? 'bloomed' : ''}" style="border:1px solid ${f.color}">
            <div class="flower-icon-wrap" style="color:${f.color}">
              <span class="flower-emoji">${icon}</span>
            </div>
            <div class="flower-stage-badge" style="color:${f.color}">
              ${stageNames[stage]} (Фаза ${stage + 1}/4)
            </div>
            <div class="flower-text">«${f.text}»</div>
            <div class="flower-meta">
              <span>Посажено: ${f.date}</span>
              ${isBloomed ? `<span style="color:var(--gold); font-weight:700">★ Расцвёл Лотос</span>` : `<span>Поливов: ${f.waters}/3</span>`}
            </div>
            ${
              !isBloomed
                ? `<button class="btn btn-sm btn-water-flower" data-id="${f.id}" style="width:100%; margin-top:8px">💧 Полить благодарностью (+2 ◈)</button>`
                : `<button class="btn btn-sm btn-voice-flower" data-text="${f.text.replace(/"/g, '&quot;')}" style="width:100%; margin-top:8px; border-color:${f.color}">🔊 Озвучить лотос</button>`
            }
          </div>
        `;
          })
          .join('')}
      </div>
    `;
  }

  gratGarden?.addEventListener('click', (e) => {
    const waterBtn = (e.target as HTMLElement).closest('.btn-water-flower') as HTMLElement | null;
    if (waterBtn && waterBtn.dataset.id) {
      engine.waterFlower(waterBtn.dataset.id);
      renderGarden();
    }
    const voiceBtn = (e.target as HTMLElement).closest('.btn-voice-flower') as HTMLElement | null;
    if (voiceBtn && voiceBtn.dataset.text) {
      engine.speak(`Благодарность в лотосе: ${voiceBtn.dataset.text}`);
    }
  });

  renderGarden();
}

// 21. MODALS & FABS
function openModal(id: string) {
  const m = document.getElementById(id);
  if (m) m.hidden = false;
  if (id === 'mdlBreath') {
    openUniversalBreathModal();
  } else if (id === 'mdlAlignmentInsight') {
    window.dispatchEvent(new CustomEvent('quantum:openAlignmentInsight'));
  }
}

let modalBreathInterval: any = null;
let modalStopwatchInterval: any = null;
let modalPracticeState = {
  code: 'ΞУД·4·8·60',
  title: 'Код Абсолютной Удачи',
  hz: 528,
  desc: '',
  elapsedSec: 0,
  cycles: 0,
  phaseIdx: 0,
  timeLeftInPhase: 4,
  isPaused: false,
  isSoundOn: true,
  quantaEarned: 0,
};

const PRACTICE_PHASES = [
  { name: 'ВДОХ', seconds: 4, scale: 1.35, color: '#5cd6e8', shadow: 'rgba(92,214,232,0.6)', prompt: 'Вдыхайте квантовый свет и расширение' },
  { name: 'ЗАДЕРЖКА', seconds: 4, scale: 1.35, color: '#e8b45a', shadow: 'rgba(232,180,90,0.6)', prompt: 'Синхронизация кода в поле сознания' },
  { name: 'ВЫДОХ', seconds: 4, scale: 0.85, color: '#46c39d', shadow: 'rgba(70,195,157,0.6)', prompt: 'Отпускание сомнений и фиксация намерения' },
  { name: 'ПОКОЙ', seconds: 4, scale: 0.85, color: 'rgba(92,214,232,0.7)', shadow: 'rgba(92,214,232,0.3)', prompt: 'Квантовая тишина и закрепление матрицы' },
];

function formatTimeSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function updatePracticeOrbUI() {
  const curPhase = PRACTICE_PHASES[modalPracticeState.phaseIdx];
  const elOrb = document.getElementById('mcaBreathOrb');
  const elPhase = document.getElementById('mcaBreathPhase');
  const elSec = document.getElementById('mcaBreathSec');
  const elHint = document.getElementById('mcaBreathHint');
  const elStopwatch = document.getElementById('mcaStopwatch');
  const elCycles = document.getElementById('mcaCycles');
  const elCoherence = document.getElementById('mcaCoherence');
  const elQuanta = document.getElementById('mcaQuantaEarned');

  if (elOrb) {
    elOrb.style.transform = `scale(${curPhase.scale})`;
    elOrb.style.borderColor = curPhase.color;
    elOrb.style.boxShadow = `0 0 35px ${curPhase.shadow}, inset 0 0 25px ${curPhase.shadow}`;
  }
  if (elPhase) {
    elPhase.innerText = curPhase.name;
    elPhase.style.color = curPhase.color;
  }
  if (elSec) {
    elSec.innerText = String(modalPracticeState.timeLeftInPhase);
  }
  if (elHint) {
    elHint.innerText = curPhase.prompt;
  }
  if (elStopwatch) {
    elStopwatch.innerText = formatTimeSec(modalPracticeState.elapsedSec);
  }
  if (elCycles) {
    elCycles.innerText = String(modalPracticeState.cycles);
  }
  if (elCoherence) {
    const coh = Math.min(100, 94 + modalPracticeState.cycles * 2);
    elCoherence.innerText = `${coh}%`;
  }
  if (elQuanta) {
    elQuanta.innerText = `+${modalPracticeState.quantaEarned} ◈`;
  }
}

function openModalCodePractice(code: string, title: string, hz: number, desc: string) {
  modalPracticeState.code = code;
  modalPracticeState.title = title;
  modalPracticeState.hz = hz;
  modalPracticeState.desc = desc;
  modalPracticeState.elapsedSec = 0;
  modalPracticeState.cycles = 0;
  modalPracticeState.phaseIdx = 0;
  modalPracticeState.timeLeftInPhase = PRACTICE_PHASES[0].seconds;
  modalPracticeState.isPaused = false;
  modalPracticeState.isSoundOn = true;
  modalPracticeState.quantaEarned = 0;

  // Set modal text elements
  const elCodeBadge = document.getElementById('mcaCodeBadge');
  const elTitle = document.getElementById('mcaCodeTitle');
  const elFreqBadge = document.getElementById('mcaFreqBadge');
  const elDesc = document.getElementById('mcaCodeDesc');
  const elSoundToggle = document.getElementById('mcaSoundToggle');

  if (elCodeBadge) elCodeBadge.innerText = code;
  if (elTitle) elTitle.innerText = title;
  if (elFreqBadge) elFreqBadge.innerText = `${hz} Гц · Резонанс Сольфеджио`;
  if (elDesc) elDesc.innerText = desc || 'Удерживайте фокус на коде во время дыхательного цикла для фиксации волновой функции.';
  if (elSoundToggle) elSoundToggle.innerText = '🔊 Звук: 100%';

  // Highlight active frequency chip
  document.querySelectorAll('.mca-freq-btn').forEach((btn) => {
    const bHz = Number((btn as HTMLElement).dataset.hz);
    if (bHz === hz) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  openModal('mdlCodeActivation');

  // Start sound & timers
  startModalAudioDrone(hz);
  startModalPracticeTimers();
  updatePracticeOrbUI();

  // Bind interactive handlers
  setupModalPracticeHandlers();
}

function startModalAudioDrone(hz: number) {
  if (modalPracticeState.isSoundOn) {
    engine.startDrone('modal_code_practice', hz, 0.07);
  }
}

function stopModalAudioDrone() {
  engine.stopDrone('modal_code_practice');
}

function startModalPracticeTimers() {
  clearInterval(modalBreathInterval);
  clearInterval(modalStopwatchInterval);

  // Stopwatch timer (every 1 second)
  modalStopwatchInterval = setInterval(() => {
    if (modalPracticeState.isPaused) return;
    modalPracticeState.elapsedSec++;
    const elStopwatch = document.getElementById('mcaStopwatch');
    if (elStopwatch) {
      elStopwatch.innerText = formatTimeSec(modalPracticeState.elapsedSec);
    }
  }, 1000);

  // Breathing Phase Timer (every 1 second)
  modalBreathInterval = setInterval(() => {
    if (modalPracticeState.isPaused) return;

    modalPracticeState.timeLeftInPhase--;
    if (modalPracticeState.timeLeftInPhase <= 0) {
      modalPracticeState.phaseIdx = (modalPracticeState.phaseIdx + 1) % PRACTICE_PHASES.length;
      const cur = PRACTICE_PHASES[modalPracticeState.phaseIdx];
      modalPracticeState.timeLeftInPhase = cur.seconds;

      // Completed full 4-phase cycle
      if (modalPracticeState.phaseIdx === 0) {
        modalPracticeState.cycles++;
        modalPracticeState.quantaEarned += 5;
        engine.addQuanta(5, `Цикл практики кода ${modalPracticeState.code}`);
        if (modalPracticeState.isSoundOn) {
          engine.playTone(modalPracticeState.hz * 1.5, 0.35, 'sine');
        }
      } else {
        if (modalPracticeState.isSoundOn) {
          engine.playTone(modalPracticeState.hz, 0.2, 'sine');
        }
      }
    }

    updatePracticeOrbUI();
  }, 1000);
}

function setupModalPracticeHandlers() {
  // Copy code buttons
  const btnCopy = document.getElementById('mcaBtnCopyCode');
  const codeBadge = document.getElementById('mcaCodeBadge');
  const handleCopy = () => {
    navigator.clipboard.writeText(modalPracticeState.code);
    engine.toast(`✓ Код <b>${modalPracticeState.code}</b> скопирован!`);
    engine.playTone(741, 0.2);
  };
  if (btnCopy) btnCopy.onclick = handleCopy;
  if (codeBadge) codeBadge.onclick = handleCopy;

  // Sound toggle button
  const btnSound = document.getElementById('mcaSoundToggle');
  if (btnSound) {
    btnSound.onclick = () => {
      modalPracticeState.isSoundOn = !modalPracticeState.isSoundOn;
      btnSound.innerText = modalPracticeState.isSoundOn ? '🔊 Звук: 100%' : '🔇 Без звука';
      btnSound.className = modalPracticeState.isSoundOn ? 'btn btn-sm gold mca-sound-btn' : 'btn btn-sm mca-sound-btn';
      if (modalPracticeState.isSoundOn) {
        engine.startDrone('modal_code_practice', modalPracticeState.hz, 0.07);
        engine.toast(`🔊 Звук включен: ${modalPracticeState.hz} Гц (непрерывный тон)`);
      } else {
        engine.stopDrone('modal_code_practice');
        engine.toast('🔇 Звук выключен');
      }
    };
  }

  // Solfeggio frequency switcher chips
  document.querySelectorAll('.mca-freq-btn').forEach((btn) => {
    (btn as HTMLElement).onclick = () => {
      const newHz = Number((btn as HTMLElement).dataset.hz || 528);
      modalPracticeState.hz = newHz;

      document.querySelectorAll('.mca-freq-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const elFreqBadge = document.getElementById('mcaFreqBadge');
      if (elFreqBadge) elFreqBadge.innerText = `${newHz} Гц · Резонанс Сольфеджио`;

      if (modalPracticeState.isSoundOn) {
        engine.startDrone('modal_code_practice', newHz, 0.07);
      }
      engine.toast(`🎚 Переключено на частоту <b>${newHz} Гц</b> (плавный переход тона)`);
    };
  });

  // Pause / Resume
  const btnPause = document.getElementById('mcaBtnPause');
  if (btnPause) {
    btnPause.onclick = () => {
      modalPracticeState.isPaused = !modalPracticeState.isPaused;
      btnPause.innerText = modalPracticeState.isPaused ? '▶ Продолжить' : '⏸ Пауза';
      btnPause.className = modalPracticeState.isPaused ? 'btn gold' : 'btn';
      if (modalPracticeState.isPaused) {
        engine.stopDrone('modal_code_practice');
        engine.toast('⏸ Практика приостановлена');
      } else {
        if (modalPracticeState.isSoundOn) {
          engine.startDrone('modal_code_practice', modalPracticeState.hz, 0.07);
        }
        engine.toast('▶ Практика продолжена');
      }
    };
  }

  // Reset
  const btnReset = document.getElementById('mcaBtnReset');
  if (btnReset) {
    btnReset.onclick = () => {
      modalPracticeState.elapsedSec = 0;
      modalPracticeState.cycles = 0;
      modalPracticeState.phaseIdx = 0;
      modalPracticeState.timeLeftInPhase = PRACTICE_PHASES[0].seconds;
      modalPracticeState.isPaused = false;
      if (btnPause) {
        btnPause.innerText = '⏸ Пауза';
        btnPause.className = 'btn';
      }
      if (modalPracticeState.isSoundOn) {
        engine.startDrone('modal_code_practice', modalPracticeState.hz, 0.07);
      }
      updatePracticeOrbUI();
      engine.toast('🔄 Секундомер и циклы сброшены');
    };
  }

  // Download card
  const btnDl = document.getElementById('btnDownloadCodeCard');
  if (btnDl) {
    btnDl.onclick = () => {
      downloadSingleCodeCard(
        modalPracticeState.code,
        modalPracticeState.title,
        modalPracticeState.hz,
        modalPracticeState.desc,
        engine.state.name || 'Оператор'
      );
      engine.toast('📥 Карточка сакрального кода сохранена в Ultra HD!');
    };
  }

  // Complete Practice & Claim Quanta
  const btnComplete = document.getElementById('mcaBtnComplete');
  if (btnComplete) {
    btnComplete.onclick = () => {
      const bonus = 25;
      engine.addQuanta(bonus, `Завершение активации сакрального кода ${modalPracticeState.code}`);
      engine.stopDrone('modal_code_practice');
      engine.playTone(963, 1.2, 'sine');
      engine.toast(`✦ Сакральная практика зафиксирована! Начислено <b>+${bonus} ◈</b>`);
      
      closeModal('mdlCodeActivation');
    };
  }
}

function stopModalBreathing() {
  clearInterval(modalBreathInterval);
  clearInterval(modalStopwatchInterval);
  modalBreathInterval = null;
  modalStopwatchInterval = null;
  stopModalAudioDrone();
}

// Sacred Amulet & Yantra Meditation Modal Controller
let modalAmuletBreathInterval: any = null;
let modalAmuletStopwatchInterval: any = null;
let modalAmuletPracticeState = {
  amuletId: 'shri_yantra',
  name: 'Шри Янтра',
  icon: '🔯',
  hz: 528,
  beatHz: 10.0,
  mantra: 'ОМ ШРИМ ХРИМ КЛИМ...',
  desc: '',
  elapsedSec: 0,
  cycles: 0,
  phaseIdx: 0,
  timeLeftInPhase: 4,
  isPaused: false,
  isSoundOn: true,
  quantaEarned: 0,
};

function updateAmuletPracticeUI() {
  const curPhase = PRACTICE_PHASES[modalAmuletPracticeState.phaseIdx];
  const elOrb = document.getElementById('mamBreathOrb');
  const elPhase = document.getElementById('mamBreathPhase');
  const elSec = document.getElementById('mamBreathSec');
  const elHint = document.getElementById('mamBreathHint');
  const elStopwatch = document.getElementById('mamStopwatch');
  const elCycles = document.getElementById('mamCycles');
  const elCoherence = document.getElementById('mamCoherence');
  const elQuanta = document.getElementById('mamQuantaEarned');

  if (elOrb) {
    elOrb.style.transform = `scale(${curPhase.scale})`;
    elOrb.style.borderColor = curPhase.color;
    elOrb.style.boxShadow = `0 0 35px ${curPhase.shadow}, inset 0 0 25px ${curPhase.shadow}`;
  }
  if (elPhase) {
    elPhase.innerText = curPhase.name;
    elPhase.style.color = curPhase.color;
  }
  if (elSec) {
    elSec.innerText = String(modalAmuletPracticeState.timeLeftInPhase);
  }
  if (elHint) {
    elHint.innerText = curPhase.prompt;
  }
  if (elStopwatch) {
    elStopwatch.innerText = formatTimeSec(modalAmuletPracticeState.elapsedSec);
  }
  if (elCycles) {
    elCycles.innerText = String(modalAmuletPracticeState.cycles);
  }
  if (elCoherence) {
    const coh = Math.min(100, 94 + modalAmuletPracticeState.cycles * 2);
    elCoherence.innerText = `${coh}%`;
  }
  if (elQuanta) {
    elQuanta.innerText = `+${modalAmuletPracticeState.quantaEarned} ◈`;
  }
}

function startAmuletAudioDrone() {
  if (modalAmuletPracticeState.isSoundOn) {
    engine.startDrone(
      'amulet_meditation_drone',
      modalAmuletPracticeState.hz,
      0.08,
      { beatHz: modalAmuletPracticeState.beatHz, waveform: 'sine' }
    );
  }
}

function stopAmuletAudioDrone() {
  engine.stopDrone('amulet_meditation_drone');
}

function startAmuletPracticeTimers() {
  clearInterval(modalAmuletBreathInterval);
  clearInterval(modalAmuletStopwatchInterval);

  modalAmuletStopwatchInterval = setInterval(() => {
    if (modalAmuletPracticeState.isPaused) return;
    modalAmuletPracticeState.elapsedSec++;
    const elStopwatch = document.getElementById('mamStopwatch');
    if (elStopwatch) {
      elStopwatch.innerText = formatTimeSec(modalAmuletPracticeState.elapsedSec);
    }
  }, 1000);

  modalAmuletBreathInterval = setInterval(() => {
    if (modalAmuletPracticeState.isPaused) return;

    modalAmuletPracticeState.timeLeftInPhase--;
    if (modalAmuletPracticeState.timeLeftInPhase <= 0) {
      modalAmuletPracticeState.phaseIdx = (modalAmuletPracticeState.phaseIdx + 1) % PRACTICE_PHASES.length;
      const cur = PRACTICE_PHASES[modalAmuletPracticeState.phaseIdx];
      modalAmuletPracticeState.timeLeftInPhase = cur.seconds;

      if (modalAmuletPracticeState.phaseIdx === 0) {
        modalAmuletPracticeState.cycles++;
        modalAmuletPracticeState.quantaEarned += 5;
        engine.addQuanta(5, `Цикл медитации оберега ${modalAmuletPracticeState.name}`);
        if (modalAmuletPracticeState.isSoundOn) {
          engine.playTone(modalAmuletPracticeState.hz * 1.5, 0.35, 'sine');
        }
      } else {
        if (modalAmuletPracticeState.isSoundOn) {
          engine.playTone(modalAmuletPracticeState.hz, 0.2, 'sine');
        }
      }
    }

    updateAmuletPracticeUI();
  }, 1000);
}

function stopModalAmuletMeditation() {
  clearInterval(modalAmuletBreathInterval);
  clearInterval(modalAmuletStopwatchInterval);
  modalAmuletBreathInterval = null;
  modalAmuletStopwatchInterval = null;
  stopAmuletAudioDrone();
}

function openModalAmuletMeditation(amulet: any) {
  modalAmuletPracticeState.amuletId = amulet.id;
  modalAmuletPracticeState.name = amulet.name;
  modalAmuletPracticeState.icon = amulet.icon || '🔯';
  modalAmuletPracticeState.hz = amulet.hz || 528;
  modalAmuletPracticeState.beatHz = 10.0;
  modalAmuletPracticeState.mantra = amulet.mantra || 'ОМ';
  modalAmuletPracticeState.desc = amulet.desc || '';
  modalAmuletPracticeState.elapsedSec = 0;
  modalAmuletPracticeState.cycles = 0;
  modalAmuletPracticeState.phaseIdx = 0;
  modalAmuletPracticeState.timeLeftInPhase = PRACTICE_PHASES[0].seconds;
  modalAmuletPracticeState.isPaused = false;
  modalAmuletPracticeState.isSoundOn = true;
  modalAmuletPracticeState.quantaEarned = 0;

  const elIcon = document.getElementById('mamIcon');
  const elName = document.getElementById('mamAmuletName');
  const elCategoryBadge = document.getElementById('mamCategoryBadge');
  const elFreqBadge = document.getElementById('mamFreqBadge');
  const elWaveBadge = document.getElementById('mamWaveStateBadge');
  const elMantra = document.getElementById('mamMantraText');
  const elDesc = document.getElementById('mamAmuletDesc');
  const elSoundToggle = document.getElementById('mamSoundToggle');

  if (elIcon) elIcon.innerText = amulet.icon || '🔯';
  if (elName) elName.innerText = `${amulet.name} · Сакральная Медитация & Резонанс`;
  if (elCategoryBadge) elCategoryBadge.innerText = amulet.categoryLabel || 'САКРАЛЬНАЯ ГЕОМЕТРИЯ';
  if (elFreqBadge) elFreqBadge.innerText = `${amulet.hz} Гц · Непрерывный резонанс`;
  if (elWaveBadge) elWaveBadge.innerText = '🧘 Альфа (10.0 Гц)';
  if (elMantra) elMantra.innerText = `«${amulet.mantra}»`;
  if (elDesc) elDesc.innerText = amulet.desc;
  if (elSoundToggle) {
    elSoundToggle.innerText = '🔊 Звук включен';
    elSoundToggle.className = 'btn btn-sm gold mca-sound-btn';
  }

  // Highlight active chips
  document.querySelectorAll('.mam-freq-btn').forEach((btn) => {
    const bHz = Number((btn as HTMLElement).dataset.hz);
    btn.classList.toggle('active', bHz === amulet.hz);
  });
  document.querySelectorAll('.mam-bwave-btn').forEach((btn) => {
    btn.classList.toggle('active', (btn as HTMLElement).dataset.beat === '10');
  });

  // Render spinning geometry on canvas
  const spinContainer = document.getElementById('mamSpinningMandala');
  if (spinContainer) {
    spinContainer.innerHTML = '';
    const cv = document.createElement('canvas');
    cv.width = 240;
    cv.height = 240;
    cv.style.width = '100%';
    cv.style.height = '100%';
    const ctx = cv.getContext('2d');
    if (ctx) {
      drawSacredGeometry(ctx, amulet.id, 120, 120, 100, '#e8b45a', '#5cd6e8', true);
    }
    spinContainer.appendChild(cv);
  }

  openModal('mdlAmuletMeditation');

  startAmuletAudioDrone();
  startAmuletPracticeTimers();
  updateAmuletPracticeUI();
  setupAmuletModalHandlers();
}

function setupAmuletModalHandlers() {
  const btnSound = document.getElementById('mamSoundToggle');
  if (btnSound) {
    btnSound.onclick = () => {
      modalAmuletPracticeState.isSoundOn = !modalAmuletPracticeState.isSoundOn;
      btnSound.innerText = modalAmuletPracticeState.isSoundOn ? '🔊 Звук включен' : '🔇 Без звука';
      btnSound.className = modalAmuletPracticeState.isSoundOn ? 'btn btn-sm gold mca-sound-btn' : 'btn btn-sm mca-sound-btn';
      if (modalAmuletPracticeState.isSoundOn) {
        startAmuletAudioDrone();
        engine.toast(`🔊 Звук оберега включен: ${modalAmuletPracticeState.hz} Гц + ${modalAmuletPracticeState.beatHz} Гц вибро-пульсация`);
      } else {
        stopAmuletAudioDrone();
        engine.toast('🔇 Звук выключен');
      }
    };
  }

  // Solfeggio frequency switcher
  document.querySelectorAll('.mam-freq-btn').forEach((btn) => {
    (btn as HTMLElement).onclick = () => {
      const newHz = Number((btn as HTMLElement).dataset.hz || 528);
      modalAmuletPracticeState.hz = newHz;

      document.querySelectorAll('.mam-freq-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const elFreqBadge = document.getElementById('mamFreqBadge');
      if (elFreqBadge) elFreqBadge.innerText = `${newHz} Гц · Непрерывный резонанс`;

      if (modalAmuletPracticeState.isSoundOn) {
        engine.setDroneFrequency('amulet_meditation_drone', newHz, modalAmuletPracticeState.beatHz);
      }
      engine.toast(`🎚 Тон оберега переключен на <b>${newHz} Гц</b>`);
    };
  });

  // Brainwave pulse switcher
  document.querySelectorAll('.mam-bwave-btn').forEach((btn) => {
    (btn as HTMLElement).onclick = () => {
      const newBeat = Number((btn as HTMLElement).dataset.beat ?? 10);
      modalAmuletPracticeState.beatHz = newBeat;

      document.querySelectorAll('.mam-bwave-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const elWaveBadge = document.getElementById('mamWaveStateBadge');
      if (elWaveBadge) {
        elWaveBadge.innerText = (btn as HTMLElement).innerText;
      }

      if (modalAmuletPracticeState.isSoundOn) {
        engine.setDroneBeatFrequency('amulet_meditation_drone', newBeat);
      }
      engine.toast(`🧠 Модуляция мозговой волны: <b>${(btn as HTMLElement).innerText}</b>`);
    };
  });

  // Pause / Resume
  const btnPause = document.getElementById('mamBtnPause');
  if (btnPause) {
    btnPause.onclick = () => {
      modalAmuletPracticeState.isPaused = !modalAmuletPracticeState.isPaused;
      btnPause.innerText = modalAmuletPracticeState.isPaused ? '▶ Продолжить' : '⏸ Пауза';
      btnPause.className = modalAmuletPracticeState.isPaused ? 'btn gold' : 'btn';
      if (modalAmuletPracticeState.isPaused) {
        engine.pauseDrone('amulet_meditation_drone');
        engine.toast('⏸ Медитация приостановлена');
      } else {
        engine.resumeDrone('amulet_meditation_drone');
        engine.toast('▶ Медитация продолжена');
      }
    };
  }

  // Reset
  const btnReset = document.getElementById('mamBtnReset');
  if (btnReset) {
    btnReset.onclick = () => {
      modalAmuletPracticeState.elapsedSec = 0;
      modalAmuletPracticeState.cycles = 0;
      modalAmuletPracticeState.phaseIdx = 0;
      modalAmuletPracticeState.timeLeftInPhase = PRACTICE_PHASES[0].seconds;
      modalAmuletPracticeState.isPaused = false;
      if (btnPause) {
        btnPause.innerText = '⏸ Пауза';
        btnPause.className = 'btn';
      }
      if (modalAmuletPracticeState.isSoundOn) {
        startAmuletAudioDrone();
      }
      updateAmuletPracticeUI();
      engine.toast('🔄 Секундомер и циклы сброшены');
    };
  }

  // Download 8K Wallpaper
  const btnDl = document.getElementById('mamBtnDownload8K');
  if (btnDl) {
    btnDl.onclick = () => {
      const amulet = SACRED_AMULETS.find((a) => a.id === modalAmuletPracticeState.amuletId);
      if (amulet) {
        downloadAmulet8K(amulet, engine.state.name || 'Оператор', engine.state.dob || '1995-01-01');
        engine.toast(`📥 Оберег <b>${amulet.name}</b> успешно экспортирован в 8K Ultra HD!`);
        engine.addQuanta(15, `Экспорт оберега ${amulet.name} 8K`);
      }
    };
  }

  // Complete Meditation
  const btnComplete = document.getElementById('mamBtnComplete');
  if (btnComplete) {
    btnComplete.onclick = () => {
      const bonus = 25;
      engine.addQuanta(bonus, `Завершение медитации на сакральный оберег ${modalAmuletPracticeState.name}`);
      engine.stopDrone('amulet_meditation_drone');
      engine.playTone(963, 1.2, 'sine');
      engine.toast(`✦ Сакральная медитация завершена! Начислено <b>+${bonus} ◈</b>`);
      closeModal('mdlAmuletMeditation');
    };
  }
}

// ==========================================
// UNIVERSAL QUANTUM BREATHING & FREQUENCY PRACTICE ENGINE (for mdlBreath)
// ==========================================
interface BreathPhaseConfig {
  name: string;
  seconds: number;
  scale: number;
  color: string;
  shadow: string;
  prompt: string;
}

interface BreathPresetConfig {
  id: string;
  name: string;
  title: string;
  sub: string;
  hz: number;
  beat: number;
  brainwaveLabel: string;
  phases: BreathPhaseConfig[];
}

const UNIVERSAL_BREATH_PRESETS: Record<string, BreathPresetConfig> = {
  coherence: {
    id: 'coherence',
    name: '🌊 Квантовая Когерентность',
    title: 'Синхронизация Сердечно-Мозговой Когерентности',
    sub: '5.5s · 5.5s',
    hz: 528,
    beat: 10,
    brainwaveLabel: '🧘 Альфа 10 Гц',
    phases: [
      { name: 'ВДОХ', seconds: 5.5, scale: 1.35, color: '#5cd6e8', shadow: 'rgba(92,214,232,0.6)', prompt: 'Вдыхайте квантовый свет через сердечный центр' },
      { name: 'ВЫДОХ', seconds: 5.5, scale: 0.85, color: '#46c39d', shadow: 'rgba(70,195,157,0.6)', prompt: 'Выдыхайте спокойствие, синхронизируя биополе' }
    ]
  },
  box: {
    id: 'box',
    name: '⏹️ Квадратное Дыхание (Box)',
    title: 'Квадратная Фокусировка Сознания',
    sub: '4-4-4-4s',
    hz: 432,
    beat: 7.83,
    brainwaveLabel: '🌍 Шуман 7.83 Гц',
    phases: [
      { name: 'ВДОХ', seconds: 4, scale: 1.35, color: '#5cd6e8', shadow: 'rgba(92,214,232,0.6)', prompt: 'Вдох чистой энергии и ясности' },
      { name: 'ЗАДЕРЖКА', seconds: 4, scale: 1.35, color: '#e8b45a', shadow: 'rgba(232,180,90,0.6)', prompt: 'Удержание внимания в точке покоя' },
      { name: 'ВЫДОХ', seconds: 4, scale: 0.85, color: '#46c39d', shadow: 'rgba(70,195,157,0.6)', prompt: 'Полное освобождение от ментального шума' },
      { name: 'ПАУЗА', seconds: 4, scale: 0.85, color: '#a78bfa', shadow: 'rgba(167,139,250,0.6)', prompt: 'Квантовая тишина и закрепление матрицы' }
    ]
  },
  relax: {
    id: 'relax',
    name: '🧘 Метод 4-7-8 (Релакс)',
    title: 'Глубокая Релаксация & Снятие Напряжения',
    sub: '4-7-8s',
    hz: 396,
    beat: 2.5,
    brainwaveLabel: '🌙 Дельта 2.5 Гц',
    phases: [
      { name: 'ВДОХ', seconds: 4, scale: 1.35, color: '#5cd6e8', shadow: 'rgba(92,214,232,0.6)', prompt: 'Мягкий вдох через нос' },
      { name: 'ЗАДЕРЖКА', seconds: 7, scale: 1.35, color: '#e8b45a', shadow: 'rgba(232,180,90,0.6)', prompt: 'Погружение в целебный квантовый покой' },
      { name: 'ВЫДОХ', seconds: 8, scale: 0.82, color: '#46c39d', shadow: 'rgba(70,195,157,0.6)', prompt: 'Плавный глубокий выдох через рот' }
    ]
  },
  prana: {
    id: 'prana',
    name: '⚡ Праническая Волна',
    title: 'Активация Жизненной Силы (Прана)',
    sub: '4-2-4-2s',
    hz: 639,
    beat: 6.0,
    brainwaveLabel: '🌌 Тета 6 Гц',
    phases: [
      { name: 'ВДОХ', seconds: 4, scale: 1.35, color: '#5cd6e8', shadow: 'rgba(92,214,232,0.6)', prompt: 'Вдох золотистой праны в солнечное сплетение' },
      { name: 'ЗАДЕРЖКА', seconds: 2, scale: 1.35, color: '#e8b45a', shadow: 'rgba(232,180,90,0.6)', prompt: 'Наполнение энергоцентров светом' },
      { name: 'ВЫДОХ', seconds: 4, scale: 0.85, color: '#46c39d', shadow: 'rgba(70,195,157,0.6)', prompt: 'Распределение праны по клеточной структуре' },
      { name: 'ПАУЗА', seconds: 2, scale: 0.85, color: '#a78bfa', shadow: 'rgba(167,139,250,0.6)', prompt: 'Баланс микро- и макрокосма' }
    ]
  },
  calm: {
    id: 'calm',
    name: '🫁 Вагус Антистресс',
    title: 'Стимуляция Блуждающего Нерва (Vagus)',
    sub: '4-2-6-2s',
    hz: 285,
    beat: 2.5,
    brainwaveLabel: '🌙 Дельта 2.5 Гц',
    phases: [
      { name: 'ВДОХ', seconds: 4, scale: 1.35, color: '#5cd6e8', shadow: 'rgba(92,214,232,0.6)', prompt: 'Спокойный диафрагмальный вдох' },
      { name: 'ЗАДЕРЖКА', seconds: 2, scale: 1.35, color: '#e8b45a', shadow: 'rgba(232,180,90,0.6)', prompt: 'Мягкая пауза без зажима' },
      { name: 'ВЫДОХ', seconds: 6, scale: 0.85, color: '#46c39d', shadow: 'rgba(70,195,157,0.6)', prompt: 'Удлинённый выдох активирует парасимпатику' },
      { name: 'ПАУЗА', seconds: 2, scale: 0.85, color: '#a78bfa', shadow: 'rgba(167,139,250,0.6)', prompt: 'Клеточная регенерация и баланс' }
    ]
  },
  energize: {
    id: 'energize',
    name: '🔥 Квантовый Тонус',
    title: 'Экспресс-Пробуждение и Фокус',
    sub: '2-1-2-1s',
    hz: 852,
    beat: 18.0,
    brainwaveLabel: '⚡ Бета 18 Гц',
    phases: [
      { name: 'ВДОХ', seconds: 2, scale: 1.35, color: '#5cd6e8', shadow: 'rgba(92,214,232,0.6)', prompt: 'Энергичный наполняющий вдох' },
      { name: 'ЗАДЕРЖКА', seconds: 1, scale: 1.35, color: '#e8b45a', shadow: 'rgba(232,180,90,0.6)', prompt: 'Импульс максимальной бодрости' },
      { name: 'ВЫДОХ', seconds: 2, scale: 0.85, color: '#46c39d', shadow: 'rgba(70,195,157,0.6)', prompt: 'Выдох остатков усталости' },
      { name: 'ПАУЗА', seconds: 1, scale: 0.85, color: '#a78bfa', shadow: 'rgba(167,139,250,0.6)', prompt: 'Полная готовность к действию' }
    ]
  }
};

let universalBreathInterval: any = null;
let universalStopwatchInterval: any = null;

let universalBreathState = {
  presetKey: 'coherence',
  hz: 528,
  beatHz: 10,
  targetDurationMinutes: 3,
  elapsedSeconds: 0,
  cycles: 0,
  phaseIdx: 0,
  phaseSecondsLeft: 5.5,
  isRunning: false,
  isPaused: false,
  isSoundOn: true,
  isSoundPaused: false,
  isVibrationOn: true,
  volumePercent: 75,
  quantaEarned: 0
};

export function openUniversalBreathModal(options?: { preset?: string; hz?: number; beat?: number; durationMinutes?: number }) {
  const presetKey = options?.preset && UNIVERSAL_BREATH_PRESETS[options.preset] ? options.preset : universalBreathState.presetKey || 'coherence';
  const cfg = UNIVERSAL_BREATH_PRESETS[presetKey];

  universalBreathState.presetKey = presetKey;
  universalBreathState.hz = options?.hz || cfg.hz || 528;
  universalBreathState.beatHz = options?.beat !== undefined ? options.beat : cfg.beat || 10;
  if (options?.durationMinutes) {
    universalBreathState.targetDurationMinutes = options.durationMinutes;
  }

  universalBreathState.elapsedSeconds = 0;
  universalBreathState.cycles = 0;
  universalBreathState.phaseIdx = 0;
  universalBreathState.phaseSecondsLeft = cfg.phases[0].seconds;
  universalBreathState.isRunning = true;
  universalBreathState.isPaused = false;
  universalBreathState.isSoundOn = true;
  universalBreathState.isSoundPaused = false;
  universalBreathState.quantaEarned = 0;

  const m = document.getElementById('mdlBreath');
  if (m) m.hidden = false;

  updateUniversalBreathHeaderUI();
  updateUniversalBreathControlsUI();
  updateUniversalBreathOrbUI();
  startUniversalBreathTimers();

  // Unconditionally start continuous drone sound
  startUniversalBreathDrone();

  engine.toast(`🌀 Практика дыхания <b>«${cfg.name}»</b> запущена на непрерывной частоте <b>${universalBreathState.hz} Гц</b>`);
}

function getUniversalBreathDroneGain(): number {
  return (Math.max(0, Math.min(100, universalBreathState.volumePercent)) / 100) * 0.12;
}

function startUniversalBreathDrone() {
  if (!universalBreathState.isSoundOn) return;
  const gain = getUniversalBreathDroneGain();
  engine.startDrone(
    'universal_breath_drone',
    universalBreathState.hz,
    gain,
    { beatHz: universalBreathState.beatHz, waveform: 'sine', lfoDepth: 0.35 }
  );
}

function stopUniversalBreathDrone() {
  engine.stopDrone('universal_breath_drone');
}

function updateUniversalBreathHeaderUI() {
  const cfg = UNIVERSAL_BREATH_PRESETS[universalBreathState.presetKey] || UNIVERSAL_BREATH_PRESETS.coherence;
  const elPresetBadge = document.getElementById('mbPresetBadge');
  const elFreqBadge = document.getElementById('mbFreqBadge');
  const elBrainwaveBadge = document.getElementById('mbBrainwaveBadge');
  const elDurationBadge = document.getElementById('mbDurationBadge');
  const elPracticeTitle = document.getElementById('mbPracticeTitle');

  if (elPresetBadge) elPresetBadge.innerText = cfg.name.toUpperCase();
  if (elFreqBadge) elFreqBadge.innerText = `${universalBreathState.hz} Гц · Резонанс`;
  if (elBrainwaveBadge) {
    const bwaveText = getBrainwaveLabel(universalBreathState.beatHz);
    elBrainwaveBadge.innerText = bwaveText;
  }
  if (elDurationBadge) {
    elDurationBadge.innerText = universalBreathState.targetDurationMinutes >= 999 ? '∞ Свободно' : `⏱ ${universalBreathState.targetDurationMinutes} мин`;
  }
  if (elPracticeTitle) elPracticeTitle.innerText = cfg.title;
}

function updateUniversalBreathControlsUI() {
  // Live Oscillator Badge
  const elOscBadge = document.getElementById('mbOscLiveBadge');
  const elOscDot = document.getElementById('mbOscDot');
  const elOscText = document.getElementById('mbOscStatusText');
  const elSoundText = document.getElementById('mbSoundToggleText');
  const elAudioPauseText = document.getElementById('mbAudioPauseText');

  if (elOscBadge && elOscDot && elOscText) {
    if (universalBreathState.isSoundOn && !universalBreathState.isSoundPaused) {
      elOscBadge.className = 'bosc-live-badge hc-live-badge active';
      elOscDot.className = 'bosc-pulse-dot active';
      elOscText.innerText = `АКТИВЕН (${universalBreathState.hz} Гц)`;
    } else if (universalBreathState.isSoundOn && universalBreathState.isSoundPaused) {
      elOscBadge.className = 'bosc-live-badge hc-live-badge paused';
      elOscDot.className = 'bosc-pulse-dot paused';
      elOscText.innerText = 'АУДИО НА ПАУЗЕ';
    } else {
      elOscBadge.className = 'bosc-live-badge hc-live-badge off';
      elOscDot.className = 'bosc-pulse-dot off';
      elOscText.innerText = 'ВЫКЛЮЧЕН';
    }
  }

  // Sound toggle button
  const btnSound = document.getElementById('btnModalBreathSoundToggle');
  if (btnSound) {
    if (elSoundText) {
      elSoundText.innerText = universalBreathState.isSoundOn ? 'Осциллятор: ВКЛ' : 'Осциллятор: ВЫКЛ';
    }
    btnSound.className = universalBreathState.isSoundOn ? 'btn btn-sm gold hc-btn-toggle active' : 'btn btn-sm hc-btn-toggle off';
  }

  // Pause Audio button
  const btnAudioPause = document.getElementById('btnModalBreathAudioPause');
  if (btnAudioPause) {
    if (elAudioPauseText) {
      elAudioPauseText.innerText = universalBreathState.isSoundPaused ? '▶ Возобновить' : '⏸ Пауза аудио';
    }
    btnAudioPause.className = universalBreathState.isSoundPaused ? 'btn btn-sm gold hc-btn-pause' : 'btn btn-sm hc-btn-pause';
  }

  // Volume slider & Readout badge
  const elVolSlider = document.getElementById('mbVolumeSlider') as HTMLInputElement | null;
  const elVolVal = document.getElementById('mbVolumeVal');
  if (elVolSlider) {
    elVolSlider.value = String(universalBreathState.volumePercent);
    elVolSlider.setAttribute('aria-valuenow', String(universalBreathState.volumePercent));
  }
  if (elVolVal) {
    elVolVal.innerText = `${universalBreathState.volumePercent}%`;
  }

  // Volume preset chips
  document.querySelectorAll('.hc-vol-preset-btn').forEach((b) => {
    const vol = Number((b as HTMLElement).dataset.vol);
    b.classList.toggle('active', vol === universalBreathState.volumePercent);
  });

  // Vibration toggle button & Haptic status
  const btnVib = document.getElementById('btnModalBreathVibToggle');
  const elVibText = document.getElementById('mbVibToggleText');
  const elVibDesc = document.getElementById('mbVibPatternDesc');
  const elVibCard = document.getElementById('mbVibStatusCard');

  if (btnVib) {
    if (elVibText) {
      elVibText.innerText = universalBreathState.isVibrationOn ? 'Вибро-резонанс: ВКЛ' : 'Вибро-резонанс: ВЫКЛ';
    }
    btnVib.className = universalBreathState.isVibrationOn ? 'btn btn-sm gold hc-btn-vib active' : 'btn btn-sm hc-btn-vib off';
  }
  if (elVibCard) {
    elVibCard.classList.toggle('active', universalBreathState.isVibrationOn);
  }
  if (elVibDesc) {
    const bwaveShort = getBrainwaveLabel(universalBreathState.beatHz).split('(')[0].trim();
    elVibDesc.innerText = universalBreathState.isVibrationOn
      ? `Гармонический вибро-пульс: ${universalBreathState.hz} Гц · ${bwaveShort}`
      : 'Вибро-резонанс отключен в настройках';
  }

  // Pause Practice button
  const btnPracticePause = document.getElementById('modalBreathBtnPause');
  if (btnPracticePause) {
    btnPracticePause.innerText = universalBreathState.isPaused ? '▶ Возобновить практику' : '⏸ Пауза практики';
    btnPracticePause.className = universalBreathState.isPaused ? 'btn gold hc-action-btn pulse-glow' : 'btn gold hc-action-btn';
  }

  // Active Freq chip
  document.querySelectorAll('.modal-freq-btn').forEach((b) => {
    const hz = Number((b as HTMLElement).dataset.hz);
    b.classList.toggle('active', hz === universalBreathState.hz);
  });

  // Active Brainwave chip
  document.querySelectorAll('.modal-bwave-btn').forEach((b) => {
    const beat = Number((b as HTMLElement).dataset.beat);
    b.classList.toggle('active', Math.abs(beat - universalBreathState.beatHz) < 0.1);
  });

  // Active Preset chip
  document.querySelectorAll('.modal-preset-btn').forEach((b) => {
    const pId = (b as HTMLElement).dataset.preset;
    b.classList.toggle('active', pId === universalBreathState.presetKey);
  });

  // Active Duration chip
  document.querySelectorAll('#modalBreathDurationChips .chip').forEach((b) => {
    const dur = Number((b as HTMLElement).dataset.duration);
    b.classList.toggle('active', dur === universalBreathState.targetDurationMinutes);
  });
}

function updateUniversalBreathOrbUI() {
  const cfg = UNIVERSAL_BREATH_PRESETS[universalBreathState.presetKey] || UNIVERSAL_BREATH_PRESETS.coherence;
  const phase = cfg.phases[universalBreathState.phaseIdx] || cfg.phases[0];

  const elOrb = document.getElementById('modalBreathOrb');
  const elPhase = document.getElementById('modalBreathPhase');
  const elSec = document.getElementById('modalBreathSec');
  const elHint = document.getElementById('modalBreathHint');
  const elStopwatch = document.getElementById('modalBreathStopwatch');
  const elCycles = document.getElementById('modalBreathCycles');
  const elCoherence = document.getElementById('modalBreathCoherence');
  const elQuanta = document.getElementById('modalBreathQuantaEarned');

  if (elOrb) {
    elOrb.style.transform = `scale(${phase.scale})`;
    elOrb.style.borderColor = phase.color;
    elOrb.style.boxShadow = `0 0 45px ${phase.shadow}, inset 0 0 30px ${phase.shadow}`;
  }
  if (elPhase) {
    elPhase.innerText = phase.name;
    elPhase.style.color = phase.color;
  }
  if (elSec) {
    elSec.innerText = String(Math.ceil(universalBreathState.phaseSecondsLeft));
  }
  if (elHint) {
    elHint.innerText = phase.prompt;
  }
  if (elStopwatch) {
    const targetStr = universalBreathState.targetDurationMinutes >= 999 ? '∞' : formatTimeSec(universalBreathState.targetDurationMinutes * 60);
    elStopwatch.innerText = `${formatTimeSec(universalBreathState.elapsedSeconds)} / ${targetStr}`;
  }
  if (elCycles) {
    elCycles.innerText = String(universalBreathState.cycles);
  }
  if (elCoherence) {
    const coh = Math.min(100, 95 + universalBreathState.cycles);
    elCoherence.innerText = `${coh}%`;
  }
  if (elQuanta) {
    elQuanta.innerText = `+${universalBreathState.quantaEarned} ◈`;
  }
}

function startUniversalBreathTimers() {
  clearInterval(universalBreathInterval);
  clearInterval(universalStopwatchInterval);

  // Stopwatch timer (1s)
  universalStopwatchInterval = setInterval(() => {
    if (universalBreathState.isPaused || !universalBreathState.isRunning) return;
    universalBreathState.elapsedSeconds++;

    // Check target duration
    if (
      universalBreathState.targetDurationMinutes < 999 &&
      universalBreathState.elapsedSeconds >= universalBreathState.targetDurationMinutes * 60
    ) {
      completeUniversalBreathPractice(true);
      return;
    }

    updateUniversalBreathOrbUI();
  }, 1000);

  // Breath Phase timer (1s)
  universalBreathInterval = setInterval(() => {
    if (universalBreathState.isPaused || !universalBreathState.isRunning) return;

    // Rhythmic micro-haptic pulse synchronized with frequency & brainwave rhythm while practice is active
    if (universalBreathState.isVibrationOn) {
      const harmPattern = getFrequencyHarmonicVibrationPattern(universalBreathState.hz, universalBreathState.beatHz);
      const microPulse = harmPattern && harmPattern[0] ? [Math.min(30, harmPattern[0])] : [20];
      triggerVibration(microPulse);
    }

    universalBreathState.phaseSecondsLeft--;
    if (universalBreathState.phaseSecondsLeft <= 0) {
      const cfg = UNIVERSAL_BREATH_PRESETS[universalBreathState.presetKey] || UNIVERSAL_BREATH_PRESETS.coherence;
      universalBreathState.phaseIdx = (universalBreathState.phaseIdx + 1) % cfg.phases.length;
      const nextPhase = cfg.phases[universalBreathState.phaseIdx];
      universalBreathState.phaseSecondsLeft = nextPhase.seconds;

      // Haptic Vibration in harmony with next breathing phase and frequency
      if (universalBreathState.isVibrationOn) {
        const phaseHaptic = getPhaseBreathHapticPattern(nextPhase.name, universalBreathState.hz);
        triggerVibration(phaseHaptic);
      } else {
        triggerVibration([30]);
      }

      // Completed full cycle
      if (universalBreathState.phaseIdx === 0) {
        universalBreathState.cycles++;
        universalBreathState.quantaEarned += 5;
        engine.addQuanta(5, `Квантовый цикл дыхания: ${cfg.name}`);
        if (universalBreathState.isVibrationOn) {
          triggerVibration([40, 60, 40, 60, 80]);
        }
      }
    }

    updateUniversalBreathOrbUI();
  }, 1000);
}

function completeUniversalBreathPractice(auto = false) {
  stopUniversalBreathLoop();
  const reward = 25 + universalBreathState.cycles * 2;
  engine.addQuanta(reward, `Завершение сессии осознанного дыхания (${universalBreathState.cycles} циклов)`);
  engine.toast(`✦ Практика дыхания успешно завершена! Начислено <b>+${reward} ◈</b> в ваше квантовое поле.`);
  closeModal('mdlBreath');
}

function stopUniversalBreathLoop() {
  if (universalBreathInterval) {
    clearInterval(universalBreathInterval);
    universalBreathInterval = null;
  }
  if (universalStopwatchInterval) {
    clearInterval(universalStopwatchInterval);
    universalStopwatchInterval = null;
  }
  universalBreathState.isRunning = false;
  stopUniversalBreathDrone();
}

function initUniversalBreathModalControls() {
  // Sound toggle button
  const btnSound = document.getElementById('btnModalBreathSoundToggle');
  if (btnSound) {
    btnSound.onclick = () => {
      universalBreathState.isSoundOn = !universalBreathState.isSoundOn;
      updateUniversalBreathControlsUI();
      if (universalBreathState.isSoundOn) {
        universalBreathState.isSoundPaused = false;
        startUniversalBreathDrone();
        engine.toast(`🔊 Непрерывный осциллятор включен: <b>${universalBreathState.hz} Гц</b>`);
      } else {
        stopUniversalBreathDrone();
        engine.toast('🔇 Звук выключен');
      }
    };
  }

  // Audio Pause button
  const btnAudioPause = document.getElementById('btnModalBreathAudioPause');
  if (btnAudioPause) {
    btnAudioPause.onclick = () => {
      if (!universalBreathState.isSoundOn) {
        universalBreathState.isSoundOn = true;
        universalBreathState.isSoundPaused = false;
        startUniversalBreathDrone();
        updateUniversalBreathControlsUI();
        engine.toast(`▶ Звучание запущено: ${universalBreathState.hz} Гц`);
        return;
      }
      universalBreathState.isSoundPaused = !universalBreathState.isSoundPaused;
      if (universalBreathState.isSoundPaused) {
        engine.pauseDrone('universal_breath_drone');
        engine.toast('⏸ Непрерывное звучание приостановлено');
      } else {
        engine.resumeDrone('universal_breath_drone');
        engine.toast('▶ Непрерывное звучание продолжено');
      }
      updateUniversalBreathControlsUI();
    };
  }

  // Vibration Toggle button
  const btnVibToggle = document.getElementById('btnModalBreathVibToggle');
  if (btnVibToggle) {
    btnVibToggle.onclick = () => {
      universalBreathState.isVibrationOn = !universalBreathState.isVibrationOn;
      updateUniversalBreathControlsUI();
      if (universalBreathState.isVibrationOn) {
        const pat = getFrequencyHarmonicVibrationPattern(universalBreathState.hz, universalBreathState.beatHz);
        triggerVibration(pat);
        engine.toast(`📳 Тактильный вибро-резонанс включен: <b>${universalBreathState.hz} Гц</b>`);
      } else {
        engine.toast('📴 Тактильный вибро-резонанс выключен');
      }
    };
  }

  // Test Vibration button
  const btnTestVib = document.getElementById('btnModalBreathTestVib');
  if (btnTestVib) {
    btnTestVib.onclick = () => {
      const pat = getFrequencyHarmonicVibrationPattern(universalBreathState.hz, universalBreathState.beatHz);
      triggerVibration(pat);
      engine.toast(`📳 Импульс вибро-резонанса: <b>${universalBreathState.hz} Гц</b> + ${universalBreathState.beatHz} Гц`);
    };
  }

  // Volume Slider listener
  const elVolSlider = document.getElementById('mbVolumeSlider') as HTMLInputElement | null;
  if (elVolSlider) {
    const handleVolumeChange = (e: Event) => {
      const val = Number((e.target as HTMLInputElement).value);
      universalBreathState.volumePercent = val;
      const elVal = document.getElementById('mbVolumeVal');
      if (elVal) elVal.innerText = `${val}%`;
      elVolSlider.setAttribute('aria-valuenow', String(val));

      // Update preset chips active state
      document.querySelectorAll('.hc-vol-preset-btn').forEach((b) => {
        const pVol = Number((b as HTMLElement).dataset.vol);
        b.classList.toggle('active', pVol === val);
      });

      // Update drone gain in real-time
      const targetGain = getUniversalBreathDroneGain();
      engine.setDroneGain('universal_breath_drone', targetGain);
    };

    elVolSlider.addEventListener('input', handleVolumeChange);
    elVolSlider.addEventListener('change', handleVolumeChange);
  }

  // Quick Volume Preset Buttons
  document.querySelectorAll('.hc-vol-preset-btn').forEach((btn) => {
    (btn as HTMLElement).onclick = () => {
      const vol = Number((btn as HTMLElement).dataset.vol ?? 75);
      universalBreathState.volumePercent = vol;
      if (elVolSlider) {
        elVolSlider.value = String(vol);
        elVolSlider.setAttribute('aria-valuenow', String(vol));
      }
      const elVal = document.getElementById('mbVolumeVal');
      if (elVal) elVal.innerText = `${vol}%`;

      document.querySelectorAll('.hc-vol-preset-btn').forEach((b) => {
        b.classList.toggle('active', (b as HTMLElement).dataset.vol === String(vol));
      });

      const targetGain = getUniversalBreathDroneGain();
      engine.setDroneGain('universal_breath_drone', targetGain);
      engine.toast(`🔊 Громкость осциллятора: <b>${vol}%</b>`);
    };
  });

  // Solfeggio frequency buttons (continuous tone smoothly glides or starts without interrupting)
  document.querySelectorAll('.modal-freq-btn').forEach((btn) => {
    (btn as HTMLElement).onclick = () => {
      const newHz = Number((btn as HTMLElement).dataset.hz || 528);
      universalBreathState.hz = newHz;
      universalBreathState.isSoundOn = true;
      universalBreathState.isSoundPaused = false;
      updateUniversalBreathHeaderUI();
      updateUniversalBreathControlsUI();

      // Trigger tactile harmonic frequency vibration
      if (universalBreathState.isVibrationOn) {
        const pat = getFrequencyHarmonicVibrationPattern(newHz, universalBreathState.beatHz);
        triggerVibration(pat);
      }

      // Start/glide continuous tone
      startUniversalBreathDrone();
      engine.toast(`🎵 Непрерывная частота переключена на <b>${newHz} Гц</b> (звучит постоянно)`);
    };
  });

  // Brainwave modulation buttons
  document.querySelectorAll('.modal-bwave-btn').forEach((btn) => {
    (btn as HTMLElement).onclick = () => {
      const newBeat = Number((btn as HTMLElement).dataset.beat ?? 10);
      universalBreathState.beatHz = newBeat;
      universalBreathState.isSoundOn = true;
      universalBreathState.isSoundPaused = false;
      updateUniversalBreathHeaderUI();
      updateUniversalBreathControlsUI();

      // Trigger brainwave rhythm haptic vibration
      if (universalBreathState.isVibrationOn) {
        const pat = getFrequencyHarmonicVibrationPattern(universalBreathState.hz, newBeat);
        triggerVibration(pat);
      }

      // Modulate running continuous drone
      startUniversalBreathDrone();
      engine.toast(`🧠 Модуляция ритма мозга: <b>${(btn as HTMLElement).innerText}</b>`);
    };
  });

  // Breath Preset buttons
  document.querySelectorAll('.modal-preset-btn').forEach((btn) => {
    (btn as HTMLElement).onclick = () => {
      const pId = (btn as HTMLElement).dataset.preset;
      if (pId && UNIVERSAL_BREATH_PRESETS[pId]) {
        const cfg = UNIVERSAL_BREATH_PRESETS[pId];
        universalBreathState.presetKey = pId;
        universalBreathState.phaseIdx = 0;
        universalBreathState.phaseSecondsLeft = cfg.phases[0].seconds;
        universalBreathState.hz = cfg.hz;
        universalBreathState.beatHz = cfg.beat;

        updateUniversalBreathHeaderUI();
        updateUniversalBreathControlsUI();
        updateUniversalBreathOrbUI();

        if (universalBreathState.isVibrationOn) {
          const pat = getFrequencyHarmonicVibrationPattern(cfg.hz, cfg.beat);
          triggerVibration(pat);
        }

        if (universalBreathState.isSoundOn && !universalBreathState.isSoundPaused) {
          startUniversalBreathDrone();
        }
        engine.toast(`Выбран пресет дыхания: <b>${cfg.name}</b> (${cfg.hz} Гц)`);
      }
    };
  });

  // Interactive Breath Orb Tap -> Triggers resonant frequency haptic wave
  const elOrb = document.getElementById('modalBreathOrb');
  if (elOrb) {
    elOrb.style.cursor = 'pointer';
    elOrb.title = 'Нажмите, чтобы ощутить тактильный вибро-импульс фазы дыхания';
    elOrb.onclick = () => {
      const cfg = UNIVERSAL_BREATH_PRESETS[universalBreathState.presetKey] || UNIVERSAL_BREATH_PRESETS.coherence;
      const phase = cfg.phases[universalBreathState.phaseIdx] || cfg.phases[0];
      const phasePat = getPhaseBreathHapticPattern(phase.name, universalBreathState.hz);
      triggerVibration(phasePat);
      engine.toast(`✨ Вибро-волна фазы <b>«${phase.name}»</b> (${universalBreathState.hz} Гц)`);
    };
  }

  // Duration buttons
  document.querySelectorAll('#modalBreathDurationChips .chip').forEach((btn) => {
    (btn as HTMLElement).onclick = () => {
      const dur = Number((btn as HTMLElement).dataset.duration || 3);
      universalBreathState.targetDurationMinutes = dur;
      updateUniversalBreathHeaderUI();
      updateUniversalBreathControlsUI();
      engine.toast(`⏱ Длительность практики: <b>${dur >= 999 ? '∞ Свободно' : `${dur} мин`}</b>`);
    };
  });

  // Pause / Resume Practice button
  const btnPracticePause = document.getElementById('modalBreathBtnPause');
  if (btnPracticePause) {
    btnPracticePause.onclick = () => {
      universalBreathState.isPaused = !universalBreathState.isPaused;
      if (universalBreathState.isPaused) {
        engine.pauseDrone('universal_breath_drone');
        engine.toast('⏸ Практика дыхания приостановлена');
      } else {
        if (universalBreathState.isSoundOn && !universalBreathState.isSoundPaused) {
          engine.resumeDrone('universal_breath_drone');
        }
        engine.toast('▶ Практика продолжена');
      }
      updateUniversalBreathControlsUI();
    };
  }

  // Reset button
  const btnReset = document.getElementById('modalBreathBtnReset');
  if (btnReset) {
    btnReset.onclick = () => {
      const cfg = UNIVERSAL_BREATH_PRESETS[universalBreathState.presetKey] || UNIVERSAL_BREATH_PRESETS.coherence;
      universalBreathState.elapsedSeconds = 0;
      universalBreathState.cycles = 0;
      universalBreathState.phaseIdx = 0;
      universalBreathState.phaseSecondsLeft = cfg.phases[0].seconds;
      universalBreathState.isPaused = false;
      universalBreathState.isSoundPaused = false;

      updateUniversalBreathControlsUI();
      updateUniversalBreathOrbUI();

      if (universalBreathState.isSoundOn) {
        startUniversalBreathDrone();
      }
      engine.toast('🔄 Секундомер и циклы дыхания сброшены');
    };
  }

  // Complete button
  const btnComplete = document.getElementById('modalBreathBtnComplete');
  if (btnComplete) {
    btnComplete.onclick = () => {
      completeUniversalBreathPractice(false);
    };
  }
}

function closeModal(id: string) {
  const m = document.getElementById(id);
  if (m) m.hidden = true;
  if (id === 'mdlCodeActivation') {
    stopModalBreathing();
  } else if (id === 'mdlBreath') {
    stopUniversalBreathLoop();
  } else if (id === 'mdlAmuletMeditation') {
    stopModalAmuletMeditation();
  }
}

function initModalsAndFabs() {
  // Initialize Universal Modal Breath interaction controls
  initUniversalBreathModalControls();

  document.querySelectorAll('.mdl-close').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const id = (e.target as HTMLElement).getAttribute('data-close');
      if (id) closeModal(id);
    });
  });

  // Close when clicking directly on the backdrop outside the modal panel
  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        const id = backdrop.id;
        if (id) closeModal(id);
        else (backdrop as HTMLElement).hidden = true;
      }
    });
  });

  // Notification controls in mdlNotifications
  const btnEnableNotif = document.getElementById('btnEnableNotifications');
  btnEnableNotif?.addEventListener('click', () => {
    if ('Notification' in window) {
      Notification.requestPermission().then((permission) => {
        if (permission === 'granted') {
          engine.toast('🔔 Уведомления успешно включены! Вы будете получать напоминания о практиках.');
          engine.addQuanta(5, 'Включение квантовых напоминаний');
          closeModal('mdlNotifications');
        } else {
          engine.toast('⚠️ Уведомления заблокированы в настройках браузера.');
        }
      });
    } else {
      engine.toast('🔔 Напоминания сохранены в вашем профиле оператора.');
      closeModal('mdlNotifications');
    }
  });

  const btnTestNotif = document.getElementById('btnTestNotif');
  btnTestNotif?.addEventListener('click', () => {
    engine.playTone(528, 0.8);
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('⚛ Quantumbless: Время квантовой настройки', {
        body: 'Сделайте 3 глубоких вдоха на частоте 528 Гц для синхронизации биополя.',
        icon: '/favicon.ico'
      });
    }
    engine.toast('🔔 Тестовое уведомление: <b>«Время квантовой настройки: 3 вдоха на частоте 528 Гц»</b>');
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop').forEach((m) => {
        ((m as HTMLElement).hidden = true);
      });
      stopModalBreathing();
    } else if (e.key === '?') {
      openModal('mdlKeys');
    } else if (e.key === 'm' || e.key === 'M' || e.key === 'ь' || e.key === 'Ь') {
      engine.toggleSound();
    } else if (e.key === 'b' || e.key === 'B' || e.key === 'и' || e.key === 'И') {
      openModal('mdlBreath');
    }
  });

  const fabBreath = document.getElementById('fabBreath');
  fabBreath?.addEventListener('click', () => openModal('mdlBreath'));

  const fabScroll = document.getElementById('fabScroll');
  fabScroll?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  const btnFootWisdom = document.getElementById('btnFootWisdom');
  btnFootWisdom?.addEventListener('click', () => {
    const wisdoms = [
      '«То, на что направлено ваше внимание, обретает квантовую плотность и становится реальностью.»',
      '«Каждая ваша мысль посылает волну в бесконечный океан ноосферы. Выбирайте свет.»',
      '«Истинное изобилие начинается с чувства глубокой благодарности за настоящий миг.»',
      '«Случайности — это тайный язык квантовой синхроничности Вселенной.»'
    ];
    const w = wisdoms[Math.floor(Math.random() * wisdoms.length)];
    const wBody = document.getElementById('mdlWisdomBody');
    if (wBody) {
      wBody.innerHTML = `<div style="font-size:16px; font-style:italic; line-height:1.7; color:var(--gold)">${w}</div>`;
    }
    openModal('mdlWisdom');
  });

  const btnFootTerms = document.getElementById('btnFootTerms');
  btnFootTerms?.addEventListener('click', () => {
    openModal('mdlTerms');
  });

  const btnFootSub = document.getElementById('btnFootSub');
  btnFootSub?.addEventListener('click', () => {
    window.dispatchEvent(new CustomEvent('quantum:openPayment'));
  });

  const btnHow = document.getElementById('btnHow');
  btnHow?.addEventListener('click', () => {
    openModal('mdlHow');
  });
}

// 21. QUANTUM BREATHING PRACTICE ENGINE WITH WEB BLUETOOTH HRM & BIO-ADAPTATION
export function initBreathingEngine() {
  const elPhase = document.getElementById('breathPhaseBadge');
  const elCountdown = document.getElementById('breathCountdown');
  const elSubPrompt = document.getElementById('breathSubPrompt');
  const elRing = document.getElementById('breathExpandingRing');
  const elCycleCount = document.getElementById('breathCycleCount');
  const elTimerDisplay = document.getElementById('breathTimerDisplay');
  const elCoherence = document.getElementById('breathCoherenceVal');
  const modesList = document.getElementById('breathModesList');
  const durationChips = document.getElementById('breathDurationChips');
  const chkBell = document.getElementById('breathSoundBell') as HTMLInputElement | null;
  const chkDrone = document.getElementById('breathSoundDrone') as HTMLInputElement | null;
  const chkHaptic = document.getElementById('breathVibrationFeedback') as HTMLInputElement | null;
  const btnTestVibration = document.getElementById('btnTestVibration');
  const btnStart = document.getElementById('btnStartBreath');
  const btnStop = document.getElementById('btnStopBreath');

  // Bluetooth HRM & Bio-Adaptation elements
  const btnConnectBle = document.getElementById('btnConnectBleHrm');
  const btnSimulateHrm = document.getElementById('btnSimulateHrm');
  const btnDisconnectHrm = document.getElementById('btnDisconnectHrm');
  const statusPill = document.getElementById('hrmStatusPill');
  const statusText = document.getElementById('hrmStatusText');
  const bpmVal = document.getElementById('hrmBpmVal');
  const hrvVal = document.getElementById('hrmHrvVal');
  const rrVal = document.getElementById('hrmRrVal');
  const heartIcon = document.getElementById('hrmHeartIcon');
  const pulseCanvas = document.getElementById('hrmPulseCanvas') as HTMLCanvasElement | null;
  const chkBioAdapt = document.getElementById('chkBioAdaptation') as HTMLInputElement | null;
  const adaptiveBanner = document.getElementById('hrmAdaptiveBanner');
  const adaptiveText = document.getElementById('hrmAdaptiveText');

  interface BreathPhase {
    name: string;
    seconds: number;
    scale: number;
    color: string;
    prompt: string;
    toneHz: number;
  }

  // Custom User Timing
  let customTiming = {
    inhale: 4,
    holdIn: 4,
    exhale: 4,
    holdOut: 4
  };

  const customPanel = document.getElementById('breathCustomPanel');
  const rangeInhale = document.getElementById('rangeCustomInhale') as HTMLInputElement | null;
  const rangeHoldIn = document.getElementById('rangeCustomHoldIn') as HTMLInputElement | null;
  const rangeExhale = document.getElementById('rangeCustomExhale') as HTMLInputElement | null;
  const rangeHoldOut = document.getElementById('rangeCustomHoldOut') as HTMLInputElement | null;
  const valInhale = document.getElementById('valCustomInhale');
  const valHoldIn = document.getElementById('valCustomHoldIn');
  const valExhale = document.getElementById('valCustomExhale');
  const valHoldOut = document.getElementById('valCustomHoldOut');
  const customTotalBadge = document.getElementById('customTotalTimeBadge');
  const savedNotice = document.getElementById('breathSavedNotice');

  function getCustomPhases(): BreathPhase[] {
    const phases: BreathPhase[] = [
      { name: 'ВДОХ', seconds: customTiming.inhale, scale: 1.65, color: '#5cd6e8', prompt: 'Вдох пранического света', toneHz: 528 }
    ];
    if (customTiming.holdIn > 0) {
      phases.push({ name: 'ЗАДЕРЖКА', seconds: customTiming.holdIn, scale: 1.65, color: '#e8b45a', prompt: 'Удержание в точке тишины', toneHz: 639 });
    }
    phases.push({ name: 'ВЫДОХ', seconds: customTiming.exhale, scale: 0.85, color: '#46c39d', prompt: 'Плавное освобождение дыхания', toneHz: 432 });
    if (customTiming.holdOut > 0) {
      phases.push({ name: 'ПАУЗА', seconds: customTiming.holdOut, scale: 0.85, color: 'rgba(92,214,232,0.6)', prompt: 'Квантовое безмолвие и покой', toneHz: 396 });
    }
    return phases;
  }

  function updateCustomDisplay() {
    if (valInhale) valInhale.innerText = String(customTiming.inhale);
    if (valHoldIn) valHoldIn.innerText = String(customTiming.holdIn);
    if (valExhale) valExhale.innerText = String(customTiming.exhale);
    if (valHoldOut) valHoldOut.innerText = String(customTiming.holdOut);

    const total = customTiming.inhale + customTiming.holdIn + customTiming.exhale + customTiming.holdOut;
    if (customTotalBadge) {
      customTotalBadge.innerText = `${total}s цикл`;
    }
  }

  const MODES_CONFIG: Record<string, BreathPhase[]> = {
    coherence: [
      { name: 'ВДОХ', seconds: 5.5, scale: 1.65, color: '#5cd6e8', prompt: 'Вдыхайте свет через сердечный центр', toneHz: 528 },
      { name: 'ВЫДОХ', seconds: 5.5, scale: 0.85, color: '#46c39d', prompt: 'Плавный выдох, расширяя поле покоя', toneHz: 432 }
    ],
    box: [
      { name: 'ВДОХ', seconds: 4, scale: 1.6, color: '#5cd6e8', prompt: 'Наполнение лёгких пранической энергией', toneHz: 528 },
      { name: 'ЗАДЕРЖКА', seconds: 4, scale: 1.6, color: '#e8b45a', prompt: 'Удержание внимания в точке тишины', toneHz: 639 },
      { name: 'ВЫДОХ', seconds: 4, scale: 0.85, color: '#46c39d', prompt: 'Полное освобождение от напряжения', toneHz: 432 },
      { name: 'ПАУЗА', seconds: 4, scale: 0.85, color: 'rgba(92,214,232,0.6)', prompt: 'Квантовое обнуление и безмолвие', toneHz: 396 }
    ],
    relax: [
      { name: 'ВДОХ', seconds: 4, scale: 1.5, color: '#5cd6e8', prompt: 'Мягкий вдох через нос (Метод 4-7-8)', toneHz: 528 },
      { name: 'ЗАДЕРЖКА', seconds: 7, scale: 1.5, color: '#e8b45a', prompt: 'Погружение в квантовый вакуум', toneHz: 741 },
      { name: 'ВЫДОХ', seconds: 8, scale: 0.8, color: '#46c39d', prompt: 'Долгий глубокий выдох через рот', toneHz: 432 }
    ],
    prana: [
      { name: 'ВДОХ', seconds: 4, scale: 1.7, color: '#5cd6e8', prompt: 'Восходящий поток силы по позвоночнику', toneHz: 639 },
      { name: 'ЗАДЕРЖКА', seconds: 2, scale: 1.7, color: '#e8b45a', prompt: 'Концентрация праны в макушке', toneHz: 852 },
      { name: 'ВЫДОХ', seconds: 4, scale: 0.85, color: '#46c39d', prompt: 'Нисходящий поток очищающего света', toneHz: 528 },
      { name: 'ПАУЗА', seconds: 2, scale: 0.85, color: 'rgba(92,214,232,0.6)', prompt: 'Точка квантовой готовности', toneHz: 432 }
    ],
    calm: [
      { name: 'ВДОХ', seconds: 4, scale: 1.55, color: '#5cd6e8', prompt: 'Мягкий размеренный вдох', toneHz: 528 },
      { name: 'ЗАДЕРЖКА', seconds: 2, scale: 1.55, color: '#e8b45a', prompt: 'Мягкая фиксация внимания', toneHz: 639 },
      { name: 'ВЫДОХ', seconds: 6, scale: 0.85, color: '#46c39d', prompt: 'Удлинённый антистресс выдох (стимуляция вагуса)', toneHz: 432 },
      { name: 'ПАУЗА', seconds: 2, scale: 0.85, color: 'rgba(92,214,232,0.6)', prompt: 'Ощущение тепла и покоя', toneHz: 396 }
    ],
    energize: [
      { name: 'ВДОХ', seconds: 2, scale: 1.5, color: '#5cd6e8', prompt: 'Бодрящий глубокий вдох', toneHz: 639 },
      { name: 'ЗАДЕРЖКА', seconds: 1, scale: 1.5, color: '#e8b45a', prompt: 'Пик энергии', toneHz: 741 },
      { name: 'ВЫДОХ', seconds: 2, scale: 0.9, color: '#e8b45a', prompt: 'Энергичный выдох', toneHz: 528 },
      { name: 'ПАУЗА', seconds: 1, scale: 0.9, color: 'rgba(92,214,232,0.6)', prompt: 'Готовность к следующему циклу', toneHz: 432 }
    ]
  };

  // LocalStorage Preference Keys
  const LS_KEY_PRESET = 'quantum_breath_preset';
  const LS_KEY_DURATION = 'quantum_breath_duration';
  const LS_KEY_CUSTOM = 'quantum_breath_custom';
  const LS_KEY_BELL = 'quantum_breath_bell';
  const LS_KEY_DRONE = 'quantum_breath_drone';
  const LS_KEY_DRONE_HZ = 'quantum_breath_drone_hz';
  const LS_KEY_BIO = 'quantum_breath_bio_adapt';
  const LS_KEY_VIBRATION = 'quantum_breath_vibration';

  let activeModeKey = 'coherence';
  let activeDurationMinutes = 1;
  let activeBreathDroneHz = 528;
  let isRunning = false;
  let timerInterval: any = null;
  let phaseIndex = 0;
  let phaseSecondsLeft = 5.5;
  let totalElapsedSeconds = 0;
  let cyclesCount = 0;

  // Session & Cycle HR logging metrics
  let sessionHeartRates: number[] = [];
  let cycleHeartRates: number[] = [];
  let cycleStartTimestamp = 0;

  function getPresetDisplayName(key: string): string {
    const map: Record<string, string> = {
      coherence: 'Квантовая Когерентность',
      box: 'Квадратное Дыхание (Box)',
      relax: '4-7-8 Релакс',
      prana: 'Праническая Волна',
      calm: 'Вагус Антистресс',
      energize: 'Квантовый Тонус',
      custom: 'Пользовательский Ритм'
    };
    return map[key] || 'Осознанное дыхание';
  }

  function saveBreathLog(entry: {
    type: 'cycle' | 'session';
    presetKey: string;
    presetName: string;
    durationSeconds: number;
    cycleNumber?: number;
    totalCycles?: number;
    avgHeartRate: number;
    hrvRmssd?: number;
    coherenceScore?: number;
    bioAdapted?: boolean;
  }) {
    try {
      const raw = localStorage.getItem('quantum_breath_session_logs');
      const logs = raw ? JSON.parse(raw) : [];
      const now = new Date();
      const formattedTime = now.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });

      const newLog = {
        id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        timestamp: now.toISOString(),
        displayTime: formattedTime,
        ...entry
      };

      logs.unshift(newLog);
      if (logs.length > 100) {
        logs.splice(100);
      }
      localStorage.setItem('quantum_breath_session_logs', JSON.stringify(logs));
      window.dispatchEvent(new CustomEvent('quantum:breathLogAdded', { detail: newLog }));
    } catch (e) {
      console.warn('Error saving breath log to LocalStorage:', e);
    }
  }

  // Vibration API Tactile Pulse Handler
  function triggerVibration(pattern: number | number[]) {
    if (chkHaptic && chkHaptic.checked && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch (_) {}
    }
  }

  // Notification indicator of saved preferences
  function flashSavedIndicator() {
    if (savedNotice) {
      savedNotice.style.transition = 'color 0.2s, opacity 0.2s';
      savedNotice.style.color = 'var(--gold)';
      savedNotice.innerText = '💾 Сохранено';
      setTimeout(() => {
        if (savedNotice) {
          savedNotice.style.color = 'var(--teal)';
          savedNotice.innerText = '💾 Память активна';
        }
      }, 1500);
    }
  }

  // --- HRM BIOMETRICS STATE ---
  let bluetoothDevice: any = null;
  let gattServer: any = null;
  let hrCharacteristic: any = null;
  let isSimulatingHrm = false;
  let simulationInterval: any = null;
  let currentBpm = 0;
  let currentHrv = 54;
  let recentRrIntervals: number[] = [840, 830, 850, 860, 845];
  let pulseAnimationId: number | null = null;

  // 1. Dynamic Bio-Adaptive Breathing Pacer
  function calculateBioAdaptivePhases(bpm: number, baseMode: string): BreathPhase[] {
    const defaultPhases = baseMode === 'custom' ? getCustomPhases() : MODES_CONFIG[baseMode] || MODES_CONFIG.coherence;
    if (!bpm || bpm <= 0) return defaultPhases;

    // Normal baseline is 60 - 80 BPM
    // If pulse is high (> 82), prioritize longer exhalations to stimulate vagus nerve & slow heart
    // If pulse is relaxed (55 - 72), lock into 0.10 Hz Resonance (10s cycle = 6 breaths/min)
    if (baseMode === 'coherence') {
      if (bpm >= 85) {
        // High pulse calming: 4.0s Inhale / 7.0s Exhale (0.09 Hz)
        return [
          { name: 'ВДОХ', seconds: 4.0, scale: 1.5, color: '#5cd6e8', prompt: 'Мягкий вдох · Успокоение пульса', toneHz: 528 },
          { name: 'ВЫДОХ', seconds: 7.0, scale: 0.85, color: '#46c39d', prompt: 'Удлинённый выдох · Активация вагуса', toneHz: 432 }
        ];
      } else if (bpm >= 75) {
        // Moderate pulse: 4.5s Inhale / 6.5s Exhale (11.0s cycle)
        return [
          { name: 'ВДОХ', seconds: 4.5, scale: 1.6, color: '#5cd6e8', prompt: 'Вдох в сердечный центр', toneHz: 528 },
          { name: 'ВЫДОХ', seconds: 6.5, scale: 0.85, color: '#46c39d', prompt: 'Плавный гармонизирующий выдох', toneHz: 432 }
        ];
      } else {
        // Ideal resonance coherence: 5.0s Inhale / 5.5s Exhale (~0.095 Hz)
        return [
          { name: 'ВДОХ', seconds: 5.0, scale: 1.65, color: '#5cd6e8', prompt: 'Резонансный вдох когерентности', toneHz: 528 },
          { name: 'ВЫДОХ', seconds: 5.5, scale: 0.85, color: '#46c39d', prompt: 'Резонансный выдох покоя', toneHz: 432 }
        ];
      }
    } else if (baseMode === 'box') {
      // Scale box phase time slightly with pulse (3.5s if high BPM, 4.5s if low BPM)
      const sec = bpm > 80 ? 3.5 : bpm < 65 ? 4.5 : 4.0;
      return [
        { name: 'ВДОХ', seconds: sec, scale: 1.6, color: '#5cd6e8', prompt: 'Наполнение праной', toneHz: 528 },
        { name: 'ЗАДЕРЖКА', seconds: sec, scale: 1.6, color: '#e8b45a', prompt: 'Точка квантовой тишины', toneHz: 639 },
        { name: 'ВЫДОХ', seconds: sec, scale: 0.85, color: '#46c39d', prompt: 'Освобождение напряжения', toneHz: 432 },
        { name: 'ПАУЗА', seconds: sec, scale: 0.85, color: 'rgba(92,214,232,0.6)', prompt: 'Обнуление и пауза', toneHz: 396 }
      ];
    } else if (baseMode === 'relax') {
      // 4-7-8 method scaled
      const factor = bpm > 80 ? 0.9 : 1.0;
      return [
        { name: 'ВДОХ', seconds: +(4 * factor).toFixed(1), scale: 1.5, color: '#5cd6e8', prompt: 'Мягкий вдох через нос', toneHz: 528 },
        { name: 'ЗАДЕРЖКА', seconds: +(7 * factor).toFixed(1), scale: 1.5, color: '#e8b45a', prompt: 'Погружение в квантовый вакуум', toneHz: 741 },
        { name: 'ВЫДОХ', seconds: +(8 * factor).toFixed(1), scale: 0.8, color: '#46c39d', prompt: 'Глубокий выдох через рот', toneHz: 432 }
      ];
    }

    return defaultPhases;
  }

  function getActivePhases(): BreathPhase[] {
    const isBioActive = chkBioAdapt && chkBioAdapt.checked && currentBpm > 0;
    if (isBioActive) {
      return calculateBioAdaptivePhases(currentBpm, activeModeKey);
    }
    if (activeModeKey === 'custom') {
      return getCustomPhases();
    }
    return MODES_CONFIG[activeModeKey] || MODES_CONFIG.coherence;
  }

  // Update Biometrics UI Displays
  function updateHrmMetrics(bpm: number, rrs: number[]) {
    currentBpm = bpm;
    if (bpmVal) bpmVal.innerText = String(bpm);

    if (rrs && rrs.length > 0) {
      recentRrIntervals.push(...rrs);
      if (recentRrIntervals.length > 20) {
        recentRrIntervals = recentRrIntervals.slice(-20);
      }
      const lastRr = rrs[rrs.length - 1];
      if (rrVal) rrVal.innerText = `${lastRr} мс`;

      // Calculate RMSSD for HRV
      if (recentRrIntervals.length >= 3) {
        let sumSqDiff = 0;
        for (let i = 1; i < recentRrIntervals.length; i++) {
          const diff = recentRrIntervals[i] - recentRrIntervals[i - 1];
          sumSqDiff += diff * diff;
        }
        currentHrv = Math.round(Math.sqrt(sumSqDiff / (recentRrIntervals.length - 1)));
        if (hrvVal) hrvVal.innerText = `${currentHrv} мс`;
      }
    } else {
      const approxRr = Math.round((60 / bpm) * 1000);
      if (rrVal) rrVal.innerText = `${approxRr} мс`;
      if (hrvVal) hrvVal.innerText = `${currentHrv} мс`;
    }

    // Dynamic heart icon beat pacing
    if (heartIcon) {
      const beatDurationSec = +(60 / bpm).toFixed(2);
      heartIcon.style.setProperty('--beat-speed', `${beatDurationSec}s`);
      heartIcon.classList.add('beating');
    }

    // Update adaptive banner text
    const isBioActive = chkBioAdapt && chkBioAdapt.checked;
    if (adaptiveBanner) {
      adaptiveBanner.style.display = isBioActive ? 'flex' : 'none';
    }
    if (adaptiveText && isBioActive) {
      const phases = getActivePhases();
      const cycleTotal = phases.reduce((acc, p) => acc + p.seconds, 0).toFixed(1);
      const phasesDesc = phases.map((p) => `${p.name} ${p.seconds}с`).join(' · ');
      adaptiveText.innerHTML = `<b>Биоадаптация активна (${bpm} BPM):</b> Цикл ${cycleTotal}с [${phasesDesc}]. Когерентность дыхания и сердечного ритма повышена.`;
    }

    // If currently running, adapt the current phase timing smoothly
    if (isRunning) {
      const phases = getActivePhases();
      const cur = phases[phaseIndex % phases.length];
      if (elRing) {
        elRing.style.transition = `transform ${cur.seconds}s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.6s ease`;
      }
    }
  }

  // 2. Real-time ECG / PPG Pulse Wave Canvas
  function startPulseCanvasAnimation() {
    if (!pulseCanvas) return;
    const ctx = pulseCanvas.getContext('2d');
    if (!ctx) return;

    let points: number[] = [];
    const maxPoints = 200;
    let t = 0;

    function renderPulse() {
      if (!pulseCanvas || !ctx) return;
      const rect = pulseCanvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = (pulseCanvas.width = (rect.width || 340) * dpr);
      const h = (pulseCanvas.height = (rect.height || 52) * dpr);

      ctx.clearRect(0, 0, w, h);

      // Background subtle grid
      ctx.strokeStyle = 'rgba(92,214,232,0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 20 * dpr) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 15 * dpr) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Generate ECG shape based on current BPM or idling line
      const activeBpm = currentBpm > 0 ? currentBpm : 65;
      const speed = (activeBpm / 60) * 0.08;
      t += speed;

      // Synthetic ECG heartbeat function
      const phase = t % (Math.PI * 2);
      let val = 0;
      if (phase > 0.4 && phase < 0.6) {
        // P wave
        val = Math.sin((phase - 0.4) * Math.PI * 5) * 0.2;
      } else if (phase >= 0.7 && phase <= 0.75) {
        // Q dip
        val = -0.3;
      } else if (phase > 0.75 && phase < 0.85) {
        // R spike
        val = 1.0;
      } else if (phase >= 0.85 && phase <= 0.92) {
        // S dip
        val = -0.4;
      } else if (phase > 1.1 && phase < 1.4) {
        // T wave
        val = Math.sin((phase - 1.1) * Math.PI * 3.33) * 0.35;
      }

      points.push(val);
      if (points.length > maxPoints) points.shift();

      // Draw glowing pulse wave
      ctx.beginPath();
      ctx.lineWidth = 2 * dpr;
      ctx.strokeStyle = currentBpm > 0 ? '#5cd6e8' : 'rgba(92,214,232,0.4)';
      ctx.shadowBlur = 8 * dpr;
      ctx.shadowColor = currentBpm > 0 ? '#5cd6e8' : 'transparent';

      const dx = w / maxPoints;
      const midY = h / 2;
      const amp = h * 0.38;

      for (let i = 0; i < points.length; i++) {
        const x = i * dx;
        const y = midY - points[i] * amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      pulseAnimationId = requestAnimationFrame(renderPulse);
    }

    if (pulseAnimationId) cancelAnimationFrame(pulseAnimationId);
    pulseAnimationId = requestAnimationFrame(renderPulse);
  }

  startPulseCanvasAnimation();

  // 3. Web Bluetooth API Connection Handler (Standard GATT 0x180D Heart Rate)
  async function connectBluetoothHrm() {
    const navBle = (navigator as any).bluetooth;
    if (!navBle) {
      engine.toast('⚠️ Web Bluetooth API не поддерживается вашим браузером. Переключение на встроенную био-симуляцию.');
      startHrmSimulation();
      return;
    }

    try {
      if (statusText) statusText.innerText = 'Поиск устройства...';
      if (statusPill) {
        statusPill.className = 'hrm-status-pill';
      }

      // Request standard Heart Rate Service
      const device = await navBle.requestDevice({
        filters: [{ services: ['heart_rate'] }],
        optionalServices: ['battery_service', 0x180f]
      });

      bluetoothDevice = device;
      device.addEventListener('gattserverdisconnected', onBluetoothDisconnected);

      if (statusText) statusText.innerText = `Подключение к ${device.name || 'HRM'}...`;
      const server = await device.gatt?.connect();
      gattServer = server;

      const service = await server.getPrimaryService('heart_rate');
      const characteristic = await service.getCharacteristic('heart_rate_measurement');
      hrCharacteristic = characteristic;

      await characteristic.startNotifications();
      characteristic.addEventListener('characteristicvaluechanged', handleHeartRateData);

      if (statusText) statusText.innerText = `Подключено: ${device.name || 'BLE Пульсометр'}`;
      if (statusPill) statusPill.className = 'hrm-status-pill connected';

      if (btnConnectBle) btnConnectBle.style.display = 'none';
      if (btnSimulateHrm) btnSimulateHrm.style.display = 'none';
      if (btnDisconnectHrm) btnDisconnectHrm.style.display = 'inline-block';

      engine.toast(`🫀 Пульсометр <b>${device.name || 'Bluetooth HRM'}</b> успешно сопряжён!`);
      engine.playTone(639, 0.4);
    } catch (err: any) {
      console.warn('Bluetooth HRM error:', err);
      if (err.name === 'NotFoundError') {
        engine.toast('Выбор устройства отменён.');
      } else {
        engine.toast(`⚠️ Ошибка подключения Bluetooth: ${err.message || err}. Запуск симулятора.`);
        startHrmSimulation();
      }
      onBluetoothDisconnected();
    }
  }

  function handleHeartRateData(event: any) {
    const value: DataView = event.target.value;
    const flags = value.getUint8(0);
    const is16Bit = (flags & 0x01) !== 0;
    let offset = 1;
    let bpm = 0;

    if (is16Bit) {
      bpm = value.getUint16(offset, /*littleEndian=*/true);
      offset += 2;
    } else {
      bpm = value.getUint8(offset);
      offset += 1;
    }

    const energyExpendedPresent = (flags & 0x08) !== 0;
    if (energyExpendedPresent) {
      offset += 2;
    }

    const rrIntervalPresent = (flags & 0x10) !== 0;
    const rrIntervals: number[] = [];
    if (rrIntervalPresent) {
      while (offset + 1 < value.byteLength) {
        const rrRaw = value.getUint16(offset, /*littleEndian=*/true);
        const rrMs = Math.round((rrRaw / 1024) * 1000);
        rrIntervals.push(rrMs);
        offset += 2;
      }
    }

    updateHrmMetrics(bpm, rrIntervals);
  }

  function onBluetoothDisconnected() {
    if (statusText) statusText.innerText = 'Датчик не подключен';
    if (statusPill) statusPill.className = 'hrm-status-pill';
    if (btnConnectBle) btnConnectBle.style.display = 'inline-block';
    if (btnSimulateHrm) btnSimulateHrm.style.display = 'inline-block';
    if (btnDisconnectHrm) btnDisconnectHrm.style.display = 'none';
  }

  function disconnectBluetoothHrm() {
    if (isSimulatingHrm) {
      clearInterval(simulationInterval);
      isSimulatingHrm = false;
      currentBpm = 0;
      if (bpmVal) bpmVal.innerText = '--';
      if (hrvVal) hrvVal.innerText = '-- мс';
      if (rrVal) rrVal.innerText = '-- мс';
      if (heartIcon) heartIcon.classList.remove('beating');
      onBluetoothDisconnected();
      engine.toast('Симуляция биодатчика остановлена.');
      return;
    }

    if (bluetoothDevice && bluetoothDevice.gatt && bluetoothDevice.gatt.connected) {
      bluetoothDevice.gatt.disconnect();
    }
    onBluetoothDisconnected();
    engine.toast('Bluetooth HRM отключен.');
  }

  // 4. Fallback Bio-Simulator with Respiratory Sinus Arrhythmia (RSA)
  function startHrmSimulation() {
    if (isSimulatingHrm) return;
    isSimulatingHrm = true;

    if (statusText) statusText.innerText = 'Симуляция биодатчика (72 BPM)';
    if (statusPill) statusPill.className = 'hrm-status-pill simulated';

    if (btnConnectBle) btnConnectBle.style.display = 'none';
    if (btnSimulateHrm) btnSimulateHrm.style.display = 'none';
    if (btnDisconnectHrm) btnDisconnectHrm.style.display = 'inline-block';

    let simBpm = 72;
    let step = 0;

    clearInterval(simulationInterval);
    simulationInterval = setInterval(() => {
      step++;
      // Natural respiratory variation: pulse rises slightly on inhale, falls on exhale
      const phases = getActivePhases();
      const currentPhaseName = phases[phaseIndex % phases.length]?.name || 'ВДОХ';
      const rsaDelta = currentPhaseName === 'ВДОХ' ? 1.2 : -1.2;

      simBpm = Math.max(58, Math.min(88, Math.round(simBpm + rsaDelta + (Math.random() * 2 - 1))));
      const simulatedRr = Math.round((60 / simBpm) * 1000 + (Math.random() * 20 - 10));

      updateHrmMetrics(simBpm, [simulatedRr]);
    }, 1200);

    updateHrmMetrics(simBpm, [830]);
    engine.toast('🫀 Запущена симуляция биометрии с дыхательной синусовой аритмией (RSA).');
  }

  btnConnectBle?.addEventListener('click', connectBluetoothHrm);
  btnSimulateHrm?.addEventListener('click', startHrmSimulation);
  btnDisconnectHrm?.addEventListener('click', disconnectBluetoothHrm);

  chkBioAdapt?.addEventListener('change', () => {
    if (chkBioAdapt.checked) {
      engine.toast('⚡ Динамическая биоадаптация к пульсу активирована.');
      if (currentBpm > 0) updateHrmMetrics(currentBpm, []);
    } else {
      engine.toast('Стандартный темп дыхания восстановлен.');
      if (adaptiveBanner) adaptiveBanner.style.display = 'none';
    }
    try {
      localStorage.setItem(LS_KEY_BIO, chkBioAdapt.checked ? 'true' : 'false');
      flashSavedIndicator();
    } catch (_) {}
  });

  chkBell?.addEventListener('change', () => {
    try {
      localStorage.setItem(LS_KEY_BELL, chkBell.checked ? 'true' : 'false');
      flashSavedIndicator();
    } catch (_) {}
  });

  // --- BRAINWAVE PRESETS & AUDIO OSCILLATOR CONTROLS ---
  let oscCarrierHz = 432;
  let oscBeatHz = 10.0;
  let oscGain = 0.07;
  let isOscPlaying = false;
  let isOscPaused = false;

  const brainwavePresetsGrid = document.getElementById('brainwavePresetsGrid');
  const btnToggleOscAudio = document.getElementById('btnToggleOscAudio');
  const btnPauseOscAudio = document.getElementById('btnPauseOscAudio');
  const rangeOscCarrier = document.getElementById('rangeOscCarrier') as HTMLInputElement | null;
  const rangeOscBeat = document.getElementById('rangeOscBeat') as HTMLInputElement | null;
  const rangeOscVolume = document.getElementById('rangeOscVolume') as HTMLInputElement | null;
  const valOscCarrier = document.getElementById('valOscCarrier');
  const valOscBeat = document.getElementById('valOscBeat');
  const valOscVolume = document.getElementById('valOscVolume');
  const boscStateName = document.getElementById('boscStateName');
  const boscActiveCarrierVal = document.getElementById('boscActiveCarrierVal');
  const boscActiveBeatVal = document.getElementById('boscActiveBeatVal');
  const boscPulseDot = document.getElementById('boscPulseDot');
  const btnTestOscillator = document.getElementById('btnTestOscillator');
  const breathFreqChips = document.getElementById('breathFreqChips');
  const breathDroneHzBadge = document.getElementById('breathDroneActiveHzBadge');

  function getBrainwaveLabel(beat: number): string {
    if (beat === 0) return 'Чистый тон';
    if (beat <= 4) return 'Дельта-ритм (Глубокий транс / Сон)';
    if (beat <= 8 && Math.abs(beat - 7.83) > 0.3) return 'Тета-ритм (Интуиция & Исцеление)';
    if (Math.abs(beat - 7.83) <= 0.3) return 'Резонанс Шумана (7.83 Гц · Биосфера)';
    if (beat <= 14) return 'Альфа-ритм (Спокойная концентрация)';
    if (beat <= 30) return 'Бета-ритм (Активность & Фокус)';
    return 'Гамма-ритм (Пик озарения & Сверхсознание)';
  }

  function updatePulseVisualRate(beat: number) {
    if (!boscPulseDot) return;
    if (beat <= 0.2) {
      boscPulseDot.style.animationDuration = '3s';
    } else {
      const duration = Math.max(0.08, 1 / beat);
      boscPulseDot.style.animationDuration = `${duration.toFixed(3)}s`;
    }
  }

  function applyOscillatorAudio() {
    if (isOscPlaying && !isOscPaused) {
      if (!engine.isDroneActive('breath_drone')) {
        engine.startDrone('breath_drone', oscCarrierHz, oscGain, { beatHz: oscBeatHz, waveform: 'sine' });
      } else {
        engine.setDroneFrequency('breath_drone', oscCarrierHz, oscBeatHz);
        engine.setDroneGain('breath_drone', oscGain);
      }
    }
  }

  function syncOscillatorUI() {
    if (valOscCarrier) valOscCarrier.innerText = `${oscCarrierHz} Гц`;
    if (boscActiveCarrierVal) boscActiveCarrierVal.innerText = `${oscCarrierHz} Гц`;
    if (rangeOscCarrier) rangeOscCarrier.value = String(oscCarrierHz);

    if (valOscBeat) valOscBeat.innerText = `${oscBeatHz.toFixed(1)} Гц`;
    if (boscActiveBeatVal) boscActiveBeatVal.innerText = `${oscBeatHz.toFixed(1)} Гц`;
    if (rangeOscBeat) rangeOscBeat.value = String(oscBeatHz);

    if (valOscVolume && rangeOscVolume) {
      valOscVolume.innerText = `${rangeOscVolume.value}%`;
    }

    if (boscStateName) {
      boscStateName.innerText = getBrainwaveLabel(oscBeatHz);
    }

    updatePulseVisualRate(oscBeatHz);

    // Sync frequency chips
    breathFreqChips?.querySelectorAll('.bdrone-freq-btn').forEach((chip) => {
      const hz = Number((chip as HTMLElement).dataset.hz);
      chip.classList.toggle('active', hz === oscCarrierHz);
    });

    if (breathDroneHzBadge) {
      breathDroneHzBadge.innerText = `${oscCarrierHz} Гц`;
    }
  }

  // Presets click
  brainwavePresetsGrid?.addEventListener('click', (e) => {
    const card = (e.target as HTMLElement).closest('.bwave-card') as HTMLElement | null;
    if (card) {
      const carrier = Number(card.dataset.carrier) || 432;
      const beat = Number(card.dataset.beat) || 10;
      const label = card.dataset.label || 'Альфа';
      const desc = card.dataset.desc || '';

      brainwavePresetsGrid.querySelectorAll('.bwave-card').forEach((c) => c.classList.remove('active'));
      card.classList.add('active');

      oscCarrierHz = carrier;
      activeBreathDroneHz = carrier;
      oscBeatHz = beat;

      syncOscillatorUI();
      applyOscillatorAudio();

      engine.toast(`🧠 Активирован пресет мозга: <b>${label}</b> (${desc})`);
      engine.playTone(carrier, 0.25, 'sine');
    }
  });

  // Toggle Audio button
  btnToggleOscAudio?.addEventListener('click', () => {
    if (isOscPlaying) {
      engine.stopDrone('breath_drone');
      isOscPlaying = false;
      isOscPaused = false;
      if (btnToggleOscAudio) {
        btnToggleOscAudio.innerText = '🔇 Звук: Выкл';
        btnToggleOscAudio.className = 'btn';
      }
      if (btnPauseOscAudio) {
        btnPauseOscAudio.innerText = '⏸ Пауза';
      }
      engine.toast('🔇 Звуковой осциллятор выключен');
    } else {
      isOscPlaying = true;
      isOscPaused = false;
      engine.startDrone('breath_drone', oscCarrierHz, oscGain, { beatHz: oscBeatHz, waveform: 'sine' });
      if (btnToggleOscAudio) {
        btnToggleOscAudio.innerText = '🔊 Звук: Вкл';
        btnToggleOscAudio.className = 'btn gold';
      }
      engine.toast(`🔊 Звуковой осциллятор запущен (${oscCarrierHz} Гц + ${oscBeatHz} Гц вибро-пульсация)`);
    }
  });

  // Pause Audio button
  btnPauseOscAudio?.addEventListener('click', () => {
    if (!isOscPlaying) return;
    if (isOscPaused) {
      engine.resumeDrone('breath_drone');
      isOscPaused = false;
      if (btnPauseOscAudio) btnPauseOscAudio.innerText = '⏸ Пауза';
      engine.toast('▶ Звучание продолжено');
    } else {
      engine.pauseDrone('breath_drone');
      isOscPaused = true;
      if (btnPauseOscAudio) btnPauseOscAudio.innerText = '▶ Продолжить';
      engine.toast('⏸ Звучание приостановлено');
    }
  });

  // Sliders input
  rangeOscCarrier?.addEventListener('input', () => {
    oscCarrierHz = Number(rangeOscCarrier.value) || 432;
    activeBreathDroneHz = oscCarrierHz;
    syncOscillatorUI();
    if (isOscPlaying && !isOscPaused) {
      engine.setDroneFrequency('breath_drone', oscCarrierHz, oscBeatHz);
    }
  });

  rangeOscBeat?.addEventListener('input', () => {
    oscBeatHz = Number(rangeOscBeat.value) || 0;
    syncOscillatorUI();
    if (isOscPlaying && !isOscPaused) {
      engine.setDroneBeatFrequency('breath_drone', oscBeatHz);
    }
  });

  rangeOscVolume?.addEventListener('input', () => {
    const volPercent = Number(rangeOscVolume.value) || 70;
    oscGain = (volPercent / 100) * 0.1;
    if (valOscVolume) valOscVolume.innerText = `${volPercent}%`;
    if (isOscPlaying && !isOscPaused) {
      engine.setDroneGain('breath_drone', oscGain);
    }
  });

  // Direct Test Oscillator Button
  btnTestOscillator?.addEventListener('click', () => {
    if (!isOscPlaying) {
      isOscPlaying = true;
      isOscPaused = false;
      engine.startDrone('breath_drone', oscCarrierHz, oscGain, { beatHz: oscBeatHz, waveform: 'sine' });
      if (btnToggleOscAudio) {
        btnToggleOscAudio.innerText = '🔊 Звук: Вкл';
        btnToggleOscAudio.className = 'btn gold';
      }
      engine.toast(`🔊 Резонанс ${oscCarrierHz} Гц (${getBrainwaveLabel(oscBeatHz)}) активирован!`);
    } else {
      engine.setDroneFrequency('breath_drone', oscCarrierHz, oscBeatHz);
      engine.toast(`⚡ Параметры осциллятора обновлены: ${oscCarrierHz} Гц / ${oscBeatHz} Гц LFO`);
    }
  });

  chkDrone?.addEventListener('change', () => {
    try {
      localStorage.setItem(LS_KEY_DRONE, chkDrone.checked ? 'true' : 'false');
      flashSavedIndicator();
    } catch (_) {}
    if (isRunning) {
      if (chkDrone.checked) {
        isOscPlaying = true;
        engine.startDrone('breath_drone', oscCarrierHz, oscGain, { beatHz: oscBeatHz, waveform: 'sine' });
        if (btnToggleOscAudio) {
          btnToggleOscAudio.innerText = '🔊 Звук: Вкл';
          btnToggleOscAudio.className = 'btn gold';
        }
        engine.toast(`🔊 Фоновый тон ${oscCarrierHz} Гц включен`);
      } else {
        engine.stopDrone('breath_drone');
        isOscPlaying = false;
        if (btnToggleOscAudio) {
          btnToggleOscAudio.innerText = '🔇 Звук: Выкл';
          btnToggleOscAudio.className = 'btn';
        }
        engine.toast('🔇 Фоновый тон выключен');
      }
    }
  });

  breathFreqChips?.addEventListener('click', (e) => {
    const chip = (e.target as HTMLElement).closest('.bdrone-freq-btn') as HTMLElement | null;
    if (chip && chip.dataset.hz) {
      oscCarrierHz = Number(chip.dataset.hz) || 432;
      activeBreathDroneHz = oscCarrierHz;
      syncOscillatorUI();
      try {
        localStorage.setItem(LS_KEY_DRONE_HZ, String(activeBreathDroneHz));
        flashSavedIndicator();
      } catch (_) {}
      if (isOscPlaying && !isOscPaused) {
        engine.setDroneFrequency('breath_drone', oscCarrierHz, oscBeatHz);
      }
      engine.toast(`🎚 Несущая частота дыхания: <b>${oscCarrierHz} Гц</b>`);
    }
  });

  chkHaptic?.addEventListener('change', () => {
    try {
      localStorage.setItem(LS_KEY_VIBRATION, chkHaptic.checked ? 'true' : 'false');
      flashSavedIndicator();
      if (chkHaptic.checked) {
        triggerVibration([60]);
      }
    } catch (_) {}
  });

  btnTestVibration?.addEventListener('click', () => {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
      engine.toast('⚠️ Vibration API не поддерживается текущим устройством/браузером (требуется мобильное устройство с вибромотором).');
      return;
    }
    try {
      const triggered = navigator.vibrate([70, 50, 130, 80, 140, 60, 60]);
      if (triggered) {
        engine.toast('📳 Тактильный импульс воспроизведён: [Вдох ↗] + [Выдох ↘]');
      } else {
        engine.toast('📳 Команда вибрации отправлена устройству.');
      }
    } catch (e: any) {
      engine.toast(`⚠️ Ошибка Vibration API: ${e?.message || e}`);
    }
  });

  function updateModeSelection(mode: string, shouldSave = true) {
    activeModeKey = mode;
    modesList?.querySelectorAll('.bmode-card').forEach((card) => {
      card.classList.toggle('active', (card as HTMLElement).dataset.mode === mode);
    });

    if (customPanel) {
      customPanel.style.display = mode === 'custom' ? 'block' : 'none';
    }

    const phases = getActivePhases();
    if (!isRunning) {
      if (elPhase) {
        elPhase.innerText = phases[0].name;
        elPhase.style.color = phases[0].color;
      }
      if (elCountdown) {
        elCountdown.innerText = `${phases[0].seconds}s`;
      }
      if (elSubPrompt) {
        const cycleTotal = phases.reduce((acc, p) => acc + p.seconds, 0);
        const sequence = phases.map((p) => `${p.name} ${p.seconds}с`).join(' · ');
        elSubPrompt.innerText = `${phases[0].prompt} [${sequence} = ${cycleTotal}с]`;
      }
      if (elRing) {
        elRing.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.6s ease';
        elRing.style.transform = `scale(${phases[0].scale})`;
        elRing.style.borderColor = phases[0].color;
      }
    }

    if (shouldSave) {
      try {
        localStorage.setItem(LS_KEY_PRESET, mode);
        flashSavedIndicator();
      } catch (_) {}
    }
  }

  // Custom range sliders handlers
  function bindCustomSlider(slider: HTMLInputElement | null, key: keyof typeof customTiming) {
    if (!slider) return;
    slider.addEventListener('input', () => {
      customTiming[key] = parseFloat(slider.value) || 0;
      updateCustomDisplay();
      if (activeModeKey === 'custom') {
        updateModeSelection('custom', false);
      }
      try {
        localStorage.setItem(LS_KEY_CUSTOM, JSON.stringify(customTiming));
        flashSavedIndicator();
      } catch (_) {}
    });
  }

  bindCustomSlider(rangeInhale, 'inhale');
  bindCustomSlider(rangeHoldIn, 'holdIn');
  bindCustomSlider(rangeExhale, 'exhale');
  bindCustomSlider(rangeHoldOut, 'holdOut');

  modesList?.addEventListener('click', (e) => {
    const card = (e.target as HTMLElement).closest('.bmode-card') as HTMLElement | null;
    if (card && card.dataset.mode) {
      updateModeSelection(card.dataset.mode, true);
      engine.toast(`Выбран пресет: <b>${card.querySelector('.bmode-name')?.textContent}</b>`);
      engine.playTone(528, 0.2);
    }
  });

  durationChips?.addEventListener('click', (e) => {
    const chip = (e.target as HTMLElement).closest('.chip') as HTMLElement | null;
    if (chip && chip.dataset.duration) {
      activeDurationMinutes = parseInt(chip.dataset.duration, 10);
      durationChips.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      try {
        localStorage.setItem(LS_KEY_DURATION, String(activeDurationMinutes));
        flashSavedIndicator();
      } catch (_) {}
      engine.toast(`Длительность: <b>${chip.innerText}</b>`);
    }
  });

  // RESTORE PREFERENCES FROM LOCALSTORAGE
  function restoreSavedPreferences() {
    try {
      // 1. Custom timings
      const savedCustom = localStorage.getItem(LS_KEY_CUSTOM);
      if (savedCustom) {
        const parsed = JSON.parse(savedCustom);
        if (parsed && typeof parsed === 'object') {
          customTiming = { ...customTiming, ...parsed };
          if (rangeInhale) rangeInhale.value = String(customTiming.inhale);
          if (rangeHoldIn) rangeHoldIn.value = String(customTiming.holdIn);
          if (rangeExhale) rangeExhale.value = String(customTiming.exhale);
          if (rangeHoldOut) rangeHoldOut.value = String(customTiming.holdOut);
        }
      }
      updateCustomDisplay();

      // 2. Preset
      const savedPreset = localStorage.getItem(LS_KEY_PRESET) || 'coherence';
      updateModeSelection(savedPreset, false);

      // 3. Duration
      const savedDuration = localStorage.getItem(LS_KEY_DURATION);
      if (savedDuration && durationChips) {
        activeDurationMinutes = parseInt(savedDuration, 10);
        durationChips.querySelectorAll('.chip').forEach((c) => {
          const isTarget = (c as HTMLElement).dataset.duration === savedDuration;
          c.classList.toggle('active', isTarget);
        });
      }

      // 4. Sound & Haptic & Bio-Adapt toggles & Frequency Drone
      const savedBell = localStorage.getItem(LS_KEY_BELL);
      if (savedBell !== null && chkBell) {
        chkBell.checked = savedBell === 'true';
      }
      const savedDrone = localStorage.getItem(LS_KEY_DRONE);
      if (savedDrone !== null && chkDrone) {
        chkDrone.checked = savedDrone === 'true';
      }
      const savedDroneHz = localStorage.getItem(LS_KEY_DRONE_HZ);
      if (savedDroneHz && breathFreqChips) {
        activeBreathDroneHz = Number(savedDroneHz) || 528;
        breathFreqChips.querySelectorAll('.bdrone-freq-btn').forEach((c) => {
          c.classList.toggle('active', (c as HTMLElement).dataset.hz === savedDroneHz);
        });
        if (breathDroneHzBadge) {
          breathDroneHzBadge.innerText = `${activeBreathDroneHz} Гц`;
        }
      }
      const savedHaptic = localStorage.getItem(LS_KEY_VIBRATION);
      if (savedHaptic !== null && chkHaptic) {
        chkHaptic.checked = savedHaptic === 'true';
      }
      const savedBio = localStorage.getItem(LS_KEY_BIO);
      if (savedBio !== null && chkBioAdapt) {
        chkBioAdapt.checked = savedBio === 'true';
      }
    } catch (e) {
      console.warn('Error restoring breath preferences from localStorage:', e);
    }
  }

  // Initial restoration on bootup
  restoreSavedPreferences();

  function startSession() {
    isRunning = true;
    phaseIndex = 0;
    cyclesCount = 0;
    totalElapsedSeconds = 0;
    sessionHeartRates = [];
    cycleHeartRates = [];
    cycleStartTimestamp = 0;

    const phases = getActivePhases();
    phaseSecondsLeft = phases[0].seconds;

    if (btnStart) btnStart.style.display = 'none';
    if (btnStop) btnStop.style.display = 'inline-block';

    if (chkDrone && chkDrone.checked) {
      isOscPlaying = true;
      isOscPaused = false;
      engine.startDrone('breath_drone', oscCarrierHz, oscGain, { beatHz: oscBeatHz, waveform: 'sine' });
      if (btnToggleOscAudio) {
        btnToggleOscAudio.innerText = '🔊 Звук: Вкл';
        btnToggleOscAudio.className = 'btn gold';
      }
    }

    applyPhase(phases[0]);

    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      totalElapsedSeconds++;
      phaseSecondsLeft -= 1;

      // Sample heart rate if available
      if (currentBpm > 0) {
        sessionHeartRates.push(currentBpm);
        cycleHeartRates.push(currentBpm);
      }

      // Update timer UI
      const mins = Math.floor(totalElapsedSeconds / 60);
      const secs = totalElapsedSeconds % 60;
      if (elTimerDisplay) {
        elTimerDisplay.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
      }

      // Check for phase advance
      if (phaseSecondsLeft <= 0) {
        const currentPhases = getActivePhases();
        phaseIndex = (phaseIndex + 1) % currentPhases.length;
        if (phaseIndex === 0) {
          cyclesCount++;
          if (elCycleCount) elCycleCount.innerText = String(cyclesCount);
          if (elCoherence) {
            elCoherence.innerText = `${Math.min(100, 92 + cyclesCount * 2)}%`;
          }

          // Save completed cycle log to LocalStorage
          const cycleDuration = totalElapsedSeconds - cycleStartTimestamp;
          cycleStartTimestamp = totalElapsedSeconds;
          const avgCycleBpm = cycleHeartRates.length
            ? Math.round(cycleHeartRates.reduce((a, b) => a + b, 0) / cycleHeartRates.length)
            : (currentBpm || 0);
          cycleHeartRates = [];

          saveBreathLog({
            type: 'cycle',
            presetKey: activeModeKey,
            presetName: getPresetDisplayName(activeModeKey),
            durationSeconds: cycleDuration > 0 ? cycleDuration : 16,
            cycleNumber: cyclesCount,
            avgHeartRate: avgCycleBpm,
            hrvRmssd: currentHrv,
            coherenceScore: Math.min(100, 92 + cyclesCount * 2),
            bioAdapted: (chkBioAdapt?.checked && currentBpm > 0) || false
          });
        }
        const nextPhase = currentPhases[phaseIndex];
        phaseSecondsLeft = nextPhase.seconds;
        applyPhase(nextPhase);
      } else {
        if (elCountdown) elCountdown.innerText = `${Math.ceil(phaseSecondsLeft)}s`;
      }

      // Check max duration
      if (activeDurationMinutes < 999 && totalElapsedSeconds >= activeDurationMinutes * 60) {
        finishSession(true);
      }
    }, 1000);

    engine.toast('🌀 Квантовая практика дыхания запущена. Следуйте ритму круга.');
  }

  function applyPhase(phase: BreathPhase) {
    if (elPhase) {
      elPhase.innerText = phase.name;
      elPhase.style.color = phase.color;
    }
    if (elCountdown) elCountdown.innerText = `${phase.seconds}s`;
    if (elSubPrompt) elSubPrompt.innerText = phase.prompt;

    if (elRing) {
      elRing.style.transition = `transform ${phase.seconds}s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.6s ease`;
      elRing.style.transform = `scale(${phase.scale})`;
      elRing.style.borderColor = phase.color;
    }

    if (chkBell && chkBell.checked) {
      engine.playTone(phase.toneHz, 0.4);
    }

    // Synchronized Vibration API Haptic Feedback for Inhale, Exhale, Hold, and Pause
    const upperName = (phase.name || '').toUpperCase();
    if (upperName.includes('ВДОХ')) {
      // Inhale: Ascending double harmonic pulse (expansion feel)
      triggerVibration([70, 50, 130]);
    } else if (upperName.includes('ВЫДОХ')) {
      // Exhale: Calming descending ground wave (release feel)
      triggerVibration([140, 60, 60]);
    } else if (upperName.includes('ЗАДЕРЖКА')) {
      // Hold on Inhale: Crisp centering single micro-tap
      triggerVibration([45]);
    } else if (upperName.includes('ПАУЗА') || upperName.includes('ПОКОЙ')) {
      // Pause on Exhale: Soft grounding double micro-tap
      triggerVibration([35, 75, 35]);
    } else {
      triggerVibration([60]);
    }
  }

  function finishSession(natural = false) {
    clearInterval(timerInterval);
    const sessionDuration = totalElapsedSeconds;
    isRunning = false;

    // Clear any pending vibrations
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(0);
      } catch (_) {}
    }

    if (btnStart) btnStart.style.display = 'inline-block';
    if (btnStop) btnStop.style.display = 'none';

    // Stop background drone if it was active
    engine.stopDrone('breath_drone');
    isOscPlaying = false;
    isOscPaused = false;
    if (btnToggleOscAudio) {
      btnToggleOscAudio.innerText = '🔇 Звук: Выкл';
      btnToggleOscAudio.className = 'btn';
    }
    if (btnPauseOscAudio) {
      btnPauseOscAudio.innerText = '⏸ Пауза';
    }

    if (elRing) {
      elRing.style.transition = 'transform 1s ease';
      elRing.style.transform = 'scale(1)';
      elRing.style.borderColor = 'var(--cyan)';
    }
    if (elPhase) elPhase.innerText = 'ЗАВЕРШЕНО';
    if (elSubPrompt) elSubPrompt.innerText = 'Практика завершена. Поле гармонизировано.';

    // Save full session summary to LocalStorage if practice was non-trivial
    if (sessionDuration >= 5 || cyclesCount >= 1) {
      const avgSessionBpm = sessionHeartRates.length
        ? Math.round(sessionHeartRates.reduce((a, b) => a + b, 0) / sessionHeartRates.length)
        : (currentBpm || 0);

      saveBreathLog({
        type: 'session',
        presetKey: activeModeKey,
        presetName: getPresetDisplayName(activeModeKey),
        durationSeconds: sessionDuration,
        totalCycles: cyclesCount,
        avgHeartRate: avgSessionBpm,
        hrvRmssd: currentHrv,
        coherenceScore: Math.min(100, 90 + Math.min(10, cyclesCount * 2)),
        bioAdapted: (chkBioAdapt?.checked && currentBpm > 0) || false
      });
    }

    if (natural || cyclesCount >= 2) {
      // Celebratory completion haptic pattern
      triggerVibration([90, 70, 140, 70, 220]);

      const award = Math.max(10, cyclesCount * 3);
      engine.addQuanta(award, 'Практика квантового дыхания');
      engine.toast(`✨ Отлично! Вы завершили практику дыхания (${cyclesCount} циклов). Начислено +${award} ◈.`);
      engine.unlockAchievement('ach_breath', 'Прана когерентности', 'Завершили цикл дыхания', 10);
      engine.playTone(528, 1.2);
    }
  }

  btnStart?.addEventListener('click', startSession);
  btnStop?.addEventListener('click', () => finishSession(false));

  // Fullscreen Modal trigger button
  const btnOpenModalTrigger = document.getElementById('btnOpenBreathModal');
  btnOpenModalTrigger?.addEventListener('click', () => {
    openUniversalBreathModal({
      preset: activeModeKey,
      hz: oscCarrierHz,
      beat: oscBeatHz,
      durationMinutes: activeDurationMinutes
    });
  });
}

// 22. RAIL NAVIGATION
function initRailNavigation() {
  const rail = document.getElementById('rail');
  if (!rail) return;

  const sections = [
    { id: 'termSec', label: 'Терминал', icon: '⚛' },
    { id: 'act1', label: 'Акт I: Машина', icon: 'I' },
    { id: 'act2', label: 'Акт II: Коды', icon: 'II' },
    { id: 'act3', label: 'Акт III: Матрица', icon: 'III' },
    { id: 'act4', label: 'Акт IV: Поле', icon: 'IV' },
    { id: 'act5', label: 'Акт V: Ритмы', icon: 'V' }
  ];

  rail.innerHTML = sections
    .map(
      (s) => `
    <a href="#${s.id}" class="rail-item" title="${s.label}">
      <span>${s.icon}</span>
    </a>
  `
    )
    .join('');
}

// 23. REVEAL OBSERVER
function initRevealObserver() {
  const reveals = document.querySelectorAll('.reveal');
  reveals.forEach((el) => el.classList.add('in'));

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
          }
        });
      },
      { threshold: 0.05, rootMargin: '100px 0px' }
    );
    reveals.forEach((el) => obs.observe(el));
  }
}

