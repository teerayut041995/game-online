# ผลตรวจรับระยะที่ 1

ตรวจวันที่ 15 กันยายน 2026 ตาม `blueprint-phase-1.md` ระยะนี้ส่งมอบหน้าเลือกเกมและโครงหน้าร่วม กลไกเกมจริงยังเป็นงานระยะถัดไป

## สภาพแวดล้อมที่ตรวจจริง

- PHP 8.2.6 CLI บน macOS ใช้ development server และไลบรารีเดิมผ่านตัวแปร environment เฉพาะคำสั่ง
- Codex In-app Browser ทดสอบหน้าเว็บจริงบน localhost โดยปรับ viewport; ไม่ใช่อุปกรณ์ iOS/Android จริง
- URL หลัก `http://127.0.0.1:8088` และแบบโฟลเดอร์ย่อย `http://127.0.0.1:8089/game-online`
- Node.js 24 ใช้เฉพาะสคริปต์ตรวจ HTTP; เว็บไซต์ไม่มี dependency ต่อ Node.js

## ผลตรวจ

| รายการ | ผล |
| --- | --- |
| PHP syntax | ผ่านทุกไฟล์ PHP ของเว็บไซต์และ fixture |
| HTTP / metadata | ผ่าน 12 หน้า: 6 หน้าต่อ base path; ชื่อหน้า คำอธิบาย ภาษาไทย viewport ถูกต้อง |
| ลิงก์และ assets | ทุกลิงก์ที่ตรวจตอบ 200; ตรวจ asset references 70 ครั้ง รวม font และ favicon; ไม่มี external runtime dependency |
| แยกพื้นที่ public | URL ของ config, catalog, Blueprint และ test PHP ตอบ 404 ในทั้งสอง base path |
| Responsive | ผ่าน 48 กรณี: 6 หน้า × 8 ขนาดด้านล่าง; ไม่พบ overflow แนวนอน ข้อความถูกตัด หรือ control ต่ำกว่า 48×48 CSS px |
| ขยายข้อความ | ผ่าน 12 กรณี: 6 หน้า × ความกว้าง 320/1280 ที่ font-size 200%; ปรับเครื่องมือเป็นหนึ่งคอลัมน์เมื่อไม่พอและให้รูปทรงขึ้นบรรทัดได้ |
| คีย์บอร์ด | ปุ่มเสียงทำงานด้วย Space/Enter; ตรวจ focus ผ่าน Tab พบ outline 3px และ offset 3px; navigation เป็นลิงก์ native |
| ความชอบเสียง | เปลี่ยนข้อความและ aria-pressed ตรงกัน; รีโหลดแล้วยังคงค่า |
| Control API | ผ่าน 20 checks: default, persistence, callback, remount, destroy, progress, summary, text escaping, JSON เสีย และ storage ถูกบล็อก |
| ส่วนที่ยังไม่ใช้งาน | ปุ่มไม่มี callback ถูก disabled; summary/progress ถูกซ่อน ไม่มีผลสำเร็จสมมติ |
| Console | ไม่พบ error/warning ในหน้าที่ตรวจผ่าน browser log |
| Reduced motion | CSS ใช้เวลา transition 0ms และยกเลิกการเคลื่อนที่ปุ่ม/การ์ดใน media query; ตรวจโค้ดแล้ว ยังไม่ได้สลับค่าระบบบนอุปกรณ์จริง |

ขนาด viewport: 320×568, 360×640, 390×844, 768×1024, 1024×768, 1280×800, 1366×768 และ 1920×1080 สลับแนวตั้ง/แนวนอนระหว่างหน้าได้ ส่วน state เกมยังไม่มีในระยะนี้

## Contrast ที่คำนวณได้

| คู่สี | อัตราส่วน | เกณฑ์โครงการ |
| --- | --- | --- |
| ข้อความ / พื้นขาว | 14.10:1 | 4.5:1 |
| ข้อความรอง / พื้นหลัง | 7.11:1 | 4.5:1 |
| ข้อความขาว / ปุ่มหลัก | 8.63:1 | 4.5:1 |
| ข้อความเข้ม / เหลือง | 9.72:1 | 4.5:1 |
| ข้อความเข้ม / ส้ม | 5.44:1 | 4.5:1 |
| Focus / พื้นหลัง | 8.10:1 | 3:1 |
| ขอบ control / พื้นขาว | 4.76:1 | 3:1 |
| ขอบ control / พื้นหลัง | 4.47:1 | 3:1 |

## ยังต้องตรวจในสภาพแวดล้อมปลายทาง

- Safari บน iPhone/iPad, Chrome บน Android และ Chrome/Edge/Firefox แบบ standalone บนเครื่องจริง
- Browser zoom 200% จริง (ผลด้านบนเป็นการขยายข้อความด้วย CSS), safe area ของเครื่องจริง และการสัมผัสด้วยนิ้ว/ปากกา
- Apache + PHP รุ่นย่อยบน Ubuntu จริง รวมถึง Alias, HTTPS และ production error configuration
- การสลับ reduced-motion ของระบบปฏิบัติการจริง

รายการข้างต้นเป็นข้อจำกัดการยืนยันในเครื่องที่ใช้พัฒนา ไม่ถือว่าผ่านจากการปรับ viewport เพียงอย่างเดียว วิธีรันทดสอบซ้ำอยู่ใน README
