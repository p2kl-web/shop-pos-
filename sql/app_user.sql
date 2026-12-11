-- สร้าง user ของฐานข้อมูลสำหรับเว็บร้านโดยเฉพาะ (แทนการใช้ root ที่ไม่มีรหัสผ่าน)
-- สิทธิ์: อ่าน/เพิ่ม/แก้/ลบข้อมูลในฐาน myshop เท่านั้น สร้าง/ลบตาราง หรืออ่านไฟล์ในเครื่องไม่ได้
--
-- วิธีใช้:
-- 1. เปลี่ยน 'ตั้งรหัสใหม่ตรงนี้' ด้านล่างเป็นรหัสที่ยาวและเดายาก (เช่น 16 ตัวขึ้นไป)
-- 2. Laragon > Database (HeidiSQL) > แท็บ Query > วางทั้งไฟล์ > กด F9 (Run)
-- 3. คัดลอก php/config.example.php เป็น php/config.php แล้วใส่รหัสเดียวกันในช่อง 'pass'
-- 4. เปิดเว็บทดสอบ ถ้าขายของ/ดูประวัติได้ตามปกติแปลว่าใช้ได้

CREATE USER 'shopapp'@'localhost' IDENTIFIED BY 'ตั้งรหัสใหม่ตรงนี้';
GRANT SELECT, INSERT, UPDATE, DELETE ON myshop.* TO 'shopapp'@'localhost';
FLUSH PRIVILEGES;

-- ถ้าต้องการเปลี่ยนรหัสของ shopapp ภายหลัง:
-- ALTER USER 'shopapp'@'localhost' IDENTIFIED BY 'รหัสใหม่';
