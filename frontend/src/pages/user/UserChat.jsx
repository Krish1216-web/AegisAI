import React, { useState, useRef, useEffect } from 'react';
import { 
  Terminal, 
  Send, 
  Sparkles, 
  Bot, 
  Database, 
  Server, 
  BrainCircuit, 
  Activity, 
  CheckCircle2, 
  Clock, 
  Layers, 
  HardDrive, 
  Cpu, 
  ChevronDown, 
  ChevronUp, 
  Wrench, 
  Share2, 
  FileText, 
  Zap 
} from 'lucide-react';
import workspaceBotImg from '../../assets/workspace_bot.jpg';

export default function UserChat({ logs, addLog, triggerNotification }) {
  const [input, setInput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0); // 0: Idle, 1: Planning, 2: Researching, 3: MCP, 4: Memory, 5: Done
  const [activeTab, setActiveTab] = useState('Agents');
  const [stageTimes, setStageTimes] = useState({ 1: '--:--', 2: '--:--', 3: '--:--', 4: '--:--', 5: '--:--' });

  const steps = [
    { 
      id: 1, 
      label: 'Planning', 
      desc: 'Decomposing task into sub-goals and priorities...', 
      color: 'bg-[#FFEDD5] text-[#EA580C] border-[#FED7AA]', 
      iconEmoji: '🤖' 
    },
    { 
      id: 2, 
      label: 'Researching', 
      desc: 'Executing semantic search and Tavily web crawling...', 
      color: 'bg-[#EDE9FE] text-[#7C3AED] border-[#DDD6FE]', 
      iconEmoji: '🔍' 
    },
    { 
      id: 3, 
      label: 'Calling MCP Tools', 
      desc: 'Invoking local filesystem and git shell scripts...', 
      color: 'bg-[#D1FAE5] text-[#059669] border-[#A7F3D0]', 
      iconEmoji: '⚙️' 
    },
    { 
      id: 4, 
      label: 'Saving Memory', 
      desc: 'Writing vectors to ChromaDB and mapping SQLite nodes...', 
      color: 'bg-[#E0F2FE] text-[#0284C7] border-[#BAE6FD]', 
      iconEmoji: '🗄️' 
    },
    { 
      id: 5, 
      label: 'Generating Response', 
      desc: 'Synthesizing agent inputs into final output...', 
      color: 'bg-[#FFE4E6] text-[#E11D48] border-[#FECDD3]', 
      iconEmoji: '📑' 
    }
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || isRunning) return;

    const query = input.trim();
    setInput('');
    setIsRunning(true);
    setCurrentStep(1);

    const now = () => new Date().toTimeString().split(' ')[0].substring(0, 5);
    setStageTimes(prev => ({ ...prev, 1: now() }));

    addLog('Orchestrator', `Query received: "${query}". Initializing multi-agent pipeline...`, 'running');
    triggerNotification('Instruction Dispatched', `Execution pipeline initiated for query.`);

    // Progression of 5 stages
    setTimeout(() => {
      setCurrentStep(2);
      setStageTimes(prev => ({ ...prev, 2: now() }));
      addLog('Planning', 'Sub-goals formulated. Task tree mapped. Invoking research bots...', 'success');
    }, 2000);

    setTimeout(() => {
      setCurrentStep(3);
      setStageTimes(prev => ({ ...prev, 3: now() }));
      addLog('Research', 'Tavily web crawling complete. Indexing related code docs...', 'success');
    }, 4000);

    setTimeout(() => {
      setCurrentStep(4);
      setStageTimes(prev => ({ ...prev, 4: now() }));
      addLog('Execution', 'Invoked MCP tool "filesystem" to verify repo files.', 'success');
    }, 6000);

    setTimeout(() => {
      setCurrentStep(5);
      setStageTimes(prev => ({ ...prev, 5: now() }));
      addLog('Memory', 'Saved short-term entity references into vector graph.', 'success');
    }, 8000);

    setTimeout(() => {
      setCurrentStep(0);
      setIsRunning(false);
      addLog('SYS', 'Response synthesized. Reasoning loops complete.', 'success');
      triggerNotification('Execution Completed', 'Response generated and ready in OS context.');
    }, 10000);
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-12">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#E8F8F2] border border-[#C8EFDE] flex items-center justify-center text-[#059669] shadow-sm">
            <Terminal size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#181B21] tracking-tight flex items-center gap-2">
              AegisAI OS Workspace
            </h1>
            <p className="text-xs text-[#64748B] font-medium">
              Model: Gemini 1.5 Flash Core
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-[#E8F8F2] border border-[#C8EFDE] text-xs font-bold text-[#059669] flex items-center gap-1.5 shadow-2xs">
            <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-[#FF6234] animate-ping' : 'bg-[#10B981]'}`}></span>
            <span>{isRunning ? 'PROCESSING' : 'STANDBY'}</span>
          </span>
        </div>
      </div>

      {/* Main 2-Column Split: Stage Visualizer & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Center Interactive Stage & Prompt */}
        <div className="lg:col-span-2 light-card p-6 flex flex-col justify-between overflow-hidden">
          
          {/* Top Stage Graphic with 3D Robot & Categories */}
          <div className="relative rounded-2xl overflow-hidden border border-[#EDE4D8] bg-[#FAF8F5] mb-6">
            <img 
              src={workspaceBotImg} 
              alt="AegisAI 3D Bot Stage" 
              className="w-full h-64 object-cover object-center"
            />

            {/* Floating Glass Categorized Cards */}
            <div className="absolute inset-0 p-4 flex flex-col justify-between pointer-events-none">
              <div className="flex justify-between items-start">
                {/* Agents Card */}
                <div className="pointer-events-auto bg-white/85 backdrop-blur-md border border-white/70 shadow-sm rounded-xl p-2.5 max-w-[140px]">
                  <span className="text-[10px] font-extrabold text-[#181B21] uppercase tracking-wider block mb-1">
                    🤖 Agents
                  </span>
                  <div className="flex flex-col gap-0.5 text-[9px] text-[#64748B] font-semibold">
                    <span className="text-[#0284C7]">● Planner</span>
                    <span className="text-[#7C3AED]">● Research</span>
                    <span className="text-[#EA580C]">● Execution</span>
                    <span className="text-[#059669]">● Memory</span>
                  </div>
                </div>

                {/* Knowledge Card */}
                <div className="pointer-events-auto bg-white/85 backdrop-blur-md border border-white/70 shadow-sm rounded-xl p-2.5 max-w-[140px]">
                  <span className="text-[10px] font-extrabold text-[#181B21] uppercase tracking-wider block mb-1">
                    📚 Knowledge
                  </span>
                  <div className="flex flex-col gap-0.5 text-[9px] text-[#64748B] font-semibold">
                    <span>📄 Documents</span>
                    <span>🗄️ Vector DB</span>
                    <span>🕸️ Graph</span>
                    <span>⚡ Real-time</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-end">
                {/* MCP Tools Card */}
                <div className="pointer-events-auto bg-white/85 backdrop-blur-md border border-white/70 shadow-sm rounded-xl p-2.5 max-w-[140px]">
                  <span className="text-[10px] font-extrabold text-[#181B21] uppercase tracking-wider block mb-1">
                    ⚙️ MCP Tools
                  </span>
                  <div className="flex flex-col gap-0.5 text-[9px] text-[#64748B] font-semibold">
                    <span>📁 Filesystem</span>
                    <span>🌐 Web Search</span>
                    <span>🛢️ Database</span>
                    <span>🔌 API Connect</span>
                  </div>
                </div>

                {/* Memory Card */}
                <div className="pointer-events-auto bg-white/85 backdrop-blur-md border border-white/70 shadow-sm rounded-xl p-2.5 max-w-[140px]">
                  <span className="text-[10px] font-extrabold text-[#181B21] uppercase tracking-wider block mb-1">
                    🧠 Memory
                  </span>
                  <div className="flex flex-col gap-0.5 text-[9px] text-[#64748B] font-semibold">
                    <span>⏳ Short-term</span>
                    <span>💾 Long-term</span>
                    <span>👤 User Context</span>
                    <span>🔄 Session Data</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Heading & Subtitle */}
          <div className="text-center mb-5">
            <h3 className="text-base font-extrabold text-[#181B21] flex items-center justify-center gap-2">
              <Bot size={18} className="text-[#FF6234]" />
              Enter OS command prompt
            </h3>
            <p className="text-xs text-[#64748B] mt-1 max-w-lg mx-auto font-medium">
              Provide an instruction query. AegisAI specialized agents will plan, gather facts, call MCP tools, and update database memory.
            </p>
          </div>

          {/* Prompt Bar Input */}
          <form onSubmit={handleSubmit} className="relative flex items-center">
            <div className="w-full bg-[#FAF8F5] border border-[#E8E2D6] rounded-2xl p-2 pl-4 pr-14 shadow-xs flex items-center gap-3 focus-within:border-[#FF6234] focus-within:bg-white transition-all">
              <span className="text-xs text-[#FF6234] font-bold">&gt;</span>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type system instruction..."
                className="w-full bg-transparent text-xs sm:text-sm text-[#181B21] placeholder-[#94A0B2] outline-none font-medium"
              />
              <button 
                type="submit"
                disabled={isRunning}
                className="absolute right-3.5 w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FF7644] to-[#FA4C1E] text-white flex items-center justify-center shadow-md shadow-orange-500/20 hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                <Send size={15} />
              </button>
            </div>
          </form>

        </div>

        {/* Right 1 Column: Execution Stage Logs */}
        <div className="lg:col-span-1 light-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3 mb-4">
              <h3 className="text-xs font-bold text-[#181B21] uppercase tracking-wider flex items-center gap-2">
                <Activity size={14} className="text-[#FF6234]" />
                Execution Stage Logs
              </h3>
              <ChevronUp size={14} className="text-[#94A3B8]" />
            </div>

            {/* 5 Stages Sequence List */}
            <div className="flex flex-col gap-4">
              {steps.map((st) => {
                const isCurrent = currentStep === st.id;
                const isPassed = currentStep > st.id || (!isRunning && currentStep === 0 && stageTimes[st.id] !== '--:--');

                return (
                  <div 
                    key={st.id} 
                    className={`p-3 rounded-2xl border transition-all ${
                      isCurrent 
                        ? 'bg-[#FFF7F2] border-[#FF6234] shadow-xs' 
                        : isPassed 
                        ? 'bg-white border-[#E8E2D6]' 
                        : 'bg-[#FAF8F5] border-[#EFEAE2] opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold border ${st.color}`}>
                          {st.id}
                        </div>
                        <h4 className="text-xs font-bold text-[#181B21]">{st.label}</h4>
                      </div>
                      <span className="text-[10px] font-mono text-[#94A3B8] font-semibold">
                        {stageTimes[st.id]}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#64748B] mt-1.5 ml-8 leading-snug">
                      {st.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Telemetry Footer */}
          <div className="mt-6 pt-4 border-t border-[#EFEAE2] grid grid-cols-2 gap-2 text-[10px] font-mono text-[#64748B]">
            <div>
              <span className="text-[#94A0B2] block">LLM TEMPERATURE:</span>
              <span className="font-bold text-[#181B21]">0.2</span>
            </div>
            <div>
              <span className="text-[#94A0B2] block">TOP_P:</span>
              <span className="font-bold text-[#181B21]">0.95</span>
            </div>
            <div>
              <span className="text-[#94A0B2] block">REASONING LOOPS:</span>
              <span className="font-bold text-[#10B981]">active</span>
            </div>
            <div>
              <span className="text-[#94A0B2] block">TOKEN COST:</span>
              <span className="font-bold text-[#FF6234]">$0.00014</span>
            </div>
          </div>

        </div>

      </div>

      {/* Bottom Row: System Metrics (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* CPU Usage */}
        <div className="light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">CPU Usage</span>
            <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center">
              <Cpu size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#181B21]">42%</span>
            <span className="text-[11px] font-bold text-[#10B981]">Normal load</span>
          </div>
          {/* Smooth wave simulation */}
          <div className="mt-3 h-5 flex items-end gap-1">
            {[30, 45, 25, 60, 40, 50, 42].map((v, i) => (
              <div key={i} className="flex-1 bg-[#10B981] rounded-sm opacity-80" style={{ height: `${v}%` }}></div>
            ))}
          </div>
        </div>

        {/* Memory Usage */}
        <div className="light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Memory Usage</span>
            <div className="w-8 h-8 rounded-xl bg-[#F5F3FF] text-[#7C3AED] flex items-center justify-center">
              <HardDrive size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#181B21]">68%</span>
            <span className="text-[11px] font-bold text-[#7C3AED]">Optimal cache</span>
          </div>
          <div className="mt-3 h-5 flex items-end gap-1">
            {[50, 65, 70, 60, 80, 75, 68].map((v, i) => (
              <div key={i} className="flex-1 bg-[#7C3AED] rounded-sm opacity-80" style={{ height: `${v}%` }}></div>
            ))}
          </div>
        </div>

        {/* Storage Usage */}
        <div className="light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Storage Usage</span>
            <div className="w-8 h-8 rounded-xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center">
              <Database size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#181B21]">36%</span>
            <span className="text-[11px] font-bold text-[#EA580C]">5.5 MB / 1 GB</span>
          </div>
          <div className="mt-3 h-5 flex items-end gap-1">
            {[20, 30, 25, 40, 35, 38, 36].map((v, i) => (
              <div key={i} className="flex-1 bg-[#EA580C] rounded-sm opacity-80" style={{ height: `${v}%` }}></div>
            ))}
          </div>
        </div>

        {/* Active Agents */}
        <div className="light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Active Agents</span>
            <div className="w-8 h-8 rounded-xl bg-[#FFF2EB] text-[#FF6234] flex items-center justify-center">
              <Bot size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#181B21]">6 / 7</span>
            <span className="text-[11px] font-bold text-[#64748B]">2 offline</span>
          </div>
          <div className="mt-3 h-5 flex items-end gap-1">
            {[70, 85, 90, 80, 100, 95, 86].map((v, i) => (
              <div key={i} className="flex-1 bg-[#FF6234] rounded-sm opacity-80" style={{ height: `${v}%` }}></div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
