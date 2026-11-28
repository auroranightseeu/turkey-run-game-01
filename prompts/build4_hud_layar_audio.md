# BUILD "DINNER BELL" — Verifikasi Fase 2 + Fase 3: HUD & layar + audio (turkey-run-game-01)

Kamu melanjutkan build game "DINNER BELL". Fase 2 (farmer.js 369 baris, hazards.js 316 baris, corn.js 218 baris, loop.js terintegrasi) sudah ditulis dan semua file `.js` lolos `node --check`, tapi sesi Qwen sebelumnya mati dengan error "service is busy" sebelum selesai verifikasi/laporan. Baca dulu:
- `/home/hatch/workspace/make-fun/turkey/RENCANA.md` (§2.2, §3.1, §3.3–§3.4, §4) — rencana lengkap, ikuti persis.
- File yang sudah ada di `/home/hatch/workspace/make-fun/turkey/game/src/`: `loop.js`, `farmer.js`, `hazards.js`, `corn.js`, `turkey.js`, `terrain.js`, `config.js`, `palette.js`, `rng.js` — baca file-file ini dulu supaya API/state yang kamu pakai konsisten. JANGAN tulis ulang file-file itu kecuali perlu perbaikan kecil agar konsisten.

KERJAKAN SEKARANG (folder kerja: /home/hatch/workspace/make-fun/turkey):

## Bagian A — Verifikasi Fase 2 (lakukan dulu, perbaiki kalau ada yang salah)

1. `node --check` semua file `.js` di `game/` (harus bersih).
2. Periksa integrasi: `loop.js` memanggil update/draw `farmer`, `hazards`, `corn` dengan benar; tabrakan (pisau/oven/lasso vs kalkun) mengurangi nyawa; invulnerable 1,4 s + kedip setelah kena; nyawa habis → layar `caught`. Perbaiki kalau ada yang tidak terhubung.
3. Jalankan `MAKEFUN_OUTPUT_DIR=out node main.ts` dan catat hasilnya. (Catatan: `screenshots/` masih kosong, jadi `buildDossier` mungkin menolak — itu OK untuk sekarang, catat saja.)
4. Pastikan tidak ada referensi fungsi yang belum didefinisikan.

## Bagian B — Fase 3: HUD & layar + audio

5. Tulis `game/src/hud.js` (ganti stub yang ada) — HUD sesuai RENCANA.md §3.3: `DISTANCE 0000 m` (kiri), `SCORE 000000` (kiri bawah), bar **BREATH** oranye berlabel GOBBLE (tengah), **RAGE** bell-meter merah (tengah, di bawah breath), `LIVES` 3 ikon kalkun kecil (kanan), flash **"SPOTTED"** + vignette merah saat rage ≥ 100. Semua angka di-cache string-nya (rebuild hanya saat berubah). Kontras teks HUD `cream` di atas `maroon`/`woodDark` ≥ 7:1. Namespace `window.DN`.

6. Tulis `game/src/scenes.js` (ganti stub yang ada) — 5 layar sesuai RENCANA.md §3.1:
   - `title`: Nama **DINNER BELL**, subtitle "a turkey escape", kalkun idle bernapas + petani silhouette di kejauhan, kontrol (`Space` gobble/hop, `↑↓` atau `W S` ganti baris, `P` pause), **best distance**, tiga medali, prompt "Press Space".
   - `play`: gameplay + HUD.
   - `paused`: Panel "The oven waits." + resume/quit.
   - `caught`: "CAUGHT — dinner is served" + skor + jarak + best + **"Press Space to run again"** + `Esc` ke title.
   - `escaped`: "ESCAPED — not on the menu" + skor + jarak + best + restart.
   Namespace `window.DN`.

7. Tulis `game/src/input.js` (ganti stub yang ada) — keyboard + pointer sesuai RENCANA.md §3.2: `↑`/`W` naik baris, `↓`/`S` turun baris, `Space` hop cepat (0,34 s, bisa membatalkan) dan GOBBLE saat ditahan > 0,12 s, `P` pause, `Esc` ke title (di end screen). Input 1-frame (buffer press), coyote time 0,08 s untuk hop. Tap kanan layar = gobble, tap kiri = hop. Blur window → release semua tombol. Namespace `window.DN`.

8. Tulis `game/src/audio.js` (ganti stub yang ada) — Web Audio synth sesuai RENCANA.md §3.4, TANPA file audio. Satu `AudioContext` dibuat SETELAH interaksi pertama (kebijakan autoplay). Suara: gobble (2 sawtooth 180→95 Hz, LFO 28 Hz, 0,18 s, lowpass 900 Hz), hop (sine 320→520 Hz, 0,09 s), pickup jagung (square 660→990 Hz, 0,07 s + noise burst), knife whoosh (filtered noise bandpass 1,8 kHz Q 1,2, 0,16 s), oven whoom (sine 70 Hz + noise lowpass 300 Hz, 0,5 s, gain swell), hit (square 140 Hz + noise, 0,2 s), caught (descending saw 220→60 Hz, 0,7 s), escaped (4 nada mayor naik C-E-G-C, 0,9 s), bed musik loop 4 bar (bass sine + pluck segitiga, 92 BPM, gain 0,06). Semua node dibuat ulang per bunyi dan di-disconnect setelah selesai (tidak ada kebocoran node). Namespace `window.DN`.

9. Integrasi: pastikan `loop.js` memanggil `hud`, `scenes`, `input`, `audio` dengan benar (edit `loop.js` seperlunya, minimal). Pastikan alur title → play → caught → restart → escaped → restart bisa dicapai (state machine lengkap).

10. Verifikasi:
    - `node --check` semua file `.js` di `game/` (harus bersih).
    - Jalankan `MAKEFUN_OUTPUT_DIR=out node main.ts` (catat hasilnya).
    - Pastikan tidak ada referensi fungsi yang belum didefinisikan.
    - Pastikan TIDAK ADA `fetch(`, `XMLHttpRequest`, `new Image`, `http:`, `https:` di `game/` (nol network) — grep dan laporkan.

11. Laporkan: hasil verifikasi Fase 2 (apa yang diperbaiki, kalau ada), file Fase 3 apa yang ditulis/diubah, hasil tiap verifikasi, dan masalah apa pun. JANGAN lanjut ke Fase 4 (juice/tuning) atau Fase 5 (screenshot) — berhenti setelah Fase 3 selesai dan terverifikasi.
