// Lunar & Vedic Astro Calculations
// Calculates lunar phases, nakshatras, tithi, and alignment energy harmonics

export interface LunarPhaseData {
  phaseName: string;
  phaseIcon: string;
  illumination: number; // 0 - 100%
  ageDays: number;
  tithi: string;
  tithiRu: string;
  isEkadashi: boolean;
  isPurnima: boolean; // Full moon
  isAmavasya: boolean; // New moon
  nakshatra: string;
  rulingDeity: string;
  quantumAdvice: string;
  color: string;
}

const NAKSHATRAS = [
  { name: 'Ашвини (Ashwini)', deity: 'Ашвини Кумары (Целители)', vibe: 'Импульс, исцеление, мгновенный старт новых практик' },
  { name: 'Бхарани (Bharani)', deity: 'Яма (Трансформация)', vibe: 'Глубокая трансформация теней, высвобождение застоя' },
  { name: 'Криттика (Krittika)', deity: 'Агни (Священный огонь)', vibe: 'Ясность ума, сжигание сомнений, фокус намерения' },
  { name: 'Рохини (Rohini)', deity: 'Брахма (Творец)', vibe: 'Материализация, творчество, цветение лотоса благодарности' },
  { name: 'Мригашира (Mrigashira)', deity: 'Сома (Лунный нектар)', vibe: 'Поиск истины, исследование квантовых связей, любопытство' },
  { name: 'Ардра (Ardra)', deity: 'Рудра (Очищающий шторм)', vibe: 'Эмоциональный катарсис, очищение через правду' },
  { name: 'Пунарвасу (Punarvasu)', deity: 'Адити (Бесконечность)', vibe: 'Возвращение к источнику, обновление сил, оптимизм' },
  { name: 'Пушья (Pushya)', deity: 'Брихаспати (Гуру мудрости)', vibe: 'Высшее духовное озарение, благословение начинаний' },
  { name: 'Ашлеша (Ashlesha)', deity: 'Сарпы (Мистическая кундалини)', vibe: 'Интуитивное проникновение в суть, гибкость восприятия' },
  { name: 'Магха (Magha)', deity: 'Питри (Предки/Род)', vibe: 'Сила рода, царственное достоинство, память души' },
  { name: 'Пурва Пхалгуни (Purva Phalguni)', deity: 'Бхага (Удача)', vibe: 'Радость бытия, сердечное тепло, отдых и наслаждение' },
  { name: 'Уттара Пхалгуни (Uttara Phalguni)', deity: 'Арьяман (Дружба & Союз)', vibe: 'Служение, верность квантовым обетам, партнерство' },
  { name: 'Хаста (Hasta)', deity: 'Савитар (Солнечный луч)', vibe: 'Мастерство рук, точность мысли, фиксация инсайтов' },
  { name: 'Читра (Chitra)', deity: 'Вишвакарма (Архитектор)', vibe: 'Создание красивых форм, кристаллизация матрицы намерения' },
  { name: 'Свати (Swati)', deity: 'Ваю (Ветер свободы)', vibe: 'Независимость, дыхательные практики пранаямы, поток' },
  { name: 'Вишакха (Vishakha)', deity: 'Индрагни (Победный триумф)', vibe: 'Достижение целей, фокусировка воли на 24ч шагах' },
  { name: 'Анурадха (Anuradha)', deity: 'Митра (Божественная дружба)', vibe: 'Преданность сердца, исследование глубин, гармония' },
  { name: 'Джьештха (Jyeshtha)', deity: 'Индра (Защитник)', vibe: 'Мудрость опыта, преодоление иллюзий, лидерство духа' },
  { name: 'Мула (Mula)', deity: 'Ниррити (Корень бытия)', vibe: 'Коренное переосмысление, вход в исток, обнуление шума' },
  { name: 'Пурва Ашадха (Purva Ashadha)', deity: 'Апас (Воды космоса)', vibe: 'Непобедимая вера, эмоциональное очищение' },
  { name: 'Уттара Ашадха (Uttara Ashadha)', deity: 'Вишведевы (Вселенские законы)', vibe: 'Высшая праведность, фундаментальная стабильность' },
  { name: 'Шравана (Shravana)', deity: 'Вишну (Хранитель)', vibe: 'Глубокое слушание, созерцание тишины, усвоение знаний' },
  { name: 'Дхаништха (Dhanishta)', deity: 'Васу (Элементы изобилия)', vibe: 'Ритм, музыка, звучание Сольфеджио, синхроничность' },
  { name: 'Шатабхиша (Shatabhisha)', deity: 'Варуна (1000 целителей)', vibe: 'Тайна космоса, квантовое исцеление, уединение' },
  { name: 'Пурва Бхадрапада (Purva Bhadra)', deity: 'Аджа Экапад (Огненный дракон)', vibe: 'Духовный накал, глубокая медитация, мистика' },
  { name: 'Уттара Бхадрапада (Uttara Bhadra)', deity: 'Ахирбудхнья (Мудрец глубин)', vibe: 'Безмятежный океан сознания, сострадание, покой' },
  { name: 'Ревати (Revati)', deity: 'Пушан (Проводник душ)', vibe: 'Завершение циклов, безопасный переход, изобилие' }
];

export function getCosmicLunarContext(targetDate: Date = new Date()): LunarPhaseData {
  // Approximate synodic month calculation based on known base new moon (2000-01-06)
  const baseNewMoon = new Date(Date.UTC(2000, 0, 6, 18, 14));
  const synodicMonthDays = 29.53058867;
  const diffDays = (targetDate.getTime() - baseNewMoon.getTime()) / (1000 * 60 * 60 * 24);
  const phaseCycle = (diffDays % synodicMonthDays + synodicMonthDays) % synodicMonthDays;
  const illumination = Math.round((1 - Math.cos((phaseCycle / synodicMonthDays) * 2 * Math.PI)) / 2 * 100);

  let phaseName = 'Растущая Луна';
  let phaseIcon = '🌒';
  let color = '#4fd1c5';

  if (phaseCycle < 1.5) {
    phaseName = 'Новолуние (Амавасья)';
    phaseIcon = '🌑';
    color = '#90cdf4';
  } else if (phaseCycle < 6.5) {
    phaseName = 'Молодая Луна';
    phaseIcon = '🌒';
    color = '#68d391';
  } else if (phaseCycle < 8.5) {
    phaseName = 'Первая Четверть';
    phaseIcon = '🌓';
    color = '#f6e05e';
  } else if (phaseCycle < 13.5) {
    phaseName = 'Прибывающая Луна';
    phaseIcon = '🌔';
    color = '#ecc94b';
  } else if (phaseCycle < 16.0) {
    phaseName = 'Полнолуние (Пурнима)';
    phaseIcon = '🌕';
    color = '#ffd700';
  } else if (phaseCycle < 21.0) {
    phaseName = 'Убывающая Луна';
    phaseIcon = '🌖';
    color = '#f6ad55';
  } else if (phaseCycle < 23.5) {
    phaseName = 'Последняя Четверть';
    phaseIcon = '🌗';
    color = '#ed8936';
  } else {
    phaseName = 'Старая Луна (Бальзамическая)';
    phaseIcon = '🌘';
    color = '#9f7aea';
  }

  // Tithi calculation (each tithi is 12 degrees of lunar elongation, ~0.984 days)
  const tithiIndex = Math.floor((phaseCycle / synodicMonthDays) * 30) + 1;
  const isPurnima = tithiIndex === 15;
  const isAmavasya = tithiIndex === 30 || tithiIndex === 1;
  const isEkadashi = tithiIndex === 11 || tithiIndex === 26;

  // Nakshatra calculation approx (Moon traverses 27 nakshatras in 27.32 days)
  const siderealMonth = 27.321661;
  const nakshatraIndex = Math.floor(((diffDays % siderealMonth + siderealMonth) % siderealMonth / siderealMonth) * 27) % 27;
  const nak = NAKSHATRAS[nakshatraIndex];

  let quantumAdvice = '';
  if (isPurnima) {
    quantumAdvice = '🌕 День максимального расширения поля сознания. Время благословений, фиксации квантовых прорывов и благодарения.';
  } else if (isAmavasya) {
    quantumAdvice = '🌑 День закладки глубоких квантовых семян в суперпозицию. Рекомендуется молчание, интроспекция и очищение.';
  } else if (isEkadashi) {
    quantumAdvice = '⚡ Священный Экадаши. День высокой когерентности. Идеален для аскез, пранаямы и чистых намерений.';
  } else if (illumination > 50) {
    quantumAdvice = '📈 Растущая фаза — активируйте 24-часовые квантовые шаги, работайте с ресурсными дарами карт.';
  } else {
    quantumAdvice = '📉 Убывающая фаза — трансформируйте теневые аспекты, отпускайте ментальные привязки и суждения.';
  }

  return {
    phaseName,
    phaseIcon,
    illumination,
    ageDays: Math.round(phaseCycle * 10) / 10,
    tithi: `Тити #${tithiIndex}`,
    tithiRu: isPurnima ? 'Пурнима (15-й лунный день)' : isAmavasya ? 'Амавасья (30-й лунный день)' : isEkadashi ? 'Экадаши (11-й лунный день)' : `${tithiIndex}-й лунный день`,
    isEkadashi,
    isPurnima,
    isAmavasya,
    nakshatra: nak.name,
    rulingDeity: nak.deity,
    quantumAdvice: `${quantumAdvice} Влияние Накшатры: ${nak.vibe}.`,
    color
  };
}
