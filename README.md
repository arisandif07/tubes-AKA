# Fitur Urutkan Transaksi Berdasarkan Nilai Penjualan (Dashboard Retail) – Perbandingan Efisiensi Insertion Sort (Iteratif) dan Merge Sort (Rekursif)

Laporan Tugas Besar mata kuliah **Analisis Kompleksitas Algoritma** ini mendokumentasikan perancangan, implementasi, serta evaluasi empiris dan teoretis terhadap fitur pengurutan data transaksi retail pada **Dashboard Retail Superstore**. Aplikasi web ini mengimplementasikan dua paradigma algoritma pengurutan—**Insertion Sort (Iteratif)** dan **Merge Sort (Rekursif)**—yang dihubungkan menggunakan **Strategy Pattern** untuk membandingkan efisiensi waktu eksekusi pada berbagai skenario dan skala data.

---

## 1. Identitas Kelompok

| No. | Nama Lengkap | NIM | Peran / Kontribusi |
| :-: | :--- | :--- | :--- |
| 1 | `Felda Ardelia Oktrianti` | `109092500023` | `[Contoh: Implementasi Algoritma & Benchmark]` |
| 2 | `Dwi Wulan Ramadhani` | `109092530006` | `[Contoh: Pengembangan UI Dashboard & Visualisasi]` |
| 3 | `Arisandi Fanansyah` | `20104018` | `[Contoh: Analisis Kompleksitas & Penyusunan Laporan]` |

---

## 2. Deskripsi Studi Kasus Permasalahan

Dalam operasional perusahaan ritel berskala menengah hingga besar (seperti yang direpresentasikan oleh **Superstore Dataset**), departemen keuangan (*finance*) secara rutin melakukan rekapitulasi, audit, dan pelaporan performa penjualan berdasarkan ribuan hingga puluhan ribu catatan transaksi. Setiap entri transaksi memuat atribut krusial seperti:

- **`Sales`**: Nilai nominal penjualan per transaksi yang menjadi indikator utama pendapatan kotor (*gross revenue*).
- **`Category`**: Klasifikasi produk (*Furniture*, *Office Supplies*, *Technology*) untuk mengevaluasi kontribusi tiap lini bisnis.
- **`Discount`**: Persentase potongan harga yang diberikan pada transaksi tersebut.

Dalam praktiknya, staf *finance* membutuhkan fitur pengurutan (*sorting*) berdasarkan kolom **`Sales`** (baik secara *ascending* maupun *descending*) untuk berbagai kebutuhan analitis, antara lain:
1. **Identifikasi Transaksi Bernilai Tinggi (*Top-N Sales* & Analisis Pareto)**: Mengurutkan transaksi dari nilai terbesar ke terkecil guna meninjau kontribusi pelanggan atau kategori produk paling menguntungkan.
2. **Audit Anomali & Margin Keuntungan**: Menemukan transaksi bernilai besar yang disertai `Discount` tinggi sehingga berpotensi menekan margin laba.
3. **Pelaporan Periodik yang Responsif**: Ketika jumlah baris transaksi bertumbuh dari skala ratusan ($n = 100$) hingga puluhan ribu ($n = 50.000$), antarmuka *dashboard* berbasis web harus tetap responsif tanpa mengalami *UI freeze* (*main-thread blocking*).

---

## 3. Deskripsi Algoritma & Relevansi

Aplikasi ini membandingkan dua algoritma pengurutan klasik dengan karakteristik asimtotik dan mekanisme eksekusi yang kontras, serta mengintegrasikannya melalui **Strategy Pattern**.

### 3.1. Insertion Sort (Iteratif)

**Insertion Sort** bekerja secara inkremental dengan membagi array secara konseptual menjadi bagian kiri yang sudah terurut (*sorted subarray*) dan bagian kanan yang belum terurut (*unsorted subarray*). Pada setiap iterasi $i$ dari indeks $1$ hingga $n - 1$, elemen kunci (`key = arr[i]`) dibandingkan mundur terhadap elemen-elemen di sebelah kirinya dan disisipkan ke posisi yang tepat.

- **Karakteristik**: Bersifat *in-place* (membutuhkan memori tambahan konstan $O(1)$ jika memodifikasi array secara langsung), *stable*, dan **adaptif** (sangat cepat apabila data masukan sudah terurut atau hampir terurut).

### 3.2. Merge Sort (Rekursif)

**Merge Sort** menerapkan paradigma **Divide and Conquer** secara rekursif:
1. **Divide**: Membagi array berukuran $n$ menjadi dua sub-array hingga mencapai *base case* berukuran $1$.
2. **Conquer**: Mengurutkan kedua sub-array secara rekursif.
3. **Combine (Merge)**: Menggabungkan dua sub-array yang telah terurut menjadi satu array utuh yang terurut.

- **Karakteristik**: Memiliki jaminan kompleksitas waktu $O(n \log n)$ pada seluruh kondisi (*Best*, *Average*, maupun *Worst Case*), bersifat *stable*, namun memerlukan ruang memori tambahan sebesar $O(n)$ selama proses penggabungan (*merging*).

### 3.3. Implementasi Strategy Pattern

Aplikasi memisahkan logika antarmuka dari algoritma pengurutan menggunakan antarmuka `SortStrategy`, dua kelas konkret `InsertionSortStrategy` dan `MergeSortStrategy`, serta kelas konteks `TransactionSorter` (`src/algorithms/sorting.ts`).

### 3.4. Relevansi terhadap Fitur Pengurutan Transaksi Retail

1. **Menjaga Kestabilan Data (*Stability*)**: Baik Insertion Sort maupun Merge Sort merupakan algoritma **stabil** sehingga urutan relatif transaksi dengan nominal `Sales` identik tetap terjaga.
2. **Representasi Trade-off Nyata**: Kedua algoritma merepresentasikan perbandingan antara kesederhanaan iteratif yang adaptif pada data kecil/hampir terurut (*Insertion Sort*) versus skalabilitas konsisten pada dataset besar (*Merge Sort*).

---

## 4. Cara Menjalankan Aplikasi secara Lokal

### Prasyarat
- **Node.js** versi `18.x` atau lebih baru beserta `npm`.

### Langkah Instalasi & Eksekusi

1. **Instalasi Dependensi**
   ```bash
   npm install
   ```

2. **Menjalankan Server Pengembangan Lokal**
   ```bash
   npm run dev
   ```

3. **Akses Aplikasi di Browser**
   Buka peramban dan kunjungi `http://localhost:3000`.

---

## 5. Screenshot Aplikasi

Simpan tangkapan layar aplikasi ke dalam folder `screenshots/`:
- `screenshots/01-dashboard-utama.png`: Tampilan 3 kolom simulasi (`Grid 10×10`, `Grafik & Records`, dan `Control Panel`).
- `screenshots/02-kontrol-sorting.png`: Panel kontrol strategi pengurutan (`Input Size`, `K (Loop)`, `Scenario`, `Order`, `Run Iterative`, `Run Recursive`).
- `screenshots/03-tabel-transaksi.png`: Mode `Tabel Transaksi` untuk verifikasi kolom `Order ID`, `Category`, `Sales`, dan `Discount`.
- `screenshots/04-modul-benchmark.png`: Hasil eksekusi otomatis `100–50k` pada tabel `Records of Average Execution Time`.

---

## 6. Grafik Perbandingan Running Time

Gunakan tombol **100–50k** dan **PNG** pada aplikasi untuk menyimpan grafik skenario:
- `screenshots/chart-best-case.png` (*Best Case*)
- `screenshots/chart-average-case.png` (*Average Case*)
- `screenshots/chart-worst-case.png` (*Worst Case*)

| Ukuran Input ($n$) | Best Case: Insertion Sort (ms) | Best Case: Merge Sort (ms) | Average Case: Insertion Sort (ms) | Average Case: Merge Sort (ms) | Worst Case: Insertion Sort (ms) | Worst Case: Merge Sort (ms) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **100** | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` |
| **500** | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` |
| **1.000** | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` |
| **5.000** | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` |
| **10.000** | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` |
| **25.000** | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` |
| **50.000** | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` | `[Isi ms]` |

---

## 7. Tabel Rangkuman Kelas Kompleksitas Waktu & Ruang

| Aspek Analisis | Insertion Sort (Iteratif) | Merge Sort (Rekursif) |
| :--- | :---: | :---: |
| **Pendekatan / Paradigma** | Inkremental (*Iterative*) | *Divide and Conquer* (*Recursive*) |
| **Best Case Time Complexity** | $O(n)$ | $O(n \log n)$ |
| **Average Case Time Complexity** | $O(n^2)$ | $O(n \log n)$ |
| **Worst Case Time Complexity** | $O(n^2)$ | $O(n \log n)$ |
| **Space Complexity (Auxiliary)** | $O(1)$ *(in-place)* | $O(n)$ *(butuh array sementara)* |
| **Sifat Stabilitas (*Stability*)** | **Stabil** | **Stabil** |
| **Sifat Adaptif** | **Ya** | **Tidak** |

---

## 8. Analisis Perbandingan Empiris vs Teori

1. **Dominasi Faktor Konstanta pada Ukuran Input Kecil ($n \le 500$)**: Insertion Sort sering kali setara atau lebih cepat dibandingkan Merge Sort karena berjalan iteratif tanpa *overhead call stack* rekursif dan alokasi array sementara.
2. **Pertumbuhan Kuadratik vs Linearitmik ($n = 5.000$ – $50.000$)**: Pada *Average* dan *Worst Case*, kenaikan ukuran data $10\times$ meningkatkan waktu Insertion Sort mendekati $100\times$ ($O(n^2)$), sementara Merge Sort tetap tumbuh landai sesuai $O(n \log n)$.
3. **Validasi *Best Case* ($O(n)$ vs $O(n \log n)$)**: Pada data yang sudah terurut, Insertion Sort hanya melakukan $n - 1$ perbandingan tanpa pergeseran sehingga mengungguli Merge Sort.
4. **Pengaruh Runtime Browser**: Pembatasan resolusi timer `performance.now()` (untuk mitigasi *timing attack*) dan siklus *Garbage Collector* V8 saat alokasi sub-array pada Merge Sort dapat memengaruhi pembacaan pada skala kecil maupun lonjakan ringan pada $n = 50.000$.

---

## 9. Mini ADR (Architecture Decision Record)

### ADR-001: Kapan Menggunakan Insertion Sort Dibandingkan Merge Sort pada Dashboard Transaksi Retail

- **Keputusan**: Gunakan **Insertion Sort (Iteratif)** ketika data berukuran kecil ($n \le 500$) atau berada dalam kondisi **hampir terurut (*nearly sorted*)**, khususnya saat terjadi **pembaruan inkremental** (sejumlah kecil transaksi harian baru masuk ke laporan besar yang sebelumnya sudah terurut). Gunakan **Merge Sort (Rekursif)** untuk pengurutan ulang dataset besar ($n > 500$) yang acak atau terbalik.
- **Justifikasi**: Biaya aktual Insertion Sort adalah $O(n + I)$, di mana $I$ merupakan jumlah inversi. Jika laporan berukuran $n = 50.000$ yang sudah terurut hanya menerima sejumlah kecil entri baru di akhir daftar, mayoritas elemen di awal hanya membutuhkan $1$ kali pengecekan sehingga eksekusi mendekati $O(n)$ dengan ruang $O(1)$. Sebaliknya, Merge Sort bersifat tidak adaptif dan tetap memecah serta mengalokasikan ulang $O(n)$ memori dari nol untuk mengurutkan seluruh $50.000$ baris.

---

## 10. Referensi

[1] T. H. Cormen, C. E. Leiserson, R. L. Rivest, and C. Stein, *Introduction to Algorithms*, 4th ed. Cambridge, MA, USA: MIT Press, 2022.

[2] R. Sedgewick and K. Wayne, *Algorithms*, 4th ed. Boston, MA, USA: Addison-Wesley Professional, 2011.

[3] V. Chowdhury, "Superstore Dataset," *Kaggle*, 2021. [Online]. Available: https://www.kaggle.com/datasets/vivek468/superstore-dataset-final.

[4] E. Gamma, R. Helm, R. Johnson, and J. Vlissides, *Design Patterns: Elements of Reusable Object-Oriented Software*. Reading, MA, USA: Addison-Wesley, 1994.

[5] Mozilla Developer Network (MDN), "Performance: now() method - Web APIs," *MDN Web Docs*. [Online]. Available: https://developer.mozilla.org/en-US/docs/Web/API/Performance/now.
