<?php
// ระบบล็อกอินด้วยรหัสผ่านเดียว (ตาราง app_password ในฐานข้อมูล myshop — ดู sql/auth.sql)
// - กรอกรหัส 1 ครั้งต่อวันต่อเครื่อง หมดอายุเที่ยงคืน (เวลาไทย)
// - ถ้าเปลี่ยนรหัสในฐานข้อมูล ทุกเครื่องจะต้องล็อกอินใหม่
// ถูกเรียกจาก php/db.php อัตโนมัติ

date_default_timezone_set('Asia/Bangkok');

// วินาทีที่เหลือจนถึงเที่ยงคืนถัดไป
function auth_seconds_to_midnight(): int {
    return max(60, strtotime('tomorrow') - time());
}

// path ของโปรเจกต์ เช่น /Shop/ (ใช้ได้ทั้งไฟล์ที่ root และใน php/)
function auth_base_path(): string {
    $dir = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/');
    if (basename($dir) === 'php') {
        $dir = rtrim(str_replace('\\', '/', dirname($dir)), '/');
    }
    return $dir . '/';
}

function auth_start_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;

    // เก็บ session ในโฟลเดอร์ของโปรเจกต์เอง ให้อยู่ได้ทั้งวัน
    // (ค่าเริ่มต้นของ Laragon ลบไฟล์ session ที่ไม่ได้ใช้เกิน 10 ชม. และใช้โฟลเดอร์ร่วมกับโปรเจกต์อื่น)
    $dir = dirname(__DIR__) . '/sessions';
    if (!is_dir($dir)) {
        @mkdir($dir, 0700, true);
    }
    if (is_dir($dir) && is_writable($dir)) {
        session_save_path($dir);
    }
    ini_set('session.gc_maxlifetime', '86400');
    ini_set('session.use_strict_mode', '1');

    session_name('SHOPSESSID');
    session_set_cookie_params([
        'lifetime' => auth_seconds_to_midnight(),
        'path'     => auth_base_path(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

// อ่าน hash ของรหัสปัจจุบันจากฐานข้อมูล (null = ยังไม่ได้สร้างตาราง/ไม่มีข้อมูล)
function auth_current_hash(mysqli $mysqli): ?string {
    try {
        $res = $mysqli->query("SELECT `pass_hash` FROM `app_password` WHERE `id` = 1");
        $row = $res ? $res->fetch_assoc() : null;
        return $row ? strtolower(trim($row['pass_hash'])) : null;
    } catch (Throwable $e) {
        return null;
    }
}

// ค่าที่เก็บใน session เพื่อเทียบว่ารหัสในฐานข้อมูลยังเป็นตัวเดิมหรือไม่
function auth_fingerprint(string $passHash): string {
    return hash('sha256', 'shop-auth|' . $passHash);
}

function auth_ok(mysqli $mysqli): bool {
    auth_start_session();
    if (($_SESSION['auth_day'] ?? '') !== date('Y-m-d')) return false;
    $hash = auth_current_hash($mysqli);
    if ($hash === null) return false;
    return hash_equals(auth_fingerprint($hash), $_SESSION['auth_fp'] ?? '');
}

// ตรวจรหัสที่ผู้ใช้กรอก ถ้าถูกจะบันทึกการล็อกอินของวันนี้
function auth_login(mysqli $mysqli, string $password): bool {
    auth_start_session();
    $hash = auth_current_hash($mysqli);
    if ($hash === null || $password === '') return false;
    if (!hash_equals($hash, hash('sha256', $password))) return false;

    session_regenerate_id(true);
    $_SESSION['auth_day'] = date('Y-m-d');
    $_SESSION['auth_fp']  = auth_fingerprint($hash);
    return true;
}

// ---------- กันการเดารหัสผ่าน ----------
// ใส่รหัสผิดครบ AUTH_MAX_FAILS ครั้งภายใน AUTH_WINDOW วินาที → ล็อก IP นั้น AUTH_LOCK วินาที
// เก็บสถานะเป็นไฟล์ในโฟลเดอร์ sessions/ (มี .htaccess ห้ามเข้าถึงผ่านเว็บอยู่แล้ว)
const AUTH_MAX_FAILS = 5;
const AUTH_WINDOW    = 900;
const AUTH_LOCK      = 900;

// เปิดไฟล์สถานะของ IP ปัจจุบันพร้อมล็อกไฟล์ แล้วส่งให้ $fn อ่าน/แก้ ($fn คืนค่าสถานะใหม่หรือ null ถ้าไม่ต้องบันทึก)
function auth_throttle_with(callable $fn) {
    $dir = dirname(__DIR__) . '/sessions';
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $fh = @fopen($dir . '/login_' . hash('sha256', $ip) . '.json', 'c+');
    if (!$fh) return $fn(['fails' => 0, 'first' => 0, 'until' => 0])[1] ?? null;
    flock($fh, LOCK_EX);
    $raw = stream_get_contents($fh);
    $st = json_decode($raw ?: '', true);
    if (!is_array($st)) $st = ['fails' => 0, 'first' => 0, 'until' => 0];
    [$new, $result] = $fn($st);
    if ($new !== null) {
        ftruncate($fh, 0);
        rewind($fh);
        fwrite($fh, json_encode($new));
        fflush($fh);
    }
    flock($fh, LOCK_UN);
    fclose($fh);
    return $result;
}

// คืนจำนวนวินาทีที่ยังถูกล็อกอยู่ (0 = ลองใส่รหัสได้)
function auth_throttle_remaining(): int {
    return (int)auth_throttle_with(fn($st) => [null, max(0, (int)$st['until'] - time())]);
}

// บันทึกการใส่รหัสผิด 1 ครั้ง คืนจำนวนวินาทีที่ถูกล็อก (0 = ยังไม่ล็อก)
function auth_throttle_fail(): int {
    return (int)auth_throttle_with(function ($st) {
        $now = time();
        if ($now - (int)$st['first'] > AUTH_WINDOW || (int)$st['until'] > 0 && (int)$st['until'] <= $now) {
            $st = ['fails' => 0, 'first' => $now, 'until' => 0];
        }
        $st['fails']++;
        if ($st['fails'] >= AUTH_MAX_FAILS) $st['until'] = $now + AUTH_LOCK;
        return [$st, max(0, (int)$st['until'] - $now)];
    });
}

function auth_throttle_reset(): void {
    auth_throttle_with(fn($st) => [['fails' => 0, 'first' => 0, 'until' => 0], null]);
}

function auth_logout(): void {
    auth_start_session();
    $_SESSION = [];
    $p = session_get_cookie_params();
    setcookie(session_name(), '', [
        'expires'  => time() - 3600,
        'path'     => $p['path'],
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_destroy();
}

// สำหรับ API ใน php/: ยังไม่ล็อกอิน → 401
function require_login_api(mysqli $mysqli): void {
    if (auth_ok($mysqli)) return;
    http_response_code(401);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['status' => 'unauthorized', 'message' => 'กรุณาเข้าสู่ระบบ'], JSON_UNESCAPED_UNICODE);
    exit();
}

// สำหรับหน้าเว็บ .php: ยังไม่ล็อกอิน → ไปหน้า login แล้วกลับมาหน้าเดิม
function require_login_page(mysqli $mysqli): void {
    if (auth_ok($mysqli)) return;
    $next = basename($_SERVER['SCRIPT_NAME'] ?? '');
    header('Location: ' . auth_base_path() . 'login.php' . ($next !== '' ? '?next=' . rawurlencode($next) : ''));
    exit();
}
