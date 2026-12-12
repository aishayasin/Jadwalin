<?php
// Pendaftaran akun baru. Selalu membuat peran 'user' (anggota); admin hanya dari database.
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Metode permintaan tidak didukung', 405);

$d = body();
need($d, ['nama', 'nim', 'username', 'password']);
validate_profile_fields($d, true, true);

$username = trim($d['username']);
$nim      = trim($d['nim'] ?? '');
$pass     = (string)$d['password'];

if (!preg_match('/^[A-Za-z0-9_.]{3,50}$/', $username)) {
    fail('Nama pengguna 3-50 karakter (huruf, angka, titik, garis bawah)');
}
if (strlen($pass) < 6) fail('Kata sandi minimal 6 karakter');

try {
    $st = $pdo->prepare('INSERT INTO users (username, password, role, nama, nim, email, telepon, jabatan, status)
                         VALUES (?, ?, "user", ?, ?, ?, ?, "Anggota", "Aktif")');
    $st->execute([
        $username,
        password_hash($pass, PASSWORD_DEFAULT),
        trim($d['nama']),
        $nim !== '' ? $nim : null,
        trim($d['email'] ?? '') ?: null,
        trim($d['telepon']),
    ]);
    out(['ok' => true, 'id' => (int)$pdo->lastInsertId()], 201);
} catch (PDOException $e) {
    if ($e->getCode() === '23000') fail('Nama pengguna atau NIM sudah dipakai', 409);
    fail('Kesalahan database', 500);
}
