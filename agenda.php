<?php
require __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$id     = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$uid    = isset($_GET['user_id']) ? (int)$_GET['user_id'] : 0;

// Kolom 'terdaftar' = 1 jika user_id tersebut sudah mendaftar ke agenda
function selectSql(): string {
    return 'SELECT a.*, k.nama_kategori, u.nama AS nama_pic,
                   (SELECT COUNT(*) FROM pendaftaran px WHERE px.agenda_id = a.id) AS jumlah_peserta,
                   EXISTS(SELECT 1 FROM pendaftaran p WHERE p.agenda_id = a.id AND p.user_id = :uid) AS terdaftar
            FROM agenda a
            LEFT JOIN kategori_kegiatan k ON k.id = a.kategori_id
            LEFT JOIN users u ON u.id = a.pic_id';
}

function validate(array $d): array {
    need($d, ['nama_kegiatan', 'tanggal', 'jam_mulai', 'jam_selesai', 'lokasi', 'kategori_id', 'pic_id']);
    $kategoriId = filter_var($d['kategori_id'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    $picId = filter_var($d['pic_id'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if (!$kategoriId) fail('Kategori wajib dipilih');
    if (!$picId) fail('Penanggung jawab wajib dipilih');

    global $pdo;
    $checkKategori = $pdo->prepare('SELECT 1 FROM kategori_kegiatan WHERE id = ?');
    $checkKategori->execute([$kategoriId]);
    if (!$checkKategori->fetchColumn()) fail('Kategori yang dipilih tidak ditemukan');
    $checkPic = $pdo->prepare("SELECT 1 FROM users WHERE id = ? AND status = 'Aktif'");
    $checkPic->execute([$picId]);
    if (!$checkPic->fetchColumn()) fail('Penanggung jawab harus anggota aktif');

    $status = $d['status'] ?? 'Direncanakan';
    if (!in_array($status, ['Direncanakan', 'Berlangsung', 'Selesai', 'Batal'], true)) fail('Status kegiatan tidak valid');
    return [
        trim($d['nama_kegiatan']), $d['tanggal'], $d['jam_mulai'], $d['jam_selesai'],
        trim($d['lokasi']), $kategoriId, $picId,
        $d['deskripsi'] ?? '', $status,
    ];
}

try {
    switch ($method) {
        case 'GET':
            // PIC agenda otomatis tercatat sebagai peserta, termasuk agenda lama.
            $pdo->exec('INSERT INTO pendaftaran (agenda_id, user_id)
                        SELECT id, pic_id FROM agenda WHERE pic_id IS NOT NULL
                        ON DUPLICATE KEY UPDATE user_id = VALUES(user_id)');
            if ($id) {
                $st = $pdo->prepare(selectSql() . ' WHERE a.id = :id');
                $st->execute([':uid' => $uid, ':id' => $id]);
                $row = $st->fetch();
                $row ? out($row) : fail('Agenda tidak ditemukan', 404);
            }
            $st = $pdo->prepare(selectSql() . ' ORDER BY a.tanggal, a.jam_mulai');
            $st->execute([':uid' => $uid]);
            out($st->fetchAll());

        case 'POST':
            $p = validate(body());
            $pdo->beginTransaction();
            $pdo->prepare('INSERT INTO agenda (nama_kegiatan, tanggal, jam_mulai, jam_selesai, lokasi, kategori_id, pic_id, deskripsi, status)
                           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')->execute($p);
            $agendaId = (int)$pdo->lastInsertId();
            $pdo->prepare('INSERT INTO pendaftaran (agenda_id, user_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE id = id')
                ->execute([$agendaId, $p[6]]);
            $pdo->commit();
            out(['id' => $agendaId], 201);

        case 'PUT':
            if (!$id) fail('ID wajib diisi');
            $p = validate(body());
            $p[] = $id;
            $pdo->beginTransaction();
            $pdo->prepare('UPDATE agenda SET nama_kegiatan=?, tanggal=?, jam_mulai=?, jam_selesai=?, lokasi=?, kategori_id=?, pic_id=?, deskripsi=?, status=?
                           WHERE id=?')->execute($p);
            $pdo->prepare('INSERT INTO pendaftaran (agenda_id, user_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE id = id')
                ->execute([$id, $p[6]]);
            $pdo->commit();
            out(['ok' => true]);

        case 'DELETE':
            if (!$id) fail('ID wajib diisi');
            $pdo->prepare('DELETE FROM agenda WHERE id = ?')->execute([$id]);
            out(['ok' => true]);

        default:
            fail('Metode permintaan tidak didukung', 405);
    }
} catch (PDOException $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    fail('Kesalahan database', 500);
}
