# LINE Bot Render Starter

โปรเจคนี้เป็นตัวเริ่มต้นสำหรับเอา LINE Bot เข้ากลุ่ม แล้ว deploy ขึ้น Render ผ่าน GitHub ได้ทันที

## ฟีเจอร์
- รับข้อความจาก LINE ผ่าน Webhook
- ตรวจสอบ `x-line-signature`
- ตอบกลับข้อความด้วย `replyToken`
- พร้อม deploy ขึ้น Render
- มีคำสั่งทดสอบพื้นฐาน:
  - `/help`
  - `/ping`
  - `/id`

## โครงสร้างไฟล์
```text
line-bot-render-starter/
├─ server.js
├─ package.json
├─ .env.example
├─ .gitignore
├─ render.yaml
└─ README.md
```

## สิ่งที่ต้องมี
- LINE Messaging API Channel
- Channel Secret
- Channel Access Token
- GitHub account
- Render account

## 1) รันในเครื่องก่อน
ติดตั้ง dependencies:

```bash
npm install
```

คัดลอกไฟล์ `.env.example` เป็น `.env`

```bash
cp .env.example .env
```

ใส่ค่าจริงลงใน `.env`

```env
LINE_CHANNEL_SECRET=your_real_secret
LINE_CHANNEL_ACCESS_TOKEN=your_real_access_token
PORT=3000
```

รันโปรเจค:

```bash
npm start
```

ทดสอบเปิด:
- `http://localhost:3000/`
- `http://localhost:3000/health`

## 2) อัปขึ้น GitHub
สร้าง repo ใหม่บน GitHub แล้วรัน:

```bash
git init
git add .
git commit -m "Initial LINE bot starter"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/line-bot-render-starter.git
git push -u origin main
```

## 3) Deploy บน Render
### วิธีใช้ Blueprint จาก `render.yaml`
1. เข้า Render
2. กด **New +**
3. เลือก **Blueprint**
4. เลือก repo นี้จาก GitHub
5. ตั้งค่า environment variables:
   - `LINE_CHANNEL_SECRET`
   - `LINE_CHANNEL_ACCESS_TOKEN`
6. กด deploy

เมื่อ deploy สำเร็จ จะได้ URL ประมาณนี้:

```text
https://line-bot-render-starter.onrender.com
```

Webhook URL ที่ต้องใส่ใน LINE:

```text
https://line-bot-render-starter.onrender.com/webhook
```

## 4) ตั้งค่าใน LINE Developers
ไปที่ Messaging API แล้วทำดังนี้:
- เปิด **Use webhook**
- วาง Webhook URL
- กด **Verify**

## 5) ทดสอบในกลุ่ม
พิมพ์ข้อความเหล่านี้ในกลุ่ม:
- `/ping`
- `/help`
- `/id`
- หรือพิมพ์ข้อความธรรมดา

## ตัวอย่างการตอบกลับ
- `/ping` → `pong ✅`
- `/help` → รายการคำสั่ง
- `/id` → แสดง `source`, `groupId`, `userId`

## ขั้นต่อไป
เมื่อ webhook ใช้งานได้แล้ว คุณสามารถเปลี่ยนส่วน `buildReplyText()` ให้เรียก AI ต่อได้ เช่น:
- ตอบคำถามงานก่อสร้าง
- สรุปรายการวัสดุ
- ทำแผนงาน
- จำบริบทของแต่ละกลุ่ม

## หมายเหตุ
- Render free plan เหมาะกับทดสอบและโปรเจคส่วนตัว
- ตอนนี้ระบบใช้ข้อความ text เป็นหลัก
- ถ้าจะใช้งานจริง ควรเพิ่ม logging, rate limiting และ logic แยกคำสั่งให้ชัดขึ้น
