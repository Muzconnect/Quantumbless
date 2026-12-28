import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import { engine } from '../quantumbless';

export interface DreamEntry {
  id: string;
  title: string;
  date: string;
  text: string;
  sentiment: 'transcendent' | 'mystic' | 'transformative';
  lucidity: number; // 1 to 5
  tags: string[];
  quantaAwarded?: number;
}

const STORAGE_KEY = 'quantum_dream_logs';

const INITIAL_DREAMS: DreamEntry[] = [
  {
    id: 'dream_1',
    title: 'Полёт над кристальным океаном',
    date: new Date(Date.now() - 86400000 * 2).toISOString().slice(0, 10),
    text: 'Я осознал, что лечу над зеркальной гладью океана. Вода сияла золотым светом, в небе горели три солнца. Ощущение полной свободы, любви и квантовой невесомости. Впереди открылся портал из сияющих кристаллов.',
    sentiment: 'transcendent',
    lucidity: 5,
    tags: ['полёт', 'океан', 'кристаллы', 'портал', 'свет', 'любовь']
  },
  {
    id: 'dream_2',
    title: 'Храм сакральной геометрии и звёздные врата',
    date: new Date(Date.now() - 86400000 * 4).toISOString().slice(0, 10),
    text: 'Входил в древний белый храм с колоннами света. В центре парил кристаллический додекаэдр. Мысли затихли, наступила глубокая ясность и покой. Голос из пространства передал сакральный символ гармонии.',
    sentiment: 'mystic',
    lucidity: 4,
    tags: ['храм', 'геометрия', 'ясность', 'покой', 'символ', 'голос']
  },
  {
    id: 'dream_3',
    title: 'Трансформация тени в золотой вихрь',
    date: new Date(Date.now() - 86400000 * 6).toISOString().slice(0, 10),
    text: 'Шёл через туманный лабиринт. Навстречу поднялась теневая волна шторма. Вместо страха я послал луч благодарности из сердца. Тень превратилась в золотой поток энергии и растворилась в воздухе.',
    sentiment: 'transformative',
    lucidity: 4,
    tags: ['лабиринт', 'тень', 'трансформация', 'золото', 'благодарность', 'энергия']
  },
  {
    id: 'dream_4',
    title: 'Город Будущего и квантовый диалог',
    date: new Date(Date.now() - 86400000 * 8).toISOString().slice(0, 10),
    text: 'Футуристический город с парящими башнями и садами на крышах. Общался без слов с архитектором реальности. Время текло вспять, звёзды складывались в рунические узоры.',
    sentiment: 'mystic',
    lucidity: 3,
    tags: ['город', 'будущее', 'звёзды', 'время', 'архитектор', 'руны']
  },
  {
    id: 'dream_5',
    title: 'Космическое пробуждение в центре галактики',
    date: new Date(Date.now() - 86400000 * 11).toISOString().slice(0, 10),
    text: 'Парил в открытом космосе среди созвездий. Сердце резонировало с частотой 528 Гц. Ощущение безграничной силы, исцеления и единства со всеми душами во вселенной.',
    sentiment: 'transcendent',
    lucidity: 5,
    tags: ['космос', 'созвездия', 'исцеление', 'единство', 'сила', 'душа']
  }
];

// Stopwords in Russian and English to ignore during tokenization
const STOPWORDS = new Set([
  'и', 'в', 'во', 'не', 'что', 'он', 'на', 'я', 'с', 'со', 'как', 'а', 'то', 'все', 'она',
  'так', 'его', 'но', 'да', 'ты', 'к', 'у', 'же', 'вы', 'за', 'бы', 'по', 'только', 'ее',
  'мне', 'было', 'вот', 'от', 'меня', 'еще', 'нет', 'о', 'из', 'ему', 'теперь', 'когда',
  'даже', 'ну', 'вдруг', 'ли', 'если', 'уже', 'или', 'ни', 'быть', 'был', 'него', 'до',
  'вас', 'нибудь', 'опять', 'уж', 'вам', 'ведь', 'там', 'потом', 'себя', 'ничего', 'ей',
  'может', 'они', 'тут', 'где', 'есть', 'надо', 'ней', 'для', 'мы', 'тебя', 'их', 'чем',
  'была', 'сам', 'чтоб', 'без', 'будто', 'чего', 'раз', 'тоже', 'себе', 'под', 'будет',
  'ж', 'тогда', 'кто', 'этот', 'того', 'потому', 'этого', 'какой', 'совсем', 'ним', 'здесь',
  'этом', 'один', 'почти', 'мой', 'тем', 'чтобы', 'нее', 'сейчас', 'были', 'куда', 'зачем',
  'всех', 'никогда', 'можно', 'при', 'наконец', 'два', 'об', 'другой', 'хоть', 'после',
  'над', 'больше', 'тот', 'через', 'эти', 'нас', 'про', 'всего', 'них', 'какая', 'много',
  'разве', 'три', 'эту', 'моя', 'впрочем', 'хорошо', 'свою', 'этой', 'перед', 'иногда',
  'лучше', 'чуть', 'том', 'нельзя', 'такой', 'им', 'более', 'всегда', 'конечно', 'всю',
  'между', 'the', 'and', 'a', 'to', 'in', 'is', 'i', 'of', 'for', 'with', 'on', 'at', 'by',
  'was', 'my', 'that', 'it', 'as', 'an', 'be', 'this', 'from', 'or', 'you', 'all', 'had'
]);

interface WordFrequency {
  text: string;
  count: number;
  sentiment: 'transcendent' | 'mystic' | 'transformative';
  weight: number;
  x?: number;
  y?: number;
}

export const DreamLogAnalytics: React.FC = () => {
  const [dreams, setDreams] = useState<DreamEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'visuals' | 'add' | 'list'>('visuals');
  const [selectedTagFilter, setSelectedTagFilter] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  // New dream form state
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().slice(0, 10));
  const [newText, setNewText] = useState('');
  const [newSentiment, setNewSentiment] = useState<'transcendent' | 'mystic' | 'transformative'>('transcendent');
  const [newLucidity, setNewLucidity] = useState<number>(4);
  const [newTagsStr, setNewTagsStr] = useState('');

  // Tooltip & details state
  const [hoveredWord, setHoveredWord] = useState<WordFrequency | null>(null);
  const [selectedDream, setSelectedDream] = useState<DreamEntry | null>(null);

  // SVG Refs for D3
  const wordCloudSvgRef = useRef<SVGSVGElement | null>(null);
  const freqChartSvgRef = useRef<SVGSVGElement | null>(null);
  const donutChartSvgRef = useRef<SVGSVGElement | null>(null);

  // Load from LocalStorage
  const loadDreams = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setDreams(parsed);
          return;
        }
      }
      // Seed default dreams if empty
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DREAMS));
      setDreams(INITIAL_DREAMS);
    } catch (e) {
      console.warn('Error loading dreams from storage:', e);
      setDreams(INITIAL_DREAMS);
    }
  };

  useEffect(() => {
    loadDreams();
  }, []);

  const saveDreamsToStorage = (updated: DreamEntry[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setDreams(updated);
    } catch (e) {
      console.error('Error saving dreams:', e);
    }
  };

  // 1. Tokenize & extract word frequency with sentiment attribution
  const wordFrequencyData = useMemo<WordFrequency[]>(() => {
    const counts: Record<string, { count: number; sentimentCounts: Record<string, number> }> = {};

    dreams.forEach((dream) => {
      // Clean and split words
      const rawWords = (dream.title + ' ' + dream.text + ' ' + (dream.tags || []).join(' '))
        .toLowerCase()
        .replace(/[^a-zа-яё0-9\s]/gi, ' ')
        .split(/\s+/);

      rawWords.forEach((word) => {
        const cleaned = word.trim();
        if (cleaned.length > 2 && !STOPWORDS.has(cleaned) && !/^\d+$/.test(cleaned)) {
          if (!counts[cleaned]) {
            counts[cleaned] = {
              count: 0,
              sentimentCounts: { transcendent: 0, mystic: 0, transformative: 0 }
            };
          }
          counts[cleaned].count += 1;
          counts[cleaned].sentimentCounts[dream.sentiment] += 1;
        }
      });
    });

    const wordsArr: WordFrequency[] = Object.entries(counts).map(([text, data]) => {
      // Find dominant sentiment for word
      let domSentiment: 'transcendent' | 'mystic' | 'transformative' = 'transcendent';
      let maxScore = -1;
      (Object.entries(data.sentimentCounts) as [ 'transcendent' | 'mystic' | 'transformative', number ][]).forEach(
        ([sent, sc]) => {
          if (sc > maxScore) {
            maxScore = sc;
            domSentiment = sent;
          }
        }
      );

      return {
        text,
        count: data.count,
        sentiment: domSentiment,
        weight: data.count
      };
    });

    return wordsArr.sort((a, b) => b.count - a.count).slice(0, 36);
  }, [dreams]);

  // Sentiment Color Palette
  const getSentimentColor = (sentiment: 'transcendent' | 'mystic' | 'transformative') => {
    switch (sentiment) {
      case 'transcendent':
        return '#5cd6e8'; // Cyan / Cosmic light
      case 'mystic':
        return '#f6d590'; // Sacred Gold
      case 'transformative':
        return '#f2789f'; // Rose / Shift / Shadow alchemical
      default:
        return '#b48ce8';
    }
  };

  const getSentimentTitle = (sentiment: 'transcendent' | 'mystic' | 'transformative') => {
    switch (sentiment) {
      case 'transcendent':
        return 'Трансцендентный / Полёт & Свет';
      case 'mystic':
        return 'Мистический / Инсайт & Геометрия';
      case 'transformative':
        return 'Трансформация / Алхимия & Сдвиг';
    }
  };

  // ----------------------------------------------------
  // D3 RENDER: SENTIMENT WORD CLOUD
  // ----------------------------------------------------
  useEffect(() => {
    if (!wordCloudSvgRef.current || wordFrequencyData.length === 0 || activeTab !== 'visuals') return;

    const svg = d3.select(wordCloudSvgRef.current);
    svg.selectAll('*').remove();

    const width = 600;
    const height = 320;

    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('width', '100%').attr('height', '100%');

    // Background cosmic grid subtle rings
    const defs = svg.append('defs');
    const radialGrad = defs.append('radialGradient')
      .attr('id', 'cloudRadialGlow')
      .attr('cx', '50%')
      .attr('cy', '50%')
      .attr('r', '50%');

    radialGrad.append('stop').attr('offset', '0%').attr('stop-color', 'rgba(92,214,232,0.12)');
    radialGrad.append('stop').attr('offset', '70%').attr('stop-color', 'rgba(180,140,232,0.04)');
    radialGrad.append('stop').attr('offset', '100%').attr('stop-color', 'rgba(0,0,0,0)');

    svg.append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', 'url(#cloudRadialGlow)');

    // Sacred center orbit
    const gOrbits = svg.append('g').attr('transform', `translate(${width / 2}, ${height / 2})`).attr('opacity', 0.25);
    [50, 100, 140].forEach((r) => {
      gOrbits.append('circle')
        .attr('r', r)
        .attr('fill', 'none')
        .attr('stroke', '#5cd6e8')
        .attr('stroke-width', 0.75)
        .attr('stroke-dasharray', '3 4');
    });

    const maxCount = d3.max(wordFrequencyData, (d: WordFrequency) => d.count) ?? 1;
    const minCount = d3.min(wordFrequencyData, (d: WordFrequency) => d.count) ?? 1;

    const fontScale = d3.scalePow()
      .exponent(0.65)
      .domain([Number(minCount), Number(maxCount)])
      .range([13, 34]);

    const gCloud = svg.append('g').attr('transform', `translate(${width / 2}, ${height / 2})`);

    // Archimedean Spiral word placement
    const placedBoxes: Array<{ x: number; y: number; w: number; h: number }> = [];

    const doesCollide = (box: { x: number; y: number; w: number; h: number }) => {
      for (const p of placedBoxes) {
        if (
          Math.abs(box.x - p.x) < (box.w + p.w) / 1.7 &&
          Math.abs(box.y - p.y) < (box.h + p.h) / 1.7
        ) {
          return true;
        }
      }
      return false;
    };

    wordFrequencyData.forEach((w, idx) => {
      const fSize = fontScale(w.weight);
      const estWidth = w.text.length * (fSize * 0.58) + 12;
      const estHeight = fSize + 6;

      let angle = idx * 2.39996; // Golden angle spiral
      let radius = 10;
      let placed = false;
      let finalX = 0;
      let finalY = 0;

      for (let step = 0; step < 200; step++) {
        const testX = radius * Math.cos(angle) * 1.35;
        const testY = radius * Math.sin(angle) * 0.85;

        if (
          Math.abs(testX) + estWidth / 2 < width / 2 - 10 &&
          Math.abs(testY) + estHeight / 2 < height / 2 - 10
        ) {
          const testBox = { x: testX, y: testY, w: estWidth, h: estHeight };
          if (!doesCollide(testBox)) {
            placedBoxes.push(testBox);
            finalX = testX;
            finalY = testY;
            placed = true;
            break;
          }
        }
        angle += 0.35;
        radius += 2.2;
      }

      if (!placed) {
        finalX = (Math.random() - 0.5) * (width - 120);
        finalY = (Math.random() - 0.5) * (height - 80);
      }

      const color = getSentimentColor(w.sentiment);

      const wordG = gCloud.append('g')
        .attr('transform', `translate(${finalX}, ${finalY})`)
        .attr('class', 'd3-word-group')
        .style('cursor', 'pointer');

      // Subtle pill background on hover
      const pillBg = wordG.append('rect')
        .attr('x', -estWidth / 2)
        .attr('y', -estHeight / 2 - 2)
        .attr('width', estWidth)
        .attr('height', estHeight + 4)
        .attr('rx', 6)
        .attr('fill', 'rgba(255,255,255,0)')
        .attr('stroke', 'none')
        .style('transition', 'all 0.2s ease');

      const textNode = wordG.append('text')
        .attr('text-anchor', 'middle')
        .attr('alignment-baseline', 'middle')
        .attr('fill', color)
        .attr('font-size', `${fSize}px`)
        .attr('font-weight', w.count > 2 ? 700 : 500)
        .attr('font-family', "'Plus Jakarta Sans', system-ui, sans-serif")
        .attr('letter-spacing', '0.4px')
        .attr('opacity', 0)
        .text(w.text);

      // Entrance animation
      textNode.transition()
        .duration(600 + idx * 25)
        .attr('opacity', 0.95);

      wordG.on('mouseenter', () => {
        pillBg.attr('fill', 'rgba(255,255,255,0.08)').attr('stroke', color);
        textNode.attr('font-size', `${fSize * 1.15}px`).attr('filter', 'drop-shadow(0 0 8px ' + color + ')');
        setHoveredWord(w);
      })
      .on('mouseleave', () => {
        pillBg.attr('fill', 'rgba(255,255,255,0)').attr('stroke', 'none');
        textNode.attr('font-size', `${fSize}px`).attr('filter', null);
        setHoveredWord(null);
      })
      .on('click', () => {
        setSelectedTagFilter(selectedTagFilter === w.text ? null : w.text);
        setActiveTab('list');
        engine.playTone(639, 0.15);
      });
    });

  }, [wordFrequencyData, activeTab]);

  // ----------------------------------------------------
  // D3 RENDER: FREQUENCY BAR CHART
  // ----------------------------------------------------
  useEffect(() => {
    if (!freqChartSvgRef.current || wordFrequencyData.length === 0 || activeTab !== 'visuals') return;

    const svg = d3.select(freqChartSvgRef.current);
    svg.selectAll('*').remove();

    const topWords = wordFrequencyData.slice(0, 8);
    const margin = { top: 20, right: 30, bottom: 35, left: 80 };
    const width = 460;
    const height = 240;
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('width', '100%').attr('height', '100%');

    const g = svg.append('g').attr('transform', `translate(${margin.left}, ${margin.top})`);

    const yScale = d3.scaleBand()
      .domain(topWords.map((d) => d.text))
      .range([0, innerHeight])
      .padding(0.28);

    const maxVal = d3.max(topWords, (d: WordFrequency) => d.count) ?? 5;
    const xScale = d3.scaleLinear()
      .domain([0, Number(maxVal) + 1])
      .range([0, innerWidth]);

    // Grid lines
    g.append('g')
      .attr('class', 'grid-lines')
      .call(
        d3.axisBottom(xScale)
          .ticks(4)
          .tickSize(innerHeight)
          .tickFormat(() => '')
      )
      .call((g) => g.select('.domain').remove())
      .call((g) => g.selectAll('.tick line').attr('stroke', 'rgba(255,255,255,0.06)').attr('stroke-dasharray', '2 2'));

    // Y Axis labels
    g.append('g')
      .call(d3.axisLeft(yScale).tickSize(0))
      .call((g) => g.select('.domain').remove())
      .selectAll('.tick text')
      .attr('fill', '#e0e7f1')
      .attr('font-size', '11.5px')
      .attr('font-family', "'JetBrains Mono', monospace")
      .attr('dx', -6);

    // Bars with gradients
    const defs = svg.append('defs');

    topWords.forEach((d, i) => {
      const color = getSentimentColor(d.sentiment);
      const gradId = `barGrad_${i}`;
      const grad = defs.append('linearGradient').attr('id', gradId).attr('x1', '0%').attr('x2', '100%');
      grad.append('stop').attr('offset', '0%').attr('stop-color', d3.color(color)?.copy({ opacity: 0.35 })?.formatRgb() || color);
      grad.append('stop').attr('offset', '100%').attr('stop-color', color);

      const barG = g.append('g').style('cursor', 'pointer');

      // Bar rect
      const rect = barG.append('rect')
        .attr('y', yScale(d.text) || 0)
        .attr('x', 0)
        .attr('height', yScale.bandwidth())
        .attr('rx', 4)
        .attr('fill', `url(#${gradId})`)
        .attr('stroke', color)
        .attr('stroke-width', 0.5)
        .attr('width', 0);

      rect.transition()
        .duration(650 + i * 50)
        .ease(d3.easeCubicOut)
        .attr('width', xScale(d.count));

      // Value label at end
      barG.append('text')
        .attr('y', (yScale(d.text) || 0) + yScale.bandwidth() / 2 + 4)
        .attr('x', xScale(d.count) + 8)
        .attr('fill', color)
        .attr('font-size', '11px')
        .attr('font-weight', '700')
        .attr('font-family', "'JetBrains Mono', monospace")
        .attr('opacity', 0)
        .text(`${d.count}×`)
        .transition()
        .delay(400 + i * 50)
        .duration(400)
        .attr('opacity', 1);

      barG.on('click', () => {
        setSelectedTagFilter(d.text);
        setActiveTab('list');
      });
    });

  }, [wordFrequencyData, activeTab]);

  // ----------------------------------------------------
  // D3 RENDER: SENTIMENT DONUT CHART
  // ----------------------------------------------------
  useEffect(() => {
    if (!donutChartSvgRef.current || dreams.length === 0 || activeTab !== 'visuals') return;

    const svg = d3.select(donutChartSvgRef.current);
    svg.selectAll('*').remove();

    const width = 240;
    const height = 240;
    const radius = Math.min(width, height) / 2 - 14;

    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('width', '100%').attr('height', '100%');

    const g = svg.append('g').attr('transform', `translate(${width / 2}, ${height / 2})`);

    const sentimentCounts: Record<string, number> = {
      transcendent: 0,
      mystic: 0,
      transformative: 0
    };

    dreams.forEach((d) => {
      sentimentCounts[d.sentiment] = (sentimentCounts[d.sentiment] || 0) + 1;
    });

    const pieData = [
      { key: 'transcendent', label: 'Трансцендентные', count: sentimentCounts.transcendent, color: '#5cd6e8' },
      { key: 'mystic', label: 'Мистические', count: sentimentCounts.mystic, color: '#f6d590' },
      { key: 'transformative', label: 'Трансформация', count: sentimentCounts.transformative, color: '#f2789f' }
    ].filter((d) => d.count > 0);

    const pie = d3.pie<any>().value((d) => d.count).sort(null).padAngle(0.04);
    const arc = d3.arc<any>().innerRadius(radius * 0.62).outerRadius(radius).cornerRadius(5);
    const arcHover = d3.arc<any>().innerRadius(radius * 0.58).outerRadius(radius + 5).cornerRadius(5);

    const arcs = g.selectAll('.arc')
      .data(pie(pieData))
      .enter()
      .append('g')
      .attr('class', 'arc')
      .style('cursor', 'pointer');

    arcs.append('path')
      .attr('d', arc)
      .attr('fill', (d) => d.data.color)
      .attr('stroke', 'rgba(0,0,0,0.5)')
      .attr('stroke-width', 1.5)
      .attr('opacity', 0.9)
      .on('mouseenter', function (_, d) {
        d3.select(this).transition().duration(200).attr('d', arcHover).attr('opacity', 1);
        centerText.text(`${d.data.count}`);
        centerSub.text(d.data.label).attr('fill', d.data.color);
      })
      .on('mouseleave', function () {
        d3.select(this).transition().duration(200).attr('d', arc).attr('opacity', 0.9);
        centerText.text(`${dreams.length}`);
        centerSub.text('Всего снов').attr('fill', 'var(--mut)');
      });

    // Center Quantum Metric
    const centerG = g.append('g').attr('text-anchor', 'middle');
    const centerText = centerG.append('text')
      .attr('y', 4)
      .attr('font-size', '22px')
      .attr('font-weight', '700')
      .attr('font-family', "'JetBrains Mono', monospace")
      .attr('fill', 'var(--txt)')
      .text(`${dreams.length}`);

    const centerSub = centerG.append('text')
      .attr('y', 20)
      .attr('font-size', '10px')
      .attr('fill', 'var(--mut)')
      .attr('font-family', "'Plus Jakarta Sans', sans-serif")
      .text('Всего снов');

  }, [dreams, activeTab]);

  // Form submit: Add new dream diary entry
  const handleAddDream = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newText.trim()) {
      engine.toast('⚠️ Заполните название и описание сна');
      return;
    }

    const tagsArr = newTagsStr
      .split(/[,;\s]+/)
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 1);

    const newEntry: DreamEntry = {
      id: `dream_${Date.now()}`,
      title: newTitle.trim(),
      date: newDate || new Date().toISOString().slice(0, 10),
      text: newText.trim(),
      sentiment: newSentiment,
      lucidity: newLucidity,
      tags: tagsArr.length > 0 ? tagsArr : ['сон', 'квант'],
      quantaAwarded: 15
    };

    const updated = [newEntry, ...dreams];
    saveDreamsToStorage(updated);

    // Reward quanta
    engine.addQuanta(15, `Запись в Дневник Сновидений: ${newEntry.title}`);
    engine.playTone(741, 0.25);
    engine.triggerQuantumFlash();
    engine.toast(`✨ Сновидение зафиксировано в поле! +15 ◈`);

    // Reset form & navigate to visualizer
    setNewTitle('');
    setNewText('');
    setNewTagsStr('');
    setActiveTab('visuals');
  };

  const handleDeleteDream = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Удалить эту запись сновидения?')) {
      const updated = dreams.filter((d) => d.id !== id);
      saveDreamsToStorage(updated);
      if (selectedDream?.id === id) setSelectedDream(null);
      engine.toast('Запись сновидения удалена');
    }
  };

  // Filtered dreams for list view
  const filteredDreams = useMemo(() => {
    return dreams.filter((d) => {
      const matchTag = selectedTagFilter
        ? d.tags.some((t) => t.toLowerCase() === selectedTagFilter.toLowerCase()) ||
          d.title.toLowerCase().includes(selectedTagFilter.toLowerCase()) ||
          d.text.toLowerCase().includes(selectedTagFilter.toLowerCase())
        : true;

      const matchSearch = searchTerm
        ? d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          d.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
          d.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()))
        : true;

      return matchTag && matchSearch;
    });
  }, [dreams, selectedTagFilter, searchTerm]);

  // Quick summary statistics
  const avgLucidity = dreams.length
    ? (dreams.reduce((acc, d) => acc + d.lucidity, 0) / dreams.length).toFixed(1)
    : '0';

  const lucidDreamsCount = dreams.filter((d) => d.lucidity >= 4).length;

  return (
    <div className="dream-analytics-panel" id="dreamLogAnalyticsPanel">
      {/* Header & Tabs */}
      <div className="dla-header">
        <div className="dla-title-wrap">
          <div className="dla-title">
            <span>🌌 Дневник & Аналитика Сновидений (D3.js)</span>
            <span className="dla-badge">КВАНТОВЫЙ ОНИРОС</span>
          </div>
          <div className="dla-subtitle">
            Визуализация семантического облака слов, эмоциональных частот и символов подсознания
          </div>
        </div>

        <div className="dla-nav-tabs">
          <button
            type="button"
            className={`dla-tab-btn ${activeTab === 'visuals' ? 'active' : ''}`}
            onClick={() => setActiveTab('visuals')}
          >
            📊 Инфографика D3
          </button>
          <button
            type="button"
            className={`dla-tab-btn ${activeTab === 'add' ? 'active' : ''}`}
            onClick={() => setActiveTab('add')}
          >
            ✍️ Записать сон (+15 ◈)
          </button>
          <button
            type="button"
            className={`dla-tab-btn ${activeTab === 'list' ? 'active' : ''}`}
            onClick={() => setActiveTab('list')}
          >
            📖 Дневник ({dreams.length})
          </button>
        </div>
      </div>

      {/* Quick Metrics Header Bar */}
      <div className="dla-metrics-bar">
        <div className="dla-metric-card">
          <span className="dmc-label">Всего записей</span>
          <span className="dmc-val text-cyan">{dreams.length}</span>
        </div>
        <div className="dla-metric-card">
          <span className="dmc-label">Осознанность (Люцидность)</span>
          <span className="dmc-val text-gold">{avgLucidity} / 5 ⭐</span>
        </div>
        <div className="dla-metric-card">
          <span className="dmc-label">Осознанных снов</span>
          <span className="dmc-val text-teal">{lucidDreamsCount}</span>
        </div>
        <div className="dla-metric-card">
          <span className="dmc-label">Уникальных символов</span>
          <span className="dmc-val text-lavender">{wordFrequencyData.length}</span>
        </div>
      </div>

      {/* TAB 1: VISUALIZATIONS (D3.js) */}
      {activeTab === 'visuals' && (
        <div className="dla-visuals-grid">
          {/* Left Large Panel: Word Cloud */}
          <div className="dla-chart-panel word-cloud-panel">
            <div className="dla-panel-top">
              <div className="dla-panel-heading">
                <span className="dla-panel-icon">☁️</span>
                <span>Семантическое Облако Символов (D3 Word Cloud)</span>
              </div>
              <div className="dla-legend-row">
                <span className="legend-item"><span className="dot dot-cyan"></span> Трансцендентный</span>
                <span className="legend-item"><span className="dot dot-gold"></span> Мистический</span>
                <span className="legend-item"><span className="dot dot-pink"></span> Трансформация</span>
              </div>
            </div>

            <div className="dla-word-cloud-wrap">
              <svg ref={wordCloudSvgRef} className="dla-svg-cloud"></svg>

              {hoveredWord && (
                <div className="dla-word-tooltip">
                  <div className="dwt-word">«{hoveredWord.text}»</div>
                  <div className="dwt-count">Встречается: {hoveredWord.count} раз(а)</div>
                  <div className="dwt-sentiment" style={{ color: getSentimentColor(hoveredWord.sentiment) }}>
                    {getSentimentTitle(hoveredWord.sentiment)}
                  </div>
                  <div className="dwt-hint">Нажмите для фильтрации снов</div>
                </div>
              )}
            </div>
            <div className="dla-cloud-footer">
              ✦ Размер слова пропорционален частоте появления в дневнике. Нажмите на слово, чтобы отфильтровать сны.
            </div>
          </div>

          {/* Right Column: Frequency Chart & Sentiment Donut */}
          <div className="dla-side-charts-col">
            {/* Frequency Bar Chart */}
            <div className="dla-chart-panel freq-chart-panel">
              <div className="dla-panel-top">
                <div className="dla-panel-heading">
                  <span className="dla-panel-icon">📈</span>
                  <span>Топ-8 ключевых архетипов</span>
                </div>
              </div>
              <div className="dla-bar-chart-wrap">
                <svg ref={freqChartSvgRef} className="dla-svg-bars"></svg>
              </div>
            </div>

            {/* Sentiment Balance Donut */}
            <div className="dla-chart-panel donut-chart-panel">
              <div className="dla-panel-top">
                <div className="dla-panel-heading">
                  <span className="dla-panel-icon">☯️</span>
                  <span>Баланс энергий сновидений</span>
                </div>
              </div>
              <div className="dla-donut-wrap">
                <svg ref={donutChartSvgRef} className="dla-svg-donut"></svg>
                <div className="dla-donut-legend">
                  <div className="ddl-item"><span className="dot dot-cyan"></span> Полёты & Космос</div>
                  <div className="ddl-item"><span className="dot dot-gold"></span> Храмы & Знания</div>
                  <div className="ddl-item"><span className="dot dot-pink"></span> Трансмутация тени</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ADD NEW DREAM */}
      {activeTab === 'add' && (
        <form className="dla-form-panel" onSubmit={handleAddDream}>
          <div className="dla-form-grid">
            <div className="form-group">
              <label htmlFor="dreamTitle">Название сновидения *</label>
              <input
                type="text"
                id="dreamTitle"
                placeholder="Например: Хрустальный мост над галактикой..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                maxLength={80}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="dreamDate">Дата сна</label>
              <input
                type="date"
                id="dreamDate"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="dreamText">Текст и образы сновидения *</label>
              <textarea
                id="dreamText"
                rows={5}
                placeholder="Опишите, что происходило, какие символы, цвета, голоса или ощущения вы запомнили..."
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                required
              ></textarea>
            </div>

            <div className="form-group">
              <label>Эмоциональный тон (Sentiment)</label>
              <div className="dla-sentiment-picker">
                <button
                  type="button"
                  className={`sent-opt ${newSentiment === 'transcendent' ? 'active-trans' : ''}`}
                  onClick={() => setNewSentiment('transcendent')}
                >
                  ✨ Трансцендентный (Полёт, свет, радость)
                </button>
                <button
                  type="button"
                  className={`sent-opt ${newSentiment === 'mystic' ? 'active-myst' : ''}`}
                  onClick={() => setNewSentiment('mystic')}
                >
                  🔮 Мистический (Инсайт, храм, покой)
                </button>
                <button
                  type="button"
                  className={`sent-opt ${newSentiment === 'transformative' ? 'active-transf' : ''}`}
                  onClick={() => setNewSentiment('transformative')}
                >
                  ⚡ Трансформация (Лабиринт, тень, сила)
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>Уровень осознанности (Люцидность): {newLucidity}/5</label>
              <div className="dla-lucid-stars">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    className={`star-btn ${newLucidity >= lvl ? 'active' : ''}`}
                    onClick={() => setNewLucidity(lvl)}
                    title={`Уровень осознанности ${lvl}/5`}
                  >
                    ★
                  </button>
                ))}
                <span className="lucid-hint">
                  {newLucidity === 5
                    ? 'Полный контроль над сном (Люцидный сон)'
                    : newLucidity === 4
                    ? 'Осознавал, что сплю'
                    : newLucidity === 3
                    ? 'Яркие воспоминания'
                    : newLucidity === 2
                    ? 'Фрагментарный сон'
                    : 'Смутный образ'}
                </span>
              </div>
            </div>

            <div className="form-group full-width">
              <label htmlFor="dreamTags">Ключевые теги (через запятую или пробел)</label>
              <input
                type="text"
                id="dreamTags"
                placeholder="полёт, кристаллы, храм, вода, зеркало, космос..."
                value={newTagsStr}
                onChange={(e) => setNewTagsStr(e.target.value)}
              />
            </div>
          </div>

          <div className="dla-form-actions">
            <button type="submit" className="btn gold">
              💾 Сохранить сновидение (+15 ◈)
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setActiveTab('visuals')}
            >
              Отмена
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: DREAMS JOURNAL LIST */}
      {activeTab === 'list' && (
        <div className="dla-list-panel">
          <div className="dla-list-toolbar">
            <div className="dla-search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Поиск по снам, символам и тегам..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <button className="clear-search" onClick={() => setSearchTerm('')}>✕</button>
              )}
            </div>

            {selectedTagFilter && (
              <div className="dla-active-filter">
                <span>Фильтр по символу: <b>«{selectedTagFilter}»</b></span>
                <button className="clear-tag" onClick={() => setSelectedTagFilter(null)}>Сбросить ✕</button>
              </div>
            )}
          </div>

          {filteredDreams.length === 0 ? (
            <div className="dla-empty-list">
              <div className="del-icon">🌌</div>
              <div className="del-title">Сновидения не найдены</div>
              <div className="del-desc">Попробуйте изменить параметры поиска или добавьте новый сон.</div>
            </div>
          ) : (
            <div className="dla-dreams-cards-grid">
              {filteredDreams.map((dream) => {
                const color = getSentimentColor(dream.sentiment);
                return (
                  <div
                    key={dream.id}
                    className="dla-dream-card"
                    style={{ borderLeft: `3px solid ${color}` }}
                    onClick={() => setSelectedDream(dream)}
                  >
                    <div className="ddc-top">
                      <span className="ddc-title">{dream.title}</span>
                      <span className="ddc-date">{dream.date}</span>
                    </div>

                    <p className="ddc-text-preview">{dream.text}</p>

                    <div className="ddc-bottom">
                      <div className="ddc-tags">
                        {dream.tags.slice(0, 4).map((t, idx) => (
                          <span
                            key={idx}
                            className="ddc-tag-pill"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTagFilter(t);
                            }}
                          >
                            #{t}
                          </span>
                        ))}
                      </div>

                      <div className="ddc-meta">
                        <span className="ddc-lucidity" title={`Люцидность ${dream.lucidity}/5`}>
                          {'★'.repeat(dream.lucidity)}
                        </span>
                        <button
                          type="button"
                          className="ddc-del-btn"
                          onClick={(e) => handleDeleteDream(dream.id, e)}
                          title="Удалить запись"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Dream Detail View Modal */}
      {selectedDream && (
        <div className="modal-backdrop" style={{ display: 'flex' }} onClick={() => setSelectedDream(null)}>
          <div className="modal-panel sigil-frame" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '620px', padding: '28px' }}>
            <div className="sigil-corners">
              <span className="sigil-corner-tl"></span>
              <span className="sigil-corner-tr"></span>
              <span className="sigil-corner-bl"></span>
              <span className="sigil-corner-br"></span>
            </div>
            <div className="sigil-watermark"></div>

            <div className="modal-head" style={{ paddingBottom: '14px', borderBottom: '1px solid rgba(255,255,255,0.08)', position: 'relative', zIndex: 2 }}>
              <h3 style={{ color: getSentimentColor(selectedDream.sentiment), fontFamily: 'var(--font-display)', fontSize: '18px' }}>
                {selectedDream.title}
              </h3>
              <button className="iconbtn mdl-close" onClick={() => setSelectedDream(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ marginTop: '16px', position: 'relative', zIndex: 2 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', fontSize: '12px', color: 'var(--mut)', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontFamily: 'var(--font-mono)' }}>📅 Дата: <b style={{ color: 'var(--txt)' }}>{selectedDream.date}</b></span>
                <span style={{ fontFamily: 'var(--font-mono)' }}>✨ Люцидность: <b style={{ color: 'var(--gold2)' }}>{'★'.repeat(selectedDream.lucidity)}</b> ({selectedDream.lucidity}/5)</span>
              </div>
              <div className="sacred-parchment" style={{ padding: '18px 22px', borderLeft: `3px solid ${getSentimentColor(selectedDream.sentiment)}`, marginBottom: '18px', lineHeight: '1.85', fontSize: '14px', color: 'var(--txt-dim)', letterSpacing: '0.01em' }}>
                <p className="illuminated-lead" style={{ margin: 0 }}>{selectedDream.text}</p>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '11px', color: 'var(--dim)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Ключевые символы:</span>
                {selectedDream.tags.map((tag, i) => (
                  <span key={i} className="chip" style={{ fontSize: '11.5px', padding: '3px 10px', background: 'rgba(180,140,232,0.12)', borderColor: 'rgba(180,140,232,0.3)', color: '#e9d5ff' }}>
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
