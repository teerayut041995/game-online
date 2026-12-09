<?php
declare(strict_types=1);
require __DIR__ . '/../includes/bootstrap.php';
require __DIR__ . '/../includes/header.php';
?>
<main id="main" class="container home-page" tabindex="-1">
    <div class="home-heading">
        <div><span class="eyebrow">สนุกกับสีรอบตัว</span><h1>เลือกเกมที่อยากเล่น</h1></div>
        <span class="collection-label">5 เกม <span aria-hidden="true">/</span> 5 สี</span>
    </div>
    <ol class="game-grid" aria-label="เกมเรียนรู้ทั้ง 5 เกม">
        <?php foreach ($games as $index => $item): ?>
        <li>
            <a class="game-card card-<?= e($item['id']) ?>" href="<?= e(url($item['route'])) ?>" aria-labelledby="title-<?= e($item['id']) ?>">
                <div class="card-visual" aria-hidden="true">
                    <span class="game-number"><?= sprintf('%02d', $index + 1) ?></span>
                    <span class="color-composition"><i></i><i></i><i></i><i></i><i></i></span>
                </div>
                <div class="card-content">
                    <span class="eyebrow">เกมที่ <?= $index + 1 ?></span>
                    <h2 id="title-<?= e($item['id']) ?>"><?= e($item['title']) ?></h2>
                    <p><?= e($item['instruction']) ?></p>
                    <span class="card-link">เลือกเกมนี้ <?= icon('arrow') ?></span>
                </div>
            </a>
        </li>
        <?php endforeach; ?>
    </ol>
</main>
<?php require __DIR__ . '/../includes/footer.php'; ?>
