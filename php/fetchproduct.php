<?php
    header('Content-Type: application/json');
    require_once __DIR__ . '/db.php';

    
    try {
        $temp = $mysqli->prepare("SELECT * FROM `product`;");
        $temp->execute();
        $result = $temp->get_result();
        $arr = [];
        while($row = $result->fetch_assoc()){
            $arr[$row["id"]]["name"] =$row["name"]; 
            $arr[$row["id"]]["price"] =$row["price"]; 
            $arr[$row["id"]]["img"] =$row["img"]; 
            $arr[$row["id"]]["unit"] =$row["unit"]; 
            $arr[$row["id"]]["catagory"] =$row["catagory"]; 

        }

        echo json_encode($arr);
    } catch (Exception $e) {
        db_fail($e);
    }

    $temp-> close();
    $mysqli -> close();
?>