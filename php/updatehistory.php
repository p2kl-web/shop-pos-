<?php
    require_once __DIR__ . '/db.php';

    $mysqli -> autocommit(FALSE);
    
    try {
        $id=intval($_POST["id"]);
        $name = $_POST["name"];
        $detail = $_POST["detail"];
        $payment = intval($_POST["payment"]);
        $money = floatval($_POST["money"]);
        $cash = intval($_POST["cash"]);
        $accept = intval($_POST["accept"]);
        $bill = $_POST["bill"];
        $old = $_POST["old"];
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


        $temp = $mysqli->prepare("UPDATE `history` SET `name`=?,`money`=?,`cash`=?,`payment`=?,`accept`=?,`detail`=?,`bill`=? ,`old`=? WHERE `id`=?");
        $temp->bind_param("sdiiisssi", $name,$money,$cash,$payment,$accept,$detail,$bill,$old,$id);
        $temp->execute();
        $mysqli->commit();
        echo "เพิ่มข้อมูลสำเร็จ!";
    } catch (Exception $e) {
        db_fail($e);
    }
    
    $temp-> close();
    $mysqli -> close();
?>