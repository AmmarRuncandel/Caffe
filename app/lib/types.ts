// Types for the Caffe POS system

export type MenuItem = {
  id: string;
  name: string;
  price: number;
};

export type OrderItem = {
  menuItem: MenuItem;
  quantity: number;
};

export type OrderStatus = 'pending' | 'confirmed' | 'completed';

export type Order = {
  id: string;
  items: OrderItem[];
  customerName: string;
  totalAmount: number;
  amountPaid: number;
  change: number;
  status: OrderStatus;
  createdAt: string; // ISO string
  date: string; // YYYY-MM-DD
};

