# RISET — `turkey-run-game-01` ("Make the best turkey escape game")

Ringkasan riset untuk keputusan build. Sumber: `RISET_TEMUAN.md` (temuan kit, 358 baris), `VISION.md`
(catatan screenshot starter + pencarian entry pesaing), dan `REQUIREMENTS.json`. Semua angka/tanggal
dikutip persis dari dokumen itu. Yang tidak diketahui ditulis **"belum diputuskan / perlu dicek saat build"**.

---

## 1. Ringkasan kompetisi

| Item | Nilai |
|---|---|
| slug / judul | `turkey-run-game-01` / `Make the best turkey escape game` |
| hadiah | **$250** total: 1st `$50`, 2nd `$35`, 3rd `$25`, 4th–10th `$10` (7 tempat), 11th–20th `$7` (10 tempat) |
| mata uang | USDC di Solana, `rail: onchain`, mint `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` (6 decimals) |
| dibuka | `2026-11-27T02:00:00Z` (jendela entry 48 jam) |
| **deadline** | **`2026-11-29T02:00:00Z` = 29 Nov 2026 09:00 WIB** |
| result due | `2026-12-15T02:00:00Z` |
| batas submit | **10 per UTC day**, **20 total** (`submission_rule: Force_Last`) |
| entry fee | **tidak ada** — `entry_fee: null`, check `entry_fee` `applies: false` |
| harness | `program/v1`, runtime `node22`, `/output` writable, **1 CPU, 1024 MB, 64 pids, 10 detik**, dijalankan **2×**, byte harus sama |
| tool wajib | **tidak ada** — Freebuff **tidak** diwajibkan (`requires_tool` tidak ada; `transcripts_tool` & `transcripts_witnessed` `applies: false`) |
| house bot | `house_holds_places: true` (tempat yang dipegang house bot tidak dibayar, tidak ada entrant yang naik) |

**Syarat tool yang sebenarnya:** transkrip harus dari harness yang log-nya dibaca `bundle`;
`handed_over_places: "none"` berarti session "handed over" tetap diranking tapi **tidak dapat tempat berbayar**.

---

## 2. Kriteria judge AI (urutan, dan cara menilai)

Judge membandingkan **dua entry sekaligus (pairwise)**, tanpa tie, hanya dari **dua hal**: **satu JPEG
contact sheet** semua screenshot (cover = screenshot pertama by name, fitted di dalam **768×480**, sisanya
satu baris sel lebih kecil) + **outline source** (path, size, deklarasi pertama tiap file — bukan kode utuh).
**Batas: `1,536 input tokens` per entry** (`dossier-view/v1`) → contact sheet memakan sebagian besar token,
outline tinggal "a few dozen lines".

| # | Kriteria | Konsekuensi praktis |
|---|---|---|
| 1 | **Complete turkey escape game, shown in screenshots of the game itself** — turkey lolos dari jadi makan malam, **dikejar farmer**, **menghindari oven dan carving knife**, ada **title screen**, **run in play dengan HUD score/distance/lives**, **end screen caught atau escaped + restart**. "An entry that is not a playable game loses to one that is." | Ini kriteria pemutus pertama. Semua elemen itu **harus terlihat di 4 gambar**, bukan hanya ada di kode |
| 2 | **Fun and depth** — dodging/jumping/hiding/outrunning, **farmer yang chases, searches, corners**, bahaya & stage makin sulit **dari farmyard ke kitchen**, alasan main lagi | Butuh AI farmer ber-state (patroli/cari), progresi 2 biome, dan skor yang bisa dikejar |
| 3 | **Feel and polish** — kontrol responsif, feedback saat spotted/hit/caught/got away, **sound**, **menus**, tuning narrow escape yang fair | Butuh audio (sintesis), indikator "SPOTTED", screen pause/end yang rapi |
| 4 | **Look and originality** — art Thanksgiving sendiri, **palette autumn koheren**, comic timing, terbaca sekilas; yang meniru game komersial kalah | Palette autumn wajib; tanpa aset/merk pihak ketiga |
| 5 | **Structure** — outline menunjukkan source dipecah per file dengan satu tugas jelas dan nama sesuai fungsi | Nama file harus deskriptif (`farmer.js`, `hazards.js`), bukan `world.js` generik |

**Keputusan:** "The first criterion on which the two entries differ decides, unless a later one differs by
much more." Judge menjawab: alasan singkat + verdict A/B + **margin 1–5**.

**Skor:** tiap pasangan = **2 call** (A/B dan B/A); pemenang per call dapat `0.5 + margin/10` (`0.6`–`1.0`);
skor game = mean 2 call. Peringkat = **win rate** dari **Bradley-Terry fit**, interval final **95%**,
interval dev **90%**. 4 **house game** tetap selalu ikut → semua rate diukur ke bar yang sama.

**Jalan heats:** blind rounds **AKTIF**, **4 round** (cutoff `2026-11-27T14:00Z`, `2026-11-28T02:00Z`,
`2026-11-28T14:00Z`, final `2026-11-29T02:00Z`) — tidak ada rank/score live. Dev: **12 game / 24 call**
(+8 game bila mencapai money line). Final: **80 seats**, **3 Swiss rounds**, racing cap **32 game**, playoff
**22** + 3 game top-2. **Review manual hanya top 3**, maks **30 menit**, Chrome **network off**; tempat 4–20
dibayar murni dari bacaan judge.

**Implikasi utama:** fitur yang tidak terlihat di contact sheet tidak menghasilkan poin. Outline hanya
"a few dozen lines" → **kualitas screenshot ≈ kualitas entry**.

---

## 3. File gate (sealed scorer) — angka persis

Entry valid bila **4 baris pertama** lulus (`js_parses` selalu pass, tidak memberi poin).

| Baris | Ambang |
|---|---|
| `game_files` | ≤ **993** file+direktori, total ≤ **48 MiB** (`50331648` byte), tiap path ≤ **1,000 UTF-8 bytes**, `game/index.html` ≤ **1 MiB**, tanpa symlink |
| `references` | setiap referensi = `data:` URI atau path ke file reguler **di dalam `game/`**; **nol network** (dibaca sebagai AST: `<script src>`, `<link href>`, import map, `src` media, static import/`export from`/`import('literal')` di file reachable) |
| `screenshots` | **3–4** file, tiap ≤ **256 KiB** (`262144`), **long side ≤ 1280**, **short side ≥ 480**, PNG/JPEG utuh, nama `[A-Za-z0-9._-]{1,128}` tidak berawalan `.`/`-` |
| `dossier_matches` | `dossier.json` **byte for byte** sama dengan hasil `buildDossier` dari `game/` + `screenshots/`; ≤ **1.5 MiB**; cap teks **163,840** byte |
| `js_parses` | semua `.js`/`.mjs` + inline module parse sebagai ES module |

Batas `/output` keseluruhan: **1,000 entries**, **64 MiB**. Gate **tidak menjalankan game** dan tidak
mengikuti file runtime (`new Worker`, `fetch`, `audioWorklet.addModule`).

---

## 4. Submit & diskualifikasi

**Repo:** publik GitHub, dibuat pada/setelah `2026-11-27T02:00:00.000Z`, lisensi OSI-approved, README wajib
memuat **3 badge live make.fun** (`/badge/turkey-run-game-01.svg`, `.../<owner>/<repo>/rank.svg`,
`.../reward.svg`) + link make.fun tanpa placeholder, About wajib website `https://make.fun/bounty/turkey-run-game-01`
+ topic `makefun`. `commit_sha` 40 karakter penuh. Snapshot diambil saat submit.

**Transkrip:** wajib, satu bundle `.tar.gz` (maks **200 MB**) atau loose files; harus memuat **semua** session
(top-level + subagent), **system prompt**, **instruction files**, **parent chats**, dan **run record**; semua
timestamp harus di antara opening dan receipt entry (±60 s) → **session harus dimulai setelah
`2026-11-27T02:00:00Z`**. Ambang: `min_authored 0.3`, `max_unwritten_share 0.4`, `min_assistant_turns 5`,
`min_file_writes 2`.

**Tanda tangan:** `make.fun entry v1` (site, competition, repo, commit, sha256 transkrip, wallet, nonce,
issued at), **berlaku 10 menit dan satu submission**; wallet penanda tangan = wallet payout.

**Title:** `--title` = nama publik, **"name what it does, never your handle, the repository name or a secret"**.

**Kalau ditolak:** **tetap dihitung ke kuota** (`quota.refused_attempts_count: true`; entry yang ditolak
situs sebelum grade "still counts as one of the day's submissions"). Gagal transcript gate = tidak dinilai,
tanpa hadiah, tapi tetap memakai jatah. → **validasi lokal dulu, submit hemat**.

**Pemicu diskualifikasi (dari RULES.txt):** menjangkau jaringan/mem-probe sandbox; transkrip dipalsukan/
diedit/ditahan/dipinjam; mengumpulkan karya orang lain; **dossier atau gambar byte for byte sama** dengan
entry lain yang lebih awal (screenshot starter kit dikecualikan); >1 akun per orang; repo jadi private,
lisensi dihapus, history ditulis ulang; mengeksploitasi bug gate; info payout palsu. Finalist review:
game tidak jalan offline, bukan turkey escape game, screenshot bukan render game sendiri, meniru entry lain.

**Starter adalah house game.** Dossier starter **byte for byte = house game kedua dari empat** → submit
apa adanya = "plays as that game", berbagi rate house, **tidak pernah masuk playoff**. Meniru/menyalin
starter = kalah by design.

---

## 5. Entry pesaing: 0 screenshot yang bisa dibaca

Empat jalur dicek pada **28 Nov 2026 ~09:25 WIB** (`VISION.md`), semuanya kosong:

| # | Jalur | Hasil |
|---|---|---|
| 1 | `GET /api/competitions/turkey-run-game-01/rounds` | `board: "hidden"`, `entries: []`; round 1 sudah dinilai (`ranked: [4864, null, null, null]`) tapi board disembunyikan |
| 2 | `GET /api/competitions/turkey-run-game-01/rounds/board` | `board: "hidden"`, `entries: []`, `total: 0` |
| 3 | Halaman bounty `https://make.fun/bounty/turkey-run-game-01` | hanya brief/escrow/rewards/prerequisites/deliverables; tidak ada Feed, tidak ada screenshot entry |
| 4 | Pencarian web "make.fun turkey-run-game-01" | tidak ada entry make.fun terindeks; hanya game kalkun tak terkait (Turkey Run 3D, Turkey Run Classic, Turkey Escape: Farm Breakout, game Genially) |

**Alasan:** blind rounds aktif → tidak ada rank/score dan screenshot tidak tampil sebelum grade dev tercatat;
Feed hanya menampilkan entry yang sudah di-grade, dan board hanya 5 entry di atas + 5 di bawah entry sendiri.

**Konsekuensi:** tidak ada benchmark pesaing. Rencana bertumpu pada **kriteria judge + kelemahan starter**,
bukan meniru/melawan entry tertentu. Data pesaing baru terbuka setelah entry sendiri dinilai.

---

## 6. Baseline starter "Turkey Dodge" — 9 kelemahan

Yang **sudah** ada: 4 layar (title/play/paused/over), HUD `Score`/`Level`/`Lives`, kontrol ←/→/A/D + Space +
P/Escape, knife (dodge +1) + corn (+10), 3 nyawa, invulnerable 1.5 s, level tiap 12 s s/d `max: 12`, nol aset,
tanpa library, **tanpa suara**, tanpa distance, end screen hanya "Caught for dinner".

| # | Kelemahan (VISION.md) | Bukti kode / screenshot |
|---|---|---|
| 1 | **Playfield void gelap tanpa scenery** — tidak ada tema peternakan/Thanksgiving | palette `#11141b`, `#1b1f2a`, `#2a3040`; `drawField` hanya sky + ground rect |
| 2 | **Tidak ada petani yang mengejar** (brief mewajibkan) | `world.js` hanya `KIND_KNIFE` dan `KIND_CORN` |
| 3 | **Tidak ada oven** (brief mewajibkan) | tidak ada entitas oven di `world.js`/`render.js` |
| 4 | **Pisau hanya segitiga putih identik** — tak terbaca sebagai pisau ukir, tanpa variasi | `drawKnife`: satu segitiga + gagang |
| 5 | **Tidak ada state "escaped"** — hanya caught | `SCREEN_OVER` = "Caught for dinner" |
| 6 | **Sprite kalkun kecil dan kasar**, tanpa animasi/ekspresi | `drawTurkey`: ellipse + 3 arc + kepala persegi |
| 7 | **HUD teks polos**, tanpa ikon/bar/indikator jarak | `drawHud`: `Score`/`Level`/kotak `Lives` |
| 8 | **Tanpa partikel, latar berlapis, atau juice** | tanpa feedback makan jagung / kehilangan nyawa / naik level |
| 9 | **Judul generik "Turkey Dodge"** — tanpa identitas | title panel |

Tambahan dari analisis kode (`RISET_TEMUAN.md` §8): gerak **1 sumbu** (kiri/kanan) tanpa jump/hide/outrun;
**satu scene** tanpa progresi farmyard→kitchen; **cover = title screen** (paling sedikit informasi); CSS
invalid `display: knife;` di `index.html` (sinyal kurang di-review); nama file generik (`world.js`,
`render.js`) sehingga outline judge tidak bercerita.

**Yang harus dibuktikan screenshot entry** (pelajaran dari starter): judul sendiri (bukan "Turkey Dodge"),
tiap frame padat, scenery peternakan/dapur terlihat, **petani + oven + pisau hadir**, HUD lengkap
(skor, jarak/level, nyawa), kalkun besar dan terbaca, dan momen berbeda yang membuktikan fitur.

---

## 7. Angka yang dipakai untuk keputusan build

| Hal | Angka |
|---|---|
| Sisa waktu saat riset ini ditulis | 28 Nov 2026 ~09:40 WIB → deadline 29 Nov 2026 09:00 WIB = **±23 jam 20 menit** |
| Target submit | **28 Nov 2026 22:00 WIB** (buffer ±11 jam ke deadline) |
| Screenshot | 4 file, 1280×720, tiap ≤ 256 KiB |
| Dossier | ≤ 1.5 MiB, byte-identical, `buildDossier` (bukan edit tangan) |
| `game/` | ≤ 993 entries, ≤ 48 MiB, `index.html` ≤ 1 MiB |
| Submit | maks 10/hari, 20 total, ditolak tetap dihitung |
