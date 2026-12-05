import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Terminal,
  Send,
  Bot,
  User as UserIcon,
  Database,
  Activity,
  CheckCircle2,
  HardDrive,
  Cpu,
  ChevronUp,
  ChevronDown,
  Trash2,
  Copy,
  Check,
  AlertTriangle,
  Sparkles,
  RefreshCw,
  Key,
  Square
} from 'lucide-react';
import workspaceBotImg from '../../assets/workspace_bot.jpg';

const STORAGE_KEY = 'aegis_workspace_chat_v1';

const DEFAULT_STEPS = [
  {
    id: 1,
    label: 'Planning',
    desc: 'Decomposing task into sub-goals and priorities...',
    color: 'bg-[#FFEDD5] text-[#EA580C] border-[#FED7AA]',
  },
  {
    id: 2,
    label: 'Researching',
    desc: 'Aligning conversation context and knowledge retrieval...',
    color: 'bg-[#EDE9FE] text-[#7C3AED] border-[#DDD6FE]',
  },
  {
    id: 3,
    label: 'Calling MCP Tools',
    desc: 'Evaluating available tools and local calculators...',
    color: 'bg-[#D1FAE5] text-[#059669] border-[#A7F3D0]',
  },
  {
    id: 4,
    label: 'Saving Memory',
    desc: 'Updating session memory and entity graph state...',
    color: 'bg-[#E0F2FE] text-[#0284C7] border-[#BAE6FD]',
  },
  {
    id: 5,
    label: 'Generating Response',
    desc: 'Synthesizing AI response into final output...',
    color: 'bg-[#FFE4E6] text-[#E11D48] border-[#FECDD3]',
  }
];

const QUICK_PROMPTS = [
  'Explain quantum computing in simple terms',
  'Write a Python function to reverse a linked list',
  'Give me 5 creative startup ideas using AI',
  'Summarize the pros and cons of microservices'
];

async function fetchWithFallback(path, options = {}, expectStream = false) {
  const apiBase = import.meta.env.VITE_API_BASE_URL || '';
  const urls = apiBase
    ? [`${apiBase}${path}`]
    : [path, `http://127.0.0.1:8000${path}`];

  let lastError;
  for (const url of urls) {
    try {
      const res = await fetch(url, options);
      const contentType = res.headers.get('content-type') || '';
      const validType = expectStream
        ? contentType.includes('text/event-stream') || contentType.includes('application/json')
        : contentType.includes('application/json');
      if (url === path && !validType && urls.length > 1) {
        continue;
      }
      return res;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Unable to reach AegisAI backend');
}

function renderFormattedText(text) {
  if (!text) return null;
  const blocks = text.split(/(```[\s\S]*?```)/g);
  return blocks.map((block, idx) => {
    if (block.startsWith('```') && block.endsWith('```')) {
      const lines = block.slice(3, -3).split('\n');
      const codeContent = lines.length > 1 && /^[a-zA-Z0-9_-]+$/.test(lines[0].trim())
        ? lines.slice(1).join('\n')
        : lines.join('\n');
      return (
        <pre
          key={idx}
          className="my-2 p-3 rounded-xl bg-[#181B21] text-[#F1F5F9] font-mono text-[11px] overflow-x-auto whitespace-pre"
        >
          {codeContent}
        </pre>
      );
    }

    const parts = block.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <span key={idx} className="whitespace-pre-wrap break-words">
        {parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={pIdx} className="font-bold">{part.slice(2, -2)}</strong>;
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code key={pIdx} className="px-1.5 py-0.5 rounded bg-[#EFEAE2] text-[#181B21] font-mono text-[11px]">
                {part.slice(1, -1)}
              </code>
            );
          }
          return <React.Fragment key={pIdx}>{part}</React.Fragment>;
        })}
      </span>
    );
  });
}

export default function UserChat({ addLog, triggerNotification }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [stageTimes, setStageTimes] = useState({ 1: '--:--', 2: '--:--', 3: '--:--', 4: '--:--', 5: '--:--' });
  const [stageDetails, setStageDetails] = useState({});
  const [showStages, setShowStages] = useState(true);
  const [selectedProvider, setSelectedProvider] = useState('auto');
  const [selectedModel, setSelectedModel] = useState('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [keyProvider, setKeyProvider] = useState('gemini');
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [savingKey, setSavingKey] = useState(false);
  const [backendStatus, setBackendStatus] = useState({
    checking: true,
    online: false,
    activeProvider: 'checking...',
    activeModel: 'AegisAI Core',
    liveLlmConfigured: false,
    ollamaModels: []
  });
  const [lastTelemetry, setLastTelemetry] = useState({
    latencyMs: null,
    cost: 0,
    tokens: 0
  });
  const [copiedId, setCopiedId] = useState(null);

  const chatScrollRef = useRef(null);
  const progressTimerRef = useRef(null);
  const dispatchedInitialRef = useRef(false);
  const abortControllerRef = useRef(null);
  const activeAssistantIdRef = useRef(null);

  const checkBackendStatus = useCallback(async () => {
    setBackendStatus((prev) => ({ ...prev, checking: true }));
    try {
      const res = await fetchWithFallback('/api/v1/chat/status');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setBackendStatus({
        checking: false,
        online: data.backend === 'ONLINE',
        activeProvider: data.active_provider || 'local',
        activeModel: data.active_model || 'aegis-local-core',
        liveLlmConfigured: Boolean(data.live_llm_configured),
        ollamaModels: data.ollama_models || [],
        database: data.database,
        redis: data.redis
      });
    } catch {
      setBackendStatus({
        checking: false,
        online: false,
        activeProvider: 'offline',
        activeModel: 'Offline Fallback',
        liveLlmConfigured: false,
        ollamaModels: []
      });
    }
  }, []);

  useEffect(() => {
    checkBackendStatus();
    return () => {
      if (progressTimerRef.current) clearInterval(progressTimerRef.current);
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, [checkBackendStatus]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-50)));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    if ((messages.length > 0 || isRunning) && chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isRunning]);

  const sendMessage = useCallback(async (rawText) => {
    const query = rawText.trim();
    if (!query || isRunning) return;

    const nowTime = () => new Date().toTimeString().split(' ')[0].substring(0, 5);
    const userMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: query,
      timestamp: nowTime()
    };
    const assistantId = `a_${Date.now() + 1}`;
    const placeholderAssistant = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: nowTime(),
      provider: selectedProvider,
      model: selectedModel || backendStatus.activeModel || 'AegisAI',
      isStreaming: true
    };

    const historySnapshot = messages.slice(-12).map((m) => ({
      role: m.role,
      content: m.content
    }));

    setMessages((prev) => [...prev, userMessage, placeholderAssistant]);
    setInput('');
    setIsRunning(true);
    setCurrentStep(1);
    setStageTimes({ 1: nowTime(), 2: '--:--', 3: '--:--', 4: '--:--', 5: '--:--' });
    setStageDetails({});

    const controller = new AbortController();
    abortControllerRef.current = controller;
    activeAssistantIdRef.current = assistantId;

    addLog?.('Orchestrator', `Query dispatched: "${query.slice(0, 80)}". Streaming response...`, 'running');

    try {
      const response = await fetchWithFallback(
        '/api/v1/chat/stream',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            message: query,
            history: historySnapshot,
            session_id: 'workspace-default',
            provider: selectedProvider,
            model: selectedModel || undefined,
            temperature: 0.6
          })
        },
        true
      );

      if (!response.ok || !response.body) {
        const errBody = await response.text();
        throw new Error(`Backend error (${response.status}): ${errBody}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let finalMeta = null;

      const processFrame = (frame) => {
        if (!frame.trim()) return;
        let evType = 'message';
        let dataLine = '';
        for (const line of frame.split('\n')) {
          if (line.startsWith('event:')) evType = line.slice(6).trim();
          else if (line.startsWith('data:')) dataLine += line.slice(5).trim();
        }
        if (!dataLine) return;

        let parsed;
        try {
          parsed = JSON.parse(dataLine);
        } catch {
          return;
        }

        if (evType === 'stage') {
          setCurrentStep(Math.min(5, parsed.id + 1));
          setStageTimes((prev) => ({ ...prev, [parsed.id]: parsed.timestamp || nowTime() }));
          setStageDetails((prev) => ({ ...prev, [parsed.id]: parsed.detail }));
        } else if (evType === 'delta') {
          setCurrentStep(5);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content: m.content + (parsed.text || ''),
                    provider: parsed.provider || m.provider,
                    model: parsed.model || m.model
                  }
                : m
            )
          );
        } else if (evType === 'done') {
          finalMeta = parsed;
        }
      };

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');

        const frames = buffer.split('\n\n');
        buffer = frames.pop() || '';
        frames.forEach(processFrame);
      }
      if (buffer.trim()) {
        processFrame(buffer);
      }

      setCurrentStep(0);
      setIsRunning(false);

      if (finalMeta) {
        setLastTelemetry({
          latencyMs: finalMeta.latency_ms ?? 0,
          cost: finalMeta.usage?.estimated_cost ?? 0,
          tokens: finalMeta.usage?.total_tokens ?? 0
        });
        setBackendStatus((prev) => ({
          ...prev,
          online: true,
          activeProvider: finalMeta.provider || prev.activeProvider,
          activeModel: finalMeta.model || prev.activeModel,
          liveLlmConfigured: finalMeta.mode === 'live_llm' || finalMeta.mode === 'local_ollama' || prev.liveLlmConfigured
        }));
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  isStreaming: false,
                  provider: finalMeta.provider,
                  model: finalMeta.model,
                  mode: finalMeta.mode,
                  latencyMs: finalMeta.latency_ms,
                  tokens: finalMeta.usage?.total_tokens ?? 0
                }
              : m
          )
        );
        addLog?.('SYS', `Response streamed via ${finalMeta.provider} (${finalMeta.model}) in ${finalMeta.latency_ms}ms.`, 'success');
        triggerNotification?.('Response Ready', `Reply completed via ${finalMeta.model}.`);
      } else {
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, isStreaming: false } : m))
        );
      }
    } catch (err) {
      setCurrentStep(0);
      setIsRunning(false);
      abortControllerRef.current = null;
      activeAssistantIdRef.current = null;

      if (err?.name === 'AbortError') {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: m.content || '(Generation stopped by user)',
                  isStreaming: false
                }
              : m
          )
        );
        return;
      }

      setBackendStatus((prev) => ({ ...prev, online: false }));

      const fallbackReply =
        `Unable to reach the FastAPI backend at \`http://127.0.0.1:8000\` (${err.message}).\n\n` +
        `Start the backend server with \`uvicorn app.main:app --port 8000\` and click **Retry Status** above.`;

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: m.content || fallbackReply,
                provider: 'offline',
                model: 'Backend Disconnected',
                isStreaming: false,
                isError: true
              }
            : m
        )
      );
      addLog?.('SYS', `Chat request failed: ${err.message}`, 'error');
      triggerNotification?.('Backend Offline', 'Start FastAPI on port 8000 to connect live AI chat.');
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        activeAssistantIdRef.current = null;
      }
    }
  }, [isRunning, messages, selectedProvider, selectedModel, backendStatus.activeModel, addLog, triggerNotification]);

  useEffect(() => {
    const initialPrompt = location.state?.initialPrompt;
    if (initialPrompt && !dispatchedInitialRef.current) {
      dispatchedInitialRef.current = true;
      navigate(location.pathname, { replace: true, state: {} });
      sendMessage(initialPrompt);
    }
  }, [location.state, location.pathname, navigate, sendMessage]);

  const handleStopGenerating = () => {
    if (!isRunning) return;
    const activeId = activeAssistantIdRef.current;
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setCurrentStep(0);
    setIsRunning(false);
    if (activeId) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === activeId
            ? {
                ...m,
                content: m.content ? `${m.content}\n\n**(Stopped by user)**` : '**(Generation stopped by user)**',
                isStreaming: false
              }
            : m
        )
      );
      activeAssistantIdRef.current = null;
    }
    setStageDetails((prev) => ({ ...prev, 5: 'Response generation stopped by user.' }));
    addLog?.('SYS', 'AI response generation stopped by user.', 'warning');
    triggerNotification?.('Generation Stopped', 'Paused AI response stream.');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isRunning) return;
    sendMessage(input);
  };

  const handleClearChat = async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsRunning(false);
    setCurrentStep(0);
    setMessages([]);
    setStageTimes({ 1: '--:--', 2: '--:--', 3: '--:--', 4: '--:--', 5: '--:--' });
    setStageDetails({});
    localStorage.removeItem(STORAGE_KEY);
    try {
      await fetchWithFallback('/api/v1/chat/history/workspace-default', { method: 'DELETE' });
    } catch {
      // Ignore if backend offline
    }
    triggerNotification?.('Workspace Cleared', 'Started a fresh chat session.');
  };

  const handleSaveApiKey = async (e) => {
    e.preventDefault();
    if (!apiKeyInput.trim()) return;
    setSavingKey(true);
    try {
      const res = await fetchWithFallback('/api/v1/chat/configure', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: keyProvider, api_key: apiKeyInput.trim() })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || 'Failed to configure API key');
      }
      const data = await res.json();
      setSelectedProvider(data.provider);
      setSelectedModel('');
      setApiKeyInput('');
      setShowKeyModal(false);
      await checkBackendStatus();
      triggerNotification?.('AI Key Configured', `Connected ${data.provider.toUpperCase()} (${data.model}).`);
    } catch (err) {
      triggerNotification?.('Configuration Failed', err.message);
    } finally {
      setSavingKey(false);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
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
              Model: {selectedModel || backendStatus.activeModel} ({backendStatus.online ? (backendStatus.liveLlmConfigured ? 'Live AI Active' : 'Local Fallback') : 'Backend Offline'})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedProvider}
            onChange={(e) => {
              setSelectedProvider(e.target.value);
              if (e.target.value !== 'ollama' && e.target.value !== 'auto') setSelectedModel('');
            }}
            aria-label="AI Provider"
            className="px-3 py-1.5 rounded-full bg-white border border-[#E8E2D6] text-xs font-bold text-[#181B21] outline-none cursor-pointer"
          >
            <option value="auto">Provider: Auto</option>
            <option value="ollama">Ollama (Local AI)</option>
            <option value="gemini">Google Gemini</option>
            <option value="openai">OpenAI ChatGPT</option>
            <option value="anthropic">Anthropic Claude</option>
          </select>

          {backendStatus.ollamaModels.length > 0 && (selectedProvider === 'auto' || selectedProvider === 'ollama') && (
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              aria-label="Local Model"
              className="px-3 py-1.5 rounded-full bg-white border border-[#E8E2D6] text-xs font-bold text-[#181B21] outline-none cursor-pointer"
            >
              <option value="">Model: {backendStatus.ollamaModels[0]}</option>
              {backendStatus.ollamaModels.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => setShowKeyModal(true)}
            className="px-3 py-1.5 rounded-full bg-white border border-[#E8E2D6] text-xs font-bold text-[#181B21] hover:border-[#FF6234] flex items-center gap-1.5 cursor-pointer"
          >
            <Key size={12} className="text-[#FF6234]" />
            <span>API Key</span>
          </button>

          <button
            type="button"
            onClick={checkBackendStatus}
            title="Refresh backend status"
            className="px-3 py-1.5 rounded-full bg-white border border-[#E8E2D6] text-xs font-bold text-[#64748B] hover:text-[#181B21] flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw size={12} className={backendStatus.checking ? 'animate-spin' : ''} />
            <span>{backendStatus.online ? 'API Online' : 'Retry Status'}</span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearChat}
              className="px-3 py-1.5 rounded-full bg-white border border-[#E8E2D6] text-xs font-bold text-[#E11D48] hover:bg-[#FFE4E6]/50 flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 size={12} />
              <span>Clear</span>
            </button>
          )}

          <span className={`px-3 py-1.5 rounded-full border text-xs font-bold flex items-center gap-1.5 shadow-2xs ${
            backendStatus.online
              ? 'bg-[#E8F8F2] border-[#C8EFDE] text-[#059669]'
              : 'bg-[#FFF1EB] border-[#FED7AA] text-[#EA580C]'
          }`}>
            <span className={`w-2 h-2 rounded-full ${
              isRunning ? 'bg-[#FF6234] animate-ping' : backendStatus.online ? 'bg-[#10B981]' : 'bg-[#EA580C]'
            }`}></span>
            <span>{isRunning ? 'THINKING' : backendStatus.online ? 'READY' : 'OFFLINE'}</span>
          </span>
        </div>
      </div>

      {/* Main 2-Column Split: Interactive Chat Workspace & Execution Stage Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left 2 Columns: Chat Messages + Input */}
        <div className="lg:col-span-2 light-card p-5 flex flex-col justify-between h-[600px]">

          {!backendStatus.checking && !backendStatus.online && (
            <div className="mb-3 px-3.5 py-2.5 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] text-[#EA580C] text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <AlertTriangle size={15} className="shrink-0" />
                <span>FastAPI backend is not reachable on port 8000. Start it with <code className="font-mono font-bold">uvicorn app.main:app --port 8000</code>.</span>
              </div>
            </div>
          )}

          <div ref={chatScrollRef} className="flex-1 overflow-y-auto pr-1 flex flex-col gap-4 mb-4">
            {messages.length === 0 ? (
              <>
                <div className="relative rounded-2xl overflow-hidden border border-[#EDE4D8] bg-[#FAF8F5]">
                  <img
                    src={workspaceBotImg}
                    alt="AegisAI 3D Bot Stage"
                    className="w-full h-52 object-cover object-center"
                  />

                  <div className="absolute inset-0 p-4 flex flex-col justify-between pointer-events-none">
                    <div className="flex justify-between items-start">
                      <div className="pointer-events-auto bg-white/85 backdrop-blur-md border border-white/70 shadow-sm rounded-xl p-2.5 max-w-[140px]">
                        <span className="text-[10px] font-extrabold text-[#181B21] uppercase tracking-wider block mb-1">
                          Agents
                        </span>
                        <div className="flex flex-col gap-0.5 text-[9px] text-[#64748B] font-semibold">
                          <span className="text-[#0284C7]">● Planner</span>
                          <span className="text-[#7C3AED]">● Research</span>
                          <span className="text-[#EA580C]">● Execution</span>
                          <span className="text-[#059669]">● Memory</span>
                        </div>
                      </div>

                      <div className="pointer-events-auto bg-white/85 backdrop-blur-md border border-white/70 shadow-sm rounded-xl p-2.5 max-w-[140px]">
                        <span className="text-[10px] font-extrabold text-[#181B21] uppercase tracking-wider block mb-1">
                          Knowledge
                        </span>
                        <div className="flex flex-col gap-0.5 text-[9px] text-[#64748B] font-semibold">
                          <span>Documents</span>
                          <span>Vector DB</span>
                          <span>Graph</span>
                          <span>Real-time</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-end">
                      <div className="pointer-events-auto bg-white/85 backdrop-blur-md border border-white/70 shadow-sm rounded-xl p-2.5 max-w-[140px]">
                        <span className="text-[10px] font-extrabold text-[#181B21] uppercase tracking-wider block mb-1">
                          MCP Tools
                        </span>
                        <div className="flex flex-col gap-0.5 text-[9px] text-[#64748B] font-semibold">
                          <span>Filesystem</span>
                          <span>Calculator</span>
                          <span>Database</span>
                          <span>API Connect</span>
                        </div>
                      </div>

                      <div className="pointer-events-auto bg-white/85 backdrop-blur-md border border-white/70 shadow-sm rounded-xl p-2.5 max-w-[140px]">
                        <span className="text-[10px] font-extrabold text-[#181B21] uppercase tracking-wider block mb-1">
                          Memory
                        </span>
                        <div className="flex flex-col gap-0.5 text-[9px] text-[#64748B] font-semibold">
                          <span>Short-term</span>
                          <span>Long-term</span>
                          <span>User Context</span>
                          <span>Session Data</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-center mt-1">
                  <h3 className="text-base font-extrabold text-[#181B21] flex items-center justify-center gap-2">
                    <Bot size={18} className="text-[#FF6234]" />
                    Ask AegisAI anything
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1 max-w-lg mx-auto font-medium">
                    Ask any question — coding, writing, math, ideas, explanations, or AegisAI system commands.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                    {QUICK_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q)}
                        className="px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E8E2D6] hover:border-[#FF6234] text-[11px] font-semibold text-[#181B21] flex items-center gap-1.5 cursor-pointer transition-all"
                      >
                        <Sparkles size={11} className="text-[#FF6234]" />
                        <span>{q}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex gap-3 max-w-[88%] ${isUser ? 'self-end flex-row-reverse' : 'self-start'}`}
                  >
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                        isUser
                          ? 'bg-[#FFF1EB] border-[#FED7AA] text-[#FF6234]'
                          : msg.isError
                          ? 'bg-[#FFE4E6] border-[#FECDD3] text-[#E11D48]'
                          : 'bg-[#E8F8F2] border-[#C8EFDE] text-[#059669]'
                      }`}
                    >
                      {isUser ? <UserIcon size={15} /> : <Bot size={15} />}
                    </div>

                    <div
                      className={`p-3.5 rounded-2xl text-xs sm:text-[13px] leading-relaxed border select-text ${
                        isUser
                          ? 'bg-[#FFF7F2] border-[#FED7AA] text-[#181B21] rounded-tr-sm'
                          : 'bg-[#FAF8F5] border-[#E8E2D6] text-[#181B21] rounded-tl-sm'
                      }`}
                    >
                      <div className="leading-relaxed">
                        {msg.content ? renderFormattedText(msg.content) : (
                          <span className="text-[#64748B] italic">Thinking...</span>
                        )}
                        {msg.isStreaming && msg.content && (
                          <span className="inline-block w-1.5 h-3.5 ml-1 bg-[#FF6234] animate-pulse align-middle rounded-xs" />
                        )}
                      </div>

                      <div className="mt-2 pt-1.5 border-t border-[#EFEAE2] flex items-center justify-between gap-3 text-[10px] text-[#64748B]">
                        <div className="flex items-center gap-2">
                          <span>{msg.timestamp}</span>
                          {!isUser && msg.model && (
                            <span className="font-mono px-1.5 py-0.5 rounded bg-white border border-[#E8E2D6] text-[9px]">
                              {msg.model}{msg.latencyMs ? ` • ${msg.latencyMs}ms` : ''}
                            </span>
                          )}
                        </div>
                        {!isUser && (
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="flex items-center gap-1 hover:text-[#181B21] cursor-pointer"
                            title="Copy response"
                          >
                            {copiedId === msg.id ? <Check size={11} className="text-[#059669]" /> : <Copy size={11} />}
                            <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Prompt Bar Input */}
          <form onSubmit={handleSubmit} className="relative flex items-center pt-2 border-t border-[#EFEAE2]">
            <div className="w-full bg-[#FAF8F5] border border-[#E8E2D6] rounded-2xl p-2 pl-4 pr-14 shadow-xs flex items-center gap-3 focus-within:border-[#FF6234] focus-within:bg-white transition-all">
              <span className="text-xs text-[#FF6234] font-bold">&gt;</span>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isRunning ? 'AI is thinking... click Stop to pause' : 'Ask anything — like ChatGPT or Gemini...'}
                className="w-full bg-transparent text-xs sm:text-sm text-[#181B21] placeholder-[#94A0B2] outline-none font-medium"
              />
              {isRunning ? (
                <button
                  type="button"
                  onClick={handleStopGenerating}
                  aria-label="Stop generating"
                  title="Stop generating"
                  className="absolute right-3 w-9 h-9 rounded-xl bg-[#181B21] text-white flex items-center justify-center shadow-md hover:bg-[#333C4A] hover:scale-105 active:scale-95 transition-all cursor-pointer"
                >
                  <Square size={13} fill="currentColor" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label="Send message"
                  title="Send message"
                  className="absolute right-3 w-9 h-9 rounded-xl bg-gradient-to-tr from-[#FF7644] to-[#FA4C1E] text-white flex items-center justify-center shadow-md shadow-orange-500/20 hover:scale-105 active:scale-95 transition-all cursor-pointer disabled:opacity-40 disabled:hover:scale-100"
                >
                  <Send size={15} />
                </button>
              )}
            </div>
          </form>

        </div>

        {/* Right 1 Column: Execution Stage Logs */}
        <div className="lg:col-span-1 light-card p-6 flex flex-col justify-between">
          <div>
            <button
              type="button"
              onClick={() => setShowStages((s) => !s)}
              className="w-full flex items-center justify-between border-b border-[#EFEAE2] pb-3 mb-4 cursor-pointer"
            >
              <h3 className="text-xs font-bold text-[#181B21] uppercase tracking-wider flex items-center gap-2">
                <Activity size={14} className="text-[#FF6234]" />
                Execution Stage Logs
              </h3>
              {showStages ? <ChevronUp size={14} className="text-[#94A3B8]" /> : <ChevronDown size={14} className="text-[#94A3B8]" />}
            </button>

            {showStages && (
              <div className="flex flex-col gap-3.5">
                {DEFAULT_STEPS.map((st) => {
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
                            {isPassed ? <CheckCircle2 size={13} /> : st.id}
                          </div>
                          <h4 className="text-xs font-bold text-[#181B21]">{st.label}</h4>
                        </div>
                        <span className="text-[10px] font-mono text-[#94A3B8] font-semibold">
                          {stageTimes[st.id]}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#64748B] mt-1.5 ml-8 leading-snug">
                        {stageDetails[st.id] || st.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-[#EFEAE2] grid grid-cols-2 gap-2 text-[10px] font-mono text-[#64748B]">
            <div>
              <span className="text-[#94A0B2] block">LLM TEMPERATURE:</span>
              <span className="font-bold text-[#181B21]">0.6</span>
            </div>
            <div>
              <span className="text-[#94A0B2] block">LAST TOKENS:</span>
              <span className="font-bold text-[#181B21]">{lastTelemetry.tokens}</span>
            </div>
            <div>
              <span className="text-[#94A0B2] block">LAST LATENCY:</span>
              <span className="font-bold text-[#10B981]">
                {lastTelemetry.latencyMs !== null ? `${lastTelemetry.latencyMs}ms` : '--'}
              </span>
            </div>
            <div>
              <span className="text-[#94A0B2] block">TOKEN COST:</span>
              <span className="font-bold text-[#FF6234]">${lastTelemetry.cost.toFixed(5)}</span>
            </div>
          </div>

        </div>

      </div>

      {/* Bottom Row: System Metrics (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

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
          <div className="mt-3 h-5 flex items-end gap-1">
            {[30, 45, 25, 60, 40, 50, 42].map((v, i) => (
              <div key={i} className="flex-1 bg-[#10B981] rounded-sm opacity-80" style={{ height: `${v}%` }}></div>
            ))}
          </div>
        </div>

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

        <div className="light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Session Messages</span>
            <div className="w-8 h-8 rounded-xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center">
              <Database size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#181B21]">{messages.length}</span>
            <span className="text-[11px] font-bold text-[#EA580C]">Active thread</span>
          </div>
          <div className="mt-3 h-5 flex items-end gap-1">
            {[20, 30, 25, 40, 35, 38, Math.min(100, 20 + messages.length * 10)].map((v, i) => (
              <div key={i} className="flex-1 bg-[#EA580C] rounded-sm opacity-80" style={{ height: `${v}%` }}></div>
            ))}
          </div>
        </div>

        <div className="light-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">AI Engine Status</span>
            <div className="w-8 h-8 rounded-xl bg-[#FFF2EB] text-[#FF6234] flex items-center justify-center">
              <Bot size={16} />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-[#181B21]">
              {backendStatus.online ? 'ONLINE' : 'OFFLINE'}
            </span>
            <span className="text-[11px] font-bold text-[#64748B]">
              {backendStatus.activeProvider}
            </span>
          </div>
          <div className="mt-3 h-5 flex items-end gap-1">
            {[70, 85, 90, 80, 100, 95, backendStatus.online ? 92 : 20].map((v, i) => (
              <div key={i} className="flex-1 bg-[#FF6234] rounded-sm opacity-80" style={{ height: `${v}%` }}></div>
            ))}
          </div>
        </div>

      </div>

      {/* Optional Cloud API Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveApiKey}
            className="w-full max-w-md bg-white border border-[#E6DFD4] rounded-2xl shadow-2xl p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3">
              <h3 className="text-sm font-extrabold text-[#181B21] flex items-center gap-2">
                <Key size={15} className="text-[#FF6234]" />
                Connect Cloud AI Provider (Optional)
              </h3>
              <button
                type="button"
                onClick={() => setShowKeyModal(false)}
                className="text-xs font-bold text-[#64748B] hover:text-[#181B21] cursor-pointer"
              >
                Close
              </button>
            </div>

            <p className="text-xs text-[#64748B]">
              Local Ollama models ({backendStatus.ollamaModels.join(', ') || 'none'}) work without a key. Add a cloud key below if you also want Gemini, ChatGPT, or Claude.
            </p>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#181B21]">Provider</label>
              <select
                value={keyProvider}
                onChange={(e) => setKeyProvider(e.target.value)}
                className="bg-[#FAF8F5] border border-[#EAE3D6] rounded-xl px-3 py-2 text-xs text-[#181B21] outline-none"
              >
                <option value="gemini">Google Gemini (gemini-2.0-flash)</option>
                <option value="openai">OpenAI ChatGPT (gpt-4o-mini)</option>
                <option value="anthropic">Anthropic Claude (claude-3-haiku)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#181B21]">API Key</label>
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="Paste your API key here..."
                className="bg-[#FAF8F5] border border-[#EAE3D6] rounded-xl px-3 py-2 text-xs text-[#181B21] outline-none focus:border-[#FF6234]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowKeyModal(false)}
                className="px-4 py-2 rounded-xl border border-[#EAE3D6] text-xs font-bold text-[#64748B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingKey || !apiKeyInput.trim()}
                className="px-4 py-2 rounded-xl btn-primary-coral text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {savingKey ? 'Saving...' : 'Save & Activate'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
