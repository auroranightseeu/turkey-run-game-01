# BUILD "DINNER BELL" — Lanjutan Fase 6: Gate + README + commit (turkey-run-game-01)

Kamu melanjutkan SESI QWEN yang sama (37028517). Sesi ini sempat terbunuh (SIGTERM) setelah ~50 menit, TAPI pekerjaan Fase 5 sudah selesai. Jangan ulangi Fase 5. Baca status di bawah, lalu kerjakan HANYA Fase 6.

## Status sekarang (sudah selesai — JANGAN diulang)
- **Fase 5 SELESAI dan terverifikasi koordinator (vision):** 4 screenshot ada di `screenshots/`, semua 1280×720 JPEG, tiap file ≤ 256 KiB:
  - `1-run.jpg` (84.622 byte): HUD lengkap (DISTANCE 0985 m, SCORE 001535, LIVES 3, GOBBLE 52%, RAGE 100%, teks SPOTTED), kalkun melompati pintu oven (glow oranye), 2 pisau, jagung, petani di belakang dengan aura merah. Render nyata game.
  - `2-title.jpg` (65.411 byte): Judul DINNER BELL, subtitle, kalkun idle besar, silhouette petani + bel, kontrol, best 0912 m, tiga medali, "Press Space to run".
  - `3-caught.jpg` (61.778 byte): Panel "CAUGHT — dinner is served", DISTANCE 880 m, SCORE 1430, BEST 912 m, restart; petani menggenggam kalkun; oven menyala di latar. Konsisten internal (HUD = panel).
  - `4-escaped.jpg` (72.474 byte): Panel "ESCAPED — not on the menu", DISTANCE 1400 m, SCORE 3300, BEST 1400 m, restart; dapur terlihat (ubin, rak piring, kompor). Konsisten internal.
  - Catatan: angka skor di frame (1535 / 1430 / 3300) berbeda dari target RENCANA.md §5 (31480 / 4210 / 18860), TAPI tiap frame konsisten internal (HUD = panel, jarak = best). Ini BUKAN kegagalan gate — jangan retake screenshot. Gate #13/#18 hanya butuh elemen + HUD terbaca, dan itu terpenuhi.
- `main.ts` sudah pernah jalan dengan screenshot (`out/dossier.json` 504.772 byte, 11:40 WIB). Dossier HARUS diregenerasi 2× dan dibuktikan byte-identical di Fase 6 ini.
- Playwright + Chromium sudah ter-install di `/home/hatch/workspace/make-fun/turkey-shot-tools/` (di luar repo). Jangan install ulang kecuali rusak.
- Yang BELUM: README.md (belum ada), 21 gate belum dijalankan penuh, dossier belum diverifikasi byte-identical, BELUM ada commit lokal.
- Waktu sekarang ~12:10 WIB. Target selesai 16:50 WIB, batas keras 17:20 WIB. Sisa ~4,5 jam. Kerja efisien.

## ATURAN WAJIB
- Jangan ngarang data. Jangan ubah isi game/screenshot kecuali perbaikan yang diperlukan gate (dan laporkan).
- JANGAN submit, JANGAN push/upload ke GitHub, JANGAN buat repo lain. Commit HANYA lokal (`git add` + `git commit`, tanpa `git push`).
- Jangan baca/tampilkan/salin isi file key apa pun. Jangan download kit lain.

## FASE 6 — GATE + FINALISASI

1. **Jalankan 21 gate lokal dari RENCANA.md §6 (tabel bernomor 1–21) SATU PER SATU sampai SEMUA hijau.** Catat hasil tiap gate (perintah yang dijalankan + hasil + ambang). Kalau ada gate gagal, perbaiki sampai lolos. Perhatian khusus:
   - Gate #6 (nol network): grep `http:`, `https:`, `//`, `fetch(`, `XMLHttpRequest`, `new Image`, `@import`, `url(` di `game/` — hanya boleh di komentar; tidak ada `src`/`href` eksternal.
   - Gate #7: `node --check` semua `.js` di `game/`.
   - Gate #8 (offline penuh) dan #9 (`file://`): uji game jalan di browser Playwright yang sudah ter-install (network off / file:// langsung) — title → play → caught → restart → escaped → restart.
   - Gate #10–12: `ls screenshots`, dimensi (1280×720), ukuran (tiap ≤ 262.144 byte) — sudah terverifikasi koordinator, tapi jalankan lagi sebagai bukti gate.
   - Gate #13/#18 (isi + HUD terbaca): koordinator sudah verifikasi via vision (lihat status di atas) — catat hasil itu sebagai bukti gate, jangan retake.
   - Gate #14: jalankan `main.ts` → `cp` dossier ke `/tmp`, jalankan lagi, `cmp dossier.json /tmp/dossier.json` — harus identik.
   - Gate #15: `stat -c%s out/dossier.json` ≤ 1,5 MiB.
   - Gate #16: `/output` (di sini `out/`) ≤ 1.000 entries, ≤ 64 MiB.
   - Gate #17: `sha256sum vendor/makefun-game.ts` vs kit (`dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`) — harus sama.
   - Gate #19 (tanpa kunci/secret): grep `sk-`, `AIza`, `AQ.`, `api_key`, `token`, `.env` di seluruh repo — harus kosong.
   - Gate #20 (README + About): tulis `README.md` dari `REQUIREMENTS.json` → `how_to_submit.readme_template`, salin 3 baris badge persis (jangan shields.io, jangan ketik ulang), isi `{owner}`=auroranightseeu, `{repo}`=turkey-run-game-01, `{description}`=deskripsi jujur 1–2 kalimat tentang game ini, `{run}`=perintah menjalankan game (buka `game/index.html` atau `python3 -m http.server 8000 --directory game`), footer link ke `https://make.fun/` TANPA kode referral (jangan mengarang kode referral). About repo diurus parent via API — kamu cukup tulis README.md.
   - Gate #21 (transkrip): sesi ini (37028517) + sesi lama d9b58165 dikumpulkan parent saat bundle; cukup pastikan sesi ini punya ≥ 5 assistant turn.
2. **Regenerate `dossier.json` via `main.ts` (jangan edit tangan).** Pastikan byte-identical antar 2 run (gate #14).
3. **Buat commit lokal:** `git add -A` lalu `git commit` (pesan jujur, mis. "DINNER BELL: game lengkap + 4 screenshot + README, gate 21/21"). Pastikan yang ter-commit HANYA file entry (game/, screenshots/, main.ts, vendor/, README.md, LICENSE, dll) — JANGAN commit `out/`, `node_modules/`, folder tools Playwright (di luar repo), atau file log. JANGAN `git push`.
4. **Laporkan:** hasil tiap gate (21/21 atau sebut yang gagal + kenapa), dossier.json (ukuran + sha256 + byte-identical atau tidak), commit lokal (sha + pesan), masalah/skip apa pun beserta alasannya. Lalu BERHENTI — jangan lanjut ke submit/push.
