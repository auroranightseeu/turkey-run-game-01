# BUILD "DINNER BELL" — Fase 5: Screenshot SAJA (turkey-run-game-01)

Kamu melanjutkan build game "DINNER BELL". Fase 0–3 selesai dan terverifikasi. `shots.js` sudah ditulis (255 baris, staging deterministik). TAPI run sebelumnya mati dengan error "service is busy" sebelum screenshot diambil, dan folder `screenshots/` saat ini tidak ada. Baca dulu:
- `/home/hatch/workspace/make-fun/turkey/RENCANA.md` (§5, §6 gate #10–#13) — rencana screenshot dan gate, ikuti persis.
- `/home/hatch/workspace/make-fun/turkey/game/src/shots.js` — staging yang sudah ada; baca dan perbaiki/lengkapi kalau perlu (pastikan `?shot=run|title|caught|escaped&seed=N` memajukan dunia dengan autopilot sampai frame yang diinginkan, lalu set `window.__shotReady = true`).

## TUGAS (hanya screenshot — JANGAN kerjakan juice/polish lain)

1. Buat folder `screenshots/` di folder kerja kalau belum ada.

2. **CARA AMBIL SCREENSHOT — BACA BAIK-BAIK:**
   - Binary Chrome `/opt/meta-chromium/chrome` TIDAK BISA dipakai — gagal startup dengan error "Hatch WebGL domain policy is required for browser startup". Jangan buang waktu mencoba binary itu lagi.
   - Cari cara lain untuk me-render `game/index.html` di 1280×720 dan menyimpan PNG/JPEG. Coba urut dari yang paling mungkin berhasil:
     a. Install `puppeteer` atau `playwright` via npm (di folder kerja `/home/hatch/workspace/make-fun/turkey/`, BUKAN di repo game) — paket itu mendownload Chromium sendiri yang bisa jalan headless tanpa policy Muse. Pakai itu untuk membuka `game/index.html` (via `file://` atau static server) dan screenshot.
     b. Kalau (a) gagal (mis. tidak ada network untuk download Chromium, atau download terlalu besar/lama), laporkan sebagai BLOCKER dengan detail persis apa yang dicoba dan errornya — JANGAN mengarang screenshot, JANGAN mengedit/komposisi gambar, JANGAN memakai screenshot starter.
   - Screenshot HARUS render nyata game. Tidak ada edit/komposisi.

3. Ambil 4 screenshot 1280×720 sesuai RENCANA.md §5, simpan di `screenshots/` dengan nama persis:
   - `1-run.jpg` (cover): gameplay padat — kalkun di baris atas melompati pintu oven terbuka (glow oranye + uap), 2 pisau berputar di depan, jejak jagung di baris bawah, petani 40 px di belakang dengan aura merah + bel terangkat, HUD lengkap (distance/score/lives/breath/rage + teks SPOTTED kalau rage penuh). Pakai nilai nyata dari staging (JANGAN ngarang angka yang tidak muncul di game).
   - `2-title.jpg`: Judul DINNER BELL, subtitle, kalkun idle besar, silhouette petani + bel di horizon, kontrol, best distance, tiga medali, prompt "Press Space".
   - `3-caught.jpg`: Petani menggenggam kalkun, panel "CAUGHT — dinner is served", skor + jarak + best + restart, oven menyala di latar.
   - `4-escaped.jpg`: Kalkun di ambang pintu belakang dapur (ubin, rak piring, kompor), panel "ESCAPED — not on the menu", skor + jarak + best + restart.

4. Optimasi ukuran: tiap file HARUS ≤ 256 KiB (262.144 byte). Kalau > 256 KiB → simpan sebagai JPEG kualitas 82–88, atau pakai Python PIL untuk konversi/kompresi. Verifikasi ulang dimensi & ukuran SETELAH optimasi. Target: 4 file × ≤ 200 KiB. Dimensi harus 1280×720.

5. Verifikasi:
   - `node --check` semua file `.js` di `game/` (harus bersih).
   - `ls -la screenshots/` + `file screenshots/*` + `stat -c%s screenshots/*` — 4 file, 1280×720, tiap ≤ 262.144 byte.
   - Jalankan `MAKEFUN_OUTPUT_DIR=out node main.ts` — sekarang HARUS berhasil (screenshots sudah ada) dan menghasilkan `out/dossier.json`. Catat ukuran dossier.json dan sha256-nya.
   - Jalankan main.ts 2× dan bandingkan `dossier.json` (harus byte-identical).
   - Pastikan TIDAK ADA `fetch(`, `XMLHttpRequest`, `new Image`, `http:`, `https:` di `game/` (nol network).

6. Laporkan: cara screenshot yang berhasil dipakai (atau blocker kalau gagal), file screenshot apa saja (dimensi + ukuran tiap file), hasil `main.ts` + ukuran/sha dossier.json + byte-identical atau tidak, hasil tiap verifikasi, dan masalah apa pun. JANGAN lanjut ke Fase 6 (gate final) — berhenti setelah screenshot selesai dan terverifikasi.
