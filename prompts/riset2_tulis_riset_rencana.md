Lanjutan riset turkey-run-game-01 (sesi yang sama). Kamu sudah menulis RISET_TEMUAN.md (357 baris, temuan kit). Sekarang kerjakan dua file berikut di folder kerja ini (/home/hatch/workspace/make-fun/turkey/).

BACA DULU (jangan dilewati):
1. /home/hatch/workspace/make-fun/turkey/RISET_TEMUAN.md — temuan kit yang kamu tulis.
2. /home/hatch/workspace/make-fun/turkey/VISION.md — catatan vision: screenshot entry pesaing 0 yang bisa dibaca (board hidden, blind rounds, pencarian web kosong), plus analisis 3 screenshot starter ("Turkey Dodge") dan 9 kelemahannya.
3. /home/hatch/workspace/make-fun/black-friday/RENCANA.md — HANYA sebagai contoh STRUKTUR rencana dan format gate lokal. JANGAN copy isinya (proyek beda: itu deal finder, ini game). Ambil polanya: ringkasan, kriteria judge + cara memenuhinya, yang ditiru/dibuat lebih bagus/dihindari, gate lokal bernomor, rencana screenshot, estimasi waktu, risiko.

TUGAS 1 — Tulis /home/hatch/workspace/make-fun/turkey/RISET.md (bahasa Indonesia, terstruktur):
- Ringkasan kompetisi (hadiah, deadline 29 Nov 2026 09:00 WIB, batas submit 10/hari & 20 total, entry fee tidak ada, harness program/v1, TIDAK ada kewajiban Freebuff).
- Kriteria judge AI dalam urutan (dari RISET_TEMUAN.md), cara judge menilai (pairwise, contact sheet + outline source, 1.536 token/entry), dan implikasinya (game dinilai terutama dari screenshot).
- File gate terpenting (angka persis dari temuan).
- Aturan submit dan pemicu diskualifikasi (termasuk: entry yang ditolak TETAP dihitung ke kuota; starter adalah house game — jangan ditiru/dicopy).
- Analisis entry pesaing: 0 screenshot yang bisa dibaca — tulis jalur yang dicek dan alasannya (board hidden, blind rounds), jangan ngarang.
- Analisis baseline starter "Turkey Dodge" dari VISION.md (9 kelemahan) + temuan kode (tidak ada farmer/oven, tanpa audio, tanpa menu, tanpa progresi, palette navy gelap, art geometris datar, HUD tanpa distance, tanpa end screen "escaped", `display: knife;` CSS invalid).

TUGAS 2 — Tulis /home/hatch/workspace/make-fun/turkey/RENCANA.md (bahasa Indonesia, dokumen mandiri yang berisi seluruh rencana dari konsep sampai submit):
- §0 Ringkasan satu paragraf: game apa yang dibangun, kenapa menang.
- §1 Apa yang dinilai (kriteria judge dalam urutan) dan cara memenuhinya secara konkret per kriteria — jadikan tabel.
- §2 Konsep game + TWIST: pilih SATU twist yang spesifik, orisinal, dan bisa dikerjakan dalam waktu yang ada (deadline 29 Nov 09:00 WIB; target build selesai jauh sebelum itu agar ada waktu gate + screenshot + submit). Twist harus membengkokkan satu aturan genre (contoh dari brief: gravitasi terbalik, benih tumbuh jadi blok, pulau runtuh — tapi untuk game kalkun, pikirkan twist yang cocok: misal kalkun bisa "gobble" untuk mengusir petani, atau siang/malam, atau peternakan yang berubah jadi dapur saat level naik). Jelaskan twist itu dan bagaimana ia terlihat di screenshot.
- §3 Fitur lengkap: title screen, gameplay (gerak kalkun, AI petani mengejar, oven sebagai hazard, pisau jatuh, jagung sebagai collectible, HUD skor/jarak/nyawa, level/progresi kesulitan), end screen CAUGHT dan ESCAPED + restart, suara (Web Audio disintesis, tanpa file eksternal), art orisinal (digambar via canvas, tanpa aset eksternal/Minecraft).
- §4 Struktur file: game/ (index.html + src/*.js — beri nama file dan tugas masing-masing), main.ts, vendor/makefun-game.ts (tidak diubah), screenshots/, dossier.json (regenerate, jangan edit tangan). Ikuti pola starter tapi kode dari nol, jangan copy starter.
- §5 Rencana screenshot (4 gambar): isi tiap screenshot dan klaim apa yang dibuktikannya (title, gameplay padat dengan farmer+oven+pisau terlihat, end caught, end escaped). Syarat: 3–4 file, tiap ≤256 KiB, long side ≤1280, short side ≥480.
- §6 Gate lokal bernomor (adaptasi dari pola Black Friday, tapi untuk game ini): file gate, references (nol network — semua resource data: URI atau file di game/), screenshot (dimensi/ukuran/isi), dossier byte-identical, game jalan dan bisa dimainkan (title → play → end → restart), HUD terbaca, farmer/oven/pisau terlihat di screenshot.
- §7 Estimasi waktu: bagi kerja jadi fase (data/logika/UI/screenshot/gate/verifikasi) dengan perkiraan jam, mengingat deadline 29 Nov 09:00 WIB dan sekarang 28 Nov ~09:40 WIB. Targetkan selesai dan siap submit paling lambat 28 Nov malam agar ada buffer.
- §8 Risiko dan yang dihindari: judge hanya melihat contact sheet + outline (screenshot adalah segalanya); farmer/oven/pisau HARUS terlihat di screenshot; jangan copy starter (dossier-nya house game); entry ditolak tetap dihitung kuota (submit hati-hati, cek lokal dulu); jangan pakai aset/merk Minecraft; jangan ada network request; jangan ada kunci API di repo.
- §9 Yang ditiru secara konsep (pola dari game sejenis, bukan copy kode/aset) dan yang dibuat lebih bagus dari starter (pasangkan tiap kelemahan starter di VISION.md dengan jawaban konkret rencana).

ATURAN:
- Semua angka/tanggal/nama field dikutip persis dari RISET_TEMUAN.md. Jangan mengarang. Kalau tidak tahu, tulis "belum diputuskan / perlu dicek saat build".
- Jangan membuat repo, jangan submit, jangan push. Hanya tulis RISET.md dan RENCANA.md di folder kerja.
- Setelah selesai, cetak ringkasan singkat (10-15 baris): konsep + twist yang dipilih, 4 screenshot yang direncanakan, estimasi waktu total, dan 3 risiko terbesar.
