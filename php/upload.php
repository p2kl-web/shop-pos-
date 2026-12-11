<?php
// อัปโหลดรูปสินค้า: รับเฉพาะไฟล์รูปจริง (jpg/png/webp/gif) ไม่เกิน 5 MB
// ชื่อไฟล์ถูกล้างอักขระอันตรายออก (เก็บภาษาไทยไว้) และไม่เขียนทับไฟล์เดิม
require_once __DIR__ . '/db.php'; // ตรวจการล็อกอินก่อนบันทึกไฟล์

const UPLOAD_MAX_BYTES = 5 * 1024 * 1024;
const UPLOAD_TYPES = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
    'image/gif'  => 'gif',
];

function upload_reject(string $msg): void {
    http_response_code(400);
    echo "อัปโหลดไม่สำเร็จ: " . $msg;
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !isset($_FILES['image']) || is_array($_FILES['image']['name'])) {
    upload_reject('ไม่พบไฟล์ที่ส่งมา');
}

$file = $_FILES['image'];
if ($file['error'] !== UPLOAD_ERR_OK) {
    upload_reject($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE
        ? 'ไฟล์ใหญ่เกินไป' : 'รับไฟล์ไม่สำเร็จ');
}
if (!is_uploaded_file($file['tmp_name'])) upload_reject('ไฟล์ไม่ถูกต้อง');
if ($file['size'] <= 0 || $file['size'] > UPLOAD_MAX_BYTES) upload_reject('ไฟล์ต้องมีขนาดไม่เกิน 5 MB');

// ตรวจชนิดไฟล์จากเนื้อไฟล์จริง ไม่เชื่อนามสกุลหรือ MIME ที่เบราว์เซอร์ส่งมา
$mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
$info = @getimagesize($file['tmp_name']);
if (!isset(UPLOAD_TYPES[$mime]) || $info === false || ($info['mime'] ?? '') !== $mime) {
    upload_reject('รับเฉพาะไฟล์รูป jpg, png, webp, gif');
}
$ext = UPLOAD_TYPES[$mime];

// ล้างชื่อไฟล์: ตัด path, อักขระควบคุม และอักขระต้องห้ามของ Windows ออก แต่เก็บภาษาไทยไว้
$base = pathinfo(basename(str_replace('\\', '/', (string)$file['name'])), PATHINFO_FILENAME);
$base = preg_replace('/[\x00-\x1F\x7F\/\\\\:*?"<>|]+/u', '', $base) ?? '';
// แปลงจุดเป็น _ กันชื่อแบบ shell.php.png ที่ Apache อาจตีความเป็นไฟล์ PHP
$base = trim(str_replace('.', '_', $base), " _");
if ($base === '' || preg_match('/^(con|prn|aux|nul|com\d|lpt\d)$/i', $base)) $base = 'image';
$base = mb_substr($base, 0, 100);

$dir = dirname(__DIR__) . '/image/uploads/';
$name = "$base.$ext";
for ($i = 1; file_exists($dir . $name); $i++) {   // ไม่เขียนทับรูปเดิม
    $name = "$base-$i.$ext";
}

if (!move_uploaded_file($file['tmp_name'], $dir . $name)) {
    upload_reject('บันทึกไฟล์ไม่สำเร็จ');
}
echo "อัปโหลดสำเร็จ: " . $name . "\n";

$temp = null;
try {
    $str = "image/uploads/" . $name;
    $temp = $mysqli->prepare("INSERT INTO `image`(`id`, `path`) VALUES (NULL,?)");
    $temp->bind_param("s", $str);
    $temp->execute();
    echo "เพิ่มข้อมูลสำเร็จ!";
} catch (Throwable $e) {
    @unlink($dir . $name);
    db_fail($e);
}

if ($temp) $temp->close();
$mysqli->close();
