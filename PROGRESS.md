# PROGRESS — Best Soccer Game 20261207

**Kompetisi:** `best-soccer-game-20261207-1600` — $100, gratis, 50 tempat · buka 7 Des 23:00 WIB · tutup **8 Des 23:00 WIB**.
**Perintah:** Yoga, 7 Des 08:59 WIB — "Gas, kerjakan soccer game". Lanjutan 8 Des 04:42 WIB — "Lanjut tahap 3, dan masukkan bahasa Inggris dan Indonesia di game yang bisa dirubah di setting".

## Status

- [x] **Tahap 1 — Pra-Produksi: SELESAI (7 Des 09:00 WIB).** Folder + git init, ROADMAP.md + PROGRESS.md.
- [x] **Tahap 2 — Prototyping (Greybox): SELESAI (7 Des).** Game 3D playable: pitch mini, 5v5, bola, dribble/pass/shoot, AI lawan + rekan + kiper, gol, kick-off ulang, timer, menu/jeda/hasil, HUD siaran, kontrol keyboard + sentuh, prompt landscape.
- [x] **Tahap 3 — Produksi Fitur: SELESAI (8 Des).** AI lawan menembak + oper, kiper diving + far-post shade, HUD lengkap + charge bar, i18n ID/EN penuh di Settings (50+ kunci).
- [x] **Tahap 4 — Aset Visual & Audio: SELESAI (8 Des).** Nomor punggung 1/7/9/10/11, selebrasi gol, replay gol (slow-mo + kamera push-in + badge TAYANGAN ULANG), jejak bola, kilau gol, BGM sintetis + murmur penonton (bisa dimatikan), guard audio 30 dtk.
- [x] **Tahap 5 — Testing & Polishing: SELESAI (8 Des).** Crowd di tribun gelap (emissive + titik HP), D-pad, loading bar, quality scaler + FPS cap, hitstop, trauma² shake, perbaikan bola over-bar + elapsed ganda.
- [x] **Tahap 6 — Build & Submit: SELESAI (8 Des 2026).** Crowd jadi figur penonton low-poly; vendor Three.js min; README + badge; owner.json; verifikasi final Playwright hijau; **SUBMIT DITERIMA — lihat bawah.**

## Ringkasan build

**Game:** Mini Soccer 3D (Three.js r160, WebGL2, ES modules, tanpa build step, tanpa network). Metro FC (biru) vs Aurora United (merah), 5v5 vs AI, match 2 menit (pilihan 1/2/3), landscape + prompt putar HP, i18n ID/EN, D-pad/joystick, replay gol, BGM + murmur penonton. **100% prosedural/sintetis** (tanpa aset eksternal). Build `game/` 789.372 byte (< 20 MB).

**Perbaikan crowd (koreksi Yoga, 8 Des 05:28 WIB — "penonton terlihat seperti titik-titik"):** `CrowdSpectators` — 1.260 figur duduk low-poly (badan kotak + kepala bola + rambut) di semua baris ke-4 tribun, 3× InstancedMesh (3 draw call), 16 warna baju / 6 kulit / 5 rambut, emissive halus (0,22/0,30); tekstur titik dihapus; `CrowdPhones` jadi aksen (84 titik). Screenshot tribun gelap diverifikasi langsung: terbaca sebagai PENONTON. Commit `93e8755` (`fix: crowd as seated low-poly spectators`).

**Verifikasi final (Playwright, 8 Des):** `node .tools/playtest.mjs` EXIT 0, 0 error konsol/404; crowd 1.260/84; regresi penuh hijau (i18n ID→EN→ID, musik, D-pad, gerak, pass, gol + replay, restart, timer habis → "METRO FC MENANG" 2–0, jeda, mobile landscape, portrait prompt). 4 screenshot final dilihat langsung (`screenshots/`: 1-start, 2-play, 3-goal, 4-end).

## Hasil Tahap 6 — SUBMIT DITERIMA

- **Submission id:** `01a252b8-4be7-7645-9924-3c55b06a0b9c`
- **Claim code:** `AF-S3QBV-3GXGH-BJJ8M-6266R` (privat — hanya entrant yang melihatnya)
- **Status:** `checked` — **lolos semua validity check** (round 1); outcome belum diputuskan (blind rounds). Grading dev phase berjalan.
- **Commit:** `3d103c524f3422557052ffd245b63d3011e34c2e` (HEAD, sudah push). Repo: https://github.com/lalangweb3/mini-soccer-3d-20261207 (public, dibuat 2026-12-07T16:04:48Z, setelah buka).
- **Judul entry:** MINI SOCCER. Payout wallet: `9DCxCEmfoaYsrDuMGaRbFTB3mZtm4BCmDb5NVXpVsDbw`.
- **Transcripts:** bundle `best-soccer-game-transcripts.tar.gz` (1.850.897 byte, sha256 `b2cd846e…`), 8 sesi (7 muse-app + 1 zazen/Freebuff). `thinking_reproduces` **96,9%** (3.266/3.368 baris authored, main.ts 23 baris authored) — jauh di atas batas 30%.
- **Checks server (semua pass):** account_wallet, competition_open, quota, form, entry_signature, repo_owner, repo_public, license_osi (MIT), repo_created_after_open, commit_in_repo, duplicate_snapshot, security_audit, repo_readme (3 badge live), repo_about, transcripts_present/recorded, thinking_wellformed/in_window/committed/reproduces/turns/priced/revised/own_work, transcripts_run_record.
- **Blind rounds:** skor tampil setelah round 2 dari 4 dinilai (cutoff 2026-12-08T04:00:00Z). Cek rank/skor: `makefun rounds best-soccer-game-20261207-1600`. Hasil final jatuh tempo 2026-12-23T16:00:00Z. Entries tutup 2026-12-08T16:00:00Z.
- **Perjalanan submit:** percobaan pertama ditolak 422 `repo_about` (topics GitHub belum ada `makefun`) — tidak dihitung kuota; diperbaiki via `gh repo edit` (deskripsi + homepage make.fun + topics makefun,ai-agents,bounties,games), lalu submit ulang diterima. Owner.json sempat ditambah kunci `wallet` agar `repo_owner` lolos (commit `3d103c52`).

## Cara tes

```bash
node serve.ts                 # buka http://localhost:8080 (desktop Chrome)
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # dossier kit
node .tools/playtest.mjs      # Playwright (Chromium di .tools/, di-gitignore)
makefun status --submission 01a252b8-4be7-7645-9924-3c55b06a0b9c   # status entry
makefun rounds best-soccer-game-20261207-1600                    # rank/skor setelah round 2
```
