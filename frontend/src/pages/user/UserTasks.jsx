import React, { useState } from 'react';
import { ListTodo, CheckCircle2, Clock, AlertCircle, Plus, Play, Sparkles, ArrowRight } from 'lucide-react';

export default function UserTasks({ triggerNotification }) {
  const [tasks, setTasks] = useState([
    { id: '1', name: 'Extract project imports', column: 'completed', priority: 'high', agent: 'Research', time: '12s', deadline: 'Today' },
    { id: '2', name: 'Backup workspace files', column: 'running', priority: 'medium', agent: 'Executor', time: '34s', deadline: 'Today' },
    { id: '3', name: 'Vectorise user settings', column: 'pending', priority: 'low', agent: 'Memory', time: 'Pending', deadline: 'Tomorrow' },
    { id: '4', name: 'Re-run SQLite constraints', column: 'pending', priority: 'high', agent: 'Executor', time: 'Pending', deadline: 'Today' }
  ]);

  const handleCreateTask = () => {
    const newTask = {
      id: String(tasks.length + 1),
      name: `User custom task #${tasks.length + 1}`,
      column: 'pending',
      priority: 'medium',
      agent: 'Orchestrator',
      time: 'Pending',
      deadline: 'Tomorrow'
    };
    setTasks(prev => [...prev, newTask]);
    triggerNotification('Task Created', 'Added new task item to Pending queue.');
  };

  const moveTask = (taskId, nextCol) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, column: nextCol, time: nextCol === 'running' ? '1s' : (nextCol === 'completed' ? '12s' : 'Pending') } : t));
    triggerNotification('Task Shifted', `Task #${taskId} moved to: ${nextCol.toUpperCase()}`);
  };

  const getPriorityColor = (prio) => {
    switch (prio) {
      case 'high': return 'text-rose-600 border-rose-200 bg-rose-50';
      case 'medium': return 'text-amber-600 border-amber-200 bg-amber-50';
      default: return 'text-emerald-600 border-emerald-200 bg-emerald-50';
    }
  };

  const renderColumn = (colName, colTitle, icon, headerColor) => {
    const colTasks = tasks.filter(t => t.column === colName);
    return (
      <div className="flex flex-col gap-4 flex-1">
        {/* Column Header */}
        <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3 px-1">
          <div className="flex items-center gap-2 text-xs font-bold text-[#181B21] uppercase tracking-wider">
            {icon}
            {colTitle}
          </div>
          <span className="text-[10px] text-[#64748B] font-bold bg-[#FAF8F5] border border-[#EAE3D6] px-2 py-0.5 rounded-full">
            {colTasks.length}
          </span>
        </div>

        {/* Task Cards Stack */}
        <div className="flex flex-col gap-3 min-h-[360px] bg-[#FAF8F5] rounded-2xl p-3 border border-[#EFEAE2]">
          {colTasks.map((t) => (
            <div key={t.id} className="p-4 rounded-xl bg-white border border-[#EAE3D6] flex flex-col gap-3 shadow-xs hover:border-[#FFD7C5] transition-all select-none">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-[#181B21]">{t.name}</span>
                <span className={`text-[9px] font-bold uppercase tracking-wider border px-1.5 py-0.5 rounded-md ${getPriorityColor(t.priority)}`}>
                  {t.priority}
                </span>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                <span>Agent: <strong className="text-[#181B21]">{t.agent}</strong></span>
                <span className="font-mono text-[#94A0B2]">{t.time}</span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#F1ECE4]">
                <span className="text-[10px] text-[#94A0B2]">Due {t.deadline}</span>
                <div className="flex gap-1.5">
                  {colName !== 'pending' && (
                    <button 
                      onClick={() => moveTask(t.id, 'pending')} 
                      className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[#475569] cursor-pointer"
                    >
                      Wait
                    </button>
                  )}
                  {colName !== 'running' && (
                    <button 
                      onClick={() => moveTask(t.id, 'running')} 
                      className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#FFF1EB] hover:bg-[#FFE5D8] text-[#EA580C] cursor-pointer"
                    >
                      Run
                    </button>
                  )}
                  {colName !== 'completed' && (
                    <button 
                      onClick={() => moveTask(t.id, 'completed')} 
                      className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E8F8F2] hover:bg-[#D3F5E7] text-[#059669] cursor-pointer"
                    >
                      Done
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FFF1EB] border border-[#FED7AA] flex items-center justify-center text-[#FF6234] shadow-sm">
            <ListTodo size={20} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-[#181B21] tracking-tight">Tasks Board</h1>
            <p className="text-xs text-[#64748B] font-medium">Kanban dispatch board managing asynchronous agent task queues.</p>
          </div>
        </div>

        <button 
          onClick={handleCreateTask}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF7644] to-[#FA4C1E] text-white text-xs font-bold shadow-md shadow-orange-500/20 flex items-center gap-1.5 cursor-pointer hover:scale-105 transition-all self-start sm:self-auto"
        >
          <Plus size={14} />
          <span>Add Task</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {renderColumn('pending', 'Pending Queue', <Clock size={14} className="text-[#64748B]" />)}
        {renderColumn('running', 'In Execution', <Play size={14} className="text-[#FF6234]" />)}
        {renderColumn('completed', 'Finished Tasks', <CheckCircle2 size={14} className="text-[#10B981]" />)}
      </div>
    </div>
  );
}
