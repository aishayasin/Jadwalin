<?php
// Reset password: verifikasi username + (NIM atau email) yang cocok dengan data akun anggota.
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Method tidak didukung', 405);

$d = body();
need($d, ['username', 'verifikasi', 'password']);

$username   = trim($d['username']);
$verifikasi = strtolower(trim($d['verifikasi']));
$pass       = (string)$d['password'];

if (strlen($pass) < 6) fail('Password baru minimal 6 karakter');
if (strpos($verifikasi, '@') === false && strlen($verifikasi) < 10) fail('NIM minimal 10 karakter atau masukkan email yang mengandung @');

try {
    $st = $pdo->prepare('SELECT id, nim, email FROM users WHERE username = ? AND role = "user" AND status = "Aktif"');
    $st->execute([$username]);
    $u = $st->fetch();

    $cocok = $u && $verifikasi !== '' && (
        strtolower((string)$u['nim']) === $verifikasi ||
        strtolower((string)$u['email']) === $verifikasi
    );
    if (!$cocok) fail('Username atau NIM/email tidak cocok', 400);

    $pdo->prepare('UPDATE users SET password = ? WHERE id = ?')
        ->execute([password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
    out(['ok' => true]);
} catch (PDOException $e) {
    fail('Kesalahan database', 500);
}
