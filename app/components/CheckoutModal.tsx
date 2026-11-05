'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  User,
  Banknote,
  ArrowLeft,
  CheckCircle2,
  Coffee,
  AlertCircle,
} from 'lucide-react';
import { OrderItem } from '../lib/types';
import { formatCurrency } from '../lib/storage';

type Props = {
  cart: OrderItem[];
  totalAmount: number;
  onConfirm: (customerName: string, amountPaid: number) => void;
  onClose: () => void;
};

const QUICK_AMOUNTS = [5000, 10000, 20000, 50000, 100000];

export default function CheckoutModal({
  cart,
  totalAmount,
  onConfirm,
  onClose,
}: Props) {
  const [customerName, setCustomerName] = useState('');
  const [amountPaidStr, setAmountPaidStr] = useState('');
  const [nameError, setNameError] = useState('');
  const [amountError, setAmountError] = useState('');
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  const amountPaid = parseInt(amountPaidStr.replace(/\D/g, ''), 10) || 0;
  const change = amountPaid - totalAmount;
  const isEnough = amountPaid >= totalAmount;

  const handleAmountInput = (val: string) => {
    // Keep only digits
    const digits = val.replace(/\D/g, '');
    setAmountPaidStr(digits);
    setAmountError('');
  };

  const addQuick = useCallback(
    (amount: number) => {
      const current = parseInt(amountPaidStr.replace(/\D/g, ''), 10) || 0;
      setAmountPaidStr(String(current + amount));
      setAmountError('');
    },
    [amountPaidStr]
  );

  const handleConfirm = () => {
    let valid = true;
    if (!customerName.trim()) {
      setNameError('Nama pemesan wajib diisi');
      valid = false;
    }
    if (amountPaid === 0) {
      setAmountError('Masukkan jumlah uang yang diberikan');
      valid = false;
    } else if (!isEnough) {
      setAmountError(
        `Uang kurang ${formatCurrency(totalAmount - amountPaid)}`
      );
      valid = false;
    }
    if (!valid) return;
    onConfirm(customerName.trim(), amountPaid);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0"
        style={{ backgroundColor: 'rgba(45,27,27,0.55)', backdropFilter: 'blur(4px)' }}
      />

      {/* Panel */}
      <motion.div
        initial={{ opacity: 0, y: 60, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 60, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 280, damping: 28 }}
        className="relative w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
        style={{ backgroundColor: '#FFF8EE', border: '1.5px solid #E8D5B0' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-6 py-5 flex items-center justify-between"
          style={{ borderBottom: '1px solid #E8D5B0' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: '#FFECCB' }}
            >
              <Coffee size={18} style={{ color: '#8B2626' }} />
            </div>
            <div>
              <h2 className="font-bold text-base" style={{ color: '#2D1B1B' }}>
                Konfirmasi Pesanan
              </h2>
              <p className="text-xs" style={{ color: '#7A5C5C' }}>
                Isi data pemesan & pembayaran
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors"
            style={{ backgroundColor: '#FFECCB', color: '#8B2626' }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-5 max-h-[70vh] overflow-y-auto">
          {/* Order summary */}
          <div
            className="rounded-2xl p-4"
            style={{ backgroundColor: '#FFECCB' }}
          >
            <p
              className="text-xs font-bold uppercase tracking-widest mb-3"
              style={{ color: '#8B2626' }}
            >
              Ringkasan Pesanan
            </p>
            <div className="flex flex-col gap-2">
              {cart.map((item) => (
                <div
                  key={item.menuItem.id}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="text-xs font-bold px-1.5 py-0.5 rounded-md"
                      style={{ backgroundColor: '#8B2626', color: '#fff' }}
                    >
                      x{item.quantity}
                    </span>
                    <span className="text-sm" style={{ color: '#2D1B1B' }}>
                      {item.menuItem.name}
                    </span>
                  </div>
                  <span
                    className="text-sm font-semibold"
                    style={{ color: '#8B2626' }}
                  >
                    {formatCurrency(item.menuItem.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div
                className="flex items-center justify-between pt-2 mt-1"
                style={{ borderTop: '1px dashed #D99B7F' }}
              >
                <span className="font-bold text-sm" style={{ color: '#2D1B1B' }}>
                  Total
                </span>
                <span className="font-bold text-base" style={{ color: '#8B2626' }}>
                  {formatCurrency(totalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Customer name */}
          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: '#8B2626' }}
            >
              Nama Pemesan
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <User size={16} style={{ color: '#D99B7F' }} />
              </span>
              <input
                ref={nameRef}
                type="text"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  setNameError('');
                }}
                placeholder="Nama pelanggan..."
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none"
                style={{
                  backgroundColor: '#FFECCB',
                  border: `1.5px solid ${nameError ? '#DC2626' : '#E8D5B0'}`,
                  color: '#2D1B1B',
                }}
                onFocus={(e) => {
                  if (!nameError) {
                    e.currentTarget.style.borderColor = '#8B2626';
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(139,38,38,0.12)';
                  }
                }}
                onBlur={(e) => {
                  if (!nameError) {
                    e.currentTarget.style.borderColor = '#E8D5B0';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              />
            </div>
            {nameError && (
              <p className="text-xs flex items-center gap-1" style={{ color: '#DC2626' }}>
                <AlertCircle size={12} /> {nameError}
              </p>
            )}
          </div>

          {/* Amount paid */}
          <div className="flex flex-col gap-1.5">
            <label
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: '#8B2626' }}
            >
              Uang Diberikan (Rp)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <Banknote size={16} style={{ color: '#D99B7F' }} />
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={amountPaidStr ? Number(amountPaidStr).toLocaleString('id-ID') : ''}
                onChange={(e) => handleAmountInput(e.target.value)}
                placeholder="0"
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none font-mono"
                style={{
                  backgroundColor: '#FFECCB',
                  border: `1.5px solid ${amountError ? '#DC2626' : '#E8D5B0'}`,
                  color: '#2D1B1B',
                }}
                onFocus={(e) => {
                  if (!amountError) {
                    e.currentTarget.style.borderColor = '#8B2626';
                    e.currentTarget.style.boxShadow = '0 0 0 3px rgba(139,38,38,0.12)';
                  }
                }}
                onBlur={(e) => {
                  if (!amountError) {
                    e.currentTarget.style.borderColor = '#E8D5B0';
                    e.currentTarget.style.boxShadow = 'none';
                  }
                }}
              />
            </div>

            {/* Quick amount buttons */}
            <div className="flex flex-wrap gap-2 mt-1">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => addQuick(amt)}
                  className="text-xs px-2.5 py-1.5 rounded-lg font-medium transition-colors"
                  style={{
                    backgroundColor: '#FFECCB',
                    border: '1px solid #E8D5B0',
                    color: '#8B2626',
                  }}
                >
                  +{formatCurrency(amt)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAmountPaidStr(String(totalAmount))}
                className="text-xs px-2.5 py-1.5 rounded-lg font-medium transition-colors"
                style={{
                  backgroundColor: '#8B2626',
                  color: '#fff',
                }}
              >
                Pas
              </button>
            </div>

            {amountError && (
              <p className="text-xs flex items-center gap-1" style={{ color: '#DC2626' }}>
                <AlertCircle size={12} /> {amountError}
              </p>
            )}
          </div>

          {/* Change display */}
          {amountPaid > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="rounded-2xl p-4"
              style={{
                backgroundColor: isEnough ? '#DCFCE7' : '#FEE2E2',
                border: `1.5px solid ${isEnough ? '#86EFAC' : '#FCA5A5'}`,
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-sm font-semibold"
                  style={{ color: isEnough ? '#166534' : '#991B1B' }}
                >
                  {isEnough ? 'Kembalian' : 'Kekurangan'}
                </span>
                <span
                  className="text-lg font-bold font-mono"
                  style={{ color: isEnough ? '#16A34A' : '#DC2626' }}
                >
                  {isEnough
                    ? formatCurrency(change)
                    : formatCurrency(totalAmount - amountPaid)}
                </span>
              </div>
            </motion.div>
          )}
        </div>

        {/* Footer buttons */}
        <div
          className="px-6 py-4 flex gap-3"
          style={{ borderTop: '1px solid #E8D5B0' }}
        >
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl flex items-center justify-center gap-2 font-semibold text-sm transition-colors"
            style={{
              backgroundColor: '#FFECCB',
              color: '#8B2626',
              border: '1.5px solid #E8D5B0',
            }}
          >
            <ArrowLeft size={16} />
            Kembali
          </button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleConfirm}
            className="flex-1 py-3 rounded-xl flex items-center justify-center gap-2 font-semibold text-sm"
            style={{
              background: 'linear-gradient(135deg, #8B2626, #A83030)',
              color: '#fff',
              boxShadow: '0 4px 15px rgba(139,38,38,0.3)',
            }}
          >
            <CheckCircle2 size={16} />
            Selesaikan
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}

