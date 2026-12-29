# Design: Kalender Kegiatan Ormawa

Acuan tampilan untuk website di HP dan desktop. Fitur mengikuti `prd.md`.

## Arah visual
Cerah dan tegas, terinspirasi poster kalender: header oranye bergradasi, judul bulan besar, kotak membulat. Area isi tetap terang agar nyaman dibaca.

## Warna
Perkiraan dari poster; cocokkan lagi dengan logo BEM.

| Token | Kode | Pemakaian |
| --- | --- | --- |
| oranye | `#F2600C` | Header, judul besar, aksen |
| oranye-tua | `#B84300` | Tombol utama (teks putih) |
| biru-tua | `#0F3F87` | Teks judul, angka tanggal, kegiatan |
| lime | `#E3FF9A` | Tanggal penting (teks biru-tua) |
| krem | `#FFF6EF` | Latar halaman |
| putih | `#FFFFFF` | Kartu dan kotak tanggal |
| teks | `#1C2333` | Teks isi |

## Label status
Selalu tampil dengan tulisan, tidak hanya warna.

| Status | Latar | Teks |
| --- | --- | --- |
| Menunggu | `#FFE8A3` | `#5C4300` |
| Disetujui | `#CDEFD5` | `#14532D` |
| Ditolak | `#FAD4D4` | `#8A1C1C` |
| Dibatalkan | `#E4E6EB` | `#3F4654` |

## Huruf
- Judul: **Archivo Black** (cadangan: Arial Black, sans-serif).
- Isi: **Inter** (cadangan: system-ui, sans-serif).
- Ukuran: judul bulan 32 px (HP) / 56 px (desktop); subjudul 20 px; isi 16 px; keterangan minimal 14 px.

## Bentuk dan jarak
- Sudut: kotak tanggal 10 px, kartu 16 px, tombol 12 px.
- Kelipatan jarak 4 px; jarak antarkartu 12 px; tepi halaman 16 px (HP) / 32 px (desktop).
- Tinggi minimal tombol dan isian 44 px.

## Tata letak

| Bagian | HP (di bawah 768 px) | Desktop (1024 px ke atas) |
| --- | --- | --- |
| Navigasi | Menu bawah: Kalender, Ajukan, Cek Status | Menu di header |
| Kalender | Lebar penuh, angka dan titik penanda | Kotak besar berisi nama kegiatan, maksimal 2, lalu "+n lagi" |
| Detail tanggal | Daftar kartu di bawah kalender | Panel di sisi kanan (320 px) |
| Form | Satu kolom | Dua kolom, peringatan selebar form |
| Admin | Kartu usulan; menu lipat | Sidebar dan tabel |

Layar 768–1023 px memakai tata letak HP dengan lebar isi maksimal 640 px. Lebar isi desktop maksimal 1200 px.

## Komponen
- **Kotak tanggal:** hari ini diberi garis tepi oranye; tanggal terpilih berlatar biru-tua dengan angka putih; tanggal penting berlatar lime.
- **Titik kegiatan:** biru-tua, maksimal 3. Di atas latar biru-tua menjadi putih.
- **Kartu kegiatan:** nama, ormawa, jam, tempat, tombol WhatsApp dan Google Calendar.
- **Filter ormawa:** dropdown di atas kalender.
- **Peringatan:** kotak kuning dengan ikon dan kalimat, muncul di bawah isian terkait.
- **Keterangan warna:** selalu terlihat di bawah kalender.

## Halaman
- **Publik:** Kalender, Ajukan Kegiatan, Cek Status.
- **Admin:** Login, Usulan (halaman awal), Jadwal, Tanggal Penting, Tempat dan Ormawa, Rekap.

## Aksesibilitas
- Tidak ada teks kecil putih di atas oranye terang.
- Semua isian punya label yang terlihat.
- Fokus keyboard diberi garis tepi yang jelas.
- Tidak ada geser menyamping pada lebar 360 px.
