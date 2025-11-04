<?php
header('Content-Type: application/json');
echo json_encode(['test' => 'funciona', 'php_version' => phpversion()]);
?>