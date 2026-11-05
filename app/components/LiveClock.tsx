'use client';

import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export default function LiveClock() {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');
  const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const dateStr = `${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;

  return (
    <div className="flex items-center gap-2 select-none" suppressHydrationWarning>
      <Clock size={14} className="flex-shrink-0" style={{ color: '#8B2626' }} />
      <div className="flex flex-col leading-tight" suppressHydrationWarning>
        <span
          suppressHydrationWarning
          style={{
            color: '#8B2626',
            fontFamily: 'monospace',
            fontWeight: 600,
            fontSize: '1rem',
            letterSpacing: '0.08em',
          }}
        >
          {timeStr}
        </span>
        <span suppressHydrationWarning style={{ color: '#7A5C5C', fontSize: '0.75rem' }}>
          {dateStr}
        </span>
      </div>
    </div>
  );
}
