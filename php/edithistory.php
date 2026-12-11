<?php
    require_once __DIR__ . '/db.php';

    $mysqli -> autocommit(FALSE);
    
    try {
        $temp = $mysqli->prepare("UPDATE `history` SET `accept`=? WHERE `id`=?");
        $temp->bind_param("ss",$_POST["accept"], $_POST["id"]);
        $temp->execute();
        $mysqli->commit();
        echo "แก้ไขข้อมูลสำเร็จ!";
    } catch (Exception $e) {
        db_fail($e);
    }
    
    $temp-> close();
    $mysqli -> close();
?>