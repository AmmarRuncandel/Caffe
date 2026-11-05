'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Lock, LogIn, Eye, EyeOff, Coffee, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CREDENTIALS } from '../lib/constants';
import LiveClock from './LiveClock';

export default function LoginScreen() {
  const { login } = useApp();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simulate small network delay for feel
    await new Promise((r) => setTimeout(r, 600));

    if (
      username.trim() === CREDENTIALS.username &&
      password === CREDENTIALS.password
    ) {
      login(username.trim());
    } else {
      setError('Username atau password salah. Silakan coba lagi.');
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
      style={{ backgroundColor: '#FFECCB' }}
    >
      {/* Background pattern */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 20% 50%, #8B2626 1px, transparent 1px),
                            radial-gradient(circle at 80% 20%, #D99B7F 1px, transparent 1px),
                            radial-gradient(circle at 50% 80%, #8B2626 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Top clock bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="absolute top-6 right-6"
      >
        <LiveClock />
      </motion.div>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm mx-4"
      >
        <div
          className="rounded-3xl shadow-2xl overflow-hidden"
          style={{
            backgroundColor: '#FFF8EE',
            border: '1px solid #E8D5B0',
          }}
        >
          {/* Header */}
          <div
            className="px-8 pt-10 pb-8 flex flex-col items-center gap-3"
            style={{
              background: 'linear-gradient(135deg, #8B2626 0%, #A83030 100%)',
            }}
          >
            <motion.div
              initial={{ rotate: -10, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
              style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}
            >
              <Coffee size={32} color="#FFECCB" />
            </motion.div>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                Caffe POS
              </h1>
              <p className="text-sm mt-1" style={{ color: '#D99B7F' }}>
                Sistem Kasir Digital
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="px-8 py-8">
            <p className="text-sm font-medium mb-6" style={{ color: '#7A5C5C' }}>
              Masuk dengan akun kasir Anda
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {/* Username */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="username"
                  className="text-xs font-semibold uppercase tracking-widest"
                  style={{ color: '#8B2626' }}
                >
                  Username
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <User size={16} style={{ color: '#D99B7F' }} />
                  </span>
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan username"
                    autoComplete="username"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm outline-none transition-all focus:ring-2"
                    style={{
                      backgroundColor: '#FFECCB',
                      border: '1.5px solid #E8D5B0',
                      color: '#2D1B1B',
                      /* ring color via focus */
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#8B2626';
                      e.currentTarget.style.boxShadow = '0 0 0 3px rgba(139,38,38,0.12)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#E8D5B0';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="password"
                  className="text-xs font-semibold uppercase tracking-widest"
                  style={{ color: '#8B2626' }}
                >
                  Password
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <Lock size={16} style={{ color: '#D99B7F' }} />
                  </span>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    autoComplete="current-password"
                    required
                    className="w-full pl-10 pr-11 py-3 rounded-xl text-sm outline-none transition-all"
                    style={{
                      backgroundColor: '#FFECCB',
                      border: '1.5px solid #E8D5B0',
                      color: '#2D1B1B',
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.borderColor = '#8B2626';
                      e.currentTarget.style.boxShadow = '0 0 0 3px rgba(139,38,38,0.12)';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.borderColor = '#E8D5B0';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded"
                    tabIndex={-1}
                    style={{ color: '#D99B7F' }}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm"
                  style={{ backgroundColor: '#FEE2E2', color: '#991B1B' }}
                >
                  <AlertCircle size={15} className="flex-shrink-0" />
                  <span>{error}</span>
                </motion.div>
              )}

              {/* Submit */}
              <motion.button
                type="submit"
                disabled={loading}
                whileTap={{ scale: 0.97 }}
                className="mt-2 w-full py-3.5 rounded-xl flex items-center justify-center gap-2.5 font-semibold text-sm transition-opacity"
                style={{
                  background: loading
                    ? '#C47070'
                    : 'linear-gradient(135deg, #8B2626 0%, #A83030 100%)',
                  color: '#fff',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 15px rgba(139,38,38,0.3)',
                }}
              >
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                  />
                ) : (
                  <>
                    <LogIn size={17} />
                    Masuk
                  </>
                )}
              </motion.button>
            </form>

            <p className="text-center text-xs mt-6" style={{ color: '#B08080' }}>
              Hanya akun kasir / admin yang diizinkan masuk
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

