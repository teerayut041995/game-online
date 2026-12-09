# ผลตรวจรับระยะที่ 2

ตรวจวันที่ 15 กันยายน 2026

## ผลตรวจ

- โมดูล answer/state ผ่านการตรวจข้อมูล คำตอบผิด/ถูก ID เก่า คำตอบซ้ำ restart และ destroy
- audio คืนผลได้เมื่อไม่มีระบบเสียงหรือปิดเสียง โดยไม่ทำให้เกมค้าง
- fixture เล่นด้วยการแตะตั้งแต่ ready ถึง completed ได้ แสดง progress 0–5 และ focus หัวข้อสรุปเมื่อครบ
- คำตอบผิดไม่เพิ่ม progress และเล่นข้อเดิมต่อได้; เล่นอีกครั้งกลับ ready และซ่อน progress/summary
- ลากด้วยเมาส์ผ่านหนึ่งข้อโดยส่งผลผ่าน validator เดียวกับการแตะ
- ตรวจ fixture 8 viewport: 320×568, 390×844, 768×1024, 1024×768, 1280×800, 1366×768, 1440×900 และ 1920×1080 ไม่พบ horizontal overflow
- ไม่พบ JavaScript console error/warning ระหว่างการตรวจ
- หน้าเกมจริงทั้ง 5 ยังคงสถานะระยะที่ 1; fixture อยู่ภายใต้ tests/router เท่านั้น

## ยังต้องตรวจบนอุปกรณ์จริง

- นิ้วสัมผัสและปากกาบน iOS, iPadOS และ Android รวม pointercancel/lost capture ระหว่าง gesture
- Speech Synthesis ภาษาไทยและนโยบาย autoplay ของ Safari/Chrome บนอุปกรณ์จริง
- reduced motion, ซ่อน/กลับแท็บ และหมุนจอระหว่างลากบนอุปกรณ์จริง

การปรับ viewport ในเบราว์เซอร์ใช้ตรวจ responsive แต่ไม่ถือเป็นผลทดสอบอุปกรณ์จริง
