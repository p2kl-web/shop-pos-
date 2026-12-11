<?php
// ตัวอย่างไฟล์ตั้งค่าฐานข้อมูล
// วิธีใช้: คัดลอกไฟล์นี้เป็น php/config.php แล้วใส่รหัสของ user shopapp (สร้างด้วย sql/app_user.sql)
// ถ้าไม่มี php/config.php ระบบจะใช้ root ที่ไม่มีรหัสผ่านแบบเดิม
return [
    'host' => '127.0.0.1', // ใช้ 127.0.0.1 ไม่ใช่ localhost (localhost บน Windows จะลอง IPv6 ก่อนแล้วช้าไป 2 วินาที)
    'user' => 'shopapp',
    'pass' => 'ใส่รหัสผ่านที่ตั้งไว้ใน sql/app_user.sql',
    'name' => 'myshop',
];
