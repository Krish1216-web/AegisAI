import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Plus, 
  RefreshCw, 
  BarChart, 
  FileSpreadsheet, 
  FileArchive, 
  ChevronDown, 
  Sparkles, 
  ArrowRight, 
  Layers, 
  Info, 
  Check, 
  MoreHorizontal,
  HardDrive
} from 'lucide-react';
import reportsHeroImg from '../../assets/reports_bot.jpg';

export default function UserReports({ triggerNotification }) {
  const [selectedSource, setSelectedSource] = useState('Core Telemetry & Daemon logs');
  const [targetFormat, setTargetFormat] = useState('PDF');
  const [timeframe, setTimeframe] = useState('Today (Last 24 Hours)');
  const [isCompiling, setIsCompiling] = useState(false);

  const [reports, setReports] = useState([
    {
      id: 1,
      name: 'Weekly System Audit.pdf',
      sub: 'System performance and agent activity logs',
      type: 'PDF',
      typeColor: 'bg-[#FFE4E6] text-[#E11D48] border-[#FECDD3]',
      size: '1.2 MB',
      compiledAt: '2026-10-03 14:32',
      status: 'Verified',
      statusColor: 'bg-[#E8F8F2] text-[#059669]'
    },
    {
      id: 2,
      name: 'Memory Database Growth.xlsx',
      sub: 'Vector DB growth and memory usage stats',
      type: 'XLSX',
      typeColor: 'bg-[#D1FAE5] text-[#059669] border-[#A7F3D0]',
      size: '3.4 MB',
      compiledAt: '2026-10-03 11:18',
      status: 'Processing',
      statusColor: 'bg-[#FEF3C7] text-[#D97706]'
    },
    {
      id: 3,
      name: 'MCP Integration Ping Logs.docx',
      sub: 'MCP tool connectivity and response logs',
      type: 'DOCX',
      typeColor: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]',
      size: '890 KB',
      compiledAt: '2026-10-02 20:45',
      status: 'Verified',
      statusColor: 'bg-[#E8F8F2] text-[#059669]'
    }
  ]);

  const handleCompile = (e) => {
    e.preventDefault();
    if (isCompiling) return;
    setIsCompiling(true);
    triggerNotification('Compiling Report', `Assembling ${selectedSource} into ${targetFormat}...`);

    setTimeout(() => {
      setIsCompiling(false);
      const newFile = {
        id: reports.length + 1,
        name: `AegisAI_Audit_Report_${new Date().toISOString().substring(0, 10)}.${targetFormat.toLowerCase()}`,
        sub: `${selectedSource} export`,
        type: targetFormat,
        typeColor: targetFormat === 'PDF' 
          ? 'bg-[#FFE4E6] text-[#E11D48] border-[#FECDD3]' 
          : targetFormat === 'XLSX' 
          ? 'bg-[#D1FAE5] text-[#059669] border-[#A7F3D0]' 
          : 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]',
        size: '1.8 MB',
        compiledAt: 'Just now',
        status: 'Verified',
        statusColor: 'bg-[#E8F8F2] text-[#059669]'
      };
      setReports([newFile, ...reports]);
      triggerNotification('Report Compiled', `${newFile.name} verified and archived.`);
    }, 2500);
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-12">
      
      {/* Hero Header matching Reference Image 5 */}
      <div className="light-card p-6 md:p-8 bg-gradient-to-r from-[#FFFBF8] to-[#FFF5EF] border-[#EFE5DA] relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-6">
        
        {/* Left Side: Title & Feature Tags */}
        <div className="flex-1 z-10 w-full">
          <span className="text-[11px] font-bold tracking-widest text-[#9CA3AF] uppercase block mb-1">
            REPORTS COMPILER
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#181B21] tracking-tight">
            AI <span className="bg-gradient-to-r from-[#FF7644] to-[#FA4C1E] bg-clip-text text-transparent">Reports</span> Compiler
          </h1>
          <p className="text-xs md:text-sm text-[#64748B] mt-1.5 font-medium">
            Compile comprehensive multi-agent operational records, model diagnostics, and databases.
          </p>

          {/* 4 Feature Tags */}
          <div className="flex flex-wrap items-center gap-2 mt-5 text-xs font-semibold">
            {[
              { label: 'Multi-Source Logs', icon: <FileText size={13} className="text-[#2563EB]" />, bg: 'bg-[#EFF6FF] border-[#BFDBFE]' },
              { label: 'Automated Analysis', icon: <Sparkles size={13} className="text-[#059669]" />, bg: 'bg-[#ECFDF5] border-[#A7F3D0]' },
              { label: 'Custom Reports', icon: <FileArchive size={13} className="text-[#EA580C]" />, bg: 'bg-[#FFF7ED] border-[#FED7AA]' },
              { label: 'Export Ready', icon: <Download size={13} className="text-[#7C3AED]" />, bg: 'bg-[#F5F3FF] border-[#DDD6FE]' }
            ].map((tag, idx) => (
              <div key={idx} className={`px-3 py-1.5 rounded-xl border ${tag.bg} flex items-center gap-2 shadow-2xs`}>
                {tag.icon}
                <span className="text-[#181B21]">{tag.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: 3D Robot Mascot & Quote Bubble */}
        <div className="w-full lg:w-[400px] shrink-0 relative flex items-center justify-center">
          <div className="relative rounded-2xl overflow-hidden border border-[#EDE4D8] shadow-md bg-white">
            <img 
              src={reportsHeroImg} 
              alt="AegisAI Reports Assistant" 
              className="w-full h-48 object-cover object-center"
            />
            {/* Quote Badge */}
            <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md border border-white/60 shadow-lg rounded-2xl p-2.5 max-w-[170px] text-left">
              <p className="text-[10px] font-bold text-[#181B21] leading-tight">
                Turn operational data into clear, actionable reports.
              </p>
              <div className="flex justify-end mt-1 text-[#FF6234]">
                <ArrowRight size={12} />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Main 2-Panel Split: Compile Parameters on Left, Archive on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Compile Parameters Form */}
        <div className="light-card p-6 flex flex-col justify-between">
          <div className="flex flex-col gap-5">
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3">
              <h3 className="text-xs font-bold text-[#181B21] uppercase tracking-wider flex items-center gap-2">
                <FileText size={15} className="text-[#FF6234]" />
                Compile Parameters
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-[#64748B] font-bold">
                0
              </span>
            </div>

            {/* Report Source Node */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#181B21]">Report Source Node</label>
              <div className="p-3 rounded-xl border border-[#EAE3D6] bg-[#FAF8F5] flex items-center justify-between cursor-pointer hover:bg-white transition-all">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-[#EDE9FE] text-[#7C3AED]">
                    <Layers size={14} />
                  </div>
                  <span className="text-xs font-semibold text-[#181B21]">{selectedSource}</span>
                </div>
                <ChevronDown size={14} className="text-[#94A0B2]" />
              </div>
            </div>

            {/* Target Format (3 Selector Cards) */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-[#181B21]">Target Format</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { format: 'PDF', color: 'text-[#E11D48] bg-[#FFE4E6]' },
                  { format: 'DOCX', color: 'text-[#2563EB] bg-[#DBEAFE]' },
                  { format: 'XLSX', color: 'text-[#059669] bg-[#D1FAE5]' }
                ].map((fmt) => {
                  const isSelected = targetFormat === fmt.format;
                  return (
                    <div
                      key={fmt.format}
                      onClick={() => setTargetFormat(fmt.format)}
                      className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
                        isSelected 
                          ? 'border-[#FF6234] bg-[#FFF8F5] shadow-xs' 
                          : 'border-[#EAE3D6] bg-white hover:bg-[#FAF8F5]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${fmt.color}`}>
                          {fmt.format}
                        </span>
                        <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                          isSelected ? 'border-[#FF6234] bg-[#FF6234]' : 'border-[#CBD5E1]'
                        }`}>
                          {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white"></div>}
                        </div>
                      </div>
                      <span className="text-xs font-bold text-[#181B21] mt-1">{fmt.format}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Compile Timeframe */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#181B21]">Compile Timeframe</label>
              <div className="p-3 rounded-xl border border-[#EAE3D6] bg-[#FAF8F5] flex items-center justify-between cursor-pointer hover:bg-white transition-all">
                <div className="flex items-center gap-2.5">
                  <Clock size={14} className="text-[#64748B]" />
                  <span className="text-xs font-semibold text-[#181B21]">{timeframe}</span>
                </div>
                <ChevronDown size={14} className="text-[#94A0B2]" />
              </div>
            </div>
          </div>

          {/* Action Button: Compile New Report */}
          <button
            onClick={handleCompile}
            disabled={isCompiling}
            className="w-full mt-6 py-3.5 rounded-xl bg-gradient-to-r from-[#FF7644] to-[#FA4C1E] hover:from-[#FF8354] hover:to-[#FF5A2E] text-white text-xs font-bold shadow-md shadow-orange-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            <Sparkles size={16} />
            <span>{isCompiling ? 'Compiling Report...' : 'Compile New Report'}</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Right: Compiled Files Archive Table */}
        <div className="light-card p-6 lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3 mb-4">
              <h3 className="text-xs font-bold text-[#181B21] uppercase tracking-wider flex items-center gap-2">
                <Layers size={15} className="text-[#7C3AED]" />
                Compiled Files Archive
              </h3>
              <span className="text-[11px] font-bold text-[#64748B]">
                {reports.length} Files Stored
              </span>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-[10px] uppercase font-bold text-[#94A0B2] border-b border-[#EFEAE2]">
                    <th className="pb-3 w-8">#</th>
                    <th className="pb-3">File Name</th>
                    <th className="pb-3">Type</th>
                    <th className="pb-3">Size</th>
                    <th className="pb-3">Compiled At</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAE2]">
                  {reports.map((row, idx) => (
                    <tr key={row.id} className="hover:bg-[#FAF8F5] transition-colors">
                      <td className="py-3 font-mono text-[#94A0B2]">{idx + 1}</td>
                      <td className="py-3">
                        <div className="flex items-center gap-2.5">
                          <div className={`p-1.5 rounded-lg border text-xs font-extrabold ${row.typeColor}`}>
                            {row.type}
                          </div>
                          <div>
                            <span className="font-bold text-[#181B21] block">{row.name}</span>
                            <span className="text-[10px] text-[#64748B]">{row.sub}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 font-semibold text-[#64748B]">{row.type}</td>
                      <td className="py-3 font-mono text-[#64748B]">{row.size}</td>
                      <td className="py-3 font-mono text-[#64748B] text-[11px]">{row.compiledAt}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${row.statusColor}`}>
                          ● {row.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button 
                            onClick={() => triggerNotification('Download Report', `Downloading ${row.name}...`)}
                            className="p-1.5 rounded-lg hover:bg-white text-[#64748B] hover:text-[#181B21] cursor-pointer"
                          >
                            <Download size={14} />
                          </button>
                          <button className="p-1.5 rounded-lg hover:bg-white text-[#64748B] hover:text-[#181B21] cursor-pointer">
                            <MoreHorizontal size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Secure Storage Note */}
          <div className="mt-6 p-3 rounded-xl bg-[#FAF8F5] border border-[#EFEAE2] flex items-center gap-2.5 text-xs text-[#64748B]">
            <Info size={15} className="text-[#0284C7] shrink-0" />
            <span>Reports are stored securely and can be downloaded or shared with your team.</span>
          </div>
        </div>

      </div>

      {/* Footer System Status Bar matching Reference Image 5 */}
      <div className="p-4 rounded-2xl bg-white border border-[#EAE4D9] flex flex-wrap items-center justify-between text-xs text-[#64748B] gap-4 font-medium shadow-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
          <span className="font-bold text-[#059669]">System Healthy</span>
        </div>
        <div className="hidden sm:block">
          <span>Last Compiled: Oct 03, 2026 14:32</span>
        </div>
        <div>
          <span>Total Reports: {reports.length}</span>
        </div>
        <div className="hidden md:block">
          <span>Storage Used: 5.5 MB / 1 GB</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
          <span>Connected</span>
          <span className="text-[#94A0B2] ml-2">v1.0.0</span>
        </div>
      </div>

    </div>
  );
}
