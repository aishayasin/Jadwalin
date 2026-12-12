<?php
require __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$id     = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$cols   = 'id, username, nama, nim, jabatan, email, telepon, status';

try {
    switch ($method) {
        case 'GET':
            $rows = $pdo->query("SELECT $cols FROM users WHERE role = 'user' ORDER BY id")->fetchAll();
            out($rows);

        case 'POST':
            $d = body();
            need($d, ['nama', 'username']);
            validate_profile_fields($d, true, true);
            $nim = trim($d['nim'] ?? '');
            $pass = trim($d['password'] ?? '');
            if ($pass === '') $pass = $nim !== '' ? $nim : 'password';
            $st = $pdo->prepare('INSERT INTO users (username, password, role, nama, nim, jabatan, email, telepon, status)
                                 VALUES (?, ?, "user", ?, ?, ?, ?, ?, ?)');
            $st->execute([
                trim($d['username']), password_hash($pass, PASSWORD_DEFAULT), trim($d['nama']),
                $nim !== '' ? $nim : null,
                trim($d['jabatan'] ?? '') ?: null,
                trim($d['email'] ?? '') ?: null,
                trim($d['telepon'] ?? '') ?: null,
                $d['status'] ?? 'Aktif',
            ]);
            $new = $pdo->prepare("SELECT $cols FROM users WHERE id = ?");
            $new->execute([$pdo->lastInsertId()]);
            out($new->fetch(), 201);

        case 'PUT':
            if (!$id) fail('ID wajib diisi');
            $d = body();
            need($d, ['nama', 'username']);
            validate_profile_fields($d, true, true);
            $nim = trim($d['nim'] ?? '');
            $sql = 'UPDATE users SET username=?, nama=?, nim=?, jabatan=?, email=?, telepon=?, status=?';
            $p = [
                trim($d['username']), trim($d['nama']),
                $nim !== '' ? $nim : null,
                trim($d['jabatan'] ?? '') ?: null,
                trim($d['email'] ?? '') ?: null,
                trim($d['telepon'] ?? '') ?: null,
                $d['status'] ?? 'Aktif',
            ];
            if (trim($d['password'] ?? '') !== '') {   // password hanya diganti jika diisi
                $sql .= ', password=?';
                $p[] = password_hash($d['password'], PASSWORD_DEFAULT);
            }
            $sql .= ' WHERE id=? AND role="user"';
            $p[] = $id;
            $pdo->prepare($sql)->execute($p);
            $new = $pdo->prepare("SELECT $cols FROM users WHERE id = ?");
            $new->execute([$id]);
            $row = $new->fetch();
            $row ? out($row) : fail('Anggota tidak ditemukan', 404);

        case 'DELETE':
            if (!$id) fail('ID wajib diisi');
            $pdo->prepare('DELETE FROM users WHERE id = ? AND role = "user"')->execute([$id]);
            out(['ok' => true]);

        default:
            fail('Metode permintaan tidak didukung', 405);
    }
} catch (PDOException $e) {
    if ($e->getCode() === '23000') fail('Nama pengguna atau NIM sudah dipakai', 409);
    fail('Kesalahan database', 500);
}
