# Standarisasi Data Flow API & Query (Frontend)

Dokumen ini berisi panduan standarisasi flow data dari API, React Query, hingga ke komponen UI. Standar ini digunakan pada project ini dan dapat diaplikasikan untuk project selanjutnya yang menggunakan arsitektur serupa (React + TypeScript + TanStack Query + TanStack Router).

## 1. Arsitektur Folder

Secara umum, flow data dibagi ke dalam beberapa layer yang masing-masing dipisahkan ke dalam folder:

- `src/types/`: Berisi interface/type definition untuk data.
- `src/lib/api/`: Berisi fungsi-fungsi `fetch` langsung ke endpoint backend.
- `src/lib/query/`: Berisi custom hooks dari `@tanstack/react-query` dan standarisasi `query keys`.
- `src/routes/` atau `src/components/`: Layer presentasi / UI yang memanggil hooks dari layer query.

---

## 2. Layer 1: Types & Interfaces (`src/types/`)

Selalu definisikan bentuk data (payload request maupun response) dalam file TypeScript terpisah agar re-usable dan *type-safe*.

**Contoh (`src/types/sasaran-types.ts`):**
```typescript
export interface Sasaran {
  id: number;
  nama: string;
  nik: string;
  created_at: string;
}

export interface SasaranDetail extends Sasaran {
  alamat: string;
  no_hp: string;
}
```

---

## 3. Layer 2: API Layer (`src/lib/api/`)

Layer ini khusus untuk melakukan HTTP request (menggunakan `fetch` atau `axios`).
Aturan utama:
1. Ambil Base URL dari environment variable.
2. Sisipkan Authorization token secara dinamis (biasanya melalui cookie atau local storage).
3. Handle query params menggunakan `URLSearchParams`.
4. Lempar (throw) error dengan pesan yang informatif jika response tidak `ok`.

**Contoh (`src/lib/api/sasaran.ts`):**
```typescript
import { cookieStorage } from "@/lib/cookie";

const BASE_URL = import.meta.env.VITE_API_URL;

export const fetchSemuaSasaran = async (params: { page: number; search?: string }) => {
  const token = cookieStorage.getToken();
  const queryParams = new URLSearchParams();
  
  queryParams.set("page", params.page.toString());
  if (params.search) queryParams.set("search", params.search);

  const res = await fetch(`${BASE_URL}/sasaran?${queryParams.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => null);
    throw new Error(error?.message ?? "Gagal mengambil data sasaran");
  }

  return res.json();
};
```

---

## 4. Layer 3: Query Layer (`src/lib/query/`)

Layer ini bertugas menghubungkan API layer dengan komponen UI menggunakan `@tanstack/react-query`.
Aturan utama:
1. Gunakan pola **Query Keys Factory** (sebuah object yang mendefinisikan array query keys) agar keys konsisten dan mudah di-invalidate.
2. Ekspor *custom hooks* (seperti `useAllSasaran`, `useCreateSasaran`) agar komponen UI tidak perlu memanggil `useQuery` secara manual berulang-ulang.

**Contoh (`src/lib/query/sasaran.ts`):**
```typescript
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchSemuaSasaran } from "@/lib/api/sasaran";

// 1. Query Keys Factory
export const sasaranKeys = {
  all: ["sasaran"] as const,
  lists: () => [...sasaranKeys.all, "list"] as const,
  list: (params: { page: number; search?: string }) => [...sasaranKeys.lists(), params] as const,
  detail: (id: number) => [...sasaranKeys.all, "detail", id] as const,
};

// 2. Custom Hook untuk Query (GET)
export const useSemuaSasaran = (params: { page: number; search: string }) => {
  return useQuery({
    queryKey: sasaranKeys.list(params),
    queryFn: () => fetchSemuaSasaran(params),
    // Opsi tambahan bisa diletakkan di sini, misal:
    // keepPreviousData: true,
  });
};

// 3. Custom Hook untuk Mutation (POST/PUT/DELETE)
// export const useTambahSasaran = () => { ... }
```

---

## 5. Layer 4: Komponen UI / Pages (`src/routes/` atau `src/components/`)

Layer ini memanggil custom hooks dari query layer. UI *wajib* menghandle 3 state dasar:
1. `isPending` (Loading) -> Gunakan komponen Skeleton.
2. `isError` -> Gunakan komponen Error Display dan sediakan opsi retry (`refetch`).
3. `Success` -> Render komponen aktual dengan data.

**Contoh (`src/routes/(authenticated)/sasaran/index.tsx`):**
```tsx
import { useSemuaSasaran } from "@/lib/query/sasaran";
import { TableSkeleton } from "@/components/organism/table-skeleton";
import { QueryErrorDisplay } from "@/components/organism/query-error-display";

export default function SasaranPage() {
  const { data, isPending, isError, error, refetch } = useSemuaSasaran({
    page: 1,
    search: "",
  });

  // 1. Handle Loading State
  if (isPending) {
    return <TableSkeleton />;
  }

  // 2. Handle Error State
  if (isError || !data) {
    return <QueryErrorDisplay error={error} onRetry={refetch} />;
  }

  // 3. Handle Success State
  return (
    <div>
      <h1 className="text-2xl font-bold">Daftar Sasaran</h1>
      {/* Tampilkan data (e.g. Table) */}
      <ul>
        {data.items.map((item) => (
          <li key={item.id}>{item.nama}</li>
        ))}
      </ul>
    </div>
  );
}
```

---

## Kesimpulan Best Practice & Standarisasi:

1. **Separation of Concerns:** Pemisahan yang jelas antara Type, Request API (fetch), Query Caching (React Query), dan UI Components.
2. **Konsistensi Query Key:** Selalu gunakan object factory (`const featureKeys = {...}`) untuk query key agar tidak ada typo saat invalidation.
3. **Penyimpanan Token:** Tidak pernah hardcode token, selalu gunakan `cookieStorage` (atau utility terkait) pada layer API.
4. **Handling Error API:** Centralize penanganan error text message (`res.ok` check) di layer API sehingga UI/Query bisa menerima `Error` instance yang bersih.
5. **Handling State UI:** Pastikan tidak pernah ada *blank screen*. Selalu *return* component Skeleton jika `isPending` dan komponen Error jika `isError`.
