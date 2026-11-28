Kamu adalah peneliti riset untuk bounty make.fun "turkey-run-game-01" (Make the best turkey escape game, $250, deadline 29 Nov 2026 09:00 WIB).

TUGAS: Baca sampai paham file kit berikut, lalu tulis temuan terstruktur ke file RISET_TEMUAN.md di folder kerja ini.
- /home/hatch/workspace/make-fun/kit/turkey-run-game-01-kit/competition.yaml
- /home/hatch/workspace/make-fun/kit/turkey-run-game-01-kit/RULES.txt
- Juga lihat baseline starter: /home/hatch/workspace/make-fun/kit/turkey-run-game-01-kit/starter/game/ (index.html + src/*.js), starter/main.ts, starter/shots.json, starter/vendor/makefun-game.ts. JANGAN ubah file kit apa pun. Hanya baca.

Tulis file /home/hatch/workspace/make-fun/turkey/RISET_TEMUAN.md (bahasa Indonesia, terstruktur, pakai heading dan tabel bila perlu) yang berisi:
1. Identitas kompetisi: slug, judul, hadiah total + pembagian tempat, deadline (UTC dan WIB), batas submit (per hari dan total), entry fee (ada/tidak), harness (program/v1), tool wajib (ada/tidak — konfirmasi apakah Freebuff diwajibkan atau tidak).
2. Kriteria penilaian judge AI, DALAM URUTAN yang tertulis di rules. Jelaskan cara judge membandingkan (pairwise? screenshot? outline source? token limit?), cara peringkat dihitung, dan jalannya heats/rounds (blind rounds? final heat? review manual?).
3. File gate (sealed scorer): syarat tiap item yang bikin entry valid (game files, references/no-network, screenshots, dossier_matches, dll). Tulis nilai ambang yang tertulis (ukuran file, jumlah, dimensi).
4. Syarat screenshot: jumlah (3 atau 4?), format, dimensi (sisi pendek/panjang), ukuran file maks, isi yang wajib terlihat, nama file.
5. Syarat dossier: apa itu dossier.json, bagaimana dibuat (main.ts / buildDossier), aturan byte-identical, ukuran maks.
6. Aturan submit: repo (publik? dibuat setelah kompetisi dibuka? lisensi?), commit, transkrip/bundle (cara kirim, format), title, tanda tangan entry (entry message v1, keypair), dan apa yang terjadi kalau ditolak (apakah dihitung ke kuota?).
7. Pemicu diskualifikasi: daftar konkret hal yang bikin entry didiskualifikasi (menurut rules).
8. Penilaian baseline starter: apa yang sudah bisa dilakukan game starter (fitur, kontrol, HUD, layar), dan kelemahannya yang terlihat (dari kode dan dari shots.json/screenshot starter). Ini penting supaya rencana build bisa mengalahkan starter, bukan menirunya. Jangan pakai aset/kode starter sebagai bahan entry — hanya analisis.
9. Hal lain yang penting dan tertulis di rules tapi belum masuk di atas (misal: batas ukuran repo/tree, larangan kunci API di repo, aturan nama/title, aturan screenshot thumbnail, dsb).

ATURAN:
- Kutip angka, tanggal, dan nama field PERSIS seperti tertulis di kit. Jangan mengarang. Kalau suatu hal tidak tertulis di kit, tulis "tidak tertulis di kit", jangan ditebak.
- Jangan menyalin isi kit mentah-mentah; tulis ringkasan terstruktur dengan poin-poin dan tabel.
- Setelah selesai menulis file, cetak ringkasan singkat (10-15 baris) ke output: hadiah, deadline, kriteria judge (urutan), gate terpenting, dan 3 kelemahan starter terbesar.
- Jangan membuat repo, jangan submit, jangan push. Hanya baca dan tulis file RISET_TEMUAN.md di folder kerja.
