# BUILD "DINNER BELL" — Fase 1: Loop & dunia (turkey-run-game-01)

Kamu melanjutkan build game "DINNER BELL". Fondasi (Fase 0) sudah dibuat: vendor/makefun-game.ts, main.ts, LICENSE, game/index.html, game/src/palette.js, config.js, rng.js, dan stub 11 file. Baca dulu:
- `/home/hatch/workspace/make-fun/turkey/RENCANA.md` (§1, §2, §3.1–§3.3, §3.5–§3.6, §4) — rencana lengkap, ikuti persis.
- File fondasi yang sudah ada di `/home/hatch/workspace/make-fun/turkey/game/src/` (palette.js, config.js, rng.js, dan stub yang ada) — JANGAN tulis ulang file yang sudah benar, hanya isi/lengkapi yang masih stub.

KERJAKAN SEKARANG (folder kerja: /home/hatch/workspace/make-fun/turkey):

1. Tulis `game/src/loop.js` — fixed-step 1/60, wiring state (title/play/paused/caught/escaped), boot. Hanya wiring, TIDAK ada logika game di sini. Namespace `window.DN`.

2. Tulis `game/src/terrain.js` — parallax 3 lapis (0,25× / 0,5× / 1×) + morph kontinu farmyard → barn → kitchen lewat satu parameter `progress = distance / 1400`:
   - Farmyard 0–450 m: langit dusk, silo, pagar kayu, jerami, ayam kecil di latar.
   - Barn 450–900 m: atap lumbung, bal jerami, lentera gantung, cahaya hangat.
   - Kitchen 900–1400 m: ubin, rak piring, kompor, oven besar, uap.
   Latar TIDAK PERNAH kosong. Semua digambar primitif canvas (fillRect/ellipse/arc/bezierCurveTo/fillText), pakai palette.js. Namespace `window.DN`.

3. Tulis `game/src/turkey.js` — state machine kalkun: state `run / hop / gobble / stumble / caught / escaped`; 3 baris (bawah/tanah, tengah/bal jerami, atas/pagar atau rak); hop 0,34 s (bisa membatalkan); GOBBLE saat Space ditahan > 0,12 s (kecepatan ×2.4 selama BREATH ada; BREATH habis 2,2 detik penuh; isi BREATH hanya dari jagung +18% per jagung, tanpa regenerasi pasif); 3 nyawa; invulnerable 1,4 s dengan kedip setelah kena; animasi 4-frame lari prosedural (kaki + badan bob), kalkun ≈ 96×84 px, badan ellipse 3 lapis, ekor kipas 5 arc (maroon/oranye/mustard), kepala + wattle merah + paruh kuning, mata putih dengan pupil mengikuti arah gerak. Namespace `window.DN`.

4. Verifikasi:
   - `node --check` semua file `.js` di `game/` (harus bersih).
   - Buka `game/index.html` dengan headless browser kalau ada (atau minimal pastikan tidak ada error sintaks/Referensi saat load: semua fungsi yang dipanggil file lain sudah didefinisikan). Kalau tidak ada browser yang bisa dipakai, catat di laporan — JANGAN berhenti, lanjutkan ke verifikasi lain.
   - Jalankan `MAKEFUN_OUTPUT_DIR=out node main.ts` dan pastikan dossier.json ter-generate (boleh ada warning soal screenshot kosong dulu, tapi buildDossier harus jalan).
   - Pastikan game bisa menampilkan title screen (minimal render statis "DINNER BELL" + kalkun idle) — buktikan dengan membaca kode loop.js + scenes.js stub (scenes.js masih stub di fase ini; yang penting loop.js memanggil render title dengan benar).

5. Laporkan: file apa yang ditulis/diubah, hasil tiap verifikasi (node --check, main.ts run, title screen), dan masalah apa pun. JANGAN lanjut ke Fase 2 (farmer/hazards) — berhenti setelah loop & dunia selesai dan terverifikasi.
