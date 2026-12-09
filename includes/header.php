<!doctype html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title><?= e($pageTitle) ?></title>
    <meta name="description" content="<?= e($description) ?>">
    <meta name="theme-color" content="#F5F8FC">
    <link rel="icon" type="image/svg+xml" href="<?= e(url('assets/icons/favicon.svg')) ?>">
    <link rel="preload" href="<?= e(url('assets/fonts/NotoSansThai.ttf')) ?>" as="font" type="font/ttf" crossorigin>
    <link rel="stylesheet" href="<?= e(url('assets/css/tokens.css')) ?>">
    <link rel="stylesheet" href="<?= e(url('assets/css/app.css')) ?>">
    <?php if ($isGame): ?><link rel="stylesheet" href="<?= e(url('assets/css/games.css')) ?>"><?php endif; ?>
</head>
<body>
<a class="skip-link" href="#main">ข้ามไปเนื้อหา</a>
<header class="site-header">
    <div class="container header-inner">
        <a class="brand" href="<?= e(url('index.php')) ?>">
            <span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
            <span><?= e($config['site_name']) ?></span>
        </a>
        <span class="header-note">เรียนรู้ผ่านการเล่น</span>
    </div>
</header>
