# Real-Time Synchronization Flow

## ภาพรวม

```
Patient (browser)           Supabase DB            Staff (browser)
     |                           |                       |
     |── INSERT session ────────>|                       |
     |── UPDATE form_data ──────>|── postgres_changes ──>|
     |── UPDATE status=submit ──>|── postgres_changes ──>|
     |  (ปิดหน้า)                  |                       |
     |── DELETE session ─────────>|── postgres_changes ──>| (การ์ดหาย)
```

---

## ฝั่ง Patient (`useRealtimeSync`)

| เหตุการณ์ | สิ่งที่เกิดขึ้น |
|---|---|
| เปิดหน้า | `INSERT` row ใหม่ใน `sessions` (status: `filling`) |
| กรอกฟอร์ม | `UPDATE form_data` + `last_updated` (deduped — ส่งเมื่อข้อมูลเปลี่ยนจริง) |
| กด Submit | `UPDATE status = submitted` |
| ปิดหน้า (ไม่ submit) | `DELETE` row ถ้า status ไม่ใช่ `submitted` |

---

## ฝั่ง Staff (`useStaffSessions`)

| เหตุการณ์ | สิ่งที่เกิดขึ้น |
|---|---|
| เปิดหน้า | `SELECT *` ดึง sessions ทั้งหมดมาแสดง |
| มี INSERT ใหม่ | `postgres_changes` ส่งมา -> เพิ่มการ์ดใหม่ |
| มี UPDATE | `postgres_changes` ส่งมา -> อัปเดตการ์ดทันที |
| มี DELETE | `postgres_changes` ส่งมา -> ลบการ์ดออก |
| ทุก 5 วินาที | ตรวจ `last_updated` -> ถ้าเกิน 30s -> สถานะ `Inactive` (client-side) |
| ทุก 5 วินาที | ถ้า `Inactive` นานกว่า 10 นาที -> ลบ row จาก Supabase + ลบการ์ดออก |

---

## สถานะของ Session

```
filling ──(หยุดกรอก 30s)──> idle (Inactive) ──(ครบ 10 นาที)──> ถูกลบ
filling ──(กด Submit)──────> submitted (ถาวร ไม่ถูกลบ)
filling ──(ปิดหน้า)────────> ถูกลบทันที
```

---

## Supabase Table Schema

```sql
create table if not exists sessions (
  session_id  text        primary key,
  status      text        not null default 'filling',
  form_data   jsonb       not null default '{}',
  started_at  timestamptz not null default now(),
  last_updated timestamptz not null default now()
);
```

---

## ไฟล์ที่เกี่ยวข้อง

| ไฟล์ | หน้าที่ |
|---|---|
| `src/lib/supabase.ts` | Supabase client (ใช้ env vars) |
| `src/hooks/useRealtimeSync.ts` | Patient: INSERT / UPDATE / DELETE |
| `src/hooks/useStaffSessions.ts` | Staff: fetch + subscribe realtime + idle/delete timer |
| `src/modules/staff/interface/session.ts` | TypeScript types (`PatientSession`, `SessionStatus`) |

---

## Real-Time Flow

ดูรายละเอียดได้ที่ [docs/realtime-flow.md](docs/realtime-flow.md)

```
Patient ──INSERT──> Supabase ──postgres_changes──> Staff (การ์ดใหม่)
Patient ──UPDATE──> Supabase ──postgres_changes──> Staff (อัปเดตทันที)
Patient ──DELETE──> Supabase ──postgres_changes──> Staff (การ์ดหาย)
```

### Session Status

```
filling ──(หยุดกรอก 30s)──> idle ──(ครบ 10 นาที)──> ถูกลบ
filling ──(กด Submit)──────> submitted (ถาวร)
filling ──(ปิดหน้า)────────> ถูกลบทันที
```

---
