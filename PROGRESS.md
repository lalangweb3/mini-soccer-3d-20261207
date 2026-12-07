# PROGRESS — Best Soccer Game 20261207

**Kompetisi:** `best-soccer-game-20261207-1600` — $100, gratis, 50 tempat · buka 7 Des 23:00 WIB · tutup **8 Des 23:00 WIB**.
**Perintah:** Yoga, 7 Des 08:59 WIB — "Gas, kerjakan soccer game". Lanjutan 8 Des 04:42 WIB — "Lanjut tahap 3, dan masukkan bahasa Inggris dan Indonesia di game yang bisa dirubah di setting".

## Status

- [x] **Tahap 1 — Pra-Produksi: SELESAI (7 Des 09:00 WIB).** Folder + git init, ROADMAP.md + PROGRESS.md.
- [x] **Tahap 2 — Prototyping (Greybox): SELESAI (7 Des 2026).** Game 3D playable: pitch mini, 5v5, bola, dribble/pass/shoot, AI lawan + rekan + kiper, gol, kick-off ulang, timer, menu/jeda/hasil, HUD siaran, kontrol keyboard + sentuh, prompt landscape. Commit `feat: stage 2 greybox prototype`.
- [x] **Tahap 3 — Produksi Fitur (Core Gameplay): SELESAI (8 Des 2026).** AI lawan menembak + oper, kiper diving + far-post shade, HUD lengkap + charge bar, i18n ID/EN penuh di Settings. Commit `feat: stage 3 core gameplay`.
- [ ] Tahap 4 — Aset Visual & Audio: belum mulai.
- [ ] Tahap 5 — Testing & Polishing: belum mulai.
- [ ] Tahap 6 — Build & Submit: belum mulai (submit sebelum 8 Des 23:00 WIB).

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

## Cara tes

```bash
node serve.ts                 # buka http://localhost:8080 (desktop Chrome)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # dossier kit
```

Playwright butuh Chromium di `.tools/` (di-gitignore) — `node .tools/playtest.mjs`. Probe AI — `node .tools/probe-ai.mjs`.

## Langkah berikut

**HARD STOP.** Tunggu Yoga menyetujui Tahap 3 → baru mulai Tahap 4 (aset visual low-poly + SFX). Submit Tahap 6 sebelum 8 Des 23:00 WIB.
