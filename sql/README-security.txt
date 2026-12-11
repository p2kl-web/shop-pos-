ขั้นตอนเปิดเว็บร้านให้เครื่องอื่นในวงแลนเข้าได้อย่างปลอดภัย
(ไฟล์นี้อยู่ในโฟลเดอร์ sql/ ซึ่งเปิดผ่านเว็บไม่ได้)
=============================================================

สิ่งที่ทำไว้ในโค้ดแล้ว
- อัปโหลดรูปรับเฉพาะไฟล์รูปจริง (jpg/png/webp/gif ≤ 5MB) และโฟลเดอร์ image/uploads รันสคริปต์ไม่ได้
- ใส่รหัสผิด 5 ครั้งใน 15 นาที → IP นั้นถูกล็อก 15 นาที
- ไฟล์ xlsx/docx/py/bat/ipynb/json และโฟลเดอร์ .claude .vscode graphify-out sessions sql เปิดผ่านเว็บไม่ได้
- ปิดการแสดงรายชื่อไฟล์ในโฟลเดอร์, ซ่อน error ของ PHP/SQL, เพิ่ม security header
- API ที่รับ POST ตรวจว่าคำขอมาจากหน้าเว็บของร้านเอง (กัน CSRF)
- ข้อความที่ผู้ใช้พิมพ์ (ชื่อลูกค้า หมายเหตุ ชื่อสินค้า ฯลฯ) แสดงเป็นตัวอักษรธรรมดา ไม่ถูกรันเป็นสคริปต์
- MySQL ฟังเฉพาะ 127.0.0.1 (แก้ใน C:\laragon\bin\mysql\mysql-8.4.3-winx64\my.ini, สำรองเดิมไว้ที่ my.ini.bak)

สิ่งที่ต้องทำเอง
-----------------
1) เปลี่ยนรหัสฐานข้อมูลของเว็บ (แนะนำมาก)
   - เปิด sql/app_user.sql แก้ 'ตั้งรหัสใหม่ตรงนี้' แล้วรันใน HeidiSQL (F9)
   - คัดลอก php/config.example.php เป็น php/config.php แล้วใส่รหัสเดียวกัน
   - เปิดเว็บทดสอบขายของ/ดูประวัติ ถ้าใช้ไม่ได้ให้ลบ php/config.php ออกเพื่อกลับไปใช้แบบเดิมก่อน

2) รหัสเข้าเว็บ ควรยาว 8 ตัวขึ้นไปและไม่ใช่ตัวเลขเรียงกัน เปลี่ยนใน HeidiSQL:
   UPDATE app_password SET pass_hash = SHA2('รหัสใหม่',256) WHERE id = 1;

3) Windows Firewall (เปิด PowerShell แบบ Run as administrator แล้ววางทีละบรรทัด)
   ตอนนี้ firewall อนุญาต Apache และ MySQL ทั้งเครือข่าย Private และ Public
   # MySQL ไม่ต้องรับการเชื่อมต่อจากเครื่องอื่นเลย
   Get-NetFirewallRule -DisplayName "mysqld" | Disable-NetFirewallRule
   # Apache ให้รับเฉพาะเครือข่าย Private (Wi-Fi ร้าน) ไม่รับจาก Wi-Fi สาธารณะ
   Get-NetFirewallRule -DisplayName "Apache HTTP Server" | Where-Object Action -eq Allow | Set-NetFirewallRule -Profile Private

   จากนั้นตั้ง Wi-Fi ของร้านเป็น Private:
   Settings > Network & internet > Wi-Fi > (ชื่อ Wi-Fi ร้าน) > Network profile type > Private
   (ตอนนี้ Wi-Fi ถูกตั้งเป็น Public อยู่ ถ้าไม่เปลี่ยน หลังทำข้อ 3 เครื่องอื่นจะเข้าเว็บไม่ได้)

   หมายเหตุ: เครื่องนี้มี Tailscale (Private) และ ZeroTier — ทุกเครื่องในเครือข่าย VPN เหล่านั้น
   ก็เข้าเว็บร้านได้เช่นกัน ถ้าไม่ต้องการให้ปิด VPN หรือจำกัดสิทธิ์ใน VPN นั้น

4) ใช้ Wi-Fi ที่ตั้งรหัส (WPA2/WPA3) และไม่ให้ลูกค้าใช้ Wi-Fi วงเดียวกับเครื่องขาย
   (เว็บใช้ HTTP รหัสผ่านจะวิ่งแบบไม่เข้ารหัสในวงแลน ถ้ามี Wi-Fi ลูกค้าให้แยกเป็น Guest network)

5) ใน Laragon กด Stop All แล้ว Start All ให้ MySQL อ่าน my.ini ใหม่
   เครื่องอื่นเข้าเว็บที่  http://<IP ของเครื่องนี้>/Shop/   (ดู IP ได้จากคำสั่ง ipconfig)

ถ้ามีปัญหา
- ดู log ของ PHP ที่ C:\laragon\tmp\php_errors.log (รายละเอียด error ถูกบันทึกที่นี่แทนการแสดงบนหน้าเว็บ)
- ไฟล์ก่อนแก้สำรองไว้ที่ C:\laragon\backup-shop-20261207
- ถ้าโดนล็อกจากการใส่รหัสผิด: รอ 15 นาที หรือลบไฟล์ sessions\login_*.json
