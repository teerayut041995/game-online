<?php
// Reflow fixture uses the real page; never published under public/.
$allowed = ['index.php', 'games/color-match.php', 'games/rabbit-tail.php', 'games/rabbit-path.php', 'games/color-sort.php', 'games/ice-cream.php'];
$selected = $_GET['page'] ?? 'index.php';
if (!in_array($selected, $allowed, true)) { http_response_code(404); exit('Not found'); }
ob_start();
require __DIR__ . '/../public/' . $selected;
$html = ob_get_clean();
// Doubles text for a deterministic text-enlargement check (not a browser zoom claim).
echo str_replace('</head>', '<style>html{font-size:200%}</style></head>', $html);
