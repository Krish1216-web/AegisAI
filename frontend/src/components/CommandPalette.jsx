import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bot, Database, Server, Key, LogOut, Terminal, Info, LayoutDashboard, Workflow, TrendingUp, FileText, ArrowRight, Bookmark, GitBranch, CheckSquare, Calendar, Moon, Sun, ShieldCheck, Users } from 'lucide-react';

export default function CommandPalette({ onClose, role, theme, toggleTheme, onSwitchRole }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const allCommands = [
    {
      id: 'nav-dashboard',
      label: 'Dashboard',
      subtitle: 'Primary workspace telemetry & operational widgets',
      icon: <LayoutDashboard size={15} className="text-[#FF6234]" />,
      action: () => navigate(role === 'admin' ? '/admin/dashboard' : '/user/dashboard'),
      roles: ['user', 'admin']
    },
    {
      id: 'nav-workspace',
      label: 'AI Workspace',
      subtitle: 'OS command prompt & 5-stage execution pipeline',
      icon: <Bot size={15} className="text-[#0284C7]" />,
      action: () => navigate(role === 'admin' ? '/admin/agents' : '/user/chat'),
      roles: ['user', 'admin']
    },
    {
      id: 'nav-workflows',
      label: 'Workflow Builder',
      subtitle: 'Visual node orchestration & MCP execution canvas',
      icon: <Workflow size={15} className="text-[#10B981]" />,
      action: () => navigate('/user/workflows'),
      roles: ['user']
    },
    {
      id: 'nav-mcp',
      label: 'MCP Marketplace',
      subtitle: 'Connect GitHub, AWS, Notion, Slack & database daemons',
      icon: <Server size={15} className="text-[#7C3AED]" />,
      action: () => navigate(role === 'admin' ? '/admin/mcp' : '/user/mcp-marketplace'),
      roles: ['user', 'admin']
    },
    {
      id: 'nav-reports',
      label: 'Reports Compiler',
      subtitle: 'Compile comprehensive audit records in PDF, DOCX, XLSX',
      icon: <TrendingUp size={15} className="text-[#F59E0B]" />,
      action: () => navigate('/user/reports'),
      roles: ['user']
    },
    {
      id: 'nav-docs',
      label: 'Documents Hub',
      subtitle: 'Index knowledge files & vector embeddings',
      icon: <FileText size={15} className="text-[#2563EB]" />,
      action: () => navigate('/user/documents'),
      roles: ['user']
    },
    {
      id: 'nav-agents',
      label: 'Agents Marketplace',
      subtitle: 'Browse and install specialized AI agents',
      icon: <Users size={15} className="text-[#059669]" />,
      action: () => navigate('/user/ai-marketplace'),
      roles: ['user']
    },
    {
      id: 'nav-memory',
      label: 'Memory Explorer',
      subtitle: 'Search, pin, and export vector cognitive memories',
      icon: <Bookmark size={15} className="text-[#7C3AED]" />,
      action: () => navigate('/user/memory'),
      roles: ['user']
    },
    {
      id: 'nav-graph',
      label: 'Knowledge Graph',
      subtitle: 'Inspect interactive entity relationships & graph nodes',
      icon: <GitBranch size={15} className="text-[#0284C7]" />,
      action: () => navigate('/user/graph'),
      roles: ['user']
    },
    {
      id: 'nav-tasks',
      label: 'Tasks Board',
      subtitle: 'Manage pending, running, and completed agent tasks',
      icon: <CheckSquare size={15} className="text-[#FF6234]" />,
      action: () => navigate('/user/tasks'),
      roles: ['user']
    },
    {
      id: 'nav-calendar',
      label: 'Schedule & Calendar',
      subtitle: 'View and add scheduled agent runs & deadlines',
      icon: <Calendar size={15} className="text-[#EA580C]" />,
      action: () => navigate('/user/calendar'),
      roles: ['user']
    },
    {
      id: 'action-theme',
      label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
      subtitle: 'Toggle application appearance theme',
      icon: theme === 'dark' ? <Sun size={15} className="text-[#F59E0B]" /> : <Moon size={15} className="text-[#6366F1]" />,
      action: () => toggleTheme && toggleTheme(),
      roles: ['user', 'admin']
    },
    {
      id: 'action-switch-portal',
      label: role === 'admin' ? 'Switch to User Portal' : 'Switch to Admin Portal',
      subtitle: 'Toggle between User Workspace and Admin Controller',
      icon: <ShieldCheck size={15} className="text-[#7C3AED]" />,
      action: () => {
        const nextRole = role === 'admin' ? 'user' : 'admin';
        onSwitchRole && onSwitchRole(nextRole);
        navigate(nextRole === 'admin' ? '/admin/dashboard' : '/user/dashboard');
      },
      roles: ['user', 'admin']
    }
  ];

  const filteredCommands = allCommands.filter(c =>
    c.roles.includes(role || 'user') &&
    (c.label.toLowerCase().includes(query.toLowerCase()) || c.subtitle.toLowerCase().includes(query.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#181B21]/30 backdrop-blur-sm flex items-start justify-center pt-24 px-4 animate-fade-in">
      <div
        ref={containerRef}
        className="w-full max-w-xl bg-white border border-[#E8E2D6] rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="p-4 border-b border-[#EFEAE2] flex items-center gap-3 bg-[#FAF8F5]">
          <Search size={18} className="text-[#8B96A8]" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search commands, agents, tools... (Esc to close)"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
                filteredCommands[selectedIndex].action();
                onClose();
              }
            }}
            className="w-full bg-transparent text-[#181B21] text-sm outline-none placeholder-[#9BA5B6] font-medium"
          />
          <kbd className="text-[10px] font-mono bg-[#EAE4D9] text-[#556070] px-2 py-0.5 rounded">ESC</kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filteredCommands.length > 0 ? (
            filteredCommands.map((item, idx) => (
              <div
                key={item.id}
                onClick={() => {
                  item.action();
                  onClose();
                }}
                className={`p-3 rounded-xl flex items-center justify-between cursor-pointer transition-all ${selectedIndex === idx ? 'bg-[#FFF3EC] text-[#181B21]' : 'hover:bg-[#F8F5F0] text-[#333C4A]'
                  }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-white border border-[#EAE3D6] shadow-sm">
                    {item.icon}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-[#181B21]">{item.label}</h5>
                    <p className="text-[11px] text-[#717F94]">{item.subtitle}</p>
                  </div>
                </div>
                <ArrowRight size={14} className="text-[#A0ABC0]" />
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-xs text-[#8A96A8]">No matching commands found.</div>
          )}
        </div>
      </div>
    </div>
  );
}
