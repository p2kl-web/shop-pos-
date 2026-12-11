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
        $id = intval($_POST['id']);
        $price = floatval($_POST["price"]);
        $unit = $_POST["unit"];
        
        $temp = $mysqli->prepare("DELETE FROM `product` WHERE `id`=? AND `price`=?;");
        $temp->bind_param("id", $_POST['id'], $price);

        $temp->execute();
        $mysqli->commit();
        echo "ลบข้อมูลสำเร็จ!";
    } catch (Exception $e) {
        db_fail($e);
    }
    
    $temp-> close();
    $mysqli -> close();
?>