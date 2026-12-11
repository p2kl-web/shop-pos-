<?php
    require_once __DIR__ . '/db.php';

    $mysqli -> autocommit(FALSE);
    
    try {
        echo "Name: " . $_POST["name"] . "<br>";
        echo "Image: " . $_POST["img"] . "<br>";
        echo "Price: " . $_POST["price"] . "<br>";
        echo "Unit: " . $_POST["unit"] . "<br>";
        echo "Category: " . $_POST["catagory"] . "<br>";
        $name = $_POST["name"];
        $img = $_POST["img"];
        $price = floatval($_POST["price"]);
        $unit = $_POST["unit"];
        $cat = json_encode($_POST["catagory"]);
        $temp = $mysqli->prepare("UPDATE `product` 
    SET `name`=?, `img`=?, `price`=?, `unit`=?, `catagory`=? 
    WHERE `id`=?");

$temp->bind_param("ssdssi", $name, $img, $price, $unit, $cat, $_POST["id"]);
        $temp->execute();
        $mysqli->commit();
        echo "แก้ไขข้อมูลสำเร็จ!";
    } catch (Exception $e) {
        db_fail($e);
    }
    
    $temp-> close();
    $mysqli -> close();
?>