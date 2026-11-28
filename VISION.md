# VISION — Catatan baca screenshot starter turkey-run-game-01

Dibaca oleh Muse (vision) dari file kit starter. Bukan entry pesaing — ini baseline starter yang harus dikalahkan. Catatan ini diserahkan ke DeepSeek untuk bahan RENCANA.md.

## Screenshot entry pesaing: 0 yang bisa dibaca

Empat jalur dicek, semuanya kosong (28 Nov 2026 ~09:25 WIB):
1. `GET /api/competitions/turkey-run-game-01/rounds` — board: "hidden", entries: []. Round 1 sudah dinilai (ranked: [4864, null, null, null]) tapi board disembunyikan (blind rounds).
2. `GET /api/competitions/turkey-run-game-01/rounds/board` — board: "hidden", entries: [], total: 0.
3. Halaman bounty (https://make.fun/bounty/turkey-run-game-01) — hanya brief/escrow/rewards/prerequisites/deliverables. Tidak ada bagian Feed, tidak ada screenshot entry.
4. Pencarian web "make.fun turkey-run-game-01" — tidak ada entry make.fun yang terindeks; hanya game kalkun lain yang tidak terkait (Turkey Run 3D Three.js oleh RustFisher, Turkey Run Classic Flash, Turkey Escape: Farm Breakout mobile, game Genially).

Konsekuensi: tidak ada benchmark pesaing. Rencana bertumpu pada kelemahan starter dan kriteria judge, bukan meniru/melawan entry tertentu.

## Screenshot starter (3 file, dibaca langsung)

Semua berukuran 1280x720 (tampaknya), latar sangat gelap (navy hampir hitam), strip tanah gelap di bawah. Judul game starter: "Turkey Dodge".

### 1-start.jpg — Title screen
- Panel tengah gelap berisi: judul "Turkey Dodge", teks "Dodge the carving knives. Catch the corn. Move with ← → or A D. Pause with P. Best 0", dan "Press Space or click to start" (kuning/emas).
- Elemen game terlihat: segitiga putih mengarah ke bawah (pisau ukir — bentuk abstrak, ada gagang cokelat kecil di atas) jatuh dari atas; satu oval kuning kecil (jagung) di kanan atas; kalkun di bawah tengah (bentuk sederhana: badan cokelat, ekor kipas oranye/merah, kotak putih kecil sebagai kepala/paruh).
- Kelemahan: layar sangat kosong — sebagian besar ruang gelap tanpa isi. Tidak ada petani, oven, lumbung, pagar, jerami, atau tema Thanksgiving/peternakan apa pun. Panel judul polos. Pisau hanya segitiga putih abstrak. Kalkun kecil dan kasar.

### 2-play.jpg — Gameplay
- HUD atas: "Score 145" (kiri), "Level 3" (tengah), "Lives" + 3 kotak cokelat (kanan).
- Latar gelap kosong. Beberapa segitiga putih (pisau) jatuh di posisi berbeda; oval kuning kecil (jagung); kalkun di kanan bawah.
- Kelemahan: playfield sangat kosong — void gelap yang luas, sedikit objek. Tidak ada petani yang mengejar, tidak ada oven, tidak ada variasi rintangan. Tidak ada indikator jarak/progress. Tidak ada scenery peternakan. Semua pisau identik. HUD hanya teks polos. Tidak ada partikel, efek, atau latar berlapis.

### 3-end.jpg — End screen
- HUD atas: "Score 1058", "Level 11", "Lives" + 3 kotak abu-abu gelap (nyawa habis).
- Panel tengah: "Caught for dinner", "Score 1058", "Best 1058", "Press Space or click to play again" (kuning).
- Latar sama: segitiga putih jatuh, satu oval jagung, kalkun di bawah tengah.
- Kelemahan: sama kosongnya. Hanya ada end state "caught" yang terlihat (tidak ada state "escaped"/menang). Tidak ada petani, tidak ada oven. Panel akhir polos.

## Kelemahan starter (ringkas, untuk dijawab rencana)

| # | Kelemahan starter (teramati) | Dampak |
|---|---|---|
| 1 | Playfield void gelap, tanpa scenery | Game terlihat kosong dan murah; tidak ada tema peternakan/Thanksgiving |
| 2 | Tidak ada petani yang mengejar | Brief mewajibkan dikejar petani; starter hanya punya pisau jatuh |
| 3 | Tidak ada oven | Brief mewajibkan hindari oven; starter tidak menampilkannya |
| 4 | Pisau hanya segitiga putih identik | Tidak terbaca sebagai pisau ukir; tanpa variasi bentuk/ukuran/kecepatan |
| 5 | Tidak ada state "escaped" (menang) | Brief mewajibkan end screen caught ATAU escaped; starter hanya menunjukkan caught |
| 6 | Sprite kalkun kecil dan kasar | Karakter utama tidak menonjol; tidak ada animasi/ekspresi |
| 7 | HUD teks polos | Tidak ada ikon, bar, atau indikator jarak |
| 8 | Tanpa partikel, latar berlapis, atau juice | Tidak ada umpan balik visual saat makan jagung / kehilangan nyawa / naik level |
| 9 | Judul generik "Turkey Dodge" | Tidak punya nama/identitas sendiri yang kuat |

## Yang harus dibuktikan screenshot entry (pelajaran dari starter)

- Judul game harus punya nama sendiri (bukan "Turkey Dodge").
- Tiap screenshot harus padat: scenery peternakan terlihat, petani + oven + pisau hadir, HUD lengkap (skor, jarak/level, nyawa), kalkun besar dan terbaca.
- Satu screenshot harus menunjukkan momen berbeda yang membuktikan fitur: title screen, gameplay padat, dan end screen (caught dan/atau escaped).
