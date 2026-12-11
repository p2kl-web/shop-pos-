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
        
        $temp = $mysqli->prepare("INSERT INTO `product`(`id`, `name`, `img`, `price`, `unit`, `catagory`) VALUES (NULL,?,?,?,?,?)");
        $temp->bind_param("ssdss", $name, $img, $price, $unit, $cat);
        $temp->execute();
        $mysqli->commit();
        echo "เพิ่มข้อมูลสำเร็จ!";
    } catch (Exception $e) {
        db_fail($e);
    }
    
    $temp-> close();
    $mysqli -> close();
?>