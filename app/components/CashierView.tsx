'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Minus,
  ShoppingCart,
  Trash2,
  ArrowRight,
  Coffee,
  CheckCircle,
  X,
  Flame,
} from 'lucide-react';
import { OrderItem } from '../lib/types';
import { MENU_ITEMS } from '../lib/constants';
import { formatCurrency } from '../lib/storage';
import { useApp } from '../context/AppContext';
import CheckoutModal from './CheckoutModal';

export default function CashierView() {
  const { addOrder, orders } = useApp();
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [showCheckout, setShowCheckout] = useState(false);
  const [lastOrder, setLastOrder] = useState<{ id: string; customerName: string } | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  // Count how many times each menu was ordered today
  const todayStr = (() => {
    const now = new Date();
    const p = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
  })();

  const menuPopularity = useCallback(
    (menuId: string) =>
      orders
        .filter((o) => o.date === todayStr)
        .reduce(
          (count, o) =>
            count +
            (o.items.find((i) => i.menuItem.id === menuId)?.quantity ?? 0),
          0
        ),
    [orders, todayStr]
  );

  const addToCart = useCallback((menuItemId: string) => {
    const menuItem = MENU_ITEMS.find((m) => m.id === menuItemId)!;
    setCart((prev) => {
      const existing = prev.find((i) => i.menuItem.id === menuItemId);
      if (existing) {
        return prev.map((i) =>
          i.menuItem.id === menuItemId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { menuItem, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((menuItemId: string) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.menuItem.id === menuItemId);
      if (!existing) return prev;
      if (existing.quantity === 1) return prev.filter((i) => i.menuItem.id !== menuItemId);
      return prev.map((i) =>
        i.menuItem.id === menuItemId ? { ...i, quantity: i.quantity - 1 } : i
      );
    });
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const totalAmount = cart.reduce((sum, i) => sum + i.menuItem.price * i.quantity, 0);
  const totalItems  = cart.reduce((sum, i) => sum + i.quantity, 0);
  const getQuantity = (id: string) => cart.find((i) => i.menuItem.id === id)?.quantity ?? 0;

  const handleCheckoutDone = useCallback(
    (customerName: string, amountPaid: number) => {
      const order = addOrder([...cart], customerName, amountPaid);
      setLastOrder({ id: order.id, customerName: order.customerName });
      clearCart();
      setShowCheckout(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3500);
    },
    [cart, addOrder, clearCart]
  );

  // Count today's transactions
  const todayCount = orders.filter((o) => o.date === todayStr).length;

  return (
    <div className="flex flex-col h-full gap-5 p-6">

      {/* Success toast */}
      <AnimatePresence>
        {showSuccess && lastOrder && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-xl"
            style={{ backgroundColor: '#1A6B3A', color: '#fff', minWidth: 280 }}
          >
            <CheckCircle size={20} />
            <div>
              <p className="font-semibold text-sm">Pesanan Berhasil!</p>
              <p className="text-xs opacity-80">{lastOrder.customerName} - {lastOrder.id}</p>
            </div>
            <button onClick={() => setShowSuccess(false)} className="ml-auto opacity-70 hover:opacity-100">
              <X size={16} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Today's quick stats bar */}
      {todayCount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl"
          style={{ backgroundColor: '#FFF8EE', border: '1.5px solid #E8D5B0' }}
        >
          <Flame size={14} style={{ color: '#D99B7F' }} />
          <span className="text-xs" style={{ color: '#7A5C5C' }}>
            Sudah
            <span className="font-bold mx-1" style={{ color: '#8B2626' }}>{todayCount}</span>
            transaksi hari ini
          </span>
        </motion.div>
      )}

      {/* Menu Grid */}
      <div>
        <h2 className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: '#8B2626' }}>
          Menu Tersedia
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {MENU_ITEMS.map((item, idx) => {
            const qty      = getQuantity(item.id);
            const popToday = menuPopularity(item.id);
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08 }}
                className="rounded-2xl p-5 flex flex-col gap-4"
                style={{
                  backgroundColor: '#FFF8EE',
                  border: `1.5px solid ${qty > 0 ? '#8B2626' : '#E8D5B0'}`,
                  transition: 'border-color 0.2s, box-shadow 0.2s',
                  boxShadow: qty > 0 ? '0 4px 20px rgba(139,38,38,0.08)' : 'none',
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: qty > 0 ? 'linear-gradient(135deg, #8B2626, #A83030)' : '#FFECCB' }}
                    >
                      <Coffee size={22} style={{ color: qty > 0 ? '#fff' : '#D99B7F' }} />
                    </div>
                    <div>
                      <p className="font-semibold text-sm" style={{ color: '#2D1B1B' }}>{item.name}</p>
                      <p className="text-sm font-bold mt-0.5" style={{ color: '#8B2626' }}>
                        {formatCurrency(item.price)}
                      </p>
                      {popToday > 0 && (
                        <p className="text-xs mt-0.5 flex items-center gap-1" style={{ color: '#D99B7F' }}>
                          <Flame size={10} /> {popToday} terjual hari ini
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: qty > 0 ? '#8B2626' : '#B08080', fontWeight: qty > 0 ? 700 : 400 }}>
                    {qty > 0 ? `${qty} item dipilih` : 'Belum dipilih'}
                  </span>
                  <div className="flex items-center gap-2">
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      onClick={() => removeFromCart(item.id)}
                      disabled={qty === 0}
                      className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
                      style={{
                        backgroundColor: qty > 0 ? '#8B2626' : '#E8D5B0',
                        color: qty > 0 ? '#fff' : '#B0A0A0',
                        cursor: qty > 0 ? 'pointer' : 'not-allowed',
                      }}
                    >
                      <Minus size={14} />
                    </motion.button>
                    <span className="w-6 text-center font-bold text-sm tabular-nums" style={{ color: '#2D1B1B' }}>
                      {qty}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      onClick={() => addToCart(item.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, #8B2626, #A83030)', color: '#fff' }}
                    >
                      <Plus size={14} />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Cart */}
      <AnimatePresence>
        {cart.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="rounded-2xl overflow-hidden"
            style={{ backgroundColor: '#FFF8EE', border: '1.5px solid #E8D5B0' }}
          >
            {/* Cart header */}
            <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid #E8D5B0' }}>
              <div className="flex items-center gap-2">
                <ShoppingCart size={17} style={{ color: '#8B2626' }} />
                <span className="font-semibold text-sm" style={{ color: '#2D1B1B' }}>Keranjang</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: '#8B2626', color: '#fff' }}>
                  {totalItems} item
                </span>
              </div>
              <button
                onClick={clearCart}
                className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg"
                style={{ color: '#8B2626', backgroundColor: '#FEE2E2' }}
              >
                <Trash2 size={13} />
                Kosongkan
              </button>
            </div>

            {/* Cart items */}
            <div className="px-5 py-3 flex flex-col gap-2">
              {cart.map((item) => (
                <div
                  key={item.menuItem.id}
                  className="flex items-center justify-between py-2"
                  style={{ borderBottom: '1px solid #F0E4CE' }}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-lg" style={{ backgroundColor: '#FFECCB', color: '#8B2626' }}>
                      ×{item.quantity}
                    </span>
                    <span className="text-sm font-medium" style={{ color: '#2D1B1B' }}>{item.menuItem.name}</span>
                  </div>
                  <span className="text-sm font-bold" style={{ color: '#8B2626' }}>
                    {formatCurrency(item.menuItem.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Total & checkout */}
            <div
              className="px-5 py-4 flex items-center justify-between"
              style={{ background: 'linear-gradient(135deg, #8B2626, #A83030)' }}
            >
              <div>
                <p className="text-xs opacity-70 text-white">Total Tagihan</p>
                <p className="text-xl font-bold text-white">{formatCurrency(totalAmount)}</p>
              </div>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => setShowCheckout(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm"
                style={{ backgroundColor: '#FFECCB', color: '#8B2626', boxShadow: '0 2px 10px rgba(0,0,0,0.15)' }}
              >
                Lanjutkan
                <ArrowRight size={16} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {cart.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-8 gap-3 text-center"
        >
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: '#FFECCB' }}>
            <ShoppingCart size={24} style={{ color: '#D99B7F' }} />
          </div>
          <p className="text-sm" style={{ color: '#B08080' }}>Keranjang kosong. Tambahkan pesanan di atas.</p>
        </motion.div>
      )}

      {/* Checkout Modal */}
      <AnimatePresence>
        {showCheckout && (
          <CheckoutModal
            cart={cart}
            totalAmount={totalAmount}
            onConfirm={handleCheckoutDone}
            onClose={() => setShowCheckout(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
