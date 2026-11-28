# BUILD "DINNER BELL" — Fase 2: Bahaya & AI (turkey-run-game-01)

Kamu melanjutkan build game "DINNER BELL". Fase 0 (fondasi) dan Fase 1 (loop.js, terrain.js, turkey.js) sudah selesai. Semua file `.js` lolos `node --check`. Baca dulu:
- `/home/hatch/workspace/make-fun/turkey/RENCANA.md` (§2.2, §3.2, §4) — rencana lengkap, ikuti persis.
- File yang sudah ada di `/home/hatch/workspace/make-fun/turkey/game/src/`: `loop.js` (221 baris), `terrain.js` (488 baris), `turkey.js` (409 baris), `config.js`, `palette.js`, `rng.js` — baca file-file ini dulu supaya API/state yang kamu pakai konsisten (nama fungsi, namespace `window.DN`, struktur state). JANGAN tulis ulang file-file itu kecuali perlu perbaikan kecil agar konsisten.

CATATAN: `terrain.js` (488 baris) dan `turkey.js` (409 baris) melebihi panduan "tiap file < 220 baris" di RENCANA.md §4. Itu TIDAK masalah untuk gate (tidak ada gate batas baris). Jangan buang waktu memecah file itu sekarang — lanjutkan Fase 2.

KERJAKAN SEKARANG (folder kerja: /home/hatch/workspace/make-fun/turkey):

1. Verifikasi cepat Fase 1 (sebelum menulis Fase 2):
   - `node --check` semua file `.js` di `game/` (harus bersih).
   - Jalankan `MAKEFUN_OUTPUT_DIR=out node main.ts` dan pastikan `dossier.json` ter-generate. (Catatan: `screenshots/` masih kosong, jadi `buildDossier` mungkin menolak — kalau begitu, catat saja dan lanjut; screenshot diisi Fase 5.)

2. Tulis `game/src/farmer.js` — AI petani (ganti stub yang ada):
   - Posisi x mengekor kalkun, baris mengikuti dengan lag 0,25 s (jadi ia bisa "salah baris" sesaat — itu celah pemain).
   - Tiga state: `CHASE` (mengikuti baris kalkun dengan lag), `SEARCH` (setelah gobble, ia berhenti dan menyapu baris — "mencari"), `LUNGE` (menyudut: melompat 2 baris ke depan memotong jalan; kena = -1 nyawa).
   - `RAGE` 0–100 dari gobble (naik +1 per 0,25 s gobble, turun 0,35/s saat kalkun diam). Petani makin cepat saat rage naik (`FARMER_SPEED = BASE_SPEED + 0.06 × rage`), frekuensi `LUNGE` naik, dan pada rage ≥ 80% muncul state `SEARCH`. Pada rage 100% → **SPOTTED**: petani melakukan `LUNGE` menyudut 2 baris ke depan.
   - Sprite petani ≈ 110×130 px: overall denim, kemeja kotak-kotak, topi jerami lebar, janggut, bel kuningan di tangan kiri yang bergoyang sesuai rage. Aura merah saat SPOTTED. Namespace `window.DN`.

3. Tulis `game/src/hazards.js` — hazard (ganti stub yang ada):
   - Pisau ukir dilempar dari depan (berputar, 3 kecepatan). Bilah melengkung via `bezierCurveTo` + gagang kayu + 3 titik highlight (bukan segitiga putih).
   - Pintu oven membuka-menutup di dapur (zona panas, denyut 1,2 s), glow oranye + uap partikel.
   - Lasso dilempar petani saat rage tinggi (menahan 0,8 s → petani menyusul). **CATATAN WAKTU: kalau waktu mepet, lasso BOLEH dipangkas** (bukan farmer/oven/pisau — ketiganya wajib). Putuskan: implementasi lasso yang sederhana saja; kalau sulit, hapus lasso dan catat di laporan.
   - Tabrakan (collision) pisau/oven/lasso dengan kalkun → -1 nyawa + invulnerable 1,4 s + kedip. Namespace `window.DN`.

4. Tulis `game/src/corn.js` — collectible (ganti stub yang ada):
   - Jagung spawn di 3 baris, pickup → +18% breath, +25 skor. Jagung emas langka → +100 skor, breath penuh.
   - Partikel biji jagung saat pickup. Namespace `window.DN`.

5. Integrasi: pastikan `loop.js` memanggil update/draw farmer, hazards, corn dengan benar (edit `loop.js` seperlunya, minimal). Pastikan nyawa (3 lives) berkurang saat kena hazard/petani, dan game over (caught) saat nyawa habis.

6. Verifikasi:
   - `node --check` semua file `.js` di `game/` (harus bersih).
   - Jalankan `MAKEFUN_OUTPUT_DIR=out node main.ts` (catat hasilnya; screenshot masih kosong jadi buildDossier mungkin menolak — itu OK untuk sekarang).
   - Pastikan tidak ada referensi fungsi yang belum didefinisikan (semua yang dipanggil `loop.js`/`farmer.js`/`hazards.js`/`corn.js` ada).

7. Laporkan: file apa yang ditulis/diubah, hasil tiap verifikasi, apakah lasso dipangkas atau tidak, dan masalah apa pun. JANGAN lanjut ke Fase 3 (HUD/layar/audio) — berhenti setelah Fase 2 selesai dan terverifikasi.
