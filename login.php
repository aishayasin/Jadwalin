<?php
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fail('Metode permintaan tidak didukung', 405);

$d = body();
need($d, ['username', 'password']);

$st = $pdo->prepare('SELECT * FROM users WHERE username = ? AND status = "Aktif"');
$st->execute([trim($d['username'])]);
$u = $st->fetch();

if (!$u || !password_verify($d['password'], $u['password'])) {
    fail('Nama pengguna atau kata sandi salah', 401);
}

unset($u['password']);
out($u);
