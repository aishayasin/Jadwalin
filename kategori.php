<?php
require __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$id = (int)($_GET['id'] ?? 0);
try {
    if ($method === 'GET') {
        out($pdo->query('SELECT * FROM kategori_kegiatan ORDER BY nama_kategori')->fetchAll());
    }
    if ($method === 'POST' || $method === 'PUT') {
        $d = body();
        need($d, ['nama_kategori']);
        if ($method === 'POST') {
            $st = $pdo->prepare('INSERT INTO kategori_kegiatan (nama_kategori) VALUES (?)');
            $st->execute([trim($d['nama_kategori'])]);
            out(['id' => (int)$pdo->lastInsertId()], 201);
        }
        if (!$id) fail('ID wajib diisi');
        $pdo->prepare('UPDATE kategori_kegiatan SET nama_kategori = ? WHERE id = ?')->execute([trim($d['nama_kategori']), $id]);
        out(['ok' => true]);
    }
    if ($method === 'DELETE') {
        if (!$id) fail('ID wajib diisi');
        $pdo->prepare('DELETE FROM kategori_kegiatan WHERE id = ?')->execute([$id]);
        out(['ok' => true]);
    }
    fail('Metode permintaan tidak didukung', 405);
} catch (PDOException $e) {
    if ($e->getCode() === '23000') fail('Nama kategori sudah dipakai', 409);
    fail('Kesalahan database', 500);
}
