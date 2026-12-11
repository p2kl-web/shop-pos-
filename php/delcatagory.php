<?php
    require_once __DIR__ . '/db.php';

    $mysqli -> autocommit(FALSE);
    
    try {
        $temp = $mysqli->prepare("DELETE FROM `catagory` WHERE id=? AND name=?;");
        $temp->bind_param("ss",$_POST["id"], $_POST["name"]);
        $temp->execute();
        $mysqli->commit();
        echo "ลบข้อมูลสำเร็จ!";
    } catch (Exception $e) {
        db_fail($e);
    }
    
    $temp-> close();
    $mysqli -> close();
?>