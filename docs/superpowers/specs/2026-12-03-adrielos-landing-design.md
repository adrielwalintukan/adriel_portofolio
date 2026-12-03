# Landing page: AdrielOS di dalam monitor menggantikan Projects, Certificates dan GitHub Activity (desain)

Tanggal: 2026-12-03. Status: menunggu persetujuan Adriel.

## Maksud

Portofolio harus terasa lebih modern, profesional dan tidak pasaran, dengan lebih sedikit hiasan. Bagian Projects
sekarang berupa kartu bertumpuk yang berganti saat di-scroll; itu diganti dengan satu layar monitor berisi OS yang
benar-benar bisa dipakai. Pengunjung menjelajah project, sertifikat dan GitHub di dalam OS itu, bukan lewat banyak
section terpisah. Referensi gaya (hanya ide, tidak disalin): Windows 11 portfolio di Dribbble dan portfolioxp
di Awwwards.

## Keputusan Adriel

1. **Pilihan 3 untuk isi halaman:** Projects dan Certificates pindah ke dalam OS. Experience dan Skills tetap di
   halaman sebagai ringkasan yang bisa dibaca sekilas.
2. **GitHub Activity pindah ke dalam OS** sebagai aplikasi di desktop yang terasa seperti browser yang membuka
   profil GitHub Adriel.
3. **Kartu miring "Let's bring your ideas to life"** di bagian Contact dihapus.
4. **Cara membangun: pilihan 1.** AdrielOS yang sudah ada di 3D studio dipasang di bingkai monitor CSS di landing
   page, dengan animasi masuk saat di-scroll. Bukan laptop 3D (Three.js) dan bukan OS baru dari nol.

## Tujuan

- Satu section "Work" berisi monitor dengan AdrielOS yang bisa dipakai: ikon desktop, jendela yang bisa digeser,
  taskbar, menu Start, File Explorer (folder per project: README, screenshot, `demo.mp4`, link repo), Photos,
  Media Player, Notepad, Terminal, dan aplikasi GitHub baru.
- Saat section masuk layar: monitor naik dari posisi sedikit miring (perspektif CSS) ke posisi lurus, lalu layar
  "menyala" (logo AdrielOS singkat) dan desktop tampil.
- Halaman jadi lebih pendek: Hero, About, Work (OS), Experience, Skills, Numbers, Contact (form saja), Footer.
- Satu sumber data: landing dan studio memakai komponen Desktop yang sama, jadi isinya selalu sama.

## Bukan tujuan

- Tidak ada WebGL/Three.js baru di landing page.
- Tidak mengubah tampilan 3D studio, kecuali yang perlu agar Desktop bisa dipakai di dua tempat (dan aplikasi GitHub
  yang otomatis ikut muncul di studio).
- Tidak memuat halaman github.com yang asli di dalam OS: GitHub memblokir halamannya dibuka di dalam web lain.

## Anti-tujuan (gagal walau secara teknis jalan)

- Recruiter yang terburu-buru tidak bisa melihat project dalam beberapa detik. Karena itu: jendela Projects sudah
  terbuka saat OS menyala, dan ada tautan teks "Lihat semua project" di bawah monitor yang membuka daftar biasa.
- Landing page jadi lambat: OS harus di-lazy-load (sudah di BelowFold) dan gambar/video tetap `preload="none"`
  sampai dibuka.
- OS yang dikecilkan sampai tidak terbaca di HP.
- Scroll halaman "tertangkap" di dalam OS sehingga pengunjung tidak bisa melewati section.

## Kondisi sekarang (yang disentuh perubahan ini)

- `src/studio/os/Desktop.tsx` (+ `Window`, `Taskbar`, `PowerScreen`, `apps/*`, `fs.ts`, `windows.ts`, `icons.ts`):
  AdrielOS, ditata pada ukuran tetap 960 x 532. Props studio: `enabled`, `touch`, `paused`, `intent`, `termData`,
  `onExit`, `onShutdown`, `onDetails`, `onMedia`. Dipakai oleh `src/pages/StudioPage.tsx`.
- `src/studio/os/fs.ts`: membangun file system dari `PROJECTS`, `CERTIFICATES_DATA`, `EXPERIENCE_TIMELINE`,
  `SKILLS_DATA`, `CONTACT_INFO`.
- `src/components/sections/ProjectsSection.tsx`: kartu bertumpuk + daftar "More projects" + listener
  `PROJECTS_EXPAND_EVENT`. Diganti.
- `src/components/sections/CertificatesSection.tsx`, `GitHubActivitySection.tsx`: dihapus dari halaman.
  `api/github-activity.ts` dan tesnya tetap, dipakai aplikasi GitHub.
- `src/components/sections/ContactSection.tsx`: kartu CTA miring dihapus; pita "Let's build something" dan form tetap.
- `src/lib/scrollToProject.ts`: dipanggil dari `ExperienceSection` (tombol project di timeline). Sekarang harus
  menggulir ke OS dan membuka folder project itu.
- `NAV_LINKS` (Projects, Certificates) dan `Footer` (Work → `#projects`).
- `NumbersSection`: menghitung project dan sertifikat; tetap, tidak bergantung pada section yang dihapus.
- `ProjectGalleryModal`: tetap dipakai, dibuka dari OS lewat `onDetails` (sama seperti di studio).

## Pendekatan yang dipertimbangkan

| Pendekatan | Untung | Rugi |
|---|---|---|
| **1. Bingkai monitor CSS + AdrielOS yang ada (dipilih)** | Ringan, cepat dimuat, satu OS untuk landing dan studio, klik di layar presisi | Kesan 3D hanya dari perspektif CSS, bukan model 3D |
| 2. Laptop 3D (Three.js), tutup terbuka saat scroll | Paling mencolok | Berat di landing dan HP, interaksi lewat layar 3D sering meleset |
| 3. OS baru bergaya Windows 11 dari nol | Desain bebas | Membuat ulang yang sudah ada, dua OS untuk dirawat |

## Desain

### Section "Work" (`id="projects"`, tetap dengan id lama agar tautan lama jalan)

```
  SELECTED WORK                                  11 projects · 14 certificates
  Built, shipped,                                Klik ikon, buka folder, putar demo.
  and running.
  ┌─────────────────────────────────────────────────────────────┐
  │ ┌─────────────────────────────────────────────────────────┐ │
  │ │ [icons]      ┌ Projects ─────────────── _ □ x ┐         │ │
  │ │ Projects     │ DailyBoost AI  Interview AI ... │         │ │
  │ │ Certificates │                                 │         │ │
  │ │ GitHub       └─────────────────────────────────┘         │ │
  │ │ about-me.txt                                             │ │
  │ │ ▣ Start  [Explorer][GitHub]                  22:37  ⏻    │ │
  │ └─────────────────────────────────────────────────────────┘ │
  └──────────────────────────┬──────────────────────────────────┘
                         ────┴────   (kaki monitor)
          Lihat semua project sebagai daftar →
```

- Bingkai: monitor ramping (bezel tipis navy `ink`, sudut membulat, kaki tipis), bayangan lembut. Warna mengikuti
  tema yang ada (navy + teal); tanpa ornamen tambahan.
- Skala: Desktop tetap ditata 960 x 532 lalu diskalakan dengan `transform: scale()` agar mengisi lebar bingkai
  (maks. sekitar 1200 px). Di bawah lebar tertentu (tablet kecil/HP, < 768 px) lihat bagian HP.
- Animasi masuk (Framer Motion, `useScroll` pada section): `rotateX` sekitar 18° → 0°, `scale` 0,9 → 1, `y` naik.
  Saat pertama kali terlihat penuh: `PowerScreen` versi singkat (logo ~0,8 dtk) lalu desktop. `prefers-reduced-motion`:
  tanpa kemiringan dan tanpa boot, langsung desktop.
- Keadaan awal desktop: jendela File Explorer di folder Projects sudah terbuka (memenuhi anti-tujuan recruiter).
- Scroll: roda mouse di atas desktop tetap menggulir halaman, kecuali di dalam area yang memang bisa digulir
  (isi jendela). Lenis: area OS diberi `data-lenis-prevent` hanya pada elemen yang bisa digulir.
- Keyboard: pintasan OS aktif hanya saat fokus ada di dalam monitor (props `enabled`), agar tombol panah/Enter di
  halaman tidak dicuri.

### Aplikasi GitHub (baru, `src/studio/os/apps/GitHub.tsx`)

- Ikon desktop "GitHub" dan entri di menu Start. Jendela bergaya browser: bilah alamat `github.com/adrielwalintukan`
  (tidak bisa diketik), tombol "Open on GitHub ↗" yang membuka profil asli di tab baru.
- Isi: foto profil, nama, bio, lokasi, follower/following, jumlah repo publik, heatmap kontribusi 12 bulan + angka
  (total, hari aktif, streak) yang dipindahkan dari `GitHubActivitySection`, dan daftar repo terbaru (nama, deskripsi,
  bahasa, bintang) yang tiap barisnya menautkan ke repo.
- Data: `api/github-activity.ts` diperluas (atau endpoint saudara `api/github-profile.ts`) untuk mengambil profil dan
  repo dari GitHub REST API publik (`/users/:user`, `/users/:user/repos?sort=pushed`), tanpa token, cache edge 1 jam
  seperti sekarang. Bila gagal: pesan singkat + tombol "Open on GitHub".
- Tampilan meniru tata letak profil GitHub secara umum (dua kolom), memakai warna tema AdrielOS, bukan klon persis
  dan tanpa logo GitHub selain ikon `Github` dari lucide yang sudah dipakai.

### Desktop jadi bisa dipakai di dua tempat

- Props studio yang tidak relevan di landing dibuat opsional: `onExit` (tombol keluar disembunyikan bila tidak ada),
  `onShutdown` (di landing: layar mati lalu tombol power untuk menyalakan lagi, tanpa pindah halaman), `termData`
  (landing memakai data terminal yang sama dari `src/studio/terminal.ts`), `onMedia` (landing: tidak dipakai).
- `intent` dipakai landing untuk `scrollToProject(id)`: gulir ke section lalu buka folder project itu.
- Folder Certificates: tetap gambar sertifikat (sudah ada). Dibuka di Photos; nama file = judul sertifikat.

### HP (< 768 px)

- Monitor tampil sebagai pratinjau statis (desktop diskalakan, tidak interaktif) dengan tombol "Buka AdrielOS".
- Tombol membuka OS layar penuh (overlay fixed, `touch=true`, kunci scroll halaman seperti terminal Ask Adriel),
  dengan tombol tutup. Di layar penuh, desktop 960 x 532 diskalakan agar muat lebar layar. Dalam portrait
  muncul petunjuk kecil "Putar HP untuk tampilan lebih besar", tapi OS tetap bisa dipakai (keputusan Claude:
  memaksa landscape terasa menghalangi).

### Perubahan lain di halaman

- `ProjectsSection` diganti section Work di atas. Kartu bertumpuk, daftar "More projects" dan
  `PROJECTS_EXPAND_EVENT` dihapus.
- Tautan "Lihat semua project sebagai daftar" membuka modal sederhana berisi daftar project (judul, kategori,
  tombol buka galeri), memakai `ProjectGalleryModal` yang ada untuk detail.
- `CertificatesSection` dan `GitHubActivitySection` dikeluarkan dari `BelowFold` (file dihapus bila tidak dipakai lagi).
- `NAV_LINKS`: "Projects" tetap ke `#projects`; "Certificates" dihapus karena isinya kini di dalam OS
  (keputusan Claude: nav yang lebih pendek sejalan dengan "tidak terlalu banyak").
- `ContactSection`: hapus blok CTA miring (gambar latar + kartu); sisa: pita, "Say hello", form.
- Ask Adriel: perintah `open <project>` tetap membuka galeri; data AI tidak berubah.

## Batasan

- Tidak menambah dependensi; React 19, Framer Motion, Tailwind v4, lucide sudah ada.
- Prerender (`entry-server.tsx`): section Work harus aman di-render di server (tanpa `window` saat render).
- Studio tidak boleh rusak: semua props lama tetap bekerja sama.
- GitHub REST API tanpa token dibatasi 60 permintaan/jam per IP server; cache edge 1 jam membuat ini cukup.

## Yang diserahkan ke pembuat

- Detail visual bingkai monitor (ketebalan bezel, kaki, pantulan kaca halus) dalam batas "bersih, tanpa ornamen".
- Durasi dan kurva animasi masuk dan boot.
- Teks judul section (usulan: "Built, shipped, and running.").
- Isi modal "Lihat semua project sebagai daftar" selain judul, kategori dan tombol galeri.

## Cara memeriksa

- `npm run lint`, `npm test`, `npm run build` lulus; tes baru untuk pengurai profil/repo GitHub.
- Desktop 1280 dan 1920: animasi masuk, boot, jendela Projects terbuka, buka README, screenshot, video, sertifikat,
  aplikasi GitHub (data asli tampil), Start menu, shutdown lalu nyala lagi, scroll halaman melewati OS.
- HP 390: pratinjau, tombol buka, OS layar penuh, tutup kembali, scroll halaman normal.
- Studio `/studio`: monitor dan AdrielOS tetap bekerja seperti sebelumnya, ditambah ikon GitHub.
- Timeline Experience: tombol project menggulir ke OS dan membuka foldernya.
