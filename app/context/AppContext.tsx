'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from 'react';
import { Order, OrderItem } from '../lib/types';
import {
  getAuth,
  saveAuth,
  clearAuth,
  getOrders,
  saveOrder,
  generateOrderId,
  getTodayString,
} from '../lib/storage';

type View = 'login' | 'cashier' | 'recap';

type AppContextValue = {
  view: View;
  isLoggedIn: boolean;
  username: string;
  login: (username: string) => void;
  logout: () => void;
  setView: (v: View) => void;
  orders: Order[];
  addOrder: (items: OrderItem[], customerName: string, amountPaid: number) => Order;
};

function getInitialState(): {
  isLoggedIn: boolean;
  username: string;
  view: View;
  orders: Order[];
} {
  // This runs only on client (AppContext is a Client Component)
  if (typeof window === 'undefined') {
    return { isLoggedIn: false, username: '', view: 'login', orders: [] };
  }
  const auth = getAuth();
  const orders = getOrders();
  if (auth?.loggedIn) {
    return { isLoggedIn: true, username: auth.username, view: 'cashier', orders };
  }
  return { isLoggedIn: false, username: '', view: 'login', orders };
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state] = useState(getInitialState);
  const [view, setView] = useState<View>(state.view);
  const [isLoggedIn, setIsLoggedIn] = useState(state.isLoggedIn);
  const [username, setUsername] = useState(state.username);
  const [orders, setOrders] = useState<Order[]>(state.orders);

  const login = useCallback((uname: string) => {
    saveAuth(uname);
    setIsLoggedIn(true);
    setUsername(uname);
    setView('cashier');
  }, []);

  const logout = useCallback(() => {
    clearAuth();
    setIsLoggedIn(false);
    setUsername('');
    setView('login');
  }, []);

  const addOrder = useCallback(
    (items: OrderItem[], customerName: string, amountPaid: number): Order => {
      const totalAmount = items.reduce(
        (sum, i) => sum + i.menuItem.price * i.quantity,
        0
      );
      const change = amountPaid - totalAmount;
      const now = new Date();
      const order: Order = {
        id: generateOrderId(),
        items,
        customerName,
        totalAmount,
        amountPaid,
        change,
        status: 'completed',
        createdAt: now.toISOString(),
        date: getTodayString(),
      };
      saveOrder(order);
      setOrders((prev) => [...prev, order]);
      return order;
    },
    []
  );

  return (
    <AppContext.Provider
      value={{ view, isLoggedIn, username, login, logout, setView, orders, addOrder }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
