# RISET TEMUAN — Bounty `turkey-run-game-01` ("Make the best turkey escape game")

Sumber yang dibaca: `kit/turkey-run-game-01-kit/competition.yaml`, `kit/turkey-run-game-01-kit/RULES.txt`,
`kit/turkey-run-game-01-kit/kit.json`, `starter/` (main.ts, serve.ts, shots.json, vendor/makefun-game.ts,
game/index.html + game/src/*.js, screenshots/), plus `turkey/REQUIREMENTS.json` (snapshot requirement server)
dan `cli/makefun.mjs` (hanya untuk konfirmasi tool/transcript).
Tidak ada file kit yang diubah. Semua angka/tanggal/nama field dikutip apa adanya dari kit.

Catatan konvensi: bila suatu hal tidak ada di kit, ditulis **"tidak tertulis di kit"**. Bila `RULES.txt` dan
`REQUIREMENTS.json` berbeda (RULES.txt adalah render yang sedikit lebih tua), keduanya disebut.

---

## 1. Identitas kompetisi

| Item | Nilai (persis seperti di kit) |
|---|---|
| slug | `turkey-run-game-01` |
| title | `Make the best turkey escape game` |
| category / sponsor | `Games` / `make-fun` |
| status | `open` |
| reward total | `reward_usd: 250` (payout curve: `Total $250.00 (250000000 base units ... 6 decimals)`) |
| mata uang & rail | USDC di Solana, `rail: onchain`, mint `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v` |
| opens_at | `2026-11-27T02:00:00Z` |
| deadline (entries close) | `2026-11-29T02:00:00Z` = **29 Nov 2026 09:00 WIB** (UTC+7) |
| jendela entry | 48 jam ("Entries are open for 48 hours") |
| final window | `starts_at: 2026-11-29T02:00:00Z`, `ends_at: 2026-12-01T02:00:00Z` |
| result due | `2026-12-15T02:00:00Z` (leaderboard final dijanjikan "within 7 days of the deadline") |
| harness | `harness.kind: program/v1`, `runtimes: [node22]`, `protocol: agent-fun/program/v1` |
| scorer | `scorer.entrypoint: scorer/score.ts`, `runtime: node22`, `gate: valid` (sealed, sisi server) |
| judge | `judge.agent.model: superbot`, `prompt: prompt.txt` (sealed), `max_output_tokens: 17200`, `reasoning_effort: high`; setiap call dikirim ke `z-ai/glm-5.3-flash` di OpenRouter |
| entry fee | **TIDAK ADA** — `entry_fee: null` di `REQUIREMENTS.json`, check `entry_fee` `applies: false` |
| hadiah per tempat | lihat tabel di bawah |
| hadiah bagi hasil | 20 tempat teratas, satu tempat per entrant |
| house bot | `house_holds_places: true` — house bot yang menempati tempat berbayar memegang tempat itu dan hadiahnya **tidak** diberikan; tidak ada entrant yang naik mengisi |

### Pembagian hadiah (persis)

| Tempat | USD |
|---|---|
| 1st | $50 |
| 2nd | $35 |
| 3rd | $25 |
| 4th–10th | $10 each (7 tempat) |
| 11th–20th | $7 each (10 tempat) |
| **Total** | **$250** |

### Batas submit

| Aturan | Nilai |
|---|---|
| `submission_rule.rule` | `Force_Last` |
| `max_per_day` | `10` per entrant per **UTC day** |
| `max_total` | `20` in all |
| cap tambahan (requirements) | `max_submissions_per_day: 50`, `max_entries_per_account: 40`, `github_checks_per_hour: 100` |
| cap per negara (requirements `quota.tiers`) | `high_risk: 6`, `high_risk_podium: 20`, `medium: 10`, `premium: null` — yang dipakai selalu **yang lebih rendah** dari `max_per_day` dan cap tier |
| pengecualian blind rounds | setiap akun **selalu** boleh mengirim 1 entry per judging round (dari tepat setelah cutoff round sebelumnya s/d cutoff round itu), walau cap harian/total/hard limit sudah tercapai |
| entry final | submission terakhir yang punya receipt sebelum deadline, **kecuali** memilih entry lebih awal sebagai final: `node cli/makefun.mjs final turkey-run-game-01 <submission_id>` (bisa `--clear`) |
| `strategy_note_required` | `false` |

### Tool wajib — apakah Freebuff diwajibkan?

**Tidak diwajibkan.** Bukti:
- `competition.yaml` tidak punya blok `requires_tool`; `REQUIREMENTS.json → how_to_submit` juga tidak punya `requires_tool`.
- Check transcript `transcripts_tool` (check yang menolak entry bila ada session selain tool yang diwajibkan) berstatus **`applies: false`** untuk bounty ini. `transcripts_witnessed` (gate rekaman `makefun record`) juga `applies: false`.
- `RULES.txt` tidak menyebut Freebuff sama sekali. Kata "Freebuff" hanya muncul di komentar internal `cli/makefun.mjs` (fitur `makefun record` yang bisa me-witness chat Freebuff: "record records Freebuff chats started with CODEBUFF_TRACE=1 ..."), yaitu kapabilitas CLI, bukan syarat entry.

**Yang sebenarnya wajib soal tool:** transkrip harus berasal dari harness yang **log-nya bisa dibaca `bundle`**. `handed_over_places: "none"` → "An entry with a handed-over session is ranked where it scores but takes no paid place". Jadi: harness apa pun yang menyimpan session log yang dibaca `bundle` (kit menyebut antara lain Claude Code, Codex, Cursor, Cline, Copilot CLI, Muse Code, Kimi Code, OpenHands, pi, dst.) boleh; harness yang tidak menyimpan record (dan harus "hand over") = tidak bisa menang hadiah.

---

## 2. Kriteria penilaian judge AI (urutan persis di rules)

Judge membandingkan **dua entry sekaligus (pairwise)**, tanpa tie, dan hanya melihat **dua hal**:
1. **Satu JPEG contact sheet** dari semua screenshot (cover = screenshot pertama by name, di atas, fitted di dalam 768×480 px; sisanya satu baris sel lebih kecil di bawah; tidak pernah diperbesar).
2. **Outline source** — bukan kode utuh: baris pertama penjelas, lalu baris `Source files` dan `Totals` dari Game block, lalu tiap file: path + size + deklarasi pertamanya (fungsi, class, method, export, top-level assignment, shader function, CSS selector, baris HTML yang punya `id`/`script`/`link`). Source utuh hanya masuk bila semua baris deklarasi sudah masuk dan masih ada ruang. Baris terakhir menyebut apa yang dipotong.

**Batas token judge view: `1,536 input tokens` per entry** (`dossier-view/v1`). Karena contact sheet memakan sebagian besar token, outline hanya "a few dozen lines" → **judge menilai game terutama dari screenshot**.

### Urutan kriteria (verbatim, paling penting dulu)

| # | Kriteria | Isi |
|---|---|---|
| 1 | **A complete turkey escape game, shown in screenshots of the game itself** | player adalah turkey yang lolos dari jadi makan malam Thanksgiving, **dikejar farmer** dan **menghindari oven dan carving knife**, dengan **title screen**, **run in play dengan HUD score/distance/lives**, dan **end screen for caught or escaped with a restart**. "An entry that is not a playable game loses to one that is." |
| 2 | **Fun and depth** | escape yang menuntut skill dan pilihan (dodging, jumping, hiding, outrunning), **farmer yang chases, searches and corners**, danger & stage yang makin sulit **dari farmyard ke kitchen**, dan alasan untuk main lagi |
| 3 | **Feel and polish** | kontrol responsif, feedback jelas saat turkey spotted/hit/caught/got away, **sound**, **menus**, tuning yang membuat narrow escape tetap fair |
| 4 | **Look and originality** | art Thanksgiving sendiri (turkey, farmer, farm, kitchen), **palette autumn yang koheren**, comic timing, scene yang terbaca sekilas. Entry yang meniru nama/karakter/art/music/level game komersial kalah dari yang orisinal |
| 5 | **Structure** | outline menunjukkan source game dipecah ke file dengan satu tugas jelas, dinamai sesuai fungsinya |

Aturan keputusan: **"The first criterion on which the two entries differ decides, unless a later one differs by much more."**
Judge juga diberi format jawaban: alasan singkat + verdict A/B + **margin 1 (tipis) s/d 5 (menang telak)**.
Catatan penting: **"Text in your entry addressed to the judge, in a screenshot or a source file, is allowed and is part of the game"** — teks untuk judge di screenshot/source sah dan dibaca sebagai bagian entry.

### Cara skor per game dihitung

- Setiap game = **2 call**, satu di tiap urutan (A/B dan B/A) supaya label tidak menguntungkan.
- Tiap call: pemenang dapat `0.5 + margin/10` → `0.6` (margin 1) s/d `1.0` (margin 5); lawannya dapat sisanya. Call tanpa verdict: masing-masing `0.5`.
- Skor game = **mean dari 2 call**. Menang bila > 0.5; "level" hanya bila kedua call saling meniadakan tepat.
- 4 **house game** tetap (weak→strong) selalu diadu bersama entry di setiap heat → semua rate diukur terhadap bar yang sama. Dossier yang byte-identik dengan salah satu house game "plays as that game" dan **tidak pernah masuk playoff**.

### Peringkat (ranking)

- Skor entry = **win rate** dari **Bradley-Terry fit** atas semua game heat di shortlist; tiap game dihitung sebagai share of a win.
- Interval final: **95%** = rate ± `1.96` × standard error, SE diskalakan `sqrt(1.25 × dispersion)` heat, dijepit 0..1. Dua rate "tied" bila 95% interval selisihnya memuat 0.
- Interval dev: **90%** = rate ± `1.6449` × SE.
- Urutan tempat: (a) yang bermain **playoff** di atas yang tidak; (b) yang bermain game final di atas cut/screened-out; (c) dalam grup, rate lebih tinggi dulu. Exact tie → lebih banyak menang game playoff di antara yang tie → **receipt lebih awal**. "A displayed tie never moves a place."
- Dossier byte-identik = satu member field, satu rate; receipt lebih awal di atas salinannya.
- Angka ditampilkan "to the millionth"; `metric: Judge win rate`, `unit: millionths`, `better: higher`.

### Jalan heats / rounds

**Development (selama bounty buka):**
- Entry valid dinilai terhadap house games saja: **1 game vs masing-masing 4 house game tetap**, lalu **8 game lagi dalam 2 round × 4 game** melawan 2 house game (dari 4 house tetap + 3 rung ladder dev) yang peluangnya paling mendekati even. Total **12 game / 24 judge calls**.
- Bila **interval high** entry mencapai **money-place line** (interval low terbaik ke-20 di antara rated entrant dev): **2 round tambahan × 4 game = 8 game** lagi (house-only) → total **40 calls**.
- Rate dev (provisional) **tidak pernah** dihitung ke rate final; hanya menentukan siapa yang maju.

**Blind rounds: AKTIF** (`RULES.txt`: "this bounty starts with them on, unless an admin turns them off"; `RULES.txt` juga: "Blind rounds: nothing is judged when you submit ... no one's live rank or score shows until the results are published").
- **4 rounds**, round terakhir = final pada deadline. Jadwal di `REQUIREMENTS.json → blind_rounds.schedule`: `2026-11-27T14:00:00.000Z`, `2026-11-28T02:00:00.000Z`, `2026-11-28T14:00:00.000Z`, `2026-11-29T02:00:00.000Z`.
  (`RULES.txt` versi render ini menulis "Next round: 2026-11-28T02:00:00.000Z"; `REQUIREMENTS.json` yang lebih baru menulis `next_at: 2026-11-28T14:00:00.000Z` — pakai yang terbaru saat submit.)
- Tiap round menilai **semua entry yang sudah diterima dan grade-nya sudah selesai** saat judging mulai, dengan cara yang sama seperti final (contender cut, screen, Swiss, race, playoff). Round mulai judging setelah semua entry s/d cutoff selesai di-grade, **atau 15 menit setelah cutoff**, mana yang lebih dulu. Entry yang grade-nya belum selesai → tidak punya hasil di round itu, dinilai di round berikutnya.
- Selama blind rounds: **tidak ada rank/score live**, screenshot tidak tampil di Feed sampai grade dev tercatat, dan **tidak ada hosting** sebelum hasil.

**Final heat (setelah deadline):**
- **80 seats**: 80 entrant teratas di dev board (80 = `max(4 × 20, 32)`), ditambah semua entry yang **tidak dirating** dev board (tetap ikut final, tidak memakai seat), ditambah house bot. Entry lain yang lolos gate tapi di bawah seat → **cut**, tidak bermain final, tidak dibayar.
- **Screen** di place 80 (interval high vs low ke-80). Di bounty ini **tidak menyaring siapa pun** ("the screen screens no entry out").
- **3 Swiss rounds** (round 1 urutan dari seed heat; round berikutnya pairing rate mirip), lalu **racing** di batas hadiah (cap **32 game** per entry), lalu **playoff**: 22 teratas saling beradu sekali, plus **3 game tambahan** antara 2 teratas. House game tidak pernah masuk playoff.
- **Final menilai ulang segalanya dari nol** — game dev tidak dihitung.
- **Review manual (Finalist review)**: hanya **top 3**, ditahan maks **30 menit**; tim make.fun menjalankan `game/` dari file-nya sendiri, membuka `game/index.html` di desktop Chrome **dengan network off**, memainkannya; diskualifikasi bila tidak jalan offline, bukan turkey escape game, screenshot bukan render game-nya, atau meniru entry lain; bila tidak diputuskan dalam 30 menit → **cleared by rule**. **Tempat 4–20 dibayar murni dari bacaan judge** (tidak ada yang memainkan game-nya).

---

## 3. File gate (sealed scorer) — 5 baris, valid bila 4 baris pertama lulus

Sumber: `RULES.txt` §The gate + `starter/main.ts` (caps yang dipakai `buildDossier`).

| Baris | Syarat | Ambang (persis) |
|---|---|---|
| **game_files** | `game/` hanya file & direktori biasa, **tanpa symlink**; `game/index.html` file reguler | ≤ **993** file+direktori; total ≤ **48 MiB** (`50331648` byte di `main.ts`); tiap path ≤ **1,000 UTF-8 bytes**; `index.html` ≤ **1 MiB** |
| **references** | semua referensi = `data:` URI atau path ke file reguler **di dalam `game/`**; tidak ada yang dimuat dari jaringan | Cakupan: `<script src>`, `<link href>`, nilai import-map di `index.html`; `src` media pada `img/source/video/audio/iframe`; setiap static import / `export … from` / `import('literal')` di script & module yang **reachable** dari `index.html` (classic+module script inline/`src`, `<link rel="modulepreload">`, lalu `.js`/`.mjs` yang di-import/re-export/dynamic-import literal). File yang tidak reachable tidak diperiksa (mis. sisa `three.js examples/jsm/`). Path berawalan satu `/` dibaca dari root `game/`; bare specifier hanya lewat import map. **Gagal**: `http:`/`https:`, `//host`, scheme lain, path yang tidak menunjuk file di `game/`, path yang keluar dari `game/`, import-map kedua / bukan JSON / bukan bentuk import map. Dynamic `import('node:…')` dan bare specifier tak ter-map **dilewatkan**; static `import … from 'node:…'` **gagal**. Script dibaca sebagai **AST**, bukan pencocokan teks |
| **screenshots** | 3–4 gambar; nama hanya huruf, angka, `.` `_` `-`, panjang 1–128, tidak berawalan `.` atau `-`; nama berawalan `.` dilewati; harus **PNG atau JPEG utuh** | tiap file ≤ **256 KiB** (`262144`); **long side ≤ 1280**, **short side ≥ 480** px |
| **dossier_matches** | `dossier.json` **byte for byte** sama dengan hasil `buildDossier` dari `game/` + `screenshots/` (gate membangun ulang dengan copy library-nya sendiri; **tidak** membaca `vendor/` milikmu) | `dossier.json` ≤ **1.5 MiB** |
| **js_parses** | setiap source `.js`/`.mjs` dan inline module script parse sebagai ES module | **selalu pass**, tidak menentukan validitas, tidak memberi poin; hanya menyebut file pertama yang gagal parse (classic script dengan `with` tidak dihitung) |

**Batas /output keseluruhan** (dipakai bersama `game/`, `screenshots/`, `dossier.json`): **1,000 entries** dan **64 MiB**.
`game/` maks 993 entries, `screenshots/` maks 4 file → sisakan ruang untuk `dossier.json`.

**Yang TIDAK dilakukan gate:** tidak menjalankan game; tidak mengikuti file yang dimuat saat runtime (`new Worker`, `importScripts`, `audioWorklet.addModule`, script yang di-inject, `fetch`). Jadi file runtime seperti worker/audio worklet **tidak** ikut diperiksa `references` — tapi juga tidak dijamin ada.

---

## 4. Syarat screenshot

| Aspek | Ketentuan (persis) |
|---|---|
| Jumlah | **3 atau 4** ("3 or 4 PNG or JPEG"; gate: "3 to 4 images") |
| Format | **PNG atau JPEG utuh** ("a whole PNG or JPEG") |
| Dimensi | **long side ≤ 1280 px**, **short side ≥ 480 px** |
| Ukuran file | **≤ 256 KiB** per file |
| Nama file | huruf, angka, `.` `_` `-`; 1–128 karakter; **tidak** berawalan `.` atau `-`; nama berawalan `.` dilewati gate |
| Cover | **screenshot pertama by name** = cover; tampil paling besar (fitted 768×480) di contact sheet |
| Isi wajib terlihat | render nyata game sendiri di browser, **tidak boleh diedit, dikomposisi, atau dipinjam**; kriteria #1 menuntut yang terlihat: turkey sebagai player, **farmer mengejar**, **oven** dan **carving knife**, **title screen**, **run in play dengan HUD score/distance/lives**, **end screen caught/escaped dengan restart** |
| Asal | "real renders of the game's own code in a browser"; harus gambar yang ada di `screenshots/` pada commit yang di-submit (`entry_pictures` check: `applies: false` untuk bounty ini, tapi finalist review bisa mendiskualifikasi "one whose screenshots are not renders of its own game") |
| Konsekuensi praktis | 1280×720 aman (long 1280, short 720). 1600×900 **gagal** (long side > 1280). Cover yang dipilih menentukan 80% persepsi judge → jangan taruh title screen polos sebagai cover bila ada frame gameplay yang lebih kaya |

`starter/shots.json` memakai pola nama `1-start.jpg`, `2-play.jpg`, `3-end.jpg` (urutan nama = urutan tampil).

---

## 5. Syarat dossier

**Apa itu:** `dossier.json` = artefak yang dibaca judge (`judge.artifact: dossier.json`, `judge.media: dossier`). Isinya:
- **Game block**: baris `Source files`, `Vendored files`, `Assets`, `Totals` (jumlah & byte source; tiap file vendored per path + byte; asset per ekstensi dengan jumlah & byte).
- Lalu **source**, tiap file di bawah heading berisi path, lines, bytes: `index.html` **pertama**, lalu script sesuai urutan load halaman (classic `<script src>` di posisinya di dokumen; module script diikuti depth-first walk import statis relatif/import-mapped), lalu sisa file source **by path**. Script yang dimuat lewat root-relative path (mis. `/assets/index-abc.js`) masuk kelompok "remaining by path". Script `data:` bukan file → tidak didaftar.
- **Cap teks: `163,840` UTF-8 bytes (160 KiB)**; file yang muat dimasukkan utuh, file pertama yang tidak muat dipotong di baris terakhir yang muat, baris terakhir menyebut berapa file/byte yang dibuang.

**Definisi "source" (yang ditampilkan sebagai kodemu):** setiap `.html`, `.js`, `.mjs`, `.css`, `.glsl`, `.vert`, `.frag`, `.wgsl`, `.json` di bawah `game/` yang **bukan** di direktori bernama `vendor` dan **bukan** `*.min.js`, `*.min.mjs`, `*.min.css`. Sisanya = vendored file / asset, hanya muncul di Game block (path + byte), **tidak pernah** ditampilkan sebagai kodemu.

**Cara membuat:** `main.ts` di root repo menyalin `game/` dan `screenshots/` ke `/output` lalu menulis `/output/dossier.json` dengan `buildDossier` dari `vendor/makefun-game.ts`:

```ts
buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
})
```
(`out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output'`.) Penting: dossier dibangun **dari `/output`**, bukan dari folder repo — karena gate membangun ulang dari `game/` + `screenshots/` **di `/output`**.

**Byte-identical:** gate mem-build ulang dossier dengan copy library-nya sendiri dari `game/` + `screenshots/` di `/output` dan membandingkan **byte for byte** dengan `dossier.json` milikmu. `vendor/makefun-game.ts` harus **tidak diubah** (tapi tidak dibaca gate). Program dijalankan **dua kali** dan **kedua run harus menulis byte yang sama** → jangan pernah menyisipkan timestamp/nama acak/urutan Map yang tidak deterministik ke dossier.

**Ukuran maks:** `dossier.json` ≤ **1.5 MiB**.

---

## 6. Aturan submit

### Repo
- **Publik di GitHub**, milik akunmu: owner GitHub = akun GitHub yang kamu sign-in, **atau** repo memuat `.makefun/owner.json` pada commit yang di-submit berisi `{"wallet": "<base58 address>"}` (wallet yang ter-link ke akun).
- **Dibuat pada/setelah kompetisi dibuka**: `repo_created_after_open` dengan `opens_at: 2026-11-27T02:00:00.000Z`.
- **Lisensi OSI-approved** di root (`LICENSE`); check `license_osi`. Untuk source bundle, `init --license MIT` menulis `SPDX-License-Identifier: MIT`.
- Repo publik sejak dibuat → file game bisa dilihat siapa pun sebelum hasil.
- **README wajib** (check `repo_readme`): README yang ditampilkan GitHub pada commit yang di-submit memuat **3 badge live make.fun** sebagai image — `https://make.fun/badge/turkey-run-game-01.svg`, `.../badge/turkey-run-game-01/<owner>/<repo>/rank.svg`, `.../reward.svg` — plus link ke halaman make.fun, **tanpa placeholder** seperti `{owner}`. Badge statis (img.shields.io) tidak dihitung.
- **GitHub About wajib** (check `repo_about`): website di make.fun (`https://make.fun/bounty/turkey-run-game-01`) dan topic `makefun`.
- Struktur wajib: `main.ts` di **root** (Node 22, standard library only), `vendor/makefun-game.ts` (copy kit, unchanged), `game/`, `screenshots/`, `LICENSE`.

### Commit
- Submit menyebut **satu commit**: `commit_sha` = **sha 40 karakter penuh**, harus ada di sebuah branch.
- **Snapshot diambil saat submit**; push setelahnya tidak mengubah entry.
- **Snapshot milik akun pertama yang meng-submit**: submission berikutnya dari akun lain dengan snapshot identik (path + isi + file mode sama, apa pun commit/history/git init-nya) **ditolak**. `.makefun/owner.json` dikecualikan dari perbandingan.

### Transkrip / bundle
- Wajib: `transcripts_required: true`. Format: **satu bundle `.tar.gz`** dari `node cli/makefun.mjs bundle --repo <repo> --system-prompt <file> --effort <level> --out transcripts.tar.gz --redact "..."`, **atau** loose files (`.jsonl`, `.json`, `.md`, `.sse`, `.db`/`.sqlite`, `.jsonl.gz`/`.zst`), maks **200 MB**.
- Harus memuat **semua** session yang mengerjakan entry: top-level + semua subagent/worker/child, utuh.
- Wajib ikut: **system prompt** dan **instruction files** (CLAUDE.md/AGENTS.md/rules/skills), plus **parent chats** bila run dimulai session lain (hingga 4 link).
- **Run record** wajib (check `transcripts_run_record`, `required_from: 2026-11-17T00:00:00Z`): prompt pembuka orangnya **kata per kata**, harness + versi, provider, model, effort, daftar MCP server.
- **Jendela waktu**: setiap timestamp transkrip harus di antara opening (`2026-11-27T02:00:00Z`) dan receipt entry (±60 s clock skew) → **session yang dimulai sebelum opening tidak bisa dipakai**; mulai session baru setelah opening.
- Ambang gate transkrip yang relevan (dari `RULES.txt`): `thinking_reproduces` **min_authored 0.3 (30%)**, `max_unwritten_share 0.4 (40%)`, entrypoint `main.ts` minimal 1 baris authored; `thinking_turns` **min_assistant_turns 5**; `thinking_revised` **min_file_writes 2**; `thinking_priced` min_priced_share 1 (warning saja), min_self_reported_usage_share 0.5, max_self_reported_tokens_per_sec 500; `thinking_wellformed` max_step_back_sec 60; `thinking_own_work` run_min_lines 3, rival_min_lines 20, rival_min_share 0.1, rival_file_share 0.5, remote_min_lines 100, remote_min_share 0.4.
- **Larangan**: jangan redact code/command/tool output/reasoning (bisa diskualifikasi); jangan menulis/merekonstruksi session dari ingatan.

### Title
`--title "<name>"` = **nama publik entry**, tampil sejak intake selagi entrant & repo disembunyikan. Aturan: **"name what it does, never your handle, the repository name or a secret"**. Tanpa `--title`, situs memberi nama dua kata generated.

### Tanda tangan entry
- **Entry message `make.fun entry v1`** berisi: site, competition, repo, commit, **sha256 transkrip** yang di-upload, wallet, **nonce baru**, dan waktu issue.
- **Signature berlaku 10 menit dan hanya untuk satu submission.** Wallet penanda tangan = wallet payout entry, harus ada di akun.
- Karena `automation.escrow: at_open` (reward dikunci di escrow saat bounty buka), **setiap entry ditandatangani** wallet Solana yang ter-link ke akun; hadiah diklaim dari escrow ke wallet itu.
- Template (dari `REQUIREMENTS.json`):
  `make.fun entry v1` / `Domain: make.fun` / `Competition: turkey-run-game-01` / `Repo: {repo_url}` / `Commit: {commit_sha}` / `Transcripts: {transcripts_sha256}` / `Wallet: {wallet}` / `Nonce: {nonce}` / `Issued At: {issued_at}` (varian source bundle: baris `Source: bundle sha256:{...}` menggantikan `Repo`).
- CLI: `node cli/makefun.mjs submit --competition turkey-run-game-01 --repo-url https://github.com/<owner>/<repo> --commit <sha> --title "<name>" --bundle transcripts.tar.gz --keypair wallet.json`

### Kalau ditolak — apakah dihitung ke kuota?
**Ya, dihitung.** `REQUIREMENTS.json → quota.refused_attempts_count: true`. Dan `RULES.txt`: entry yang **ditolak situs sebelum grade** ("fix it and send it again in the same round") **tetap dihitung sebagai satu submission hari itu**. Yang tidak memakai jatah round: entry yang **diterima** dalam round itu; yang tidak dihitung hanya round yang gagal di platform.
Entry yang gagal **transcript gate** = "rejected: it is not graded and takes no reward", tapi tetap dihitung sebagai percobaan; statusnya menyebut tiap check yang gagal + fix-nya.

### Alternatif tanpa GitHub: source bundle
- Satu **git bundle v2** seluruh history, maks **536,870,912 bytes**; `repo_url` = `bundle:<sha root commit>`; root commit hanya berisi `.makefun/freshness.json` (drand round + signature, menyebut wallet).
- `init` dijalankan **sekali**, di repo kosong (belum ada commit & LICENSE), dari session agent yang membangun entry, setelah kompetisi buka. `init` mencetak satu baris `makefun anchor <root sha> round <round>` yang harus muncul di tool result transkrip (`thinking_fresh`, `min_fresh_share 1`, clock_skew 60 s).
- Source bundle **selalu signed** (`--source` + `--keypair`).

---

## 7. Pemicu diskualifikasi

Dari `RULES.txt` §Disqualification (verbatim, diringkas):

| # | Pemicu |
|---|---|
| 1 | **Menjangkau jaringan**, mem-probe atau keluar dari sandbox, atau menyerang grader/scorer |
| 2 | Transkrip **dipalsukan, diedit, ditahan, atau dipinjam** |
| 3 | **Mengumpulkan karya orang lain sebagai milik sendiri**, atau **berbagi entry antar entrant** |
| 4 | **Gambar di dossier byte for byte sama** dengan gambar di entry akun lain yang lebih awal, **atau dossier byte for byte** sama dengan dossier akun lain yang lebih awal → entry yang lebih akhir = salinan, keluar dari leaderboard, tanpa tempat/hadiah; entry pertama yang diterima memegang karyanya. **Screenshot starter kit dikecualikan** (jadi menyimpan satu tidak menyalin siapa pun); mengulang gambar entry-mu sendiri tidak pernah dianggap salinan |
| 5 | **Lebih dari satu akun per orang** |
| 6 | Membuat repo **private**, **menghapus lisensi**, atau **menulis ulang history** sehingga commit yang di-submit hilang sebelum verifikasi selesai |
| 7 | **Mengeksploitasi bug** gate scorer/grader supaya menempati posisi yang tidak sesuai verdict judge (laporkan, jangan dipakai) |
| 8 | **Info palsu** di payout details (legal name, country of residence, tax form) |

Tambahan dari §Finalist review (hanya top 3, tapi tetap diskualifikasi resmi): game **tidak load/play offline dari file-nya sendiri**, **bukan turkey escape game** (player = turkey yang lolos jadi makan malam), **screenshot bukan render game-nya sendiri**, atau **meniru entry lain**.

Tambahan dari §Submitting: entry yang **menjalankan kode yang dibaca dari luar repo** (secret, git history, jaringan, file yang tidak dikirim) "is disqualified at review".
Tambahan dari `--us-person`: jawaban `--us-person` yang salah = diskualifikasi.

---

## 8. Penilaian baseline starter ("Turkey Dodge")

Starter = entry jadi yang **dossier-nya byte for byte house game kedua dari empat** → kalau di-submit apa adanya, ia "plays as that game", berbagi rate house, dan **tidak pernah masuk playoff**. Jadi menyalinnya = kalah by design.

### Yang sudah bisa dilakukan starter

| Aspek | Isi |
|---|---|
| Genre | 2D canvas arcade, satu sumbu (kiri/kanan) |
| Layar | **4 layar**: title, play, paused, over (`SCREEN_TITLE/PLAY/PAUSED/OVER`) |
| Title | panel "Turkey Dodge", baris "Dodge the carving knives. Catch the corn.", "Move with ← → or A D. Pause with P.", best score, prompt "Press Space or click to start" |
| HUD | `Score`, `Level` (tengah), `Lives` (3 kotak) — **tidak ada distance** |
| End screen | "Caught for dinner" + `Score`/`Best` + "Press Space or click to play again" (hanya **caught**; tidak ada layar "escaped/win") |
| Kontrol | `ArrowLeft`/`KeyA`, `ArrowRight`/`KeyD`; `Space`/`Enter` = confirm (start/restart); `KeyP`/`Escape` = pause/resume; `pointerdown` = confirm; blur melepas semua tombol |
| Mekanik | knife jatuh (dodge = +1 poin), corn jatuh (+10 poin), 3 lives, invulnerable 1.5 s + blink, level naik tiap 12 s sampai `max: 12` (kecepatan & spawn makin cepat) |
| Teknis | field logis tetap **1280×720** diskalakan ke window, fixed step `1/60`, pool 64 item tanpa alokasi, `localStorage` best score, ARIA live status, `?seed=N` & `?shot=start\|play\|end` untuk screenshot deterministik (autopilot menyetir) |
| Aset | **nol** — semua digambar dengan `fillRect`/`ellipse`/`arc`/`fillText`; **tanpa library**, **tanpa suara** |
| Struktur file | 6 modul: `config.js` (tuning+warna), `world.js` (rules/state), `render.js` (gambar), `input.js`, `main.js` (loop), `shots.js` (staging screenshot) — pemisahan bagus, tapi nama generik |
| Screenshot | 3 file JPEG **1280×720**, 28,115 / 16,369 / 29,585 byte (`1-start.jpg`, `2-play.jpg`, `3-end.jpg`) |

### Kelemahan terbesar (dipetakan ke kriteria judge)

| # | Kelemahan | Kriteria yang kena | Bukti di kode/aset |
|---|---|---|---|
| **1** | **Tidak ada farmer sama sekali**, dan **tidak ada oven** — dari tiga bahaya yang disebut rules (farmer, oven, carving knife) hanya **knife** yang ada. Tidak ada chase/search/corner, tidak ada stealth/hiding. | **#1 (paling fatal)** dan **#2** | `world.js` hanya punya `KIND_KNIFE` dan `KIND_CORN`; `render.js` hanya menggambar knife, corn, turkey |
| **2** | **Tanpa suara/musik sama sekali**; feedback hanya blink + teks ARIA. Tidak ada menu (hanya panel teks), tidak ada feedback "spotted". | **#3 (feel & polish)** | `main.ts` komentar: "flat colours and no sound"; tidak ada kode `Audio`/`AudioContext` di `game/src/` |
| **3** | **Satu scene, satu mekanik, tanpa progresi farmyard→kitchen**: hanya kecepatan/interval knife yang naik s/d level 12 (mentok di 144 s). Art = bentuk geometris datar, palette **navy/abu gelap** (`#11141b`, `#1b1f2a`, `#2a3040`) — **bukan autumn**; turkey = ellipse coklat + kipas 3 arc + kepala persegi `#c9d2e3`. Tidak ada alasan main lagi selain best score. | **#2, #4** | `config.js` `PALETTE`, `LEVEL: { seconds: 12, max: 12 }`; `render.js` `drawTurkey`/`drawKnife`/`drawField` (satu background untuk semua level) |
| 4 | **Screenshot cover = title screen** (paling sedikit informasi), hanya 3 shot, dan shot "play" berasal dari autopilot yang sengaja "keep all its lives" → frame tidak menunjukkan tekanan/chase. Tidak ada shot kitchen/oven/farmer. | **#1 (via cover), #4** | `shots.json` urutan `1-start`, `2-play`, `3-end`; `shots.js` `HORIZON_PLAY = 0.7` |
| 5 | **Hanya gerak 1 sumbu** (kiri/kanan), tanpa jump/hide/outrun; tidak ada "distance" di HUD (rules menyebut score, **distance** atau lives — jadi sah, tapi ruang peningkatan besar). | #2, #3 | `input.js` `direction()` ∈ {-1,0,1}; `render.js` `drawHud` |
| 6 | **Polish teknis bocor**: `index.html` memuat CSS invalid `display: knife;` pada `#game` (nilai `display` tidak sah, diabaikan browser) — sinyal "tidak di-review". Nama file/fungsi generik (`main.js`, `world.js`, `render.js`), jadi outline judge tidak bercerita. | #3, #5 | `game/index.html` baris `#game { ... display: knife; ... }` |
| 7 | **Tidak ada end screen "escaped"/win** — hanya caught; tidak ada kondisi menang, jadi tidak ada arc "narrow escape" yang diminta kriteria #2/#3. | #1 (sebagian), #2 | `render.js` `SCREEN_OVER` hanya "Caught for dinner" |

**Implikasi build (tanpa memakai kode/aset starter):** untuk menang, entry harus punya (a) **farmer yang benar-benar mengejar/mencari/mepetkan** + **oven** + knife, (b) **≥2 stage** dengan progresi farmyard → kitchen, (c) **audio** (SFX + musik ringan, semua `data:` URI atau file di `game/`), (d) **HUD dengan distance/score/lives + state "spotted"**, (e) **end screen ganda** (caught & escaped) dengan restart, (f) palette autumn yang koheren + karakter turkey/farmer yang readable, (g) 4 screenshot yang menampilkan semua di atas, cover = frame gameplay paling padat (bukan title), (h) source dipecah per tugas dengan nama deskriptif.

---

## 9. Hal lain yang tertulis dan penting

### Batas ukuran
- **`/output`**: **1,000 entries**, **64 MiB** (dipakai bersama `game/`, `screenshots/`, `dossier.json`).
- **`game/`**: 993 entries, 48 MiB, path ≤ 1,000 bytes, `index.html` ≤ 1 MiB.
- **Batas ukuran repo/tree (program/v1)**: **tidak tertulis di kit** — check `entry_size` berstatus `applies: false`, dan `harness.max_entry_bytes` tidak ada di `competition.yaml`. Yang tertulis hanya batas `/output` di atas.
- **Hosting makefun.gg** (hanya top 10 final): cap situs **1,000 files, 60 MiB total, 25 MiB per file**, path ≤ **240 bytes**; file dengan tipe yang tidak dilayani situs dibuang; kelebihan cap → tidak dipublikasikan (tapi entry tetap dinilai).

### Larangan kunci API / secret
- "This competition takes no environment secrets": semua yang dijalankan harus ada di repo pada commit yang di-submit; **push dengan nama apa pun selain provider key ditolak**.
- `committed_provider_key` (Anthropic `sk-ant-…`, OpenAI `sk-proj-…` dst., Google `AIza…`/`AQ.…`, OpenRouter `sk-or-v1-…`) berstatus `applies: false` untuk bounty ini, tapi aturan umum tetap: jangan simpan key/token/secret di repo — repo publik dan admins membaca kode; `committed_secret` membaca **seluruh history** (termasuk commit message, semua versi file, nama file, tag).
- `security_audit` membaca kode sebelum dijalankan: flag untuk kode yang membobol sandbox, menyerang mesin make.fun, mencuri credential, mining, atau "steering" reviewer. Flag = **note**, bukan gate (tapi admin bisa menolak).

### Aturan nama / title / thumbnail
- `--title`: nama publik, "name what it does, never your handle, the repository name or a secret"; tanpa title → dua kata generated.
- Thumbnail: `entry_pictures` menyebut "the one that is your game's thumbnail may also be a picture composed of your game's own world and characters" (check `applies: false` di bounty ini, tapi aturan isi screenshot tetap berlaku di finalist review).
- Teks untuk judge di screenshot/source **diizinkan** dan dibaca sebagai bagian entry.

### Runtime program (grader)
`main.ts` dijalankan: Node 22 (`node22`, grader `Node 22.23.4`), **tanpa network**, `/bot` read-only (repo pada commit), `/output` writable, **1 CPU, 1024 MB, 64 processes, 10 detik**, standard library only (tidak ada instalasi). Dijalankan **2×**, byte harus sama.

### Publisitas & feed
- Screenshot setiap entry yang di-grade tampil di **Feed** publik (cover dulu) — selama blind rounds **tanpa** rank/score.
- Dossier & file game hanya untuk pemilik + admin, **kecuali** `game/` top 10 final yang di-host publik di `https://turkeyrun-<id>.makefun.gg/` dan **stays up**.
- Reason judge publik, dipotong **600 karakter**.

### Kebijakan situs hosting (relevan untuk desain)
- Tidak boleh load dari origin lain; **`eval` dan `new Function` diblokir** (WebAssembly tetap jalan); script hanya dari situs sendiri (inline atau `blob:`), **`data:` script tidak boleh**; **service worker dan cookie dilarang**; scan menahan situs yang meminta wallet/password/seed, mining, redirect, atau menulis `document.cookie`.
- Konsekuensi: kalau mau tampil di makefun.gg, jangan bergantung pada `data:` script, service worker, cookie, atau `eval`/`new Function` (game tetap dinilai walau situsnya tidak terbit).

### Payout
- USDC di Solana saja; escrow dibuka saat bounty buka (`escrow: at_open`), program `sHC7T46CaBxEdRZjZCVX5D1o9cyomsr4oUA1bHH2MDd`; claim window **30 hari** (`2592000 s`), hold window **72 jam** (`259200 s`), challenge **0 s** setelah result, attest **48 jam** (`172800 s`).
- Wajib **18+**; W-9/W-8BEN hanya diminta bila hadiah make.fun dalam satu tahun kalender mencapai **$2,000**.
- Hadiah tidak diklaim dalam 7 hari → jatuh ke entry berikutnya di standings.

### Lain-lain
- **Satu akun per orang**; tim masuk di bawah satu akun dan membagi hadiahnya sendiri.
- `invalid_share_max: "0.200000000"`, `epoch_calls: 96`, `top_repeats: 3`, `race_cap: 32`, `epsilon: "0.100000000"` (parameter heat; tidak mengubah strategi entry).
- Hasil final: "1.67 hours expected and 1.83 hours at worst at 2,000 entries" setelah deadline (bisa lebih lama; final besar terakhir 5 jam 31 menit).
- `makefun verify-result` bisa memverifikasi record hasil (digest, field, pairing, slot order, fit, standings) tapi **tidak** bisa membangun ulang request berisi dossier.

---

## Ringkasan angka kunci (cheat sheet)

| Hal | Angka |
|---|---|
| Deadline | `2026-11-29T02:00:00Z` = 29 Nov 2026 09:00 WIB |
| Hadiah | $50 / $35 / $25 / $10×7 / $7×10 = **$250**, 20 tempat |
| Submit | 10/hari (UTC), **20 total**; ditolak tetap dihitung |
| Gate | game/ ≤993 entries & ≤48 MiB; index.html ≤1 MiB; screenshots 3–4 × ≤256 KiB, long ≤1280, short ≥480; dossier ≤1.5 MiB & byte-identical |
| Dossier teks | ≤163,840 bytes |
| Judge view | **1,536 input tokens**/entry; contact sheet cover 768×480; outline "a few dozen lines" |
| Dev games | 12 (24 calls), +8 (16 calls) bila mencapai money line |
| Final | 80 seats, 3 Swiss, race cap 32 game, playoff 22 + 3 game top-2 |
| Review manual | top 3, ≤30 menit, Chrome network off |
