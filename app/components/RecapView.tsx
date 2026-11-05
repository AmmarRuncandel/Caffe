'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  CalendarDays,
  CalendarRange,
  Download,
  Receipt,
  TrendingUp,
  Users,
  Coffee,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Loader2,
  RotateCcw,
  Banknote,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../lib/storage';
import { exportToXlsx } from '../lib/export';
import { Order } from '../lib/types';

type RecapMode = 'daily' | 'weekly' | 'monthly';

const MONTHS_ID = [
  'Januari','Februari','Maret','April','Mei','Juni',
  'Juli','Agustus','September','Oktober','November','Desember',
];

const pad = (n: number) => String(n).padStart(2, '0');

function getWeekLabel(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `Minggu ke-${weekNo}, ${d.getUTCFullYear()}`;
}

function getWeekDates(date: Date): { start: Date; end: Date } {
  const d = new Date(date);
  const day = d.getDay() || 7;
  const start = new Date(d);
  start.setDate(d.getDate() - day + 1);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { start, end };
}

function formatDateShort(d: Date): string {
  return `${d.getDate()} ${MONTHS_ID[d.getMonth()].slice(0, 3)}`;
}

function isToday(referenceDate: Date, mode: RecapMode): boolean {
  const now = new Date();
  if (mode === 'daily') {
    return referenceDate.toDateString() === now.toDateString();
  }
  if (mode === 'weekly') {
    const { start, end } = getWeekDates(now);
    return referenceDate >= start && referenceDate <= end;
  }
  return referenceDate.getFullYear() === now.getFullYear() &&
    referenceDate.getMonth() === now.getMonth();
}

export default function RecapView() {
  const { orders } = useApp();
  const [mode, setMode] = useState<RecapMode>('daily');
  const [referenceDate, setReferenceDate] = useState(() => new Date());
  const [exporting, setExporting] = useState(false);

  const { filteredOrders, rangeLabel, filenameBase } = useMemo(() => {
    const y = referenceDate.getFullYear();
    const m = referenceDate.getMonth() + 1;

    if (mode === 'daily') {
      const dateStr = `${y}-${pad(m)}-${pad(referenceDate.getDate())}`;
      const filtered = orders.filter((o) => o.date === dateStr);
      const label = `${referenceDate.getDate()} ${MONTHS_ID[m - 1]} ${y}`;
      return { filteredOrders: filtered, rangeLabel: label, filenameBase: `rekap_harian_${dateStr}` };
    }

    if (mode === 'weekly') {
      const { start, end } = getWeekDates(referenceDate);
      const filtered = orders.filter((o) => {
        // Compare as date strings to avoid timezone edge cases
        return o.date >= `${start.getFullYear()}-${pad(start.getMonth()+1)}-${pad(start.getDate())}`
          && o.date <= `${end.getFullYear()}-${pad(end.getMonth()+1)}-${pad(end.getDate())}`;
      });
      const label = `${formatDateShort(start)} – ${formatDateShort(end)}, ${y}`;
      const ws = `${start.getFullYear()}${pad(start.getMonth()+1)}${pad(start.getDate())}`;
      const we = `${end.getFullYear()}${pad(end.getMonth()+1)}${pad(end.getDate())}`;
      return { filteredOrders: filtered, rangeLabel: label, filenameBase: `rekap_mingguan_${ws}_${we}` };
    }

    // monthly — 1st to last day of month, by year+month
    const filtered = orders.filter((o) => {
      return o.date.startsWith(`${y}-${pad(m)}`);
    });
    const label = `${MONTHS_ID[m - 1]} ${y}`;
    return { filteredOrders: filtered, rangeLabel: label, filenameBase: `rekap_bulanan_${y}${pad(m)}` };
  }, [orders, mode, referenceDate]);

  const totalRevenue = filteredOrders.reduce((s, o) => s + o.totalAmount, 0);
  const totalChange  = filteredOrders.reduce((s, o) => s + o.change, 0);

  // Per-menu breakdown
  const menuStats = useMemo(() => {
    const map: Record<string, { qty: number; revenue: number }> = {};
    for (const o of filteredOrders) {
      for (const it of o.items) {
        const key = it.menuItem.name;
        if (!map[key]) map[key] = { qty: 0, revenue: 0 };
        map[key].qty += it.quantity;
        map[key].revenue += it.menuItem.price * it.quantity;
      }
    }
    return Object.entries(map).sort((a, b) => b[1].qty - a[1].qty);
  }, [filteredOrders]);

  const navigate = (dir: -1 | 1) => {
    setReferenceDate((prev) => {
      const d = new Date(prev);
      if (mode === 'daily') d.setDate(d.getDate() + dir);
      else if (mode === 'weekly') d.setDate(d.getDate() + dir * 7);
      else d.setMonth(d.getMonth() + dir);
      return d;
    });
  };

  const goToToday = () => setReferenceDate(new Date());

  const handleExport = async () => {
    if (filteredOrders.length === 0) return;
    setExporting(true);
    try {
      await exportToXlsx(filteredOrders, mode, rangeLabel, filenameBase);
    } finally {
      setExporting(false);
    }
  };

  const modeButtons: { key: RecapMode; label: string; icon: React.ReactNode }[] = [
    { key: 'daily',   label: 'Harian',   icon: <Calendar size={15} /> },
    { key: 'weekly',  label: 'Mingguan', icon: <CalendarDays size={15} /> },
    { key: 'monthly', label: 'Bulanan',  icon: <CalendarRange size={15} /> },
  ];

  const atToday = isToday(referenceDate, mode);

  return (
    <div className="flex flex-col gap-5 p-6">

      {/* Mode selector */}
      <div className="flex gap-1 p-1 rounded-2xl" style={{ backgroundColor: '#FFECCB' }}>
        {modeButtons.map((btn) => (
          <motion.button
            key={btn.key}
            onClick={() => { setMode(btn.key); setReferenceDate(new Date()); }}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-sm relative"
            style={{ color: mode === btn.key ? '#fff' : '#7A5C5C' }}
          >
            {mode === btn.key && (
              <motion.div
                layoutId="recap-mode-pill"
                className="absolute inset-0 rounded-xl"
                style={{ background: 'linear-gradient(135deg, #8B2626, #A83030)' }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">{btn.icon}{btn.label}</span>
          </motion.button>
        ))}
      </div>

      {/* Date navigator */}
      <div
        className="flex items-center gap-3 rounded-2xl px-4 py-3"
        style={{ backgroundColor: '#FFF8EE', border: '1.5px solid #E8D5B0' }}
      >
        <button
          onClick={() => navigate(-1)}
          className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors"
          style={{ backgroundColor: '#FFECCB', color: '#8B2626' }}
        >
          <ChevronLeft size={16} />
        </button>
        <div className="flex-1 text-center">
          <p className="font-semibold text-sm" style={{ color: '#2D1B1B' }}>{rangeLabel}</p>
          {mode === 'weekly' && (
            <p className="text-xs" style={{ color: '#7A5C5C' }}>{getWeekLabel(referenceDate)}</p>
          )}
        </div>
        {!atToday ? (
          <button
            onClick={goToToday}
            className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors"
            title="Kembali ke hari ini"
            style={{ backgroundColor: '#FFECCB', color: '#8B2626' }}
          >
            <RotateCcw size={14} />
          </button>
        ) : (
          <button
            onClick={() => navigate(1)}
            className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors"
            style={{ backgroundColor: '#FFECCB', color: '#8B2626' }}
          >
            <ChevronRight size={16} />
          </button>
        )}
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { icon: <Receipt size={16} />,   label: 'Total Transaksi', value: String(filteredOrders.length), accent: '#8B2626' },
          { icon: <TrendingUp size={16} />, label: 'Pendapatan',      value: formatCurrency(totalRevenue), accent: '#8B2626' },
          { icon: <Users size={16} />,      label: 'Pelanggan Unik',  value: String(new Set(filteredOrders.map((o) => o.customerName)).size), accent: '#8B2626' },
          { icon: <Banknote size={16} />,   label: 'Total Kembalian', value: formatCurrency(totalChange), accent: '#8B2626' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl p-4 flex flex-col gap-2"
            style={{ backgroundColor: '#FFF8EE', border: '1.5px solid #E8D5B0' }}
          >
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: '#FFECCB', color: stat.accent }}>
              {stat.icon}
            </div>
            <div>
              <p className="text-xs" style={{ color: '#7A5C5C' }}>{stat.label}</p>
              <p className="font-bold text-sm leading-tight mt-0.5" style={{ color: '#2D1B1B' }}>{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Menu breakdown */}
      {menuStats.length > 0 && (
        <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: '#FFF8EE', border: '1.5px solid #E8D5B0' }}>
          <div className="px-4 py-3" style={{ borderBottom: '1px solid #E8D5B0' }}>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: '#8B2626' }}>
              Breakdown Menu
            </p>
          </div>
          <div className="px-4 py-3 flex flex-col gap-3">
            {menuStats.map(([name, stat]) => {
              const pct = filteredOrders.length > 0
                ? Math.round((stat.qty / filteredOrders.reduce((s, o) => s + o.items.reduce((si, it) => si + it.quantity, 0), 0)) * 100)
                : 0;
              return (
                <div key={name} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Coffee size={12} style={{ color: '#D99B7F' }} />
                      <span className="text-sm font-medium" style={{ color: '#2D1B1B' }}>{name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold" style={{ color: '#8B2626' }}>{stat.qty} cup</span>
                      <span className="text-xs mx-1.5" style={{ color: '#E8D5B0' }}>·</span>
                      <span className="text-xs" style={{ color: '#7A5C5C' }}>{formatCurrency(stat.revenue)}</span>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: '#FFECCB' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ background: 'linear-gradient(90deg, #8B2626, #D99B7F)' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Export button */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={handleExport}
        disabled={filteredOrders.length === 0 || exporting}
        className="flex items-center justify-center gap-2 py-3.5 rounded-2xl font-semibold text-sm"
        style={{
          background: filteredOrders.length === 0 ? '#E8D5B0' : 'linear-gradient(135deg, #1A6B3A, #22A050)',
          color: filteredOrders.length === 0 ? '#B08080' : '#fff',
          cursor: filteredOrders.length === 0 ? 'not-allowed' : 'pointer',
          boxShadow: filteredOrders.length > 0 ? '0 4px 15px rgba(26,107,58,0.25)' : 'none',
        }}
      >
        {exporting
          ? <Loader2 size={16} className="animate-spin" />
          : <FileSpreadsheet size={16} />}
        {exporting ? 'Mengekspor...'
          : filteredOrders.length === 0 ? 'Tidak ada data untuk diekspor'
          : `Ekspor ${mode === 'daily' ? 'Harian' : mode === 'weekly' ? 'Mingguan' : 'Bulanan'} (.xlsx)`}
        {!exporting && filteredOrders.length > 0 && <Download size={14} />}
      </motion.button>

      {/* Orders list */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-widest" style={{ color: '#8B2626' }}>
            Daftar Transaksi
          </h3>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: '#8B2626', color: '#fff' }}>
            {filteredOrders.length}
          </span>
        </div>

        <AnimatePresence mode="popLayout">
          {filteredOrders.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-12 gap-3"
            >
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: '#FFECCB' }}>
                <Coffee size={24} style={{ color: '#D99B7F' }} />
              </div>
              <p className="text-sm" style={{ color: '#B08080' }}>Belum ada transaksi pada periode ini</p>
            </motion.div>
          ) : (
            <div className="flex flex-col gap-3">
              {[...filteredOrders].reverse().map((order, idx) => (
                <OrderCard key={order.id} order={order} index={idx} />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function OrderCard({ order, index }: { order: Order; index: number }) {
  const time = new Date(order.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: Math.min(index * 0.04, 0.3), duration: 0.25 }}
      className="rounded-2xl p-4 flex flex-col gap-3"
      style={{ backgroundColor: '#FFF8EE', border: '1.5px solid #E8D5B0' }}
    >
      {/* Top */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <Users size={12} style={{ color: '#D99B7F' }} />
            <span className="font-semibold text-sm" style={{ color: '#2D1B1B' }}>{order.customerName}</span>
          </div>
          <span className="text-xs" style={{ color: '#B08080', fontFamily: 'monospace' }}>{order.id}</span>
        </div>
        <span className="text-xs flex-shrink-0" style={{ color: '#7A5C5C' }}>{order.date} · {time}</span>
      </div>

      {/* Items chips */}
      <div className="flex flex-wrap gap-1.5">
        {order.items.map((item) => (
          <span
            key={item.menuItem.id}
            className="text-xs px-2.5 py-1 rounded-lg font-medium flex items-center gap-1"
            style={{ backgroundColor: '#FFECCB', color: '#8B2626' }}
          >
            <Coffee size={11} />
            {item.menuItem.name} ×{item.quantity}
          </span>
        ))}
      </div>

      {/* Financials */}
      <div className="flex items-center justify-between pt-2" style={{ borderTop: '1px dashed #E8D5B0' }}>
        <div className="flex gap-4">
          <div>
            <p className="text-xs" style={{ color: '#7A5C5C' }}>Bayar</p>
            <p className="text-xs font-semibold" style={{ color: '#2D1B1B' }}>{formatCurrency(order.amountPaid)}</p>
          </div>
          <div>
            <p className="text-xs" style={{ color: '#7A5C5C' }}>Kembalian</p>
            <p className="text-xs font-semibold" style={{ color: '#16A34A' }}>{formatCurrency(order.change)}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs" style={{ color: '#7A5C5C' }}>Total</p>
          <p className="font-bold text-sm" style={{ color: '#8B2626' }}>{formatCurrency(order.totalAmount)}</p>
        </div>
      </div>
    </motion.div>
  );
}
