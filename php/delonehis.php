<?php
header('Content-Type: application/json');

define('DB_JSON_ERROR', true);
require_once __DIR__ . '/db.php';

try {

    $temp = $mysqli->prepare("
        DELETE FROM `history` WHERE `id` = ?;
    ");
    $temp->bind_param("i",$_POST["id"]);
    $temp->execute();

} catch (Exception $e) {

    db_fail($e);

}

$temp->close();
$mysqli->close();
?>