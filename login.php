<?php
define('AUTH_PUBLIC', true);
require_once __DIR__ . '/php/db.php';

// หน้าที่จะกลับไปหลังล็อกอิน: รับเฉพาะชื่อไฟล์ในโปรเจกต์นี้ (กันการพาไปเว็บอื่น)
$next = $_POST['next'] ?? $_GET['next'] ?? '';
if (!preg_match('/^[A-Za-z0-9_\-]+\.(html|php)$/', $next) || $next === 'login.php') {
    $next = './';
}

$error = '';
$ready = auth_current_hash($mysqli) !== null;

if (!$ready) {
    $error = 'ยังไม่ได้สร้างตารางรหัสผ่าน (app_password) ในฐานข้อมูล กรุณาติดต่อผู้ดูแล';
} elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $wait = auth_throttle_remaining();
    if ($wait > 0) {
        $error = 'ใส่รหัสผิดหลายครั้งเกินไป กรุณารออีก ' . ceil($wait / 60) . ' นาที';
    } elseif (auth_login($mysqli, (string)($_POST['password'] ?? ''))) {
        auth_throttle_reset();
        header('Location: ' . $next);
        exit();
    } else {
        sleep(1); // ชะลอการเดารหัส
        $wait = auth_throttle_fail();
        $error = $wait > 0
            ? 'ใส่รหัสผิดหลายครั้งเกินไป กรุณารออีก ' . ceil($wait / 60) . ' นาที'
            : 'รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่';
    }
} elseif (auth_ok($mysqli)) {
    header('Location: ' . $next);
    exit();
}
$mysqli->close();
?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#2D336B">
    <link rel="stylesheet" href="css/all.css">
    <link rel="stylesheet" href="css/login.css">
    <link rel="icon" type="image/png" href="image/saleIcon.png">
    <title>เข้าสู่ระบบ - ร้านยิ่งเจริญวัสดุภัณฑ์</title>
</head>
<body class="login">
    <form class="loginbox" method="post" action="login.php" autocomplete="off">
        <img src="image/saleIcon.png" alt="" class="loginlogo">
        <h1>ร้านยิ่งเจริญวัสดุภัณฑ์</h1>
        <p class="loginsub">กรุณาใส่รหัสผ่านเพื่อเข้าใช้งาน</p>

        <input type="hidden" name="next" value="<?php echo htmlspecialchars($next, ENT_QUOTES); ?>">

        <label for="password" class="loginlabel">รหัสผ่าน</label>
        <div class="passrow">
            <input id="password" name="password" type="password" required autofocus
                   placeholder="ใส่รหัสผ่าน..." <?php echo $ready ? '' : 'disabled'; ?>>
            <button type="button" id="showpass" class="showpass" aria-label="แสดงรหัสผ่าน">แสดง</button>
        </div>

        <?php if ($error !== ''): ?>
        <p class="loginerror"><?php echo htmlspecialchars($error); ?></p>
        <?php endif; ?>

        <button type="submit" class="submit" <?php echo $ready ? '' : 'disabled'; ?>>เข้าสู่ระบบ</button>
        <p class="loginnote">ใส่รหัสวันละ 1 ครั้ง ระบบจะให้ใส่ใหม่หลังเที่ยงคืน</p>
    </form>

    <script>
        const pass = document.querySelector("#password");
        const bt = document.querySelector("#showpass");
        bt.addEventListener("click", () => {
            const show = pass.type === "password";
            pass.type = show ? "text" : "password";
            bt.textContent = show ? "ซ่อน" : "แสดง";
            pass.focus();
        });
        document.querySelector(".loginbox").addEventListener("submit", () => {
            const s = document.querySelector(".loginbox .submit");
            s.textContent = "กำลังตรวจสอบ...";
            setTimeout(() => s.disabled = true, 0);
        });
    </script>
</body>
</html>
