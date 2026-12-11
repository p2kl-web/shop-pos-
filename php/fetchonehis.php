<?php
header('Content-Type: application/json');

define('DB_JSON_ERROR', true);
require_once __DIR__ . '/db.php';

try {

    $temp = $mysqli->prepare("
        SELECT * 
        FROM history
        WHERE `id` = ?;
    ");
    $temp->bind_param("i",$_POST["id"]);
    $temp->execute();

    $result = $temp->get_result();

    $row = $result->fetch_assoc();

    echo json_encode($row);

} catch (Exception $e) {

    db_fail($e);

}

$temp->close();
$mysqli->close();
?>