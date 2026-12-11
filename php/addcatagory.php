<?php
    require_once __DIR__ . '/db.php';

    $mysqli -> autocommit(FALSE);
    
    try {
        $temp = $mysqli->prepare("INSERT INTO `catagory`(`id`, `name`) VALUES (NULL,?)");
        $temp->bind_param("s", $_POST["name"]);
        $temp->execute();
        $mysqli->commit();
        echo "เพิ่มข้อมูลสำเร็จ!";
    } catch (Exception $e) {
        db_fail($e);
    }
    
    $temp-> close();
    $mysqli -> close();
?>