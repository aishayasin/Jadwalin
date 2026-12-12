<?php
// Sesuaikan dengan setelan XAMPP/Laragon kamu
const DB_HOST = 'localhost';
const DB_NAME = 'jadwalin_db';
const DB_USER = 'root';
const DB_PASS = '';

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

function out($data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(string $msg, int $code = 400): void {
    out(['error' => $msg], $code);
}

function body(): array {
    $d = json_decode(file_get_contents('php://input'), true);
    return is_array($d) ? $d : [];
}

function need(array $d, array $fields): void {
    foreach ($fields as $f) {
        if (!isset($d[$f]) || trim((string)$d[$f]) === '') fail("Field '$f' wajib diisi");
    }
}

function validate_profile_fields(array $d, bool $nimRequired = false, bool $teleponRequired = false): void {
    $nim = trim((string)($d['nim'] ?? ''));
    $email = trim((string)($d['email'] ?? ''));
    $telepon = trim((string)($d['telepon'] ?? ''));
    if ($nimRequired && $nim === '') fail('NIM wajib diisi');
    if ($nim !== '' && strlen($nim) < 10) fail('NIM minimal 10 karakter');
    if ($email !== '' && strpos($email, '@') === false) fail('Alamat surel harus mengandung tanda @');
    if ($teleponRequired && $telepon === '') fail('Nomor telepon wajib diisi');
    if ($telepon !== '' && !preg_match('/^[0-9]{10,}$/', $telepon)) fail('Nomor telepon harus berupa minimal 10 angka');
}

try {
    $pdo = new PDO(
        'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
        DB_USER, DB_PASS,
        [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]
    );
} catch (PDOException $e) {
    fail('Koneksi database gagal', 500);
}
