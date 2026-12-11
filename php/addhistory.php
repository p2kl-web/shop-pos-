<?php
    require_once __DIR__ . '/db.php';

    $mysqli -> autocommit(FALSE);
    
    try {
        
        $name = $_POST["name"];
        $detail = $_POST["detail"];
        $payment = intval($_POST["payment"]);
        $money = floatval($_POST["money"]);
        $cash = intval($_POST["cash"]);
        $accept = intval($_POST["accept"]);
        $bill = $_POST["bill"];
        $pay = floatval($_POST["pay"]);
        echo $name;
        echo "//";
        echo $detail;
        echo "//";
        echo $payment;
        echo "//";
        echo $cash;
        echo "//";
        echo $accept;
        echo "//";
        echo $bill;
        echo "//";


        $temp = $mysqli->prepare("INSERT INTO `history`(`id`, `name`,`money`, `cash`, `payment`, `accept`, `time`, `detail`, `bill`,`old`,`pay`) VALUES (NULL,?,?,?,?,?,NOW(),?,?,'{}',?)");
        $temp->bind_param("sdiiissd", $name,$money,$cash,$payment,$accept,$detail,$bill,$pay);
        $temp->execute();
        $mysqli->commit();
        echo "เพิ่มข้อมูลสำเร็จ!";
    } catch (Exception $e) {
        db_fail($e);
    }
    
    $temp-> close();
    $mysqli -> close();
?>