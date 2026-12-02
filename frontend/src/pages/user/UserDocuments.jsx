import React, { useState, useRef } from 'react';
import {
  FileText,
  Upload,
  Sparkles,
  BookOpen,
  Table,
  Languages,
  Download,
  Trash2,
  MoreHorizontal,
  Search,
  ArrowRight,
  ChevronDown,
  CloudUpload,
  CheckCircle2,
  SlidersHorizontal
} from 'lucide-react';

export default function UserDocuments({ triggerNotification }) {
  const [selectedDocId, setSelectedDocId] = useState('1');
  const [activeTab, setActiveTab] = useState('summarize');
  const [searchQuery, setSearchQuery] = useState('');
  const fileInputRef = useRef(null);

  const [documents, setDocuments] = useState([
    {
      id: '1',
      name: 'quarterly_report.pdf',
      type: 'PDF',
      size: '2.4 MB',
      date: '2026-10-02 14:30',
      iconEmoji: '📄',
      iconBg: 'bg-[#FFE4E6] text-[#E11D48] border-[#FECDD3]'
    },
    {
      id: '2',
      name: 'api_endpoints.docx',
      type: 'DOCX',
      size: '850 KB',
      date: '2026-09-28 11:20',
      iconEmoji: '📘',
      iconBg: 'bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]'
    },
    {
      id: '3',
      name: 'database_schema.xlsx',
      type: 'XLSX',
      size: '1.1 MB',
      date: '2026-09-25 09:15',
      iconEmoji: '📗',
      iconBg: 'bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]'
    }
  ]);

  const filteredDocuments = documents.filter((d) =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedDoc = documents.find(d => d.id === selectedDocId) || filteredDocuments[0] || documents[0];

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = (file.name.split('.').pop() || 'FILE').toUpperCase();
    const sizeLabel = file.size > 1024 * 1024
      ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    const newDoc = {
      id: String(Date.now()),
      name: file.name,
      type: ext,
      size: sizeLabel,
      date: new Date().toISOString().slice(0, 16).replace('T', ' '),
      iconEmoji: '📄',
      iconBg: 'bg-[#F5F3FF] text-[#7C3AED] border-[#DDD6FE]'
    };
    setDocuments((prev) => [newDoc, ...prev]);
    setSelectedDocId(newDoc.id);
    e.target.value = '';
    triggerNotification('Document Uploaded', `Indexed ${file.name} into Documents Registry.`);
  };

  const handleDeleteDoc = () => {
    if (!selectedDoc || documents.length <= 1) {
      triggerNotification('Protected Item', 'At least one sample document must remain in the registry.');
      return;
    }
    const remaining = documents.filter((d) => d.id !== selectedDoc.id);
    setDocuments(remaining);
    setSelectedDocId(remaining[0].id);
    triggerNotification('Deleted', `Removed ${selectedDoc.name} from registry.`);
  };

  const handleDownloadDoc = () => {
    if (!selectedDoc) return;
    const blob = new Blob([`AegisAI Document Analysis (${activeTab.toUpperCase()})\nDocument: ${selectedDoc.name}\nType: ${selectedDoc.type}\nSize: ${selectedDoc.size}\nDate: ${selectedDoc.date}\n`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedDoc.name}.analysis.txt`;
    link.click();
    URL.revokeObjectURL(url);
    triggerNotification('Download Ready', `Downloaded analysis for ${selectedDoc.name}`);
  };

  const handleActionClick = (tab) => {
    setActiveTab(tab);
    triggerNotification('Document Action', `Running ${tab} analysis on ${selectedDoc.name}`);
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in pb-12 font-sans select-none">

      {/* 1. Top Header Banner with 3D Robot Assistant */}
      <div className="light-card p-6 md:p-7 bg-gradient-to-r from-[#FFFBF8] to-[#FFF5EF] border-[#EFE5DA] relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-start gap-4 z-10">
          <div className="w-12 h-12 rounded-2xl bg-[#F5F3FF] border border-[#DDD6FE] flex items-center justify-center text-[#7C3AED] shadow-sm shrink-0">
            <FileText size={22} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#181B21] tracking-tight">
              Document Analytics Hub
            </h1>
            <p className="text-xs md:text-sm text-[#64748B] mt-1 font-medium">
              Upload, analyze, and extract insights from your documents with AI agents.
            </p>
          </div>
        </div>

        {/* Right side quote banner */}
        <div className="z-10 bg-white/95 backdrop-blur-md border border-[#EDE4D8] rounded-2xl p-3 shadow-md max-w-xs flex items-center justify-between gap-4">
          <p className="text-xs font-bold text-[#181B21] leading-snug">
            “Turn documents into knowledge that acts.”
          </p>
          <div className="w-7 h-7 rounded-full bg-[#FFF1EB] text-[#FF6234] flex items-center justify-center shrink-0">
            <ArrowRight size={14} />
          </div>
        </div>
      </div>

      {/* 2. Main 2-Column Split: Upload & Registry (Left) + Document Workbench (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* Left Column (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-5">

          {/* Card: Upload Documents */}
          <div className="light-card p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#181B21]">
              <div className="w-7 h-7 rounded-xl bg-[#F5F3FF] text-[#7C3AED] flex items-center justify-center">
                <Upload size={14} />
              </div>
              <span>Upload Documents</span>
            </div>

            {/* Dashed Drag & Drop Box */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.xlsx,.txt,.csv,.md"
              onChange={handleFileUpload}
              className="hidden"
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-[#DDD6CB] hover:border-[#FF6234] bg-[#FAF8F5] hover:bg-[#FFF8F5] rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all gap-2 group"
            >
              <div className="w-12 h-12 rounded-2xl bg-white shadow-xs border border-[#EAE3D6] flex items-center justify-center text-[#2563EB] group-hover:scale-105 transition-transform">
                <CloudUpload size={24} />
              </div>
              <span className="text-xs font-bold text-[#181B21]">
                Drag & drop files here
              </span>
              <span className="text-[11px] text-[#64748B]">
                or click to browse
              </span>
              <span className="text-[10px] text-[#94A0B2] mt-1 font-mono">
                Supports PDF, DOCX, XLSX, TXT, CSV, MD (Max 50MB)
              </span>
            </div>
          </div>

          {/* Card: Documents Registry */}
          <div className="light-card p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-[#181B21]">
                <div className="w-7 h-7 rounded-xl bg-[#F5F3FF] text-[#7C3AED] flex items-center justify-center">
                  <FileText size={14} />
                </div>
                <span>Documents Registry</span>
              </div>
              <button type="button" className="text-[#94A0B2] hover:text-[#181B21]">
                <MoreHorizontal size={14} />
              </button>
            </div>

            {/* Search Input */}
            <div className="relative flex items-center">
              <Search size={14} className="absolute left-3 text-[#94A0B2]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search documents..."
                className="w-full bg-[#FAF8F5] border border-[#EAE3D6] rounded-xl py-2 pl-9 pr-9 text-xs text-[#181B21] placeholder-[#94A0B2] outline-none font-medium focus:border-[#FF6234]"
              />
              <SlidersHorizontal size={14} className="absolute right-3 text-[#94A0B2] cursor-pointer" />
            </div>

            {/* Document Rows */}
            <div className="flex flex-col gap-2 mt-1">
              {filteredDocuments.map((doc) => {
                const isSelected = doc.id === selectedDocId;
                return (
                  <div
                    key={doc.id}
                    onClick={() => setSelectedDocId(doc.id)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${isSelected
                        ? 'bg-[#E8F8F2] border-[#A7F3D0] shadow-xs'
                        : 'bg-white border-[#EFEAE2] hover:bg-[#FAF8F5]'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl border flex items-center justify-center text-xs font-bold ${doc.iconBg}`}>
                        {doc.type}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#181B21]">{doc.name}</h4>
                        <span className="text-[10px] text-[#64748B] font-mono">
                          {doc.type} • {doc.size} • {doc.date}
                        </span>
                      </div>
                    </div>
                    <button type="button" className="text-[#94A0B2] hover:text-[#181B21]">
                      <MoreHorizontal size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Column: Workbench (7 Cols) */}
        <div className="lg:col-span-7 light-card p-6 flex flex-col justify-between">
          <div>
            {/* Document Header Bar */}
            <div className="flex items-start justify-between pb-4 border-b border-[#EFEAE2]">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center text-sm font-bold ${selectedDoc.iconBg}`}>
                  {selectedDoc.type}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#181B21]">{selectedDoc.name}</h3>
                  <span className="text-[11px] text-[#64748B] font-mono">
                    {selectedDoc.type} • {selectedDoc.size} • {selectedDoc.date}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadDoc}
                  className="p-2 rounded-xl bg-white border border-[#EAE3D6] text-[#64748B] hover:text-[#181B21] hover:bg-[#FAF8F5] shadow-2xs cursor-pointer"
                >
                  <Download size={14} />
                </button>
                <button
                  type="button"
                  onClick={handleDeleteDoc}
                  className="p-2 rounded-xl bg-white border border-[#EAE3D6] text-[#64748B] hover:text-rose-600 hover:bg-rose-50 shadow-2xs cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
                <button type="button" className="p-2 rounded-xl bg-white border border-[#EAE3D6] text-[#64748B] hover:text-[#181B21] hover:bg-[#FAF8F5] shadow-2xs cursor-pointer">
                  <MoreHorizontal size={14} />
                </button>
              </div>
            </div>

            {/* 4 Action Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4">
              {[
                { id: 'summarize', label: 'Summarize', icon: <Sparkles size={14} className="text-[#FF6234]" /> },
                { id: 'explain', label: 'Explain Concepts', icon: <BookOpen size={14} className="text-[#7C3AED]" /> },
                { id: 'tables', label: 'Extract Tables', icon: <Table size={14} className="text-[#059669]" /> },
                { id: 'translate', label: 'Translate Logs', icon: <Languages size={14} className="text-[#2563EB]" /> }
              ].map((tab) => {
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleActionClick(tab.id)}
                    className={`py-2.5 px-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition-all cursor-pointer shadow-2xs ${isSelected
                        ? 'bg-[#FFF1EB] border-[#FFD7C5] text-[#FF6234]'
                        : 'bg-white border-[#EFEAE2] text-[#181B21] hover:bg-[#FAF8F5]'
                      }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Central Stage Illustration: Holographic Pedestal with Robot Wand */}
            <div className="mt-8 mb-6 py-8 flex flex-col items-center justify-center text-center">
              {/* Pedestal & Document Hologram */}
              <div className="relative w-64 h-48 flex items-center justify-center">
                {/* Glowing Circular Stage */}
                <div className="absolute bottom-2 w-56 h-14 bg-gradient-to-r from-[#FFE8DC] via-[#FFF3EB] to-[#FFE8DC] rounded-full border border-[#FED7AA] shadow-lg"></div>

                {/* 3D Document Sheet */}
                <div className="absolute bottom-6 w-32 h-40 bg-white rounded-2xl border border-[#EAE3D6] shadow-xl p-3 flex flex-col justify-between transform -rotate-3 hover:rotate-0 transition-transform">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-rose-400"></div>
                    <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                    <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                  </div>
                  {/* Mini Chart on document */}
                  <div className="flex items-end justify-center gap-1.5 h-16 my-2">
                    <div className="w-3 bg-[#8B5CF6] rounded-t-sm h-8"></div>
                    <div className="w-3 bg-[#00BFA5] rounded-t-sm h-12"></div>
                    <div className="w-3 bg-[#FF6234] rounded-t-sm h-14"></div>
                    <div className="w-3 bg-[#0284C7] rounded-t-sm h-10"></div>
                  </div>
                  <div className="space-y-1">
                    <div className="h-1 bg-slate-200 rounded-full w-full"></div>
                    <div className="h-1 bg-slate-200 rounded-full w-3/4"></div>
                  </div>
                </div>

                {/* Cute Bot Mascot with glowing pointer */}
                <div className="absolute bottom-4 -right-2 flex flex-col items-center">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-[#EAE3D6] shadow-md flex items-center justify-center text-3xl">
                    🤖
                  </div>
                  <span className="w-4 h-4 rounded-full bg-[#FF6234] text-white flex items-center justify-center text-[10px] font-bold mt-1 shadow-sm">
                    ✨
                  </span>
                </div>
              </div>

              {/* Ready prompt */}
              <h3 className="text-base font-extrabold text-[#181B21] mt-4">
                Ready to analyze this document?
              </h3>
              <p className="text-xs text-[#64748B] mt-1 max-w-sm">
                Choose an action above to get started with AI-powered document analysis.
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* 3. Bottom Live Console Ticker matching Image 2 */}
      <div className="p-3 px-5 rounded-2xl bg-[#FAF8F5] border border-[#ECE6DC] flex flex-wrap items-center justify-between text-xs text-[#64748B] font-mono gap-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <span className="font-bold text-[#181B21] flex items-center gap-1">
            <span className="text-[#FF6234] font-bold">&gt;_</span> LIVE CONSOLE
          </span>
          <div className="flex items-center gap-2 text-[11px] text-[#181B21] overflow-hidden">
            <span className="text-[#94A0B2]">[10:24:12]</span>
            <span className="text-[#059669] font-bold">[SYSTEM]</span>
            <span>Document module initialized successfully.</span>
            <span className="text-[#94A0B2] ml-2">[10:24:13]</span>
            <span className="text-[#0284C7] font-bold">[INFO]</span>
            <span>Ready to process documents with AI agents.</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-2.5 py-1 rounded-full bg-[#E8F8F2] text-[#059669] text-[10px] font-bold border border-[#C8EFDE] flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
            SYSTEM ONLINE
          </span>
          <Trash2 size={13} className="text-[#94A0B2] hover:text-[#181B21] cursor-pointer" />
          <ChevronDown size={13} className="text-[#94A0B2] cursor-pointer" />
        </div>
      </div>

    </div>
  );
}
