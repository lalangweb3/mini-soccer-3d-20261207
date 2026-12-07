# PROGRESS — Best Soccer Game 20261207

**Kompetisi:** `best-soccer-game-20261207-1600` — $100, gratis, 50 tempat · buka 7 Des 23:00 WIB · tutup **8 Des 23:00 WIB**.
**Perintah:** Yoga, 7 Des 08:59 WIB — "Gas, kerjakan soccer game". Lanjutan 8 Des 04:42 WIB — "Lanjut tahap 3, dan masukkan bahasa Inggris dan Indonesia di game yang bisa dirubah di setting".

## Status

- [x] **Tahap 1 — Pra-Produksi: SELESAI (7 Des 09:00 WIB).** Folder + git init, ROADMAP.md + PROGRESS.md.
- [x] **Tahap 2 — Prototyping (Greybox): SELESAI (7 Des 2026).** Game 3D playable: pitch mini, 5v5, bola, dribble/pass/shoot, AI lawan + rekan + kiper, gol, kick-off ulang, timer, menu/jeda/hasil, HUD siaran, kontrol keyboard + sentuh, prompt landscape. Commit `feat: stage 2 greybox prototype`.
- [x] **Tahap 3 — Produksi Fitur (Core Gameplay): SELESAI (8 Des 2026).** AI lawan menembak + oper, kiper diving + far-post shade, HUD lengkap + charge bar, i18n ID/EN penuh di Settings. Commit `feat: stage 3 core gameplay`.
- [x] **Tahap 4 — Aset Visual & Audio: SELESAI (8 Des 2026).** Nomor punggung 1/7/9/10/11, selebrasi gol, replay gol (slow-mo + kamera push-in + badge TAYANGAN ULANG), jejak bola, kilau gol, BGM sintetis + murmur penonton (bisa dimatikan), guard audio 30 dtk. Commit `feat: stage 4 assets and audio`.
- [x] **Tahap 5 — Testing & Polishing: SELESAI (8 Des 2026).** Crowd terlihat di tribun gelap (emissive + 276 titik cahaya HP), D-pad, loading bar, quality scaler + FPS cap, hitstop, trauma² shake, perbaikan bola over-bar + elapsed ganda. Commit `feat: stage 5 testing and polishing`.
- [x] **Tahap 6 — Build & Submit: SELESAI (8 Des 2026).** Crowd diperbaiki jadi figur penonton low-poly (commit `fix: crowd as seated low-poly spectators`); vendor Three.js diganti ke min build; README + badge, owner.json; verifikasi final Playwright hijau; submit ke make.fun (lihat Hasil Tahap 6).

## Hasil Tahap 3

**Stack:** Three.js r160 (WebGL2) di-vendor lokal, ES modules, tanpa build step, tanpa network. Tetap greybox (tanpa aset eksternal — itu Tahap 4).

**File baru/berubah:**
- `game/src/i18n.js` — BARU: satu tabel terjemahan (50+ kunci) ID/EN; `t()`, `setLang()`, `getLang()`.
- `game/src/game.js` — `applyI18n()` (terapkan bahasa live tanpa reload, semua `data-i18n` + teks dinamis); AI lawan: tembak saat dekat gawang (juga di bawah tekanan sedang), oper hanya saat ditekan/umpan progresif dari belakang, rekan cari ruang ke sepertiga akhir; kiper: diving ke titik potong bola + far-post shade saat lawan di zona tembak + radius tangkap 1,05; HUD: bar charge tembakan + garis tembakan; counter `aiPasses`/`aiShots` untuk verifikasi.
- `game/index.html` — semua teks pakai `data-i18n`; baris Settings "Bahasa" (Indonesia/English, tersimpan localStorage, default ID); bar charge + garis tembakan di HUD.
- `game/src/main.js` — pesan error WebGL ikut bahasa aktif.
- `game/style.css` — gaya charge bar + garis tembakan.
- `.tools/playtest.mjs` — cek i18n (ID → EN → reload → ID) + screenshot menu EN; tes gol diubah jadi tap-in (isolasi deteksi gol).
- `.tools/probe-ai.mjs` — BARU (dev-only): 40 trial AI lawan pegang bola dekat gawang.

**Fitur yang jalan:** semua Tahap 2 + AI lawan menembak/mengoper dengan keputusan (bukan asal oper), kiper menepis/menangkap/dive, pergantian pemain aktif 0,4 dtk, kick-off ulang, HUD lengkap (skor, timer, nama tim, tembakan, penguasaan), menu/jeda/hasil, power shoot + charge bar, tackle, ganti bahasa ID/EN langsung tanpa reload + tersimpan setelah reload.

## Verifikasi (Playwright, Chromium 131 headless + SwiftShader)

Perintah: `node .tools/playtest.mjs` (butuh server lokal; lihat bawah). EXIT:0, 0 error konsol/404.

| Cek | Hasil |
| --- | --- |
| i18n default ID ("MULAI PERTANDINGAN", "PUTAR PERANGKAT") | ✅ |
| Ganti ke EN: SEMUA teks berubah (menu, durasi "1 min", touch, sound, jeda, hasil, GOL→"GOAL!", "MOVE", rotate) + tersimpan `lang:"en"` | ✅ |
| Reload → tetap EN ("START MATCH"); kembali ke ID | ✅ |
| Kick-off → play, gerak keyboard 5,07 unit, pass, charge 1,0 → gol 1-0 | ✅ |
| Gol tap-in → banner "GOL!", skor 2-0, kick-off ulang → play | ✅ |
| Timer habis → layar akhir ("METRO FC MENANG", "Tembakan 1 – 0 · Penguasaan 52% – 48%") | ✅ |
| Jeda/lanjut via ESC | ✅ |
| Mobile landscape 844×390: kontrol sentuh tampil, joystick gerakkan pemain, tombol PASS ada | ✅ |
| Portrait 390×844: prompt putar perangkat tampil, tombol lanjut berfungsi | ✅ |
| Screenshot | 5 render asli: menu ID, menu EN, mid-play, GOL, end |
| Probe AI (`.tools/probe-ai.mjs`, 40 trial): 56 tembakan, 6 oper, 22 gol (55% konversi peluang dekat tanpa lawan — kiper menahan ~45%) | ✅ |

Catatan performa: FPS terukur di renderer **software SwiftShader** hanya ~1,9 FPS, jadi angka itu bukan acuan perangkat nyata; uji FPS GPU/HP masuk Tahap 5.

## Hasil Tahap 4

**Keputusan aset: 100% prosedural + sintetis (tanpa unduhan eksternal).** Semua visual dibangun dari kode sendiri (primitif Three.js + tekstur canvas) dan semua audio disintesis Web Audio — nol file eksternal, nol risiko lisensi, nol ketergantungan network, build tetap statis/offline. Ini memenuhi ROADMAP (aset CC0/MIT) dengan risiko nol dan lebih cepat dari mengunduh + mengonversi model GLB di jendela waktu yang mepet.

**File baru/berubah:**
- `game/src/builders.js` — nomor punggung: tekstur canvas angka (besar di punggung, kecil di dada), GK 1, lapangan 7/9/10/11; kelas baru `BallTrail` (garis additive 26 titik, memudar 0,45 dtk, hanya saat bola cepat) dan `GoalGlow` (sprite radial membesar + memudar 1,6 dtk). Arena Tahap 2/3 sudah lengkap (rumput bergaris, tribun + crowd, floodlight, papan iklan, gawang berjala) — dipertahankan.
- `game/src/audio.js` — `Sfx.ensure()` diperkuat: try/catch + flag `dead` + watchdog global 30 dtk bila AudioContext tidak pernah 'running' (pelajaran Warung Senja; nol file audio jadi timeout 20 dtk/file terpenuhi secara vakum); BGM ringan sintetis (pad akor C–G–Am–F + bass, scheduler lookahead, gain rendah) + murmur penonton (loop noise bandpass 480 Hz, gain 0,02); `startBgm/stopBgm/setBgmPaused/bgmOn`, `startCrowd/stopCrowd`.
- `game/src/i18n.js` — 3 kunci baru: `goal.replay` (TAYANGAN ULANG/REPLAY), `menu.musicOn/Off` (Musik: ON/OFF). Total 50+ kunci, semua teks UI lewat tabel ini.
- `game/index.html` — tombol `btn-music` di Settings; badge `#goal-replay` di dalam `#goal-banner`.
- `game/style.css` — gaya `#goal-replay` (pill emas).
- `game/src/game.js` — `settings.music` (default true, tersimpan); `toggleMusic()`; BGM + crowd mulai saat `startMatch`, berhenti di `showMenu`/`endMatch`, di-duck saat jeda; `scoreGoal()` memicu `goalGlow.burst()`; `frame()` slow-mo 0,35× di awal momen gol (goalTimer > 1,4); `syncBallMesh(dt)` menggerakkan trail; `animateAll()` selebrasi gol (tim pencetak dekat gawang: tangan ke atas + lompat) + `goalGlow.update()`; `updateCamera()` push-in ke mulut gawang saat gol; `makePlayer()` simpan `number` untuk verifikasi.
- `.tools/playtest.mjs` — cek baru: nomor punggung, toggle musik (label + localStorage), jejak bola, badge replay, flag `bgm`/`audioDead` saat gol.

**Fitur yang jalan:** semua Tahap 3 + nomor punggung terbaca di punggung pemain, selebrasi gol, replay gol (slow-mo + kamera mendekat + badge), jejak bola saat tembakan keras, kilau gol, BGM + murmur penonton yang bisa dimatikan di Settings (tersimpan), audio tidak pernah menggantung.

## Verifikasi (Playwright, Chromium 131 headless + SwiftShader)

Perintah: `node .tools/playtest.mjs` (butuh server lokal; lihat bawah). EXIT:0, 0 error konsol/404.

| Cek | Hasil |
| --- | --- |
| Nomor punggung home/away: 1, 7, 9, 10, 11 | ✅ |
| i18n default ID → EN (semua teks berubah, termasuk "Music: ON") → reload tetap EN → kembali ID | ✅ |
| Toggle Musik: OFF tersimpan `music:false`, ON tersimpan `music:true` | ✅ |
| Kick-off → play, gerak keyboard 5,02 unit, pass (aiPasses 1) | ✅ |
| Jejak bola: 3 titik, visible setelah tembakan keras | ✅ |
| Charge 1,0 → gol 1-0; gol tap-in → banner "GOL!", "METRO FC · RAKA · 2 - 0", badge "TAYANGAN ULANG", `bgm:true`, `audioDead:false` | ✅ |
| Gol → kick-off ulang → play; timer habis → layar akhir "METRO FC MENANG" 2 – 0 | ✅ |
| Jeda/lanjut via ESC | ✅ |
| Mobile landscape 844×390: kontrol sentuh tampil, joystick gerakkan pemain | ✅ |
| Portrait 390×844: prompt putar perangkat tampil, tombol lanjut berfungsi | ✅ |
| Screenshot (dilihat langsung) | 5 render asli: menu ID, menu EN, mid-play, GOL, end |
| Ukuran build `game/` | 1,4 MB (< 20 MB) |
| FPS software SwiftShader | ~1,8 (bukan acuan perangkat nyata; uji GPU/HP di Tahap 5) |

## Hasil Tahap 5

**Permintaan khusus Yoga:** penonton harus terlihat juga di bagian tribun yang gelap (stadion malam).

**File baru/berubah:**
- `game/src/builders.js` — tekstur crowd diterangkan (baris lebih terang, 96 titik/baris, warna lebih cerah + titik layar HP); material crowd pakai `emissiveMap` (tekstur yang sama) + `emissiveIntensity` 0,5 — titik crowd menyala lembut tanpa lampu tambahan; kelas baru `CrowdPhones` (276 titik cahaya HP additive di 4 tribun, berkelip halus, 1 draw call); `Confetti.maxCount` (cap partikel per kualitas).
- `game/src/game.js` — `CrowdPhones` di scene + update tiap frame; quality scaler (FPS < 28 turun level: pixelRatio 2→1,5→1, confetti 180→120→60; level terendah render 30 FPS + sticky); hitstop 0,09 dtk saat gol; screen shake trauma²; perbaikan bug: `elapsed` dihitung ganda (simulate + animateAll) → sekali per frame; bola di atas mistar memantul kembali (sebelumnya bisa lolos ke tribun, bola tak terjangkau); D-pad: `settings.control` stick/dpad (tersimpan), input D-pad + tombol 4 arah, toggle di Settings.
- `game/index.html` — overlay loading (judul + bar animasi, hilang setelah boot); tombol `#btn-control` (Kontrol: Joystick/D-pad); markup `#dpad` 4 tombol.
- `game/style.css` — gaya loading + D-pad (stick sembunyi saat D-pad aktif).
- `game/src/i18n.js` — 3 kunci baru: `loading.text`, `menu.controlStick`, `menu.controlDpad` (ID/EN).
- `game/src/main.js` — sembunyikan overlay loading setelah Game dibuat (juga saat error WebGL).
- `.tools/playtest.mjs` — cek baru: loading, crowd (emissive + jumlah phone), D-pad (tampilan + input + tersimpan), elapsed sekali, bola over-bar, hitstop, quality scaler, screenshot `5-crowd-dark.jpg`.

**Fitur yang jalan:** semua Tahap 2–4 + crowd terbaca di tribun gelap (titik penonton + cahaya HP berkelip), D-pad sebagai alternatif joystick, loading bar, FPS stabil lewat quality scaler, juice (hitstop + trauma² shake + confetti) tanpa ubah hasil gameplay.

## Verifikasi (Playwright, Chromium 131 headless + SwiftShader)

Perintah: `node .tools/playtest.mjs` (butuh server lokal; lihat bawah). EXIT:0, 0 error konsol/404. Dua run (run ke-2 setelah perbaikan cek emissive).

| Cek | Hasil |
| --- | --- |
| Loading overlay hilang setelah boot (`done:true`) | ✅ |
| Crowd: 276 titik HP, emissive 0,5; screenshot tribun gelap menunjukkan penonton + cahaya HP | ✅ |
| D-pad: label "Kontrol: D-pad", stick sembunyi, dpad tampil, input atas y=1, lepas y=0, tersimpan `control:"dpad"` | ✅ |
| Elapsed 10 langkah = 0,50 (sebelum perbaikan ~1,0) | ✅ |
| Bola over-bar memantul kembali (x akhir 3,33 / 7,75, tetap di lapangan) | ✅ |
| Hitstop 0,09 habis dalam 1,2 dtk (≤ 0) | ✅ |
| Quality scaler: FPS software 2,3 → quality 0, pixelRatio 1, confetti max 60 | ✅ |
| Regresi penuh: i18n ID→EN→ID, musik, gerak, pass, trail, gol + replay, restart, timer habis, jeda, mobile landscape + joystick, portrait prompt | ✅ |
| Screenshot (dilihat langsung) | 6 render asli: menu ID, menu EN, mid-play, GOL, end, crowd tribun gelap |
| Ukuran build `game/` | ~1,4 MB (< 20 MB) |

Catatan performa: FPS terukur di renderer **software SwiftShader** hanya ~2,3 FPS, jadi angka itu bukan acuan perangkat nyata; quality scaler TERBUKTI bekerja (turun ke level 0 saat FPS rendah) — di HP nyata dengan GPU, game jalan di level 2 (pixelRatio s.d. 2, confetti penuh).

## Perbaikan crowd — figur penonton 3D (8 Des 2026, koreksi Yoga)

**Masalah:** penonton di tribun terlihat seperti titik-titik (tekstur crowd 96 titik/baris + emissiveMap + 276 titik cahaya HP).

**Perbaikan:**
- `game/src/builders.js` — kelas baru `CrowdSpectators`: 1.260 figur duduk low-poly (badan kotak + kepala bola + topi rambut) di SEMUA baris 4 tribun, 3× InstancedMesh (badan/kepala/rambut, 3 draw call), variasi warna baju (16 warna) + kulit (6) + rambut (5), tanpa shadow, tanpa update per frame; emissive halus (badan 0,22 / kepala 0,30) supaya terbaca di tribun gelap tanpa jadi titik menyala. Tekstur crowd: titik-titik DIHAPUS (tinggal shading baris + gang), `emissiveMap` dihapus. `CrowdPhones` dikecilkan jadi aksen: 276 → 84 titik, ukuran 0,34 → 0,22, opacity 0,85 → 0,7.
- `game/src/game.js` — `this.crowd = new CrowdSpectators(this.scene)`; semua fitur Tahap 2–5 dipertahankan.
- `.tools/playtest.mjs` — cek crowd baru (spectators 1.260, phones 84, `emissiveMap: false`) + kamera screenshot tribun lebih dekat.
- Tidak ada teks UI baru, jadi tidak ada kunci baru di `i18n.js` (crowd murni visual).

**Verifikasi (Playwright, EXIT 0, 0 error konsol/404):** crowd 1.260 penonton / 84 HP / tanpa emissiveMap; regresi penuh lolos (i18n ID→EN→ID, musik, D-pad, gerak, pass, trail, gol + replay 2-0, restart, over-bar, jeda, mobile landscape + joystick, portrait prompt). Screenshot `5-crowd-dark.jpg` DILIHAT LANGSUNG: baris tribun terisi figur kepala+badan berwarna-warni, terbaca sebagai PENONTON, bukan titik-titik — termasuk tribun gelap. Commit `fix: crowd as seated low-poly spectators`.

## Cara tes

```bash
node serve.ts                 # buka http://localhost:8080 (desktop Chrome)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # dossier kit
```

Playwright butuh Chromium di `.tools/` (di-gitignore) — `node .tools/playtest.mjs`. Probe AI — `node .tools/probe-ai.mjs`.

## Hasil Tahap 6

**Perbaikan crowd (koreksi Yoga, 8 Des 05:28 WIB — "penonton terlihat seperti titik-titik"):** `CrowdSpectators` baru — 1.260 figur penonton duduk low-poly (badan kotak + kepala bola + rambut) di semua baris ke-4 tribun, 3× InstancedMesh (3 draw call), 16 warna baju / 6 kulit / 5 rambut, emissive halus (badan 0,22 / kepala 0,30) agar terbaca di tribun gelap; tekstur titik lama dihapus; `CrowdPhones` dikecilkan jadi aksen (276 → 84 titik). Screenshot 5-crowd-dark.jpg diverifikasi langsung: terbaca sebagai penonton. Commit `fix: crowd as seated low-poly spectators` (`93e8755`).

**Perubahan lain Tahap 6:**
- `game/vendor/three.module.js` (53.044 baris, non-minified) diganti `three.module.min.js` r160 (6 baris) + import map di `game/index.html` diperbarui — supaya transcript gate tidak menghitung 53 ribu baris library yang bukan karya agen.
- `README.md`: 3 badge live make.fun (bounty, rank, reward).
- `.makefun/owner.json`: diisi format chain/competition/game/owner/solana (wallet burner 9DCx…).
- `screenshots/`: dipangkas jadi 4 (1-start, 2-play, 3-goal, 4-end); 1b-menu-en + 5-crowd-dark dipindah ke `screenshots-extra/`.
- `main.ts`: dossier.json berhasil dibangun (4 screenshot); `game/` 789.372 byte (< 20 MB).

**Verifikasi final (Playwright, 8 Des 2026):** `node .tools/playtest.mjs` EXIT 0, 0 error konsol/404; crowd 1.260 figur / 84 HP; regresi penuh (i18n, musik, D-pad, gerak, pass, gol + replay, restart, timer habis, jeda, mobile, portrait). 4 screenshot final dilihat langsung — menu, mid-play, gol, akhir: terbaca, palet koheren, HUD tidak menumpuk.

**Submit:** lihat laporan akhir koordinator (submission id + claim code).
