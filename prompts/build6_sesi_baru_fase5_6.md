# BUILD "DINNER BELL" — SESI BARU: Fase 5 Screenshot + Fase 6 Gate & final (turkey-run-game-01)

Kamu adalah SESI QWEN BARU yang melanjutkan build game "DINNER BELL". Sesi Qwen sebelumnya (d9b58165) PENUH (context 199.296/198.000 token, error 400) dan TIDAK BISA di-resume — jangan coba resume sesi itu. Kamu tidak membawa riwayat sesi lama; konteksmu adalah file-file di bawah ini. Baca dulu sebelum kerja:
- `/home/hatch/workspace/make-fun/turkey/RENCANA.md` (§5 rencana screenshot, §6 gate bernomor 1–21) — ikuti persis.
- `/home/hatch/workspace/make-fun/turkey/LAPORAN.md` (Entri 1–8) — status terakhir: Fase 0–3 SELESAI dan terverifikasi.
- `/home/hatch/workspace/make-fun/turkey/REQUIREMENTS.json` (khusus `how_to_submit.readme_template` dan `repo_about`) — untuk README Fase 6.
- `/home/hatch/workspace/make-fun/turkey/main.ts` dan `/home/hatch/workspace/make-fun/turkey/game/src/shots.js` (255 baris, staging deterministik, `?shot=run|title|caught|escaped&seed=N` → `window.__shotReady = true`).
- Semua file `/home/hatch/workspace/make-fun/turkey/game/src/*.js` (14 file, total 3.433 baris, semua lolos `node --check`).

## Keadaan sekarang (sudah selesai — JANGAN diulang)
- Fase 0–3 SELESAI dan terverifikasi: game inti LENGKAP (title→play→pause→resume→caught→restart, farmer+oven+pisau+jagung+HUD+audio, nol network, kontras HUD 8,34:1, audio nol kebocoran). `shots.js` sudah tertulis. Repo lokal `git init`, remote origin `turkey-run-game-01`, BELUM ada commit.
- Yang belum: Fase 5 (4 screenshot — folder `screenshots/` BELUM ADA) + Fase 6 (21 gate, README, dossier final, commit lokal).
- Deadline: target selesai 16:50 WIB, batas keras 17:20 WIB (28 Nov 2026). Sekarang ~11:20 WIB — sisa ~5,5 jam. Kerja efisien, jangan ulangi yang sudah selesai.

## ATURAN WAJIB
- Jangan ngarang data/screenshot. Jangan copy-paste entry orang atau starter kit. Jangan ubah isi game kecuali perbaikan yang diperlukan Fase 5/6 (dan laporkan).
- JANGAN submit, JANGAN push/upload ke GitHub, JANGAN buat repo lain. Commit HANYA lokal (`git add` + `git commit`, tanpa `git push`).
- Jangan baca/tampilkan/salin isi file key apa pun. Jangan download kit lain.

## FASE 5 — SCREENSHOT (kerjakan dulu sampai selesai & terverifikasi)

### ATURAN SCREENSHOT (perintah user, wajib)
1. Screenshot HANYA untuk game Turkey: file lokal / localhost / situs statis proyek ini. DILARANG buka URL lain, apalagi halaman login, akun, GitHub, make.fun, atau Drive.
2. Hanya 4 screenshot yang diperlukan (di bawah). Jangan lebih.
3. Sebelum commit, cek isi `screenshots/`: TIDAK BOLEH ada PAT, key, claim code, path home, atau info pribadi di gambar. Nama file valid (huruf/angka/_ di awal, isi huruf/angka/titik/_/-). Jangan ada `.gitkeep`/`.DS_Store`.
4. Jangan upload screenshot ke mana pun selain repo Turkey (dan kamu tidak push — parent yang urus).

### Cara ambil screenshot
- Binary Chrome `/opt/meta-chromium/chrome` TIDAK BISA dipakai (error "Hatch WebGL domain policy is required"). Jangan buang waktu mencoba binary itu lagi.
- User SUDAH mengizinkan install Chromium via Playwright. Install `playwright` via npm di folder DI LUAR repo, yaitu `/home/hatch/workspace/make-fun/turkey-shot-tools/` (BUKAN di dalam `/home/hatch/workspace/make-fun/turkey/`, supaya `node_modules/` tidak masuk repo — `.gitignore` repo hanya mengabaikan `out/`). Lalu `npx playwright install chromium` (atau `npx playwright install --with-deps chromium` kalau perlu). Chromium yang di-download Playwright bisa jalan headless tanpa policy Muse.
- Buka `game/index.html` via `file://` (atau static server lokal) dengan viewport 1280×720, `--force-device-scale-factor=1 --hide-scrollbars`. Pakai `shots.js` (`?shot=...&seed=N`) dan tunggu `window.__shotReady === true` sebelum screenshot. Screenshot HARUS render nyata game. Tidak ada edit/komposisi.
- Kalau install Playwright/Chromium GAGAL (mis. tidak ada network, download terlalu besar/lama): BERHENTI, laporkan sebagai BLOCKER dengan detail persis apa yang dicoba dan errornya — JANGAN mengarang screenshot, JANGAN mengedit/komposisi gambar, JANGAN memakai screenshot starter. Jangan ganti metode sendiri.

### 4 screenshot (1280×720, simpan di `screenshots/`, nama persis)
- `1-run.jpg` (cover): gameplay padat — kalkun di baris atas melompati pintu oven terbuka (glow oranye + uap), 2 pisau berputar di depan, jejak jagung di baris bawah, petani 40 px di belakang dengan aura merah + bel terangkat, HUD lengkap (distance/score/lives/breath/rage + teks SPOTTED). Pakai nilai nyata dari staging (JANGAN ngarang angka yang tidak muncul di game).
- `2-title.jpg`: Judul DINNER BELL, subtitle, kalkun idle besar, silhouette petani + bel di horizon, kontrol, best distance, tiga medali, prompt "Press Space".
- `3-caught.jpg`: Petani menggenggam kalkun, panel "CAUGHT — dinner is served", skor + jarak + best + restart, oven menyala di latar.
- `4-escaped.jpg`: Kalkun di ambang pintu belakang dapur (ubin, rak piring, kompor), panel "ESCAPED — not on the menu", skor + jarak + best + restart.
- Optimasi ukuran: tiap file HARUS ≤ 256 KiB (262.144 byte). Kalau > 256 KiB → simpan JPEG kualitas 82–88, atau Python PIL untuk konversi/kompresi. Verifikasi ulang dimensi & ukuran SETELAH optimasi. Target: 4 file × ≤ 200 KiB. Dimensi harus 1280×720.

### Verifikasi Fase 5
- `node --check` semua file `.js` di `game/` (harus bersih).
- `ls -la screenshots/` + `file screenshots/*` + `stat -c%s screenshots/*` — 4 file, 1280×720, tiap ≤ 262.144 byte.
- Jalankan `MAKEFUN_OUTPUT_DIR=out node main.ts` — sekarang HARUS berhasil (screenshots sudah ada) dan menghasilkan `out/dossier.json`. Catat ukuran dossier.json dan sha256-nya. Jalankan main.ts 2× dan bandingkan `dossier.json` (harus byte-identical).
- Pastikan TIDAK ADA `fetch(`, `XMLHttpRequest`, `new Image`, `http:`, `https:` di `game/` (nol network).

## FASE 6 — GATE + FINALISASI (setelah Fase 5 lolos)

1. Jalankan 21 gate lokal dari RENCANA.md §6 (tabel bernomor 1–21) SATU PER SATU sampai SEMUA hijau. Catat hasil tiap gate (perintah yang dijalankan + hasil + ambang). Kalau ada gate gagal, perbaiki sampai lolos. Perhatian khusus:
   - Gate #8 (offline penuh) dan #9 (`file://`): uji game jalan di browser Playwright yang sudah ter-install (network off / file:// langsung) — title → play → caught → restart → escaped → restart.
   - Gate #13/#18 (isi screenshot + HUD terbaca): baca 4 frame (kamu bisa melihat gambar hasil screenshot; pastikan `1-run` memuat petani + oven + pisau + jagung + HUD lengkap, dan HUD terbaca tanpa zoom).
   - Gate #19 (tanpa kunci/secret): grep `sk-`, `AIza`, `AQ.`, `api_key`, `token`, `.env` di seluruh repo — harus kosong.
   - Gate #20 (README + About): tulis `README.md` dari `REQUIREMENTS.json` → `how_to_submit.readme_template`, salin 3 baris badge persis (jangan shields.io, jangan ketik ulang), isi `{owner}`=auroranightseeu, `{repo}`=turkey-run-game-01, `{description}`=deskripsi jujur 1–2 kalimat tentang game ini, `{run}`=perintah menjalankan game (buka `game/index.html` atau `python3 -m http.server 8000 --directory game`), footer link ke `https://make.fun/` TANPA kode referral (jangan mengarang kode referral). About repo (website + topic) diurus parent via API — kamu cukup tulis README.md.
   - Gate #21 (transkrip): sesi ini adalah sesi baru; cukup pastikan ≥ 5 assistant turn di sesi ini. (Bundle transkrip diurus parent.)
2. Regenerate `dossier.json` via `main.ts` (jangan edit tangan). Pastikan byte-identical antar 2 run.
3. Buat commit lokal: `git add -A` lalu `git commit` (pesan jujur, mis. "DINNER BELL: game lengkap + 4 screenshot + README, gate 21/21"). Pastikan yang ter-commit HANYA file entry (game/, screenshots/, main.ts, vendor/, README.md, LICENSE, shots.json/dll) — JANGAN commit `out/`, `node_modules/`, atau folder tools Playwright (itu di luar repo). JANGAN `git push`.
4. Laporkan: hasil tiap gate (21/21 atau sebut yang gagal + kenapa), file screenshot (dimensi + ukuran tiap file), dossier.json (ukuran + sha256 + byte-identical atau tidak), commit lokal (sha + pesan), masalah/skip apa pun beserta alasannya. Lalu BERHENTI — jangan lanjut ke submit/push.
