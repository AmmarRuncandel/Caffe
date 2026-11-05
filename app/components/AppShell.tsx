'use client';

import { useSyncExternalStore } from 'react';
import { Coffee } from 'lucide-react';
import { useApp } from '../context/AppContext';
import LoginScreen from './LoginScreen';
import Dashboard from './Dashboard';

const emptySubscribe = () => () => {};

export default function AppShell() {
  // useSyncExternalStore ensures safe client-only mounting with zero hydration mismatch
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const { isLoggedIn } = useApp();

  // Show a branded loading splash while client hydrates
  if (!isMounted) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-4"
        style={{ backgroundColor: '#FFECCB' }}
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-md animate-pulse"
          style={{ background: 'linear-gradient(135deg, #8B2626 0%, #A83030 100%)' }}
        >
          <Coffee size={32} color="#FFECCB" />
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#8B2626] animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-2.5 h-2.5 rounded-full bg-[#8B2626] animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-2.5 h-2.5 rounded-full bg-[#8B2626] animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <LoginScreen />;
  }

  return <Dashboard />;
}
