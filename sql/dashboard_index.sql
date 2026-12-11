-- ดัชนีสำหรับหน้าแดชบอร์ด (php/salesummary.php) ให้ค้นประวัติการขายตามช่วงเวลาได้เร็วขึ้นเมื่อข้อมูลเยอะ
-- วิธีใช้: Laragon > Database (HeidiSQL) > เลือกฐานข้อมูล myshop > แท็บ Query > วางทั้งไฟล์ > กด F9 (Run)
-- รันครั้งเดียวพอ (ถ้ารันซ้ำจะขึ้น error ว่ามี idx_time อยู่แล้ว ซึ่งไม่เป็นไร)

USE myshop;

ALTER TABLE `history` ADD INDEX `idx_time` (`time`);
