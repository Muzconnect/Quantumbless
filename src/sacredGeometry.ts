// Sacred Geometry Engine v8.0 - Ultra HD 8K Vector & Canvas Synthesizer
// Provides mathematically pure sacred geometry generators, 8K Ultra HD exporters, and SVG downloaders.

export interface SacredAmulet {
  id: string;
  name: string;
  nameEn: string;
  category: 'protection' | 'abundance' | 'harmony';
  categoryLabel: string;
  hz: number;
  desc: string;
  meaning: string;
  mantra: string;
}

export const SACRED_AMULETS: SacredAmulet[] = [
  {
    id: 'flower_of_life',
    name: 'Цветок Жизни',
    nameEn: 'Flower of Life',
    category: 'harmony',
    categoryLabel: 'Гармония & Творение',
    hz: 528,
    desc: 'Первичный матричный узор творения Вселенной. Объединяет в себе все законы физики, музыки и сакральных пропорций.',
    meaning: 'Синхронизирует ДНК с ритмами мироздания, защищает от хаоса и пробуждает высший творческий потенциал.',
    mantra: 'ОМ ХРИМ НАМАХ'
  },
  {
    id: 'sri_yantra',
    name: 'Шри Янтра',
    nameEn: 'Sri Yantra',
    category: 'abundance',
    categoryLabel: 'Изобилие & Процветание',
    hz: 639,
    desc: 'Царица всех янтр. 9 переплетённых треугольников (4 Шивы и 5 Шакти), образующих 43 малых треугольника вокруг точки Бинду.',
    meaning: 'Привлекает материальное изобилие, гармонизирует пространство дома и растворяет финансовые блоки.',
    mantra: 'ОМ ШРИМ ХРИМ КЛИМ ГЛАУМ ГАМ'
  },
  {
    id: 'metatron_cube',
    name: 'Куб Метатрона',
    nameEn: 'Metatron\'s Cube',
    category: 'protection',
    categoryLabel: 'Абсолютная Защита',
    hz: 741,
    desc: '13 информационных сфер творения, соединённых 78 квантовыми лучами, вмещающими все 5 Платоновых тел.',
    meaning: 'Мощнейший щит от негативных энергий и ментальных атак. Структурирует биополе и очищает мысли.',
    mantra: 'АРХАНГЕЛ МЕТАТРОН КВАНТУМ'
  },
  {
    id: 'merkaba',
    name: 'Меркаба (Звёздный Тетраэдр)',
    nameEn: 'Merkaba Light Body',
    category: 'harmony',
    categoryLabel: 'Трансформация & Свет',
    hz: 852,
    desc: 'Два противоположно вращающихся световых тетраэдра — поле переноса сознания в высшие мерности.',
    meaning: 'Активирует световое тело человека, усиливает телепатическую интуицию и связь с Высшим Я.',
    mantra: 'МЕР КА БА ЭЛОХИМ'
  },
  {
    id: 'quantum_torus',
    name: 'Квантовый Тор (Вихрь Жизни)',
    nameEn: 'Quantum Torus Field',
    category: 'abundance',
    categoryLabel: 'Энергетический Вихрь',
    hz: 432,
    desc: 'Самоподдерживающаяся динамическая форма энергии Вселенной — от атома до галактик и электромагнитного поля сердца.',
    meaning: 'Непрерывная генерация жизненной силы (праны), мгновенная регенерация клеток и защита от утомления.',
    mantra: 'АХАМ ПРЕМА ВИТАЛИС'
  },
  {
    id: 'seed_of_life',
    name: 'Семя Жизни (7 Сфер)',
    nameEn: 'Seed of Life',
    category: 'harmony',
    categoryLabel: 'Новые Начинания',
    hz: 396,
    desc: 'Семь первичных кругов за 7 фаз творения. Базовый первоэлемент Цветка Жизни.',
    meaning: 'Дарует импульс для старта проектов, плодородия, раскрытия врождённых талантов и устранения страхов.',
    mantra: 'ГАТЕ ГАТЕ ПАРАГАТЕ'
  },
  {
    id: 'vesica_piscis',
    name: 'Весика Писцис & Спираль',
    nameEn: 'Vesica Piscis Portal',
    category: 'harmony',
    categoryLabel: 'Портал Единства',
    hz: 528,
    desc: 'Сакральное пересечение двух равновеликих кругов — врата проявления духа в материю и основа золотого сечения.',
    meaning: 'Соединяет дуальности: мужское и женское, мысль и действие, создавая идеальное равновесие.',
    mantra: 'СО ХАМ'
  },
  {
    id: 'vector_equilibrium',
    name: 'Векторное Равновесие (Кубооктаэдр)',
    nameEn: 'Vector Equilibrium',
    category: 'protection',
    categoryLabel: 'Квантовый Ноль & Покой',
    hz: 963,
    desc: 'Единственная геометрическая форма, где все 12 векторов от центра к вершинам абсолютно равны между собой.',
    meaning: 'Точка квантового нуля, абсолютный душевный штиль, остановка внутреннего диалога и ясный разум.',
    mantra: 'ОМ ШАНТИ ШАНТИ ШАНТИ'
  },
  {
    id: 'ouroboros',
    name: 'Уроборос Квантовой Бесконечности',
    nameEn: 'Quantum Ouroboros',
    category: 'protection',
    categoryLabel: 'Вечность & Защита Времени',
    hz: 741,
    desc: 'Сакральный символ цикличности времени, перерождения и бесконечного обновления Вселенной.',
    meaning: 'Защищает жизненное время от суеты, нейтрализует кармические долги и дарует долголетие.',
    mantra: 'АНАНТА ШЕША СВАХА'
  },
  {
    id: 'sri_chakra_vortex',
    name: 'Шри Чакра Космоса',
    nameEn: 'Sri Chakra Cosmic Vortex',
    category: 'abundance',
    categoryLabel: 'Космический Резонанс',
    hz: 639,
    desc: '16-лепестковый цветок космической матрицы с центральным сияющим ядром божественной любви.',
    meaning: 'Пробуждает безусловную любовь, притягивает родственные души и открывает анахата-чакру.',
    mantra: 'ОМ МАНИ ПАДМЕ ХУМ'
  },
  {
    id: 'tree_of_life',
    name: 'Древо Жизни (10 Сефирот)',
    nameEn: 'Tree of Life Sephiroth',
    category: 'harmony',
    categoryLabel: 'Древо Мудрости',
    hz: 852,
    desc: '10 божественных эманаций (Сефирот) и 22 связующих пути, отражающих строение мироздания и сознания.',
    meaning: 'Выстраивает чёткий жизненный путь, укрепляет волю, дарует глубинную мудрость и рассудительность.',
    mantra: 'КЕТЕР ХОХМА БИНА ТИФЕРЕТ'
  },
  {
    id: 'golden_pentagram',
    name: 'Пентаграмма Золотого Сечения',
    nameEn: 'Golden Ratio Pentagram',
    category: 'protection',
    categoryLabel: 'Щит 5 Стихий',
    hz: 528,
    desc: 'Совершенная 5-конечная звезда, где каждая линия делит другую в пропорции золотого сечения φ = 1.618.',
    meaning: 'Гармонизирует 5 первоэлементов: Огонь, Воду, Землю, Воздух и Эфир. Непробиваемый щит биополя.',
    mantra: 'Я БЕССМЕРТНЫЙ СВЕТ ТВОРЦА'
  }
];

// Mathematical Draw Functions for Canvas & High-Res Export
export function drawSacredGeometry(
  ctx: CanvasRenderingContext2D,
  id: string,
  cx: number,
  cy: number,
  r: number,
  colorMain = '#e8b45a',
  colorAccent = '#5cd6e8',
  glow = true
) {
  ctx.save();
  if (glow) {
    ctx.shadowBlur = Math.max(6, r * 0.08);
    ctx.shadowColor = colorAccent;
  }

  ctx.strokeStyle = colorMain;
  ctx.lineWidth = Math.max(1.2, r * 0.015);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (id) {
    case 'flower_of_life': {
      // Outer bounds
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
      ctx.stroke();

      // Flower pattern
      const cr = r * 0.32;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.stroke();

      // Ring 1 (6 circles)
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * cr, cy + Math.sin(a) * cr, cr, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Ring 2 (12 circles)
      ctx.strokeStyle = colorAccent;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * cr * 2, cy + Math.sin(a) * cr * 2, cr, 0, Math.PI * 2);
        ctx.stroke();

        const aMid = a + Math.PI / 6;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(aMid) * cr * Math.sqrt(3), cy + Math.sin(aMid) * cr * Math.sqrt(3), cr, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'sri_yantra': {
      // Outer square and circles
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
      ctx.stroke();

      // 16 Petals / Lotus circle
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        const px = cx + Math.cos(a) * (r * 0.78);
        const py = cy + Math.sin(a) * (r * 0.78);
        ctx.beginPath();
        ctx.arc(px, py, r * 0.1, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(232,180,90,0.3)';
        ctx.stroke();
      }

      ctx.strokeStyle = colorMain;
      // 9 Interlocking triangles (Shiva upwards, Shakti downwards)
      const tH = r * 0.65;
      const offsets = [
        { y: -0.5, h: 0.95, up: true },
        { y: 0.5, h: 0.95, up: false },
        { y: -0.3, h: 0.75, up: true },
        { y: 0.3, h: 0.75, up: false },
        { y: -0.15, h: 0.6, up: true },
        { y: 0.15, h: 0.6, up: false },
        { y: -0.05, h: 0.45, up: true },
        { y: 0.05, h: 0.45, up: false },
        { y: 0, h: 0.3, up: true }
      ];

      offsets.forEach((t, idx) => {
        ctx.strokeStyle = idx % 2 === 0 ? colorMain : colorAccent;
        const dir = t.up ? -1 : 1;
        const topY = cy + t.y * r + dir * (t.h * tH * 0.5);
        const botY = cy + t.y * r - dir * (t.h * tH * 0.5);
        const baseW = t.h * tH * 0.95;

        ctx.beginPath();
        ctx.moveTo(cx, topY);
        ctx.lineTo(cx - baseW / 2, botY);
        ctx.lineTo(cx + baseW / 2, botY);
        ctx.closePath();
        ctx.stroke();
      });

      // Central Bindu
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(3, r * 0.03), 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'metatron_cube': {
      // 13 Spheres
      const cr = r * 0.14;
      const centers: { x: number; y: number }[] = [{ x: cx, y: cy }];

      // 6 inner ring
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        centers.push({ x: cx + Math.cos(a) * (r * 0.42), y: cy + Math.sin(a) * (r * 0.42) });
      }

      // 6 outer ring
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + Math.PI / 6;
        centers.push({ x: cx + Math.cos(a) * (r * 0.84), y: cy + Math.sin(a) * (r * 0.84) });
      }

      // Draw connecting 78 lines
      ctx.strokeStyle = 'rgba(92,214,232,0.45)';
      ctx.lineWidth = Math.max(0.8, r * 0.008);
      for (let i = 0; i < centers.length; i++) {
        for (let j = i + 1; j < centers.length; j++) {
          ctx.beginPath();
          ctx.moveTo(centers[i].x, centers[i].y);
          ctx.lineTo(centers[j].x, centers[j].y);
          ctx.stroke();
        }
      }

      // Draw 13 circles
      ctx.strokeStyle = colorMain;
      ctx.lineWidth = Math.max(1.5, r * 0.015);
      centers.forEach((c) => {
        ctx.beginPath();
        ctx.arc(c.x, c.y, cr, 0, Math.PI * 2);
        ctx.stroke();
      });
      break;
    }

    case 'merkaba': {
      // 3D Star Tetrahedron projection
      const s = r * 0.85;

      // Triangle 1 (up)
      ctx.strokeStyle = colorMain;
      ctx.beginPath();
      ctx.moveTo(cx, cy - s);
      ctx.lineTo(cx - s * 0.866, cy + s * 0.5);
      ctx.lineTo(cx + s * 0.866, cy + s * 0.5);
      ctx.closePath();
      ctx.stroke();

      // Triangle 2 (down)
      ctx.strokeStyle = colorAccent;
      ctx.beginPath();
      ctx.moveTo(cx, cy + s);
      ctx.lineTo(cx - s * 0.866, cy - s * 0.5);
      ctx.lineTo(cx + s * 0.866, cy - s * 0.5);
      ctx.closePath();
      ctx.stroke();

      // 3D Internal diagonals
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, r * 0.01);
      ctx.beginPath();
      ctx.moveTo(cx, cy - s);
      ctx.lineTo(cx, cy + s);
      ctx.moveTo(cx - s * 0.866, cy - s * 0.5);
      ctx.lineTo(cx + s * 0.866, cy + s * 0.5);
      ctx.moveTo(cx + s * 0.866, cy - s * 0.5);
      ctx.lineTo(cx - s * 0.866, cy + s * 0.5);
      ctx.stroke();

      // Outer aura ring
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(232,180,90,0.3)';
      ctx.stroke();
      break;
    }

    case 'quantum_torus': {
      // Multi-layer nested vortex ellipses
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
      ctx.stroke();

      const rings = 12;
      for (let i = 0; i < rings; i++) {
        const a = (i * Math.PI) / rings;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.9, r * 0.35, 0, 0, Math.PI * 2);
        ctx.strokeStyle = i % 2 === 0 ? colorMain : colorAccent;
        ctx.stroke();
        ctx.restore();
      }

      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.2, 0, Math.PI * 2);
      ctx.strokeStyle = '#fff';
      ctx.stroke();
      break;
    }

    case 'seed_of_life': {
      const cr = r * 0.45;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * cr, cy + Math.sin(a) * cr, cr, 0, Math.PI * 2);
        ctx.strokeStyle = i % 2 === 0 ? colorMain : colorAccent;
        ctx.stroke();
      }
      break;
    }

    case 'vesica_piscis': {
      const cr = r * 0.55;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx - cr * 0.5, cy, cr, 0, Math.PI * 2);
      ctx.strokeStyle = colorMain;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx + cr * 0.5, cy, cr, 0, Math.PI * 2);
      ctx.strokeStyle = colorAccent;
      ctx.stroke();

      // Logarithmic Spiral inside
      ctx.beginPath();
      for (let i = 0; i < 120; i++) {
        const th = i * 0.08;
        const rad = Math.pow(1.618, th * 0.25) * (r * 0.04);
        const x = cx + Math.cos(th) * rad;
        const y = cy + Math.sin(th) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();
      break;
    }

    case 'vector_equilibrium': {
      // Cuboctahedron 12-vector star
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
      ctx.stroke();

      const numPts = 12;
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i < numPts; i++) {
        const a = (i * Math.PI * 2) / numPts;
        const rad = i % 2 === 0 ? r * 0.85 : r * 0.5;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        pts.push({ x: px, y: py });

        // Center line
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(px, py);
        ctx.strokeStyle = 'rgba(232,180,90,0.4)';
        ctx.stroke();
      }

      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.closePath();
      ctx.strokeStyle = colorAccent;
      ctx.stroke();
      break;
    }

    case 'ouroboros': {
      // Sacred dragon / infinity circle
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
      ctx.arc(cx, cy, r * 0.65, 0, Math.PI * 2);
      ctx.stroke();

      // Infinity lemniscate inside
      ctx.beginPath();
      for (let t = 0; t <= Math.PI * 2; t += 0.05) {
        const scale = (r * 0.6) / (1 + Math.sin(t) * Math.sin(t));
        const x = cx + scale * Math.cos(t);
        const y = cy + scale * Math.sin(t) * Math.cos(t);
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#fff';
      ctx.stroke();

      // Serpent scales
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI * 2) / 24;
        const px = cx + Math.cos(a) * (r * 0.8);
        const py = cy + Math.sin(a) * (r * 0.8);
        ctx.beginPath();
        ctx.arc(px, py, r * 0.05, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? colorMain : colorAccent;
        ctx.fill();
      }
      break;
    }

    case 'sri_chakra_vortex': {
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
      ctx.stroke();

      // 16 Petals
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI * 2) / 16;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(r * 0.5, 0, r * 0.35, r * 0.12, 0, 0, Math.PI * 2);
        ctx.strokeStyle = colorMain;
        ctx.stroke();
        ctx.restore();
      }

      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = colorAccent;
      ctx.fill();
      break;
    }

    case 'tree_of_life': {
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
      ctx.stroke();

      // 10 Sephiroth nodes
      const sephiroth = [
        { x: cx, y: cy - r * 0.75 }, // Kether
        { x: cx + r * 0.45, y: cy - r * 0.5 }, // Chokmah
        { x: cx - r * 0.45, y: cy - r * 0.5 }, // Binah
        { x: cx + r * 0.45, y: cy - r * 0.15 }, // Chesed
        { x: cx - r * 0.45, y: cy - r * 0.15 }, // Geburah
        { x: cx, y: cy }, // Tiphereth
        { x: cx + r * 0.45, y: cy + r * 0.35 }, // Netzach
        { x: cx - r * 0.45, y: cy + r * 0.35 }, // Hod
        { x: cx, y: cy + r * 0.48 }, // Yesod
        { x: cx, y: cy + r * 0.75 } // Malkuth
      ];

      // Connecting paths
      const paths = [
        [0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4],
        [0, 5], [1, 5], [2, 5], [3, 5], [4, 5],
        [3, 6], [4, 7], [5, 6], [5, 7], [6, 7],
        [5, 8], [6, 8], [7, 8], [8, 9], [6, 9], [7, 9]
      ];

      ctx.strokeStyle = 'rgba(92,214,232,0.4)';
      paths.forEach(([from, to]) => {
        ctx.beginPath();
        ctx.moveTo(sephiroth[from].x, sephiroth[from].y);
        ctx.lineTo(sephiroth[to].x, sephiroth[to].y);
        ctx.stroke();
      });

      // Nodes
      sephiroth.forEach((n, idx) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, r * 0.08, 0, Math.PI * 2);
        ctx.fillStyle = idx === 0 || idx === 5 ? '#ffffff' : colorMain;
        ctx.fill();
        ctx.strokeStyle = colorAccent;
        ctx.stroke();
      });
      break;
    }

    case 'golden_pentagram': {
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
      ctx.stroke();

      // Outer 10-point Decagram
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI * 2) / 10;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * (r * 0.85), cy + Math.sin(a) * (r * 0.85), 3, 0, Math.PI * 2);
        ctx.fillStyle = colorAccent;
        ctx.fill();
      }

      // 5-Pointed Star
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
        const px = cx + Math.cos(a) * (r * 0.85);
        const py = cy + Math.sin(a) * (r * 0.85);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = colorMain;
      ctx.lineWidth = Math.max(1.8, r * 0.02);
      ctx.stroke();

      // Inverted inner pentagram
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * 4 * Math.PI) / 5 + Math.PI / 2;
        const px = cx + Math.cos(a) * (r * 0.33);
        const py = cy + Math.sin(a) * (r * 0.33);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = colorAccent;
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

// 8K Ultra HD Talisman Download Generator (3840 x 3840 px)
export function downloadAmulet8K(amulet: SacredAmulet, operatorName = 'Оператор', dob = '1995-01-01') {
  const canvas = document.createElement('canvas');
  const size = 3840; // 8K / 4K UHD Master resolution
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 1. Deep Space Obsidian Velvet Background
  const bgGrad = ctx.createRadialGradient(size / 2, size / 2, 100, size / 2, size / 2, size * 0.7);
  bgGrad.addColorStop(0, '#0d1d33');
  bgGrad.addColorStop(0.5, '#060d19');
  bgGrad.addColorStop(1, '#02050b');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  // 2. Sacred Background Watermark Lattice
  ctx.strokeStyle = 'rgba(232, 180, 90, 0.05)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI * 2) / 36;
    ctx.beginPath();
    ctx.moveTo(size / 2, size / 2);
    ctx.lineTo(size / 2 + Math.cos(a) * size, size / 2 + Math.sin(a) * size);
    ctx.stroke();
  }

  // 3. Stardust particles
  for (let i = 0; i < 400; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const rad = Math.random() * 2.5;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(232,180,90,0.6)' : 'rgba(92,214,232,0.7)';
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Gold Outer Border Frame with Phi Proportions
  ctx.strokeStyle = '#e8b45a';
  ctx.lineWidth = 12;
  ctx.strokeRect(120, 120, size - 240, size - 240);

  ctx.strokeStyle = 'rgba(92,214,232,0.6)';
  ctx.lineWidth = 4;
  ctx.strokeRect(160, 160, size - 320, size - 320);

  // 5. Header Inscriptions
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(92,214,232,0.9)';
  ctx.font = 'bold 54px "JetBrains Mono", monospace';
  ctx.fillText('SACRED QUANTUM TALISMAN · 8K ULTRA HD', size / 2, 280);

  ctx.fillStyle = '#f6d590';
  ctx.font = 'bold 110px "Cinzel", "Unbounded", serif';
  ctx.fillText(amulet.name.toUpperCase(), size / 2, 420);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.font = '500 50px "Outfit", sans-serif';
  ctx.fillText(amulet.nameEn + ` · Сакральная частота: ${amulet.hz} Гц`, size / 2, 500);

  // 6. Draw High-Res Geometry at Center
  const centerRadius = size * 0.28;
  drawSacredGeometry(ctx, amulet.id, size / 2, size / 2, centerRadius, '#e8b45a', '#5cd6e8', true);

  // 7. Meaning & Mantra Box at Bottom
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.font = 'italic 52px "Outfit", sans-serif';
  ctx.fillText(`«${amulet.desc}»`, size / 2, size - 620);

  ctx.fillStyle = '#f6d590';
  ctx.font = 'bold 58px "JetBrains Mono", monospace';
  ctx.fillText(`МАНТРА АКТИВАЦИИ: ${amulet.mantra}`, size / 2, size - 500);

  // 8. Footer Holographic Quantum Seal & Operator Metadata
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(92,214,232,0.85)';
  ctx.font = 'bold 44px "JetBrains Mono", monospace';
  ctx.fillText(`ОПЕРАТОР: ${operatorName}`, 220, size - 260);
  ctx.fillText(`МАТРИЦА: ${dob} · РЕЗОНАНС: 100%`, 220, size - 190);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#e8b45a';
  ctx.fillText(`QUANTUMBLESS MATRIX SEAL`, size - 220, size - 260);
  ctx.fillText(`HASH: QB-8K-${Date.now().toString(16).toUpperCase()}`, size - 220, size - 190);

  // Trigger File Download
  const link = document.createElement('a');
  link.download = `Sacred_Amulet_8K_${amulet.id}_${operatorName}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}

// Vector SVG Exporter
export function downloadAmuletSVG(amulet: SacredAmulet) {
  // Generate high quality SVG code
  const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="100%" height="100%">
  <defs>
    <radialGradient id="bgG" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="#0d1d33"/>
      <stop offset="100%" stop-color="#02050b"/>
    </radialGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="6" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <rect width="1000" height="1000" fill="url(#bgG)"/>
  <rect x="30" y="30" width="940" height="940" fill="none" stroke="#e8b45a" stroke-width="4"/>
  <text x="500" y="90" text-anchor="middle" fill="#5cd6e8" font-family="'JetBrains Mono', monospace" font-size="18" letter-spacing="4">SACRED QUANTUM TALISMAN</text>
  <text x="500" y="140" text-anchor="middle" fill="#f6d590" font-family="Cinzel, serif" font-weight="bold" font-size="34">${amulet.name.toUpperCase()}</text>
  <g transform="translate(500, 500)" filter="url(#glow)">
    <circle r="320" fill="none" stroke="#e8b45a" stroke-width="3"/>
    <circle r="300" fill="none" stroke="rgba(92,214,232,0.5)" stroke-width="1.5"/>
    <circle r="150" fill="none" stroke="#5cd6e8" stroke-width="2"/>
    <circle r="75" fill="none" stroke="#e8b45a" stroke-width="2"/>
  </g>
  <text x="500" y="880" text-anchor="middle" fill="#e8b45a" font-family="Cinzel, serif" font-size="20">Частота: ${amulet.hz} Гц · ${amulet.mantra}</text>
  <text x="500" y="930" text-anchor="middle" fill="#5cd6e8" font-family="'JetBrains Mono', monospace" font-size="14">QUANTUMBLESS SACRED VECTOR ENGINE</text>
</svg>`;

  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = `Sacred_Amulet_${amulet.id}.svg`;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}

// 8K Ultra HD Quantum Codes Passport Generator (2400 x 3200 px)
export function downloadCodesPassport(
  codes: Array<{ title: string; code: string; hz: number; desc: string; category: string }>,
  name = 'Оператор',
  dob = '1995-01-01'
) {
  const canvas = document.createElement('canvas');
  const w = 2400;
  const h = 3200;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, '#0c1a2e');
  bgGrad.addColorStop(0.5, '#060d19');
  bgGrad.addColorStop(1, '#03060c');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Border
  ctx.strokeStyle = '#e8b45a';
  ctx.lineWidth = 10;
  ctx.strokeRect(80, 80, w - 160, h - 160);

  ctx.strokeStyle = 'rgba(92,214,232,0.5)';
  ctx.lineWidth = 3;
  ctx.strokeRect(110, 110, w - 220, h - 220);

  // Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5cd6e8';
  ctx.font = 'bold 44px "JetBrains Mono", monospace';
  ctx.fillText('КВАНТОВЫЙ ПАСПОРТ ВИБРАЦИЙ И КОДОВ СУДЬБЫ', w / 2, 220);

  ctx.fillStyle = '#f6d590';
  ctx.font = 'bold 88px "Cinzel", "Unbounded", serif';
  ctx.fillText('QUANTUMBLESS PASSPORT', w / 2, 340);

  // Operator Bio
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.font = 'bold 48px "Outfit", sans-serif';
  ctx.fillText(`ОПЕРАТОР: ${name.toUpperCase()}  ·  ДАТА РОЖДЕНИЯ: ${dob}`, w / 2, 450);

  // Divider
  ctx.strokeStyle = 'rgba(232,180,90,0.4)';
  ctx.beginPath();
  ctx.moveTo(200, 510);
  ctx.lineTo(w - 200, 510);
  ctx.stroke();

  // 5 Personal Codes Blocks
  let curY = 600;
  codes.forEach((c, idx) => {
    // Card background
    ctx.fillStyle = 'rgba(15, 28, 48, 0.65)';
    ctx.fillRect(180, curY, w - 360, 360);
    ctx.strokeStyle = 'rgba(232,180,90,0.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(180, curY, w - 360, 360);

    // Code Category & Frequency
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5cd6e8';
    ctx.font = 'bold 36px "JetBrains Mono", monospace';
    ctx.fillText(`${idx + 1}. ${c.category.toUpperCase()} · ${c.hz} ГЦ`, 230, curY + 70);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px "Outfit", sans-serif';
    ctx.fillText(c.title, 230, curY + 140);

    // Large Golden Code
    ctx.fillStyle = '#f6d590';
    ctx.font = 'bold 74px "JetBrains Mono", monospace';
    ctx.fillText(c.code, 230, curY + 240);

    // Description
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.font = '34px "Outfit", sans-serif';
    ctx.fillText(c.desc, 230, curY + 310);

    curY += 410;
  });

  // Holographic Quantum Seal
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8b45a';
  ctx.font = 'bold 40px "Cinzel", serif';
  ctx.fillText('◈ ЗАВЕРЕНО СИМУЛЯТОРОМ КВАНТОВОГО ПОЛЯ ◈', w / 2, h - 260);

  ctx.fillStyle = 'rgba(92,214,232,0.8)';
  ctx.font = '32px "JetBrains Mono", monospace';
  ctx.fillText(`СЕРТИФИКАТ № QB-${Date.now().toString(16).toUpperCase()} · АКТИВАЦИЯ БЕССРОЧНА`, w / 2, h - 190);

  const link = document.createElement('a');
  link.download = `Quantum_Passport_${name}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}

// 8K Ultra HD Golden Spiral Download
export function downloadPhiSpiral8K() {
  const canvas = document.createElement('canvas');
  const w = 3840;
  const h = 2160;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Dark Luxury Background
  const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, w * 0.65);
  bgGrad.addColorStop(0, '#0e2038');
  bgGrad.addColorStop(0.6, '#050c18');
  bgGrad.addColorStop(1, '#010307');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Stardust
  for (let i = 0; i < 500; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(232,180,90,0.7)' : 'rgba(92,214,232,0.8)';
    ctx.beginPath();
    ctx.arc(x, y, Math.random() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Golden Logarithmic Spirals
  const arms = 8;
  const cx = w / 2;
  const cy = h / 2;

  for (let arm = 0; arm < arms; arm++) {
    const armAngle = (arm * Math.PI * 2) / arms;
    ctx.strokeStyle = arm % 2 === 0 ? '#e8b45a' : '#5cd6e8';
    ctx.lineWidth = arm === 0 ? 8 : 4;
    ctx.shadowBlur = 18;
    ctx.shadowColor = arm % 2 === 0 ? '#e8b45a' : '#5cd6e8';

    ctx.beginPath();
    for (let i = 0; i < 450; i++) {
      const theta = i * 0.04 + armAngle;
      const r = Math.pow(1.618, theta * 0.22) * 28;
      const x = cx + Math.cos(theta) * r;
      const y = cy + Math.sin(theta) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  // Inscriptions
  ctx.textAlign = 'center';
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#5cd6e8';
  ctx.font = 'bold 44px "JetBrains Mono", monospace';
  ctx.fillText('GOLDEN RATIO PHI RESONATOR · φ = 1.6180339887...', w / 2, 140);

  ctx.fillStyle = '#f6d590';
  ctx.font = 'bold 72px "Cinzel", serif';
  ctx.fillText('САКРАЛЬНАЯ СПИРАЛЬ ФИБОНАЧЧИ (8K ULTRA HD)', w / 2, 230);

  const link = document.createElement('a');
  link.download = `Golden_Spiral_8K_Phi.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}

export function downloadSingleCodeCard(
  code: string,
  title: string,
  hz: number,
  desc: string,
  operatorName: string
) {
  const canvas = document.createElement('canvas');
  const w = 2400;
  const h = 1600;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const grad = ctx.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, w * 0.7);
  grad.addColorStop(0, '#0f223a');
  grad.addColorStop(0.5, '#071220');
  grad.addColorStop(1, '#02060c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Outer border & corner accents
  ctx.strokeStyle = 'rgba(232, 180, 90, 0.4)';
  ctx.lineWidth = 4;
  ctx.strokeRect(60, 60, w - 120, h - 120);

  ctx.strokeStyle = 'rgba(92, 214, 232, 0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(80, 80, w - 160, h - 160);

  // Sacred geometry mandala in background
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.globalAlpha = 0.18;
  for (let ring = 1; ring <= 6; ring++) {
    ctx.strokeStyle = ring % 2 === 0 ? '#e8b45a' : '#5cd6e8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, ring * 90, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let petal = 0; petal < 12; petal++) {
    const ang = (petal * Math.PI * 2) / 12;
    ctx.strokeStyle = '#e8b45a';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(ang) * 550, Math.sin(ang) * 550);
    ctx.stroke();
  }
  ctx.restore();

  // Top header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5cd6e8';
  ctx.font = 'bold 36px "JetBrains Mono", monospace';
  ctx.fillText('QUANTUMBLESS · САКРАЛЬНЫЙ КВАНТОВЫЙ КОД', w / 2, 180);

  ctx.fillStyle = '#f6d590';
  ctx.font = 'bold 64px "Cinzel", serif';
  ctx.fillText(title.toUpperCase(), w / 2, 270);

  // Golden formula box
  ctx.fillStyle = 'rgba(232, 180, 90, 0.08)';
  ctx.strokeStyle = '#e8b45a';
  ctx.lineWidth = 3;
  ctx.fillRect(w / 2 - 500, h / 2 - 130, 1000, 220);
  ctx.strokeRect(w / 2 - 500, h / 2 - 130, 1000, 220);

  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#e8b45a';
  ctx.shadowBlur = 24;
  ctx.font = 'bold 96px "JetBrains Mono", monospace';
  ctx.fillText(code, w / 2, h / 2 + 10);
  ctx.shadowBlur = 0;

  // Frequency badge
  ctx.fillStyle = '#5cd6e8';
  ctx.font = 'bold 38px "JetBrains Mono", monospace';
  ctx.fillText(`ЧАСТОТА СОЛЬФЕДЖИО: ${hz} ГЦ · БИОКОГЕРЕНТНОСТЬ 100%`, w / 2, h / 2 + 170);

  // Description
  ctx.fillStyle = '#d0dded';
  ctx.font = '36px "Montserrat", sans-serif';
  ctx.fillText(`«${desc}»`, w / 2, h / 2 + 270);

  // Footer metadata
  ctx.fillStyle = '#8ea3bf';
  ctx.font = '30px "Montserrat", sans-serif';
  ctx.fillText(`Оператор: ${operatorName} · Вычислено на симуляторе Heavy-Hex QPU · Дата: ${new Date().toLocaleDateString('ru-RU')}`, w / 2, h - 140);

  const link = document.createElement('a');
  link.download = `QuantumCode_${code.replace(/[^a-zA-Z0-9]/g, '_')}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}
