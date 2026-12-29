# PRD Kalender Kegiatan Ormawa

Disusun untuk BEM (Kemendagri) · Draf 1 · 29 Desember 2026

## Latar belakang dan tujuan

BEM membutuhkan satu kalender bersama agar jadwal kegiatan ormawa terlihat oleh semua pihak, usulan kegiatan tercatat rapi, dan bentrok tempat atau waktu diketahui sebelum disetujui.

Tujuan produk:

- Ormawa dapat melihat jadwal dan mengajukan kegiatan dari HP tanpa login.

- Admin dapat meninjau usulan dan mengelola jadwal di satu tempat.

- Data tersimpan di akun milik BEM sehingga mudah diserahterimakan antarkepengurusan.

## Pengguna dan hak akses

| Peran | Cara masuk | Hak akses |
| --- | --- | --- |
| Ormawa / pengunjung | Buka tautan, tanpa login | Melihat jadwal, mengajukan kegiatan, melihat status usulan |
| Admin (Kemendagri BEM) | Kata sandi admin | Menyetujui, menolak, menambah, mengubah, dan menghapus jadwal serta tanggal penting, melihat rekap |

## Kebutuhan fungsional

| Kode | Fitur | Kriteria penerimaan | Prioritas |
| --- | --- | --- | --- |
| F1 | Kalender bulanan | Tanggal berkegiatan diberi tanda; ketuk tanggal menampilkan detailnya | Wajib |
| F2 | Form pengajuan | Isian: nama kegiatan, ormawa, tanggal, jam mulai dan selesai, tempat, narahubung, keterangan<br>Tanggal kegiatan minimal 7 hari (H-7) setelah tanggal pengajuan; diperiksa di server. | Wajib |
| F3 | Status usulan | Menunggu, Disetujui, Ditolak (dengan alasan), atau Dibatalkan<br>Setelah mengirim, pengaju melihat pesan: “Usulan terkirim, belum disetujui. Simpan kode lacak Anda dan tunggu keputusan admin sebelum menyebarkan undangan.”<br>Pembatalan hanya oleh admin (ormawa menghubungi Kemendagri). Jika jadwal dari usulan dibatalkan atau dihapus, status usulannya menjadi Dibatalkan. | Wajib |
| F4 | Login admin | Kata sandi diperiksa di server; aksi admin ditolak tanpa sesi yang sah | Wajib |
| F5 | Persetujuan usulan | Usulan yang disetujui otomatis masuk kalender | Wajib |
| F6 | Kelola jadwal | Admin menambah, mengubah, dan menghapus; penghapusan meminta konfirmasi | Wajib |
| F7 | Peringatan bentrok | Muncul jika tempat sama dan waktu beririsan pada tanggal yang sama<br>Jika tempat dan waktu beririsan dengan usulan lain berstatus Menunggu, tampil peringatan “Sudah ada usulan lain yang menunggu keputusan” di form (tanpa data narahubung) dan saat admin meninjau. Usulan tetap bisa dikirim; admin yang memutuskan. | Wajib |
| F8 | Kode ormawa | Pengajuan memerlukan kode khusus per ormawa | Ditunda |
| F9 | Filter per ormawa | Kalender dapat disaring berdasarkan penyelenggara | Wajib |
| F10 | Tanggal penting | Admin menambah, mengubah, dan menghapus sendiri (UTS, UAS, libur, agenda BEM); tampil di kalender; pengaju diperingatkan jika memilih tanggal tersebut<br>Peringatan tanggal penting juga muncul saat admin meninjau usulan. Saat admin menambah atau mengubah tanggal penting, sistem menampilkan usulan dan kegiatan yang jatuh pada tanggal tersebut. Kegiatan tidak dibatalkan otomatis; keputusan tetap di admin. | Wajib |
| F11 | Cek ketersediaan | Bentrok dan tanggal penting terlihat saat form diisi, sebelum dikirim | Wajib |
| F12 | Bagikan ke WhatsApp | Tombol pada tiap kegiatan berisi nama, waktu, dan tempat | Wajib |
| F13 | Tambah ke Google Calendar | Kegiatan dapat disimpan ke kalender pribadi | Wajib |
| F14 | Kode lacak usulan | Kode unik muncul setelah mengirim; dapat dipakai mencari status | Wajib |
| F15 | Rekap per periode | Jumlah kegiatan tiap ormawa pada rentang tanggal yang dipilih admin | Wajib |
| F16 | Daftar tempat dan ormawa | Admin menambah, mengubah, dan menghapus sendiri pilihan tempat dan ormawa. Form memakai pilihan tersebut ditambah “Lainnya” dengan isian nama wajib (untuk ormawa: penyelenggara di luar ormawa). Di filter dan rekap, penyelenggara di luar daftar dikelompokkan sebagai “Lainnya”. Bentrok untuk tempat “Lainnya” diperiksa manual oleh admin. | Wajib |

## Alur utama

1. Ormawa membuka tautan dan memeriksa jadwal pada tanggal yang diinginkan.

2. Ormawa mengisi form; sistem memeriksa isian dan memberi peringatan jika bentrok atau jatuh pada tanggal penting.

3. Usulan tersimpan dengan status Menunggu dan ormawa menerima kode lacak.

4. Admin login, meninjau usulan, lalu menyetujui atau menolak dengan alasan.

5. Status diperbarui; kegiatan yang disetujui tampil di kalender.

## Teknis dan data

Aplikasi dibangun dengan Google Apps Script sebagai web app, dengan Google Sheets sebagai penyimpanan.

| Sheet | Kolom |
| --- | --- |
| Usulan | id, kode_lacak, nama, ormawa, tanggal, mulai, selesai, tempat, narahubung, keterangan, status, alasan, dibuat_pada |
| Jadwal | id, usulan_id, nama, ormawa, tanggal, mulai, selesai, tempat, keterangan, diubah_pada |
| TanggalPenting | id, judul, tanggal_mulai, tanggal_selesai, keterangan |
| Tempat | id, nama |
| Ormawa | id, nama |

## Kebutuhan nonfungsional

- Tampilan nyaman pada layar HP selebar 360 px dan berbahasa Indonesia.

- Waktu ditampilkan sesuai zona waktu kampus.

- Nomor narahubung hanya terlihat oleh admin.

- Isian pengguna divalidasi di server dan tidak dijalankan sebagai kode.

- Penulisan data dikunci bergantian agar kiriman bersamaan tidak saling menimpa.

## Di luar cakupan versi 1

- Akun terpisah untuk tiap ormawa.

- Notifikasi WhatsApp atau email.

- Peminjaman ruangan resmi kampus dan unggah proposal.

## Risiko

| Risiko | Penanganan |
| --- | --- |
| Usulan iseng karena tanpa login | Persetujuan admin; kode ormawa (F8) ditambahkan nanti jika banyak usulan iseng |
| Kata sandi admin bocor | Ganti kata sandi tiap pergantian pengurus |
| Batas kuota Apps Script | Pantau pemakaian; pindah layanan jika trafik besar |

## Keputusan

- Kode ormawa (F8) ditunda, tidak masuk versi 1.

- Data dimiliki akun Google resmi BEM.

- Usulan diajukan minimal H-7; admin tetap dapat menambah jadwal langsung.
