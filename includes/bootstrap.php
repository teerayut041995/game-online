<?php
declare(strict_types=1);

$config = require __DIR__ . '/../config/app.php';
$config['base_path'] = rtrim($config['base_path'], '/');
if ($config['base_path'] !== '' && !preg_match('~^(/[A-Za-z0-9_-]+)+$~D', $config['base_path'])) {
    throw new RuntimeException('Invalid base_path configuration.');
}
$games = json_decode(file_get_contents(__DIR__ . '/../data/games.json'), true, 512, JSON_THROW_ON_ERROR);

function e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function url(string $path = ''): string
{
    global $config;
    return $config['base_path'] . '/' . ltrim($path, '/');
}

function has_only_keys(array $value, array $allowed): bool
{
    return count($value) === count($allowed) && count(array_diff(array_keys($value), $allowed)) === 0;
}

function load_prototype_game(string $gameId): array
{
    $path = __DIR__ . '/../data/prototype-games.json';
    $contents = file_get_contents($path);
    if ($contents === false) {
        throw new RuntimeException('Prototype game data is unavailable.');
    }
    $catalog = json_decode($contents, true, 512, JSON_THROW_ON_ERROR);
    $entry = $catalog[$gameId] ?? null;
    $colors = ['red', 'yellow', 'blue', 'orange', 'green'];
    if ($gameId === 'ice-cream') {
        if (!is_array($entry) || !has_only_keys($entry, ['orders'])
            || !is_array($entry['orders'] ?? null) || count($entry['orders']) !== 5) {
            throw new RuntimeException('Invalid ice-cream game data.');
        }
        $labels = [
            'red' => 'สีแดง',
            'yellow' => 'สีเหลือง',
            'blue' => 'สีน้ำเงิน',
            'orange' => 'สีส้ม',
            'green' => 'สีเขียว',
        ];
        $sources = [];
        foreach ($colors as $color) {
            $sources[] = [
                'id' => 'scoop-' . $color,
                'colorId' => $color,
                'label' => 'ไอศกรีม' . $labels[$color],
            ];
        }
        $orderIds = [];
        $tasks = [];
        foreach ($entry['orders'] as $orderIndex => $order) {
            if (!is_array($order) || !has_only_keys($order, ['id', 'colors'])
                || !is_string($order['id'] ?? null) || $order['id'] === '' || isset($orderIds[$order['id']])
                || !is_array($order['colors'] ?? null) || count($order['colors']) !== 5
                || array_values(array_unique($order['colors'])) !== array_values($order['colors'])
                || count(array_diff($colors, $order['colors'])) !== 0
                || count(array_diff($order['colors'], $colors)) !== 0) {
                throw new RuntimeException('Invalid ice-cream order.');
            }
            $orderIds[$order['id']] = true;
            foreach ($order['colors'] as $levelIndex => $color) {
                $level = $levelIndex + 1;
                $targetId = 'ice-cream-' . $order['id'] . '-level-' . $level;
                $tasks[] = [
                    'id' => $targetId,
                    'instruction' => 'ดูลำดับสี แล้ววางไอศกรีมลูกที่ ' . $level . ' จากด้านล่าง',
                    'audioUrl' => null,
                    'sources' => $sources,
                    'targets' => [[
                        'id' => $targetId,
                        'colorId' => $color,
                        'label' => 'ตำแหน่งลูกที่ ' . $level . ' จากด้านล่าง',
                    ]],
                    'expected' => [
                        'sourceColorId' => $color,
                        'targetId' => $targetId,
                    ],
                    'orderId' => $order['id'],
                    'orderNumber' => $orderIndex + 1,
                    'level' => $level,
                    'orderColors' => $order['colors'],
                ];
            }
        }
        return [
            'totalOrders' => count($entry['orders']),
            'tasks' => $tasks,
        ];
    }
    if ($gameId === 'rabbit-path') {
        if (!is_array($entry) || !has_only_keys($entry, ['rabbitImagePath', 'foodImagePath', 'steps'])
            || !is_string($entry['rabbitImagePath'] ?? null)
            || !preg_match('~^assets/images/prototypes/[a-z0-9-]+\.webp$~D', $entry['rabbitImagePath'])
            || !is_string($entry['foodImagePath'] ?? null)
            || !preg_match('~^assets/images/prototypes/[a-z0-9-]+\.webp$~D', $entry['foodImagePath'])
            || !is_array($entry['steps'] ?? null) || count($entry['steps']) !== 14) {
            throw new RuntimeException('Invalid rabbit-path game data.');
        }
        $stepIds = [];
        foreach ($entry['steps'] as $step) {
            if (!is_array($step) || !has_only_keys($step, ['id', 'colorId', 'label'])
                || !is_string($step['id'] ?? null) || isset($stepIds[$step['id']])
                || !in_array($step['colorId'] ?? null, $colors, true)
                || !is_string($step['label'] ?? null) || $step['label'] === '') {
                throw new RuntimeException('Invalid rabbit-path step.');
            }
            $stepIds[$step['id']] = true;
        }
        if (count(array_unique(array_column($entry['steps'], 'colorId'))) !== 5) {
            throw new RuntimeException('Rabbit-path must use all five colors.');
        }
        $sources = [];
        $targets = [];
        $colorCounts = [];
        foreach ($entry['steps'] as $index => $step) {
            $colorCounts[$step['colorId']] = ($colorCounts[$step['colorId']] ?? 0) + 1;
            $sources[] = [
                'id' => 'disc-' . ($index + 1),
                'colorId' => $step['colorId'],
                'label' => 'วงกลม' . $step['label'] . ' ชิ้นที่ ' . $colorCounts[$step['colorId']],
            ];
            $targets[] = [
                'id' => 'path-step-' . $step['id'],
                'colorId' => $step['colorId'],
                'label' => 'ทางเดิน' . $step['label'] . ' จุดที่ ' . $step['id'],
            ];
        }
        $tasks = [];
        foreach ($entry['steps'] as $step) {
            $tasks[] = [
                'id' => 'rabbit-path-' . $step['id'],
                'instruction' => 'ทางเดินของกระต่ายอันนี้มีสีอะไร',
                'audioUrl' => null,
                'sources' => $sources,
                'targets' => $targets,
                'expected' => [
                    'sourceColorId' => $step['colorId'],
                    'targetId' => 'path-step-' . $step['id'],
                ],
            ];
        }
        return [
            'rabbitImageUrl' => url($entry['rabbitImagePath']),
            'foodImageUrl' => url($entry['foodImagePath']),
            'tasks' => $tasks,
        ];
    }
    if ($gameId === 'rabbit-tail') {
        if (!is_array($entry) || !has_only_keys($entry, ['imagePath', 'pairs'])
            || !is_string($entry['imagePath'] ?? null)
            || !preg_match('~^assets/images/prototypes/[a-z0-9-]+\.webp$~D', $entry['imagePath'])
            || !is_array($entry['pairs'] ?? null) || count($entry['pairs']) !== 5) {
            throw new RuntimeException('Invalid rabbit-tail game data.');
        }
        $pairIds = [];
        $pairColors = [];
        foreach ($entry['pairs'] as $pair) {
            if (!is_array($pair) || !has_only_keys($pair, ['id', 'colorId', 'label'])
                || !is_string($pair['id'] ?? null) || isset($pairIds[$pair['id']])
                || !in_array($pair['colorId'] ?? null, $colors, true) || isset($pairColors[$pair['colorId']])
                || !is_string($pair['label'] ?? null) || $pair['label'] === '') {
                throw new RuntimeException('Invalid rabbit-tail color pair.');
            }
            $pairIds[$pair['id']] = true;
            $pairColors[$pair['colorId']] = true;
        }
        $tasks = [];
        foreach ($entry['pairs'] as $pair) {
            $sources = [];
            $targets = [];
            foreach ($entry['pairs'] as $option) {
                $sources[] = [
                    'id' => 'tail-' . $option['id'],
                    'colorId' => $option['colorId'],
                    'label' => 'หาง' . $option['label'],
                ];
                $targets[] = [
                    'id' => 'rabbit-' . $option['id'],
                    'colorId' => $option['colorId'],
                    'label' => 'กระต่าย' . $option['label'],
                ];
            }
            $tasks[] = [
                'id' => 'rabbit-tail-' . $pair['id'],
                'instruction' => 'กระต่ายตัวนี้มีหางสีอะไร',
                'audioUrl' => null,
                'sources' => $sources,
                'targets' => $targets,
                'expected' => [
                    'sourceColorId' => $pair['colorId'],
                    'targetId' => 'rabbit-' . $pair['id'],
                ],
            ];
        }
        return [
            'rabbitImageUrl' => url($entry['imagePath']),
            'tasks' => $tasks,
        ];
    }
    if (!is_array($entry) || !has_only_keys($entry, ['tasks']) || !isset($entry['tasks']) || count($entry['tasks']) !== 5) {
        throw new RuntimeException('Invalid prototype game data.');
    }
    $taskIds = [];
    foreach ($entry['tasks'] as &$task) {
        if (!is_array($task) || !has_only_keys($task, ['id', 'instruction', 'audioUrl', 'sources', 'targets', 'expected'])
            || !is_string($task['id'] ?? null) || isset($taskIds[$task['id']])
            || !is_string($task['instruction'] ?? null) || $task['instruction'] === ''
            || ($task['audioUrl'] ?? null) !== null
            || !is_array($task['sources'] ?? null) || count($task['sources']) !== 1
            || !is_array($task['targets'] ?? null) || count($task['targets']) !== 5
            || !is_array($task['expected'] ?? null) || !has_only_keys($task['expected'], ['sourceColorId', 'targetId'])) {
            throw new RuntimeException('Invalid prototype task.');
        }
        $taskIds[$task['id']] = true;
        $source = &$task['sources'][0];
        if (!is_array($source) || !has_only_keys($source, ['id', 'colorId', 'label', 'imagePath'])
            || !is_string($source['id'] ?? null) || !in_array($source['colorId'] ?? null, $colors, true)
            || !is_string($source['label'] ?? null)
            || !is_string($source['imagePath'] ?? null)
            || !preg_match('~^assets/images/prototypes/[a-z0-9-]+\.webp$~D', $source['imagePath'])) {
            throw new RuntimeException('Invalid prototype source.');
        }
        $source['imageUrl'] = url($source['imagePath']);
        unset($source['imagePath']);
        unset($source);
        $targetIds = [];
        foreach ($task['targets'] as $target) {
            if (!is_array($target) || !has_only_keys($target, ['id', 'colorId', 'label'])
                || !is_string($target['id'] ?? null) || isset($targetIds[$target['id']])
                || !in_array($target['colorId'] ?? null, $colors, true) || !is_string($target['label'] ?? null)) {
                throw new RuntimeException('Invalid prototype target.');
            }
            $targetIds[$target['id']] = $target['colorId'];
        }
        $expectedColor = $task['expected']['sourceColorId'] ?? null;
        $expectedTarget = $task['expected']['targetId'] ?? null;
        $sourceColor = $task['sources'][0]['colorId'];
        if ($sourceColor !== $expectedColor || ($targetIds[$expectedTarget] ?? null) !== $expectedColor) {
            throw new RuntimeException('Invalid prototype answer.');
        }
    }
    unset($task);
    return $entry;
}

function icon(string $name): string
{
    $paths = [
        'back' => '<path d="m12 5-7 7 7 7M5 12h15"/>',
        'arrow' => '<path d="m12 5 7 7-7 7M19 12H4"/>',
        'sound' => '<path d="m11 5-6 4H2v6h3l6 4zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>',
        'replay' => '<path d="M4 12v-2a8 8 0 0 1 16 0v2M4 11H2v7h4v-7zM20 11h2v7h-4v-7z"/>',
        'restart' => '<path d="M3 10a9 9 0 1 1 1 8M3 4v6h6"/>',
    ];
    return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . ($paths[$name] ?? '') . '</svg>';
}

header('Content-Type: text/html; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
$isGame = isset($gameId);
$prototypeGame = null;
$pageTitle = $config['site_name'];
$description = 'เกมเรียนรู้ 5 สี สำหรับใช้ประกอบการจัดการเรียนการสอน';
if ($isGame) {
    $game = null;
    foreach ($games as $index => $item) {
        if ($item['id'] === $gameId) {
            $game = $item;
            $gameNumber = $index + 1;
            break;
        }
    }
    if ($game === null) {
        http_response_code(404);
        exit('ไม่พบเกมที่เลือก');
    }
    $pageTitle = $game['title'] . ' | ' . $config['site_name'];
    $description = $game['title'] . ' — ' . $game['instruction'];
    if (in_array($gameId, ['color-match', 'rabbit-tail', 'rabbit-path', 'color-sort', 'ice-cream'], true)) {
        $prototypeGame = load_prototype_game($gameId);
    }
}
