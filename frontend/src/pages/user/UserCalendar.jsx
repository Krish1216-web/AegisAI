import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, Plus, CheckCircle2, Bot, Sparkles } from 'lucide-react';

export default function UserCalendar({ triggerNotification }) {
  const [events, setEvents] = useState([
    { id: '1', title: 'Daily Vector Memory Indexing', time: '09:00 AM', date: 'Today', agent: 'Memory Agent', status: 'scheduled' },
    { id: '2', title: 'PostgreSQL Health & Backup Audit', time: '02:30 PM', date: 'Today', agent: 'Executor Agent', status: 'scheduled' },
    { id: '3', title: 'Weekly Analytics Report Compile', time: '10:00 AM', date: 'Tomorrow', agent: 'Research Agent', status: 'pending' },
    { id: '4', title: 'MCP Registry Sync Check', time: '04:00 PM', date: 'Tomorrow', agent: 'Orchestrator', status: 'completed' }
  ]);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('11:00 AM');
  const [date, setDate] = useState('Today');

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setEvents((prev) => [
      {
        id: String(Date.now()),
        title: title.trim(),
        time,
        date,
        agent: 'Orchestrator',
        status: 'scheduled'
      },
      ...prev
    ]);
    setTitle('');
    triggerNotification('Schedule Updated', 'Added new autonomous agent schedule.');
  };

  const toggleStatus = (id) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === id
          ? { ...ev, status: ev.status === 'completed' ? 'scheduled' : 'completed' }
          : ev
      )
    );
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FFF1EB] border border-[#FED7AA] flex items-center justify-center text-[#FF6234] shadow-sm">
            <CalendarIcon size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#181B21] tracking-tight">Schedule & Calendar</h1>
            <p className="text-xs text-[#64748B] font-medium">Manage upcoming autonomous agent runs and task deadlines.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleAddEvent} className="light-card p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Schedule a new agent task or presentation check..."
          className="flex-1 bg-[#FAF8F5] border border-[#EAE3D6] rounded-xl px-3.5 py-2 text-xs text-[#181B21] outline-none focus:border-[#FF6234]"
        />
        <select
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="bg-[#FAF8F5] border border-[#EAE3D6] rounded-xl px-3 py-2 text-xs text-[#181B21] outline-none"
        >
          <option value="Today">Today</option>
          <option value="Tomorrow">Tomorrow</option>
          <option value="This Week">This Week</option>
        </select>
        <input
          type="text"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="w-full sm:w-28 bg-[#FAF8F5] border border-[#EAE3D6] rounded-xl px-3 py-2 text-xs text-[#181B21] outline-none"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl btn-primary-coral text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus size={14} />
          <span>Add Event</span>
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {events.map((ev) => (
          <div key={ev.id} className="light-card p-5 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className={`text-sm font-bold text-[#181B21] ${ev.status === 'completed' ? 'line-through opacity-60' : ''}`}>
                  {ev.title}
                </h3>
                <div className="flex items-center gap-3 mt-1.5 text-[11px] text-[#64748B]">
                  <span className="flex items-center gap-1">
                    <Clock size={12} className="text-[#FF6234]" />
                    {ev.date} • {ev.time}
                  </span>
                  <span className="flex items-center gap-1">
                    <Bot size={12} className="text-[#059669]" />
                    {ev.agent}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => toggleStatus(ev.id)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer border ${
                  ev.status === 'completed'
                    ? 'bg-[#E8F8F2] text-[#059669] border-[#A7F3D0]'
                    : 'bg-[#FFF1EB] text-[#EA580C] border-[#FED7AA]'
                }`}
              >
                {ev.status === 'completed' ? 'Done' : 'Mark Done'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
