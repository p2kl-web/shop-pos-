-- ตารางรหัสผ่านสำหรับเข้าใช้งานระบบ (มีได้แถวเดียว ห้ามเพิ่ม/ลบ)
-- วิธีใช้: Laragon > Database (HeidiSQL) > เลือกฐานข้อมูล myshop > แท็บ Query > วางทั้งไฟล์ > กด F9 (Run)
-- เปลี่ยนรหัส: UPDATE app_password SET pass_hash = SHA2('รหัสใหม่',256) WHERE id = 1;

USE myshop;

CREATE TABLE app_password (
  id         TINYINT UNSIGNED NOT NULL DEFAULT 1 PRIMARY KEY,
  pass_hash  CHAR(64) NOT NULL COMMENT 'SHA2(รหัสผ่าน,256)',
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT one_row_only CHECK (id = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- รหัสเริ่มต้นคือ 1234 (เปลี่ยนทันทีหลังสร้างตาราง)
INSERT INTO app_password (id, pass_hash) VALUES (1, SHA2('1234',256));

DELIMITER //

CREATE TRIGGER app_password_no_insert BEFORE INSERT ON app_password FOR EACH ROW
BEGIN
  IF (SELECT COUNT(*) FROM app_password) > 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'มีรหัสผ่านได้อันเดียว ใช้ UPDATE เพื่อเปลี่ยนรหัสแทน';
  END IF;
END//

CREATE TRIGGER app_password_no_delete BEFORE DELETE ON app_password FOR EACH ROW
BEGIN
  SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'ห้ามลบรหัสผ่าน ใช้ UPDATE เพื่อเปลี่ยนรหัสแทน';
END//

CREATE TRIGGER app_password_keep_id BEFORE UPDATE ON app_password FOR EACH ROW
BEGIN
  IF NEW.id <> 1 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'ห้ามเปลี่ยน id ของรหัสผ่าน';
  END IF;
  IF NEW.pass_hash NOT REGEXP '^[0-9a-f]{64}$' THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'ต้องใช้ SHA2(''รหัสใหม่'',256) เท่านั้น';
  END IF;
END//

DELIMITER ;
