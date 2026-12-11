# SafeGate PTW — Portal Tata Kelola Izin Kerja Berisiko & Kepatuhan K3

> AXIS 2026 | Frontend Development Competition | GALAKSI 2026

**Kategori:** B — Organizational Management & Governance

**Tim:** selamat kkn endeye

**Perguruan Tinggi:** Universitas Hasanuddin

**Status proyek:** Fungsional lengkap (siap deploy & uji penjurian)

## 1. Ringkasan Proyek

**SafeGate PTW** adalah aplikasi web manajemen tata kelola perizinan kerja berisiko tinggi (*Permit-to-Work* / PTW) dan kepatuhan keselamatan kerja (K3) untuk lingkungan industri, fasilitas gedung, maupun laboratorium teknik. Aplikasi ini menggantikan proses formulir kertas dan koordinasi chat yang rawan hilang dengan alur digital terstruktur dari pengajuan hingga penutupan pekerjaan.

Melalui persetujuan berjenjang (*multi-level approval*), checklist mitigasi bahaya dinamis per kategori risiko, deteksi konflik zona kerja secara otomatis, serta jejak audit (*audit trail*) yang transparan, SafeGate PTW membantu organisasi memastikan tidak ada pekerjaan berisiko yang berjalan tanpa verifikasi Petugas K3 (HSE) dan persetujuan Manajer Area.

## 2. Kategori Studi Kasus

- **A. Business & Enterprise Digitalization:** digitalisasi proses bisnis, produk, transaksi, dan persediaan.
- **B. Organizational Management & Governance:** pengajuan layanan, persetujuan, dan pemantauan administrasi organisasi.
- **C. Collaborative Digital Enterprise Platform:** manajemen proyek, kolaborasi, pembagian tugas, dan ringkasan aktivitas.

**Kategori terpilih:** **B (Organizational Management & Governance)** — SafeGate PTW memodelkan tata kelola administrasi perizinan kerja berisiko tinggi dengan mekanisme persetujuan berjenjang (Pelaksana → Petugas K3 / HSE → Manajer Area), validasi kepatuhan APD, permintaan revisi/penolakan beserta catatan resmi, dan transparansi status operasional per zona.

## 3. Fitur Utama

| No. | Fitur | Peran pengguna | Keterangan |
| --- | --- | --- | --- |
| 1 | Quick Role Switcher & Panduan Uji | Semua peran | Berpindah peran secara instan (`Pelaksana`, `Petugas K3`, `Manajer Area`, `Auditor`) tanpa login wall, lengkap dengan toggle *Light Frost* / *Dark Obsidian*. |
| 2 | Dashboard KPI, Filter & Zone Safety Matrix | Semua peran | Memantau izin aktif, antrean review, konflik zona fasilitas, filter `Perlu Tindakan` / `Pengajuan Saya`, pencarian teks, dan **Ekspor CSV**. |
| 3 | Form Multi-Step PTW & Deteksi Konflik Zona | Pelaksana | Pengajuan 3 tahap dengan checklist K3 dinamis per jenis bahaya (*Hot Work*, *Work at Height*, *Electrical*, *Confined Space*), *Safety Declaration*, simpan/hapus draft, dan peringatan jadwal beririsan. |
| 4 | Multi-Level Approval, Revisi, Tolak & Pemulihan Suspend | Petugas K3 (L1) & Manajer Area (L2) | Verifikasi bertahap, permintaan revisi, penolakan, penghentian darurat (*suspend*), serta pengaktifan kembali dengan catatan alasan wajib. |
| 5 | Digital Safety Pass, Duplikat & Audit Trail | Semua peran | Kartu izin kerja siap cetak (`window.print()`) dengan QR matriks verifikasi, duplikat izin selesai/ditolak sebagai baru, dan panel **Log Audit Global** untuk Auditor. |

## 4. Teknologi yang Digunakan

- **Teknologi frontend:** React 19, Vite, JavaScript (JSX), Tailwind CSS v4, React Router DOM, Lucide React.
- **Sumber data:** Data simulasi JSON lokal (`src/data/seedData.js`) dengan persistensi di `localStorage` dan tombol **Reset Demo**.
- **Hosting:** Vercel (`https://safegate-beta.vercel.app`, dengan SPA routing via `vercel.json`)

## 5. Alur Pengguna

1. **Pengajuan (Pelaksana):** Buka `+ Ajukan Izin`, isi detail pekerjaan, lokasi zona, rentang waktu, dan lengkapi checklist K3 wajib, lalu klik **Ajukan ke Petugas K3** (atau **Simpan Draft**).
2. **Verifikasi Level 1 (Petugas K3 / HSE):** Ubah peran di header ke `Petugas K3 (HSE)`, buka izin berstatus *Menunggu K3 (HSE)*, periksa checklist & peringatan konflik, lalu pilih **Lolos Verifikasi K3**, **Minta Revisi**, atau **Tolak**.
3. **Persetujuan Level 2 (Manajer Area):** Ubah peran ke `Manajer Area`, buka izin berstatus *Menunggu Manajer*, lalu klik **Setujui & Terbitkan Izin** agar izin berstatus *Izin Aktif* dan dapat dicetak sebagai *Digital Safety Pass*.
4. **Penutupan Pekerjaan (Pelaksana):** Kembali ke peran `Pelaksana` pada izin aktif, klik **Tutup Izin (Pekerjaan Selesai)** dan lengkapi checklist pasca-kerja.

## 6. Menjalankan Karya

Persyaratan sistem: **Node.js v20+** dan **npm v10+**.

```bash
# 1. Clone repository dan masuk ke direktori proyek
git clone https://github.com/JixawsMaeril/SafeGate.git
cd SafeGate

# 2. Instal dependensi
npm install

# 3. Jalankan server pengembangan lokal
npm run dev

# 4. Pemeriksaan lint dan build produksi
npm run lint
npm run build
```

*(Catatan Windows: jika folder induk mengandung karakter `&`, jalankan `node node_modules/vite/bin/vite.js` atau pindahkan folder proyek ke path tanpa karakter `&`.)*

## 7. Pengujian Fungsional

| Skenario | Hasil yang diharapkan | Hasil aktual | Status |
| --- | --- | --- | --- |
| Buka menu utama & filter zona | Dashboard KPI, Zone Matrix, dan daftar izin tampil | Terverifikasi tampil & filter zona/peran berjalan | Lulus |
| Coba fitur utama (Ajukan → K3 → Manajer → Tutup) | Status berpindah sesuai state machine & tercatat di Audit Trail | Terverifikasi pada build & uji alur lokal | Lulus |
| Navigasi papan ketik | Fokus elemen terlihat (`focus-visible`) dan modal tertutup via `Esc` | Terverifikasi `Tab` focus ring & `Esc` tutup modal | Lulus |
| Tampilan mobile | Tabel otomatis menjadi card list responsif di layar kecil | Terverifikasi responsif di HP dan tanpa 404 saat reload rute di Vercel | Lulus |

## 8. Tautan Karya

- **Website yang sudah di-deploy:** https://safegate-beta.vercel.app
- **Repository source code:** https://github.com/JixawsMaeril/SafeGate
- **Video demo (maksimal 3 menit):** [https://... — diisi setelah unggah]
- **Dokumen ringkasan PDF (3 sampai 5 halaman):** [Tautan atau nama file]

## 9. Akun Demonstrasi untuk Juri

Aplikasi ini tidak memerlukan login atau kredensial privat. Dewan juri dapat langsung menguji seluruh peran (`Pelaksana`, `Petugas K3 (HSE)`, `Manajer Area`, dan `Auditor`) melalui **Quick Role Switcher** di header atas, bahkan pada mode **Incognito / Private Browser**.

## 10. Tim Pengembang

- Moh. Alhaji Putra Lede
- Nadiya Nurul Fadhilah

## 11. Lisensi dan Atribusi

- Proyek ini dibangun untuk kompetisi AXIS 2026.
- Library & aset open-source yang digunakan:
  - **React** & **React DOM** (MIT License)
  - **Vite** (MIT License)
  - **Tailwind CSS** (MIT License)
  - **React Router DOM** (MIT License)
  - **Lucide React** (ISC License)
  - **Plus Jakarta Sans** & **JetBrains Mono** via Google Fonts (SIL Open Font License)

---

**AXIS 2026**  
*Where Innovation Meets Web Technology.*
