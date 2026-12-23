<?php
declare(strict_types=1);

/*
 * PHP 8.1+. Keep submissions outside the public directory. To approve a
 * message, move its JSON file from pending/ to published/ after review.
 */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function reply(int $status, array $body): never
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

$public = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
if (!$public || dirname($public) === $public) {
    reply(503, ['error' => 'storage']);
}
$storage = dirname($public) . DIRECTORY_SEPARATOR . 'parais-guestbook';
$pending = $storage . '/pending';
$published = $storage . '/published';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $posts = [];
    $files = glob($published . '/*.json') ?: [];
    rsort($files, SORT_STRING);
    foreach (array_slice($files, 0, 100) as $file) {
        if (!is_file($file) || is_link($file) || filesize($file) > 15000) continue;
        $row = json_decode((string) @file_get_contents($file), true);
        if (is_array($row) && is_string($row['name'] ?? null) && is_string($row['message'] ?? null)) {
            $posts[] = ['name' => $row['name'], 'message' => $row['message']];
        }
    }
    reply(200, ['posts' => $posts]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: GET, POST');
    reply(405, ['error' => 'method']);
}
if (($_SERVER['HTTP_X_PARAIS_FORM'] ?? '') !== 'review' ||
    (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 12000) {
    reply(400, ['error' => 'request']);
}
$name = trim(is_string($_POST['name'] ?? null) ? $_POST['name'] : '');
$message = trim(is_string($_POST['message'] ?? null) ? $_POST['message'] : '');
if ($name === '' || $message === '' || strlen($name) > 320 || strlen($message) > 6600 ||
    !empty($_POST['company']) || ($_POST['publish'] ?? '') !== 'yes' || !preg_match('//u', $name . $message)) {
    reply(422, ['error' => 'fields']);
}

umask(0077);
foreach ([$storage, $pending, $published] as $folder) {
    if (is_link($folder) || (!is_dir($folder) && !@mkdir($folder, 0700) && !is_dir($folder))) {
        reply(503, ['error' => 'storage']);
    }
}
$lock = @fopen($storage . '/moderation.lock', 'c');
if (!$lock || !flock($lock, LOCK_EX)) reply(503, ['error' => 'storage']);
$minute = gmdate('YmdHi');
$queue = glob($pending . '/*.json') ?: [];
if (count($queue) >= 500 || count(glob($pending . '/' . $minute . '*.json') ?: []) >= 6) {
    reply(429, ['error' => 'limit']);
}
$file = $pending . '/' . $minute . gmdate('s') . '-' . bin2hex(random_bytes(8)) . '.json';
$body = json_encode(['name' => $name, 'message' => $message], JSON_UNESCAPED_UNICODE);
if ($body === false || @file_put_contents($file, $body, LOCK_EX) !== strlen($body)) {
    reply(503, ['error' => 'storage']);
}
flock($lock, LOCK_UN);
fclose($lock);
reply(201, ['queued' => true]);
