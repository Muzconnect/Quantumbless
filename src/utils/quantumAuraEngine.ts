import { QuantumAuraProfile, AuraPreset } from '../types/quantumAura';

export const AURA_PRESETS: AuraPreset[] = [
  {
    id: 'preset_electric_cyan',
    name: 'Кристальный Электрик-Циан',
    hue: 196,
    saturation: 92,
    lightness: 60,
    hex: '#06b6d4',
    chakra: 'Вишудха (Горловой Центр)',
    chakraSanskrit: 'Viśuddha',
    frequencyHz: 741,
    archetype: 'Мастер Ясности & Звукового Резонанса',
    essence: 'Кристальная чистота намерения, самовыражение и звуковая гармония',
    icon: '💎'
  },
  {
    id: 'preset_anahata_emerald',
    name: 'Анахата Изумруд',
    hue: 152,
    saturation: 86,
    lightness: 54,
    hex: '#10b981',
    chakra: 'Анахата (Сердечный Центр)',
    chakraSanskrit: 'Anāhata',
    frequencyHz: 528,
    archetype: 'Хранитель Сердечного Поля',
    essence: 'Безусловная любовь, квантовая когерентность и восстановление ДНК',
    icon: '🌿'
  },
  {
    id: 'preset_crown_amethyst',
    name: 'Коронный Аметист Самадхи',
    hue: 275,
    saturation: 88,
    lightness: 64,
    hex: '#a855f7',
    chakra: 'Сахасрара (Коронная Чакра)',
    chakraSanskrit: 'Sahasrāra',
    frequencyHz: 963,
    archetype: 'Трансцендентный Навигатор',
    essence: 'Божественный порядок, космическое единство и самадхи',
    icon: '🟣'
  },
  {
    id: 'preset_solar_prana',
    name: 'Солнечный Янтарь Праны',
    hue: 42,
    saturation: 96,
    lightness: 55,
    hex: '#f59e0b',
    chakra: 'Манипура (Солнечное Сплетение)',
    chakraSanskrit: 'Maṇipūra',
    frequencyHz: 432,
    archetype: 'Генератор Жизненной Силы',
    essence: 'Солнечная прана, несокрушимая воля и естественный строй Вселенной',
    icon: '☀️'
  },
  {
    id: 'preset_deep_indigo',
    name: 'Аджна Глубокий Индиго',
    hue: 232,
    saturation: 90,
    lightness: 62,
    hex: '#6366f1',
    chakra: 'Аджна (Третий Глаз)',
    chakraSanskrit: 'Ājñā',
    frequencyHz: 852,
    archetype: 'Ясновидящий Наблюдатель Поля',
    essence: 'Прямое интуитивное видение, трансмутация иллюзий и мудрость',
    icon: '👁️'
  },
  {
    id: 'preset_rose_quartz',
    name: 'Розовый Кварц Сострадания',
    hue: 338,
    saturation: 90,
    lightness: 66,
    hex: '#f43f5e',
    chakra: 'Анахата-Тимус (Высшее Сердце)',
    chakraSanskrit: 'Hṛdaya',
    frequencyHz: 528,
    archetype: 'Квантовое Сострадание',
    essence: 'Мягкое квантовое исцеление, теплота присутствия и благость',
    icon: '🌸'
  },
  {
    id: 'preset_kundalini_ruby',
    name: 'Кундалини Огненный Рубин',
    hue: 358,
    saturation: 88,
    lightness: 58,
    hex: '#ef4444',
    chakra: 'Муладхара (Корневой Центр)',
    chakraSanskrit: 'Mūlādhāra',
    frequencyHz: 396,
    archetype: 'Хранитель Огня Жизни',
    essence: 'Фундаментальное заземление, освобождение от страха и импульс',
    icon: '🔥'
  },
  {
    id: 'preset_quantum_opal',
    name: 'Космический Опал Эфира',
    hue: 172,
    saturation: 82,
    lightness: 68,
    hex: '#2dd4bf',
    chakra: 'Эфирный Мост Единства',
    chakraSanskrit: 'Ākāśa',
    frequencyHz: 639,
    archetype: 'Архитектор Межпространственной Сети',
    essence: 'Гармоничные связи, квантовая запутанность и сияние вакуума',
    icon: '✨'
  }
];

export function hslToHex(h: number, s: number, l: number): string {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  let cleaned = hex.replace('#', '');
  if (cleaned.length === 3) {
    cleaned = cleaned.split('').map(c => c + c).join('');
  }
  const num = parseInt(cleaned, 16);
  if (isNaN(num)) return { h: 196, s: 90, l: 60 };

  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

export function getAuraMetaByHue(hue: number): {
  chakra: string;
  chakraSanskrit: string;
  frequencyHz: number;
  archetype: string;
  essence: string;
} {
  const normHue = (hue % 360 + 360) % 360;

  if (normHue >= 345 || normHue < 18) {
    return {
      chakra: 'Муладхара (Корневой Центр)',
      chakraSanskrit: 'Mūlādhāra',
      frequencyHz: 396,
      archetype: 'Хранитель Огня Жизни',
      essence: 'Фундаментальное заземление, сила физического присутствия и преодоление страха.'
    };
  } else if (normHue >= 18 && normHue < 55) {
    return {
      chakra: 'Манипура & Свадхистана (Солнечный Центр)',
      chakraSanskrit: 'Maṇipūra / Svādhiṣṭhāna',
      frequencyHz: 432,
      archetype: 'Солнечный Генератор Праны',
      essence: 'Творческое созидание, жизненное тепло, уверенность и естественный космический ритм.'
    };
  } else if (normHue >= 55 && normHue < 100) {
    return {
      chakra: 'Манипура (Воля & Свет)',
      chakraSanskrit: 'Maṇipūra',
      frequencyHz: 528,
      archetype: 'Мастер Квантовой Трансформации',
      essence: 'Внутренняя ясность, трансмутация сомнений в чистое вдохновение.'
    };
  } else if (normHue >= 100 && normHue < 170) {
    return {
      chakra: 'Анахата (Сердечный Центр)',
      chakraSanskrit: 'Anāhata',
      frequencyHz: 528,
      archetype: 'Хранитель Сердечного Поля',
      essence: 'Безусловная любовь, восстановление квантовой когерентности и глубинное исцеление.'
    };
  } else if (normHue >= 170 && normHue < 210) {
    return {
      chakra: 'Вишудха (Горловой Центр)',
      chakraSanskrit: 'Viśuddha',
      frequencyHz: 741,
      archetype: 'Мастер Ясности & Звукового Резонанса',
      essence: 'Кристальная чистота речи, истинное самовыражение и гармония эфира.'
    };
  } else if (normHue >= 210 && normHue < 260) {
    return {
      chakra: 'Аджна (Третий Глаз)',
      chakraSanskrit: 'Ājñā',
      frequencyHz: 852,
      archetype: 'Ясновидящий Наблюдатель Поля',
      essence: 'Прямое видение тонких взаимосвязей, интуиция и внутренний покой.'
    };
  } else if (normHue >= 260 && normHue < 315) {
    return {
      chakra: 'Сахасрара (Коронная Чакра)',
      chakraSanskrit: 'Sahasrāra',
      frequencyHz: 963,
      archetype: 'Трансцендентный Навигатор',
      essence: 'Сверхсознание, выход за пределы дуальности и нерушимое единство с Полем.'
    };
  } else {
    return {
      chakra: 'Высшее Сердце (Тимус)',
      chakraSanskrit: 'Hṛdaya-Cakra',
      frequencyHz: 528,
      archetype: 'Квантовое Сострадание',
      essence: 'Безусловное принятие, исцеление эмоционального тела и сердечный свет.'
    };
  }
}

export function buildQuantumAuraProfile(
  hue: number,
  saturation: number = 88,
  lightness: number = 60,
  customName?: string
): QuantumAuraProfile {
  const meta = getAuraMetaByHue(hue);
  const hex = hslToHex(hue, saturation, lightness);

  // Left hemisphere harmonic (offset -26 deg)
  const leftHue = (hue - 26 + 360) % 360;
  const leftColor = `hsl(${leftHue.toFixed(1)}, ${saturation}%, ${lightness}%)`;

  // Right hemisphere harmonic (offset +38 deg)
  const rightHue = (hue + 38) % 360;
  const rightColor = `hsl(${rightHue.toFixed(1)}, ${Math.min(100, saturation + 5)}%, ${Math.min(85, lightness + 4)}%)`;

  // Central meridian / singularity bridge (complementary warm / solar highlight)
  const centerHue = (hue + 180) % 360;
  const centerColor = `hsl(${centerHue.toFixed(1)}, 95%, 72%)`;

  const glowColor = `hsla(${hue.toFixed(1)}, ${saturation}%, ${lightness}%, 0.35)`;

  const defaultName = customName || meta.archetype;

  return {
    id: `aura_${Date.now()}`,
    name: defaultName,
    baseHue: Math.round(hue),
    saturation: Math.round(saturation),
    lightness: Math.round(lightness),
    hex,
    chakra: meta.chakra,
    chakraSanskrit: meta.chakraSanskrit,
    frequencyHz: meta.frequencyHz,
    archetype: meta.archetype,
    essence: meta.essence,
    leftColor,
    rightColor,
    centerColor,
    glowColor,
    lastUpdated: Date.now()
  };
}

const QUANTUM_AURA_STORAGE_KEY = 'quantum_aura_profile_v1';

export function getSavedQuantumAuraProfile(): QuantumAuraProfile {
  try {
    const raw = localStorage.getItem(QUANTUM_AURA_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.baseHue === 'number') {
        return parsed;
      }
    }
  } catch {}
  // Default to Electric Cyan (Viśuddha 196°)
  return buildQuantumAuraProfile(196, 92, 60, 'Кристальный Электрик-Циан');
}

export function saveQuantumAuraProfile(profile: QuantumAuraProfile): void {
  try {
    localStorage.setItem(QUANTUM_AURA_STORAGE_KEY, JSON.stringify(profile));
  } catch {}
}
