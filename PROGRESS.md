# PROGRESS — Best Soccer Game 20261207

**Kompetisi:** `best-soccer-game-20261207-1600` — $100, gratis, 50 tempat · buka 7 Des 23:00 WIB · tutup **8 Des 23:00 WIB**.
**Perintah:** Yoga, 7 Des 08:59 WIB — "Gas, kerjakan soccer game". Lanjutan 7 Des — "Lanjutkan Tahap 2 sampai selesai."

## Status

- [x] **Tahap 1 — Pra-Produksi: SELESAI (7 Des 09:00 WIB).** Folder + git init, ROADMAP.md + PROGRESS.md.
- [x] **Tahap 2 — Prototyping (Greybox): SELESAI (7 Des 2026).** Game 3D playable: pitch mini, 5v5, bola, dribble/pass/shoot, AI lawan + rekan + kiper, gol, kick-off ulang, timer, menu/jeda/hasil, HUD siaran, kontrol keyboard + sentuh, prompt landscape. Commit `feat: stage 2 greybox prototype`.
- [ ] Tahap 3 — Produksi Fitur: **belum mulai — HARD STOP, menunggu persetujuan Yoga.**
- [ ] Tahap 4 — Aset Visual & Audio: belum mulai.
- [ ] Tahap 5 — Testing & Polishing: belum mulai.
- [ ] Tahap 6 — Build & Submit: belum mulai (submit sebelum 8 Des 23:00 WIB).

## Hasil Tahap 2

**Stack:** Three.js r160 (WebGL2) di-vendor lokal, ES modules, tanpa build step, tanpa network. Semua tekstur/suara dibuat runtime (canvas + Web Audio).

**File:**
- `game/index.html`, `game/style.css` — HUD score bug, menu, jeda, hasil, banner GOL/KICK-OFF, kontrol sentuh, prompt portrait.
- `game/src/game.js` — simulasi 5v5, input, AI, fisika bola, gol, timer, kamera broadcast, auto-switch pemain.
- `game/src/builders.js` — pitch bergaris, gawang + jala, papan iklan, tribun, floodlight, pemain low-poly, bola, confetti.
- `game/src/audio.js` — SFX sintetis (tendangan, pass, peluit, sorakan gol, wasit akhir).
- `game/vendor/three.module.js` — Three.js.
- `main.ts`, `serve.ts`, `vendor/makefun-game.ts`, `LICENSE`, `.makefun/owner.json` — init kit make.fun.
- `screenshots/` — 4 render asli (start, mid-play, gol, end), JPEG < 256 KB.

**Fitur yang jalan:** gerak 8 arah; pemain terdekat bola otomatis aktif; pass ke rekan terbaik + auto-switch ke penerima; shoot dengan power charge (tahan) dan arah ke pojok gawang; tackle saat menyentuh bola lawan; AI lawan mengejar/menekan/pass/shoot; rekan AI membuka ruang; kiper AI memposisikan diri, menangkap, menepis, dan menyapu; gol + skor + confetti + screen shake; kick-off otomatis setelah gol; timer hitung mundur 1/2/3 menit; layar hasil dengan skor, tembakan, penguasaan; jeda (ESC/tombol), auto-pause saat tab hilang; suara on/off, durasi, dan kontrol sentuh tersimpan di localStorage; prompt "Putar perangkat" saat portrait.

## Verifikasi (Playwright, Chromium 131 headless + SwiftShader)

Perintah: `node .tools/playtest.mjs` (butuh server lokal; lihat bawah).

| Cek | Hasil |
| --- | --- |
| Menu tampil, canvas WebGL, 10 pemain, 0 error konsol/404 | ✅ |
| Kick-off → play, timer berjalan (119.8 dtk) | ✅ |
| Gerak keyboard (W+D) menggeser pemain aktif 5.07 unit | ✅ |
| Pass (X) memindahkan bola ke rekan + switch kontrol | ✅ |
| Shoot charge (SPACE ditahan) charge=1.0, tembakan tercatat, gol | ✅ |
| Deteksi gol + skor + kick-off otomatis | ✅ (2–0, kembali kick-off → play) |
| Timer habis → layar akhir (judul, skor, statistik) | ✅ |
| Jeda/lanjut via ESC | ✅ |
| Mobile landscape 844×390: kontrol sentuh tampil, joystick menggerakkan pemain, tombol PASS ada | ✅ |
| Portrait 390×844: prompt putar perangkat tampil, tombol lanjut berfungsi | ✅ |
| Screenshot | 4 render asli: menu, mid-play, GOL, end |
| `main.ts` | `MAKEFUN_OUTPUT_DIR=out node main.ts` → `out/dossier.json` (4 gambar, 7 file game, 1.4 MB) |

Catatan performa: FPS terukur di renderer **software SwiftShader** hanya ~1.6 FPS, jadi angka itu bukan acuan perangkat nyata; uji FPS GPU/HP masuk Tahap 5.

## Cara tes

```bash
node serve.ts                 # buka http://localhost:8080 (desktop Chrome)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # dossier kit
```

Playwright butuh Chromium di `.tools/` (di-gitignore) — `node .tools/playtest.mjs`.

## Langkah berikut

**HARD STOP.** Tunggu Yoga menyetujui Tahap 2 → baru mulai Tahap 3 (AI tim lebih pintar, pergantian pemain, HUD lengkap/menu jeda final, power shoot & tackle tuning).
