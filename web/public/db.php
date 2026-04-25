<?php
declare(strict_types=1);

function envValue(string $key, string $fallback): string
{
    $value = getenv($key);
    return $value === false ? $fallback : $value;
}

function connectDb(string $dbName): mysqli
{
    $host = envValue('DB_HOST', 'db');
    $port = (int) envValue('DB_PORT', '3306');
    $user = envValue('DB_USER', 'appuser');
    $pass = envValue('DB_PASS', 'apppass123');

    $mysqli = new mysqli($host, $user, $pass, $dbName, $port);
    if ($mysqli->connect_errno) {
        throw new RuntimeException('DB connection failed: ' . $mysqli->connect_error);
    }

    $mysqli->set_charset('utf8mb4');
    return $mysqli;
}
