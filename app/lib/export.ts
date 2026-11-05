import { Order } from './types';

export async function exportToXlsx(
  orders: Order[],
  mode: 'daily' | 'weekly' | 'monthly',
  rangeLabel: string,
  filename: string
): Promise<void> {
  const XLSX = await import('xlsx');

  // Sort orders by date + time ascending
  const sorted = [...orders].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );

  // ── Sheet 1: Transaksi ────────────────────────────────────────────────────
  const headers = [
    'No.',
    'ID Pesanan',
    'Nama Pemesan',
    'Jenis Pesanan',
    'Qty Item',
    'Total (Rp)',
    'Uang Diberikan (Rp)',
    'Kembalian (Rp)',
    'Tanggal',
    'Waktu',
  ];

  const dataRows = sorted.map((o, i) => {
    const itemNames = o.items
      .map((it) => `${it.menuItem.name} ×${it.quantity}`)
      .join(', ');
    const totalQty = o.items.reduce((s, it) => s + it.quantity, 0);
    const dt = new Date(o.createdAt);
    const pad = (n: number) => String(n).padStart(2, '0');
    const timeStr = `${pad(dt.getHours())}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())}`;
    return [
      i + 1,
      o.id,
      o.customerName,
      itemNames,
      totalQty,
      o.totalAmount,
      o.amountPaid,
      o.change,
      o.date,
      timeStr,
    ];
  });

  // Totals row
  const totalsRow = [
    '',
    '',
    '',
    'TOTAL',
    sorted.reduce((s, o) => s + o.items.reduce((si, it) => si + it.quantity, 0), 0),
    sorted.reduce((s, o) => s + o.totalAmount, 0),
    sorted.reduce((s, o) => s + o.amountPaid, 0),
    sorted.reduce((s, o) => s + o.change, 0),
    '',
    '',
  ];

  const wsData = [headers, ...dataRows, totalsRow];
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Column widths
  ws['!cols'] = [
    { wch: 5 },   // No.
    { wch: 26 },  // ID
    { wch: 22 },  // Nama
    { wch: 32 },  // Jenis
    { wch: 10 },  // Qty
    { wch: 18 },  // Total
    { wch: 20 },  // Bayar
    { wch: 18 },  // Kembalian
    { wch: 13 },  // Tanggal
    { wch: 10 },  // Waktu
  ];

  // Row heights: header taller
  ws['!rows'] = [{ hpx: 22 }];

  // Freeze top row
  ws['!freeze'] = { xSplit: 0, ySplit: 1, topLeftCell: 'A2', activePane: 'bottomLeft' };

  const wb = XLSX.utils.book_new();
  const sheetName =
    mode === 'daily' ? 'Harian' : mode === 'weekly' ? 'Mingguan' : 'Bulanan';
  XLSX.utils.book_append_sheet(wb, ws, `Transaksi ${sheetName}`);

  // ── Sheet 2: Ringkasan ────────────────────────────────────────────────────
  const totalRevenue = sorted.reduce((s, o) => s + o.totalAmount, 0);
  const totalOrders = sorted.length;
  const uniqueCustomers = new Set(sorted.map((o) => o.customerName)).size;
  const avgOrder = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  // Per-menu breakdown
  const menuBreakdown: Record<string, { count: number; revenue: number }> = {};
  for (const o of sorted) {
    for (const it of o.items) {
      const key = it.menuItem.name;
      if (!menuBreakdown[key]) menuBreakdown[key] = { count: 0, revenue: 0 };
      menuBreakdown[key].count += it.quantity;
      menuBreakdown[key].revenue += it.menuItem.price * it.quantity;
    }
  }

  const summaryData: (string | number)[][] = [
    [`REKAP ${sheetName.toUpperCase()} — ${rangeLabel}`],
    [''],
    ['INFORMASI UMUM', ''],
    ['Periode', rangeLabel],
    ['Jenis Rekap', sheetName],
    ['Total Transaksi', totalOrders],
    ['Total Pelanggan Unik', uniqueCustomers],
    ['Total Pendapatan', totalRevenue],
    ['Rata-rata per Transaksi', avgOrder],
    [''],
    ['BREAKDOWN PER MENU', '', ''],
    ['Nama Menu', 'Jumlah Terjual', 'Total Pendapatan (Rp)'],
    ...Object.entries(menuBreakdown).map(([name, v]) => [name, v.count, v.revenue]),
  ];

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  wsSummary['!cols'] = [{ wch: 28 }, { wch: 20 }, { wch: 24 }];
  wsSummary['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 2 } }];

  XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan');

  XLSX.writeFile(wb, `${filename}.xlsx`);
}
