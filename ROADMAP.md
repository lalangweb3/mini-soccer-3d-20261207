# ROADMAP — Best Soccer Game 20261207

**Tema: Sepak Bola Modern** (keputusan Yoga, 7 Des 09:03 WIB — "Sepak bola modern saja"). **Gaya: seperti eFootball** (Yoga, 7 Des 09:06 WIB) — kamera broadcast mengikuti bola, pemain realistis, HUD ala siaran TV (score bug + jam), atmosfer stadion. **Konsep: Mini Soccer** (Yoga, 7 Des 09:15 WIB) — sepak bola lapangan kecil, tempo cepat, gawang mini. Stadion modern, rumput hijau profesional, kit modern, tim "Metro FC" (biru) vs "Aurora United" (merah) — nama orisinal, bukan tiruan klub komersial.

**Kompetisi:** `best-soccer-game-20261207-1600` (make.fun) — $100, GRATIS, 50 tempat, 0 entri saat dicek 7 Des 08:52 WIB.
**Jadwal:** buka 7 Des 23:00 WIB (16:00 UTC) · tutup **8 Des 23:00 WIB**.
**Perintah:** Yoga, 7 Des 08:59 WIB — "Gas, kerjakan soccer game".
**SOP:** game-build-sop-6-tahap (6 tahap berurutan, HARD STOP tiap tahap, tunggu persetujuan Yoga).
**Status:** Tahap 2 (Prototyping Greybox) — selesai 7 Des 2026, HARD STOP menunggu persetujuan Yoga untuk Tahap 3.

## 1. Core Loop

Aktivitas utama pemain, berulang tiap match:

1. **Gerak** — kontrol 1 pemain aktif di lapangan (pemain terdekat bola otomatis jadi yang dikontrol).
2. **Rebut bola** — sentuh bola untuk menguasainya; tackling sederhana dengan mendekati lawan yang menguasai bola.
3. **Passing** — oper bola ke rekan satu tim (arah gerakan + tombol pass).
4. **Shooting** — tembak ke gawang lawan (tahan tombol untuk power, arah mengikuti gerakan/aim).
5. **Skor** — gol masuk → scoreboard bertambah, kick-off ulang dari tengah.
6. **Timer** — match berjalan dengan jam hitung mundur; saat jam habis → match berakhir.
7. **Hasil** — layar akhir: skor, menang/seri/kalah, tombol main lagi.

**Mode:** 1 match vs AI (pemain vs tim AI). Small-sided **5v5** (1 kiper AI + 4 pemain lapangan per tim) — cukup ramai untuk terasa seperti sepak bola, cukup ringan untuk HP (keputusan Yoga, 7 Des 09:15 WIB — naik dari 3v3; 11v11 ditolak karena AI 21 pemain + performa HP + keterbacaan screenshot juri).
**Durasi match:** 2 menit (default), bisa diubah di menu (1 / 2 / 3 menit).

## 2. Batasan Scope & Target Perangkat

- **Genre:** Mini Soccer 3D (Three.js), single match vs AI — lapangan kecil, gawang mini, tempo cepat. Tanpa mode online, tanpa multiplayer, tanpa liga/karier.
- **Yang TIDAK masuk scope:** offside, pelanggaran/kartu, tendangan sudut/penalti, pergantian pemain, replay, leaderboard online.
- **Target perangkat:** ringan di HP Android/WebGL2 + kontrol sentuh (aturan berdiri Yoga), sekaligus playable di browser desktop (persyaratan kompetisi: keyboard+mouse, desktop browser, statis tanpa network).
- **Teknologi: 3D dengan Three.js (WebGL2)** — HTML5/Web, build statis, tanpa server/network. Aturan Yoga 2 Des 17:10 WIB: **utamakan 3D bila brief memungkinkan — game 2D dinilai kurang kompetitif vs 3D**. Brief soccer memungkinkan 3D (tidak ada larangan dimensi).
- **Aset:** hanya CC0/MIT gratis, mulai Tahap 4 (Kenney/Freesound/dll.); Tahap 2–3 bentuk polos saja.
- **Performa:** target 60 FPS di HP menengah, build Web total < 20 MB.

## 3. Orientasi Layar — LANDSCAPE

- **Keputusan: LANDSCAPE (horizontal).** Arena pitch sepak bola itu lebar (horizontal), sama seperti ASTRAL HARVEST (arena luar angkasa = landscape).
- Bila dibuka vertikal di HP: tampilkan prompt **"Putar HP"** + tombol lanjut; game tetap bisa dimainkan setelah diputar.
- Kamera: kamera broadcast ala eFootball — sudut miring mengikuti bola, zoom dinamis saat menyerang, seluruh pitch terbaca dalam satu layar; skala menyesuaikan lebar layar.
- Semua UI pakai Anchor + Safe Area (tidak terpotong notch 20:9 maupun layar lebar PC 16:9); teks/ikon terbaca di HP 6 inci.

## 4. Daftar Fitur per Tahap

### Tahap 2 — Prototyping (Greybox)
- Pitch mini + 2 gawang mini + garis lapangan (bentuk 3D polos: kotak/kapsul Three.js).
- 5v5: pemain (kapsul 3D warna tim), bola (bola 3D putih), kiper AI sederhana (jaga gawang); kamera broadcast mengikuti bola; HUD ala siaran TV (score bug + jam).
- Kontrol: gerak pemain aktif; bola menempel saat dikuasai; pass & shoot dasar.
- Goal detection + scoreboard + timer hitung mundur + layar match end.
- Kontrol sentuh: virtual joystick + 2 tombol aksi (Pass / Shoot), toggle Joystick vs D-pad di Settings.
- Rotasi otomatis landscape + prompt "putar HP" bila vertikal.
- Export Web/HTML5 + server lokal; uji via Playwright (mobile emulation).

### Tahap 3 — Produksi Fitur (Core Gameplay)
- AI tim lawan: kejar bola, pass antar pemain AI, shoot saat dekat gawang; AI rekan: cari ruang, terima pass.
- Kick-off ulang setelah gol; pergantian pemain aktif otomatis (terdekat bola).
- Kiper AI: bergerak mengikuti bola, menangkap/menepis tembakan.
- HUD lengkap: skor, timer, nama tim; menu utama (Play, durasi match, kontrol), layar jeda, layar hasil.
- Power shoot (tahan tombol), tackle (sentuh lawan berbola).
- Suara: belum (Tahap 4).

### Tahap 4 — Integrasi Aset Visual & Audio
- Model 3D low-poly bergaya eFootball: pemain berproporsi realistis (kit profesional 2 tim: Metro FC biru vs Aurora United merah + kiper beda warna, nomor punggung), bola 3D, rumput hijau bergaris, gawang modern berjala, tribun + floodlights + papan iklan stadion — aset CC0/MIT (Kenney/Quaternius dkk.).
- Presentasi siaran TV: HUD score bug + jam, nama tim, efek replay gol sederhana, sorakan penonton.
- Pencahayaan ringan (tanpa real-time shadows berat di HP), animasi dasar: lari, tendang, selebrasi gol, bola menggelinding/berputar.
- SFX: tendang, gol (sorakan ringan), peluit kick-off & akhir; BGM ringan (opsional, bisa dimatikan).
- Efek: jejak bola, kilau saat gol.
- Timeout preload audio 20 dtk/file + pengaman global 30 dtk (pelajaran Warung Senja).

### Tahap 5 — Testing, Debugging & Polishing
- Perbaiki collision (bola–pemain, bola–tiang gawang, pemain–batas pitch), UI terpotong di HP, error konsol.
- Optimasi FPS HP menengah/bawah (FPS cap 30/60, grafis Low/Medium).
- Game juice ringan: screen shake kecil saat gol, partikel confetti gol, transisi layar.
- Regresi Playwright: gerak, pass, shoot, gol, timer, match end, rotasi HP — 0 error.

### Tahap 6 — Build, Rilis & Update (Submit make.fun)
- Build final HTML5/Web; README + PROGRESS dirapikan; commit `release: v1.0`.
- **Constraint submit make.fun (dari pengalaman sebelumnya):**
  - Build di **fresh session saat kompetisi buka (7 Des 23:00 WIB)** dengan **prompt verbatim Yoga sebagai pesan pertama**.
  - **Rekaman Freebuff 100%** tanpa helper session.
  - **Play code dari kit**; repo baru wajib bersih sebelum submit (badge README + About terverifikasi).
  - Submit sebelum tutup **8 Des 23:00 WIB**.
- Setelah submit: laporkan submission id + klaim ke Yoga.

## 5. Standar Lintas Perangkat PC & HP (aturan permanen Yoga, 4 Des 2026)

1. **Orientasi + Safe Area + Kamera** — landscape (lihat §3); UI Anchor + Safe Area; seluruh pitch terlihat satu layar.
2. **Input ganda + UI adaptif** — PC: keyboard (WASD/panah gerak, Spasi shoot, X pass) + mouse (klik arah shoot — opsional); HP: virtual joystick (default) atau D-pad 4 arah (pilihan tersimpan di Settings), tombol Pass/Shoot ergonomis 2 jempol; tombol sentuh auto-hide di PC, auto-muncul di HP + toggle manual "Tampilkan Kontrol Sentuh"; getaran halus saat gol/tackle.
3. **Proteksi browser & audio Web** — CSS `touch-action: none` + `overscroll-behavior: none` (matikan pull-to-refresh/Back); tombol Fullscreen + layar "Tap to Start" untuk buka blokir Web Audio.
4. **Performa, baterai & ukuran build** — FPS cap 30/60 di HP, tanpa real-time shadows berat, grafis Low/Medium, Loading Bar wajib, aset `.webp`/`.ogg`, total build < 20 MB.
5. **Auto-pause & auto-save agresif** — auto-pause saat pindah tab/home screen/telepon masuk; auto-save skor & durasi match terakhir saat masuk background (localStorage).

## 6. Risiko & Catatan

- **Waktu mepet:** kompetisi buka 7 Des 23:00 WIB, tutup 8 Des 23:00 WIB — hanya ~24 jam jendela build+submit. Tahap 2–6 harus jalan cepat setelah Yoga setuju Tahap 1; bila Yoga terlambat setuju, scope dipangkas ke 3v3 atau durasi match tetap 2 menit (tanpa ubah inti).
- **Kiper AI terlalu kuat/lemah** — tuning di Tahap 5 (kecepatan kiper vs power shoot).
- **Kontrol sentuh menutupi pitch** — joystick di kiri bawah, tombol di kanan bawah, pitch full-width di atasnya; uji di HP 6 inci.
- **Pelajaran Warung Senja:** rotasi otomatis + timeout audio wajib dipertahankan; regresi Playwright 0 error sebelum submit.

---

*Folder proyek: `~/workspace/goals/make-fun-coding-bounties/hidden_files/best-soccer-game-20261207/`*
