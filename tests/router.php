<?php
// Local QA only. Never copy this directory under public/.
declare(strict_types=1);
$public = realpath(__DIR__ . '/../public');
$base = rtrim(getenv('GAME_BASE_PATH') ?: '', '/');
$request = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
if ($base !== '' && $request !== $base && strpos($request, $base . '/') !== 0) {
    http_response_code(404);
    exit('Not found');
}
$relative = substr($request, strlen($base));
if ($relative === '/__tests__/interaction') {
    require __DIR__ . '/interaction.php';
    return true;
}
if ($relative === '/__tests__/controls') {
    header('Content-Type: text/html; charset=UTF-8');
    require __DIR__ . '/controls.php';
    return true;
}
if ($relative === '/__tests__/layout') {
    require __DIR__ . '/layout.php';
    return true;
}
$path = realpath($public . '/' . ltrim($relative === '' || $relative === '/' ? '/index.php' : $relative, '/'));
if (!$path || strpos($path, $public . DIRECTORY_SEPARATOR) !== 0 || !is_file($path)) {
    http_response_code(404);
    exit('Not found');
}
if (pathinfo($path, PATHINFO_EXTENSION) === 'php') {
    require $path;
    return true;
}
$types = ['css'=>'text/css','js'=>'application/javascript','svg'=>'image/svg+xml','ttf'=>'font/ttf','webp'=>'image/webp'];
header('Content-Type: ' . ($types[pathinfo($path, PATHINFO_EXTENSION)] ?? 'application/octet-stream'));
readfile($path);
return true;
