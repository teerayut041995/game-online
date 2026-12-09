# game-online

เว็บไซต์เกมเรียนรู้เรื่องสี 5 เกม สำหรับใช้ประกอบการจัดการเรียนการสอน

## สิ่งที่ใช้งานได้

- หน้าเลือกเกมและโครงหน้าเกมทั้ง 5 ใช้ PHP template และ design tokens ร่วมกัน
- เกมทั้ง 5 เกมเล่นได้ด้วยการลาก แตะ และคีย์บอร์ด รวมถึง “มาทำไอศกรีมกันเถอะ” ที่มีแบบสี 5 ชุด
- ระบบลองใหม่ เสียงคำสั่ง/คำชม progress เริ่มใหม่ และหน้าสรุป ใช้โมดูลร่วมจากระยะที่ 2
- Responsive, รองรับข้อความ 200%, ฟอนต์/ภาพแบบ local, favicon และ metadata

ไม่มีข้อมูลนักเรียน บัญชีผู้ใช้ ฐานข้อมูล คะแนน เกณฑ์ผ่าน หรือตัวจับเวลา

## เปิดในเครื่อง

ต้องมี PHP 8 CLI ไม่ต้องใช้ Composer, npm, database หรือ build step

```sh
cd /Users/teerayutkhunsuk/projects/game-online
php -v
php -S 127.0.0.1:8088 -t public
```

เปิด `http://127.0.0.1:8088` หากคำสั่ง `php` ชี้รุ่นอื่น ให้ใช้พาธ PHP 8 ที่ใช้งานได้ในเครื่องแทน

เครื่อง Mac ที่ใช้พัฒนาครั้งนี้มี PHP 8.2.6 แต่พาธไลบรารีเดิมเปลี่ยนไป จึงทดสอบด้วยคำสั่งนี้โดยไม่แก้การตั้งค่าระบบ:

```sh
DYLD_FALLBACK_LIBRARY_PATH=/opt/homebrew/Cellar/icu4c/72.1/lib:/opt/homebrew/Cellar/libsodium/1.0.18_1/lib:/opt/homebrew/Cellar/libzip/1.9.2/lib:/opt/homebrew/Cellar/pcre2/10.42/lib:/opt/homebrew/Cellar/openssl@3/3.1.1/lib:/opt/homebrew/Cellar/libpng/1.6.39/lib /opt/homebrew/Cellar/php/8.2.6/bin/php -n -S 127.0.0.1:8088 -t public
```

## Apache และเส้นทาง

ตั้ง `DocumentRoot` ไปที่ `game-online/public` และให้ Apache อ่านโฟลเดอร์นี้ได้ ไฟล์ `config/`, `includes/`, `data/`, `tests/` และเอกสารต้นฉบับต้องอยู่นอก DocumentRoot; ไม่ต้องใช้ URL rewrite

- โดเมนหลัก: `config/app.php` ใช้ `base_path = ''`
- ติดตั้งใต้ `/game-online`: ตั้ง Apache Alias ไปยัง `public/` และใช้ `base_path = '/game-online'`
- สามารถใช้ environment variable `GAME_BASE_PATH` แทนการแก้ config ได้
- PHP ของ Apache ต้องเป็นรุ่น 8 ที่ใช้งานได้จริง; เซิร์ฟเวอร์ production ปิด `display_errors` และเปิดบันทึก error

## พัฒนาต่อ

- ข้อมูลเกมที่เล่นได้: data/prototype-games.json
- เกมต้นแบบ: public/assets/js/games/
- ภาพเกมต้นแบบ: public/assets/images/prototypes/

- รายการเกม: `data/games.json`
- ค่าออกแบบกลาง: `public/assets/css/tokens.css`
- หน้าแรก: `public/index.php`; โครงหน้าเกม: `includes/game-shell.php`
- แถบควบคุม: `includes/controls.php`; API: `public/assets/js/core/controls.js`

ตัวอย่างเชื่อมกลไกเกมในระยะถัดไป โดย `game` คือโมดูลเกมที่พัฒนาขึ้นภายหลัง:

```js
import { mountControls } from './core/controls.js';

const controls = mountControls(document.querySelector('[data-game-root]'), {
  onReplay: () => game.replayInstruction(),
  onRestart: () => game.restart(),
  onSoundChange: enabled => game.setSoundEnabled(enabled),
});
game.setSoundEnabled(controls.soundEnabled); // อ่านค่าที่บันทึกไว้เมื่อเริ่ม
controls.setProgress(3, 5); // เรียกเฉพาะเมื่อมีผลจริง
controls.setStatus('เยี่ยมมาก');
// controls.showSummary(true) เมื่อทำครบ; controls.destroy() เมื่อเลิกใช้
```

`mountControls` ถอด listener ชุดก่อนเมื่อ mount ซ้ำที่ root เดิม; ค่าความคืบหน้าที่ไม่ใช่จำนวนเต็มในช่วง 0 ถึง total จะซ่อน progress; `setStatus` แสดงข้อความเป็น text เท่านั้น; `destroy()` ปิดปุ่ม ถอด listener และซ่อน panel โดยเรียกซ้ำได้

## ตรวจสอบ

### ระบบปฏิสัมพันธ์ระยะที่ 2

เปิด fixture ผ่าน router ทดสอบที่ตั้ง base path แล้วเข้า `http://127.0.0.1:8089/game-online/__tests__/interaction` หน้านี้รองรับการลาก แตะเลือก คีย์บอร์ด คำตอบผิด/ถูก progress เสียงสำรอง และเริ่มใหม่ โดยไม่เผยแพร่ใต้ `public/`

ตรวจ state/validator/audio โดยไม่ติดตั้ง package:

```sh
node tests/state.test.mjs
node tests/prototype-data.test.mjs
```

อ่านผลที่ [รายงานระยะที่ 2](docs/phase-2-checklist.md), [รายงานระยะที่ 3](docs/phase-3-checklist.md), [รายงานเกมที่ 2](docs/game-2-checklist.md), [รายงานเกมที่ 3](docs/game-3-checklist.md), [รายงานเกมที่ 4](docs/game-4-checklist.md) และ [รายงานเกมที่ 5](docs/game-5-checklist.md)

1. ใช้ PHP 8 รัน `php -l` กับไฟล์ PHP ที่เปลี่ยน
2. เปิดเซิร์ฟเวอร์หลักตามด้านบน แล้วเปิดอีก terminal สำหรับทดสอบ base path และ fixture:

```sh
GAME_BASE_PATH=/game-online php -S 127.0.0.1:8089 -t public tests/router.php
```

3. เปิด `http://127.0.0.1:8089/game-online/__tests__/controls` ต้องแสดง `PASS — 20 checks` (ทดสอบกับ DOM จากหน้าเกมจริงและคืนค่าเสียงเดิมเมื่อเสร็จ)
4. ถ้ามี Node.js 18 ขึ้นไป สามารถตรวจ HTTP, metadata, assets, base path และ contrast โดยไม่ติดตั้ง package:

```sh
node tests/check-pages.mjs http://127.0.0.1:8088 http://127.0.0.1:8089/game-online
```

5. ตรวจขยายข้อความผ่าน `/game-online/__tests__/layout?page=index.php` หรือ `?page=games/color-match.php`; fixture ใช้ font-size 200% เพื่อทดสอบการขยายข้อความ ไม่ใช่การจำลอง browser zoom

อ่านผลและข้อจำกัดการทดสอบใน [รายงานระยะที่ 1](docs/phase-1-checklist.md) เครื่องมือ `tests/router.php` ใช้เฉพาะ local ไม่ใช้เป็น router ของ production

## ฟอนต์

Noto Sans Thai variable font จาก [Google Fonts](https://github.com/google/fonts/tree/main/ofl/notosansthai) เก็บใน `public/assets/fonts/` พร้อม [ใบอนุญาต SIL Open Font License](public/assets/fonts/OFL.txt) รองรับน้ำหนัก 400/600/700 โดยไม่โหลดบริการภายนอกระหว่างใช้งาน
