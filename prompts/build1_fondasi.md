# BUILD "DINNER BELL" — Fase 0: Fondasi (turkey-run-game-01)

Kamu sedang membangun game "DINNER BELL" untuk bounty make.fun turkey-run-game-01. Baca dulu:
- `/home/hatch/workspace/make-fun/turkey/RENCANA.md` (§0, §3.6, §4) — rencana lengkap, ikuti persis.
- `/home/hatch/workspace/make-fun/kit/turkey-run-game-01-kit/starter/main.ts` — HANYA sebagai referensi cara memanggil `buildDossier` (bukan untuk dicopy gamenya).
- `/home/hatch/workspace/make-fun/kit/turkey-run-game-01-kit/starter/vendor/makefun-game.ts` — file vendor yang harus disalin TANPA diubah.

KERJAKAN SEKARANG (folder kerja: /home/hatch/workspace/make-fun/turkey):

1. Salin `vendor/makefun-game.ts` dari kit starter ke `vendor/makefun-game.ts` di folder kerja. JANGAN ubah satu byte. Verifikasi sha256-nya harus `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`.

2. Tulis `main.ts` (Node 22, stdlib only) di root folder kerja. main.ts harus: menyalin `game/` dan `screenshots/` dari samping file ini ke `/output` (atau `$MAKEFUN_OUTPUT_DIR` kalau diset), lalu menulis `/output/dossier.json` dengan `buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000 })`. Jangan ada timestamp, jangan ada `Math.random()` saat menulis output, jangan ada iterasi Map tak terurut di jalur penulisan (dossier harus byte-identical kalau dijalankan 2×).

3. Tulis `LICENSE` (MIT, dengan baris SPDX-License-Identifier: MIT).

4. Tulis `game/index.html` (shell): canvas 1280×720, HUD overlay DOM minimal, dan 14 tag `<script>` classic BERURUTAN (BUKAN type="module", supaya jalan di file://): palette.js, config.js, rng.js, terrain.js, turkey.js, farmer.js, hazards.js, corn.js, hud.js, audio.js, scenes.js, input.js, shots.js, loop.js. Semua di `game/src/`. JANGAN pakai `<script type="module">`.

5. Tulis `game/src/palette.js` — token warna §3.6 RENCANA.md (duskSky #2b1b2e, duskGlow #7a3b2e, burntOrange #c0562b, mustard #e0a33a, maroon #6d2230, sage #7d8a5c, cream #f2e4c9, woodDark #3a2418, steel #c9d2dd, danger #e0402c) + helper shade(). Namespace `window.DN`.

6. Tulis `game/src/config.js` — semua angka tuning (BASE_SPEED, FARMER_SPEED, BREATH 2.2 detik, gobble ×2.4, jagung +18% breath +25 skor, RAGE +1 per 0.25s gobble, RAGE -0.35/s saat diam, 3 baris, 3 nyawa, invulnerable 1.4s, zona farmyard 0–450m / barn 450–900m / kitchen 900–1400m, ESCAPED di 1400m, medali 300/700/1200m). Namespace `window.DN`.

7. Tulis `game/src/rng.js` — PRNG mulberry32 deterministik (?seed=N). Namespace `window.DN`.

8. Buat placeholder kosong (stub minimal yang valid, nanti diisi fase berikut) untuk file-file ini di `game/src/`: terrain.js, turkey.js, farmer.js, hazards.js, corn.js, hud.js, audio.js, scenes.js, input.js, shots.js, loop.js. Stub harus: mendefinisikan namespace `window.DN` dan fungsi/konstruktor kosong yang dipakai file lain, supaya `node --check` lolos dan `game/index.html` tidak error saat dibuka (tampilkan minimal title screen statis "DINNER BELL" kalau memungkinkan, tapi yang penting tidak error).

9. Verifikasi:
   - `node --check` semua file `.js` di `game/` (harus bersih).
   - Jalankan `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` (atau `npx tsx`/`node --experimental-strip-types` kalau perlu — main.ts adalah TypeScript; cari cara menjalankannya dengan Node 22 standar; kit memakai `node main.ts` langsung, jadi Node 22 harus bisa). Pastikan `/output` (atau `out/`) berisi `game/`, `screenshots/` (boleh kosong dulu), dan `dossier.json`.
   - Jalankan main.ts 2× dan bandingkan `dossier.json` (harus byte-identical).
   - `sha256sum vendor/makefun-game.ts` harus sama dengan checksum di atas.

10. Laporkan: file apa saja yang dibuat, hasil tiap verifikasi (node --check, main.ts run, dossier byte-identical, vendor checksum), dan masalah apa pun. JANGAN lanjut ke fase berikutnya (loop/dunia) — berhenti setelah fondasi selesai dan terverifikasi.
