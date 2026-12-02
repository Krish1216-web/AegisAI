import React, { useState, useEffect, useRef } from 'react';
import { GitBranch, Info, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

const initialNodes = [
  { id: '1', label: 'FastAPI', type: 'technology', desc: 'Main backend Python API engine.' },
  { id: '2', label: 'React', type: 'technology', desc: 'Modern user interface library.' },
  { id: '3', label: 'AegisAI OS', type: 'concept', desc: 'Central orchestrator agent OS.' },
  { id: '4', label: 'SQLite', type: 'technology', desc: 'Relational storage mapping user relationships.' },
  { id: '5', label: 'ChromaDB', type: 'technology', desc: 'Vector database storing semantic memory.' },
  { id: '6', label: 'Handshake stdio', type: 'concept', desc: 'JSON-RPC pipe protocols.' }
];

const initialLinks = [
  { source: '3', target: '1' },
  { source: '3', target: '2' },
  { source: '3', target: '4' },
  { source: '3', target: '5' },
  { source: '1', target: '4' },
  { source: '2', target: '1' },
  { source: '3', target: '6' }
];

export default function UserGraph() {
  const [nodes, setNodes] = useState([]);
  const [links, setLinks] = useState(initialLinks);
  const [selectedNode, setSelectedNode] = useState(null);
  const [draggedNode, setDraggedNode] = useState(null);
  const svgRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 680, height: 400 });

  // Initialize node positions randomly
  useEffect(() => {
    const initializedNodes = initialNodes.map(n => ({
      ...n,
      x: Math.random() * 300 + 150,
      y: Math.random() * 200 + 100,
      vx: 0,
      vy: 0
    }));
    setNodes(initializedNodes);
  }, []);

  // Force-directed simulation physics loop
  useEffect(() => {
    if (nodes.length === 0) return;

    let frameId;
    const tick = () => {
      setNodes(prevNodes => {
        const nextNodes = prevNodes.map(n => ({ ...n, vx: 0, vy: 0 }));

        // Repulsion between node pairs (charge force)
        for (let i = 0; i < nextNodes.length; i++) {
          const nodeA = nextNodes[i];
          for (let j = i + 1; j < nextNodes.length; j++) {
            const nodeB = nextNodes[j];
            const dx = nodeB.x - nodeA.x;
            const dy = nodeB.y - nodeA.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            
            if (dist < 160) {
              const force = (160 - dist) / dist * 0.12;
              const fx = dx * force;
              const fy = dy * force;
              
              if (nodeA.id !== draggedNode?.id) { nodeA.vx -= fx; nodeA.vy -= fy; }
              if (nodeB.id !== draggedNode?.id) { nodeB.vx += fx; nodeB.vy += fy; }
            }
          }
        }

        // Attraction along link paths (spring force)
        links.forEach(link => {
          const source = nextNodes.find(n => n.id === link.source);
          const target = nextNodes.find(n => n.id === link.target);
          if (!source || !target) return;

          const dx = target.x - source.x;
          const dy = target.y - source.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const desiredDist = 110;
          const k = 0.02; // spring strength
          
          const force = (dist - desiredDist) * k;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;

          if (source.id !== draggedNode?.id) { source.vx += fx; source.vy += fy; }
          if (target.id !== draggedNode?.id) { target.vx -= fx; target.vy -= fy; }
        });

        // Center gravity pulling towards canvas center
        const cx = dimensions.width / 2;
        const cy = dimensions.height / 2;
        nextNodes.forEach(node => {
          if (node.id === draggedNode?.id) return;
          
          node.vx += (cx - node.x) * 0.003;
          node.vy += (cy - node.y) * 0.003;
          
          node.x += node.vx;
          node.y += node.vy;
          
          // Apply bounds dampening
          node.x = Math.max(30, Math.min(dimensions.width - 30, node.x));
          node.y = Math.max(30, Math.min(dimensions.height - 30, node.y));
        });

        return nextNodes;
      });

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [nodes, links, draggedNode]);

  // Drag operations handlers
  const handleMouseDown = (node, e) => {
    setDraggedNode(node);
    setSelectedNode(node);
  };

  const handleMouseMove = (e) => {
    if (!draggedNode || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setNodes(prev => prev.map(n => n.id === draggedNode.id ? { ...n, x, y } : n));
  };

  const handleMouseUp = () => {
    setDraggedNode(null);
  };

  const handleResetLayout = () => {
    setNodes(prev => prev.map(n => ({
      ...n,
      x: Math.random() * 300 + 150,
      y: Math.random() * 200 + 100
    })));
  };

  const getNodeColor = (type) => {
    switch (type) {
      case 'technology': return '#00f0ff';
      case 'concept': return '#bd00ff';
      default: return '#00ffaa';
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in h-[calc(100vh-12rem)] overflow-hidden">
      {/* Title */}
      <div className="flex items-center justify-between pb-2 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center text-[#0284C7] shadow-sm">
            <GitBranch size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#181B21] tracking-tight">
              Knowledge Graph
            </h1>
            <p className="text-xs text-[#64748B] font-medium">Interactive SQLite network mapping personal concepts, technology dependencies, and preferences.</p>
          </div>
        </div>
        <button 
          onClick={handleResetLayout}
          className="px-3.5 py-2 rounded-xl bg-white border border-[#E8E2D6] text-xs font-bold text-[#181B21] shadow-sm hover:bg-[#FAF8F5] flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw size={12} className="text-[#64748B]" />
          <span>Reset Layout</span>
        </button>
      </div>

      {/* Main split: SVG canvas + details sidebar */}
      <div className="flex-1 flex gap-6 overflow-hidden">
        {/* SVG Canvas Board */}
        <div className="flex-1 light-card bg-[#FCFAF7] canvas-grid-dots rounded-2xl relative overflow-hidden flex items-center justify-center">
          <svg
            ref={svgRef}
            width="100%"
            height="100%"
            viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="w-full h-full select-none cursor-grab active:cursor-grabbing"
          >
            {/* Draw Links */}
            {links.map((link, idx) => {
              const source = nodes.find(n => n.id === link.source);
              const target = nodes.find(n => n.id === link.target);
              if (!source || !target) return null;
              const isLinkedToSelected = selectedNode && (selectedNode.id === source.id || selectedNode.id === target.id);
              return (
                <line
                  key={idx}
                  x1={source.x}
                  y1={source.y}
                  x2={target.x}
                  y2={target.y}
                  stroke={isLinkedToSelected ? '#FF6234' : '#E2D9CC'}
                  strokeWidth={isLinkedToSelected ? 2.5 : 1.5}
                  strokeDasharray={isLinkedToSelected ? '4 2' : 'none'}
                />
              );
            })}

            {/* Draw Nodes */}
            {nodes.map(node => {
              const isSelected = selectedNode?.id === node.id;
              const strokeColor = getNodeColor(node.type);
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onMouseDown={(e) => handleMouseDown(node, e)}
                  style={{ cursor: 'pointer' }}
                >
                  {/* Outer glowing halo on select */}
                  {isSelected && (
                    <circle r="24" fill="none" stroke="#FF6234" strokeWidth="2" strokeOpacity="0.3" className="animate-ping" />
                  )}
                  {/* Node Circle */}
                  <circle
                    r="16"
                    fill="#FFFFFF"
                    stroke={isSelected ? '#FF6234' : strokeColor}
                    strokeWidth={isSelected ? 3 : 2}
                    className="shadow-sm"
                  />
                  {/* Node Initial Label */}
                  <text
                    dy="4"
                    textAnchor="middle"
                    fill="#181B21"
                    fontSize="10px"
                    fontWeight="bold"
                  >
                    {node.label.substring(0, 2).toUpperCase()}
                  </text>
                  {/* Node Text Label */}
                  <text
                    y="28"
                    textAnchor="middle"
                    fill={isSelected ? '#FF6234' : '#181B21'}
                    fontSize="10px"
                    fontWeight={600}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* SVG Help hints */}
          <div className="absolute bottom-3 left-4 text-[11px] font-mono text-[#94A0B2] bg-white/80 px-2.5 py-1 rounded-lg border border-[#EAE3D6]">
            Drag nodes to organize • Select vertices to audit schemas
          </div>
        </div>

        {/* Node inspector panel side */}
        <div className="w-80 light-card p-5 flex flex-col gap-4">
          <h4 className="text-xs font-bold text-[#181B21] uppercase tracking-wider border-b border-[#EFEAE2] pb-3 flex items-center gap-2">
            <Info size={14} className="text-[#0284C7]" />
            Vertex Inspector
          </h4>

          {selectedNode ? (
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-bold text-[#181B21]">{selectedNode.label}</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#0284C7] capitalize">{selectedNode.type}</span>
              </div>
              <div className="text-xs text-[#525F75] leading-relaxed bg-[#FAF8F5] p-3 rounded-xl border border-[#EFEAE2]">
                {selectedNode.desc}
              </div>
              
              <div className="flex flex-col gap-1.5 mt-2 text-[10px] font-mono text-[#8C97A8]">
                <span>DATABASE: sqlite3</span>
                <span>TABLE: entities</span>
                <span>STRENGTH WEIGHT: 1.0</span>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-[#94A0B2] text-xs gap-2 py-10">
              <span>Select a node on the graph to audit SQLite details.</span>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
