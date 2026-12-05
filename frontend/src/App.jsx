import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';

// User Portal Pages
import UserDashboard from './pages/user/UserDashboard';
import UserChat from './pages/user/UserChat';
import UserMemory from './pages/user/UserMemory';
import UserGraph from './pages/user/UserGraph';
import UserTasks from './pages/user/UserTasks';
import UserWorkflows from './pages/user/UserWorkflows';
import UserMcpMarket from './pages/user/UserMcpMarket';
import UserAiMarket from './pages/user/UserAiMarket';
import UserDocuments from './pages/user/UserDocuments';
import UserReports from './pages/user/UserReports';
import UserCalendar from './pages/user/UserCalendar';

// Admin Portal Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminAgents from './pages/admin/AdminAgents';
import AdminMcp from './pages/admin/AdminMcp';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminSecurity from './pages/admin/AdminSecurity';

// Shared Components
import CommandPalette from './components/CommandPalette';
import ConsoleTicker from './components/ConsoleTicker';

import {
  Bot,
  Cpu,
  Database,
  Server,
  BrainCircuit,
  Workflow,
  LayoutDashboard,
  MessageSquare,
  Bookmark,
  GitBranch,
  ListTodo,
  TrendingUp,
  Settings,
  User as UserIcon,
  LogOut,
  Bell,
  Search,
  Users,
  ShieldAlert,
  Activity,
  Sliders,
  Play,
  Clock,
  FileText,
  ChevronDown,
  Sun,
  Moon,
  HelpCircle,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Home,
  Layers,
  Wrench,
  Calendar as CalendarIcon,
  CheckSquare,
  BarChart2,
  HardDrive
} from 'lucide-react';

export default function App() {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem('aegis_auth_role');
    const flag = localStorage.getItem('aegis_auth_logged');
    if (flag === 'false') return { loggedIn: false, role: null };
    return { loggedIn: true, role: saved || 'user' };
  });

  const [theme, setTheme] = useState(() => localStorage.getItem('aegis_theme') || 'light');
  const [displayName, setDisplayName] = useState(() => localStorage.getItem('aegis_display_name') || 'Bhavik');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('aegis_theme', theme);
  }, [theme]);

  const toggleTheme = (nextTheme) => {
    setTheme((prev) => (nextTheme ? nextTheme : prev === 'dark' ? 'light' : 'dark'));
  };

  const [logs, setLogs] = useState([
    { timestamp: '16:10:02', agent: 'SYS', text: 'AegisAI OS handshake secure. Security check clear.', status: 'success' },
    { timestamp: '16:10:03', agent: 'Memory', text: 'SQLite entity mapping database loaded successfully.', status: 'success' }
  ]);

  const [notification, setNotification] = useState(null);
  const [showCommandPalette, setShowCommandPalette] = useState(false);

  const triggerNotification = (title, message) => {
    setNotification({ title, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const addLog = (agent, text, status = 'success') => {
    const time = new Date().toTimeString().split(' ')[0];
    setLogs(prev => [...prev, { timestamp: time, agent, text, status }]);
  };

  const handleLogin = (role) => {
    setAuth({ loggedIn: true, role });
    localStorage.setItem('aegis_auth_logged', 'true');
    localStorage.setItem('aegis_auth_role', role);
    addLog('SYS', `Node logged in under authentication role: ${role.toUpperCase()}`, 'success');
  };

  const handleLogout = () => {
    setAuth({ loggedIn: false, role: null });
    localStorage.setItem('aegis_auth_logged', 'false');
    localStorage.removeItem('aegis_auth_role');
  };

  const handleSwitchRole = (role) => {
    setAuth({ loggedIn: true, role });
    localStorage.setItem('aegis_auth_logged', 'true');
    localStorage.setItem('aegis_auth_role', role);
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/user/dashboard" replace />} />
        <Route
          path="/login"
          element={
            auth.loggedIn ? (
              <Navigate to={auth.role === 'admin' ? '/admin/dashboard' : '/user/dashboard'} replace />
            ) : (
              <LoginPage onLoginSuccess={handleLogin} />
            )
          }
        />

        {/* User Portal Routes */}
        <Route
          element={
            <UserLayout
              auth={auth}
              onLogout={handleLogout}
              onSwitchRole={handleSwitchRole}
              theme={theme}
              toggleTheme={toggleTheme}
              displayName={displayName}
              setDisplayName={(name) => {
                setDisplayName(name);
                localStorage.setItem('aegis_display_name', name);
              }}
              logs={logs}
              addLog={addLog}
              notification={notification}
              triggerNotification={triggerNotification}
            />
          }
        >
          <Route path="/user" element={<Navigate to="/user/dashboard" replace />} />
          <Route path="/user/dashboard" element={<UserDashboard triggerNotification={triggerNotification} />} />
          <Route path="/user/chat" element={<UserChat logs={logs} addLog={addLog} triggerNotification={triggerNotification} />} />
          <Route path="/user/memory" element={<UserMemory triggerNotification={triggerNotification} />} />
          <Route path="/user/graph" element={<UserGraph />} />
          <Route path="/user/tasks" element={<UserTasks triggerNotification={triggerNotification} />} />
          <Route path="/user/workflows" element={<UserWorkflows triggerNotification={triggerNotification} />} />
          <Route path="/user/mcp-marketplace" element={<UserMcpMarket triggerNotification={triggerNotification} />} />
          <Route path="/user/ai-marketplace" element={<UserAiMarket triggerNotification={triggerNotification} />} />
          <Route path="/user/documents" element={<UserDocuments triggerNotification={triggerNotification} />} />
          <Route path="/user/reports" element={<UserReports triggerNotification={triggerNotification} />} />
          <Route path="/user/calendar" element={<UserCalendar triggerNotification={triggerNotification} />} />
        </Route>

        {/* Admin Portal Routes */}
        <Route
          element={
            <AdminLayout
              auth={auth}
              onLogout={handleLogout}
              onSwitchRole={handleSwitchRole}
              theme={theme}
              toggleTheme={toggleTheme}
              logs={logs}
              addLog={addLog}
              notification={notification}
              triggerNotification={triggerNotification}
            />
          }
        >
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/agents" element={<AdminAgents addLog={addLog} />} />
          <Route path="/admin/mcp" element={<AdminMcp addLog={addLog} />} />
          <Route path="/admin/analytics" element={<AdminAnalytics />} />
          <Route path="/admin/security" element={<AdminSecurity />} />
        </Route>

        <Route path="*" element={<Navigate to="/user/dashboard" replace />} />
      </Routes>

      {showCommandPalette && (
        <CommandPalette
          onClose={() => setShowCommandPalette(false)}
          role={auth.role}
          theme={theme}
          toggleTheme={toggleTheme}
          onSwitchRole={handleSwitchRole}
        />
      )}
    </HashRouter>
  );
}

// ========================================================
// USER PORTAL LAYOUT FRAME (EXACT MATCH TO ATTACHED THEME)
// ========================================================
function UserLayout({ auth, onLogout, onSwitchRole, theme, toggleTheme, displayName, setDisplayName, logs, addLog, notification, triggerNotification }) {
  const [collapsed, setCollapsed] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showPrefsModal, setShowPrefsModal] = useState(false);
  const [draftName, setDraftName] = useState(displayName);
  const location = useLocation();
  const navigate = useNavigate();

  // Menu items matching the sidebar list in the image:
  const menuItems = [
    { path: '/user/dashboard', label: 'Dashboard', icon: <Home size={17} /> },
    { path: '/user/chat', label: 'AI Workspace', icon: <Bot size={17} /> },
    { path: '/user/ai-marketplace', label: 'Agents', icon: <Users size={17} /> },
    { path: '/user/memory', label: 'Memory', icon: <Bookmark size={17} /> },
    { path: '/user/graph', label: 'Knowledge Graph', icon: <GitBranch size={17} /> },
    { path: '/user/mcp-marketplace', label: 'MCP Tools', icon: <Server size={17} /> },
    { path: '/user/workflows', label: 'Workflows', icon: <Workflow size={17} /> },
    { path: '/user/documents', label: 'Documents', icon: <FileText size={17} /> },
    { path: '/user/reports', label: 'Analytics', icon: <BarChart2 size={17} /> },
    { path: '/user/tasks', label: 'Tasks', icon: <CheckSquare size={17} /> },
    { path: '/user/calendar', label: 'Calendar', icon: <CalendarIcon size={17} /> }
  ];

  const isDark = theme === 'dark';

  return (
    <div className="flex h-screen bg-[#F6F3ED] text-[#181B21] overflow-hidden font-sans select-none">

      {/* Sidebar navigation */}
      <aside className={`border-r border-[#ECE5DA] bg-[#F9F6F0] flex flex-col justify-between transition-all duration-300 z-30 shrink-0 ${collapsed ? 'w-20' : 'w-60'}`}>
        <div className="flex flex-col h-[calc(100vh-200px)]">
          {/* Logo Brand + Collapse toggle */}
          <div className="h-18 flex items-center justify-between px-4 gap-2 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#10B981] via-[#F59E0B] to-[#3B82F6] flex items-center justify-center shadow-xs shrink-0 text-white font-extrabold text-base">
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white stroke-none">
                  <path d="M12 2L2 22h5l2.5-5.5h5L17 22h5L12 2zm0 6.5L14.2 13h-4.4L12 8.5z" />
                </svg>
              </div>
              {!collapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="font-extrabold text-base tracking-tight text-[#181B21] leading-none">AegisAI</span>
                  <span className="text-[8.5px] text-[#8C97A8] font-medium tracking-tight mt-0.5 whitespace-nowrap">Autonomous Multi-Agent Platform</span>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#181B21] hover:bg-[#EFEAE2] cursor-pointer shrink-0"
            >
              {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
          </div>

          {/* Navigation links */}
          <nav className="px-3 py-2 flex flex-col gap-1 overflow-y-auto flex-1">
            {menuItems.map((item, idx) => {
              const active = item.label === 'Dashboard'
                ? location.pathname === '/user/dashboard' || location.pathname === '/user'
                : location.pathname === item.path;

              return (
                <Link
                  key={idx}
                  to={item.path}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all group ${active
                      ? 'bg-[#D7E7DC] text-[#181B21] shadow-2xs font-bold'
                      : 'text-[#505D73] hover:bg-[#EFEAE2] hover:text-[#181B21]'
                    }`}
                >
                  <div className={`transition-transform duration-200 group-hover:scale-105 ${active ? 'text-[#1F4E36]' : 'text-[#64748B] group-hover:text-[#181B21]'}`}>
                    {item.icon}
                  </div>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: System Status Card + Theme Pill */}
        <div className="p-3.5 flex flex-col gap-3 shrink-0 bg-[#F9F6F0]">
          {!collapsed && (
            /* System Status Card */
            <div className="p-3.5 rounded-2xl bg-white border border-[#EAE3D6] shadow-2xs flex flex-col gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#181B21]">
                <span className="w-2 h-2 rounded-full bg-[#FF6234]"></span>
                <span>System Status</span>
              </div>
              <div className="flex items-center gap-1.5 text-[10px] text-[#059669] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]"></span>
                <span>All Systems Online</span>
              </div>

              {/* Mini Resource Bars */}
              <div className="grid grid-cols-1 gap-1.5 mt-1 pt-1.5 border-t border-[#F2EDE4] text-[10px]">
                <div className="flex justify-between items-center text-[#64748B]">
                  <span>CPU</span>
                  <span className="font-bold text-[#181B21]">42%</span>
                </div>
                <div className="flex justify-between items-center text-[#64748B]">
                  <span>Memory</span>
                  <span className="font-bold text-[#181B21]">68%</span>
                </div>
                <div className="flex justify-between items-center text-[#64748B]">
                  <span>Storage</span>
                  <span className="font-bold text-[#181B21]">36%</span>
                </div>
              </div>
            </div>
          )}

          {/* Theme Switcher Capsule Pill */}
          <div className="flex items-center justify-between p-1 rounded-full bg-[#EAE4D9] w-full">
            <button
              type="button"
              onClick={() => {
                toggleTheme('light');
                triggerNotification('Theme Updated', 'Switched to Light Mode.');
              }}
              aria-label="Light Mode"
              className={`flex-1 py-1.5 px-3 rounded-full flex items-center justify-center gap-1 text-xs font-bold cursor-pointer transition-all ${!isDark ? 'bg-white text-[#FF6234] shadow-xs' : 'text-[#64748B] hover:text-[#181B21]'
                }`}
            >
              <Sun size={13} fill={!isDark ? 'currentColor' : 'none'} />
              {!collapsed && <span>Light</span>}
            </button>
            <button
              type="button"
              onClick={() => {
                toggleTheme('dark');
                triggerNotification('Theme Updated', 'Switched to Dark Mode.');
              }}
              aria-label="Dark Mode"
              className={`flex-1 py-1.5 px-3 rounded-full flex items-center justify-center gap-1 text-xs font-bold cursor-pointer transition-all ${isDark ? 'bg-[#1F2937] text-[#FBBF24] shadow-xs' : 'text-[#64748B] hover:text-[#181B21]'
                }`}
            >
              <Moon size={13} fill={isDark ? 'currentColor' : 'none'} />
              {!collapsed && <span>Dark</span>}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#F6F3ED]">

        {/* Top Navbar */}
        <header className="h-16 flex items-center justify-between px-6 shrink-0 z-20">

          {/* Pill Search Bar */}
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <div
              className="relative w-full cursor-pointer group"
              onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { ctrlKey: true, key: 'k' }))}
            >
              <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#94A0B2]" />
              <input
                type="text"
                placeholder="Search anything... tasks, agents, memories, tools..."
                readOnly
                className="w-full bg-[#FAF7F2] border border-[#EAE3D6] rounded-full py-2 pl-11 pr-14 text-xs text-[#181B21] placeholder-[#8F9BAC] outline-none cursor-pointer group-hover:border-[#DFD5C6] group-hover:bg-white transition-all font-medium shadow-2xs"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-[#94A0B2] px-1.5 py-0.5 rounded border border-[#E5DFD4] bg-[#FAF8F5]">
                Ctrl + K
              </span>
            </div>
          </div>

          {/* Right Header: Notification Bell + User Profile */}
          <div className="flex items-center gap-3">
            {/* Notification bell with red badge 1 */}
            <button
              type="button"
              onClick={() => triggerNotification('System Broadcast', 'All 6 AI co-pilots and 5 MCP connectors are synced and online.')}
              className="relative p-2.5 text-[#64748B] hover:text-[#181B21] rounded-full bg-[#FAF7F2] border border-[#EAE3D6] cursor-pointer shadow-2xs hover:bg-white transition-all"
            >
              <Bell size={15} />
              <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-[#EF4444] text-white text-[8px] font-bold flex items-center justify-center">
                1
              </span>
            </button>

            {/* User Avatar badge + interactive dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowProfileMenu((prev) => !prev)}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-full hover:bg-[#FAF7F2] border border-transparent hover:border-[#EAE3D6] transition-all cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-[#181B21] text-white flex items-center justify-center text-xs font-bold shadow-sm">
                  {(displayName || 'B')[0].toUpperCase()}
                </div>
                <span className="text-xs font-bold text-[#181B21] hidden sm:block">{displayName}</span>
                <ChevronDown size={14} className="text-[#8C97A8] hidden sm:block" />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-60 bg-white border border-[#E6DFD4] rounded-2xl shadow-2xl p-2 z-50 flex flex-col gap-1">
                  <div className="px-3 py-2 border-b border-[#EFEAE2]">
                    <p className="text-xs font-bold text-[#181B21]">{displayName}</p>
                    <p className="text-[10px] text-[#64748B]">Active Role: {(auth.role || 'user').toUpperCase()}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      setDraftName(displayName);
                      setShowPrefsModal(true);
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#181B21] hover:bg-[#FAF8F5] cursor-pointer text-left"
                  >
                    <Settings size={14} className="text-[#FF6234]" />
                    <span>Workspace Preferences</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      toggleTheme();
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#181B21] hover:bg-[#FAF8F5] cursor-pointer text-left"
                  >
                    {isDark ? <Sun size={14} className="text-[#F59E0B]" /> : <Moon size={14} className="text-[#6366F1]" />}
                    <span>Switch to {isDark ? 'Light' : 'Dark'} Mode</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      onSwitchRole('admin');
                      navigate('/admin/dashboard');
                      triggerNotification('Portal Switched', 'Switched to Admin Controller Portal.');
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#181B21] hover:bg-[#FAF8F5] cursor-pointer text-left"
                  >
                    <ShieldCheck size={14} className="text-[#7C3AED]" />
                    <span>Switch to Admin Portal</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowProfileMenu(false);
                      onLogout();
                      navigate('/login');
                    }}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-500/10 cursor-pointer text-left"
                  >
                    <LogOut size={14} />
                    <span>Sign Out / Login Page</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Render view */}
        <main className="flex-1 overflow-y-auto px-6 pb-6 bg-[#F6F3ED]">
          <Outlet />
        </main>
      </div>

      {/* Workspace Preferences Modal */}
      {showPrefsModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border border-[#E6DFD4] rounded-2xl shadow-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3">
              <h3 className="text-sm font-extrabold text-[#181B21]">Workspace Preferences</h3>
              <button
                type="button"
                onClick={() => setShowPrefsModal(false)}
                className="text-xs font-bold text-[#64748B] hover:text-[#181B21] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-[#181B21]">Display Name</label>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="bg-[#FAF8F5] border border-[#EAE3D6] rounded-xl px-3 py-2 text-xs text-[#181B21] outline-none focus:border-[#FF6234]"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE3D6]">
              <div>
                <p className="text-xs font-bold text-[#181B21]">Appearance Theme</p>
                <p className="text-[11px] text-[#64748B]">Current: {isDark ? 'Dark Mode' : 'Light Mode'}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleTheme()}
                className="px-3 py-1.5 rounded-xl bg-[#FF6234] text-white text-xs font-bold cursor-pointer"
              >
                Toggle {isDark ? 'Light' : 'Dark'}
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowPrefsModal(false)}
                className="px-4 py-2 rounded-xl border border-[#EAE3D6] text-xs font-bold text-[#64748B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (draftName.trim()) setDisplayName(draftName.trim());
                  setShowPrefsModal(false);
                  triggerNotification('Preferences Saved', 'Workspace appearance and profile settings updated.');
                }}
                className="px-4 py-2 rounded-xl btn-primary-coral text-xs font-bold cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating notification */}
      {notification && (
        <div className="fixed bottom-6 right-6 bg-white border border-[#E6DFD4] rounded-2xl p-4 w-84 z-50 flex items-start gap-3 shadow-2xl animate-fade-in">
          <div className="p-2 rounded-xl bg-[#FFF1EB] text-[#FF6234] shrink-0 mt-0.5">
            <Activity size={16} />
          </div>
          <div className="flex-1">
            <h5 className="text-xs font-bold text-[#181B21]">{notification.title}</h5>
            <p className="text-xs text-[#556375] mt-0.5">{notification.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ========================================================
// ADMIN PORTAL LAYOUT FRAME
// ========================================================
function AdminLayout({ auth, onLogout, onSwitchRole, theme, toggleTheme, logs, addLog, notification, triggerNotification }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isDark = theme === 'dark';

  const menuItems = [
    { path: '/admin/dashboard', label: 'Enterprise Dashboard', icon: <LayoutDashboard size={18} /> },
    { path: '/admin/users', label: 'User Operations', icon: <Users size={18} /> },
    { path: '/admin/agents', label: 'AI Agent Monitoring', icon: <Sliders size={18} /> },
    { path: '/admin/mcp', label: 'MCP Registry Manager', icon: <Server size={18} /> },
    { path: '/admin/analytics', label: 'System Analytics', icon: <TrendingUp size={18} /> },
    { path: '/admin/security', label: 'Security & Audit Logs', icon: <ShieldAlert size={18} /> }
  ];

  return (
    <div className="flex h-screen bg-[#F6F3ED] text-[#181B21] overflow-hidden font-sans select-none">
      <aside className={`border-r border-[#ECE5DA] bg-[#F9F6F0] flex flex-col justify-between transition-all duration-300 ${collapsed ? 'w-20' : 'w-60'}`}>
        <div>
          <div className="h-18 flex items-center px-5 gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#7C3AED] to-[#FF5722] flex items-center justify-center text-white font-extrabold text-base">
              <Bot size={18} />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-extrabold text-base tracking-tight text-[#181B21]">AEGIS_CORE</span>
                <span className="text-[10px] text-[#8C97A8]">Admin Controller</span>
              </div>
            )}
          </div>

          <nav className="p-3 flex flex-col gap-1">
            {menuItems.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all group ${active ? 'bg-[#D7E7DC] text-[#181B21] font-bold' : 'text-[#505D73] hover:bg-[#EFEAE2] hover:text-[#181B21]'
                    }`}
                >
                  <div className={active ? 'text-[#1F4E36]' : 'text-[#728096]'}>{item.icon}</div>
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#ECE5DA] flex flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              onSwitchRole('user');
              navigate('/user/dashboard');
              triggerNotification('Portal Switched', 'Switched to User Workspace Portal.');
            }}
            className="flex items-center gap-3 w-full p-2.5 rounded-xl text-xs font-bold text-[#181B21] hover:bg-[#EFEAE2] transition-all cursor-pointer"
          >
            <Home size={16} className="text-[#10B981]" />
            {!collapsed && <span>User Portal</span>}
          </button>
          <button
            type="button"
            onClick={() => toggleTheme()}
            className="flex items-center gap-3 w-full p-2.5 rounded-xl text-xs font-bold text-[#181B21] hover:bg-[#EFEAE2] transition-all cursor-pointer"
          >
            {isDark ? <Sun size={16} className="text-[#F59E0B]" /> : <Moon size={16} className="text-[#6366F1]" />}
            {!collapsed && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>
          <button
            type="button"
            onClick={() => {
              onLogout();
              navigate('/login');
            }}
            className="flex items-center gap-3 w-full p-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-500/10 transition-all cursor-pointer"
          >
            <LogOut size={16} />
            {!collapsed && <span>LOCK_NODE</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#F6F3ED]">
        <header className="h-16 flex items-center justify-between px-6 shrink-0 z-20">
          <div className="flex items-center gap-4">
            <span className="text-xs font-bold text-[#181B21]">Administrator Central Controller</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-50 border border-purple-200 text-[11px] font-bold text-purple-700">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-600"></span>
              <span>ROOT_SYSADMIN</span>
            </div>
            <button onClick={() => triggerNotification('Security Notice', 'Root admin session active.')} className="p-2 text-[#64748B] bg-white border border-[#E8E2D6] rounded-xl">
              <Bell size={14} />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-6 pb-6 bg-[#F6F3ED]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
