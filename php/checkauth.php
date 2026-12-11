<?php
// ใช้โดย js/auth.js เพื่อตรวจว่าเครื่องนี้ล็อกอินของวันนี้แล้วหรือยัง
define('AUTH_PUBLIC', true);
define('DB_JSON_ERROR', true);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
require_once __DIR__ . '/db.php';

echo json_encode(['ok' => auth_ok($mysqli)]);
$mysqli->close();
