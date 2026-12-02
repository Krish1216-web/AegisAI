import React, { useState } from 'react';
import { Bookmark, Search, Pin, Download, Plus } from 'lucide-react';

export default function UserMemory({ triggerNotification }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [newMemoryText, setNewMemoryText] = useState('');
  const [memories, setMemories] = useState([
    { id: '1', type: 'preference', text: 'Operator prefers FastAPI for Python backends and Vite + React for modern frontend UIs.', date: '2026-07-24 10:14', pinned: true, tags: ['tech', 'api', 'react'] },
    { id: '2', type: 'session', text: 'Analyzed local CP competitive programming folder containing Lab1.cpp and Main.java.', date: '2026-07-24 15:48', pinned: false, tags: ['session', 'cpp', 'workspace'] },
    { id: '3', type: 'long-term', text: 'Knowledge graph database schema includes entities, relationship attributes, and metadata strength logs.', date: '2026-07-24 10:15', pinned: true, tags: ['database', 'postgres', 'schema'] },
    { id: '4', type: 'preference', text: 'User configures local embeddings on CPU to avoid active internet API token pings.', date: '2026-07-24 10:18', pinned: false, tags: ['security', 'offline', 'embeddings'] }
  ]);

  const filteredMemories = memories
    .filter(m => filter === 'all' ? true : m.type === filter)
    .filter(m => m.text.toLowerCase().includes(search.toLowerCase()) || m.tags.some(t => t.toLowerCase().includes(search.toLowerCase())));

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(filteredMemories, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'aegisai-memory-vectors.json';
    link.click();
    URL.revokeObjectURL(url);
    triggerNotification?.('Export Complete', `Exported ${filteredMemories.length} memory records as JSON.`);
  };

  const handleAddMemory = (e) => {
    e.preventDefault();
    if (!newMemoryText.trim()) return;
    const item = {
      id: String(Date.now()),
      type: filter === 'all' ? 'long-term' : filter,
      text: newMemoryText.trim(),
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      pinned: false,
      tags: ['user', 'custom']
    };
    setMemories((prev) => [item, ...prev]);
    setNewMemoryText('');
    triggerNotification?.('Memory Saved', 'Stored new cognitive memory record.');
  };

  const togglePin = (id) => {
    setMemories((prev) => prev.map((m) => (m.id === id ? { ...m, pinned: !m.pinned } : m)));
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-12">
      {/* Header title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center text-[#7C3AED] shadow-sm">
            <Bookmark size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#181B21] tracking-tight">
              Memory Explorer
            </h1>
            <p className="text-xs text-[#64748B] font-medium">Search and filter active cognitive preferences stored in local vector embeddings.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="px-4 py-2 rounded-xl bg-white border border-[#E8E2D6] text-xs font-bold text-[#181B21] shadow-sm hover:bg-[#FAF8F5] flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Download size={14} className="text-[#64748B]" />
          <span>Export Vectors</span>
        </button>
      </div>

      {/* Add Memory Bar */}
      <form onSubmit={handleAddMemory} className="light-card p-3 flex gap-2 items-center">
        <input
          type="text"
          value={newMemoryText}
          onChange={(e) => setNewMemoryText(e.target.value)}
          placeholder="Add a new memory or preference note..."
          className="bg-[#FAF8F5] border border-[#EAE3D6] rounded-xl py-2 px-3.5 text-xs text-[#181B21] flex-1 outline-none font-medium focus:border-[#FF6234]"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl btn-primary-coral text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={14} />
          <span>Save Memory</span>
        </button>
      </form>

      {/* Search & Filters */}
      <div className="light-card p-3 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A0B2]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search cognitive vectors and tags (e.g. FastAPI)..."
            className="bg-[#FAF8F5] border border-[#EAE3D6] rounded-xl py-2 pl-9 pr-4 text-xs text-[#181B21] w-full outline-none font-medium focus:border-[#FF6234]"
          />
        </div>
        <div className="flex gap-1.5 w-full md:w-auto overflow-x-auto">
          {['all', 'preference', 'long-term', 'session'].map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${filter === t
                  ? 'bg-[#FF6234] text-white shadow-xs'
                  : 'text-[#64748B] hover:bg-[#FAF8F5] hover:text-[#181B21]'
                }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Memories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredMemories.map((m) => (
          <div key={m.id} className="light-card p-5 flex flex-col justify-between hover:-translate-y-0.5 transition-all">
            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${m.type === 'preference'
                    ? 'bg-[#E8F8F2] text-[#059669]'
                    : m.type === 'long-term'
                      ? 'bg-[#F5F3FF] text-[#7C3AED]'
                      : 'bg-[#EFF6FF] text-[#2563EB]'
                  }`}>
                  {m.type}
                </span>
                <button
                  type="button"
                  onClick={() => togglePin(m.id)}
                  title={m.pinned ? 'Unpin memory' : 'Pin memory'}
                  className="p-1 rounded-md hover:bg-[#FAF8F5] cursor-pointer"
                >
                  <Pin size={12} className={m.pinned ? 'text-[#FF6234]' : 'text-[#94A0B2]'} />
                </button>
              </div>
              <p className="text-xs text-[#181B21] font-medium leading-relaxed mt-2">{m.text}</p>
            </div>

            <div className="mt-4 pt-3 border-t border-[#EFEAE2] flex justify-between items-center text-[10px] text-[#94A0B2]">
              <div className="flex gap-1.5">
                {m.tags.map((t) => (
                  <span key={t} className="bg-[#FAF8F5] px-1.5 py-0.5 rounded text-[#64748B]">#{t}</span>
                ))}
              </div>
              <span>{m.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
