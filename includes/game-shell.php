<?php require __DIR__ . '/header.php'; ?>
<main id="main" class="container game-page" tabindex="-1" data-game-root data-game-id="<?= e($game['id']) ?>">
    <a class="back-link" href="<?= e(url('index.php')) ?>"><?= icon('back') ?>กลับหน้าเลือกเกม</a>
    <div class="game-heading">
        <span class="eyebrow">เกมที่ <?= $gameNumber ?></span>
        <h1><?= e($game['title']) ?></h1>
        <p class="instruction"><?= e($game['instruction']) ?></p>
    </div>
    <?php require __DIR__ . '/controls.php'; ?>
    <div class="game-progress" data-progress hidden>
        <label for="game-progress-value" data-progress-label></label>
        <progress id="game-progress-value" max="1" value="0"></progress>
    </div>
    <section id="game-area" class="game-area" aria-labelledby="game-area-title">
        <span class="waiting-mark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
        <h2 id="game-area-title">เกมอยู่ระหว่างพัฒนา</h2>
        <p>แล้วกลับมาเรียนรู้สีด้วยกันนะ</p>
        <a class="button button-primary" href="<?= e(url('index.php')) ?>">กลับหน้าเลือกเกม <?= icon('arrow') ?></a>
    </section>
    <p class="feedback" role="status" aria-live="polite" aria-atomic="true" data-status></p>
    <?php if ($prototypeGame !== null): ?>
    <script type="application/json" id="game-config"><?= json_encode($prototypeGame, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_THROW_ON_ERROR) ?></script>
    <?php endif; ?>
    <section class="game-summary" data-summary hidden aria-labelledby="summary-title">
        <h2 id="summary-title" tabindex="-1">ทำกิจกรรมครบแล้ว เก่งมาก!</h2>
        <div class="summary-actions">
            <button class="button button-primary" type="button" data-action="restart" disabled>เล่นอีกครั้ง</button>
            <a class="button button-secondary" href="<?= e(url('index.php')) ?>">เลือกเกมอื่น</a>
        </div>
    </section>
    <noscript><p class="notice">เปิด JavaScript ในเบราว์เซอร์เพื่อใช้ส่วนควบคุมเกม</p></noscript>
</main>
<?php require __DIR__ . '/footer.php'; ?>
