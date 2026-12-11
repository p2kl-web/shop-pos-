<?php
    $name = $_POST["name"];
    $img = $_POST["img"];
    $price = floatval($_POST["price"]);
    $catagory = json_decode($_POST["catagory"]);
    $unit = $_POST["unit"];

    require_once __DIR__ . '/db.php';

    $mysqli -> autocommit(FALSE);
    $allcategory = [];
    $allproduct = [];
    $allimg = [];

    //fetchcatagory
    try {
        $temp = $mysqli->prepare("SELECT * FROM `catagory`;");
        $temp->execute();
        $result = $temp->get_result();
        while($row = $result->fetch_assoc()){
            $allcategory[$row["name"]] =$row["id"];
        }
    } catch (Exception $e) {
        db_fail($e);
    }

    //fetchproduct
    try {
        $temp = $mysqli->prepare("SELECT * FROM `product`;");
        $temp->execute();
        $result = $temp->get_result();
        while($row = $result->fetch_assoc()){
            $allproduct[$row["name"].$row["unit"]] =$row["id"]; 
        }
    } catch (Exception $e) {
        db_fail($e);
    }

    //fetchimg
    try {
        $temp = $mysqli->prepare("SELECT * FROM `image`;");
        $temp->execute();
        $result = $temp->get_result();
        while($row = $result->fetch_assoc()){
            $allimg[str_replace("image/uploads/", "", $row["path"])] =$row["id"]; 
        }

    } catch (Exception $e) {
        db_fail($e);
    }

    //เพิ่มรูปภาพ
    if(!isset($allimg[$img])){
        try {
            $str = "image/uploads/".$img;
            $temp = $mysqli->prepare("INSERT INTO `image`(`id`, `path`) VALUES (NULL,?)");
            $temp->bind_param("s", $str);
            $temp->execute();
            $mysqli->commit();
            echo "เพิ่มข้อมูลสำเร็จ!";
        } catch (Exception $e) {
            db_fail($e);
        }
    }
    //fetchimg
    try {
        $temp = $mysqli->prepare("SELECT * FROM `image`;");
        $temp->execute();
        $result = $temp->get_result();
        while($row = $result->fetch_assoc()){
            $allimg[str_replace("image/uploads/", "", $row["path"])] =$row["id"]; 
        }

    } catch (Exception $e) {
        db_fail($e);
    }

    //เพิ่มหมวดหมู่
    foreach ($catagory as $a){
        if(!isset($allcategory[$a])){
            try {
                $temp = $mysqli->prepare("INSERT INTO `catagory`(`id`, `name`) VALUES (NULL,?)");
                $temp->bind_param("s", $a);
                $temp->execute();
                echo "เพิ่มข้อมูลหมวดหมู่สำเร็จ!<br>";
            } catch (Exception $e) {
                db_fail($e);
            }
        }
    }
    //fetchอีกรอบ
    $allcategory = [];
    try {
        $temp = $mysqli->prepare("SELECT * FROM `catagory`;");
        $temp->execute();
        $result = $temp->get_result();
        while($row = $result->fetch_assoc()){
            $allcategory[$row["name"]] =$row["id"];
        }
    } catch (Exception $e) {
        db_fail($e);
    }   
    //update
    for($i =0;$i<count($catagory);$i++){
        $catagory[$i]=intval($allcategory[$catagory[$i]]);
    }

    $img = intval($allimg[$img]);
    $catagory = "\"".json_encode($catagory)."\"";
    if(isset($allproduct[$name.$unit])){
        try {
            $temp = $mysqli->prepare("UPDATE `product` 
            SET `name`=?, `img`=?, `price`=?, `unit`=?, `catagory`=? 
            WHERE `id`=?");

            $temp->bind_param("sidssi", $name, $img, $price, $unit, $catagory, $allproduct[$name.$unit]);
                $temp->execute();
                $mysqli->commit();
                echo "แก้ไขข้อมูลสินค้าสำเร็จ!";
        } catch (Exception $e) {
            db_fail($e);
        }
    }else{
        try {
            
            $temp = $mysqli->prepare("INSERT INTO `product`(`id`, `name`, `img`, `price`, `unit`, `catagory`) VALUES (NULL,?,?,?,?,?)");
            $temp->bind_param("sidss", $name, $img, $price, $unit, $catagory);
            $temp->execute();
            $mysqli->commit();
            echo "เพิ่มข้อมูลสำเร็จ!";
        } catch (Exception $e) {
            db_fail($e);
        }
    }
    
    
    $temp-> close();
    $mysqli -> close();
?>