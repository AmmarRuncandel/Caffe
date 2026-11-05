'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Coffee,
  ShoppingBasket,
  BookOpen,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import LiveClock from './LiveClock';
import CashierView from './CashierView';
import RecapView from './RecapView';

type NavId = 'cashier' | 'recap';

type SidebarProps = {
  activeView: NavId;
  username: string;
  onNav: (id: NavId) => void;
  onLogout: () => void;
  onClose?: () => void;
  showCloseBtn?: boolean;
};

function SidebarContents({
  activeView,
  username,
  onNav,
  onLogout,
  onClose,
  showCloseBtn = false,
}: SidebarProps) {
  const navItems: { id: NavId; label: string; icon: React.ReactNode }[] = [
    { id: 'cashier', label: 'Kasir', icon: <ShoppingBasket size={18} /> },
    { id: 'recap', label: 'Rekap', icon: <BookOpen size={18} /> },
  ];

  return (
    <>
      {/* Logo */}
      <div
        className="px-5 py-5 flex items-center justify-between flex-shrink-0"
        style={{ borderBottom: '1px solid #E8D5B0' }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #8B2626, #A83030)' }}
          >
            <Coffee size={18} color="#FFECCB" />
          </div>
          <div>
            <p className="font-bold text-sm leading-tight" style={{ color: '#2D1B1B' }}>
              Caffe POS
            </p>
            <p className="text-xs" style={{ color: '#B08080' }}>
              Sistem Kasir
            </p>
          </div>
        </div>
        {showCloseBtn && onClose && (
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ color: '#8B2626', backgroundColor: '#FFECCB' }}
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* Clock */}
      <div className="px-5 py-4 flex-shrink-0" style={{ borderBottom: '1px solid #E8D5B0' }}>
        <LiveClock />
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <motion.button
              key={item.id}
              onClick={() => onNav(item.id)}
              whileTap={{ scale: 0.97 }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-left relative overflow-hidden"
              style={{ color: isActive ? '#fff' : '#7A5C5C' }}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-active-pill"
                  className="absolute inset-0 rounded-xl"
                  style={{ background: 'linear-gradient(135deg, #8B2626, #A83030)' }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10 flex-shrink-0">{item.icon}</span>
              <span className="relative z-10 flex-1">{item.label}</span>
              {isActive && (
                <span className="relative z-10">
                  <ChevronRight size={14} />
                </span>
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* User + logout */}
      <div className="px-3 py-4 flex-shrink-0" style={{ borderTop: '1px solid #E8D5B0' }}>
        <div
          className="flex items-center gap-3 p-3 rounded-xl mb-2"
          style={{ backgroundColor: '#FFECCB' }}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 font-bold text-sm"
            style={{ backgroundColor: '#8B2626', color: '#fff' }}
          >
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate" style={{ color: '#2D1B1B' }}>
              {username}
            </p>
            <p className="text-xs" style={{ color: '#B08080' }}>
              Kasir
            </p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
          style={{ color: '#8B2626', backgroundColor: '#FEE2E2' }}
        >
          <LogOut size={15} />
          Keluar
        </button>
      </div>
    </>
  );
}

export default function Dashboard() {
  const { view, setView, username, logout } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeView: NavId = view === 'recap' ? 'recap' : 'cashier';

  const handleNav = (id: NavId) => {
    setView(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#FFECCB' }}>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-20 lg:hidden"
            style={{
              backgroundColor: 'rgba(45,27,27,0.45)',
              backdropFilter: 'blur(3px)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -265 }}
            animate={{ x: 0 }}
            exit={{ x: -265 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-0 left-0 h-full z-30 flex flex-col lg:hidden"
            style={{
              width: 260,
              backgroundColor: '#FFF8EE',
              borderRight: '1.5px solid #E8D5B0',
            }}
          >
            <SidebarContents
              activeView={activeView}
              username={username}
              onNav={handleNav}
              onLogout={logout}
              onClose={() => setSidebarOpen(false)}
              showCloseBtn
            />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Desktop sidebar — always shown */}
      <aside
        className="hidden lg:flex flex-col flex-shrink-0"
        style={{
          width: 260,
          backgroundColor: '#FFF8EE',
          borderRight: '1.5px solid #E8D5B0',
        }}
      >
        <SidebarContents
          activeView={activeView}
          username={username}
          onNav={handleNav}
          onLogout={logout}
        />
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header */}
        <header
          className="sticky top-0 z-10 flex items-center gap-3 px-4 py-3 lg:hidden"
          style={{
            backgroundColor: '#FFF8EE',
            borderBottom: '1.5px solid #E8D5B0',
          }}
        >
          <button
            onClick={() => setSidebarOpen(true)}
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: '#FFECCB', color: '#8B2626' }}
          >
            <Menu size={18} />
          </button>
          <div className="flex items-center gap-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #8B2626, #A83030)' }}
            >
              <Coffee size={14} color="#FFECCB" />
            </div>
            <span className="font-bold text-sm" style={{ color: '#2D1B1B' }}>
              Caffe POS
            </span>
          </div>
          <div className="ml-auto">
            <LiveClock />
          </div>
        </header>

        {/* Desktop page bar */}
        <div
          className="hidden lg:flex items-center justify-between px-6 py-4 flex-shrink-0"
          style={{
            backgroundColor: '#FFF8EE',
            borderBottom: '1.5px solid #E8D5B0',
          }}
        >
          <div>
            <h1 className="font-bold text-lg" style={{ color: '#2D1B1B' }}>
              {activeView === 'cashier' ? 'Halaman Kasir' : 'Rekap Penjualan'}
            </h1>
            <p className="text-xs" style={{ color: '#B08080' }}>
              {activeView === 'cashier'
                ? 'Kelola pesanan pelanggan dengan mudah'
                : 'Lihat dan ekspor ringkasan penjualan'}
            </p>
          </div>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {activeView === 'cashier' ? (
              <motion.div
                key="cashier"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <CashierView />
              </motion.div>
            ) : (
              <motion.div
                key="recap"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <RecapView />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
