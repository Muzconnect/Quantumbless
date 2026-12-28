export interface QuantumAlignmentTheme {
  id: string;
  frequency: number; // Hz
  name: string;
  phaseName: string;
  tierCode: string;
  tierLevel: number; // 1 - 5, or 0 for planetary
  scoreRange: [number, number]; // [min, max]
  description: string;
  archetype: string;
  geometryName: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  glowColor: string;
  starColor: string;
  bgGradient: string;
  brandGradient: string;
  topbarBg: string;
  cssVariables: Record<string, string>;
}

export const QUANTUM_ALIGNMENT_THEMES: QuantumAlignmentTheme[] = [
  {
    id: 'phase_1_432',
    frequency: 432,
    name: 'Инициация Поля & Био-Резонанс',
    phaseName: 'Фаза I · Инициация',
    tierCode: 'TIER·I · INITIATION',
    tierLevel: 1,
    scoreRange: [0, 34],
    description: 'Естественная вселенская вердиевская частота 432 Гц. Заземление, гармонизация нервной системы и клеточный покой.',
    archetype: 'Космический Исток · Соматическое Спокойствие',
    geometryName: 'Тетраэдр (Огонь Истока)',
    primaryColor: '#4361ee',
    secondaryColor: '#3a86ff',
    accentColor: '#70d6ff',
    glowColor: '#3a86ff',
    starColor: 'rgba(112, 214, 255, 0.9)',
    bgGradient: 'radial-gradient(1200px 800px at 80% -10%, rgba(58, 134, 255, 0.28), transparent 60%), radial-gradient(900px 700px at -10% 28%, rgba(67, 97, 238, 0.22), transparent 55%), radial-gradient(760px 520px at 50% 112%, rgba(112, 214, 255, 0.16), transparent 60%), linear-gradient(#030712, #060e24 42%, #030611)',
    brandGradient: 'linear-gradient(120deg, #70d6ff, #d8e6fc 45%, #3a86ff)',
    topbarBg: 'rgba(4, 9, 24, 0.95)',
    cssVariables: {
      '--line': 'rgba(67, 97, 238, 0.22)',
      '--line2': 'rgba(58, 134, 255, 0.38)',
      '--txt': '#f0f5ff',
      '--txt-dim': '#cde0fd',
      '--mut': '#8ea8db',
      '--dim': '#506798',
      '--gold': '#4cc9f0',
      '--gold2': '#72efdd',
      '--gold-dim': '#20639b',
      '--cyan': '#3a86ff',
      '--cyan2': '#80bfff',
      '--teal': '#48cae4',
      '--violet': '#4361ee',
      '--rose': '#4895ef',
      '--bg-grid-color': 'rgba(58, 134, 255, 0.05)',
      '--term-frame-bg': 'linear-gradient(180deg, rgba(8, 18, 44, 0.94), rgba(4, 9, 22, 0.95))',
      '--term-left-bg': 'radial-gradient(600px 460px at 15% 15%, rgba(58, 134, 255, 0.28), transparent 60%)',
      '--term-bar-bg': 'linear-gradient(90deg, rgba(58, 134, 255, 0.2), rgba(112, 214, 255, 0.1))',
      '--tooltip-bg': 'linear-gradient(145deg, rgba(6, 14, 34, 0.98), rgba(3, 7, 18, 0.98))'
    }
  },
  {
    id: 'phase_2_528',
    frequency: 528,
    name: 'Фазовая Синхронизация & ДНК Любви',
    phaseName: 'Фаза II · Фазовая Синхронизация',
    tierCode: 'TIER·II · PHASE·SYNC',
    tierLevel: 2,
    scoreRange: [35, 59],
    description: 'Чудодейственная частота Сольфеджио 528 Гц. Восстановление ДНК, раскрытие сердечного анахата-резонанса и творческий поток.',
    archetype: 'Трансформация · Регенерация Поля',
    geometryName: 'Икосаэдр (Вода & Текучесть)',
    primaryColor: '#8338ec',
    secondaryColor: '#9d4edd',
    accentColor: '#f72585',
    glowColor: '#9d4edd',
    starColor: 'rgba(247, 37, 133, 0.85)',
    bgGradient: 'radial-gradient(1200px 800px at 80% -10%, rgba(131, 56, 236, 0.26), transparent 60%), radial-gradient(900px 700px at -10% 28%, rgba(247, 37, 133, 0.2), transparent 55%), radial-gradient(760px 520px at 50% 112%, rgba(157, 78, 221, 0.18), transparent 60%), linear-gradient(#080410, #130826 42%, #080312)',
    brandGradient: 'linear-gradient(120deg, #f72585, #f0d8ff 45%, #9d4edd)',
    topbarBg: 'rgba(12, 5, 24, 0.95)',
    cssVariables: {
      '--line': 'rgba(157, 78, 221, 0.24)',
      '--line2': 'rgba(247, 37, 133, 0.38)',
      '--txt': '#fdf2f8',
      '--txt-dim': '#edd3f3',
      '--mut': '#b892c9',
      '--dim': '#765288',
      '--gold': '#f72585',
      '--gold2': '#ff70a6',
      '--gold-dim': '#a01a58',
      '--cyan': '#9d4edd',
      '--cyan2': '#d8b4fe',
      '--teal': '#06d6a0',
      '--violet': '#8338ec',
      '--rose': '#f72585',
      '--bg-grid-color': 'rgba(157, 78, 221, 0.05)',
      '--term-frame-bg': 'linear-gradient(180deg, rgba(24, 10, 48, 0.94), rgba(12, 5, 25, 0.95))',
      '--term-left-bg': 'radial-gradient(600px 460px at 15% 15%, rgba(131, 56, 236, 0.3), transparent 60%)',
      '--term-bar-bg': 'linear-gradient(90deg, rgba(247, 37, 133, 0.2), rgba(157, 78, 221, 0.14))',
      '--tooltip-bg': 'linear-gradient(145deg, rgba(20, 8, 40, 0.98), rgba(9, 4, 18, 0.98))'
    }
  },
  {
    id: 'phase_3_639',
    frequency: 639,
    name: 'Квантовый Резонанс & Суперпозиция',
    phaseName: 'Фаза III · Квантовый Резонанс',
    tierCode: 'TIER·III · RESONANCE',
    tierLevel: 3,
    scoreRange: [60, 79],
    description: 'Частота гармонических взаимосвязей 639 Гц. Объединение полушарий, квантовая телепатия, бирюзово-циановая когерентность.',
    archetype: 'Ноосферный Мост · Сердечный Резонанс',
    geometryName: 'Октаэдр (Воздух & Баланс)',
    primaryColor: '#00f0ff',
    secondaryColor: '#06d6a0',
    accentColor: '#52b788',
    glowColor: '#00f0ff',
    starColor: 'rgba(0, 240, 255, 0.9)',
    bgGradient: 'radial-gradient(1200px 800px at 80% -10%, rgba(0, 240, 255, 0.24), transparent 60%), radial-gradient(900px 700px at -10% 28%, rgba(6, 214, 160, 0.2), transparent 55%), radial-gradient(760px 520px at 50% 112%, rgba(0, 180, 216, 0.18), transparent 60%), linear-gradient(#020d14, #041a22 42%, #020c12)',
    brandGradient: 'linear-gradient(120deg, #00f0ff, #e0f9f8 45%, #06d6a0)',
    topbarBg: 'rgba(3, 16, 24, 0.95)',
    cssVariables: {
      '--line': 'rgba(0, 240, 255, 0.22)',
      '--line2': 'rgba(6, 214, 160, 0.38)',
      '--txt': '#f0fdfa',
      '--txt-dim': '#ccfbf1',
      '--mut': '#80d4c7',
      '--dim': '#408277',
      '--gold': '#00f0ff',
      '--gold2': '#a7f3d0',
      '--gold-dim': '#007a82',
      '--cyan': '#00f0ff',
      '--cyan2': '#a5f3fc',
      '--teal': '#06d6a0',
      '--violet': '#0ea5e9',
      '--rose': '#2dd4bf',
      '--bg-grid-color': 'rgba(0, 240, 255, 0.05)',
      '--term-frame-bg': 'linear-gradient(180deg, rgba(6, 28, 38, 0.94), rgba(3, 14, 20, 0.95))',
      '--term-left-bg': 'radial-gradient(600px 460px at 15% 15%, rgba(0, 240, 255, 0.26), transparent 60%)',
      '--term-bar-bg': 'linear-gradient(90deg, rgba(0, 240, 255, 0.2), rgba(6, 214, 160, 0.12))',
      '--tooltip-bg': 'linear-gradient(145deg, rgba(4, 22, 30, 0.98), rgba(2, 11, 16, 0.98))'
    }
  },
  {
    id: 'phase_4_741',
    frequency: 741,
    name: 'Высокая Когерентность & Солнечное Золото',
    phaseName: 'Фаза IV · Высокая Когерентность',
    tierCode: 'TIER·IV · COHERENT',
    tierLevel: 4,
    scoreRange: [80, 94],
    description: 'Частота пробуждения интуиции 741 Гц. Клеточное очищение, солнечная ясность сознания, притяжение синхроничностей.',
    archetype: 'Солнечный Логос · Лучезарная Ясность',
    geometryName: 'Додекаэдр (Эфир & Вселенная)',
    primaryColor: '#f59e0b',
    secondaryColor: '#ffd166',
    accentColor: '#f4a261',
    glowColor: '#f59e0b',
    starColor: 'rgba(255, 209, 102, 0.9)',
    bgGradient: 'radial-gradient(1200px 800px at 80% -10%, rgba(245, 158, 11, 0.26), transparent 60%), radial-gradient(900px 700px at -10% 28%, rgba(255, 209, 102, 0.2), transparent 55%), radial-gradient(760px 520px at 50% 112%, rgba(244, 162, 97, 0.18), transparent 60%), linear-gradient(#120c04, #201406 42%, #0e0903)',
    brandGradient: 'linear-gradient(120deg, #ffd166, #fff3d6 45%, #f59e0b)',
    topbarBg: 'rgba(20, 12, 4, 0.95)',
    cssVariables: {
      '--line': 'rgba(245, 158, 11, 0.24)',
      '--line2': 'rgba(255, 209, 102, 0.4)',
      '--txt': '#fffbeb',
      '--txt-dim': '#fef3c7',
      '--mut': '#d4b478',
      '--dim': '#8a6e3d',
      '--gold': '#f59e0b',
      '--gold2': '#ffd166',
      '--gold-dim': '#92400e',
      '--cyan': '#f4a261',
      '--cyan2': '#fed7aa',
      '--teal': '#e9c46a',
      '--violet': '#d97706',
      '--rose': '#fbbf24',
      '--bg-grid-color': 'rgba(245, 158, 11, 0.05)',
      '--term-frame-bg': 'linear-gradient(180deg, rgba(36, 22, 6, 0.94), rgba(18, 11, 3, 0.95))',
      '--term-left-bg': 'radial-gradient(600px 460px at 15% 15%, rgba(245, 158, 11, 0.3), transparent 60%)',
      '--term-bar-bg': 'linear-gradient(90deg, rgba(245, 158, 11, 0.22), rgba(255, 209, 102, 0.14))',
      '--tooltip-bg': 'linear-gradient(145deg, rgba(30, 18, 5, 0.98), rgba(15, 9, 2, 0.98))'
    }
  },
  {
    id: 'phase_5_963',
    frequency: 963,
    name: 'Абсолютная Суперпозиция & Корона Единства',
    phaseName: 'Фаза V · Абсолютная Суперпозиция',
    tierCode: 'TIER·V · SUPREMACY',
    tierLevel: 5,
    scoreRange: [95, 100],
    description: 'Божественная частота Сахасрара 963 Гц. Пик когерентности 100%, чистое ноосферное единство, алмазно-золотой венец сверхсознания.',
    archetype: 'Алмазная Монада · Самадхи Единства',
    geometryName: 'Звездный Тетраэдр Меркаба',
    primaryColor: '#ffd700',
    secondaryColor: '#ffffff',
    accentColor: '#c084fc',
    glowColor: '#ffd700',
    starColor: 'rgba(255, 215, 0, 0.95)',
    bgGradient: 'radial-gradient(1200px 800px at 80% -10%, rgba(255, 215, 0, 0.28), transparent 60%), radial-gradient(900px 700px at -10% 28%, rgba(192, 132, 252, 0.24), transparent 55%), radial-gradient(760px 520px at 50% 112%, rgba(255, 255, 255, 0.16), transparent 60%), linear-gradient(#0a0712, #160d26 42%, #080510)',
    brandGradient: 'linear-gradient(120deg, #ffd700, #ffffff 45%, #c084fc)',
    topbarBg: 'rgba(14, 9, 26, 0.96)',
    cssVariables: {
      '--line': 'rgba(255, 215, 0, 0.28)',
      '--line2': 'rgba(255, 215, 0, 0.48)',
      '--txt': '#ffffff',
      '--txt-dim': '#f5edfd',
      '--mut': '#cbacf2',
      '--dim': '#7e5da8',
      '--gold': '#ffd700',
      '--gold2': '#fff176',
      '--gold-dim': '#b78103',
      '--cyan': '#e9d5ff',
      '--cyan2': '#f3e8ff',
      '--teal': '#a7f3d0',
      '--violet': '#c084fc',
      '--rose': '#f43f5e',
      '--bg-grid-color': 'rgba(255, 215, 0, 0.06)',
      '--term-frame-bg': 'linear-gradient(180deg, rgba(28, 16, 48, 0.94), rgba(12, 7, 22, 0.95))',
      '--term-left-bg': 'radial-gradient(600px 460px at 15% 15%, rgba(255, 215, 0, 0.32), transparent 60%)',
      '--term-bar-bg': 'linear-gradient(90deg, rgba(255, 215, 0, 0.25), rgba(192, 132, 252, 0.16))',
      '--tooltip-bg': 'linear-gradient(145deg, rgba(24, 14, 42, 0.98), rgba(10, 6, 18, 0.98))'
    }
  },
  {
    id: 'schumann_7_83',
    frequency: 7.83,
    name: 'Резонанс Шумана & Сердце Геи',
    phaseName: 'Биосферный Резонанс',
    tierCode: 'PLANETARY · 7.83 HZ',
    tierLevel: 0,
    scoreRange: [0, 100],
    description: 'Электромагнитное сердцебиение ионосферы Земли 7.83 Гц. Соединение с планетарной решёткой, клеточный иммунитет и сонастройка с биосферой.',
    archetype: 'Гея-Мать · Биосферная Интеграция',
    geometryName: 'Изумрудная Планетарная Сфера',
    primaryColor: '#10b981',
    secondaryColor: '#34d399',
    accentColor: '#84cc16',
    glowColor: '#10b981',
    starColor: 'rgba(52, 211, 153, 0.9)',
    bgGradient: 'radial-gradient(1200px 800px at 80% -10%, rgba(16, 185, 129, 0.24), transparent 60%), radial-gradient(900px 700px at -10% 28%, rgba(132, 204, 22, 0.2), transparent 55%), radial-gradient(760px 520px at 50% 112%, rgba(5, 150, 105, 0.18), transparent 60%), linear-gradient(#03110a, #051c11 42%, #020f09)',
    brandGradient: 'linear-gradient(120deg, #34d399, #e8fdf2 45%, #84cc16)',
    topbarBg: 'rgba(3, 18, 11, 0.95)',
    cssVariables: {
      '--line': 'rgba(16, 185, 129, 0.22)',
      '--line2': 'rgba(52, 211, 153, 0.38)',
      '--txt': '#f0fdf4',
      '--txt-dim': '#dcfce7',
      '--mut': '#86efac',
      '--dim': '#3d865b',
      '--gold': '#84cc16',
      '--gold2': '#bef264',
      '--gold-dim': '#4d7c0f',
      '--cyan': '#34d399',
      '--cyan2': '#a7f3d0',
      '--teal': '#10b981',
      '--violet': '#059669',
      '--rose': '#10b981',
      '--bg-grid-color': 'rgba(16, 185, 129, 0.05)',
      '--term-frame-bg': 'linear-gradient(180deg, rgba(6, 32, 19, 0.94), rgba(3, 16, 10, 0.95))',
      '--term-left-bg': 'radial-gradient(600px 460px at 15% 15%, rgba(16, 185, 129, 0.26), transparent 60%)',
      '--term-bar-bg': 'linear-gradient(90deg, rgba(16, 185, 129, 0.2), rgba(132, 204, 22, 0.12))',
      '--tooltip-bg': 'linear-gradient(145deg, rgba(4, 24, 14, 0.98), rgba(2, 12, 7, 0.98))'
    }
  },
  {
    id: 'pineal_852',
    frequency: 852,
    name: 'Аджна-Резонанс & Прозрение Духа',
    phaseName: 'Шишковидная Железа',
    tierCode: 'AJNA · 852 HZ',
    tierLevel: 0,
    scoreRange: [0, 100],
    description: 'Частота возврата к духовному порядку 852 Гц. Активация третьего глаза, трансформация иллюзий, мистическая фуксия и космическая глубина.',
    archetype: 'Всевидящее Око · Чистое Видение',
    geometryName: 'Тор (Квантовый Вихрь)',
    primaryColor: '#d946ef',
    secondaryColor: '#c084fc',
    accentColor: '#ec4899',
    glowColor: '#d946ef',
    starColor: 'rgba(217, 70, 239, 0.9)',
    bgGradient: 'radial-gradient(1200px 800px at 80% -10%, rgba(217, 70, 239, 0.26), transparent 60%), radial-gradient(900px 700px at -10% 28%, rgba(192, 132, 252, 0.22), transparent 55%), radial-gradient(760px 520px at 50% 112%, rgba(236, 72, 153, 0.18), transparent 60%), linear-gradient(#0d0414, #1b0728 42%, #0a030f)',
    brandGradient: 'linear-gradient(120deg, #d946ef, #fce7fe 45%, #c084fc)',
    topbarBg: 'rgba(16, 4, 24, 0.95)',
    cssVariables: {
      '--line': 'rgba(217, 70, 239, 0.24)',
      '--line2': 'rgba(192, 132, 252, 0.4)',
      '--txt': '#fdf4ff',
      '--txt-dim': '#fae8ff',
      '--mut': '#d8b4fe',
      '--dim': '#8b5cf6',
      '--gold': '#d946ef',
      '--gold2': '#f0abfc',
      '--gold-dim': '#a21caf',
      '--cyan': '#c084fc',
      '--cyan2': '#e9d5ff',
      '--teal': '#a855f7',
      '--violet': '#d946ef',
      '--rose': '#ec4899',
      '--bg-grid-color': 'rgba(217, 70, 239, 0.05)',
      '--term-frame-bg': 'linear-gradient(180deg, rgba(30, 8, 44, 0.94), rgba(15, 4, 22, 0.95))',
      '--term-left-bg': 'radial-gradient(600px 460px at 15% 15%, rgba(217, 70, 239, 0.28), transparent 60%)',
      '--term-bar-bg': 'linear-gradient(90deg, rgba(217, 70, 239, 0.22), rgba(192, 132, 252, 0.14))',
      '--tooltip-bg': 'linear-gradient(145deg, rgba(26, 6, 38, 0.98), rgba(12, 3, 18, 0.98))'
    }
  }
];

export const THEME_STORAGE_KEY = 'qb_alignment_theme_id';
export const AUTO_SYNC_STORAGE_KEY = 'qb_alignment_auto_sync';

/**
 * Returns the theme corresponding to a given Alignment Score (0 - 100)
 */
export function getThemeByScore(score: number): QuantumAlignmentTheme {
  const s = Math.max(0, Math.min(100, Math.round(score)));
  if (s >= 95) return QUANTUM_ALIGNMENT_THEMES.find(t => t.id === 'phase_5_963')!;
  if (s >= 80) return QUANTUM_ALIGNMENT_THEMES.find(t => t.id === 'phase_4_741')!;
  if (s >= 60) return QUANTUM_ALIGNMENT_THEMES.find(t => t.id === 'phase_3_639')!;
  if (s >= 35) return QUANTUM_ALIGNMENT_THEMES.find(t => t.id === 'phase_2_528')!;
  return QUANTUM_ALIGNMENT_THEMES.find(t => t.id === 'phase_1_432')!;
}

/**
 * Returns theme by ID
 */
export function getThemeById(id: string): QuantumAlignmentTheme {
  return QUANTUM_ALIGNMENT_THEMES.find(t => t.id === id) || QUANTUM_ALIGNMENT_THEMES[0];
}

/**
 * Dynamically applies the chosen Quantum Alignment Theme to document root & CSS variables
 */
export function applyAlignmentThemeToDOM(theme: QuantumAlignmentTheme, isAutoSync: boolean = false) {
  const root = document.documentElement;

  // Set attribute for reference
  root.setAttribute('data-quantum-theme', theme.id);
  root.setAttribute('data-quantum-hz', String(theme.frequency));
  root.setAttribute('data-quantum-autosync', String(isAutoSync));

  // Apply core background and visual variables
  root.style.setProperty('--bg-body-grad', theme.bgGradient);
  root.style.setProperty('--brand-grad', theme.brandGradient);
  root.style.setProperty('--topbar-bg', theme.topbarBg);
  root.style.setProperty('--quantum-active-glow', theme.glowColor);
  root.style.setProperty('--quantum-primary', theme.primaryColor);
  root.style.setProperty('--quantum-secondary', theme.secondaryColor);
  root.style.setProperty('--quantum-accent', theme.accentColor);

  // Apply specific mapped CSS variables
  for (const [prop, val] of Object.entries(theme.cssVariables)) {
    root.style.setProperty(prop, val);
  }

  // Persist preferences
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme.id);
    localStorage.setItem(AUTO_SYNC_STORAGE_KEY, String(isAutoSync));
  } catch {}

  // Dispatch custom event for background canvas visualizer, topbar and components
  window.dispatchEvent(
    new CustomEvent('quantum:alignmentThemeChanged', {
      detail: {
        theme,
        isAutoSync,
        frequency: theme.frequency,
        glowColor: theme.glowColor,
        starColor: theme.starColor
      }
    })
  );
}
