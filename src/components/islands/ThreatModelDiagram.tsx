import React, { useEffect, useRef, useState } from 'react';
import type { ThreatNode } from '../../data/portfolio';

interface ThreatModelDiagramProps {
  nodes: ThreatNode[];
  projectName: string;
}

const zoneTitles: Record<ThreatNode['zone'], string> = {
  surface: '01 · Attack Surface',
  control: '02 · Security Control',
  data: '03 · Protected Boundary',
};

export default function ThreatModelDiagram({ nodes, projectName }: ThreatModelDiagramProps) {
  const [activeId, setActiveId] = useState<string>(nodes[0]?.id ?? '');
  const [entered, setEntered] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setEntered(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const activeIndex = Math.max(
    0,
    nodes.findIndex((n) => n.id === activeId)
  );
  const activeNode = nodes[activeIndex] ?? nodes[0];

  if (!activeNode) return null;

  return (
    <div ref={rootRef} className="hairline-box" style={{ backgroundColor: 'var(--surface)' }}>
      <div className="px-5 py-3 hairline-b flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
          Interactive Threat Model · {projectName}
        </span>
        <span className="font-mono text-[11px]" style={{ color: 'var(--accent-text)' }}>
          Hover or focus node to highlight attack path
        </span>
      </div>

      {/* Attack-Path SVG Flow (draws via stroke-dashoffset on enter) */}
      <div className="px-5 py-4 hairline-b" style={{ backgroundColor: 'var(--bg)' }}>
        <svg
          viewBox="0 0 600 54"
          className="w-full h-12"
          role="img"
          aria-label={`Attack path diagram for ${activeNode.label}`}
        >
          {/* Base path tracks */}
          <line
            x1="70"
            y1="27"
            x2="290"
            y2="27"
            stroke="var(--border-strong)"
            strokeWidth="1.5"
            strokeDasharray="220"
            strokeDashoffset={entered ? 0 : 220}
            style={{
              transition: 'stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1), stroke 200ms',
              stroke: activeNode.zone === 'surface' || activeNode.zone === 'control' ? 'var(--accent)' : 'var(--border-strong)',
            }}
          />
          <line
            x1="310"
            y1="27"
            x2="530"
            y2="27"
            stroke="var(--border-strong)"
            strokeWidth="1.5"
            strokeDasharray="220"
            strokeDashoffset={entered ? 0 : 220}
            style={{
              transition: 'stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1) 250ms, stroke 200ms',
              stroke: activeNode.zone === 'control' || activeNode.zone === 'data' ? 'var(--accent)' : 'var(--border-strong)',
            }}
          />

          {/* Three Zone Nodes */}
          {[
            { x: 60, label: 'SURFACE', active: activeNode.zone === 'surface' },
            { x: 300, label: 'CONTROL', active: activeNode.zone === 'control' },
            { x: 540, label: 'BOUNDARY', active: activeNode.zone === 'data' },
          ].map((pt, i) => (
            <g
              key={pt.label}
              style={{
                opacity: entered ? 1 : 0,
                transition: `opacity 450ms cubic-bezier(0.22, 1, 0.36, 1) ${i * 80}ms`,
              }}
            >
              <circle
                cx={pt.x}
                cy="27"
                r="7"
                fill={pt.active ? 'var(--accent)' : 'var(--surface)'}
                stroke={pt.active ? 'var(--accent)' : 'var(--border-strong)'}
                strokeWidth="1.5"
              />
              <text
                x={pt.x}
                y="49"
                textAnchor="middle"
                fill={pt.active ? 'var(--accent-text)' : 'var(--text-muted)'}
                fontSize="10"
                fontFamily="Geist Mono, monospace"
              >
                {pt.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Interactive Nodes Column */}
        <div
          className="lg:col-span-5 p-4 sm:p-5 hairline-b lg:hairline-b-0 lg:border-r space-y-2"
          style={{ borderColor: 'var(--border)' }}
        >
          {nodes.map((node, index) => {
            const selected = node.id === activeNode.id;
            return (
              <button
                key={node.id}
                type="button"
                onMouseEnter={() => setActiveId(node.id)}
                onFocus={() => setActiveId(node.id)}
                onClick={() => setActiveId(node.id)}
                aria-pressed={selected}
                className="w-full text-left px-4 py-3 hairline-box transition-colors min-h-[48px] flex items-center justify-between gap-3 cursor-pointer"
                style={{
                  backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg)',
                  borderColor: selected ? 'var(--accent)' : 'var(--border)',
                  opacity: entered ? 1 : 0,
                  transform: entered ? 'translateY(0)' : 'translateY(8px)',
                  transition: `opacity 450ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 80}ms, transform 450ms cubic-bezier(0.22, 1, 0.36, 1) ${index * 80}ms, border-color 200ms, background-color 200ms`,
                }}
              >
                <span className="flex flex-col gap-0.5">
                  <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                    {zoneTitles[node.zone]}
                  </span>
                  <span className="text-sm font-medium" style={{ color: 'var(--text)' }}>
                    {node.label}
                  </span>
                </span>
                <span
                  className="font-mono text-xs shrink-0"
                  style={{ color: selected ? 'var(--accent-text)' : 'var(--text-muted)' }}
                >
                  0{index + 1}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Inspection Panel */}
        <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-5" aria-live="polite">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 pb-3 hairline-b">
              <h3 className="text-lg font-semibold tracking-tight" style={{ color: 'var(--text)' }}>
                {activeNode.label}
              </h3>
              <span
                className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 hairline-box"
                style={{ color: 'var(--accent-text)' }}
              >
                {activeNode.zone}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="font-mono text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                Attack Surface
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                {activeNode.attackSurface}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="font-mono text-[11px] uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                Mitigation
              </div>
              <p className="font-mono text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                {activeNode.mitigation}
              </p>
            </div>
          </div>

          <div className="pt-4 hairline-t">
            <div className="font-mono text-[11px] uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
              Implementation
            </div>
            <p className="font-mono text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {activeNode.implementation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
