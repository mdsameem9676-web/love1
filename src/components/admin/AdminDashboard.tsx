import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  Camera,
  ExternalLink,
  Heart,
  HelpCircle,
  Home,
  LogOut,
  Menu,
  MessageSquareHeart,
  Settings,
  X,
} from 'lucide-react';
import {
  checkAdminSession,
  enableAdminPreviewSession,
  logoutAdminDashboard,
} from '../../services/adminService';
import { PasswordGate } from '../sections/PasswordGate';
import { AdminHome, type AdminTabId } from './AdminHome';
import { AdminPictures } from './AdminPictures';
import { AdminQuestions } from './AdminQuestions';
import { AdminResponses } from './AdminResponses';
import { AdminSettings } from './AdminSettings';

const ADMIN_NAV_ITEMS: {
  id: AdminTabId;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Dashboard Home', icon: Home },
  { id: 'responses', label: 'Her Responses', icon: MessageSquareHeart },
  { id: 'questions', label: 'Manage Questions', icon: HelpCircle },
  { id: 'pictures', label: 'Manage Pictures', icon: Camera },
  { id: 'settings', label: 'Game Settings', icon: Settings },
];

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTabId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [preselectedBoyId, setPreselectedBoyId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const ok = await checkAdminSession();
        if (mounted) setAuthenticated(ok);
      } finally {
        if (mounted) setChecking(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleLogout = async () => {
    await logoutAdminDashboard();
    setAuthenticated(false);
  };

  const handlePreviewWebsite = async () => {
    await enableAdminPreviewSession();
    navigate('/');
  };

  if (checking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-rose-100 via-pink-50 to-purple-100 text-rose-800">
        <Heart className="w-10 h-10 fill-rose-500 text-rose-500 animate-pulse" />
        <p className="font-display text-xl font-bold">
          Preparing Your Little Universe...
        </p>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <PasswordGate onAdminAuthenticated={() => setAuthenticated(true)} />
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gradient-to-br from-[#fff5f8] via-[#fdf2f8] to-[#f3e8ff]">
      {/* Dedicated Hidden Admin Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen p-4 z-20">
        <div className="flex-1 flex flex-col rounded-[2rem] bg-white/85 backdrop-blur-xl border border-rose-100 shadow-xl p-4">
          <div className="px-3 py-3 mb-4 border-b border-rose-100 flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-600 to-rose-500 text-white flex items-center justify-center shadow">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-rose-950 leading-tight">
                Boss Dashboard
              </h2>
              <p className="text-xs font-semibold text-purple-600">
                My Love Universe
              </p>
            </div>
          </div>

          <nav className="flex-1 space-y-1.5" aria-label="Admin navigation">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-rose-900 hover:bg-rose-50'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="adminActiveNav"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-600 via-fuchsia-500 to-rose-500 shadow-md"
                    />
                  )}
                  <Icon className="w-4 h-4 relative z-10 shrink-0" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-3 mt-3 border-t border-rose-100 space-y-1.5">
            <button
              type="button"
              onClick={() => void handlePreviewWebsite()}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-sm font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-4 h-4 shrink-0" />
              Preview Girlfriend Website
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-sm font-bold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 px-4 py-3 bg-white/85 backdrop-blur-xl border-b border-rose-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-rose-500 text-white flex items-center justify-center">
            <Heart className="w-4 h-4 fill-white" />
          </span>
          <div>
            <p className="font-display text-base font-bold text-rose-950 leading-none">
              Boss Dashboard
            </p>
            <p className="text-[11px] font-semibold text-purple-600 mt-0.5">
              {ADMIN_NAV_ITEMS.find((i) => i.id === activeTab)?.label}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((o) => !o)}
          aria-label="Toggle admin menu"
          className="p-2 rounded-xl bg-purple-100 text-purple-700"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-rose-950/40 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        >
          <motion.div
            initial={prefersReducedMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="ml-auto w-72 max-w-[85vw] h-full bg-white p-5 flex flex-col justify-between shadow-2xl"
          >
            <div className="space-y-1.5">
              {ADMIN_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-bold ${
                      isActive
                        ? 'bg-gradient-to-r from-purple-600 to-rose-500 text-white'
                        : 'text-rose-900 hover:bg-rose-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-2 border-t border-rose-100 pt-4">
              <button
                type="button"
                onClick={() => void handlePreviewWebsite()}
                className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-bold text-purple-700 bg-purple-50"
              >
                <ExternalLink className="w-4 h-4" />
                Preview Girlfriend Website
              </button>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-bold text-rose-600 bg-rose-50"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-6xl w-full mx-auto">
        {activeTab === 'home' && <AdminHome onNavigateTab={setActiveTab} />}
        {activeTab === 'responses' && <AdminResponses />}
        {activeTab === 'questions' && (
          <AdminQuestions
            preselectedBoyId={preselectedBoyId}
            onClearPreselectedBoy={() => setPreselectedBoyId(null)}
          />
        )}
        {activeTab === 'pictures' && (
          <AdminPictures
            onAskQuestionForBoy={(boyId) => {
              setPreselectedBoyId(boyId);
              setActiveTab('questions');
            }}
          />
        )}
        {activeTab === 'settings' && (
          <AdminSettings onPreviewGame={() => void handlePreviewWebsite()} />
        )}
      </main>
    </div>
  );
};
