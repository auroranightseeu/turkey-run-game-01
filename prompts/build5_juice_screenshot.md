# BUILD "DINNER BELL" — Fase 4 (ringan) + Fase 5: Screenshot (turkey-run-game-01)

Kamu melanjutkan build game "DINNER BELL". Fase 2 terverifikasi dan Fase 3 selesai (hud.js, scenes.js, input.js, audio.js; semua lolos `node --check`; nol network; state machine title→play→pause→resume→caught→restart jalan; HUD kontras 8,34:1). Baca dulu:
- `/home/hatch/workspace/make-fun/turkey/RENCANA.md` (§5, §6 gate #10–#13, §7) — rencana screenshot dan gate, ikuti persis.
- File yang sudah ada di `/home/hatch/workspace/make-fun/turkey/game/src/` — baca `shots.js` (masih no-op, ini yang kamu isi), `loop.js`, `scenes.js`, `hud.js` dulu supaya staging yang kamu tulis konsisten dengan state machine yang ada.

## PRIORITAS (deadline ketat)

Target selesai 16:50 WIB. Fase ini adalah yang PALING KRITIS: tanpa screenshot, `main.ts` gagal (`buildDossier` menolak `screenshots/` kosong) dan entry tidak bisa disubmit. **Prioritaskan screenshot yang valid di atas polish juice.** Juice hanya dikerjakan kalau cepat dan tidak mengganggu screenshot.

## Bagian A — Fase 4 ringan (juice & tuning, MAKSIMAL 20 menit kerja; kalau ada yang sulit, lewati dan catat)

1. Pastikan yang sudah ada jalan: partikel bulu saat kena, biji jagung saat pickup, uap oven, debu saat mendarat, screen shake, hit-stop 60 ms, flash SPOTTED. Kalau ada yang belum diimplementasikan dan mudah (≤ 30 baris), tambahkan. Kalau sulit, LEWATI dan catat di laporan (bukan blocker).
2. Balancing cepat: pastikan run rata-rata 400–700 m (sudah 423 m dari Fase 2 — pertahankan, jangan ubah tuning besar-besaran).

## Bagian B — Fase 5: Screenshot (WAJIB selesai di run ini)

3. Tulis `game/src/shots.js` (ganti stub no-op yang ada) — staging deterministik `?shot=run|title|caught|escaped&seed=N`: memajukan dunia dengan autopilot (menghindar hazard, ambil jagung, gobble pada momen tertentu) sampai frame yang diinginkan, lalu set `window.__shotReady = true`. Namespace `window.DN`.

4. **CARA AMBIL SCREENSHOT — BACA BAIK-BAIK, ini masalah yang belum terpecahkan:**
   - Binary Chrome `/opt/meta-chromium/chrome` TIDAK BISA dipakai — gagal startup dengan error "Hatch WebGL domain policy is required for browser startup" (sudah dicoba --headless --disable-gpu --no-sandbox --user-data-dir). Jangan buang waktu mencoba binary itu lagi.
   - Kamu harus cari cara lain untuk me-render `game/index.html` di 1280×720 dan menyimpan PNG/JPEG. Pilihan yang boleh dicoba (urut dari yang paling mungkin berhasil):
     a. Install `puppeteer` atau `playwright` via npm (di folder kerja, BUKAN di repo game) — paket itu mendownload Chromium sendiri yang bisa jalan headless tanpa policy Muse. Pakai itu untuk membuka `game/index.html` (via `file://` atau static server) dan screenshot.
     b. Kalau (a) gagal (mis. tidak ada network untuk download Chromium, atau download terlalu besar/lama), pakai `canvas` headless via Node (`npm install canvas`) untuk me-render game di Node dan menyimpan PNG — TAPI ini hanya boleh kalau game benar-benar jalan di Node canvas (loop + semua draw call). Ini sulit karena game memakai DOM/Audio.
     c. Kalau (a) dan (b) gagal, laporkan ke koordinator sebagai BLOCKER dengan detail persis apa yang dicoba dan errornya — JANGAN mengarang screenshot, JANGAN mengedit/komposisi gambar, JANGAN memakai screenshot starter.
   - Screenshot HARUS render nyata game (finalist review bisa mendiskualifikasi gambar yang bukan render game sendiri). Tidak ada edit/komposisi.

5. Ambil 4 screenshot 1280×720 sesuai RENCANA.md §5:
   - `1-run.jpg` (cover): Distance `0482 m`, score `031480`, lives 3, BREATH setengah, RAGE 78% menyala, teks SPOTTED, kalkun di baris atas melompati pintu oven terbuka (glow oranye + uap), 2 pisau berputar di depan, jejak jagung di baris bawah, petani 40 px di belakang dengan aura merah + bel terangkat. (Angka boleh menyesuaikan hasil autopilot yang sebenarnya — JANGAN ngarang angka yang tidak muncul di game; pakai nilai nyata dari staging.)
   - `2-title.jpg`: Judul DINNER BELL, subtitle, kalkun idle besar, silhouette petani + bel di horizon, kontrol, best distance, tiga medali, prompt "Press Space".
   - `3-caught.jpg`: Petani menggenggam kalkun, panel "CAUGHT — dinner is served", skor + jarak + best + restart, oven menyala di latar.
   - `4-escaped.jpg`: Kalkun di ambang pintu belakang dapur (ubin, rak piring, kompor), panel "ESCAPED — not on the menu", skor + jarak + best + restart.
   - Simpan di `screenshots/` dengan nama persis `1-run.jpg`, `2-title.jpg`, `3-caught.jpg`, `4-escaped.jpg`.

6. Optimasi ukuran: tiap file HARUS ≤ 256 KiB (262.144 byte). Scene autumn padat cenderung 180–320 KiB sebagai PNG. Kalau > 256 KiB → simpan sebagai JPEG kualitas 82–88, atau pakai `pngquant --quality=70-90` (install kalau perlu), atau Python PIL untuk konversi/resize kualitas. Verifikasi ulang dimensi & ukuran SETELAH optimasi. Target: 4 file × ≤ 200 KiB. Dimensi harus 1280×720 (long side ≤ 1280, short side ≥ 480).

7. Verifikasi:
   - `node --check` semua file `.js` di `game/` (harus bersih).
   - `ls -la screenshots/` + `file screenshots/*` + `stat -c%s screenshots/*` — 4 file, 1280×720, tiap ≤ 262.144 byte.
   - Jalankan `MAKEFUN_OUTPUT_DIR=out node main.ts` — sekarang HARUS berhasil (screenshots sudah ada) dan menghasilkan `out/dossier.json`. Catat ukuran dossier.json.
   - Lihat (baca) keempat screenshot kalau ada cara (mis. via tool baca gambar) dan pastikan isinya sesuai §5 (petani + oven + pisau + HUD di 1-run, dst). Kalau tidak bisa melihat gambar, catat dan laporkan — koordinator akan memverifikasi via vision.
   - Pastikan TIDAK ADA `fetch(`, `XMLHttpRequest`, `new Image`, `http:`, `https:` di `game/` (nol network).

8. Laporkan: cara screenshot yang berhasil dipakai (atau blocker kalau gagal), file screenshot apa saja (dimensi + ukuran tiap file), hasil `main.ts` + ukuran dossier.json, hasil tiap verifikasi, juice apa yang ditambah/dilewati, dan masalah apa pun. JANGAN lanjut ke Fase 6 (gate final) — berhenti setelah screenshot selesai dan terverifikasi.
