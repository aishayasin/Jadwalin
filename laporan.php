<?php
require __DIR__ . '/config.php';

$where = [];
$params = [];
if (!empty($_GET['dari'])) { $where[] = 'a.tanggal >= ?'; $params[] = $_GET['dari']; }
if (!empty($_GET['sampai'])) { $where[] = 'a.tanggal <= ?'; $params[] = $_GET['sampai']; }
if (!empty($_GET['kategori_id'])) { $where[] = 'a.kategori_id = ?'; $params[] = (int)$_GET['kategori_id']; }
if (!empty($_GET['status'])) { $where[] = 'a.status = ?'; $params[] = $_GET['status']; }
$sql = 'SELECT a.id, a.nama_kegiatan, a.tanggal, a.status, COALESCE(k.nama_kategori, "Tanpa kategori") AS nama_kategori,
               COUNT(p.id) AS jumlah_peserta,
               COALESCE(SUM(p.kehadiran = "Hadir"), 0) AS jumlah_hadir,
               COALESCE(SUM(p.kehadiran = "Tidak Hadir"), 0) AS jumlah_tidak_hadir
        FROM agenda a
        LEFT JOIN kategori_kegiatan k ON k.id = a.kategori_id
        LEFT JOIN pendaftaran p ON p.agenda_id = a.id'
        . ($where ? ' WHERE ' . implode(' AND ', $where) : '') .
        ' GROUP BY a.id, a.nama_kegiatan, a.tanggal, a.status, k.nama_kategori ORDER BY a.tanggal, a.nama_kegiatan';
try {
    $st = $pdo->prepare($sql);
    $st->execute($params);
    out($st->fetchAll());
} catch (PDOException $e) {
    fail('Laporan tidak dapat dimuat', 500);
}
