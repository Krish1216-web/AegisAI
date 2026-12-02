import React, { useState } from 'react';
import { 
  Play, 
  Plus, 
  Trash2, 
  Save, 
  FolderOpen, 
  Workflow, 
  Sparkles, 
  Activity, 
  Settings, 
  Lightbulb, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Map, 
  RotateCcw, 
  CheckCircle2, 
  Globe, 
  Database, 
  Server, 
  Bot, 
  Search, 
  Zap, 
  Cpu, 
  Share2, 
  ChevronDown 
} from 'lucide-react';

export default function UserWorkflows({ triggerNotification }) {
  const [isRunning, setIsRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [autoScroll, setAutoScroll] = useState(true);

  const [logs, setLogs] = useState([
    { time: '10:24:15', tag: 'INFO', color: 'bg-slate-100 text-slate-700 border-slate-200', text: 'Workflow initialized' },
    { time: '10:24:17', tag: 'TRIGGER', color: 'bg-[#D1FAE5] text-[#059669] border-[#A7F3D0]', text: 'Webhook event received: { "type": "user_query" }' },
    { time: '10:24:18', tag: 'PLANNER', color: 'bg-[#E0F2FE] text-[#0284C7] border-[#BAE6FD]', text: 'Decomposing task into 3 sub-tasks...' },
    { time: '10:24:20', tag: 'RESEARCH', color: 'bg-[#EDE9FE] text-[#7C3AED] border-[#DDD6FE]', text: 'Searching web for relevant information...' },
    { time: '10:24:26', tag: 'GITHUB', color: 'bg-slate-100 text-slate-800 border-slate-300', text: 'Analyzing repository and pull requests...' },
    { time: '10:24:32', tag: 'EXECUTOR', color: 'bg-[#FFEDD5] text-[#EA580C] border-[#FED7AA]', text: 'Generating final report...' },
    { time: '10:24:35', tag: 'SUCCESS', color: 'bg-[#D1FAE5] text-[#059669] border-[#A7F3D0]', text: 'Workflow completed successfully!' }
  ]);

  const paletteItems = [
    { type: 'Trigger', icon: <Zap size={15} className="text-[#059669]" />, bg: 'bg-[#D1FAE5]' },
    { type: 'Planner', icon: <Bot size={15} className="text-[#0284C7]" />, bg: 'bg-[#E0F2FE]' },
    { type: 'Research', icon: <Search size={15} className="text-[#7C3AED]" />, bg: 'bg-[#EDE9FE]' },
    { type: 'Memory', icon: <Database size={15} className="text-[#E11D48]" />, bg: 'bg-[#FFE4E6]' },
    { type: 'GitHub MCP', icon: <Server size={15} className="text-[#181B21]" />, bg: 'bg-slate-200' },
    { type: 'Browser MCP', icon: <Globe size={15} className="text-[#0EA5E9]" />, bg: 'bg-[#E0F2FE]' },
    { type: 'Database MCP', icon: <Database size={15} className="text-[#D97706]" />, bg: 'bg-[#FEF3C7]' },
    { type: 'Executor', icon: <Cpu size={15} className="text-[#EA580C]" />, bg: 'bg-[#FFEDD5]' }
  ];

  const handleRun = () => {
    if (isRunning) return;
    setIsRunning(true);
    setActiveStep(1);
    triggerNotification('Workflow Execution', 'Running Multi-Agent pipeline orchestration...');

    setTimeout(() => setActiveStep(2), 1500);
    setTimeout(() => setActiveStep(3), 3000);
    setTimeout(() => setActiveStep(4), 4500);
    setTimeout(() => {
      setActiveStep(0);
      setIsRunning(false);
      triggerNotification('Workflow Success', 'Report generated and pushed to Knowledge Base.');
    }, 6000);
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-12">
      
      {/* Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E0F2FE] border border-[#BAE6FD] flex items-center justify-center text-[#0284C7] shadow-sm">
              <Workflow size={20} />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-[#181B21] tracking-tight">
                Multi-Agent Workflow Builder
              </h1>
              <p className="text-xs text-[#64748B] font-medium">
                Design, connect and configure AI agents with MCP tools.
              </p>
            </div>
          </div>
        </div>

        {/* Tip banner & Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="hidden xl:flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#FFFBF0] border border-[#FDE68A] text-xs font-semibold text-[#B45309]">
            <Lightbulb size={16} className="text-[#F59E0B]" />
            <span>Create powerful workflows that research, analyze and take action.</span>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={() => triggerNotification('Workflow Saved', 'Configuration serialized to workspace store.')}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#E8E2D6] text-xs font-bold text-[#181B21] shadow-sm hover:bg-[#FAF8F5] flex items-center gap-1.5 cursor-pointer"
            >
              <Save size={14} className="text-[#64748B]" />
              <span>Save</span>
            </button>
            <button 
              onClick={() => triggerNotification('Workflow Loaded', 'Pre-built default orchestration active.')}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#E8E2D6] text-xs font-bold text-[#181B21] shadow-sm hover:bg-[#FAF8F5] flex items-center gap-1.5 cursor-pointer"
            >
              <FolderOpen size={14} className="text-[#64748B]" />
              <span>Load</span>
            </button>
            <button 
              onClick={() => triggerNotification('Canvas Cleared', 'Workspace nodes reset.')}
              className="px-3.5 py-2 rounded-xl bg-white border border-rose-200 text-xs font-bold text-rose-600 shadow-sm hover:bg-rose-50 flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 size={14} />
              <span>Clear</span>
            </button>
            <button 
              onClick={handleRun}
              disabled={isRunning}
              className="px-4 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold shadow-md shadow-emerald-500/20 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
            >
              <Play size={14} fill="currentColor" />
              <span>{isRunning ? 'Running...' : 'Run Workflow'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Builder Grid: Node Palette on Left, Canvas on Right */}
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

          <div className="flex flex-col gap-2">
            {paletteItems.map((item, idx) => (
              <div 
                key={idx}
                className="p-3 rounded-xl bg-[#FAF8F5] border border-[#ECE6DC] hover:border-[#FFD7C5] hover:bg-white flex items-center justify-between transition-all cursor-grab active:cursor-grabbing group shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg ${item.bg} flex items-center justify-center`}>
                    {item.icon}
                  </div>
                  <span className="text-xs font-bold text-[#181B21]">{item.type}</span>
                </div>
                <div className="flex items-center gap-1 text-[#94A3B8] group-hover:text-[#FF6234]">
                  <Plus size={14} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Workflow Interactive Canvas (Right 3 Columns) */}
        <div className="lg:col-span-3 light-card overflow-hidden flex flex-col">
          {/* Canvas Top Bar */}
          <div className="p-4 border-b border-[#EFEAE2] bg-[#FAF8F5] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Workflow size={16} className="text-[#0284C7]" />
              <span className="text-xs font-bold text-[#181B21]">Workflow Canvas</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center bg-white border border-[#E8E2D6] rounded-xl px-2 py-1 text-xs font-bold text-[#64748B]">
                <button className="px-1.5 hover:text-[#181B21]"><ZoomOut size={13} /></button>
                <span className="px-2 border-x border-[#ECE6DC]">100%</span>
                <button className="px-1.5 hover:text-[#181B21]"><ZoomIn size={13} /></button>
              </div>
              <button className="p-1.5 bg-white border border-[#E8E2D6] rounded-xl text-[#64748B] hover:text-[#181B21]">
                <Maximize2 size={13} />
              </button>
              <button className="p-1.5 bg-white border border-[#E8E2D6] rounded-xl text-[#64748B] hover:text-[#181B21]">
                <Map size={13} />
              </button>
            </div>
          </div>

          {/* Canvas Working Space with Nodes & Bezier Connections */}
          <div className="relative h-[380px] canvas-grid-dots bg-[#FCFAF7] p-6 overflow-hidden flex items-center justify-between">
            
            {/* SVG Bezier Wire Connections between nodes */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
              {/* Trigger -> Planner */}
              <path 
                d="M 180 190 C 230 190, 230 190, 280 190" 
                fill="none" 
                stroke={activeStep >= 1 ? "#10B981" : "#00BFA5"} 
                strokeWidth="2.5" 
                strokeDasharray={activeStep === 1 ? "6 4" : "none"}
              />
              {/* Planner -> Research */}
              <path 
                d="M 420 170 C 470 170, 480 120, 530 120" 
                fill="none" 
                stroke={activeStep >= 2 ? "#7C3AED" : "#6366F1"} 
                strokeWidth="2.5" 
                strokeDasharray={activeStep === 2 ? "6 4" : "none"}
              />
              {/* Planner -> GitHub MCP */}
              <path 
                d="M 420 210 C 470 210, 480 260, 530 260" 
                fill="none" 
                stroke={activeStep >= 2 ? "#334155" : "#64748B"} 
                strokeWidth="2.5" 
                strokeDasharray={activeStep === 2 ? "6 4" : "none"}
              />
              {/* Research -> Executor */}
              <path 
                d="M 680 120 C 730 120, 740 170, 780 170" 
                fill="none" 
                stroke={activeStep >= 3 ? "#FF6234" : "#F59E0B"} 
                strokeWidth="2.5" 
                strokeDasharray={activeStep === 3 ? "6 4" : "none"}
              />
              {/* GitHub MCP -> Executor */}
              <path 
                d="M 680 260 C 730 260, 740 210, 780 210" 
                fill="none" 
                stroke={activeStep >= 3 ? "#FF6234" : "#F59E0B"} 
                strokeWidth="2.5" 
                strokeDasharray={activeStep === 3 ? "6 4" : "none"}
              />
            </svg>

            {/* Node 1: Webhook Trigger */}
            <div className={`relative z-10 w-44 p-3 rounded-2xl bg-white border ${activeStep === 1 ? 'border-[#10B981] ring-3 ring-emerald-100' : 'border-[#ECE6DC]'} shadow-sm flex flex-col gap-2`}>
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-[#D1FAE5] text-[#059669]">
                  ⚡ TRIGGER
                </span>
                <span className="text-xs">🤖</span>
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#181B21]">Webhook Trigger</h4>
                <p className="text-[10px] text-[#64748B] mt-0.5">Start workflow from API request or event</p>
              </div>
              <div className="w-2.5 h-2.5 rounded-full bg-[#10B981] absolute -right-1.5 top-1/2 -translate-y-1/2 border-2 border-white shadow-xs"></div>
            </div>

            {/* Node 2: Task Decomposition (Planner) */}
            <div className={`relative z-10 w-48 p-3 rounded-2xl bg-white border ${activeStep === 2 ? 'border-[#0284C7] ring-3 ring-sky-100' : 'border-[#ECE6DC]'} shadow-sm flex flex-col gap-2`}>
              <div className="w-2.5 h-2.5 rounded-full bg-[#0284C7] absolute -left-1.5 top-1/2 -translate-y-1/2 border-2 border-white"></div>
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-[#E0F2FE] text-[#0284C7]">
                  🧠 PLANNER
                </span>
                <span className="text-xs">📋</span>
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#181B21]">Task Decomposition</h4>
                <p className="text-[10px] text-[#64748B] mt-0.5">Break down user request into sub-tasks</p>
              </div>
              <div className="w-2.5 h-2.5 rounded-full bg-[#0284C7] absolute -right-1.5 top-1/2 -translate-y-1/2 border-2 border-white"></div>
            </div>

            {/* Middle Parallel Column: Research & GitHub MCP */}
            <div className="flex flex-col gap-8 z-10">
              {/* Node 3A: Web Search (Research) */}
              <div className={`w-46 p-3 rounded-2xl bg-white border ${activeStep === 3 ? 'border-[#7C3AED] ring-3 ring-purple-100' : 'border-[#ECE6DC]'} shadow-sm flex flex-col gap-2 relative`}>
                <div className="w-2.5 h-2.5 rounded-full bg-[#7C3AED] absolute -left-1.5 top-1/2 -translate-y-1/2 border-2 border-white"></div>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-[#EDE9FE] text-[#7C3AED]">
                    🔍 RESEARCH
                  </span>
                  <span className="text-xs">🌐</span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#181B21]">Web Search</h4>
                  <p className="text-[10px] text-[#64748B] mt-0.5">Search web for relevant information</p>
                </div>
                <div className="w-2.5 h-2.5 rounded-full bg-[#7C3AED] absolute -right-1.5 top-1/2 -translate-y-1/2 border-2 border-white"></div>
              </div>

              {/* Node 3B: GitHub PR Auditor (GitHub MCP) */}
              <div className={`w-46 p-3 rounded-2xl bg-white border ${activeStep === 3 ? 'border-slate-800 ring-3 ring-slate-100' : 'border-[#ECE6DC]'} shadow-sm flex flex-col gap-2 relative`}>
                <div className="w-2.5 h-2.5 rounded-full bg-slate-800 absolute -left-1.5 top-1/2 -translate-y-1/2 border-2 border-white"></div>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-slate-100 text-slate-800">
                    🐙 GITHUB MCP
                  </span>
                  <span className="text-xs">🔍</span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#181B21]">GitHub PR Auditor</h4>
                  <p className="text-[10px] text-[#64748B] mt-0.5">Analyze repository and pull requests</p>
                </div>
                <div className="w-2.5 h-2.5 rounded-full bg-slate-800 absolute -right-1.5 top-1/2 -translate-y-1/2 border-2 border-white"></div>
              </div>
            </div>

            {/* Node 4: Report Generator (Executor) */}
            <div className={`relative z-10 w-44 p-3 rounded-2xl bg-white border ${activeStep === 4 ? 'border-[#FF6234] ring-3 ring-orange-100' : 'border-[#ECE6DC]'} shadow-sm flex flex-col gap-2`}>
              <div className="w-2.5 h-2.5 rounded-full bg-[#FF6234] absolute -left-1.5 top-1/2 -translate-y-1/2 border-2 border-white"></div>
              <div className="flex items-center justify-between">
                <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-md bg-[#FFEDD5] text-[#EA580C]">
                  ⚙️ EXECUTOR
                </span>
                <span className="text-xs">📑</span>
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#181B21]">Report Generator</h4>
                <p className="text-[10px] text-[#64748B] mt-0.5">Synthesize findings and generate report</p>
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* Bottom Panel: Execution Logs */}
      <div className="light-card p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3">
          <div className="flex items-center gap-3">
            <h3 className="text-xs font-bold text-[#181B21] uppercase tracking-wider flex items-center gap-2">
              <Activity size={14} className="text-[#FF6234]" />
              Execution Logs
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-[#E8F8F2] text-[#059669] text-[10px] font-extrabold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse"></span>
              Live
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold text-[#64748B]">
            <button 
              onClick={() => setLogs([])}
              className="hover:text-rose-600 transition-colors cursor-pointer flex items-center gap-1 text-[11px]"
            >
              <Trash2 size={12} />
              Clear Logs
            </button>
            <div className="flex items-center gap-2">
              <span className="text-[11px]">Auto Scroll</span>
              <input 
                type="checkbox" 
                checked={autoScroll} 
                onChange={(e) => setAutoScroll(e.target.checked)}
                className="rounded accent-[#FF6234] cursor-pointer"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 font-mono text-[11px]">
          {logs.map((log, idx) => (
            <div key={idx} className="flex items-center gap-2.5 py-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
              <span className="text-[#94A0B2]">[{log.time}]</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${log.color}`}>
                {log.tag}
              </span>
              <span className="text-[#181B21] font-medium">{log.text}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
