# Caffe POS — Database Schema & Migration Guide

Dokumentasi skema database PostgreSQL untuk sistem kasir **Caffe POS**. Skema ini dirancang untuk kompatibilitas penuh dengan layanan PostgreSQL modern seperti **Supabase**, **Railway**, **Vercel Postgres**, **Neon**, maupun instance PostgreSQL lokal / Docker (versi 13 ke atas).

---

## 1. Daftar File Migrasi

Eksekusi file-file SQL ini secara berurutan:

| File | Deskripsi Singkat |
| :--- | :--- |
| `001_create_users_table.sql` | Membuat tabel akun pengguna (`users`) untuk autentikasi kasir & admin serta menambahkan user default `kasir`. |
| `002_create_menu_items_table.sql` | Membuat tabel katalog menu (`menu_items`) beserta harga satuan dalam IDR dan seed data awal (`Americano` & `Kopi Susu`). |
| `003_create_orders_table.sql` | Membuat tabel transaksi penjualan (`orders`) yang mencatat nama pemesan, total tagihan, nominal bayar, kembalian, dan tanggal rekap. |
| `004_create_order_items_table.sql` | Membuat tabel rincian transaksi (`order_items`) dengan foreign key ke `orders` dan `menu_items`, serta snapshot harga satuan historis. |

---

## 2. Diagram Relasi Entitas (ERD)

```mermaid
erDiagram
    users ||--o{ orders : "processes (user_id)"
    orders ||--|{ order_items : "contains (order_id)"
    menu_items ||--o{ order_items : "referenced by (menu_item_id)"

    users {
        uuid id PK
        varchar username UK
        varchar password_hash
        varchar full_name
        varchar role
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
    }

    menu_items {
        uuid id PK
        varchar code UK
        varchar name
        bigint price
        varchar category
        text description
        text image_url
        boolean is_available
        timestamptz created_at
        timestamptz updated_at
    }

    orders {
        uuid id PK
        varchar order_number UK
        uuid user_id FK
        varchar customer_name
        bigint total_amount
        bigint amount_paid
        bigint change
        varchar status
        date order_date
        text notes
        timestamptz created_at
        timestamptz updated_at
    }

    order_items {
        uuid id PK
        uuid order_id FK
        uuid menu_item_id FK
        integer quantity
        bigint unit_price
        bigint subtotal
        text notes
        timestamptz created_at
    }
```

---

## 3. Dokumentasi Kolom Tabel Lengkap

### 3.1. Tabel `users`
Menyimpan kredensial dan hak akses kasir / admin cafe.

| Nama Kolom | Tipe Data | Nullable | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | Primary Key unik tiap akun kasir. |
| `username` | `VARCHAR(50)` | **NO** | - | Username login unik (e.g. `kasir`). |
| `password_hash` | `VARCHAR(255)` | **NO** | - | Hash sandi akun (menggunakan bcrypt / argon2). |
| `full_name` | `VARCHAR(100)` | YES | `NULL` | Nama lengkap kasir/staf (e.g. `Kasir Utama`). |
| `role` | `VARCHAR(20)` | **NO** | `'cashier'` | Role sistem (`cashier`, `admin`, `manager`). |
| `is_active` | `BOOLEAN` | **NO** | `true` | Status aktif akun pengguna. |
| `created_at` | `TIMESTAMPTZ` | **NO** | `CURRENT_TIMESTAMP` | Waktu akun dibuat (dengan timezone). |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `CURRENT_TIMESTAMP` | Waktu akun terakhir diperbarui. |

**Indexes**:
- `idx_users_username` pada `(username)`
- `idx_users_role` pada `(role)`
- `idx_users_is_active` pada `(is_active)`

---

### 3.2. Tabel `menu_items`
Menyimpan katalog minuman dan makanan yang dijual di cafe.

| Nama Kolom | Tipe Data | Nullable | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | Primary Key unik tiap produk. |
| `code` | `VARCHAR(50)` | YES | `NULL` | Kode/slug produk unik (e.g. `americano`, `kopi-susu`). |
| `name` | `VARCHAR(100)` | **NO** | - | Nama tampilan menu (e.g. `Americano`, `Kopi Susu`). |
| `price` | `BIGINT` | **NO** | - | Harga jual satuan dalam Rupiah (`CHECK (price >= 0)`). |
| `category` | `VARCHAR(50)` | **NO** | `'coffee'` | Kategori produk (`coffee`, `non-coffee`, `food`, dll). |
| `description` | `TEXT` | YES | `NULL` | Deskripsi menu atau bahan-bahan. |
| `image_url` | `TEXT` | YES | `NULL` | URL/Path gambar ilustrasi menu. |
| `is_available` | `BOOLEAN` | **NO** | `true` | Ketersediaan stok menu untuk dipesan. |
| `created_at` | `TIMESTAMPTZ` | **NO** | `CURRENT_TIMESTAMP` | Waktu menu didaftarkan. |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `CURRENT_TIMESTAMP` | Waktu informasi menu terakhir diubah. |

**Indexes**:
- `idx_menu_items_name` pada `(name)`
- `idx_menu_items_code` pada `(code)`
- `idx_menu_items_category` pada `(category)`
- `idx_menu_items_is_available` pada `(is_available)`

---

### 3.3. Tabel `orders`
Menyimpan transaksi pesanan pelanggan, ringkasan pembayaran, dan tanggal transaksi.

| Nama Kolom | Tipe Data | Nullable | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | Primary Key transaksi (UUID internal). |
| `order_number` | `VARCHAR(50)` | **NO** | - | Kode nota transaksi POS unik (e.g. `ORD-20241105-123456`). |
| `user_id` | `UUID` | YES | `NULL` | FK ke `users.id` kasir yang memproses transaksi. |
| `customer_name` | `VARCHAR(100)` | **NO** | - | Nama pemesan / pelanggan cafe. |
| `total_amount` | `BIGINT` | **NO** | - | Total biaya belanja dalam Rupiah (`CHECK (total_amount >= 0)`). |
| `amount_paid` | `BIGINT` | **NO** | - | Uang tunai yang diserahkan pelanggan (`CHECK (amount_paid >= 0)`). |
| `change` | `BIGINT` | **NO** | `0` | Uang kembalian yang diberikan (`CHECK (change >= 0)`). |
| `status` | `VARCHAR(20)` | **NO** | `'completed'` | Status pesanan: `pending`, `confirmed`, `completed`, `cancelled`. |
| `order_date` | `DATE` | **NO** | `CURRENT_DATE` | Tanggal kalender (`YYYY-MM-DD`) untuk partisi & agregasi rekap. |
| `notes` | `TEXT` | YES | `NULL` | Catatan tambahan transaksi. |
| `created_at` | `TIMESTAMPTZ` | **NO** | `CURRENT_TIMESTAMP` | Waktu transaksi dibuat lengkap dengan jam & zona waktu. |
| `updated_at` | `TIMESTAMPTZ` | **NO** | `CURRENT_TIMESTAMP` | Waktu transaksi terakhir diperbarui. |

**Foreign Keys & Constraints**:
- `user_id` -> `users(id) ON DELETE SET NULL`
- `status IN ('pending', 'confirmed', 'completed', 'cancelled')`

**Indexes**:
- `idx_orders_order_date` pada `(order_date)` — **Kunci kecepatan query rekap harian/mingguan/bulanan**
- `idx_orders_user_id` pada `(user_id)`
- `idx_orders_order_number` pada `(order_number)`
- `idx_orders_status` pada `(status)`
- `idx_orders_created_at` pada `(created_at DESC)`
- `idx_orders_date_status` pada `(order_date, status)`

---

### 3.4. Tabel `order_items`
Rincian setiap item menu yang dipesan dalam sebuah transaksi.

| Nama Kolom | Tipe Data | Nullable | Default | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `UUID` | **NO** | `gen_random_uuid()` | Primary Key unik tiap rincian baris pesanan. |
| `order_id` | `UUID` | **NO** | - | FK ke `orders.id`. Terhapus otomatis jika order dihapus (`CASCADE`). |
| `menu_item_id` | `UUID` | **NO** | - | FK ke `menu_items.id`. Mencegah penghapusan menu historis (`RESTRICT`). |
| `quantity` | `INTEGER` | **NO** | - | Jumlah item yang dipesan (`CHECK (quantity > 0)`). |
| `unit_price` | `BIGINT` | **NO** | - | Snapshot harga satuan saat checkout dalam Rupiah. |
| `subtotal` | `BIGINT` | **NO** | - | Total harga baris (`quantity * unit_price`). |
| `notes` | `TEXT` | YES | `NULL` | Kustomisasi pesanan (e.g. `less ice`, `extra espresso`). |
| `created_at` | `TIMESTAMPTZ` | **NO** | `CURRENT_TIMESTAMP` | Waktu item didaftarkan. |

**Foreign Keys & Constraints**:
- `order_id` -> `orders(id) ON DELETE CASCADE`
- `menu_item_id` -> `menu_items(id) ON DELETE RESTRICT`

**Indexes**:
- `idx_order_items_order_id` pada `(order_id)`
- `idx_order_items_menu_item_id` pada `(menu_item_id)`
- `idx_order_items_order_menu` pada `(order_id, menu_item_id)`

---

## 4. Konvensi Penamaan Variabel (DB vs TypeScript)

Semua nama kolom di database menggunakan konvensi **`snake_case`**, yang dipetakan secara terstruktur ke tipe model TypeScript frontend yang menggunakan **`camelCase`**:

| PostgreSQL (`snake_case`) | TypeScript Type / Property (`camelCase`) | Tipe di TypeScript | Keterangan |
| :--- | :--- | :--- | :--- |
| **`menu_items`** | `MenuItem` | `object` | Model menu |
| `id` | `id` | `string` | UUID produk |
| `name` | `name` | `string` | Nama produk |
| `price` | `price` | `number` | Harga produk (Rp) |
| **`orders`** | `Order` | `object` | Model transaksi order |
| `id` | `id` (atau internal DB uuid) | `string` | UUID transaksi |
| `order_number` | `id` (e.g. `ORD-20241105-001`) | `string` | ID Nota kasir |
| `customer_name` | `customerName` | `string` | Nama pembeli |
| `total_amount` | `totalAmount` | `number` | Total bayar (Rp) |
| `amount_paid` | `amountPaid` | `number` | Uang diterima (Rp) |
| `change` | `change` | `number` | Uang kembalian (Rp) |
| `status` | `status` | `'pending' \| 'confirmed' \| 'completed'` | Status pesanan |
| `order_date` | `date` | `string` (`YYYY-MM-DD`) | Tanggal pesanan |
| `created_at` | `createdAt` | `string` (ISO 8601) | Waktu ISO timestamp |
| **`order_items`** | `OrderItem` | `object` | Model item pesanan |
| `order_id` | - | `string` | Relasi ke Order |
| `menu_item_id` | `menuItem.id` | `string` | Relasi ke MenuItem |
| `unit_price` | `menuItem.price` | `number` | Harga satuan snapshot |
| `quantity` | `quantity` | `number` | Jumlah qty item |
| `subtotal` | (`quantity * menuItem.price`) | `number` | Subtotal item |

---

## 5. Rekomendasi Endpoint API Backend

Berikut rancangan RESTful API untuk pengembang backend (menggunakan Next.js Route Handlers `/app/api/...`, Express, NestJS, atau FastAPI):

### 5.1. Autentikasi Kasir (`/api/auth`)

#### `POST /api/auth/login`
- **Tujuan**: Memverifikasi kredensial kasir dan mengembalikan JWT / sesi cookie.
- **Request Body**:
  ```json
  {
    "username": "kasir",
    "password": "caffe2024"
  }
  ```
- **Response `200 OK`**:
  ```json
  {
    "success": true,
    "user": {
      "id": "7f8e32c4-8588-4e89-a2e6-a0b8098c4d21",
      "username": "kasir",
      "fullName": "Kasir Utama",
      "role": "cashier"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
  }
  ```

#### `POST /api/auth/logout`
- **Tujuan**: Menghapus session cookie / blacklist token.

#### `GET /api/auth/me`
- **Tujuan**: Mendapatkan identitas user kasir yang sedang aktif.

---

### 5.2. Katalog Menu (`/api/menu-items`)

#### `GET /api/menu-items`
- **Tujuan**: Mengambil daftar menu aktif untuk ditampilkan di tampilan kasir (`CashierView`).
- **Response `200 OK`**:
  ```json
  [
    {
      "id": "a0000000-0000-0000-0000-000000000001",
      "name": "Americano",
      "price": 8000,
      "category": "coffee",
      "isAvailable": true
    },
    {
      "id": "a0000000-0000-0000-0000-000000000002",
      "name": "Kopi Susu",
      "price": 10000,
      "category": "coffee",
      "isAvailable": true
    }
  ]
  ```

#### `POST /api/menu-items` *(Admin Only)*
- **Tujuan**: Menambahkan item menu baru.

---

### 5.3. Transaksi Pesanan (`/api/orders`)

#### `POST /api/orders`
- **Tujuan**: Membuat transaksi baru beserta seluruh rincian item (dijalankan dalam PostgreSQL transaction).
- **Request Body**:
  ```json
  {
    "orderNumber": "ORD-20241105-891024",
    "customerName": "Budi Santoso",
    "totalAmount": 26000,
    "amountPaid": 30000,
    "change": 4000,
    "status": "completed",
    "notes": null,
    "items": [
      {
        "menuItemId": "a0000000-0000-0000-0000-000000000001",
        "quantity": 2,
        "unitPrice": 8000,
        "subtotal": 16000
      },
      {
        "menuItemId": "a0000000-0000-0000-0000-000000000002",
        "quantity": 1,
        "unitPrice": 10000,
        "subtotal": 10000
      }
    ]
  }
  ```
- **Response `201 Created`**:
  ```json
  {
    "success": true,
    "orderId": "d5b1f604-5e92-416b-9c3a-23d85f269a91",
    "orderNumber": "ORD-20241105-891024",
    "createdAt": "2024-11-05T09:30:00.000Z"
  }
  ```

#### `GET /api/orders`
- **Query Params**: `?date=YYYY-MM-DD&status=completed&limit=50&page=1`
- **Tujuan**: Mengambil daftar pesanan dengan filter tanggal.

#### `GET /api/orders/:id`
- **Tujuan**: Mengambil detail satu pesanan lengkap dengan daftar item.

---

### 5.4. Laporan Rekapitulasi (`/api/recap`)

#### `GET /api/recap/daily?date=YYYY-MM-DD`
- **Tujuan**: Menyediakan data rekap harian (total penjualan, nominal pendapatan, jumlah pelanggan unik, dan list order).
- **Response `200 OK`**:
  ```json
  {
    "date": "2024-11-05",
    "totalOrders": 18,
    "totalRevenue": 245000,
    "totalCustomers": 15,
    "orders": [ ... ]
  }
  ```

#### `GET /api/recap/weekly?year=YYYY&week=WW`
- **Tujuan**: Menyediakan agregasi penjualan mingguan sesuai standar ISO week number.

#### `GET /api/recap/monthly?year=YYYY&month=MM`
- **Tujuan**: Menyediakan agregasi penjualan bulanan untuk laporan akuntansi cafe.

---

## 6. Contoh Query SQL Operasional

### 6.1. Simpan Transaksi Baru dengan Atomic Transaction
```sql
BEGIN;

-- 1. Insert ke tabel orders
INSERT INTO orders (
    order_number,
    user_id,
    customer_name,
    total_amount,
    amount_paid,
    change,
    status,
    order_date,
    created_at
)
VALUES (
    'ORD-20241105-891024',
    (SELECT id FROM users WHERE username = 'kasir' LIMIT 1),
    'Budi Santoso',
    26000,
    30000,
    4000,
    'completed',
    CURRENT_DATE,
    CURRENT_TIMESTAMP
)
RETURNING id;
-- Misalkan ID yang di-return adalah: 'd5b1f604-5e92-416b-9c3a-23d85f269a91'

-- 2. Insert item-item pesanan ke tabel order_items
INSERT INTO order_items (
    order_id,
    menu_item_id,
    quantity,
    unit_price,
    subtotal,
    notes
)
VALUES
    ('d5b1f604-5e92-416b-9c3a-23d85f269a91', 'a0000000-0000-0000-0000-000000000001', 2, 8000, 16000, NULL),
    ('d5b1f604-5e92-416b-9c3a-23d85f269a91', 'a0000000-0000-0000-0000-000000000002', 1, 10000, 10000, 'Less ice');

COMMIT;
```

---

### 6.2. Query Rekap Harian (Statistik + Daftar Pesanan)
```sql
-- Ringkasan statistik harian
SELECT 
    COUNT(id) AS total_orders,
    COALESCE(SUM(total_amount), 0) AS total_revenue,
    COUNT(DISTINCT customer_name) AS unique_customers
FROM orders
WHERE order_date = '2024-11-05' AND status = 'completed';

-- Daftar pesanan harian beserta rincian item (JSON Aggregated)
SELECT 
    o.id,
    o.order_number,
    o.customer_name,
    o.total_amount,
    o.amount_paid,
    o.change,
    o.status,
    o.order_date,
    o.created_at,
    COALESCE(
        json_agg(
            json_build_object(
                'menuItem', json_build_object(
                    'id', m.id,
                    'code', m.code,
                    'name', m.name,
                    'price', oi.unit_price
                ),
                'quantity', oi.quantity,
                'subtotal', oi.subtotal,
                'notes', oi.notes
            )
        ) FILTER (WHERE oi.id IS NOT NULL),
        '[]'
    ) AS items
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
LEFT JOIN menu_items m ON oi.menu_item_id = m.id
WHERE o.order_date = '2024-11-05'
GROUP BY o.id
ORDER BY o.created_at DESC;
```

---

### 6.3. Query Rekap Mingguan & Bulanan
```sql
-- Rekap Mingguan berdasarkan rentang tanggal
SELECT 
    COUNT(id) AS total_orders,
    COALESCE(SUM(total_amount), 0) AS total_revenue,
    COUNT(DISTINCT customer_name) AS unique_customers
FROM orders
WHERE order_date BETWEEN '2024-11-03' AND '2024-11-09'
  AND status = 'completed';

-- Rekap Bulanan berdasarkan Tahun & Bulan
SELECT 
    COUNT(id) AS total_orders,
    COALESCE(SUM(total_amount), 0) AS total_revenue,
    COUNT(DISTINCT customer_name) AS unique_customers
FROM orders
WHERE EXTRACT(YEAR FROM order_date) = 2024
  AND EXTRACT(MONTH FROM order_date) = 11
  AND status = 'completed';
```

---

## 7. Panduan Migrasi dari localStorage ke Database

Saat ini, file [`app/lib/storage.ts`](file:///d:/Work-Collage/Caffe/app/lib/storage.ts) menyimpan seluruh status sesi dan data pesanan di memori browser `localStorage`. Berikut langkah-langkah mengganti fungsi-fungsi tersebut:

### 7.1. Fungsi yang Harus Diganti di `app/lib/storage.ts`

| Fungsi di `storage.ts` | Mekanisme Saat Ini | Pengganti Berbasis Database / API |
| :--- | :--- | :--- |
| `saveAuth(username)` | `localStorage.setItem('caffe_auth', ...)` | Panggil `fetch('/api/auth/login')`. Token disimpan di HttpOnly Cookie. |
| `getAuth()` | `localStorage.getItem('caffe_auth')` | Panggil `fetch('/api/auth/me')` atau baca context server session. |
| `clearAuth()` | `localStorage.removeItem('caffe_auth')` | Panggil `fetch('/api/auth/logout')` untuk menghapus token sesi. |
| `getOrders()` | Membaca array JSON dari `caffe_orders` | Panggil `fetch('/api/orders')` ke endpoint PostgreSQL. |
| `saveOrder(order)` | `localStorage.setItem('caffe_orders', ...)` | Panggil `fetch('/api/orders', { method: 'POST', body: JSON.stringify(order) })`. |
| `getOrdersByDate(date)` | JS `.filter()` pada array localStorage | Panggil `fetch('/api/recap/daily?date=' + date)`. |
| `getOrdersByWeek(year, week)` | Menghitung nomor minggu di browser | Panggil `fetch('/api/recap/weekly?year=' + year + '&week=' + week)`. |
| `getOrdersByMonth(year, month)` | JS `.filter()` tahun & bulan | Panggil `fetch('/api/recap/monthly?year=' + year + '&month=' + month)`. |

---

### 7.2. Script Migrasi Data Otomatis dari localStorage ke API

Sediakan skrip one-off atau panggil fungsi ini pada inisialisasi aplikasi untuk memindahkan pesanan lama yang tersimpan di browser kasir ke server:

```typescript
// Script utilitas untuk migrasi data yang tersimpan di localStorage ke PostgreSQL
export async function migrateLocalStorageToDatabase(): Promise<{ success: boolean; migratedCount: number }> {
  if (typeof window === 'undefined') return { success: false, migratedCount: 0 };

  const raw = localStorage.getItem('caffe_orders');
  if (!raw) return { success: true, migratedCount: 0 };

  try {
    const localOrders: Order[] = JSON.parse(raw);
    if (!Array.isArray(localOrders) || localOrders.length === 0) {
      return { success: true, migratedCount: 0 };
    }

    // Kirim seluruh pesanan yang belum tersinkronisasi ke API batch
    const response = await fetch('/api/orders/bulk-migrate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orders: localOrders }),
    });

    if (response.ok) {
      // Buat backup sebelum menghapus localStorage
      localStorage.setItem('caffe_orders_backup', raw);
      localStorage.removeItem('caffe_orders');
      console.log(`Berhasil memigrasikan ${localOrders.length} pesanan ke PostgreSQL.`);
      return { success: true, migratedCount: localOrders.length };
    } else {
      console.error('Gagal memigrasikan pesanan:', await response.text());
      return { success: false, migratedCount: 0 };
    }
  } catch (err) {
    console.error('Error saat proses migrasi database:', err);
    return { success: false, migratedCount: 0 };
  }
}
```

---

## 8. Menjalankan Migrasi di Berbagai Platform

### Supabase
1. Masuk ke **Supabase Dashboard** > pilih proyek Anda.
2. Buka menu **SQL Editor** pada navigasi sebelah kiri.
3. Buka dan copy isi file `001_create_users_table.sql` hingga `004_create_order_items_table.sql`, lalu klik **Run**.

### Railway / Neon / Vercel Postgres / Docker
Jalankan file melalui CLI `psql`:

```bash
psql "$DATABASE_URL" -f Database/001_create_users_table.sql
psql "$DATABASE_URL" -f Database/002_create_menu_items_table.sql
psql "$DATABASE_URL" -f Database/003_create_orders_table.sql
psql "$DATABASE_URL" -f Database/004_create_order_items_table.sql
```
