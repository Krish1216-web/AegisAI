import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Plus,
  Trash2,
  Save,
  FolderOpen,
  Workflow,
  Activity,
  Lightbulb,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Map,
  CheckCircle2,
  Globe,
  Database,
  Server,
  Bot,
  Search,
  Zap,
  Cpu,
  ChevronDown,
  Square,
  Copy,
  Check,
  X,
  Link2
} from 'lucide-react';

const STORAGE_KEY = 'aegis_saved_workflows_v1';

const NODE_META = {
  Trigger: {
    badge: 'TRIGGER',
    defaultTitle: 'Webhook Trigger',
    defaultDesc: 'Start workflow from user prompt or event',
    badgeClass: 'bg-[#D1FAE5] text-[#059669]',
    dotColor: '#10B981',
    ringClass: 'border-[#10B981] ring-3 ring-emerald-100',
    iconBg: 'bg-[#D1FAE5]'
  },
  Planner: {
    badge: 'PLANNER',
    defaultTitle: 'Task Decomposition',
    defaultDesc: 'Break down user request into sub-tasks',
    badgeClass: 'bg-[#E0F2FE] text-[#0284C7]',
    dotColor: '#0284C7',
    ringClass: 'border-[#0284C7] ring-3 ring-sky-100',
    iconBg: 'bg-[#E0F2FE]'
  },
  Research: {
    badge: 'RESEARCH',
    defaultTitle: 'Knowledge Research',
    defaultDesc: 'Search docs and relevant context',
    badgeClass: 'bg-[#EDE9FE] text-[#7C3AED]',
    dotColor: '#7C3AED',
    ringClass: 'border-[#7C3AED] ring-3 ring-purple-100',
    iconBg: 'bg-[#EDE9FE]'
  },
  Memory: {
    badge: 'MEMORY',
    defaultTitle: 'Context Memory',
    defaultDesc: 'Store and attach workflow memory context',
    badgeClass: 'bg-[#FFE4E6] text-[#E11D48]',
    dotColor: '#E11D48',
    ringClass: 'border-[#E11D48] ring-3 ring-rose-100',
    iconBg: 'bg-[#FFE4E6]'
  },
  'GitHub MCP': {
    badge: 'GITHUB MCP',
    defaultTitle: 'Workspace Inspector',
    defaultDesc: 'Analyze repository files and API endpoints',
    badgeClass: 'bg-slate-100 text-slate-800',
    dotColor: '#334155',
    ringClass: 'border-slate-800 ring-3 ring-slate-200',
    iconBg: 'bg-slate-200'
  },
  'Browser MCP': {
    badge: 'BROWSER MCP',
    defaultTitle: 'Web Context',
    defaultDesc: 'Fetch and summarize target information',
    badgeClass: 'bg-[#E0F2FE] text-[#0284C7]',
    dotColor: '#0EA5E9',
    ringClass: 'border-[#0EA5E9] ring-3 ring-sky-100',
    iconBg: 'bg-[#E0F2FE]'
  },
  'Database MCP': {
    badge: 'DB MCP',
    defaultTitle: 'Service & DB Probe',
    defaultDesc: 'Inspect PostgreSQL, Redis, and AI engine health',
    badgeClass: 'bg-[#FEF3C7] text-[#D97706]',
    dotColor: '#D97706',
    ringClass: 'border-[#D97706] ring-3 ring-amber-100',
    iconBg: 'bg-[#FEF3C7]'
  },
  Executor: {
    badge: 'EXECUTOR',
    defaultTitle: 'Report Generator',
    defaultDesc: 'Synthesize upstream outputs into final report',
    badgeClass: 'bg-[#FFEDD5] text-[#EA580C]',
    dotColor: '#FF6234',
    ringClass: 'border-[#FF6234] ring-3 ring-orange-100',
    iconBg: 'bg-[#FFEDD5]'
  }
};

const PALETTE_ITEMS = [
  { type: 'Trigger', icon: <Zap size={15} className="text-[#059669]" /> },
  { type: 'Planner', icon: <Bot size={15} className="text-[#0284C7]" /> },
  { type: 'Research', icon: <Search size={15} className="text-[#7C3AED]" /> },
  { type: 'Memory', icon: <Database size={15} className="text-[#E11D48]" /> },
  { type: 'GitHub MCP', icon: <Server size={15} className="text-[#181B21]" /> },
  { type: 'Browser MCP', icon: <Globe size={15} className="text-[#0EA5E9]" /> },
  { type: 'Database MCP', icon: <Database size={15} className="text-[#D97706]" /> },
  { type: 'Executor', icon: <Cpu size={15} className="text-[#EA580C]" /> }
];

const DEFAULT_NODES = [
  { id: 'n1', type: 'Trigger', title: 'Webhook Trigger', description: 'Start workflow from user query or event', x: 30, y: 135, prompt: '' },
  { id: 'n2', type: 'Planner', title: 'Task Decomposition', description: 'Break down user request into sub-tasks', x: 245, y: 135, prompt: '' },
  { id: 'n3', type: 'Research', title: 'Knowledge Research', description: 'Gather relevant context and documentation', x: 475, y: 55, prompt: '' },
  { id: 'n4', type: 'GitHub MCP', title: 'Workspace Inspector', description: 'Analyze project structure and status', x: 475, y: 215, prompt: '' },
  { id: 'n5', type: 'Executor', title: 'Report Generator', description: 'Synthesize findings and generate final report', x: 700, y: 135, prompt: '' }
];

const DEFAULT_EDGES = [
  { id: 'e1', source: 'n1', target: 'n2' },
  { id: 'e2', source: 'n2', target: 'n3' },
  { id: 'e3', source: 'n2', target: 'n4' },
  { id: 'e4', source: 'n3', target: 'n5' },
  { id: 'e5', source: 'n4', target: 'n5' }
];

const LOG_TAG_COLORS = {
  INFO: 'bg-slate-100 text-slate-700 border-slate-200',
  TRIGGER: 'bg-[#D1FAE5] text-[#059669] border-[#A7F3D0]',
  PLANNER: 'bg-[#E0F2FE] text-[#0284C7] border-[#BAE6FD]',
  RESEARCH: 'bg-[#EDE9FE] text-[#7C3AED] border-[#DDD6FE]',
  GITHUB: 'bg-slate-100 text-slate-800 border-slate-300',
  'DB MCP': 'bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]',
  MEMORY: 'bg-[#FFE4E6] text-[#E11D48] border-[#FECDD3]',
  EXECUTOR: 'bg-[#FFEDD5] text-[#EA580C] border-[#FED7AA]',
  SUCCESS: 'bg-[#D1FAE5] text-[#059669] border-[#A7F3D0]',
  WARN: 'bg-[#FEF3C7] text-[#D97706] border-[#FDE68A]',
  ERROR: 'bg-rose-50 text-rose-600 border-rose-200'
};

const NODE_WIDTH = 176;
const NODE_HEIGHT = 96;

function renderMarkdownText(text) {
  if (!text) return null;
  const blocks = text.split(/(```[\s\S]*?```)/g);
  return blocks.map((block, idx) => {
    if (block.startsWith('```') && block.endsWith('```')) {
      const lines = block.slice(3, -3).split('\n');
      const code = lines.length > 1 && /^[a-zA-Z0-9_-]+$/.test(lines[0].trim()) ? lines.slice(1).join('\n') : lines.join('\n');
      return (
        <pre key={idx} className="my-2 p-3 rounded-xl bg-[#181B21] text-[#F1F5F9] font-mono text-[11px] overflow-x-auto whitespace-pre">
          {code}
        </pre>
      );
    }
    const parts = block.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <span key={idx} className="whitespace-pre-wrap break-words">
        {parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) return <strong key={pIdx} className="font-bold">{part.slice(2, -2)}</strong>;
          if (part.startsWith('`') && part.endsWith('`')) return <code key={pIdx} className="px-1.5 py-0.5 rounded bg-[#EFEAE2] text-[#181B21] font-mono text-[11px]">{part.slice(1, -1)}</code>;
          return <React.Fragment key={pIdx}>{part}</React.Fragment>;
        })}
      </span>
    );
  });
}

async function apiFetch(path, options = {}, expectStream = false) {
  const urls = [path, `http://127.0.0.1:8000${path}`];
  let lastErr;
  for (const url of urls) {
    try {
      const res = await fetch(url, options);
      const ct = res.headers.get('content-type') || '';
      const valid = expectStream
        ? ct.includes('text/event-stream') || ct.includes('application/json')
        : ct.includes('application/json');
      if (url === path && !valid) continue;
      return res;
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Backend unavailable');
}

export default function UserWorkflows({ triggerNotification }) {
  const [workflowId, setWorkflowId] = useState(null);
  const [workflowName, setWorkflowName] = useState('Multi-Agent Research & Report');
  const [workflowPrompt, setWorkflowPrompt] = useState('Analyze AegisAI architecture and summarize system readiness');
  const [nodes, setNodes] = useState(DEFAULT_NODES);
  const [edges, setEdges] = useState(DEFAULT_EDGES);

  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [connectingFromId, setConnectingFromId] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [showGrid, setShowGrid] = useState(true);

  const [isRunning, setIsRunning] = useState(false);
  const [activeNodeId, setActiveNodeId] = useState(null);
  const [completedNodeIds, setCompletedNodeIds] = useState([]);
  const [finalOutput, setFinalOutput] = useState('');
  const [copiedOutput, setCopiedOutput] = useState(false);

  const [autoScroll, setAutoScroll] = useState(true);
  const [logs, setLogs] = useState([
    { time: '--:--:--', tag: 'INFO', text: 'Workflow builder ready. Edit nodes, enter a prompt, and click Run Workflow.' }
  ]);

  const [showSaveModal, setShowSaveModal] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftDesc, setDraftDesc] = useState('');
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [savedList, setSavedList] = useState({ templates: [], saved: [] });

  const canvasRef = useRef(null);
  const logsEndRef = useRef(null);
  const dragStateRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [logs, autoScroll]);

  useEffect(() => {
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, []);

  const appendLog = (tag, text) => {
    const time = new Date().toTimeString().split(' ')[0];
    setLogs((prev) => [...prev, { time, tag, text }]);
  };

  const addNodeToCanvas = (type, dropX = null, dropY = null) => {
    const meta = NODE_META[type] || NODE_META.Executor;
    const newId = `n_${Date.now().toString(36)}`;
    const lastNode = nodes[nodes.length - 1];
    const x = dropX !== null ? Math.max(16, Math.min(740, dropX)) : lastNode ? Math.min(720, lastNode.x + 195) : 40;
    const y = dropY !== null ? Math.max(16, Math.min(265, dropY)) : lastNode ? lastNode.y : 135;

    const newNode = {
      id: newId,
      type,
      title: meta.defaultTitle,
      description: meta.defaultDesc,
      x: Math.round(x),
      y: Math.round(y),
      prompt: ''
    };

    setNodes((prev) => [...prev, newNode]);
    if (lastNode && dropX === null) {
      setEdges((prev) => [...prev, { id: `e_${Date.now().toString(36)}`, source: lastNode.id, target: newId }]);
    }
    setSelectedNodeId(newId);
    appendLog('INFO', `Added ${meta.defaultTitle} (${type}) node to canvas.`);
    triggerNotification?.('Node Added', `Added ${meta.defaultTitle} to workflow canvas.`);
  };

  const handleCanvasDrop = (e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/aegis-node');
    if (!type || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / zoom - NODE_WIDTH / 2;
    const y = (e.clientY - rect.top) / zoom - NODE_HEIGHT / 2;
    addNodeToCanvas(type, x, y);
  };

  const handleNodeMouseDown = (e, node) => {
    if (e.target.closest('[data-port]')) return;
    e.stopPropagation();
    setSelectedNodeId(node.id);
    dragStateRef.current = {
      id: node.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: node.x,
      origY: node.y
    };
  };

  const handleCanvasMouseMove = (e) => {
    if (!dragStateRef.current) return;
    const { id, startX, startY, origX, origY } = dragStateRef.current;
    const dx = (e.clientX - startX) / zoom;
    const dy = (e.clientY - startY) / zoom;
    const nextX = Math.max(10, Math.min(760, Math.round(origX + dx)));
    const nextY = Math.max(10, Math.min(275, Math.round(origY + dy)));
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, x: nextX, y: nextY } : n)));
  };

  const handleCanvasMouseUp = () => {
    dragStateRef.current = null;
  };

  const handleOutputPortClick = (e, nodeId) => {
    e.stopPropagation();
    setConnectingFromId((prev) => (prev === nodeId ? null : nodeId));
  };

  const handleInputPortClick = (e, targetId) => {
    e.stopPropagation();
    if (!connectingFromId || connectingFromId === targetId) {
      setConnectingFromId(null);
      return;
    }
    const exists = edges.some((ed) => ed.source === connectingFromId && ed.target === targetId);
    if (!exists) {
      setEdges((prev) => [...prev, { id: `e_${Date.now().toString(36)}`, source: connectingFromId, target: targetId }]);
      appendLog('INFO', 'Connected workflow nodes.');
    }
    setConnectingFromId(null);
  };

  const removeEdge = (edgeId) => {
    setEdges((prev) => prev.filter((e) => e.id !== edgeId));
  };

  const deleteSelectedNode = () => {
    if (!selectedNodeId) return;
    setNodes((prev) => prev.filter((n) => n.id !== selectedNodeId));
    setEdges((prev) => prev.filter((e) => e.source !== selectedNodeId && e.target !== selectedNodeId));
    setSelectedNodeId(null);
    appendLog('INFO', 'Removed selected node from canvas.');
  };

  const updateSelectedNode = (patch) => {
    if (!selectedNodeId) return;
    setNodes((prev) => prev.map((n) => (n.id === selectedNodeId ? { ...n, ...patch } : n)));
  };

  const handleClear = () => {
    if (abortRef.current) abortRef.current.abort();
    setIsRunning(false);
    setActiveNodeId(null);
    setCompletedNodeIds([]);
    setNodes([]);
    setEdges([]);
    setSelectedNodeId(null);
    setConnectingFromId(null);
    setFinalOutput('');
    setLogs([{ time: new Date().toTimeString().split(' ')[0], tag: 'INFO', text: 'Canvas cleared. Click or drag nodes from the palette to build a workflow.' }]);
    triggerNotification?.('Canvas Cleared', 'All workflow nodes and edges removed.');
  };

  const openSaveModal = () => {
    setDraftName(workflowName);
    setDraftDesc(`${nodes.length} nodes, ${edges.length} connections`);
    setShowSaveModal(true);
  };

  const handleConfirmSave = async (e) => {
    e.preventDefault();
    if (!draftName.trim()) return;
    const payload = {
      id: workflowId,
      name: draftName.trim(),
      description: draftDesc.trim(),
      nodes,
      edges
    };
    try {
      const res = await apiFetch('/api/v1/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Save failed');
      const saved = await res.json();
      setWorkflowId(saved.id);
      setWorkflowName(saved.name);
      setShowSaveModal(false);
      appendLog('SUCCESS', `Saved workflow "${saved.name}" (${saved.id}).`);
      triggerNotification?.('Workflow Saved', `Saved "${saved.name}" to backend.`);
    } catch {
      const localId = workflowId || `local-${Date.now()}`;
      const localRecord = { ...payload, id: localId, updated_at: new Date().toLocaleTimeString() };
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]').filter((w) => w.id !== localId);
      localStorage.setItem(STORAGE_KEY, JSON.stringify([localRecord, ...existing]));
      setWorkflowId(localId);
      setWorkflowName(localRecord.name);
      setShowSaveModal(false);
      triggerNotification?.('Saved Locally', `Saved "${localRecord.name}" in browser storage.`);
    }
  };

  const openLoadModal = async () => {
    setShowLoadModal(true);
    try {
      const res = await apiFetch('/api/v1/workflows');
      if (!res.ok) throw new Error('Load failed');
      const data = await res.json();
      setSavedList({ templates: data.templates || [], saved: data.saved || [] });
    } catch {
      const localSaved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      setSavedList({
        templates: [{ id: 'tpl-default', name: 'Multi-Agent Research & Report', description: 'Built-in 5-node default', nodes: DEFAULT_NODES, edges: DEFAULT_EDGES }],
        saved: localSaved
      });
    }
  };

  const applyWorkflow = (wf) => {
    setWorkflowId(wf.is_template ? null : wf.id);
    setWorkflowName(wf.name);
    setNodes(wf.nodes || []);
    setEdges(wf.edges || []);
    setSelectedNodeId(null);
    setCompletedNodeIds([]);
    setActiveNodeId(null);
    setFinalOutput('');
    setShowLoadModal(false);
    appendLog('INFO', `Loaded workflow "${wf.name}" (${(wf.nodes || []).length} nodes).`);
    triggerNotification?.('Workflow Loaded', `Loaded "${wf.name}".`);
  };

  const deleteSavedWorkflow = async (id) => {
    try {
      await apiFetch(`/api/v1/workflows/${id}`, { method: 'DELETE' });
    } catch {
      // ignore offline
    }
    setSavedList((prev) => ({ ...prev, saved: prev.saved.filter((w) => w.id !== id) }));
  };

  const handleStop = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsRunning(false);
    setActiveNodeId(null);
    appendLog('WARN', 'Workflow execution stopped by user.');
    triggerNotification?.('Workflow Stopped', 'Execution halted.');
  };

  const handleRun = async () => {
    if (isRunning) return;
    if (nodes.length === 0) {
      triggerNotification?.('Empty Canvas', 'Add at least one node from the palette before running.');
      return;
    }
    if (!workflowPrompt.trim()) {
      triggerNotification?.('Prompt Required', 'Enter a workflow task/prompt before running.');
      return;
    }

    setIsRunning(true);
    setActiveNodeId(null);
    setCompletedNodeIds([]);
    setFinalOutput('');
    setLogs([]);

    const controller = new AbortController();
    abortRef.current = controller;

    triggerNotification?.('Workflow Running', `Executing "${workflowName}"...`);

    try {
      const res = await apiFetch(
        '/api/v1/workflows/run/stream',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            name: workflowName,
            prompt: workflowPrompt.trim(),
            nodes,
            edges,
            provider: 'auto'
          })
        },
        true
      );

      if (!res.ok || !res.body) {
        const msg = await res.text();
        throw new Error(`HTTP ${res.status}: ${msg}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      const processFrame = (frame) => {
        if (!frame.trim()) return;
        let ev = 'message';
        let dataStr = '';
        for (const line of frame.split('\n')) {
          if (line.startsWith('event:')) ev = line.slice(6).trim();
          else if (line.startsWith('data:')) dataStr += line.slice(5).trim();
        }
        if (!dataStr) return;
        let data;
        try {
          data = JSON.parse(dataStr);
        } catch {
          return;
        }

        if (ev === 'log') {
          setLogs((prev) => [...prev, data]);
        } else if (ev === 'node_start') {
          setActiveNodeId(data.node_id);
        } else if (ev === 'node_done') {
          setCompletedNodeIds((prev) => (prev.includes(data.node_id) ? prev : [...prev, data.node_id]));
        } else if (ev === 'done') {
          setFinalOutput(data.final_output || '');
          triggerNotification?.('Workflow Completed', `Finished in ${data.total_ms}ms.`);
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
        const frames = buffer.split('\n\n');
        buffer = frames.pop() || '';
        frames.forEach(processFrame);
      }
      if (buffer.trim()) processFrame(buffer);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        appendLog('ERROR', `Workflow failed: ${err.message}`);
        triggerNotification?.('Workflow Error', err.message);
      }
    } finally {
      setIsRunning(false);
      setActiveNodeId(null);
      abortRef.current = null;
    }
  };

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;
  const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n]));

  return (
    <div className="flex flex-col gap-5 animate-fade-in pb-12">

      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center text-[#0284C7] shadow-sm">
            <Workflow size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#181B21] tracking-tight">
              Multi-Agent Workflow Builder
            </h1>
            <p className="text-xs text-[#64748B] font-medium">
              Active: <strong className="text-[#181B21]">{workflowName}</strong> ({nodes.length} nodes, {edges.length} links)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openSaveModal}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#E8E2D6] text-xs font-bold text-[#181B21] shadow-sm hover:bg-[#FAF8F5] flex items-center gap-1.5 cursor-pointer"
          >
            <Save size={14} className="text-[#64748B]" />
            <span>Save</span>
          </button>
          <button
            type="button"
            onClick={openLoadModal}
            className="px-3.5 py-2 rounded-xl bg-white border border-[#E8E2D6] text-xs font-bold text-[#181B21] shadow-sm hover:bg-[#FAF8F5] flex items-center gap-1.5 cursor-pointer"
          >
            <FolderOpen size={14} className="text-[#64748B]" />
            <span>Load</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-3.5 py-2 rounded-xl bg-white border border-rose-200 text-xs font-bold text-rose-600 shadow-sm hover:bg-rose-50 flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 size={14} />
            <span>Clear</span>
          </button>
          {isRunning ? (
            <button
              type="button"
              onClick={handleStop}
              className="px-4 py-2 rounded-xl bg-[#181B21] hover:bg-[#333C4A] text-white text-xs font-bold shadow-md flex items-center gap-2 transition-all cursor-pointer"
            >
              <Square size={13} fill="currentColor" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRun}
              className="px-4 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold shadow-md shadow-emerald-500/20 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Play size={14} fill="currentColor" />
              <span>Run Workflow</span>
            </button>
          )}
        </div>
      </div>

      {/* Workflow Input Prompt Bar */}
      <div className="light-card p-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#B45309] shrink-0">
          <Lightbulb size={15} className="text-[#F59E0B]" />
          <span>Workflow Input:</span>
        </div>
        <input
          type="text"
          value={workflowPrompt}
          onChange={(e) => setWorkflowPrompt(e.target.value)}
          placeholder="Enter task or prompt for this workflow pipeline..."
          className="flex-1 bg-[#FAF8F5] border border-[#E8E2D6] rounded-xl px-3.5 py-2 text-xs sm:text-sm text-[#181B21] outline-none focus:border-[#FF6234]"
        />
      </div>

      {/* Main Builder Grid: Node Palette on Left, Interactive Canvas on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* Node Palette (Left Column) */}
        <div className="lg:col-span-1 light-card p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3 mb-1">
            <h3 className="text-xs font-bold text-[#181B21] uppercase tracking-wider flex items-center gap-2">
              <Zap size={14} className="text-[#FF6234]" />
              Node Palette
            </h3>
            <ChevronDown size={14} className="text-[#94A3B8]" />
          </div>
          <p className="text-[11px] text-[#64748B]">Click or drag a node onto the canvas.</p>

          <div className="flex flex-col gap-2">
            {PALETTE_ITEMS.map((item) => {
              const meta = NODE_META[item.type];
              return (
                <button
                  key={item.type}
                  type="button"
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('application/aegis-node', item.type)}
                  onClick={() => addNodeToCanvas(item.type)}
                  className="p-3 rounded-xl bg-[#FAF8F5] border border-[#ECE6DC] hover:border-[#FFD7C5] hover:bg-white flex items-center justify-between transition-all cursor-pointer group shadow-2xs text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg ${meta.iconBg} flex items-center justify-center`}>
                      {item.icon}
                    </div>
                    <span className="text-xs font-bold text-[#181B21]">{item.type}</span>
                  </div>
                  <Plus size={14} className="text-[#94A3B8] group-hover:text-[#FF6234]" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Workflow Interactive Canvas (Right 3 Columns) */}
        <div className="lg:col-span-3 light-card overflow-hidden flex flex-col">
          {/* Canvas Top Bar */}
          <div className="p-4 border-b border-[#EFEAE2] bg-[#FAF8F5] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Workflow size={16} className="text-[#0284C7]" />
              <span className="text-xs font-bold text-[#181B21]">Workflow Canvas</span>
              {connectingFromId && (
                <span className="ml-2 px-2.5 py-0.5 rounded-full bg-[#FFF1EB] border border-[#FED7AA] text-[10px] font-bold text-[#EA580C] flex items-center gap-1">
                  <Link2 size={11} />
                  Click target node&apos;s left port to connect (or click canvas to cancel)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center bg-white border border-[#E8E2D6] rounded-xl px-2 py-1 text-xs font-bold text-[#64748B]">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(2)))}
                  className="px-1.5 hover:text-[#181B21] cursor-pointer"
                  title="Zoom out"
                >
                  <ZoomOut size={13} />
                </button>
                <span className="px-2 border-x border-[#ECE6DC]">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(2)))}
                  className="px-1.5 hover:text-[#181B21] cursor-pointer"
                  title="Zoom in"
                >
                  <ZoomIn size={13} />
                </button>
              </div>
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="p-1.5 bg-white border border-[#E8E2D6] rounded-xl text-[#64748B] hover:text-[#181B21] cursor-pointer"
                title="Reset zoom"
              >
                <Maximize2 size={13} />
              </button>
              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className={`p-1.5 border rounded-xl cursor-pointer ${showGrid ? 'bg-[#E0F2FE] border-[#BAE6FD] text-[#0284C7]' : 'bg-white border-[#E8E2D6] text-[#64748B]'}`}
                title="Toggle canvas grid"
              >
                <Map size={13} />
              </button>
            </div>
          </div>

          {/* Interactive Canvas */}
          <div
            ref={canvasRef}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleCanvasDrop}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onMouseLeave={handleCanvasMouseUp}
            onClick={() => {
              setSelectedNodeId(null);
              setConnectingFromId(null);
            }}
            className={`relative h-[380px] ${showGrid ? 'canvas-grid-dots' : ''} bg-[#FCFAF7] overflow-auto select-none`}
          >
            <div
              className="relative min-w-[920px] min-h-[370px] origin-top-left"
              style={{ transform: `scale(${zoom})` }}
            >
              {/* Dynamic SVG Bezier Edges */}
              <svg className="absolute inset-0 w-full h-full z-0 pointer-events-none">
                {edges.map((edge) => {
                  const src = nodeById[edge.source];
                  const tgt = nodeById[edge.target];
                  if (!src || !tgt) return null;

                  const x1 = src.x + NODE_WIDTH;
                  const y1 = src.y + NODE_HEIGHT / 2;
                  const x2 = tgt.x;
                  const y2 = tgt.y + NODE_HEIGHT / 2;
                  const dx = Math.max(45, Math.abs(x2 - x1) * 0.5);
                  const pathD = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

                  const isActiveEdge = activeNodeId === tgt.id || activeNodeId === src.id;
                  const isDoneEdge = completedNodeIds.includes(src.id) && completedNodeIds.includes(tgt.id);
                  const strokeColor = isActiveEdge ? '#FF6234' : isDoneEdge ? '#10B981' : '#94A3B8';

                  return (
                    <g key={edge.id} className="pointer-events-auto cursor-pointer" onClick={(e) => { e.stopPropagation(); removeEdge(edge.id); }}>
                      <path d={pathD} fill="none" stroke="transparent" strokeWidth="14" />
                      <path
                        d={pathD}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="2.5"
                        strokeDasharray={isActiveEdge ? '6 4' : 'none'}
                      />
                    </g>
                  );
                })}
              </svg>

              {nodes.length === 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-[#64748B] pointer-events-none">
                  <Workflow size={32} className="text-[#CBD5E1] mb-2" />
                  <p className="text-xs font-bold">Canvas is empty</p>
                  <p className="text-[11px]">Click or drag nodes from the Node Palette, or click Load to restore a template.</p>
                </div>
              )}

              {/* Nodes */}
              {nodes.map((node) => {
                const meta = NODE_META[node.type] || NODE_META.Executor;
                const isActive = activeNodeId === node.id;
                const isDone = completedNodeIds.includes(node.id);
                const isSelected = selectedNodeId === node.id;

                return (
                  <div
                    key={node.id}
                    onMouseDown={(e) => handleNodeMouseDown(e, node)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedNodeId(node.id);
                    }}
                    style={{ left: `${node.x}px`, top: `${node.y}px`, width: `${NODE_WIDTH}px`, minHeight: `${NODE_HEIGHT}px` }}
                    className={`absolute z-10 p-3 rounded-2xl bg-white border shadow-sm flex flex-col justify-between gap-1.5 cursor-grab active:cursor-grabbing transition-shadow ${
                      isActive
                        ? meta.ringClass
                        : isSelected
                        ? 'border-[#FF6234] ring-2 ring-[#FFE5D8]'
                        : isDone
                        ? 'border-[#10B981]'
                        : 'border-[#ECE6DC] hover:border-[#D9D2C6]'
                    }`}
                  >
                    {/* Left Input Port */}
                    <button
                      type="button"
                      data-port="in"
                      onClick={(e) => handleInputPortClick(e, node.id)}
                      title="Input port (click to finish connection)"
                      style={{ backgroundColor: meta.dotColor }}
                      className={`w-3 h-3 rounded-full absolute -left-1.5 top-1/2 -translate-y-1/2 border-2 border-white shadow-xs cursor-crosshair transition-transform ${
                        connectingFromId && connectingFromId !== node.id ? 'scale-125 ring-2 ring-[#FF6234]' : ''
                      }`}
                    />

                    <div className="flex items-center justify-between gap-1">
                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-md ${meta.badgeClass}`}>
                        {meta.badge}
                      </span>
                      {isDone ? (
                        <CheckCircle2 size={14} className="text-[#10B981]" />
                      ) : isActive ? (
                        <span className="w-2 h-2 rounded-full bg-[#FF6234] animate-ping" />
                      ) : null}
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-[#181B21] truncate">{node.title}</h4>
                      <p className="text-[10px] text-[#64748B] mt-0.5 line-clamp-2 leading-snug">{node.description}</p>
                    </div>

                    {/* Right Output Port */}
                    <button
                      type="button"
                      data-port="out"
                      onClick={(e) => handleOutputPortClick(e, node.id)}
                      title="Output port (click to start connection)"
                      style={{ backgroundColor: meta.dotColor }}
                      className={`w-3 h-3 rounded-full absolute -right-1.5 top-1/2 -translate-y-1/2 border-2 border-white shadow-xs cursor-crosshair transition-transform ${
                        connectingFromId === node.id ? 'scale-125 ring-2 ring-[#FF6234]' : ''
                      }`}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Node Inspector Bar */}
          {selectedNode && (
            <div className="p-3.5 border-t border-[#EFEAE2] bg-[#FAF8F5] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <span className="text-[11px] font-extrabold text-[#181B21] uppercase shrink-0">
                Edit {selectedNode.type}:
              </span>
              <input
                type="text"
                value={selectedNode.title}
                onChange={(e) => updateSelectedNode({ title: e.target.value })}
                placeholder="Node title"
                className="bg-white border border-[#E8E2D6] rounded-xl px-3 py-1.5 text-xs text-[#181B21] outline-none focus:border-[#FF6234] sm:w-44"
              />
              <input
                type="text"
                value={selectedNode.prompt || ''}
                onChange={(e) => updateSelectedNode({ prompt: e.target.value })}
                placeholder="Optional custom instruction for this node..."
                className="flex-1 bg-white border border-[#E8E2D6] rounded-xl px-3 py-1.5 text-xs text-[#181B21] outline-none focus:border-[#FF6234]"
              />
              <button
                type="button"
                onClick={deleteSelectedNode}
                className="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-600 text-xs font-bold hover:bg-rose-50 flex items-center justify-center gap-1 cursor-pointer shrink-0"
              >
                <Trash2 size={12} />
                <span>Delete Node</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Workflow Output Report (shown when workflow finishes) */}
      {finalOutput && (
        <div className="light-card p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3">
            <h3 className="text-xs font-bold text-[#181B21] uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 size={15} className="text-[#10B981]" />
              Workflow Output Report
            </h3>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(finalOutput);
                setCopiedOutput(true);
                setTimeout(() => setCopiedOutput(false), 1500);
              }}
              className="px-3 py-1 rounded-xl bg-[#FAF8F5] border border-[#E8E2D6] text-[11px] font-bold text-[#181B21] flex items-center gap-1.5 cursor-pointer"
            >
              {copiedOutput ? <Check size={12} className="text-[#10B981]" /> : <Copy size={12} />}
              <span>{copiedOutput ? 'Copied' : 'Copy Output'}</span>
            </button>
          </div>
          <div className="text-xs sm:text-sm text-[#181B21] leading-relaxed select-text bg-[#FAF8F5] border border-[#EFEAE2] rounded-xl p-4">
            {renderMarkdownText(finalOutput)}
          </div>
        </div>
      )}

      {/* Bottom Panel: Live Execution Logs */}
      <div className="light-card p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3">
          <div className="flex items-center gap-3">
            <h3 className="text-xs font-bold text-[#181B21] uppercase tracking-wider flex items-center gap-2">
              <Activity size={14} className="text-[#FF6234]" />
              Execution Logs
            </h3>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold flex items-center gap-1 ${isRunning ? 'bg-[#FFF1EB] text-[#FF6234]' : 'bg-[#E8F8F2] text-[#059669]'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-[#FF6234] animate-ping' : 'bg-[#10B981] animate-pulse'}`}></span>
              {isRunning ? 'Running' : 'Live'}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold text-[#64748B]">
            <button
              type="button"
              onClick={() => setLogs([])}
              className="hover:text-rose-600 transition-colors cursor-pointer flex items-center gap-1 text-[11px]"
            >
              <Trash2 size={12} />
              Clear Logs
            </button>
            <label className="flex items-center gap-2 cursor-pointer">
              <span className="text-[11px]">Auto Scroll</span>
              <input
                type="checkbox"
                checked={autoScroll}
                onChange={(e) => setAutoScroll(e.target.checked)}
                className="rounded accent-[#FF6234] cursor-pointer"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-col gap-2 font-mono text-[11px] max-h-52 overflow-y-auto">
          {logs.length === 0 ? (
            <span className="text-[#94A3B8]">No logs yet. Click Run Workflow to execute the pipeline.</span>
          ) : (
            logs.map((log, idx) => (
              <div key={idx} className="flex items-start gap-2.5 py-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] mt-1.5 shrink-0"></span>
                <span className="text-[#94A0B2] shrink-0">[{log.time}]</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border shrink-0 ${LOG_TAG_COLORS[log.tag] || LOG_TAG_COLORS.INFO}`}>
                  {log.tag}
                </span>
                <span className="text-[#181B21] font-medium break-words">{log.text}</span>
              </div>
            ))
          )}
          <div ref={logsEndRef} />
        </div>
      </div>

      {/* Save Workflow Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleConfirmSave} className="w-full max-w-md bg-white border border-[#E6DFD4] rounded-2xl shadow-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3">
              <h3 className="text-sm font-extrabold text-[#181B21]">Save Workflow</h3>
              <button type="button" onClick={() => setShowSaveModal(false)} className="text-[#64748B] hover:text-[#181B21] cursor-pointer">
                <X size={16} />
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#181B21]">Workflow Name</label>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                required
                className="bg-[#FAF8F5] border border-[#EAE3D6] rounded-xl px-3 py-2 text-xs text-[#181B21] outline-none focus:border-[#FF6234]"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#181B21]">Description</label>
              <input
                type="text"
                value={draftDesc}
                onChange={(e) => setDraftDesc(e.target.value)}
                className="bg-[#FAF8F5] border border-[#EAE3D6] rounded-xl px-3 py-2 text-xs text-[#181B21] outline-none focus:border-[#FF6234]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowSaveModal(false)} className="px-4 py-2 rounded-xl border border-[#EAE3D6] text-xs font-bold text-[#64748B] cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl btn-primary-coral text-xs font-bold cursor-pointer">
                Save Workflow
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Load Workflow Modal */}
      {showLoadModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white border border-[#E6DFD4] rounded-2xl shadow-2xl p-6 flex flex-col gap-4 max-h-[80vh]">
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3">
              <h3 className="text-sm font-extrabold text-[#181B21]">Load Workflow or Template</h3>
              <button type="button" onClick={() => setShowLoadModal(false)} className="text-[#64748B] hover:text-[#181B21] cursor-pointer">
                <X size={16} />
              </button>
            </div>

            <div className="overflow-y-auto flex flex-col gap-4 pr-1">
              {savedList.saved.length > 0 && (
                <div className="flex flex-col gap-2">
                  <span className="text-[11px] font-extrabold text-[#64748B] uppercase">Saved Workflows</span>
                  {savedList.saved.map((wf) => (
                    <div key={wf.id} className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8E2D6] flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#181B21]">{wf.name}</p>
                        <p className="text-[11px] text-[#64748B]">{wf.description || `${wf.nodes?.length || 0} nodes`} • {wf.updated_at}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => applyWorkflow(wf)} className="px-3 py-1.5 rounded-lg bg-[#10B981] text-white text-[11px] font-bold cursor-pointer">
                          Load
                        </button>
                        <button type="button" onClick={() => deleteSavedWorkflow(wf.id)} className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer">
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-2">
                <span className="text-[11px] font-extrabold text-[#64748B] uppercase">Built-in Templates</span>
                {savedList.templates.map((wf) => (
                  <div key={wf.id} className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E8E2D6] flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[#181B21]">{wf.name}</p>
                      <p className="text-[11px] text-[#64748B]">{wf.description}</p>
                    </div>
                    <button type="button" onClick={() => applyWorkflow(wf)} className="px-3 py-1.5 rounded-lg bg-[#0284C7] text-white text-[11px] font-bold cursor-pointer">
                      Use Template
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
