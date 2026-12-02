import React, { useEffect, useRef } from 'react';
import { Terminal, Shield, CheckCircle2 } from 'lucide-react';

export default function ConsoleTicker({ logs }) {
  const tickerEndRef = useRef(null);

  useEffect(() => {
    tickerEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const latestLog = logs[logs.length - 1];

  const getAgentColor = (agent) => {
    switch (agent?.toLowerCase()) {
      case 'orchestrator':
      case 'sys': return 'text-[#0284C7] bg-[#E0F2FE] border-[#BAE6FD]';
      case 'planning': return 'text-[#7C3AED] bg-[#F3E8FF] border-[#E9D5FF]';
      case 'research': return 'text-[#2563EB] bg-[#EFF6FF] border-[#BFDBFE]';
      case 'execution': return 'text-[#EA580C] bg-[#FFF7ED] border-[#FFEDD5]';
      case 'memory': return 'text-[#059669] bg-[#E8F8F2] border-[#C8EFDE]';
      default: return 'text-[#475569] bg-[#F1F5F9] border-[#E2E8F0]';
    }
  };

  return (
    <footer className="h-10 border-t border-[#ECE6DC] bg-[#FAF8F5] px-6 flex items-center justify-between text-xs text-[#525F75] shrink-0 font-mono select-none">
      <div className="flex items-center gap-3 overflow-hidden flex-1">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="font-bold text-[#181B21] text-[11px] flex items-center gap-1">
            <span className="text-[#FF6234] font-bold">&gt;_</span> LIVE_CONSOLE
          </span>
          <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse ml-1"></span>
        </div>

        {/* Log Ticker Screen */}
        <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap text-[11px]">
          {latestLog ? (
            <div className="flex items-center gap-2">
              <span className="text-[#94A0B2]">[{latestLog.timestamp}]</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border ${getAgentColor(latestLog.agent)}`}>
                [{latestLog.agent.toUpperCase()}]
              </span>
              <span className="text-[#1E232E] font-medium truncate">{latestLog.text}</span>
            </div>
          ) : (
            <span className="text-[#94A0B2]">System operational. Agent networks active.</span>
          )}
        </div>
      </div>
      
      {/* Telemetry diagnostics */}
      <div className="flex items-center gap-4 shrink-0 text-[10px] text-[#717F94] pl-4 border-l border-[#ECE6DC]">
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
          <span className="font-semibold text-[#181B21]">PORT: SECURE</span>
        </div>
        <div className="hidden sm:block">
          <span>FPS: 60.0</span>
        </div>
        <div className="hidden sm:block">
          <span>LATENCY: 12ms</span>
        </div>
      </div>
    </footer>
  );
}
