import React, { useState, useMemo } from 'react';
import { ZoomIn, ZoomOut, Maximize2, ArrowRight, Info, Layers } from 'lucide-react';

export function GraphCanvas({ graph, selectedFilePath, onSelectFile }) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const { nodes = [], edges = [] } = graph || {};

  // Compute a clean, deterministic layered grid layout for nodes
  const layout = useMemo(() => {
    const nodeMap = {};
    const width = 680;
    const height = 480;

    // Distribute nodes across a clean 3-column / 3-row layout
    const cols = 3;
    const colSpacing = 220;
    const rowSpacing = 110;
    const startX = 60;
    const startY = 60;

    nodes.forEach((node, idx) => {
      // Entry points in column 0, core modules in column 1, utils/configs in column 2
      let col = 1;
      let row = idx % 3;

      if (node.kind === 'entry_point') {
        col = 0;
        row = 1;
      } else if (node.id === 'config.py') {
        col = 0;
        row = 2;
      } else if (node.id.startsWith('core/')) {
        col = 1;
      } else if (node.id.startsWith('utils/')) {
        col = 2;
      }

      nodeMap[node.id] = {
        ...node,
        x: startX + col * colSpacing,
        y: startY + row * rowSpacing,
      };
    });

    return { nodeMap, width, height };
  }, [nodes]);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.2, 2.0));
  const handleZoomOut = () => setZoom((z) => Math.max(z - 0.2, 0.5));
  const handleResetZoom = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e) => {
    if (e.target.tagName === 'svg' || e.target.id === 'graph-bg') {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <div
      className="relative w-full h-full bg-bg flex flex-col overflow-hidden select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
    >
      {/* Top Header Controls Bar */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-2 bg-bg-surface/90 backdrop-blur border border-border px-3 py-1.5 rounded-lg text-xs shadow-md">
        <span className="font-semibold text-txt flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-accent" />
          Dependency Graph
        </span>
        <span className="w-1 h-1 rounded-full bg-border" />
        <span className="text-txt-muted text-[11px]">
          {nodes.length} nodes • {edges.length} edges
        </span>
      </div>

      {/* Floating Zoom / Pan Controls */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-bg-surface/90 backdrop-blur border border-border p-1 rounded-lg shadow-md">
        <button
          onClick={handleZoomIn}
          className="p-1.5 rounded hover:bg-bg-raised text-txt-muted hover:text-txt transition-colors"
          title="Zoom In"
          aria-label="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          className="p-1.5 rounded hover:bg-bg-raised text-txt-muted hover:text-txt transition-colors"
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          onClick={handleResetZoom}
          className="p-1.5 rounded hover:bg-bg-raised text-txt-muted hover:text-txt transition-colors font-mono text-[10px] px-2"
          title="Reset View"
          aria-label="Reset View"
        >
          {Math.round(zoom * 100)}%
        </button>
      </div>

      {/* SVG Canvas */}
      <div className="flex-1 w-full h-full cursor-grab active:cursor-grabbing overflow-hidden">
        <svg
          id="graph-bg"
          className="w-full h-full"
          style={{ minHeight: '380px' }}
        >
          <defs>
            {/* Arrow marker for edge direction */}
            <marker
              id="arrowhead"
              markerWidth="8"
              markerHeight="6"
              refX="7"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 8 3, 0 6" fill="var(--color-accent)" opacity="0.85" />
            </marker>
            <marker
              id="arrowhead-highlight"
              markerWidth="8"
              markerHeight="6"
              refX="7"
              refY="3"
              orient="auto"
            >
              <polygon points="0 0, 8 3, 0 6" fill="var(--color-accent-hover)" />
            </marker>
          </defs>

          <g transform={`translate(${pan.x + 30}, ${pan.y + 40}) scale(${zoom})`}>
            {/* Edges */}
            {edges.map((edge) => {
              const src = layout.nodeMap[edge.source];
              const tgt = layout.nodeMap[edge.target];
              if (!src || !tgt) return null;

              const isHighlighted =
                selectedFilePath === edge.source || selectedFilePath === edge.target;

              // Node box dimensions: width=140, height=44
              const x1 = src.x + 140;
              const y1 = src.y + 22;
              const x2 = tgt.x;
              const y2 = tgt.y + 22;

              // Bezier curve
              const dx = Math.max(Math.abs(x2 - x1) * 0.5, 40);
              const pathData = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

              return (
                <g key={edge.id}>
                  <path
                    d={pathData}
                    fill="none"
                    stroke={isHighlighted ? 'var(--color-accent)' : 'var(--color-border-strong)'}
                    strokeWidth={isHighlighted ? 2.5 : 1.5}
                    strokeDasharray={edge.kind === 'relative' ? '4 2' : undefined}
                    markerEnd={isHighlighted ? 'url(#arrowhead-highlight)' : 'url(#arrowhead)'}
                    className="transition-all duration-200"
                  />
                </g>
              );
            })}

            {/* Nodes */}
            {nodes.map((node) => {
              const pos = layout.nodeMap[node.id];
              if (!pos) return null;

              const isSelected = selectedFilePath === node.path;
              const isEntryPoint = node.kind === 'entry_point';
              const isPackage = node.kind === 'package';

              return (
                <g
                  key={node.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  onClick={() => onSelectFile(node.path)}
                  className="cursor-pointer group"
                >
                  {/* Node Box */}
                  <rect
                    width="140"
                    height="44"
                    rx="8"
                    className={`transition-all duration-150 ${
                      isSelected
                        ? 'fill-bg-surface stroke-accent'
                        : 'fill-bg-surface stroke-border group-hover:stroke-border-strong group-hover:fill-bg-raised'
                    }`}
                    strokeWidth={isSelected ? '2' : '1'}
                    filter="drop-shadow(0 2px 4px rgba(0,0,0,0.3))"
                  />

                  {/* Left accent indicator strip */}
                  <rect
                    x="0"
                    y="0"
                    width="4"
                    height="44"
                    rx="2"
                    className={
                      isEntryPoint
                        ? 'fill-status-warning'
                        : isPackage
                        ? 'fill-status-info'
                        : 'fill-accent'
                    }
                  />

                  {/* Node Label */}
                  <text
                    x="12"
                    y="22"
                    className="fill-txt text-[11px] font-mono font-medium truncate pointer-events-none select-none"
                    dominantBaseline="middle"
                  >
                    {node.label}
                  </text>

                  {/* Subtitle / tag */}
                  <text
                    x="12"
                    y="35"
                    className="fill-txt-muted text-[9px] font-sans pointer-events-none select-none uppercase tracking-wider"
                  >
                    {isEntryPoint ? 'Entry Point' : isPackage ? 'Package' : 'Module'}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Edge Direction Legend */}
      <div className="p-3 border-t border-border bg-bg-surface/90 backdrop-blur flex flex-wrap items-center justify-between gap-3 text-xs text-txt-muted">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-txt text-[11px] uppercase tracking-wider">
            Direction Rule (R-22):
          </span>
          <div className="flex items-center gap-1.5 font-mono text-[11px] text-txt bg-bg px-2 py-0.5 rounded border border-border">
            <span>Importing File</span>
            <ArrowRight className="w-3.5 h-3.5 text-accent" />
            <span>Imported Project File</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-[11px]">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-status-warning" />
            Entry
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-accent" />
            Module
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-status-info" />
            Package
          </span>
        </div>
      </div>
    </div>
  );
}
