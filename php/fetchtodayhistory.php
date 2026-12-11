<?php
// ประวัติการขายเฉพาะ "วันนี้" สำหรับหน้า historymobile.html (ดูอย่างเดียว)
// ไม่รับพารามิเตอร์วันที่ใดๆ จึงขอข้อมูลของวันอื่นไม่ได้
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

define('DB_JSON_ERROR', true);
require_once __DIR__ . '/db.php';

$temp = null;
try {
    $temp = $mysqli->prepare("
        SELECT *
        FROM `history`
        WHERE `time` >= CURDATE() AND `time` < CURDATE() + INTERVAL 1 DAY
        ORDER BY `id`;
    ");
    $temp->execute();
    $result = $temp->get_result();
    $arr = [];
    while ($row = $result->fetch_assoc()) {
        $arr[$row["id"]] = $row;
    }

    echo json_encode($arr);
} catch (Exception $e) {
    db_fail($e);
}

if ($temp) $temp->close();
$mysqli->close();
?>
