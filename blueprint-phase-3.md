# Blueprint ระยะที่ 3 พัฒนาเกมต้นแบบ

เอกสารนี้ขยายหัวข้อ 15 ระยะที่ 3 ของแผนพัฒนาเว็บไซต์เกมเรียนรู้เรื่องสี สำหรับโครงการ `/Users/teerayutkhunsuk/projects/game-online` ผลลัพธ์คือเกม **ฉันมีสีอะไร** และ **แยกสีให้ฉันหน่อย** ที่เล่นครบ 5 สีด้วยการลาก แตะ และคีย์บอร์ด เพื่อยืนยันระบบร่วมและ responsive layout ก่อนพัฒนาอีก 3 เกม

## 1. ขอบเขต

- พัฒนาเฉพาะ `color-match` และ `color-sort`; อีก 3 เกมคงหน้า “อยู่ระหว่างพัฒนา”
- ใช้ PHP 8, HTML, CSS และ JavaScript ES Modules เดิม ไม่มี framework, database, login, คะแนน เกณฑ์ผ่าน หรือตัวจับเวลา
- ใช้ `mountSession()`, Pointer Events, validator, audio fallback, feedback และ controls จากระยะที่ 2 ไม่สร้างกลไกชุดใหม่
- แต่ละเกมมี 5 งานตามลำดับ แดง เหลือง น้ำเงิน ส้ม เขียว; ตอบผิดอยู่ข้อเดิมและลองใหม่ได้ไม่จำกัด
- ภาพระยะนี้เป็น asset local สำหรับต้นแบบ ส่วนการวาดภาพและเสียงฉบับสมบูรณ์เป็นงานระยะที่ 5

## 2. ไฟล์ที่เพิ่มและแก้

```text
game-online/
├── data/prototype-games.json
├── includes/
│   ├── bootstrap.php                 # โหลด/ตรวจข้อมูลเกมต้นแบบ
│   └── game-shell.php                # ฝัง config ที่ escape แล้วในหน้าสองเกม
├── public/assets/
│   ├── css/games.css                 # layout และสถานะของสองเกม
│   ├── images/prototypes/            # ภาพ WebP พื้นหลังโปร่งใส 5 ภาพ
│   └── js/
│       ├── app.js                    # เลือก adapter ตาม data-game-id
│       └── games/
│           ├── color-match.js
│           └── color-sort.js
├── tests/
│   ├── prototype-data.test.mjs
│   └── check-pages.mjs               # เพิ่มการตรวจหน้าสองเกมและ asset
└── docs/phase-3-checklist.md
```

`prototype-games.json` อยู่นอก `public/` และมีข้อมูลเฉพาะเนื้อหา ไม่เก็บ HTML หรือ CSS class จากผู้ใช้ PHP ตรวจ key ที่อนุญาตแล้วฝังเป็น `<script type="application/json" id="game-config">` ด้วย `json_encode()` และ `JSON_HEX_*`; URL ภาพสร้างผ่าน `url()` เพื่อรองรับทั้งโดเมนหลักและ `/game-online`

`app.js` ทำงานดังนี้:

1. อ่าน `data-game-id` และ config
2. ถ้าเป็น `color-match` หรือ `color-sort` ให้สร้าง adapter แล้วเรียก `mountSession(root, adapter)` เพียงครั้งเดียว
3. เกมอื่นเรียก `mountControls(root)` ตามเดิม
4. config ผิดหรือ module ล้มเหลวให้แสดง “เปิดกิจกรรมไม่ได้ กรุณาลองใหม่” โดยไม่เผยรายละเอียดระบบ

## 3. สัญญาข้อมูล

ข้อมูลแต่ละงานใช้ schema ระยะที่ 2 และเพิ่มเฉพาะข้อมูลนำเสนอของ source

```js
{
  id: 'color-match-red',
  instruction: 'ภาพนี้มีสีอะไร',
  audioUrl: null,
  sources: [{
    id: 'strawberry-red', colorId: 'red', label: 'สตรอว์เบอร์รีสีแดง',
    imageUrl: '/assets/images/prototypes/strawberry-red.webp'
  }],
  targets: [
    {id: 'red', colorId: 'red', label: 'สีแดง'},
    {id: 'yellow', colorId: 'yellow', label: 'สีเหลือง'},
    {id: 'blue', colorId: 'blue', label: 'สีน้ำเงิน'},
    {id: 'orange', colorId: 'orange', label: 'สีส้ม'},
    {id: 'green', colorId: 'green', label: 'สีเขียว'}
  ],
  expected: {sourceColorId: 'red', targetId: 'red'}
}
```

กติกาข้อมูล:

- target ทั้งสองเกมเรียง แดง เหลือง น้ำเงิน ส้ม เขียวคงที่ เพื่อลดภาระการค้นหา
- ตรวจคำตอบด้วย `colorId` และ `targetId` เท่านั้น ไม่อ่านจากชื่อไฟล์ ข้อความ หรือค่าสี CSS
- ทุก task มี source เดียวและ target 5 รายการ; ID ไม่ซ้ำและอ้างอิง expected ได้จริง
- คำสั่งสั้น ใช้ภาษาไทยแบบเดียวกันทุกข้อ; `audioUrl` เป็น `null` จนมีเสียงจริง
- ภาพใช้ WebP พื้นหลังโปร่งใส สัดส่วน 1:1 ขนาดต้นฉบับอย่างน้อย 512×512 px ขนาดไฟล์เป้าหมายไม่เกิน 120 KB ไม่มีตัวอักษรหรือลวดลายรบกวน

## 4. เกมฉันมีสีอะไร (`color-match`)

เป้าหมาย: เลือกสีที่ตรงกับสีเด่นของภาพหนึ่งภาพต่อรอบ

| งาน | ภาพ/source | คำตอบ |
| --- | --- | --- |
| 1 | `strawberry-red.webp` — สตรอว์เบอร์รี | สีแดง |
| 2 | `car-yellow.webp` — รถ | สีเหลือง |
| 3 | `shirt-blue.webp` — เสื้อ | สีน้ำเงิน |
| 4 | `orange-fruit.webp` — ส้ม | สีส้ม |
| 5 | `frog-green.webp` — กบ | สีเขียว |

หน้าพร้อมเล่นแสดงชื่อกิจกรรม คำสั่ง “ลากภาพไปที่สี หรือแตะภาพแล้วแตะสี” และปุ่มเริ่ม เมื่อเล่นให้แสดงภาพปัจจุบันหนึ่งภาพกับปุ่มสี 5 ปุ่มที่มีทั้ง swatch และชื่อสี

Adapter ต้อง:

- `renderReady()` สร้างหน้าพร้อมเล่นและผูกปุ่มเริ่มเพียงครั้งเดียว
- `renderTask()` สร้าง source เป็น native button พร้อมภาพ `alt=""` ภายในและ `aria-label` จาก source label; target เป็น native button พร้อม `data-target-id`, `data-color` และชื่อสีที่มองเห็น
- `applyCorrect()` ล็อกชิ้นเกม แสดงเครื่องหมายถูกและวางภาพจำลองใน target ที่ถูก ก่อน session ไปข้อต่อไป
- `reset()` ล้างสถานะนำเสนอทั้งหมดโดยไม่แก้ state กลาง

## 5. เกมแยกสีให้ฉันหน่อย (`color-sort`)

เป้าหมาย: นำสิ่งของจากตะกร้าไปยังกล่องสีเดียวกัน ใช้ภาพ 5 ภาพชุดเดียวกับเกมแรกเพื่อลด asset และยืนยันการนำระบบร่วมกลับมาใช้

| งาน | ของในตะกร้า | กล่องคำตอบ |
| --- | --- | --- |
| 1 | สตรอว์เบอร์รีสีแดง | กล่องสีแดง |
| 2 | รถสีเหลือง | กล่องสีเหลือง |
| 3 | เสื้อสีน้ำเงิน | กล่องสีน้ำเงิน |
| 4 | ส้มสีส้ม | กล่องสีส้ม |
| 5 | กบสีเขียว | กล่องสีเขียว |

หน้าพร้อมเล่นใช้คำสั่ง “ลากของใส่กล่อง หรือแตะของแล้วแตะกล่อง” เมื่อเล่น แผงตะกร้าแสดงของปัจจุบันหนึ่งชิ้นและข้อความจำนวนที่เหลือ ส่วนกล่อง 5 ใบมี swatch รูปทรงกล่อง และชื่อสี

Adapter ใช้ API เดียวกับเกมแรก แต่ `applyCorrect()` เคลื่อนภาพจำลองเข้าในกล่องที่ถูกและทำให้กล่องมีสถานะสำเร็จชั่วคราว ห้ามเก็บชิ้นที่ทำแล้วซ้อนใน DOM เพราะ session แสดงทีละงานและ progress เป็นผู้บอกจำนวนที่ทำแล้ว

## 6. Layout และการเข้าถึง

- ทุกขนาดแสดงหนึ่งงานต่อรอบเพื่อคงความเรียบง่าย; responsive เปลี่ยนการจัดวาง ไม่เปลี่ยนจำนวนหรือสถานะงาน
- 320–767 px: source/ตะกร้าอยู่บน กล่องคำตอบเป็นกริด 2 คอลัมน์ โดยรายการสุดท้ายกินเต็มแถวถ้าจำเป็น
- 768–1023 px: source และ targets แบ่ง 2 แผง; targets เป็นกริด 2–3 คอลัมน์ตามพื้นที่จริง
- ตั้งแต่ 1024 px: พื้นที่เล่นกึ่งกลาง สูงตามเนื้อหา source ประมาณ 35% และ targets ประมาณ 65%; จำกัดความกว้างไม่ให้เป้าหมายห่างกันเกินไป
- รองรับแนวตั้ง แนวนอน safe area และ `100dvh`; ไม่มีความสูงตายตัวหรือ horizontal overflow ที่ 320 px และเมื่อขยายข้อความ 200%
- source/target อย่างน้อย 64×64 CSS px ระยะห่างอย่างน้อย 12 px; hitbox ไม่ซ้อนกัน และ `touch-action:none` อยู่เฉพาะ source
- ใช้ชื่อวัตถุ ชื่อสี รูปทรง เส้นขอบ และเครื่องหมายร่วมกับสี; focus-visible ชัดเจน, Tab order ตาม DOM, Enter/Space เลือก, Escape ยกเลิก
- ภาพไม่มีข้อความสำคัญ; ชื่อภาพอยู่ใน `aria-label` เพียงจุดเดียวเพื่อไม่ให้อ่านซ้ำ
- ตอบผิดให้ source กลับที่เดิม แสดง “ลองดูสีอีกครั้งนะ” และไม่สั่นแรง; ตอบถูกใช้ข้อความ เสียง และเครื่องหมายร่วมกัน เคารพ `prefers-reduced-motion`
- การหมุนจอหรือ resize ระหว่างลากยกเลิกเฉพาะ gesture ปัจจุบัน แต่ task และ progress ต้องคงเดิม

## 7. ลำดับพัฒนา

1. สร้าง/ตรวจ `prototype-games.json` และการส่ง config จาก PHP
2. สร้าง `color-match` adapter ให้ครบลาก แตะ คีย์บอร์ด ผิด ถูก เริ่มใหม่ และจบเกม
3. สร้าง CSS responsive ของโครง source/targets แล้วตรวจทุก breakpoint
4. สร้าง `color-sort` adapter โดยใช้ระบบและ CSS component เดิม เพิ่มเฉพาะตะกร้า/กล่อง
5. เพิ่มภาพ local, fallback เมื่อภาพโหลดไม่ได้ และตรวจ base path ทั้งสองแบบ
6. รัน automated checks ตรวจด้วยอุปกรณ์/viewport และบันทึกผลใน checklist/README

## 8. เกณฑ์ตรวจรับ

- [ ] สองเกมเริ่ม เล่นครบ 5 งาน เล่นอีกครั้ง และกลับหน้าเลือกเกมได้; อีก 3 เกมไม่เปลี่ยนพฤติกรรม
- [ ] ทุกภาพยอมรับเฉพาะสี/กล่องที่ตรงกัน; คำตอบผิดไม่เพิ่ม progress และงานหนึ่งนับสำเร็จได้ครั้งเดียว
- [ ] ลากด้วยเมาส์ นิ้ว และปากกา รวมถึงแตะ source→target และคีย์บอร์ด ใช้ validator เดียวกันและไม่ส่งคำตอบซ้ำ
- [ ] ปล่อยนอก target, Escape, pointer cancel, resize, เปลี่ยนแท็บ และ restart ระหว่าง feedback ไม่มี ghost, selection, timer หรือเสียงค้าง
- [ ] ปุ่มฟังซ้ำ ปิด/เปิดเสียง progress feedback และ summary ทำงานตาม phase 2; ไม่มี autoplay ก่อน gesture
- [ ] DOM ไม่มี ID ซ้ำ ไม่มี nested interactive control; label/aria ตรงกับภาพและสีจริง
- [ ] ตรวจ 320×568, 390×844, 768×1024, 1024×768, 1366×768 และ 1920×1080 ทั้งแนวตั้ง/แนวนอนและข้อความ 200% โดยไม่ทับ ตัด หรือเกิด horizontal overflow
- [ ] ตรวจอย่างน้อย Safari บน iPhone/iPad, Chrome บน Android และ Chrome/Edge/Firefox บนคอมพิวเตอร์; ระบุ viewport จำลองแทนอุปกรณ์จริงอย่างชัดเจน
- [ ] หน้าและ asset ผ่านทั้ง `base_path=''` และ `/game-online`; ไม่มี PHP warning, console error, 404 หรือ external runtime dependency
- [ ] `node tests/state.test.mjs`, `node tests/prototype-data.test.mjs`, PHP lint และ `tests/check-pages.mjs` ผ่าน พร้อมบันทึกผลใน `docs/phase-3-checklist.md`

ส่งมอบเมื่อสองเกมผ่านรายการข้างต้นและระบบร่วมไม่ต้องมีเงื่อนไขผูกกับชื่อเกม การขยายไปเกมระยะที่ 4 ต้องทำผ่าน adapter ใหม่ ไม่แก้ interaction, validator หรือ game state เว้นแต่พบข้อบกพร่องของระบบกลางที่มี test ยืนยัน
