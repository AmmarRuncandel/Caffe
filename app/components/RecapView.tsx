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
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../lib/storage';
import { exportToXlsx } from '../lib/export';
import { Order } from '../lib/types';

type RecapMode = 'daily' | 'weekly' | 'monthly';

const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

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

export default function RecapView() {
  const { orders } = useApp();
  const [mode, setMode] = useState<RecapMode>('daily');
  const [referenceDate, setReferenceDate] = useState(new Date());
  const [exporting, setExporting] = useState(false);

  const pad = (n: number) => String(n).padStart(2, '0');

  const { filteredOrders, rangeLabel, filenameBase } = useMemo(() => {
    const y = referenceDate.getFullYear();
    const m = referenceDate.getMonth() + 1;

    if (mode === 'daily') {
      const dateStr = `${y}-${pad(m)}-${pad(referenceDate.getDate())}`;
      const filtered = orders.filter((o) => o.date === dateStr);
      const label = `${referenceDate.getDate()} ${MONTHS_ID[m - 1]} ${y}`;
      return {
        filteredOrders: filtered,
        rangeLabel: label,
        filenameBase: `rekap_harian_${dateStr}`,
      };
    }

    if (mode === 'weekly') {
      const { start, end } = getWeekDates(referenceDate);
      const filtered = orders.filter((o) => {
        const d = new Date(o.date);
        return d >= start && d <= end;
      });
      const label = `${formatDateShort(start)} – ${formatDateShort(end)}, ${y}`;
      const ws = `${start.getFullYear()}${pad(start.getMonth() + 1)}${pad(start.getDate())}`;
      const we = `${end.getFullYear()}${pad(end.getMonth() + 1)}${pad(end.getDate())}`;
      return {
        filteredOrders: filtered,
        rangeLabel: label,
        filenameBase: `rekap_mingguan_${ws}_${we}`,
      };
    }

    // monthly
    const filtered = orders.filter((o) => {
      const d = new Date(o.date);
      return d.getFullYear() === y && d.getMonth() + 1 === m;
    });
    const label = `${MONTHS_ID[m - 1]} ${y}`;
    return {
      filteredOrders: filtered,
      rangeLabel: label,
      filenameBase: `rekap_bulanan_${y}${pad(m)}`,
    };
  }, [orders, mode, referenceDate]);

  const totalRevenue = filteredOrders.reduce((s, o) => s + o.totalAmount, 0);

  const navigate = (dir: -1 | 1) => {
    setReferenceDate((prev) => {
      const d = new Date(prev);
      if (mode === 'daily') d.setDate(d.getDate() + dir);
      else if (mode === 'weekly') d.setDate(d.getDate() + dir * 7);
      else d.setMonth(d.getMonth() + dir);
      return d;
    });
  };

  const handleExport = async () => {
    if (filteredOrders.length === 0) return;
    setExporting(true);
    try {
      const sheetTitle =
        mode === 'daily' ? 'Harian' : mode === 'weekly' ? 'Mingguan' : 'Bulanan';
      await exportToXlsx(filteredOrders, sheetTitle, filenameBase);
    } finally {
      setExporting(false);
    }
  };

  const modeButtons: { key: RecapMode; label: string; icon: React.ReactNode }[] = [
    { key: 'daily', label: 'Harian', icon: <Calendar size={15} /> },
    { key: 'weekly', label: 'Mingguan', icon: <CalendarDays size={15} /> },
    { key: 'monthly', label: 'Bulanan', icon: <CalendarRange size={15} /> },
  ];

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Mode selector */}
      <div
        className="flex gap-1 p-1 rounded-2xl"
        style={{ backgroundColor: '#FFECCB' }}
      >
        {modeButtons.map((btn) => (
          <motion.button
            key={btn.key}
            onClick={() => {
              setMode(btn.key);
              setReferenceDate(new Date());
            }}
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-sm transition-colors relative"
            style={{ color: mode === btn.key ? '#fff' : '#7A5C5C' }}
          >
            {mode === btn.key && (
              <motion.div
                layoutId="mode-indicator"
                className="absolute inset-0 rounded-xl"
                style={{
                  background: 'linear-gradient(135deg, #8B2626, #A83030)',
                }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {btn.icon}
              {btn.label}
            </span>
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
          <p className="font-semibold text-sm" style={{ color: '#2D1B1B' }}>
            {rangeLabel}
          </p>
          {mode === 'weekly' && (
            <p className="text-xs" style={{ color: '#7A5C5C' }}>
              {getWeekLabel(referenceDate)}
            </p>
          )}
        </div>
        <button
          onClick={() => navigate(1)}
          className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors"
          style={{ backgroundColor: '#FFECCB', color: '#8B2626' }}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          {
            icon: <Receipt size={16} />,
            label: 'Total Pesanan',
            value: String(filteredOrders.length),
          },
          {
            icon: <TrendingUp size={16} />,
            label: 'Pendapatan',
            value: formatCurrency(totalRevenue),
          },
          {
            icon: <Users size={16} />,
            label: 'Pelanggan',
            value: String(new Set(filteredOrders.map((o) => o.customerName)).size),
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="rounded-2xl p-3 flex flex-col gap-2"
            style={{ backgroundColor: '#FFF8EE', border: '1.5px solid #E8D5B0' }}
          >
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#FFECCB', color: '#8B2626' }}
            >
              {stat.icon}
            </div>
            <div>
              <p className="text-xs" style={{ color: '#7A5C5C' }}>
                {stat.label}
              </p>
              <p className="font-bold text-sm leading-tight" style={{ color: '#2D1B1B' }}>
                {stat.value}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Export button */}
      <motion.button
        whileTap={{ scale: 0.97 }}
        onClick={handleExport}
        disabled={filteredOrders.length === 0 || exporting}
        className="flex items-center justify-center gap-2 py-3 rounded-2xl font-semibold text-sm transition-opacity"
        style={{
          background:
            filteredOrders.length === 0
              ? '#E8D5B0'
              : 'linear-gradient(135deg, #1A6B3A, #22A050)',
          color: filteredOrders.length === 0 ? '#B08080' : '#fff',
          cursor: filteredOrders.length === 0 ? 'not-allowed' : 'pointer',
          boxShadow:
            filteredOrders.length > 0
              ? '0 4px 15px rgba(26,107,58,0.25)'
              : 'none',
        }}
      >
        {exporting ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <FileSpreadsheet size={16} />
        )}
        {exporting
          ? 'Mengekspor...'
          : filteredOrders.length === 0
          ? 'Tidak ada data untuk diekspor'
          : `Ekspor ${mode === 'daily' ? 'Harian' : mode === 'weekly' ? 'Mingguan' : 'Bulanan'} (.xlsx)`}
        {!exporting && filteredOrders.length > 0 && (
          <Download size={14} />
        )}
      </motion.button>

      {/* Orders list */}
      <div>
        <h3
          className="text-xs font-bold uppercase tracking-widest mb-3"
          style={{ color: '#8B2626' }}
        >
          Daftar Pesanan ({filteredOrders.length})
        </h3>

        <AnimatePresence mode="popLayout">
          {filteredOrders.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-12 gap-3"
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center"
                style={{ backgroundColor: '#FFECCB' }}
              >
                <Coffee size={24} style={{ color: '#D99B7F' }} />
              </div>
              <p className="text-sm" style={{ color: '#B08080' }}>
                Belum ada pesanan pada periode ini
              </p>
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
  const time = new Date(order.createdAt).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04, duration: 0.25 }}
      className="rounded-2xl p-4 flex flex-col gap-3"
      style={{ backgroundColor: '#FFF8EE', border: '1.5px solid #E8D5B0' }}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <Users size={12} style={{ color: '#D99B7F' }} />
            <span className="font-semibold text-sm" style={{ color: '#2D1B1B' }}>
              {order.customerName}
            </span>
          </div>
          <span className="text-xs font-mono" style={{ color: '#B08080' }}>
            {order.id}
          </span>
        </div>
        <div className="text-right">
          <span className="text-xs" style={{ color: '#7A5C5C' }}>
            {order.date} · {time}
          </span>
        </div>
      </div>

      {/* Items */}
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

      {/* Bottom row */}
      <div
        className="flex items-center justify-between pt-2"
        style={{ borderTop: '1px dashed #E8D5B0' }}
      >
        <div className="flex gap-4">
          <div>
            <p className="text-xs" style={{ color: '#7A5C5C' }}>
              Bayar
            </p>
            <p className="text-xs font-semibold" style={{ color: '#2D1B1B' }}>
              {formatCurrency(order.amountPaid)}
            </p>
          </div>
          <div>
            <p className="text-xs" style={{ color: '#7A5C5C' }}>
              Kembalian
            </p>
            <p className="text-xs font-semibold" style={{ color: '#16A34A' }}>
              {formatCurrency(order.change)}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs" style={{ color: '#7A5C5C' }}>
            Total
          </p>
          <p className="font-bold text-sm" style={{ color: '#8B2626' }}>
            {formatCurrency(order.totalAmount)}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

