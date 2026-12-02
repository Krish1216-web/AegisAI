import React, { useState } from 'react';
import { 
  Server, 
  Search, 
  CheckCircle2, 
  Plus, 
  Layers, 
  ExternalLink, 
  Zap, 
  Activity, 
  Clock, 
  TrendingUp, 
  BarChart3, 
  Grid, 
  List, 
  ChevronDown, 
  MoreHorizontal,
  Cloud,
  Database,
  MessageSquare,
  Cpu,
  Power
} from 'lucide-react';

export default function UserMcpMarket({ triggerNotification }) {
  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');

  const [servers, setServers] = useState([
    {
      id: 'github',
      name: 'GitHub Server',
      tag: 'OFFICIAL',
      tagColor: 'bg-[#EDE9FE] text-[#6366F1] border-[#DDD6FE]',
      iconEmoji: '🐱',
      iconBg: 'from-[#1F242F] to-[#3B4353]',
      desc: 'Read repositories, PRs, issues, and commit history.',
      latency: '32 ms',
      queries: '1.2K',
      uptime: '99.9%',
      status: 'connected',
      category: 'Official'
    },
    {
      id: 'aws',
      name: 'AWS Cloud Registry',
      tag: 'OFFICIAL',
      tagColor: 'bg-[#EDE9FE] text-[#6366F1] border-[#DDD6FE]',
      iconEmoji: '☁️',
      iconBg: 'from-[#FF9900] to-[#E68A00]',
      desc: 'Interact with AWS services and resource information.',
      latency: '48 ms',
      queries: '856',
      uptime: '99.8%',
      status: 'connected',
      category: 'Official'
    },
    {
      id: 'slack',
      name: 'Slack Daemon',
      tag: 'COMMUNITY',
      tagColor: 'bg-[#FAF5FF] text-[#9333EA] border-[#F3E8FF]',
      iconEmoji: '🧩',
      iconBg: 'from-[#4A154B] to-[#611F69]',
      desc: 'Read and send messages, manage channels and users.',
      latency: '28 ms',
      queries: '2.4K',
      uptime: '99.9%',
      status: 'connected',
      category: 'Community'
    },
    {
      id: 'notion',
      name: 'Notion Database Node',
      tag: 'OFFICIAL',
      tagColor: 'bg-[#EDE9FE] text-[#6366F1] border-[#DDD6FE]',
      iconEmoji: '📓',
      iconBg: 'from-[#181B21] to-[#2D3748]',
      desc: 'Access and manage Notion pages, databases and content.',
      latency: '36 ms',
      queries: '1.1K',
      uptime: '99.7%',
      status: 'connected',
      category: 'Official'
    },
    {
      id: 'mysql',
      name: 'MySQL Connector',
      tag: 'OFFICIAL',
      tagColor: 'bg-[#EDE9FE] text-[#6366F1] border-[#DDD6FE]',
      iconEmoji: '🐬',
      iconBg: 'from-[#00758F] to-[#005B6F]',
      desc: 'Execute database queries and manage data schemas.',
      latency: '42 ms',
      queries: '2.8K',
      uptime: '99.9%',
      status: 'connected',
      category: 'Official'
    },
    {
      id: 'postgres',
      name: 'PostgreSQL Server',
      tag: 'OFFICIAL',
      tagColor: 'bg-[#EDE9FE] text-[#6366F1] border-[#DDD6FE]',
      iconEmoji: '🐘',
      iconBg: 'from-[#336791] to-[#244A6B]',
      desc: 'Interact with PostgreSQL databases and run queries.',
      latency: '38 ms',
      queries: '1.9K',
      uptime: '99.8%',
      status: 'connected',
      category: 'Official'
    },
    {
      id: 'docker',
      name: 'Docker Daemon',
      tag: 'COMMUNITY',
      tagColor: 'bg-[#FAF5FF] text-[#9333EA] border-[#F3E8FF]',
      iconEmoji: '🐳',
      iconBg: 'from-[#2496ED] to-[#1D78BE]',
      desc: 'Manage containers, images and deployments.',
      latency: '55 ms',
      queries: '620',
      uptime: '99.5%',
      status: 'disconnected',
      category: 'Community'
    },
    {
      id: 'discord',
      name: 'Discord Webhook Hub',
      tag: 'COMMUNITY',
      tagColor: 'bg-[#FAF5FF] text-[#9333EA] border-[#F3E8FF]',
      iconEmoji: '👾',
      iconBg: 'from-[#5865F2] to-[#4752C4]',
      desc: 'Send notifications and manage webhook integrations.',
      latency: '46 ms',
      queries: '930',
      uptime: '99.7%',
      status: 'disconnected',
      category: 'Community'
    }
  ]);

  const handleToggle = (id) => {
    setServers(prev => prev.map(s => {
      if (s.id === id) {
        const next = s.status === 'connected' ? 'disconnected' : 'connected';
        triggerNotification(
          next === 'connected' ? 'MCP Connector Linked' : 'MCP Connector Detached',
          `${s.name} is now ${next}.`
        );
        return { ...s, status: next };
      }
      return s;
    }));
  };

  const filtered = servers.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || 
                          s.desc.toLowerCase().includes(search.toLowerCase());
    if (activeTab === 'Connected') return matchesSearch && s.status === 'connected';
    if (activeTab === 'Available') return matchesSearch && s.status === 'disconnected';
    if (activeTab === 'Official') return matchesSearch && s.category === 'Official';
    if (activeTab === 'Community') return matchesSearch && s.category === 'Community';
    return matchesSearch;
  });

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-12 font-sans">
      
      {/* 1. Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#E8F8F2] border border-[#C8EFDE] flex items-center justify-center shrink-0 shadow-sm text-[#059669]">
            <Server size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#181B21] tracking-tight">
              Model Context Protocol (MCP) Marketplace
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5 font-medium">
              Connect your AI agents to external tools, data sources, and services.
            </p>
          </div>
        </div>

        <button 
          type="button"
          onClick={() => triggerNotification('Add MCP', 'Enter custom transport socket endpoint')}
          className="px-4 py-2.5 rounded-xl bg-white border border-[#E8E2D6] text-xs font-bold text-[#181B21] shadow-sm hover:bg-[#FAF8F5] transition-all flex items-center gap-2 cursor-pointer self-start md:self-auto"
        >
          <Plus size={15} className="text-[#FF6234]" />
          <span>Add Custom MCP Server</span>
        </button>
      </div>

      {/* 2. 4 Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Active Connections */}
        <div className="light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Active Connections</span>
            <div className="w-8 h-8 rounded-xl bg-[#ECFDF5] flex items-center justify-center text-[#10B981]">
              <Server size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#181B21]">5 / 6</span>
            <span className="text-[11px] font-bold text-[#64748B]">3 active • 1 pending</span>
          </div>
          <div className="mt-3 flex items-end gap-1 h-6">
            {[30, 60, 45, 90, 75, 100].map((h, i) => (
              <div key={i} className="flex-1 bg-[#10B981] rounded-sm opacity-80" style={{ height: `${h}%` }}></div>
            ))}
          </div>
        </div>

        {/* Available MCP Servers */}
        <div className="light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Available MCP Servers</span>
            <div className="w-8 h-8 rounded-xl bg-[#F5F3FF] flex items-center justify-center text-[#7C3AED]">
              <Layers size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#181B21]">8</span>
            <span className="text-[11px] font-bold text-[#64748B]">From official & registries</span>
          </div>
          <div className="mt-3 flex items-end gap-1 h-6">
            {[40, 50, 70, 85, 60, 95].map((h, i) => (
              <div key={i} className="flex-1 bg-[#7C3AED] rounded-sm opacity-80" style={{ height: `${h}%` }}></div>
            ))}
          </div>
        </div>

        {/* Avg. Ping Latency */}
        <div className="light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Avg. Ping Latency</span>
            <div className="w-8 h-8 rounded-xl bg-[#FFF7ED] flex items-center justify-center text-[#EA580C]">
              <Zap size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#181B21]">24.8 ms</span>
            <span className="text-[11px] font-bold text-[#10B981]">↓ 12% from last week</span>
          </div>
          <div className="mt-3 flex items-end gap-1 h-6">
            {[90, 80, 65, 50, 40, 30].map((h, i) => (
              <div key={i} className="flex-1 bg-[#EA580C] rounded-sm opacity-80" style={{ height: `${h}%` }}></div>
            ))}
          </div>
        </div>

        {/* Total API Requests */}
        <div className="light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Total API Requests</span>
            <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] flex items-center justify-center text-[#2563EB]">
              <Cloud size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#181B21]">16.1K</span>
            <span className="text-[11px] font-bold text-[#2563EB]">+2.3K today</span>
          </div>
          <div className="mt-3 flex items-end gap-1 h-6">
            {[40, 55, 60, 75, 80, 100].map((h, i) => (
              <div key={i} className="flex-1 bg-[#2563EB] rounded-sm opacity-80" style={{ height: `${h}%` }}></div>
            ))}
          </div>
        </div>

      </div>

      {/* 3. Filter and Search Bar */}
      <div className="light-card p-3 flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto">
          {['All', 'Connected', 'Available', 'Official', 'Community'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-[#FF6234] text-white shadow-xs'
                  : 'text-[#64748B] hover:bg-[#F3EFE9] hover:text-[#181B21]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search, Sort & View Controls */}
        <div className="flex items-center gap-3 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A0B2]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search MCP servers (e.g. github, slack, database...)"
              className="w-full bg-[#FAF8F5] border border-[#EAE3D6] rounded-xl py-1.5 pl-9 pr-3 text-xs text-[#181B21] placeholder-[#94A0B2] outline-none font-medium focus:border-[#FF6234]"
            />
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#EAE3D6] bg-[#FAF8F5] text-xs font-semibold text-[#181B21] cursor-pointer">
            <span>Sort by: Popularity</span>
            <ChevronDown size={14} className="text-[#94A0B2]" />
          </div>

          <div className="flex items-center bg-[#FAF8F5] border border-[#EAE3D6] rounded-xl p-1">
            <button 
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1 rounded-lg cursor-pointer ${viewMode === 'grid' ? 'bg-[#FF6234] text-white' : 'text-[#64748B]'}`}
            >
              <Grid size={14} />
            </button>
            <button 
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-1 rounded-lg cursor-pointer ${viewMode === 'list' ? 'bg-[#FF6234] text-white' : 'text-[#64748B]'}`}
            >
              <List size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* 4. 8 MCP Server Cards Grid (2 rows of 4 cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map((item) => (
          <div 
            key={item.id} 
            className="light-card p-5 flex flex-col justify-between hover:-translate-y-1 transition-all"
          >
            <div>
              {/* Header with Icon & Badge */}
              <div className="flex items-start justify-between">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr ${item.iconBg} flex items-center justify-center text-2xl shadow-sm text-white`}>
                  <span>{item.iconEmoji}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${item.tagColor}`}>
                    {item.tag}
                  </span>
                  <button type="button" className="text-[#94A0B2] hover:text-[#181B21]">
                    <MoreHorizontal size={14} />
                  </button>
                </div>
              </div>

              {/* Title & Description */}
              <h3 className="text-sm font-bold text-[#181B21] mt-3">{item.name}</h3>
              <p className="text-[11px] text-[#64748B] mt-1 line-clamp-2 leading-relaxed">
                {item.desc}
              </p>
            </div>

            <div>
              {/* 3 Telemetry Metrics */}
              <div className="grid grid-cols-3 gap-1 py-3 my-3 border-y border-[#EFEAE2] text-[10px] text-center">
                <div>
                  <span className="text-[#FF6234] font-bold block">⚡ {item.latency}</span>
                  <span className="text-[#94A0B2]">Latency</span>
                </div>
                <div>
                  <span className="text-[#2563EB] font-bold block">📊 {item.queries}</span>
                  <span className="text-[#94A0B2]">Queries</span>
                </div>
                <div>
                  <span className="text-[#10B981] font-bold block">⏱ {item.uptime}</span>
                  <span className="text-[#94A0B2]">Uptime</span>
                </div>
              </div>

              {/* Status Action Buttons */}
              <div className="flex items-center gap-2">
                {item.status === 'connected' ? (
                  <>
                    <div className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-[#E8F8F2] text-[#059669] text-xs font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
                      <span>Connected</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggle(item.id)}
                      className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-all cursor-pointer"
                    >
                      Disconnect
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-slate-100 text-[#64748B] text-xs font-bold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#EF4444]"></span>
                      <span className="text-rose-600">Disconnected</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggle(item.id)}
                      className="px-4 py-1.5 rounded-xl bg-[#D1FAE5] text-[#059669] hover:bg-[#A7F3D0] text-xs font-bold transition-all cursor-pointer"
                    >
                      Connect
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
