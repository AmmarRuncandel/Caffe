import { Order } from './types';
import { formatCurrency } from './storage';

// Generate XLSX using raw OOXML (no external build needed beyond xlsx library)
export async function exportToXlsx(
  orders: Order[],
  title: string,
  filename: string
): Promise<void> {
  // Dynamically import xlsx to keep the client bundle smaller
  const XLSX = await import('xlsx');

  const headers = [
    'ID Pesanan',
    'Nama Pemesan',
    'Jenis Pesanan',
    'Total',
    'Uang Diberikan',
    'Kembalian',
    'Tanggal',
    'Waktu',
  ];

  const rows = orders.map((o) => {
    const itemNames = o.items
      .map((i) => `${i.menuItem.name} x${i.quantity}`)
      .join(', ');
    const dt = new Date(o.createdAt);
    const timeStr = dt.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    return [
      o.id,
      o.customerName,
      itemNames,
      o.totalAmount,
      o.amountPaid,
      o.change,
      o.date,
      timeStr,
    ];
  });

  const worksheetData = [headers, ...rows];
  const ws = XLSX.utils.aoa_to_sheet(worksheetData);

  // Column widths
  ws['!cols'] = [
    { wch: 24 },
    { wch: 20 },
    { wch: 30 },
    { wch: 14 },
    { wch: 16 },
    { wch: 14 },
    { wch: 12 },
    { wch: 10 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, title);

  // Summary sheet
  const totalRevenue = orders.reduce((s, o) => s + o.totalAmount, 0);
  const totalOrders = orders.length;
  const summaryData = [
    ['Ringkasan', ''],
    ['Total Pesanan', totalOrders],
    ['Total Pendapatan', formatCurrency(totalRevenue)],
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  wsSummary['!cols'] = [{ wch: 20 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan');

  XLSX.writeFile(wb, `${filename}.xlsx`);
}

