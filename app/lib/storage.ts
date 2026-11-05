import { Order } from './types';

const ORDERS_KEY = 'caffe_orders';
const AUTH_KEY = 'caffe_auth';

// Auth
export function saveAuth(username: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(AUTH_KEY, JSON.stringify({ username, loggedIn: true }));
}

export function getAuth(): { username: string; loggedIn: boolean } | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem(AUTH_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearAuth(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_KEY);
}

// Orders
export function getOrders(): Order[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(ORDERS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Order[];
  } catch {
    return [];
  }
}

export function saveOrder(order: Order): void {
  const orders = getOrders();
  orders.push(order);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

export function getOrdersByDate(date: string): Order[] {
  return getOrders().filter((o) => o.date === date);
}

export function getOrdersByWeek(year: number, week: number): Order[] {
  return getOrders().filter((o) => {
    const d = new Date(o.date);
    const { weekNumber, weekYear } = getWeekNumber(d);
    return weekNumber === week && weekYear === year;
  });
}

export function getOrdersByMonth(year: number, month: number): Order[] {
  return getOrders().filter((o) => {
    const d = new Date(o.date);
    return d.getFullYear() === year && d.getMonth() + 1 === month;
  });
}

function getWeekNumber(d: Date): { weekNumber: number; weekYear: number } {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(
    ((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
  );
  return { weekNumber: weekNo, weekYear: date.getUTCFullYear() };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount);
}

export function generateOrderId(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `ORD-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${Date.now().toString().slice(-6)}`;
}

export function getTodayString(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

