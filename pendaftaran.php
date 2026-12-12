<?php
require __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
try {
    if ($method === 'GET') {
        $agendaId = (int)($_GET['agenda_id'] ?? 0);
        if (!$agendaId) fail('agenda_id wajib diisi');
        $st = $pdo->prepare('SELECT p.id, p.agenda_id, p.user_id, p.kehadiran, u.nama, u.nim, u.jabatan
                             FROM pendaftaran p JOIN users u ON u.id = p.user_id
                             WHERE p.agenda_id = ? ORDER BY u.nama');
        $st->execute([$agendaId]);
        out($st->fetchAll());
    }
    if ($method === 'POST') {
        $d = body();
        need($d, ['agenda_id', 'user_id']);
        $check = $pdo->prepare('SELECT status FROM agenda WHERE id = ?');
        $check->execute([(int)$d['agenda_id']]);
        $status = $check->fetchColumn();
        if (!$status) fail('Agenda tidak ditemukan', 404);
        if (in_array($status, ['Selesai', 'Batal', 'Nonaktif'], true)) fail('Pendaftaran untuk agenda ini sudah ditutup', 409);
        $pdo->prepare('INSERT INTO pendaftaran (agenda_id, user_id) VALUES (?, ?) ON DUPLICATE KEY UPDATE id = id')
            ->execute([(int)$d['agenda_id'], (int)$d['user_id']]);
        out(['ok' => true], 201);
    }
    if ($method === 'PUT') {
        $id = (int)($_GET['id'] ?? 0);
        $d = body();
        if (!$id) fail('ID wajib diisi');
        if (!in_array($d['kehadiran'] ?? '', ['Belum', 'Hadir', 'Tidak Hadir'], true)) fail('Status kehadiran tidak valid');
        $pdo->prepare('UPDATE pendaftaran SET kehadiran = ? WHERE id = ?')->execute([$d['kehadiran'], $id]);
        out(['ok' => true]);
    }
    if ($method === 'DELETE') {
        $agendaId = (int)($_GET['agenda_id'] ?? 0);
        $userId = (int)($_GET['user_id'] ?? 0);
        $id = (int)($_GET['id'] ?? 0);
        if ($id) $pdo->prepare('DELETE FROM pendaftaran WHERE id = ?')->execute([$id]);
        elseif ($agendaId && $userId) $pdo->prepare('DELETE FROM pendaftaran WHERE agenda_id = ? AND user_id = ?')->execute([$agendaId, $userId]);
        else fail('ID peserta atau pasangan agenda_id dan user_id wajib diisi');
        out(['ok' => true]);
    }
    fail('Metode permintaan tidak didukung', 405);
} catch (PDOException $e) {
    fail('Kesalahan database', 500);
}
