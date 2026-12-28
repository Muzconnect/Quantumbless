import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Sparkles, Compass, ZoomIn, ZoomOut, RotateCcw, Filter, Eye, Layers } from 'lucide-react';
import { QuantumJournalEntry } from './QuantumJournal';
import { bioacousticEngine } from '../utils/quantumBioacoustics';

interface GraphNode {
  id: string;
  label: string;
  type: 'entry' | 'card' | 'tag' | 'sentiment';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  score?: number;
  data?: any;
}

interface GraphLink {
  source: string;
  target: string;
  strength: number;
  color?: string;
}

interface QuantumKnowledgeGraphProps {
  entries: QuantumJournalEntry[];
  onSelectEntry?: (entry: QuantumJournalEntry) => void;
}

export const QuantumKnowledgeGraph: React.FC<QuantumKnowledgeGraphProps> = ({
  entries,
  onSelectEntry
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'entries' | 'cards' | 'tags'>('all');
  const [minScore, setMinScore] = useState<number>(0);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [draggedNode, setDraggedNode] = useState<GraphNode | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Build nodes & links
  const { initialNodes, links } = useMemo(() => {
    const nodes: GraphNode[] = [];
    const linkList: GraphLink[] = [];

    const width = 800;
    const height = 550;
    const centerX = width / 2;
    const centerY = height / 2;

    const tagSet = new Set<string>();
    const cardSet = new Map<string, any>();

    // 1. Entry Nodes
    entries.forEach((entry, i) => {
      const angle = (i / Math.max(1, entries.length)) * Math.PI * 2;
      const dist = 120 + Math.random() * 140;
      const score = entry.alignmentSnapshot?.score || 85;

      const entryNode: GraphNode = {
        id: `entry_${entry.id}`,
        label: entry.title.length > 22 ? entry.title.slice(0, 20) + '…' : entry.title,
        type: 'entry',
        x: centerX + Math.cos(angle) * dist,
        y: centerY + Math.sin(angle) * dist,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: 10 + (score / 100) * 8,
        color: score >= 90 ? '#e8b45a' : score >= 75 ? '#5cd6e8' : '#b48ce8',
        score,
        data: entry
      };
      nodes.push(entryNode);

      // Collect tags & cards
      entry.tags.forEach(t => {
        tagSet.add(t);
        linkList.push({
          source: `entry_${entry.id}`,
          target: `tag_${t}`,
          strength: 0.3,
          color: 'rgba(92, 214, 232, 0.25)'
        });
      });

      entry.attachedCards.forEach(c => {
        cardSet.set(c.cardId, c);
        linkList.push({
          source: `entry_${entry.id}`,
          target: `card_${c.cardId}`,
          strength: 0.5,
          color: 'rgba(232, 180, 90, 0.4)'
        });
      });
    });

    // 2. Tag Nodes
    Array.from(tagSet).forEach((tag, i) => {
      const angle = (i / Math.max(1, tagSet.size)) * Math.PI * 2;
      nodes.push({
        id: `tag_${tag}`,
        label: tag,
        type: 'tag',
        x: centerX + Math.cos(angle) * 220,
        y: centerY + Math.sin(angle) * 220,
        vx: 0,
        vy: 0,
        radius: 7,
        color: '#4fd1c5'
      });
    });

    // 3. Card Nodes
    Array.from(cardSet.values()).forEach((card, i) => {
      const angle = (i / Math.max(1, cardSet.size)) * Math.PI * 2;
      nodes.push({
        id: `card_${card.cardId}`,
        label: card.name,
        type: 'card',
        x: centerX + Math.cos(angle) * 160,
        y: centerY + Math.sin(angle) * 160,
        vx: 0,
        vy: 0,
        radius: 12,
        color: card.color || '#e8b45a',
        data: card
      });
    });

    return { initialNodes: nodes, links: linkList };
  }, [entries]);

  const [nodes, setNodes] = useState<GraphNode[]>(initialNodes);

  useEffect(() => {
    setNodes(initialNodes);
  }, [initialNodes]);

  // Physics force simulation loop
  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;

    const step = () => {
      // Repulsion between nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const n1 = nodes[i];
          const n2 = nodes[j];
          const dx = n2.x - n1.x;
          const dy = n2.y - n1.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 180) {
            const force = (180 - dist) / 180 * 0.08;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            if (n1 !== draggedNode) { n1.vx -= fx; n1.vy -= fy; }
            if (n2 !== draggedNode) { n2.vx += fx; n2.vy += fy; }
          }
        }
      }

      // Link attraction
      const nodeMap = new Map<string, GraphNode>();
      nodes.forEach(n => nodeMap.set(n.id, n));

      links.forEach(l => {
        const s = nodeMap.get(l.source);
        const t = nodeMap.get(l.target);
        if (s && t) {
          const dx = t.x - s.x;
          const dy = t.y - s.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const targetDist = 90;
          const force = (dist - targetDist) * 0.003 * l.strength;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          if (s !== draggedNode) { s.vx += fx; s.vy += fy; }
          if (t !== draggedNode) { t.vx -= fx; t.vy -= fy; }
        }
      });

      // Center gravity & damping
      nodes.forEach(n => {
        if (n === draggedNode) return;
        const dx = centerX - n.x;
        const dy = centerY - n.y;
        n.vx += dx * 0.0005;
        n.vy += dy * 0.0005;

        n.vx *= 0.92;
        n.vy *= 0.92;
        n.x += n.vx;
        n.y += n.vy;

        // Keep inside bounds
        n.x = Math.max(40, Math.min(width - 40, n.x));
        n.y = Math.max(40, Math.min(height - 40, n.y));
      });

      // Render
      ctx.clearRect(0, 0, width, height);
      ctx.save();

      // Pan & Zoom
      ctx.translate(pan.x, pan.y);
      ctx.translate(centerX, centerY);
      ctx.scale(zoom, zoom);
      ctx.translate(-centerX, -centerY);

      // Draw background cosmic grid
      ctx.strokeStyle = 'rgba(232, 180, 90, 0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw links (Constellation lines)
      links.forEach(link => {
        const s = nodeMap.get(link.source);
        const t = nodeMap.get(link.target);
        if (s && t) {
          ctx.strokeStyle = link.color || 'rgba(255,255,255,0.15)';
          ctx.lineWidth = link.strength > 0.4 ? 1.5 : 1;
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(t.x, t.y);
          ctx.stroke();
        }
      });

      // Draw nodes
      nodes.forEach(node => {
        if (filterType !== 'all') {
          if (filterType === 'entries' && node.type !== 'entry') return;
          if (filterType === 'cards' && node.type !== 'card') return;
          if (filterType === 'tags' && node.type !== 'tag') return;
        }

        if (node.type === 'entry' && (node.score || 0) < minScore) return;

        const isSelected = selectedNode?.id === node.id;

        // Glow ring
        if (isSelected) {
          ctx.save();
          ctx.shadowColor = node.color;
          ctx.shadowBlur = 20;
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(node.x, node.y, node.radius + 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Main circle/diamond
        ctx.save();
        ctx.fillStyle = node.color;
        ctx.beginPath();

        if (node.type === 'card') {
          // Diamond for cards
          const r = node.radius * 1.2;
          ctx.moveTo(node.x, node.y - r);
          ctx.lineTo(node.x + r, node.y);
          ctx.lineTo(node.x, node.y + r);
          ctx.lineTo(node.x - r, node.y);
          ctx.closePath();
        } else if (node.type === 'tag') {
          // Hexagon for tags
          const r = node.radius;
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2;
            const px = node.x + Math.cos(a) * r;
            const py = node.y + Math.sin(a) * r;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
        } else {
          ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
        }

        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        // Node Label
        ctx.font = node.type === 'entry' ? '10.5px Inter, sans-serif' : '9.5px monospace';
        ctx.fillStyle = isSelected ? '#fff' : 'rgba(255,255,255,0.85)';
        ctx.textAlign = 'center';
        ctx.fillText(node.label, node.x, node.y + node.radius + 12);
      });

      ctx.restore();
      animId = requestAnimationFrame(step);
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [nodes, links, filterType, minScore, selectedNode, zoom, pan, draggedNode]);

  // Canvas Mouse Interaction
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;

    // Convert to canvas transformed coordinates
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const transformedX = (rawX - pan.x - centerX) / zoom + centerX;
    const transformedY = (rawY - pan.y - centerY) / zoom + centerY;

    // Check hit
    const hit = nodes.find(n => {
      const dx = n.x - transformedX;
      const dy = n.y - transformedY;
      return Math.sqrt(dx * dx + dy * dy) <= n.radius + 8;
    });

    if (hit) {
      setSelectedNode(hit);
      setDraggedNode(hit);
      if (hit.type === 'card') {
        bioacousticEngine.playInsightChime(hit.data?.frequencyHz || 639);
      } else if (hit.type === 'entry') {
        bioacousticEngine.playTone(528, 0.2);
      }
    } else {
      setIsDragging(true);
      setDragStart({ x: rawX - pan.x, y: rawY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const rawX = e.clientX - rect.left;
    const rawY = e.clientY - rect.top;

    if (draggedNode) {
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      draggedNode.x = (rawX - pan.x - centerX) / zoom + centerX;
      draggedNode.y = (rawY - pan.y - centerY) / zoom + centerY;
    } else if (isDragging) {
      setPan({
        x: rawX - dragStart.x,
        y: rawY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDraggedNode(null);
  };

  return (
    <div
      style={{
        borderRadius: '12px',
        border: '1px solid var(--line)',
        background: 'linear-gradient(180deg, rgba(14, 25, 45, 0.95) 0%, rgba(6, 14, 26, 0.98) 100%)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px'
      }}
    >
      {/* Top Bar Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '20px' }}>🌌</span>
            <strong style={{ fontSize: '14px', color: 'var(--gold)', fontWeight: 800 }}>
              СОЗВЕЗДИЕ СИНХРОНИЧНОСТЕЙ (КВАНТОВЫЙ ГРАФ СВЯЗЕЙ)
            </strong>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px' }}>
            Интерактивная карта взаимосвязей записей, архетипов МАК-карт, тегов и уровней когерентности
          </div>
        </div>

        {/* View Filters */}
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          {[
            { id: 'all', label: 'Все узлы' },
            { id: 'entries', label: '📜 Записи' },
            { id: 'cards', label: '🎴 МАК-Карты' },
            { id: 'tags', label: '#️⃣ Теги' }
          ].map(f => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterType(f.id as any)}
              style={{
                padding: '4px 9px',
                borderRadius: '5px',
                background: filterType === f.id ? 'rgba(232, 180, 90, 0.2)' : 'rgba(255,255,255,0.03)',
                border: filterType === f.id ? '1px solid var(--gold)' : '1px solid var(--line2)',
                color: filterType === f.id ? 'var(--gold)' : 'var(--txt-dim)',
                fontSize: '11px',
                fontWeight: filterType === f.id ? 700 : 500,
                cursor: 'pointer'
              }}
            >
              {f.label}
            </button>
          ))}

          <div style={{ display: 'flex', gap: '4px', marginLeft: '6px' }}>
            <button
              type="button"
              onClick={() => setZoom(z => Math.min(2.5, z + 0.2))}
              style={{ padding: '4px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--line2)', color: '#fff', cursor: 'pointer' }}
              title="Приблизить"
            >
              <ZoomIn size={12} />
            </button>
            <button
              type="button"
              onClick={() => setZoom(z => Math.max(0.4, z - 0.2))}
              style={{ padding: '4px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--line2)', color: '#fff', cursor: 'pointer' }}
              title="Отдалить"
            >
              <ZoomOut size={12} />
            </button>
            <button
              type="button"
              onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
              style={{ padding: '4px 8px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--line2)', color: '#fff', cursor: 'pointer' }}
              title="Сбросить масштаб"
            >
              <RotateCcw size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Canvas & Inspector Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: selectedNode ? '1fr 280px' : '1fr', gap: '12px', minHeight: '440px' }}>
        {/* Canvas Area */}
        <div
          style={{
            position: 'relative',
            borderRadius: '10px',
            border: '1px solid var(--line2)',
            background: 'rgba(0, 0, 0, 0.65)',
            overflow: 'hidden',
            height: '460px'
          }}
        >
          <canvas
            ref={canvasRef}
            width={760}
            height={460}
            style={{ width: '100%', height: '100%', cursor: isDragging ? 'grabbing' : 'grab' }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          />

          <div
            style={{
              position: 'absolute',
              bottom: '10px',
              left: '12px',
              fontSize: '10px',
              color: 'var(--txt-dim)',
              pointerEvents: 'none',
              background: 'rgba(0,0,0,0.6)',
              padding: '4px 8px',
              borderRadius: '4px'
            }}
          >
            🖱️ Перетаскивайте узлы мышью · Кликните на узел для открытия инспектора
          </div>
        </div>

        {/* Node Inspector Side Panel */}
        {selectedNode && (
          <div
            style={{
              borderRadius: '10px',
              border: '1px solid var(--gold)',
              background: 'rgba(0,0,0,0.6)',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '10px'
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    color: selectedNode.color,
                    background: `${selectedNode.color}20`,
                    padding: '2px 6px',
                    borderRadius: '4px'
                  }}
                >
                  {selectedNode.type === 'entry' ? 'Хроника' : selectedNode.type === 'card' ? 'МАК Архетип' : 'Тег Поля'}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedNode(null)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--txt-dim)', cursor: 'pointer', fontSize: '12px' }}
                >
                  ✕
                </button>
              </div>

              <h4 style={{ margin: '8px 0 4px 0', fontSize: '13.5px', color: '#fff', fontWeight: 800 }}>
                {selectedNode.label}
              </h4>

              {selectedNode.type === 'entry' && selectedNode.data && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>
                    Дата: {selectedNode.data.dateFormatted}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--gold)' }}>
                    Когерентность поля: <strong>{selectedNode.data.alignmentSnapshot.score}%</strong>
                  </div>
                  {selectedNode.data.coreRealization && (
                    <div style={{ fontSize: '11px', color: '#cbd5e0', background: 'rgba(255,255,255,0.03)', padding: '8px', borderRadius: '6px', fontStyle: 'italic' }}>
                      «{selectedNode.data.coreRealization}»
                    </div>
                  )}
                  {selectedNode.data.attachedCards.length > 0 && (
                    <div style={{ fontSize: '10.5px', color: 'var(--cyan)' }}>
                      Карты: {selectedNode.data.attachedCards.map((c: any) => c.name).join(', ')}
                    </div>
                  )}
                </div>
              )}

              {selectedNode.type === 'card' && selectedNode.data && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>
                    Колода: {selectedNode.data.deckTitle}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--gold)', fontStyle: 'italic' }}>
                    «{selectedNode.data.metaphor}»
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#46c39d' }}>
                    Ресурс: {selectedNode.data.resourceGift}
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#f87171' }}>
                    Тень: {selectedNode.data.shadowAspect}
                  </div>
                </div>
              )}
            </div>

            {selectedNode.type === 'entry' && selectedNode.data && onSelectEntry && (
              <button
                type="button"
                onClick={() => onSelectEntry(selectedNode.data)}
                style={{
                  width: '100%',
                  padding: '7px',
                  borderRadius: '6px',
                  background: 'linear-gradient(135deg, var(--gold), #5cd6e8)',
                  border: 'none',
                  color: '#000',
                  fontWeight: 800,
                  fontSize: '11.5px',
                  cursor: 'pointer'
                }}
              >
                Открыть в Ленте Хроник
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
