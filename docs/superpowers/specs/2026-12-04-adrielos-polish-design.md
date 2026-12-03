# AdrielOS polish + compact About/Experience (desain singkat)

Tanggal: 2026-12-04. Status: disetujui Adriel di percakapan ("pilih 1, lanjut kerjakan").
Lanjutan dari `2026-12-03-adrielos-landing-design.md`, di branch yang sama (`adrielos-landing`).

## Maksud

OS di landing page harus terasa lebih hidup dan lengkap, halaman lebih ringkas dan profesional tanpa
kalimat hiasan, dan semua cara melihat project/sertifikat tetap mudah untuk recruiter.

## Keputusan Adriel

1. Video demo project ditonjolkan di folder project.
2. Bug: membuka Terminal (dan kemungkinan app lain) membuat halaman melompat. Harus hilang.
3. Desktop tidak polos: hari, tanggal, jam besar di tengah.
4. Tombol "See all projects" lebih besar + tombol "See all certificates" (judul, penerbit, tanggal, deskripsi).
5. Daftar project dan sertifikat: hover menampilkan preview melayang yang mengikuti kursor (video demo untuk
   project, gambar untuk sertifikat), seperti bagian Certificates lama.
6. Ikon desktop bisa dipindah-pindah.
7. Bagian "Why work with me" (kalimat + bagian Numbers) dihapus; angka statistik pindah ke bawah About+Experience.
8. Ask Adriel pindah ke dalam OS sebagai **aplikasi tersendiri** (pilihan 1); tombol mengambang dihapus.
9. About ringkas di kiri, Experience ringkas di kanan, angka statistik di bawah keduanya.
10. Judul hiasan dihapus: "Turning ideas into working software" (Experience), "What I do" (Skills),
    "Built, shipped, and running." (Work). Tetap: nama di Hero, kalimat About, "Say hello" di Contact.

## Pendekatan

| Bagian | Dipilih | Alternatif yang ditolak |
|---|---|---|
| Ask Adriel di OS | App "Ask Adriel" sendiri, isi chat dari `AskAdrielTerminal` yang dipisah jadi badan chat | Digabung ke Terminal: kurang mudah ditemukan recruiter |
| Preview hover | Pegas Framer Motion yang mengikuti kursor (kode dari CertificatesSection lama) | Tooltip statis: tidak sesuai referensi |
| Ikon bisa digeser | Posisi absolut per ikon di state Desktop, drag pointer dengan koreksi skala seperti `Window` | Simpan di localStorage: tidak diminta |

## Desain

- **Folder project (Explorer):** bila folder punya `demo.mp4`, di atas grid ada kartu lebar "Watch demo"
  (poster project + tombol putar) yang membuka Media Player; `demo.mp4` jadi file pertama di folder.
- **Bug scroll:** `TerminalApp` berhenti memakai `scrollIntoView` (gulir kotak log sendiri lewat `scrollTop`)
  dan fokus input memakai `focus({ preventScroll: true })` tanpa `autoFocus`. Aplikasi baru juga begitu.
- **Jam desktop:** di tengah wallpaper (di bawah jendela): hari besar berjarak (mis. `THURSDAY`), tanggal
  `04 DECEMBER, 2026.`, jam `- 00:05 -`, zona waktu Manado (`CONTACT_INFO.timeZone`), diperbarui tiap 30 dtk.
  Fungsi murni `deskClock(date, timeZone)` dites.
- **Ikon:** awalnya di posisi grid sekarang; drag memindah (dibatasi di area desktop, `clampIcon` dites),
  klik memilih, klik ganda membuka, sentuh sekali membuka.
- **Ask Adriel app:** ikon desktop "Ask Adriel" + menu Start; jendela berisi chat yang sama (saran, ketikan,
  `/api/ask`). `AskAdriel` mengambang dan pemasangannya di `RootLayout` dihapus.
- **Di bawah monitor:** dua tombol setara besar: "All projects" dan "All certificates". Daftar sertifikat
  menampilkan penerbit, judul, tanggal, deskripsi singkat; klik → `CertificateModal` yang ada (gambar + PDF).
- **Preview hover** di kedua daftar (hanya pointer halus): project → video demo `muted loop autoplay`
  (poster bila tak ada video); sertifikat → gambarnya.
- **About (id `about`):** dua kolom di lg. Kiri: label "About me", kalimat manifesto lebih kecil, tiga fakta.
  Kanan (id `experience`): label "Experience", timeline ringkas (logo, judul, peran, tahun, kategori,
  deskripsi, teknologi, menu project, sub-entri). Bawah: 4 angka statistik (dari `NumbersSection`).
  `ExperienceSection` dan `NumbersSection` tidak lagi jadi section sendiri.
- **Urutan halaman:** Hero, About+Experience+Stats, Work, Skills, Contact.

## Batasan

- Tanpa dependensi baru. Studio tetap jalan (Desktop yang sama).
- Prerender aman (bagian ini lazy di BelowFold).

## Cara memeriksa

- `npm test` (tes baru: `deskClock`, `clampIcon`, urutan file folder project), lint, build.
- Browser: Terminal/Ask Adriel/app lain tidak menggeser halaman; drag ikon; jam tampil; Watch demo;
  dua daftar + preview hover; About/Experience/Stats rapi di 1280 dan 390; tombol mengambang hilang; studio jalan.
