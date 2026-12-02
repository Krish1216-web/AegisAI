import React, { useState } from 'react';
import { 
  Bot, 
  Search, 
  Star, 
  Download, 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  Cpu, 
  Zap, 
  Puzzle, 
  ChevronDown, 
  MoreHorizontal 
} from 'lucide-react';

export default function UserAiMarket({ triggerNotification }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [agents, setAgents] = useState([
    {
      id: 'coding',
      name: 'Coding Agent',
      version: 'v1.2.0',
      desc: 'Write, debug and optimize code across multiple programming languages.',
      iconEmoji: '💻',
      iconBg: 'from-[#0284C7] to-[#0369A1]',
      tags: [
        { label: 'Code Generation', bg: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]' },
        { label: 'Debugging', bg: 'bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]' },
        { label: 'Refactoring', bg: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]' },
        { label: 'Multi-language', bg: 'bg-[#FFF1EB] text-[#EA580C] border-[#FED7AA]' }
      ],
      rating: '4.8',
      ratingCount: '1.2k',
      uses: '12.4k',
      category: 'Development'
    },
    {
      id: 'devops',
      name: 'DevOps & CI/CD Agent',
      version: 'v1.1.4',
      desc: 'Automate deployment, monitor systems and manage CI/CD pipelines.',
      iconEmoji: '⚙️',
      iconBg: 'from-[#FF6234] to-[#EA580C]',
      tags: [
        { label: 'Deployment', bg: 'bg-[#FFE4E6] text-[#E11D48] border-[#FECDD3]' },
        { label: 'Monitoring', bg: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]' },
        { label: 'Infrastructure', bg: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]' },
        { label: 'CI/CD', bg: 'bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]' }
      ],
      rating: '4.6',
      ratingCount: '892',
      uses: '9.1k',
      category: 'Operations'
    },
    {
      id: 'datascience',
      name: 'Data Science Analyst',
      version: 'v1.3.1',
      desc: 'Analyze data, generate insights and build predictive models.',
      iconEmoji: '📊',
      iconBg: 'from-[#8B5CF6] to-[#6D28D9]',
      tags: [
        { label: 'Data Analysis', bg: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]' },
        { label: 'Visualization', bg: 'bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]' },
        { label: 'Machine Learning', bg: 'bg-[#FFF7ED] text-[#EA580C] border-[#FED7AA]' },
        { label: 'Prediction', bg: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]' }
      ],
      rating: '4.7',
      ratingCount: '1.1k',
      uses: '10.8k',
      category: 'Analysis'
    },
    {
      id: 'financial',
      name: 'Financial Auditor',
      version: 'v1.0.9',
      desc: 'Review financial data, detect anomalies and ensure compliance.',
      iconEmoji: '🪙',
      iconBg: 'from-[#F59E0B] to-[#D97706]',
      tags: [
        { label: 'Risk Analysis', bg: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]' },
        { label: 'Fraud Detection', bg: 'bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]' },
        { label: 'Compliance', bg: 'bg-[#FFF7ED] text-[#EA580C] border-[#FED7AA]' },
        { label: 'Report Generation', bg: 'bg-[#FFE4E6] text-[#E11D48] border-[#FECDD3]' }
      ],
      rating: '4.5',
      ratingCount: '643',
      uses: '6.2k',
      category: 'Productivity'
    },
    {
      id: 'medical',
      name: 'Medical Research Assistant',
      version: 'v1.1.2',
      desc: 'Search medical literature, summarize research and extract key insights.',
      iconEmoji: '🩺',
      iconBg: 'from-[#EF4444] to-[#B91C1C]',
      tags: [
        { label: 'Literature Search', bg: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]' },
        { label: 'Summarization', bg: 'bg-[#FFE4E6] text-[#E11D48] border-[#FECDD3]' },
        { label: 'Evidence Extraction', bg: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]' },
        { label: 'Medical NLP', bg: 'bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]' }
      ],
      rating: '4.6',
      ratingCount: '781',
      uses: '7.9k',
      category: 'Research'
    },
    {
      id: 'legal',
      name: 'Legal Compliance Audit Node',
      version: 'v1.0.8',
      desc: 'Analyze policies, check compliance and identify potential risks.',
      iconEmoji: '⚖️',
      iconBg: 'from-[#475569] to-[#1E293B]',
      tags: [
        { label: 'Policy Analysis', bg: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]' },
        { label: 'Risk Detection', bg: 'bg-[#FFE4E6] text-[#E11D48] border-[#FECDD3]' },
        { label: 'Regulation Mapping', bg: 'bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]' },
        { label: 'Audit Reports', bg: 'bg-slate-100 text-slate-800 border-slate-300' }
      ],
      rating: '4.4',
      ratingCount: '512',
      uses: '5.6k',
      category: 'Security'
    }
  ]);

  const handleInstall = (name) => {
    triggerNotification('Agent Installer', `Deploying ${name} to your active agent cluster.`);
  };

  const filtered = agents.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.desc.toLowerCase().includes(searchQuery.toLowerCase());
    if (activeCategory === 'All') return matchesSearch;
    return matchesSearch && item.category === activeCategory;
  });

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-12 font-sans select-none">
      
      {/* 1. Header Banner matching Image 4 */}
      <div className="light-card p-6 md:p-7 bg-gradient-to-r from-[#FFFBF8] to-[#FFF5EF] border-[#EFE5DA] relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="z-10">
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#181B21] tracking-tight">
            AI Agent Center & Marketplace
          </h1>
          <p className="text-xs md:text-sm text-[#64748B] mt-1 font-medium">
            Explore and deploy specialized autonomous agents to handle complex workflows.
          </p>
        </div>

        {/* Right side floating slogan */}
        <div className="z-10 bg-white/95 backdrop-blur-md border border-[#EDE4D8] rounded-2xl p-3 shadow-md max-w-xs text-right">
          <p className="text-xs font-bold text-[#181B21] italic leading-snug">
            “Agents that work. Ideas that grow.”
          </p>
        </div>
      </div>

      {/* 2. 3 Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Installed Agents */}
        <div className="light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Installed Agents</span>
            <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] text-[#10B981] flex items-center justify-center">
              <Bot size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#181B21]">2</span>
            <span className="text-[11px] font-bold text-[#10B981]">↑ +1 this week</span>
          </div>
          <div className="mt-3 flex items-end gap-1 h-6">
            {[30, 45, 60, 80, 70, 95].map((val, idx) => (
              <div key={idx} className="flex-1 bg-[#10B981] rounded-sm opacity-80" style={{ height: `${val}%` }}></div>
            ))}
          </div>
        </div>

        {/* Available Plugins */}
        <div className="light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Available Plugins</span>
            <div className="w-8 h-8 rounded-xl bg-[#F5F3FF] text-[#7C3AED] flex items-center justify-center">
              <Puzzle size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#181B21]">6</span>
            <span className="text-[11px] font-bold text-[#7C3AED]">↑ +2 new this week</span>
          </div>
          <div className="mt-3 flex items-end gap-1 h-6">
            {[40, 50, 65, 80, 60, 90].map((val, idx) => (
              <div key={idx} className="flex-1 bg-[#7C3AED] rounded-sm opacity-80" style={{ height: `${val}%` }}></div>
            ))}
          </div>
        </div>

        {/* Daily Agent Operations */}
        <div className="light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Daily Agent Operations</span>
            <div className="w-8 h-8 rounded-xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center">
              <Zap size={18} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#181B21]">43,921</span>
            <span className="text-[11px] font-bold text-[#10B981]">↑ 18% from last week</span>
          </div>
          <div className="mt-3 flex items-end gap-1 h-6">
            {[50, 70, 60, 85, 75, 100].map((val, idx) => (
              <div key={idx} className="flex-1 bg-[#EA580C] rounded-sm opacity-80" style={{ height: `${val}%` }}></div>
            ))}
          </div>
        </div>

      </div>

      {/* 3. Filter Bar */}
      <div className="light-card p-3 flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full lg:w-72">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A0B2]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search agents (e.g. coding, research, analysis...)"
            className="w-full bg-[#FAF8F5] border border-[#EAE3D6] rounded-xl py-2 pl-9 pr-3 text-xs text-[#181B21] placeholder-[#94A0B2] outline-none font-medium focus:border-[#FF6234]"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto">
          {['All', 'Research', 'Development', 'Analysis', 'Productivity', 'Security', 'Operations'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeCategory === cat
                  ? 'bg-[#FF6234] text-white shadow-xs'
                  : 'text-[#64748B] hover:bg-[#FAF8F5] hover:text-[#181B21]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#EAE3D6] bg-[#FAF8F5] text-xs font-semibold text-[#181B21] cursor-pointer">
          <span>Sort by: Popularity</span>
          <ChevronDown size={14} className="text-[#94A0B2]" />
        </div>
      </div>

      {/* 4. 6 Agent Cards Grid (3x2) matching Image 4 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((item) => (
          <div key={item.id} className="light-card p-5 flex flex-col justify-between hover:-translate-y-1 transition-all">
            <div>
              {/* Header with 3D avatar & Version badge */}
              <div className="flex items-start justify-between">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${item.iconBg} flex items-center justify-center text-3xl shadow-sm text-white`}>
                  <span>{item.iconEmoji}</span>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">
                  {item.version}
                </span>
              </div>

              {/* Title & Description */}
              <h3 className="text-base font-extrabold text-[#181B21] mt-3">{item.name}</h3>
              <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                {item.desc}
              </p>

              {/* 4 Feature Tags */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {item.tags.map((t, idx) => (
                  <span key={idx} className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${t.bg}`}>
                    {t.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Footer with Rating, Uses, and Install Button */}
            <div className="mt-5 pt-3 border-t border-[#EFEAE2] flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-[#64748B]">
                <div className="flex items-center gap-1 font-bold text-[#F59E0B]">
                  <Star size={13} fill="#F59E0B" />
                  <span>{item.rating} ({item.ratingCount})</span>
                </div>
                <div className="flex items-center gap-1 font-mono text-[11px] text-[#94A0B2]">
                  <Download size={12} />
                  <span>{item.uses} uses</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleInstall(item.name)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF7644] to-[#FA4C1E] text-white text-xs font-bold shadow-md shadow-orange-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Download size={13} />
                <span>Install</span>
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
