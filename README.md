# Agnos Health — Patient Intake System

ระบบรับข้อมูลผู้ป่วยแบบ Real-Time สำหรับ Agnos Health  
ผู้ป่วยกรอกฟอร์มที่หน้า `/patient` และเจ้าหน้าที่ดูข้อมูลสดได้ที่หน้า `/staff`

---

## Tech Stack

| | |
|---|---|
| Framework | Next.js 16.2.1 (App Router, Turbopack) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Realtime | Supabase (Postgres CDC) |
| Form | react-hook-form + zod |
| Date Picker | react-datepicker |
| Icons | Font Awesome |

---

## หน้าที่มีในระบบ

| Path | คำอธิบาย |
|---|---|
| `/patient` | ฟอร์มกรอกข้อมูลผู้ป่วย (ชื่อ, วันเกิด, เบอร์โทร, ฯลฯ) |
| `/staff` | Dashboard สำหรับเจ้าหน้าที่ ดูข้อมูลผู้ป่วย real-time |

---

## วิธีรัน

### 1. ติดตั้ง dependencies

```bash
npm install
```

### 2. ตั้งค่า environment variables

สร้างไฟล์ `.env.local` ที่ root ของโปรเจกต์:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=sb_publishable_xxxx
```

### 3. ตั้งค่า Supabase

ไปที่ **Supabase Dashboard -> SQL Editor** แล้วรัน:

```sql
create table if not exists sessions (
  session_id   text        primary key,
  status       text        not null default 'filling',
  form_data    jsonb       not null default '{}',
  started_at   timestamptz not null default now(),
  last_updated timestamptz not null default now()
);

alter publication supabase_realtime add table sessions;

alter table sessions enable row level security;
create policy "Allow all operations" on sessions for all using (true) with check (true);
```

### 4. รัน development server

```bash
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000)

---


## Deploy บน Vercel

1. Push โค้ดขึ้น GitHub
2. Import project ใน [Vercel Dashboard](https://vercel.com)
3. เพิ่ม Environment Variables ใน Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`
4. Deploy — ไม่ต้องตั้งค่าอะไรเพิ่ม

