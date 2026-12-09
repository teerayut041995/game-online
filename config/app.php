<?php
declare(strict_types=1);

return [
    'site_name' => 'เกมเรียนรู้เรื่องสี',
    // Empty for a domain root; /game-online for an Apache Alias at that path.
    'base_path' => getenv('GAME_BASE_PATH') !== false ? getenv('GAME_BASE_PATH') : '',
];
