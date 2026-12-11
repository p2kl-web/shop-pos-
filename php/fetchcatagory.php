<?php
    header('Content-Type: application/json');
    require_once __DIR__ . '/db.php';

    
    try {
        $temp = $mysqli->prepare("SELECT * FROM `catagory`;");
        $temp->execute();
        $result = $temp->get_result();
        $arr = [];
        while($row = $result->fetch_assoc()){
            $arr[$row["id"]] =$row["name"];
        }

        echo json_encode($arr);
    } catch (Exception $e) {
        db_fail($e);
    }

    $temp-> close();
    $mysqli -> close();
?>