# Blueprint ระยะที่ 2 พัฒนาระบบปฏิสัมพันธ์ร่วม

ขยายหัวข้อ 15 ระยะที่ 2 ของแผนหลัก โดยต่อจากโครงเว็บไซต์ระยะที่ 1 ผลลัพธ์คือระบบ JavaScript กลางสำหรับลาก แตะ ตรวจคำตอบ ลองใหม่ เสียง คำชม และสถานะเกม พร้อมให้เกมทั้ง 5 เชื่อมใช้งานในระยะที่ 3–4

## 1. ขอบเขต

- ใช้ PHP, JavaScript ES Modules และ CSS เดิม ไม่เพิ่ม framework หรือ database
- พัฒนาระบบร่วมและหน้าทดสอบหนึ่งหน้า ใช้งานสีง่าย ๆ 5 ข้อแทนภาพเกมจริง
- เนื้อหาและกลไกเฉพาะเกมอยู่ระยะที่ 3–4 ชุดภาพและเสียงฉบับสมบูรณ์อยู่ระยะที่ 5
- ไม่มีข้อมูลผู้เล่น คะแนน เกณฑ์ผ่าน หรือการจับเวลา
- หน้าเกมที่ยังไม่มีโมดูลจริงคงข้อความระหว่างพัฒนาและปุ่ม disabled ตามระยะที่ 1

## 2. ไฟล์และหน้าที่

| ไฟล์ | หน้าที่ |
| --- | --- |
| `public/assets/js/core/interaction.js` | Pointer Events การแตะ และคีย์บอร์ด |
| `public/assets/js/core/answer.js` | ตรวจคำตอบโดยไม่เปลี่ยน DOM/state |
| `public/assets/js/core/game-state.js` | สถานะ ข้อปัจจุบัน จำนวนสำเร็จ และเริ่มใหม่ |
| `public/assets/js/core/audio.js` | เล่น/หยุดเสียง ป้องกันเสียงซ้อน |
| `public/assets/js/core/feedback.js` | คำชม ข้อความลองใหม่ และเอฟเฟกต์สั้น |
| `public/assets/js/core/session.js` | เชื่อมระบบร่วมกับ adapter เกมและ controls |
| `public/assets/css/games.css` | เพิ่ม selected, dragging, target และ feedback states |
| `tests/interaction.php` และ `tests/router.php` | fixture ใต้ `/__tests__/interaction` อยู่นอก public |
| `docs/phase-2-checklist.md` | ผลตรวจรับและข้อจำกัด; เพิ่มวิธีทดสอบใน README |

ใช้ `controls.js` เดิมสำหรับปุ่มเสียง ฟังคำสั่ง เริ่มใหม่ progress, status และ summary ไม่สร้างชุดควบคุมซ้ำ

## 3. สัญญาข้อมูลกลาง

ใช้สี ID `red`, `yellow`, `blue`, `orange`, `green` ตรวจคำตอบด้วย ID ไม่อ่านสีจาก CSS

```js
// หนึ่งงานนับสำเร็จได้หนึ่งครั้ง
{
  id: 'task-1',
  instruction: 'นำสีแดงไปวางในช่องสีแดง',
  audioUrl: null,
  sources: [{ id: 'piece-red', colorId: 'red', label: 'สีแดง' }],
  targets: [{ id: 'slot-1', colorId: 'red', label: 'ช่องสีแดง' }],
  expected: { sourceColorId: 'red', targetId: 'slot-1' }
}

// ทั้งลากและแตะส่งรูปแบบเดียวกัน
{ taskId: 'task-1', sourceId: 'piece-red', targetId: 'slot-1' }
```

ก่อนเริ่มตรวจว่า ID ไม่ซ้ำ สีถูกต้อง expected อ้างถึง source/target ได้ และมีงานอย่างน้อยหนึ่งข้อ หากข้อมูลผิดให้หยุดเปิดเล่นและแสดงข้อความข้อผิดพลาดสั้น ๆ `audioUrl` ต้องผ่าน base path ของเว็บไซต์

## 4. API ของระบบร่วม

| API | ผลลัพธ์ |
| --- | --- |
| `mountInteraction(area, {onSubmit})` | คืน `cancel()`, `setEnabled(boolean)`, `destroy()` |
| `checkAnswer(task, attempt)` | คืน `correct`, `retry` หรือ `ignored` |
| `createGameState(tasks)` | ให้ snapshot และ `start()`, `submit()`, `advance()`, `restart()`, `destroy()` |
| `createAudio({enabled})` | คืน `play({url,text})`, `stop()`, `setEnabled()`, `destroy()` |
| `createFeedback({controls,area})` | คืน `show(result)`, `clear()`, `destroy()` |
| `mountSession(root, adapter)` | คืน `start()`, `restart()`, `destroy()` |

Adapter คือจุดเชื่อมกลไกเฉพาะเกม มี `tasks`, `renderReady(area,onStart)`, `renderTask(area,task)`, `applyCorrect(area,attempt)` และ `reset()` การติดหาง เคลื่อนกระต่าย หรือซ้อนไอศกรีมเป็นหน้าที่ adapter

DOM ของ source/target ใช้ `<button type="button">` พร้อม `data-source-id` หรือ `data-target-id` และ label ภาษาไทย ID ไม่ซ้ำในข้อเดียวกัน ชิ้นที่ใช้แล้วหรือช่องที่ยังไม่รับคำตอบต้อง disabled

## 5. การลากด้วย Pointer Events

1. `pointerdown` รับเมาส์ปุ่มซ้าย นิ้ว หรือปากกา บน source ที่เปิดใช้ รับครั้งละหนึ่ง `pointerId`
2. บันทึกตำแหน่งเริ่มและใช้ `setPointerCapture()` เริ่ม dragging เมื่อเคลื่อนอย่างน้อย 8 CSS px
3. `pointermove` ย้ายภาพสำเนาด้วย `transform` ไม่เปลี่ยน layout ต้นฉบับ สำเนาใช้ `aria-hidden` และ `pointer-events:none`
4. หา target ด้วย `document.elementFromPoint(clientX,clientY)` ตรวจว่าเปิดใช้และอยู่ใน area เดียวกัน ไม่ใช้ `event.target` ขณะ capture
5. `pointerup` บน target ส่งคำตอบครั้งเดียว หากนอก target ให้คืนชิ้นเดิม
6. ทุกทางออกล้างสำเนา capture และ CSS states

ยกเลิก gesture เมื่อเกิด `pointercancel`, `lostpointercapture`, Escape, resize หรือเปลี่ยนแท็บ โดยไม่ส่งคำตอบ ใช้ `touch-action:none` เฉพาะ source ส่วนอื่นเลื่อนได้ตามปกติ ไม่ใช้ HTML Drag and Drop เป็นกลไกหลัก

รับการวางด้วย hitbox จริงของ target ที่ขยายด้วย padding ได้ โดยไม่ให้พื้นที่เป้าหมายซ้อนกัน

## 6. การแตะและคีย์บอร์ด

- แตะ source เพื่อเลือก แล้วแตะ target เพื่อส่งคำตอบ
- แตะ source เดิมยกเลิก แตะ source อื่นเปลี่ยนตัวเลือก
- ใช้ native `click` รองรับการแตะ Enter และ Space
- กรณีไม่ถึงเกณฑ์ลากให้ click ทำงาน ไม่เลือกซ้ำใน `pointerup`
- ระงับเฉพาะ click ที่ตามหลัง drag เพื่อป้องกันคำตอบซ้ำ ไม่ปิด click ของการแตะถัดไป
- Escape ยกเลิกตัวเลือก; target ที่ยังไม่มี source แสดง “เลือกสีก่อนนะ” โดยไม่ตรวจคำตอบ
- source ที่เลือกใช้ `aria-pressed="true"` พร้อมเส้นขอบ/เครื่องหมาย ไม่พึ่งสีอย่างเดียว
- ปุ่มขั้นต่ำ 48×48 CSS px ชิ้นเกมหลักเป้าหมาย 64×64 ขึ้นไป ช่องว่างขั้นต่ำ 8px

## 7. การตรวจคำตอบ

ตรวจ task ปัจจุบัน source/target ที่มีอยู่และเปิดใช้ สี source ตรง expected, target ตรง expected และสี source ตรงสี target

| ผล | การทำงาน |
| --- | --- |
| `correct` | ล็อก input เพิ่ม completed หนึ่งครั้ง เรียก adapter และคำชม |
| `retry` | คืนชิ้น ล้างตัวเลือก ไม่เพิ่ม completed ให้ลองข้อเดิม |
| `ignored` | ไม่ทำอะไรเมื่อ ID เก่า/ไม่รู้จัก ข้อสำเร็จแล้ว หรือสถานะไม่รับคำตอบ |

ทุก attempt ผ่านตัวตรวจเดียวกัน ลองผิดได้ไม่จำกัด ไม่มีคะแนนติดลบหรือเกณฑ์ผ่าน

## 8. สถานะเกม

| สถานะ | การทำงาน |
| --- | --- |
| `ready` | คำสั่งและปุ่มเริ่ม ยังไม่รับคำตอบ |
| `playing` | รับคำตอบ ผิดอยู่ข้อเดิม ถูกไป feedback |
| `feedback` | ล็อก input แสดงคำชมประมาณ 600ms แล้วไปข้อถัดไป หรือ completed เมื่อครบ |
| `completed` | ปิด interaction ซ่อนพื้นที่เล่น แสดง summary เมื่อครบจริง |
| `destroyed` | ปิดทั้งหมด การเรียกภายหลังไม่มีผล |

`restart()` ยกเลิก pointer, selection, timer, เสียง และ feedback ก่อน reset adapter กลับ ready โดย completed เป็น 0 และซ่อน summary

ใช้ session token ป้องกัน callback จากข้อ/รอบเก่าทำงานหลัง restart การเพิ่ม completed อยู่ใน state แห่งเดียว และ `advance()` ทำงานเฉพาะ feedback

## 9. เสียงและคำชม

- เริ่มเสียงจากปุ่มเริ่ม ฟังคำสั่ง หรือ gesture ของผู้ใช้ ไม่ autoplay ตอนโหลด
- ใช้ไฟล์เสียงผ่าน HTMLAudioElement หากไม่มีไฟล์หรือเล่นไม่ได้ใช้ Speech Synthesis ภาษา `th-TH` เมื่อรองรับ หากยังเล่นไม่ได้เกมทำงานด้วยข้อความได้
- เสียงใหม่หยุดเสียงเดิม ไม่มีคิวสะสม; promise ต้องจบได้เมื่อเล่นครบ ยกเลิก ล้มเหลว หรือ timeout
- ปิดเสียงแล้วหยุดทันที เปิดเสียงแล้วไม่เล่นย้อนหลัง
- ใช้ `controls.soundEnabled` เป็นค่าเริ่มต้น ใช้ localStorage key เดิมผ่าน controls เท่านั้น
- ฟังคำสั่งซ้ำอ่านข้อปัจจุบัน ไม่เปลี่ยน progress หลัง completed ปิดปุ่มฟังคำสั่ง
- ข้อถัดไปไม่รอเสียงจบ ป้องกันเกมค้างจากเสียง และหยุดเสียงเก่าก่อนเล่นข้อใหม่
- คำชม “เยี่ยมมาก”/“เก่งมาก”; ข้อผิด “ลองดูสีอีกครั้งนะ” แสดงผ่าน `controls.setStatus()` ไม่แทรก HTML
- เอฟเฟกต์สั้น ไม่กะพริบ รองรับ `prefers-reduced-motion` โดยคงข้อความ/เครื่องหมาย
- ซ่อนแท็บแล้วหยุดเสียงและยกเลิก gesture กลับมาไม่ autoplay และคง completed

## 10. การเชื่อมส่วนควบคุมเดิม

Session เรียก `mountControls()` ครั้งเดียว เชื่อม `onReplay` กับคำสั่งปัจจุบัน `onRestart` กับการกลับ ready และ `onSoundChange` กับ audio

- ใช้ `setProgress(completed,total)` จากผลจริง และ `showSummary(true)` เมื่อ completed เท่านั้น
- ปุ่มเล่นอีกครั้งใช้ restart เดียวกับเครื่องมือเริ่มใหม่
- เปลี่ยนข้อแล้วล้าง selection/feedback ก่อน render หากใช้คีย์บอร์ดให้ focus source แรก
- ทำครบแล้ว focus หัวข้อสรุปครั้งเดียว ไม่ย้าย focus ทุกคำชม
- `destroy()` ถอด listener ยกเลิก timer/pointer และหยุดเสียง เรียกซ้ำได้
- `app.js` เชื่อม session เฉพาะเมื่อมี adapter จริง ไม่เปิด fixture ในหน้าเกม

## 11. ลำดับพัฒนาและตรวจรับ

1. ทำข้อมูล answer และ state
2. ทำ Pointer Events การแตะ และคีย์บอร์ด
3. ทำ audio และ feedback
4. ทำ session เชื่อม controls และ fixture งานสี 5 ข้อ
5. ทดสอบ บันทึกผล และเพิ่มวิธีเปิด fixture ใน README

ตรวจรับเมื่อ:

- [ ] ลากและแตะใช้ validator เดียวกัน ไม่ส่งคำตอบซ้ำ
- [ ] เมาส์ นิ้ว ปากกา Enter/Space และ Escape ทำงาน
- [ ] pointer ที่สองไม่แย่ง gesture ปล่อยนอกพื้นที่หรือยกเลิกแล้วไม่มีชิ้นค้าง
- [ ] ลองใหม่ไม่จำกัด แต่ละงานนับสำเร็จครั้งเดียว
- [ ] restart ระหว่างลาก feedback เสียง และ summary ไม่มี callback เก่ารบกวน
- [ ] mount/destroy ซ้ำไม่มี listener หรือ timer ตกค้าง
- [ ] เสียงไม่ซ้อน ปิดเสียงได้ และเสียง/storage ล้มเหลวแล้วเกมยังเล่นได้
- [ ] fixture ผ่าน 8 ขนาดหน้าจอตามระยะที่ 1 รวมข้อความ 200% และไม่มี horizontal overflow
- [ ] URL หลักและ `/game-online` โหลด modules/เสียงถูกต้อง ไม่มี console error หรือ asset 404
- [ ] fixture อยู่ใน tests นอก public หน้าเกมที่ยังไม่มีโมดูลคงสถานะระยะที่ 1
- [ ] รายงานแยกอุปกรณ์จริงจาก viewport จำลอง ระบุ iOS/iPadOS/Android และสิ่งที่ยังไม่ได้ทดสอบ

ส่งมอบโมดูลร่วม CSS states, fixture, คู่มือ และรายงานทดสอบ พร้อมเริ่มเกมต้นแบบในระยะที่ 3
