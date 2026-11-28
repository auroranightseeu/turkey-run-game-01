# RENCANA GARAP — "DINNER BELL" (turkey-run-game-01)

Bounty: `turkey-run-game-01` · "Make the best turkey escape game" · Harness `program/v1`
Deadline: **29 Nov 2026 09:00 WIB** (`2026-11-29T02:00:00Z`) · Hadiah **$250** / 20 tempat
(1: `$50`, 2: `$35`, 3: `$25`, 4–10: `$10`, 11–20: `$7`)
Ditulis: 28 Nov 2026 ~09:40 WIB → sisa **±23 jam 20 menit**. Target submit: **28 Nov 2026 22:00 WIB**.

Dokumen ini mandiri: seluruh rencana dari konsep sampai submit, tanpa perlu membaca dokumen lain.
Angka gate dan kriteria dikutip persis dari `RISET_TEMUAN.md` / `RISET.md`.

---

## 0. Ringkasan satu paragraf

Bangun **"DINNER BELL"**, side-scrolling escape runner 2D canvas tanpa aset eksternal: kalkun berlari
otomatis ke kanan dari halaman peternakan menembus lumbung sampai dapur, dikejar **petani** yang membawa
**dinner bell**, sambil menghindari **pisau ukir yang dilempar** dan **pintu oven** yang membuka, dan memakan
**jagung**. Twist-nya satu dan tajam: **satu-satunya cara mempercepat lari adalah GOBBLE, dan gobble adalah
bel petani** — kecepatan dibeli dengan bahaya, bukan gratis. Itu membengkokkan aturan genre runner ("speed is
free") menjadi keputusan inti yang terbaca dalam satu frame: meter *GOBBLE* di HUD, meter *RAGE* petani, dan
jarak petani yang menyusut. Menangnya bukan dari jumlah fitur, tapi dari tiga hal yang judge lihat dalam
hitungan detik di contact sheet: **empat frame padat yang masing-masing membuktikan satu klaim**, **palette
autumn yang koheren dengan karakter besar dan terbaca**, dan **outline source yang terlihat seperti proyek
nyata** (14 file, satu tugas per file, nama deskriptif).

---

## 1. Apa yang dinilai, dan cara memenuhinya

Judge membandingkan dua entry secara **pairwise** dan hanya melihat **satu JPEG contact sheet** (cover =
screenshot pertama by name, fitted 768×480, sisanya satu baris lebih kecil) + **outline source**, dibatasi
**1.536 input token per entry**. Outline tinggal "a few dozen lines". Keputusan: **"The first criterion on
which the two entries differ decides, unless a later one differs by much more."** → **fitur yang tidak
terlihat di screenshot tidak menghasilkan poin.**

| # | Kriteria judge | Cara memenuhi secara konkret | Dibuktikan di screenshot |
|---|---|---|---|
| 1 | **Complete turkey escape game, shown in screenshots of the game itself** — turkey lolos dari jadi makan malam, **dikejar farmer**, **menghindari oven dan carving knife**, ada **title screen**, **run in play dengan HUD score/distance/lives**, **end screen caught atau escaped + restart** | Semua elemen wajib ada sebagai entitas nyata di kode dan **hadir di frame**: petani (sprite + bell), oven (pintu berengsel + glow), pisau ukir (bilah melengkung + gagang kayu, berputar), kalkun besar (± 96×84 px di field 1280×720), HUD lengkap, dua end screen terpisah | `1-run.jpg` (semua sekaligus), `2-title.jpg`, `3-caught.jpg`, `4-escaped.jpg` |
| 2 | **Fun and depth** — dodging/jumping/hiding/outrunning; **farmer yang chases, searches and corners**; bahaya & stage makin sulit **dari farmyard ke kitchen**; alasan main lagi | Petani punya 3 state: `CHASE` (mengikuti baris kalkun dengan lag), `SEARCH` (setelah gobble, ia berhenti dan menyapu baris — "mencari"), `LUNGE` (menyudut: melompat 2 baris ke depan memotong jalan). Terrain **bermorph kontinu** farmyard → lumbung → dapur dalam satu run (bukan level terpisah). Meta: rekor jarak + 3 medali (300 m / 700 m / 1200 m) + "perfect corn" | `1-run.jpg` menunjukkan petani 40 px di belakang + rage menyala + oven di depan; `4-escaped.jpg` menunjukkan dapur |
| 3 | **Feel and polish** — kontrol responsif, feedback saat spotted/hit/caught/got away, **sound**, **menus**, tuning narrow escape yang fair | Input 1-frame (buffer press), coyote time 0.08 s untuk hop, hit-stop 60 ms, screen shake, partikel bulu/jagung, flash merah + teks **"SPOTTED"** saat rage penuh, **audio sintesis Web Audio** (gobble, hop, pickup, knife-whoosh, oven-whoom, caught sting, escaped fanfare, bed musik 4 bar loop), menu: title + pause + dua end screen dengan restart | `3-caught.jpg` (teks + panel), `4-escaped.jpg`; HUD `1-run.jpg` |
| 4 | **Look and originality** — art Thanksgiving sendiri, **palette autumn koheren**, comic timing, terbaca sekilas; yang meniru game komersial kalah | Palette autumn terkunci (§3.6): burnt orange, mustard, deep maroon, sage, cream, sky dusk. Semua digambar `fillRect`/`ellipse`/`arc`/`bezierCurveTo`/`fillText` — **nol file gambar, nol library, nol aset pihak ketiga**. Kalkun gemuk dengan wattle merah dan ekor kipas 5 warna; petani beroverall, topi jerami, bell kuningan | keempat frame |
| 5 | **Structure** — outline menunjukkan source dipecah per file, satu tugas jelas, nama sesuai fungsi | **14 file** di `game/src/`, tiap file < 220 baris, nama = tugasnya (`farmer.js`, `hazards.js`, `terrain.js`, `hud.js`, `audio.js`, `scenes.js`, `shots.js`) — bukan `world.js`/`render.js` generik seperti starter | outline di dossier |

**Skor:** tiap pasangan = 2 call (A/B dan B/A), pemenang per call `0.5 + margin/10` (`0.6`–`1.0`), skor game
= mean; peringkat = win rate **Bradley-Terry**, interval final **95%**, dev **90%**; 4 house game tetap selalu
ikut. Blind rounds **aktif** (4 round, cutoff `2026-11-27T14:00Z`, `2026-11-28T02:00Z`, `2026-11-28T14:00Z`,
final `2026-11-29T02:00Z`) → tidak ada rank live, jadi **tidak ada umpan balik bertahap**; satu-satunya
kalibrasi adalah menilai screenshot sendiri dengan mata kriteria di atas.

---

## 2. Konsep + TWIST

### 2.1 Kalimat konsep

> Kamu adalah kalkun peternakan pada malam Thanksgiving. Kamu berlari ke kanan, menembus halaman, lumbung,
> dan akhirnya dapur, dikejar petani yang memegang bel. Kamu tidak bisa menyerang. Kamu hanya bisa **lari,
> melompat antar-baris, dan GOBBLE**.

### 2.2 TWIST: "Gobble adalah bel makan malam"

Aturan genre yang dibengkokkan: **di runner, kecepatan itu gratis** (kamu hanya menghindar). Di sini
**kecepatan adalah mata uang**:

| Mekanik | Perilaku |
|---|---|
| Lari dasar | Otomatis, kecepatan `BASE_SPEED`. Petani mengekor dengan `FARMER_SPEED = BASE_SPEED + 0.06 × rage` |
| **GOBBLE** (tahan `Space` / tap layar) | Kecepatan ×2.4 selama meter **BREATH** ada. BREATH habis dalam **2,2 detik** penuh |
| Isi BREATH | Hanya dari **jagung** (+18% per jagung). Tidak ada regenerasi pasif |
| Biaya GOBBLE | Setiap 0,25 s gobble menaikkan **RAGE** petani (+2, jadi +8/s); rage menurun 1/s saat kalkun diam |
| Efek RAGE | Petani makin cepat, frekuensi `LUNGE` naik, dan pada rage ≥ 80% muncul state **SEARCH** (petani menyapu baris) |
| RAGE penuh (100%) | **SPOTTED**: petani melakukan `LUNGE` menyudut 2 baris ke depan — satu-satunya cara ia memotong jalanmu |

**Kenapa ini twist yang benar, bukan sekadar fitur:** seluruh game menjadi satu keputusan berulang —
*apakah aku gobble sekarang untuk melewati oven, dan apakah aku sanggup membayar rage-nya?* Kalkun yang
gobble terus akan cepat sampai tapi mati disudut; kalkun yang tidak pernah gobble tidak akan sampai dapur.
Jagung jadi ganda fungsi (skor **dan** bahan bakar), sehingga rute pengambilan jagung ikut jadi taruhan.
Itu "narrow escape" yang diminta kriteria #3, dihasilkan oleh sistem, bukan oleh tuning angka spawn.

**Bagaimana twist terlihat di screenshot (statis):** tiga elemen HUD yang tidak ada di game lain —
bar **BREATH** yang menyala oranye, meter **RAGE** berbentuk bel dengan isi merah, dan teks **"SPOTTED"**.
Di `1-run.jpg`, petani digambar 40 px di belakang kalkun dengan aura merah + garis kejut, sementara kalkun
berada di baris atas melompati pintu oven yang terbuka. Satu frame bercerita: *dia gobble, bel berbunyi,
petani hampir sampai*.

### 2.3 Progresi kontinu farmyard → kitchen

Bukan level terpisah (starter hanya punya satu background). Satu run melewati **tiga zona yang bermorph
halus** lewat satu parameter `progress = distance / 1400`:

| Zona | Jarak | Yang berubah |
|---|---|---|
| Farmyard | 0–450 m | langit dusk, silo, pagar kayu, jerami, ayam kecil di latar |
| Barn | 450–900 m | atap lumbung, bal jerami, lentera gantung, cahaya hangat |
| Kitchen | 900–1400 m | ubin, rak piring, kompor, oven besar sebagai hazard utama, uap |

Di **1400 m** = **ESCAPED** (pintu belakang dapur terbuka ke hutan). Progresi ini yang memenuhi kriteria #2
"dari farmyard ke kitchen" secara literal dan terlihat.

---

## 3. Fitur lengkap

### 3.1 Layar (5)

| Layar | Isi |
|---|---|
| `title` | Nama **DINNER BELL**, subtitle "a turkey escape", kalkun idle bernapas + petani silhouette di kejauhan, kontrol (`Space` gobble/hop, `↑↓` atau `W S` ganti baris, `P` pause), **best distance**, tiga medali, prompt "Press Space" |
| `play` | Gameplay + HUD |
| `paused` | Panel "The oven waits." + resume/quit |
| `caught` | "CAUGHT — dinner is served" + skor + jarak + best + **"Press Space to run again"** + `Esc` ke title |
| `escaped` | "ESCAPED — not on the menu" + skor + jarak + best + restart |

### 3.2 Gameplay

- **Gerak:** 3 baris (bawah/tanah, tengah/bal jerami, atas/pagar atau rak). `↑`/`W` naik, `↓`/`S` turun,
  `Space` **hop** cepat (0,34 s, bisa membatalkan) dan **GOBBLE** saat ditahan > 0,12 s. Tap kanan layar =
  gobble, tap kiri = hop (dukungan sentuh, meski judge memakai desktop).
- **Kalkun:** state `run / hop / gobble / stumble / caught / escaped`; 3 nyawa; invulnerable 1,4 s dengan
  kedip setelah kena; animasi 4-frame lari (kaki + badan bob) yang digambar prosedural, bukan sprite sheet.
- **Petani (AI, `farmer.js`):** posisi x mengekor, baris mengikuti dengan lag 0,25 s (jadi ia bisa "salah
  baris" sesaat — itu celah pemain), tiga state `CHASE / SEARCH / LUNGE`, dan `RAGE` 0–100 dari gobble.
  `LUNGE` = lompat 2 baris ke depan + lengan terentang; kena = -1 nyawa.
- **Hazard:** pisau ukir dilempar dari depan (berputar, 3 kecepatan), pintu oven membuka-menutup di dapur
  (zona panas, denyut 1,2 s), lasso dilempar petani saat rage tinggi (menahan 0,8 s → petani menyusul).
- **Collectible:** jagung (+18% breath, +25 skor), jagung emas langka (+100 skor, breath penuh).
- **Skor:** `jarak × 1` + `jagung × 25` + bonus `escaped` + `nyawa tersisa × 150`.
- **Kesulitan:** kecepatan dasar naik linear terhadap jarak; interval spawn hazard menyusut; zona dapur
  menambah hazard ketiga. Tidak ada level mentok seperti starter (`max: 12`).

### 3.3 HUD

`DISTANCE 0000 m` (kiri) · `SCORE 000000` (kiri bawah) · **BREATH** bar oranye berlabel GOBBLE (tengah) ·
**RAGE** bell-meter merah (tengah, di bawah breath) · `LIVES` 3 ikon kalkun kecil (kanan) · flash
**"SPOTTED"** + vignette merah saat rage ≥ 100. Semua angka di-cache string-nya (rebuild hanya saat berubah).

### 3.4 Audio — disintesis, tanpa file

`audio.js` memakai satu `AudioContext` yang dibuat **setelah interaksi pertama** (kebijakan autoplay):

| Suara | Sintesis |
|---|---|
| gobble | 2 osilator sawtooth 180→95 Hz, pitch wobble LFO 28 Hz, 0,18 s, lowpass 900 Hz |
| hop | sine 320→520 Hz, 0,09 s |
| pickup jagung | square 660→990 Hz, 0,07 s + noise burst pendek |
| knife whoosh | filtered noise (bandpass 1,8 kHz, Q 1,2), 0,16 s |
| oven whoom | sine 70 Hz + noise lowpass 300 Hz, 0,5 s, gain swell |
| hit | square 140 Hz + noise, 0,2 s |
| caught | descending saw 220→60 Hz, 0,7 s |
| escaped | 4 nada mayor naik (C-E-G-C), 0,9 s |
| bed musik | loop 4 bar, bass sine + pluck segitiga, 92 BPM, gain 0,06 |

Semua node dibuat ulang per bunyi dan di-disconnect setelah selesai (tidak ada kebocoran node). **Tidak ada
file audio** → tidak ada risiko gate `references`.

### 3.5 Art — orisinal, digambar kode

Kalkun: badan ellipse 3 lapis, ekor kipas 5 arc (maroon/oranye/mustard), kepala + wattle merah + paruh
kuning, mata putih dengan pupil yang mengikuti arah gerak (comic timing). Petani: overall denim, kemeja
kotak-kotak, topi jerami lebar, janggut, bel kuningan di tangan kiri yang bergoyang sesuai rage. Pisau:
bilah melengkung via `bezierCurveTo` + gagang kayu + 3 titik highlight. Oven: pintu berengsel dengan gradien
panas + uap partikel. Latar 3 lapis parallax (0,25× / 0,5× / 1×).

**Larangan keras:** tidak ada aset, nama, karakter, tekstur, atau suara milik game komersial mana pun
(tidak ada Minecraft/Among Us/DS pokoknya); semua bentuk adalah primitif canvas yang saya tulis.

### 3.6 Palette (terkunci, dipakai konsisten di semua frame)

| Nama | Hex | Pakai |
|---|---|---|
| `duskSky` | `#2b1b2e` | langit atas |
| `duskGlow` | `#7a3b2e` | langit bawah / horizon |
| `burntOrange` | `#c0562b` | aksen utama, ekor kalkun |
| `mustard` | `#e0a33a` | jagung, lampu, sorot |
| `maroon` | `#6d2230` | bayangan, ekor, panel |
| `sage` | `#7d8a5c` | rumput, dedaunan |
| `cream` | `#f2e4c9` | teks utama, bulu terang |
| `woodDark` | `#3a2418` | pagar, lantai |
| `steel` | `#c9d2dd` | bilah pisau |
| `danger` | `#e0402c` | rage, SPOTTED, hazard |

Kontras teks HUD `cream` di atas `maroon`/`woodDark` ≥ 7:1.

---

## 4. Struktur file

Prinsip: **classic script berurutan** yang menulis ke namespace `window.DN` — **bukan** ES module.
Alasannya konkret: finalist review membuka `game/index.html` di Chrome **dengan network off**; kalau dibuka
lewat `file://`, `<script type="module">` diblokir CORS dan game tidak jalan → diskualifikasi. Classic script
jalan di `file://` **dan** di static server. Gate `references` mendukung keduanya ("index.html's classic and
module scripts"), dan `js_parses` selalu pass.

```
<repo root>/
├── main.ts                     Node 22, stdlib only: salin game/ + screenshots/ ke /output, tulis dossier.json
├── vendor/makefun-game.ts      salinan kit, TIDAK diubah satu byte
├── game/
│   ├── index.html              shell: canvas, HUD overlay DOM minimal, 14 <script> berurutan
│   └── src/
│       ├── palette.js          token warna §3.6 + helper shade()
│       ├── config.js           semua angka tuning (speed, meter, spawn, zona)
│       ├── rng.js              PRNG mulberry32 deterministik (?seed=N)
│       ├── terrain.js          parallax 3 lapis + morph farmyard→barn→kitchen
│       ├── turkey.js           state machine kalkun, hop, gobble, breath, animasi prosedural
│       ├── farmer.js           AI petani: CHASE/SEARCH/LUNGE, rage, lasso
│       ├── hazards.js          pisau berputar, pintu oven, tabrakan
│       ├── corn.js             spawn + pickup + partikel
│       ├── hud.js              distance/score/breath/rage/lives, SPOTTED flash
│       ├── audio.js            Web Audio synth (§3.4)
│       ├── scenes.js           panel title/paused/caught/escaped
│       ├── input.js            keyboard + pointer, press buffer, blur release
│       ├── shots.js            staging ?shot=run|title|caught|escaped deterministik
│       └── loop.js             fixed-step 1/60, wiring state, boot
├── screenshots/
│   ├── 1-run.jpg               1280×720
│   ├── 2-title.jpg             1280×720
│   ├── 3-caught.jpg            1280×720
│   └── 4-escaped.jpg           1280×720
├── LICENSE                     MIT, SPDX-License-Identifier: MIT
└── README.md                   template kit + 3 badge live
```

**Aturan struktur:** satu file = satu tugas, nama = isinya, tiap file < 220 baris. `loop.js` hanya boleh
berisi wiring — tidak ada logika game di sana (supaya outline judge bercerita). `config.js` memuat semua
angka, jadi tuning tidak menyentuh logika.

**Dossier:** **selalu** dihasilkan `main.ts` → `buildDossier(out, { text_max_bytes: 163840, screenshots:
{ max: 4, max_bytes: 262144 }, game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000 })`.
**Jangan pernah diedit tangan.** Dossier dibangun dari `/output` (bukan dari folder repo), karena gate
membangun ulang dari `game/` + `screenshots/` di `/output` dan membandingkan **byte for byte**.

**Determinisme:** `main.ts` dijalankan 2× dan kedua run harus menulis byte yang sama → tidak ada timestamp,
tidak ada `Math.random()` saat menulis output, tidak ada iterasi `Map` yang tak terurut di jalur penulisan.

---

## 5. Rencana screenshot (4 gambar, 1280×720)

Syarat gate: **3–4** file, tiap **≤ 256 KiB**, **long side ≤ 1280**, **short side ≥ 480**, PNG/JPEG utuh,
nama `[A-Za-z0-9._-]{1,128}` tidak berawalan `.`/`-`. Cover = **file pertama by name** → saya taruh frame
gameplay paling padat di `1-run.jpg`, **bukan** title screen (ini persis kelemahan #4 starter).

| File | Isi frame | Klaim yang dibuktikan |
|---|---|---|
| `1-run.jpg` **(cover)** | Distance `0482 m`, score `031480`, lives 3, BREATH setengah, RAGE 78% menyala, teks **SPOTTED** muncul. Kalkun besar di baris atas melompati **pintu oven terbuka** (glow oranye + uap), **2 pisau berputar** di depan, jejak **jagung** di baris bawah, **petani** 40 px di belakang dengan aura merah + bel terangkat, latar memperlihatkan pagar + silo yang mulai bertransisi ke rak dapur | Kriteria #1 lengkap dalam satu frame (game, turkey, farmer, oven, knife, HUD score/distance/lives) + #2 (chase, cornering) + twist (breath/rage/SPOTTED) + #4 (palette autumn) |
| `2-title.jpg` | Judul **DINNER BELL**, subtitle, kalkun idle besar, silhouette petani + bel di horizon, daftar kontrol, best distance `0912 m`, tiga medali (dua terisi), prompt "Press Space" | Kriteria #1 (title screen) + #4 (identitas, bukan "Turkey Dodge") |
| `3-caught.jpg` | Petani menggenggam kalkun, panel **"CAUGHT — dinner is served"**, skor `004210`, jarak `0219 m`, best, prompt restart, oven menyala di latar | Kriteria #1 (end screen caught + restart) + #3 (feedback) |
| `4-escaped.jpg` | Kalkun di ambang pintu belakang **dapur** (ubin, rak piring, kompor), panel **"ESCAPED — not on the menu"**, skor `018860`, jarak `1400 m`, best, prompt restart | Kriteria #1 (end screen escaped) + #2 (progresi sampai kitchen terbukti) |

**Cara ambil:** `?shot=run|title|caught|escaped&seed=N` → `shots.js` memajukan dunia deterministik dengan
autopilot (menghindar hazard, ambil jagung, gobble pada momen tertentu) sampai frame yang diinginkan, lalu
`window.__shotReady = true`. Headless Chromium `--force-device-scale-factor=1 --hide-scrollbars`, viewport
1280×720. **Tidak ada edit/komposisi** — harus render nyata game (finalist review bisa mendiskualifikasi
gambar yang bukan render game sendiri).

**Anggaran ukuran:** scene autumn padat cenderung 180–320 KB sebagai PNG. Kalau > 256 KiB → JPEG kualitas
82–88 atau `pngquant --quality=70-90`; **verifikasi ulang dimensi & ukuran setelah optimasi**, jangan resize
yang mengubah rasio. Target: 4 file × ≤ 200 KiB.

---

## 6. Gate lokal bernomor (semua harus lulus sebelum submit)

| # | Cek | Cara | Ambang |
|---|---|---|---|
| 1 | Entri `game/` | `find game -mindepth 1 \| wc -l` | ≤ **993** |
| 2 | Ukuran `game/` | `du -sb game` | ≤ **50331648** byte (48 MiB) |
| 3 | `index.html` | `stat -c%s game/index.html` | ≤ **1048576** byte (1 MiB) |
| 4 | Panjang path | `find game -type f \| awk '{print length($0)}' \| sort -n \| tail -1` | ≤ **1,000** byte |
| 5 | Tanpa symlink | `find game -type l` | kosong |
| 6 | **Nol network** | grep `http:`, `https:`, `//`, `fetch(`, `XMLHttpRequest`, `new Image`, `@import`, `url(` di `game/` | hanya boleh muncul di komentar; **tidak ada** `src`/`href` eksternal. Semua resource = file di `game/` atau `data:` URI |
| 7 | Semua JS parse | `for f in $(find game -name '*.js'); do node --check "$f"; done` | bersih |
| 8 | Offline penuh | static server, DevTools network **off**, reload → title → play → caught → restart → escaped → restart | semua layar jalan |
| 9 | `file://` | buka `game/index.html` langsung dari disk (Chrome) | game tetap jalan (bukti classic script, bukan module) |
| 10 | Screenshot jumlah & nama | `ls screenshots` | **4** file, `[A-Za-z0-9._-]`, tidak berawalan `.`/`-` |
| 11 | Screenshot dimensi | `identify`/`file` tiap gambar | long **≤ 1280**, short **≥ 480**, PNG/JPEG utuh |
| 12 | Screenshot ukuran | `stat -c%s screenshots/*` | tiap file **≤ 262144** byte |
| 13 | Isi screenshot | lihat manual 4 frame | `1-run` memuat **petani + oven + pisau + jagung + HUD lengkap**; `2-title` judul; `3-caught`; `4-escaped` |
| 14 | Dossier byte-identical | jalankan `main.ts` → `cp` hasil ke `/tmp`, jalankan lagi, `cmp dossier.json /tmp/dossier.json` | identik, dan `buildDossier` dijalankan dari `/output` |
| 15 | Dossier ukuran | `stat -c%s /output/dossier.json` | ≤ **1.5 MiB** |
| 16 | `/output` total | `find /output -mindepth 1 \| wc -l` ; `du -sb /output` | ≤ **1,000** entries, ≤ **64 MiB** |
| 17 | Vendor utuh | `sha256sum vendor/makefun-game.ts` vs `kit.json` (`dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`) | sama |
| 18 | HUD terbaca | baca 4 frame dari jarak 50% zoom | distance, score, lives, breath, rage terbaca tanpa zoom |
| 19 | Tanpa kunci/secret | grep `sk-`, `AIza`, `AQ.`, `api_key`, `token`, `.env` | tidak ada di seluruh history |
| 20 | README + About | 3 badge live make.fun + link make.fun, tanpa `{owner}`; About website `https://make.fun/bounty/turkey-run-game-01` + topic `makefun` | lulus |
| 21 | Transkrip | ≥ 5 assistant turn, ≥ 30% baris authored, semua timestamp di antara `2026-11-27T02:00:00Z` dan receipt, system prompt + instruction files terunggah | lulus |

---

## 7. Estimasi waktu

Sekarang **28 Nov 2026 ~09:40 WIB**. Deadline **29 Nov 2026 09:00 WIB** (**±23 jam 20 menit**).
Target **submit 28 Nov 2026 22:00 WIB** → **±12 jam 20 menit** jam kerja efektif, sisa **±11 jam buffer**.

| Fase | Isi | Jam | Kumulatif | Jam dinding (WIB) |
|---|---|---|---|---|
| **0** Fondasi | repo publik + MIT, salin `vendor/`, tulis `main.ts`, jalankan `buildDossier` pada skeleton kosong, mulai sesi agent (transkrip) | 0,5 | 0,5 | 09:40–10:10 |
| **1** Loop & dunia | `index.html`, `loop.js`, `config.js`, `rng.js`, `terrain.js` (3 lapis + morph), `turkey.js` (run/hop/gobble) | 2,0 | 2,5 | 10:10–12:10 |
| **2** Bahaya & AI | `farmer.js` (CHASE/SEARCH/LUNGE + rage), `hazards.js` (pisau/oven/lasso), `corn.js`, tabrakan, nyawa | 2,5 | 5,0 | 12:10–14:40 |
| **3** HUD & layar | `hud.js`, `scenes.js` (5 layar), `input.js` (buffer + touch), `audio.js` | 1,5 | 6,5 | 14:40–16:10 |
| **4** Juice & tuning | partikel, shake, hit-stop, SPOTTED, animasi prosedural, balancing 3 kali main penuh | 1,5 | 8,0 | 16:10–17:40 |
| **5** Screenshot | `shots.js`, autopilot staging, ambil 4 frame, optimasi ≤ 256 KiB, verifikasi dimensi | 1,5 | 9,5 | 17:40–19:10 |
| **6** Gate & submit | 21 cek §6, regenerate dossier + `cmp`, README/badge/About, bundle transkrip, submit | 1,5 | 11,0 | 19:10–20:40 |
| **7** Buffer & polish | perbaiki 2 kelemahan terbesar dari melihat screenshot sendiri, ambil ulang bila UI berubah, submit final | 1,5 | 12,5 | 20:40–22:10 |

**Aturan pemotongan:** kalau Fase 2 melebar > 1 jam, **buang lasso** (bukan farmer/oven/pisau — ketiganya
wajib kriteria #1). Kalau Fase 4 melebar, buang `SEARCH` state dan pertahankan `LUNGE` (cornering tetap ada).
Kalau Fase 5 melebar, turunkan jumlah shot ke **3** (masih sah: "3 to 4") dengan membuang `2-title.jpg`
— tapi title screen tetap harus muncul di dalam salah satu frame (mis. panel kecil di `3-caught`), jadi
opsi terakhir ini **hanya** kalau benar-benar kehabisan waktu.

**Jangan** tidur sebelum submit pertama. Submit versi valid lebih awal untuk mengunci entry, lalu polish.

---

## 8. Risiko dan yang dihindari

| # | Risiko | Mitigasi |
|---|---|---|
| 1 | **Judge hanya melihat contact sheet + outline (1.536 token/entry)** → fitur tak terlihat = nol poin | Setiap fitur wajib punya bukti visual di salah satu dari 4 frame; sebelum submit, cek: "kalau aku hanya melihat 4 gambar ini, apakah aku bisa menebak semua kriteria #1?" |
| 2 | **Farmer / oven / pisau tidak masuk frame** → gugur kriteria #1, kriteria pemutus pertama | `shots.js` memaksa staging: `1-run` menempatkan petani 40 px di belakang dan oven di depan pada jarak tetap, bukan hasil kebetulan |
| 3 | **Menyalin starter** → dossier starter byte-identical dengan house game ke-2, "plays as that game", tidak pernah masuk playoff | Kode ditulis dari nol, nama file & arsitektur berbeda, art & palette berbeda, mekanik inti (gobble/rage/3 baris) tidak ada di starter |
| 4 | **Entry ditolak tetap dihitung ke kuota** (10/hari, 20 total) | 21 cek §6 lulus **sebelum** submit; submit 1× versi valid, submit 2× hanya setelah polish terverifikasi |
| 5 | **Aset/merk pihak ketiga** → gugur originality + risiko diskualifikasi | Nol file gambar/audio; semua primitif canvas + Web Audio; tidak ada nama karakter/level game komersial |
| 6 | **Network request** → gate `references` gagal (entry invalid, 0, tanpa hadiah) | Cek #6 grep; tidak ada `fetch`, tidak ada font CDN (pakai font sistem), tidak ada `new Image()` |
| 7 | **Kunci API di repo** | Cek #19; tidak ada key apa pun; repo publik dibaca admin |
| 8 | **ES module gagal di `file://`** saat review manual | Classic script + namespace `window.DN` (lihat §4), diuji di cek #9 |
| 9 | **Dossier tidak byte-identical** (mis. dibangun dari folder repo, bukan `/output`) | `main.ts` selalu membangun dari `/output`; `cmp` dua run (cek #14) |
| 10 | **Screenshot > 256 KiB** karena scene padat | JPEG q82–88 / pngquant; verifikasi ulang setelah optimasi (cek #12) |
| 11 | **Transkrip di luar window** (session dimulai sebelum `2026-11-27T02:00:00Z`) | Mulai sesi baru sekarang, jangan pakai sesi riset ini untuk build |
| 12 | **`thinking_reproduces` < 30%** karena kode di-paste dari luar | Semua kode ditulis lewat write/edit agent di sesi build |
| 13 | **Tuning tidak fair** → kriteria #3 "narrow escape yang fair" | 3 kali main penuh di Fase 4; target: run rata-rata 400–700 m, mati karena keputusan, bukan karena spawn mustahil |

**Yang dihindari secara eksplisit:** judul generik ("Turkey Dodge", "Turkey Run"); cover = title screen;
playfield kosong; HUD teks polos tanpa meter; satu scene tanpa progresi; teks yang menyapa judge di UI;
angka `NaN`/`undefined` di HUD; panel end screen polos tanpa statistik.

---

## 9. Yang ditiru secara konsep, dan yang dibuat lebih bagus dari starter

### 9.1 Ditiru secara konsep (pola, bukan kode/aset)

1. **Chase camera runner** (Canabalt, Subway Surfers, Jetpack Joyride): bahaya datang dari kanan, pengejar
   dari kiri, jarak sebagai skor. Dipakai polanya saja.
2. **Meter risiko-untuk-kecepatan** (boost yang berbiaya, seperti drift/boost di racer): di sini gobble.
3. **State machine pengejar** (CHASE/SEARCH/LUNGE ala stealth game): membuat "farmer searches and corners"
   yang diminta kriteria #2 tanpa AI mahal.
4. **Progresi biome kontinu** (bukan level terpisah) seperti endless runner bertema: memenuhi "farmyard ke
   kitchen" dalam satu run, dan menghasilkan frame screenshot yang mencampur dua zona.
5. **Audio sintesis Web Audio** (bukan file): pola umum game jam; menghilangkan risiko gate `references`.
6. **Staging screenshot deterministik** (`?shot=`, `?seed=`) seperti yang dipakai starter — polanya dipakai,
   implementasinya ditulis ulang untuk 4 scene baru.

### 9.2 Setiap kelemahan starter dijawab konkret

| # | Kelemahan starter (VISION.md) | Jawaban di rencana ini |
|---|---|---|
| 1 | Playfield void gelap tanpa scenery | 3 lapis parallax + 3 zona bermorph (pagar, silo, jerami, lumbung, rak piring, kompor); latar **tidak pernah** kosong — ada ayam latar, uap, debu jerami |
| 2 | Tidak ada petani yang mengejar | `farmer.js`: petani ber sprite besar (≈ 110×130 px), mengekor, `SEARCH`, `LUNGE`, lasso; hadir di `1-run.jpg` dan `3-caught.jpg` |
| 3 | Tidak ada oven | `hazards.js`: pintu oven berengsel, zona panas berdenyut, glow + uap; hadir di `1-run.jpg` dan `3-caught.jpg` |
| 4 | Pisau hanya segitiga putih identik | Bilah melengkung `bezierCurveTo` + gagang kayu + highlight, 3 ukuran/kecepatan, berputar; 2 pisau dalam frame |
| 5 | Tidak ada state "escaped" | `4-escaped.jpg` + layar `escaped` dengan skor/jarak/best/restart; `ESCAPED` di 1400 m |
| 6 | Sprite kalkun kecil dan kasar | Kalkun ≈ 96×84 px, 3 lapis badan, ekor 5 arc, wattle, mata mengikuti arah, animasi 4-frame prosedural |
| 7 | HUD teks polos | HUD berikon: bar BREATH oranye, bell-meter RAGE, ikon kalkun untuk nyawa, angka `tabular`; semua terbaca di 50% zoom |
| 8 | Tanpa partikel/juice | Bulu saat kena, biji jagung saat pickup, uap oven, debu saat mendarat, screen shake, hit-stop 60 ms, flash SPOTTED |
| 9 | Judul generik "Turkey Dodge" | **DINNER BELL** — nama yang menyebut twist (bel = gobble = bahaya), subtitle "a turkey escape" |

**Tambahan yang tidak ada di starter sama sekali:** twist gobble/rage (keputusan inti), 3 baris gerak
(bukan 1 sumbu), progresi farmyard→barn→kitchen, dua end screen, audio 9 bunyi + musik, pause menu, medali,
`SEARCH`/`LUNGE` cornering.

### 9.3 Definisi selesai

- [ ] Title → play → caught → restart → escaped → restart semuanya jalan, offline, dan lewat `file://`.
- [ ] `1-run.jpg` memuat petani + oven + pisau + jagung + HUD (distance/score/lives/breath/rage) sekaligus.
- [ ] 4 screenshot: 1280×720, tiap ≤ 256 KiB, nama `1-run`…`4-escaped`.
- [ ] 21 cek §6 hijau.
- [ ] `dossier.json` byte-identical dari dua run, ≤ 1.5 MiB, dibangun dari `/output`.
- [ ] `vendor/makefun-game.ts` checksum sama dengan kit.
- [ ] README 3 badge live + About (website make.fun + topic `makefun`).
- [ ] Repo publik, dibuat setelah `2026-11-27T02:00:00Z`, lisensi MIT.
- [ ] Transkrip: ≥ 5 assistant turn, ≥ 30% authored, system prompt terunggah.
- [ ] Submit final ≥ 1,5 jam sebelum **29 Nov 2026 09:00 WIB**.
