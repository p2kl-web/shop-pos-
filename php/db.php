<?php
// การเชื่อมต่อฐานข้อมูลกลาง + ตรวจการล็อกอิน ใช้ร่วมกันทุกไฟล์ใน php/ ผ่าน require_once __DIR__ . '/db.php';
// ไฟล์ที่ต้องการให้แจ้ง error เป็น JSON ให้ define('DB_JSON_ERROR', true) ก่อน require
// ข้อมูลเชื่อมต่อฐานข้อมูลอยู่ใน php/config.php (ดูตัวอย่างที่ php/config.example.php)

// บันทึกรายละเอียด error ลง log ของ PHP แล้วตอบผู้ใช้ด้วยข้อความทั่วไป (ไม่เปิดเผยโครงสร้างระบบ)
function db_fail(Throwable $e, int $code = 500): void {
    error_log('[Shop] ' . basename($_SERVER['SCRIPT_NAME'] ?? '') . ': ' . $e->getMessage());
    global $mysqli;
    if (isset($mysqli) && $mysqli instanceof mysqli) {
        try { $mysqli->rollback(); } catch (Throwable $ignored) {}
    }
    if (!headers_sent()) http_response_code($code);
    $msg = 'เกิดข้อผิดพลาด กรุณาลองใหม่';
    if (defined('DB_JSON_ERROR') || str_contains(implode(',', headers_list()), 'application/json')) {
        echo json_encode(['status' => 'error', 'message' => $msg], JSON_UNESCAPED_UNICODE);
    } else {
        echo $msg;
    }
    exit();
}

// กัน CSRF: คำขอ POST ต้องมาจากหน้าเว็บของเซิร์ฟเวอร์นี้เอง (ใช้ร่วมกับ cookie SameSite=Lax)
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    $src = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
    $srcHost = (string)parse_url($src, PHP_URL_HOST);
    $srcPort = parse_url($src, PHP_URL_PORT);
    if ($srcPort) $srcHost .= ':' . $srcPort;
    if ($src !== '' && strcasecmp($srcHost, (string)($_SERVER['HTTP_HOST'] ?? '')) !== 0) {
        http_response_code(403);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['status' => 'forbidden', 'message' => 'คำขอไม่ได้มาจากหน้าเว็บของร้าน'], JSON_UNESCAPED_UNICODE);
        exit();
    }
}

$dbConfig = ['host' => '127.0.0.1', 'user' => 'root', 'pass' => '', 'name' => 'myshop'];
if (is_file(__DIR__ . '/config.php')) {
    $dbConfig = array_merge($dbConfig, (array)require __DIR__ . '/config.php');
}

try {
    $mysqli = new mysqli($dbConfig['host'], $dbConfig['user'], $dbConfig['pass'], $dbConfig['name']);
} catch (Throwable $e) {
    error_log('[Shop] เชื่อมต่อฐานข้อมูลไม่ได้: ' . $e->getMessage());
    http_response_code(500);
    if (defined('DB_JSON_ERROR')) {
        echo json_encode(['status' => 'error', 'message' => 'เชื่อมต่อฐานข้อมูลไม่ได้'], JSON_UNESCAPED_UNICODE);
    } else {
        echo "เชื่อมต่อฐานข้อมูลไม่ได้";
    }
    exit();
}
unset($dbConfig);

// ตรวจการล็อกอินก่อนใช้งานฐานข้อมูลทุกครั้ง
// ไฟล์ที่ต้องเข้าถึงได้โดยไม่ล็อกอิน (login.php, checkauth.php, logout.php)
// หรือที่ตรวจเองแบบ redirect (index.php) ให้ define('AUTH_PUBLIC', true) ก่อน require
require_once __DIR__ . '/auth.php';
if (!defined('AUTH_PUBLIC')) {
    require_login_api($mysqli);
}
