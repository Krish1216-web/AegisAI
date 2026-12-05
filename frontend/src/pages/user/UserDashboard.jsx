import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Bot, 
  CheckCircle2, 
  Database, 
  Server, 
  Sparkles, 
  ArrowRight, 
  FileText, 
  Plus, 
  Bookmark, 
  Clock, 
  TrendingUp, 
  Workflow, 
  Calendar, 
  AlertCircle, 
  Activity, 
  Play, 
  Settings, 
  MessageSquare, 
  HardDrive, 
  Send, 
  Search, 
  Share2, 
  ChevronRight, 
  ExternalLink, 
  Cpu, 
  Layers, 
  Wrench, 
  BarChart2, 
  Check, 
  MoreHorizontal,
  Sun,
  GitBranch,
  FileSpreadsheet,
  CheckSquare
} from 'lucide-react';
import greenhouseHeroImg from '../../assets/greenhouse_hero.jpg';

export default function UserDashboard({ triggerNotification }) {
  const navigate = useNavigate();
  const [promptText, setPromptText] = useState('');

  const handlePromptSubmit = (e) => {
    e.preventDefault();
    const query = promptText.trim();
    if (!query) return;
    triggerNotification('AegisAI Dispatch', `Executing system instruction: "${query}"`);
    navigate('/user/chat', { state: { initialPrompt: query } });
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in font-sans select-none pb-10">
      
      {/* 1. Hero Welcome Banner matching attached Reference Image */}
      <div className="light-card p-6 md:p-8 bg-gradient-to-r from-[#FFFDF9] via-[#FAF6F0] to-[#F5EFE6] border-[#EFE5DA] relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-6">
        
        {/* Left Side: Text & Prompt Box */}
        <div className="flex-1 z-10 w-full">
          <span className="text-xs font-semibold tracking-wide text-[#7C8899] block mb-1">
            Good to see you,
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#181B21] tracking-tight flex items-center gap-2">
            Bhavik <span className="animate-wave inline-block origin-bottom-right">👋</span>
          </h1>
          <p className="text-xs md:text-sm text-[#64748B] mt-1.5 font-medium">
            Turn ideas into actions with autonomous AI agents.
          </p>

          {/* Prompt Input Box */}
          <form onSubmit={handlePromptSubmit} className="mt-5 relative flex items-center">
            <div className="w-full bg-white border border-[#E8DFD3] rounded-2xl p-2.5 pl-4 pr-14 shadow-sm flex items-center gap-3 focus-within:border-[#FF6234] transition-all">
              <Sun size={18} className="text-[#F59E0B] shrink-0" />
              <input
                type="text"
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="What would you like AegisAI to do today?"
                className="w-full bg-transparent text-xs md:text-sm text-[#181B21] placeholder-[#9CA3AF] outline-none font-medium"
              />
              <button 
                type="submit"
                className="absolute right-3.5 w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF7644] to-[#FA4C1E] text-white flex items-center justify-center shadow-md shadow-orange-500/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                <ArrowRight size={16} />
              </button>
            </div>
          </form>

          {/* 5 Quick Action Chips below prompt */}
          <div className="flex flex-wrap items-center gap-2 mt-4 text-xs font-semibold">
            {[
              { label: 'Research', color: 'text-[#E11D48] bg-[#FFE4E6]/60 border-[#FECDD3]', dot: 'bg-[#E11D48]' },
              { label: 'Create Workflow', color: 'text-[#EA580C] bg-[#FFEDD5]/60 border-[#FED7AA]', dot: 'bg-[#EA580C]' },
              { label: 'Analyze Data', color: 'text-[#7C3AED] bg-[#EDE9FE]/60 border-[#DDD6FE]', dot: 'bg-[#7C3AED]' },
              { label: 'Generate Report', color: 'text-[#0284C7] bg-[#E0F2FE]/60 border-[#BAE6FD]', dot: 'bg-[#0284C7]' },
              { label: 'Use Tool', color: 'text-[#059669] bg-[#D1FAE5]/60 border-[#A7F3D0]', dot: 'bg-[#059669]' }
            ].map((chip, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPromptText(`${chip.label}: `)}
                className={`px-3 py-1.5 rounded-xl border ${chip.color} flex items-center gap-2 hover:scale-105 transition-all cursor-pointer shadow-xs`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${chip.dot}`}></span>
                <span>{chip.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: 3D Robot in Greenhouse Dome Illustration */}
        <div className="w-full lg:w-[480px] shrink-0 relative flex items-center justify-center">
          <div className="relative rounded-2xl overflow-hidden border border-[#EDE4D8] shadow-md bg-white w-full">
            <img 
              src={greenhouseHeroImg} 
              alt="AegisAI Greenhouse Robot Stage" 
              className="w-full h-56 object-cover object-center"
            />
            {/* Top-left floating badge */}
            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md border border-white/80 shadow-md rounded-xl p-2 text-[10px] font-bold text-[#181B21] leading-tight">
              Ideas → Agents<br />→ Actions → Real Impact.
            </div>

            {/* Right-side floating quote panel */}
            <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md border border-white/80 shadow-lg rounded-2xl p-3 max-w-[170px] text-left">
              <p className="text-[10px] font-bold text-[#181B21] leading-tight">
                Plans that remember.<br />
                Agents that act.<br />
                A smarter tomorrow.
              </p>
              <div className="flex justify-end mt-2 text-[#FF6234]">
                <ArrowRight size={13} />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* 2. 4 Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: AI Productivity */}
        <div className="light-card p-5 flex flex-col justify-between hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#FFF2EB] text-[#FF6234] flex items-center justify-center font-extrabold text-sm border border-[#FED7AA]">
                A
              </div>
              <span className="text-xs font-bold text-[#64748B]">AI Productivity</span>
            </div>
            <MoreHorizontal size={14} className="text-[#9CA3AF] cursor-pointer" />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div>
              <span className="text-2xl font-extrabold text-[#181B21] tracking-tight block">92%</span>
              <span className="text-[11px] font-bold text-[#10B981]">↑ 12% this week</span>
            </div>

            {/* Smooth Coral Sparkline Wave */}
            <div className="w-24 h-10 flex items-end">
              <svg className="w-full h-full overflow-visible">
                <path 
                  d="M 0 30 Q 15 10, 30 25 T 60 15 T 90 5" 
                  fill="none" 
                  stroke="#FF8A65" 
                  strokeWidth="2.5" 
                  strokeLinecap="round" 
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 2: Active Agents */}
        <div className="light-card p-5 flex flex-col justify-between hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#FFF8E6] text-[#FF8A00] flex items-center justify-center border border-[#FDE68A]">
                <Bot size={16} />
              </div>
              <span className="text-xs font-bold text-[#64748B]">Active Agents</span>
            </div>
            <MoreHorizontal size={14} className="text-[#9CA3AF] cursor-pointer" />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div>
              <span className="text-2xl font-extrabold text-[#181B21] tracking-tight block">6 / 7</span>
              <span className="text-[11px] font-semibold text-[#94A3B8]">2 offline</span>
            </div>

            {/* 3 Cute Bot Heads */}
            <div className="flex items-center -space-x-2">
              <div className="w-8 h-8 rounded-full bg-[#E0F2FE] border-2 border-white flex items-center justify-center text-xs shadow-xs">
                🤖
              </div>
              <div className="w-8 h-8 rounded-full bg-[#FFEDD5] border-2 border-white flex items-center justify-center text-xs shadow-xs">
                🦊
              </div>
              <div className="w-8 h-8 rounded-full bg-[#EDE9FE] border-2 border-white flex items-center justify-center text-xs shadow-xs">
                👾
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: Memory Items */}
        <div className="light-card p-5 flex flex-col justify-between hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#F5F3FF] text-[#8B5CF6] flex items-center justify-center border border-[#DDD6FE]">
                <Database size={16} />
              </div>
              <span className="text-xs font-bold text-[#64748B]">Memory Items</span>
            </div>
            <MoreHorizontal size={14} className="text-[#9CA3AF] cursor-pointer" />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div>
              <span className="text-2xl font-extrabold text-[#181B21] tracking-tight block">248</span>
              <span className="text-[11px] font-bold text-[#10B981]">↑ 18 this week</span>
            </div>

            {/* Purple Bar Chart */}
            <div className="flex items-end gap-1.5 h-8">
              {[35, 55, 45, 75, 65, 95].map((val, idx) => (
                <div key={idx} className="w-2 bg-[#8B5CF6] rounded-t-sm opacity-80" style={{ height: `${val}%` }}></div>
              ))}
            </div>
          </div>
        </div>

        {/* Card 4: MCP Connections */}
        <div className="light-card p-5 flex flex-col justify-between hover:-translate-y-0.5 transition-all">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center border border-[#A7F3D0]">
                <Server size={16} />
              </div>
              <span className="text-xs font-bold text-[#64748B]">MCP Connections</span>
            </div>
            <MoreHorizontal size={14} className="text-[#9CA3AF] cursor-pointer" />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div>
              <span className="text-2xl font-extrabold text-[#181B21] tracking-tight block">5 / 6</span>
              <span className="text-[11px] font-semibold text-[#059669]">3 active</span>
            </div>

            {/* Green Bar Chart */}
            <div className="flex items-end gap-1.5 h-8">
              {[30, 45, 65, 80, 90, 100].map((val, idx) => (
                <div key={idx} className="w-2 bg-[#10B981] rounded-t-sm opacity-80" style={{ height: `${val}%` }}></div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* 3. Middle Section: Agent Workspace | Knowledge Graph | Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Agent Workspace (5 Cols) */}
        <div className="lg:col-span-5 light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Bot size={16} className="text-[#10B981]" />
              <h3 className="text-xs font-bold text-[#181B21] uppercase tracking-wider">Agent Workspace</h3>
            </div>
            <button 
              type="button" 
              onClick={() => navigate('/user/ai-marketplace')}
              className="text-[11px] font-bold text-[#64748B] hover:text-[#181B21] flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight size={12} />
            </button>
          </div>

          {/* Interactive Tiered Agent Stage */}
          <div className="relative py-4 flex flex-col gap-6">
            {/* Top Tier: Planner -> Research -> Execution -> Memory */}
            <div className="grid grid-cols-4 gap-2">
              {[
                { name: 'Planner', status: 'Online', color: 'border-emerald-200 bg-emerald-50 text-emerald-700', bot: '🤖' },
                { name: 'Research', status: 'Online', color: 'border-blue-200 bg-blue-50 text-blue-700', bot: '🔍' },
                { name: 'Execution', status: 'Processing', color: 'border-orange-200 bg-orange-50 text-orange-700', bot: '🦊' },
                { name: 'Memory', status: 'Online', color: 'border-purple-200 bg-purple-50 text-purple-700', bot: '🗄️' }
              ].map((ag, idx) => (
                <div key={idx} className="flex flex-col items-center text-center p-2 rounded-2xl bg-white border border-[#EAE3D6] shadow-2xs">
                  <div className="w-10 h-10 rounded-full bg-[#FAF8F5] border border-[#EAE3D6] flex items-center justify-center text-lg mb-1 shadow-2xs">
                    {ag.bot}
                  </div>
                  <span className="text-[11px] font-bold text-[#181B21]">{ag.name}</span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border mt-1 ${ag.color}`}>
                    ● {ag.status}
                  </span>
                </div>
              ))}
            </div>

            {/* Lower Tier: Tools & Learning */}
            <div className="flex justify-center gap-4">
              {[
                { name: 'Tools', status: 'Online', color: 'border-amber-200 bg-amber-50 text-amber-700', bot: '⚙️' },
                { name: 'Learning', status: 'Online', color: 'border-pink-200 bg-pink-50 text-pink-700', bot: '🧠' }
              ].map((ag, idx) => (
                <div key={idx} className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-white border border-[#EAE3D6] shadow-2xs">
                  <span className="text-base">{ag.bot}</span>
                  <span className="text-[11px] font-bold text-[#181B21]">{ag.name}</span>
                  <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full border ${ag.color}`}>
                    ● {ag.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Knowledge Graph (4 Cols) */}
        <div className="lg:col-span-4 light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Share2 size={16} className="text-[#0284C7]" />
              <h3 className="text-xs font-bold text-[#181B21] uppercase tracking-wider">Knowledge Graph</h3>
            </div>
            <button 
              type="button" 
              onClick={() => navigate('/user/graph')}
              className="text-[11px] font-bold text-[#64748B] hover:text-[#181B21] flex items-center gap-1 cursor-pointer"
            >
              <span>View Graph</span>
              <ArrowRight size={12} />
            </button>
          </div>

          {/* Radial Knowledge Graph Display */}
          <div className="relative h-48 flex items-center justify-center">
            {/* Center "A" Core */}
            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#6366F1] to-[#8B5CF6] text-white flex items-center justify-center font-extrabold text-xl shadow-md z-10">
              A
            </div>

            {/* Orbiting Radial Nodes */}
            <div className="absolute top-2 left-6 px-2.5 py-1 rounded-xl bg-white border border-[#EAE3D6] shadow-2xs text-[10px] font-bold text-[#059669] flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
              <span>Users</span>
            </div>
            <div className="absolute top-2 right-6 px-2.5 py-1 rounded-xl bg-white border border-[#EAE3D6] shadow-2xs text-[10px] font-bold text-[#EA580C] flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#F97316]"></span>
              <span>Projects</span>
            </div>
            <div className="absolute bottom-2 right-6 px-2.5 py-1 rounded-xl bg-white border border-[#EAE3D6] shadow-2xs text-[10px] font-bold text-[#7C3AED] flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#8B5CF6]"></span>
              <span>Documents</span>
            </div>
            <div className="absolute bottom-2 left-6 px-2.5 py-1 rounded-xl bg-white border border-[#EAE3D6] shadow-2xs text-[10px] font-bold text-[#0284C7] flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#0EA5E9]"></span>
              <span>Datasets</span>
            </div>
            <div className="absolute left-0 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-xl bg-white border border-[#EAE3D6] shadow-2xs text-[10px] font-bold text-[#E11D48] flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#F43F5E]"></span>
              <span>Research</span>
            </div>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-xl bg-white border border-[#EAE3D6] shadow-2xs text-[10px] font-bold text-[#D97706] flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#F59E0B]"></span>
              <span>Tools</span>
            </div>
          </div>
        </div>

        {/* Today's Schedule (3 Cols) */}
        <div className="lg:col-span-3 light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-[#FF6234]" />
              <h3 className="text-xs font-bold text-[#181B21] uppercase tracking-wider">Today's Schedule</h3>
            </div>
            <button type="button" className="text-[11px] font-bold text-[#64748B] hover:text-[#181B21] flex items-center gap-1 cursor-pointer">
              <span>View All</span>
              <ArrowRight size={12} />
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {[
              { time: '10:30 AM', title: 'Research EV market trends', dot: 'text-[#EA580C] bg-[#FFEDD5]' },
              { time: '12:00 PM', title: 'Agent sync meeting', dot: 'text-[#10B981] bg-[#D1FAE5]' },
              { time: '02:00 PM', title: 'Analyze results', dot: 'text-[#7C3AED] bg-[#EDE9FE]' },
              { time: '04:00 PM', title: 'Update documentation', dot: 'text-[#0284C7] bg-[#E0F2FE]' }
            ].map((sch, idx) => (
              <div key={idx} className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#FAF8F5] transition-all">
                <span className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold ${sch.dot}`}>
                  {sch.time}
                </span>
                <span className="text-xs font-semibold text-[#181B21] truncate">{sch.title}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 4. Bottom Section: Active Tasks | Workflow Builder | Quick Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Active Tasks (5 Cols) */}
        <div className="lg:col-span-5 light-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <CheckSquare size={16} className="text-[#10B981]" />
                <h3 className="text-xs font-bold text-[#181B21] uppercase tracking-wider">Active Tasks</h3>
              </div>
              <button 
                type="button" 
                onClick={() => navigate('/user/tasks')}
                className="text-[11px] font-bold text-[#64748B] hover:text-[#181B21] flex items-center gap-1 cursor-pointer"
              >
                <span>View All</span>
                <ArrowRight size={12} />
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {[
                { title: 'Analyze EV industry trends', agent: 'Research', badge: 'bg-[#E0F2FE] text-[#0284C7]', progress: 75, eta: '2m 14s', icon: 'bg-[#ECFDF5] text-[#10B981]' },
                { title: 'Generate analysis report', agent: 'Execution', badge: 'bg-[#FFEDD5] text-[#EA580C]', progress: 45, eta: '4m 22s', icon: 'bg-[#FFF7ED] text-[#EA580C]' },
                { title: 'Update knowledge base', agent: 'Memory', badge: 'bg-[#EDE9FE] text-[#7C3AED]', progress: 70, eta: '1m 02s', icon: 'bg-[#F5F3FF] text-[#7C3AED]' },
                { title: 'Sync with Notion', agent: 'Tools', badge: 'bg-[#EFF6FF] text-[#2563EB]', progress: 20, eta: '3m 40s', icon: 'bg-[#ECFDF5] text-[#10B981]' }
              ].map((t, idx) => (
                <div key={idx} className="p-2.5 rounded-xl border border-[#EFEAE2] bg-white flex items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <div className={`w-7 h-7 rounded-lg ${t.icon} flex items-center justify-center text-xs shrink-0 font-bold`}>
                      ✓
                    </div>
                    <span className="text-xs font-bold text-[#181B21] truncate">{t.title}</span>
                  </div>

                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${t.badge} shrink-0`}>
                    {t.agent}
                  </span>

                  <div className="w-16 bg-[#EFEAE2] rounded-full h-1 overflow-hidden shrink-0">
                    <div className="bg-[#10B981] h-full rounded-full" style={{ width: `${t.progress}%` }}></div>
                  </div>

                  <span className="text-[10px] font-mono text-[#94A0B2] shrink-0">{t.eta}</span>
                  <MoreHorizontal size={14} className="text-[#94A0B2] cursor-pointer shrink-0" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Workflow Builder (4 Cols) */}
        <div className="lg:col-span-4 light-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Workflow size={16} className="text-[#0284C7]" />
                <h3 className="text-xs font-bold text-[#181B21] uppercase tracking-wider">Workflow Builder</h3>
              </div>
              <button 
                type="button" 
                onClick={() => navigate('/user/workflows')}
                className="text-[11px] font-bold text-[#64748B] hover:text-[#181B21] flex items-center gap-1 cursor-pointer"
              >
                <span>Open Builder</span>
                <ArrowRight size={12} />
              </button>
            </div>

            {/* Horizontal Node Pipeline */}
            <div className="py-6 flex items-center justify-between relative px-2">
              <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-slate-200 via-sky-300 to-purple-300 z-0"></div>

              {[
                { label: 'Input', icon: '📄', bg: 'bg-slate-100' },
                { label: 'Planner', icon: '⚙️', bg: 'bg-[#D1FAE5]' },
                { label: 'Research', icon: '🔍', bg: 'bg-[#E0F2FE]' },
                { label: 'Execution', icon: '⚙️', bg: 'bg-[#FFEDD5]' },
                { label: 'Output', icon: '📑', bg: 'bg-[#EDE9FE]' }
              ].map((n, idx) => (
                <div key={idx} className="relative z-10 flex flex-col items-center gap-1.5">
                  <div className={`w-10 h-10 rounded-2xl ${n.bg} border border-white shadow-md flex items-center justify-center text-sm`}>
                    {n.icon}
                  </div>
                  <span className="text-[10px] font-bold text-[#181B21]">{n.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Tools (3 Cols) */}
        <div className="lg:col-span-3 light-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Wrench size={16} className="text-[#F59E0B]" />
                <h3 className="text-xs font-bold text-[#181B21] uppercase tracking-wider">Quick Tools</h3>
              </div>
              <MoreHorizontal size={14} className="text-[#9CA3AF] cursor-pointer" />
            </div>

            {/* 4 squircle tiles in 2x2 grid */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'New Chat', path: '/user/chat', icon: <MessageSquare size={18} className="text-[#10B981]" />, bg: 'bg-[#ECFDF5]' },
                { label: 'Upload Document', path: '/user/documents', icon: <FileText size={18} className="text-[#7C3AED]" />, bg: 'bg-[#F5F3FF]' },
                { label: 'Search Memory', path: '/user/memory', icon: <Search size={18} className="text-[#EA580C]" />, bg: 'bg-[#FFF7ED]' },
                { label: 'Generate Report', path: '/user/reports', icon: <BarChart2 size={18} className="text-[#F59E0B]" />, bg: 'bg-[#FEF3C7]' }
              ].map((tool, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => navigate(tool.path)}
                  className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#EAE3D6] hover:bg-white hover:border-[#FFD7C5] flex flex-col items-center justify-center gap-2 text-center transition-all cursor-pointer shadow-2xs group"
                >
                  <div className={`w-10 h-10 rounded-xl ${tool.bg} flex items-center justify-center transition-transform group-hover:scale-110 shadow-xs`}>
                    {tool.icon}
                  </div>
                  <span className="text-[11px] font-bold text-[#181B21]">{tool.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
