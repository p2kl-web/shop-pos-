<?php
// ออกจากระบบ แล้วกลับไปหน้า login
require_once __DIR__ . '/auth.php';
auth_logout();
header('Location: ' . auth_base_path() . 'login.php');
exit();
