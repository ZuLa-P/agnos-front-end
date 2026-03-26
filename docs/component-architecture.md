# Component Architecture

อธิบาย components หลักและหน้าที่ของแต่ละตัวในระบบ Agnos Health Patient Intake

---

## ภาพรวม

```
src/
├── app/                        # Route entry points (thin wrappers)
│   ├── (main)/patient/page.tsx
│   ├── (main)/staff/page.tsx
│   └── (main)/home/page.tsx
├── components/ui/              # Shared reusable UI
│   ├── FormField.tsx
│   └── DatePickerField.tsx
├── modules/
│   ├── patient/                # Patient feature
│   │   ├── components/PatientPage.tsx
│   │   ├── schema/patientSchema.tsx
│   │   └── constants/patient.option.ts
│   └── staff/                  # Staff feature
│       ├── StaffPage.tsx
│       ├── components/modal/cardStaff.tsx
│       ├── constants/staff.option.ts
│       └── interface/session.ts
├── hooks/
│   ├── useRealtimeSync.ts
│   └── useStaffSessions.ts
└── lib/
    └── supabase.ts
```

---

## Pages (app/ route group)

### `(main)/patient/page.tsx`
- **หน้าที่:** Route entry สำหรับผู้ป่วย
- **ทำอะไร:** Import และ render `<PatientPage />`
- **Path:** `/patient`

### `(main)/staff/page.tsx`
- **หน้าที่:** Route entry สำหรับเจ้าหน้าที่
- **ทำอะไร:** Import และ render `<StaffPage />`
- **Path:** `/staff`

---

## Feature Modules

### `PatientPage` — `src/modules/patient/components/PatientPage.tsx`

**หน้าที่:** หน้าฟอร์มกรอกข้อมูลผู้ป่วย

**รับผิดชอบ:**
- สร้าง `session_id` unique ตอน mount (ใช้ `useRef` ให้ stable)
- จัดการ form ด้วย `react-hook-form` + `zodResolver`
- ส่งข้อมูล realtime ไปยัง Supabase ทุกครั้งที่ form เปลี่ยน (`useEffect` + `pushUpdate`)
- Submit ข้อมูลสุดท้าย + เปลี่ยน status เป็น `submitted`
- แสดง UI success หลัง submit

**Dependencies:**
```
useRealtimeSync  : sync ข้อมูล
FormField        : input fields
DatePickerField  : date of birth
patientSchema    : zod validation
```

---

### `StaffPage` — `src/modules/staff/StaffPage.tsx`

**หน้าที่:** Dashboard แสดงข้อมูลผู้ป่วยแบบ real-time

**รับผิดชอบ:**
- Subscribe ข้อมูล sessions จาก Supabase (ผ่าน `useStaffSessions`)
- แสดง summary cards: Active / Submitted / Idle
- Render `<CardStaff />` สำหรับแต่ละ session
- แสดงสถานะ Live / Connecting

**Dependencies:**
```
useStaffSessions  : realtime session data
CardStaff         : แสดงข้อมูลแต่ละ session
```

---

### `CardStaff` — `src/modules/staff/components/modal/cardStaff.tsx`

**หน้าที่:** การ์ดแสดงข้อมูลผู้ป่วยแต่ละราย

**รับผิดชอบ:**
- แสดงชื่อ, initials avatar, session number, สถานะ
- แสดง "started X ago" / "Updated X ago"
- แสดงข้อมูล form ทุก field จัดเป็น sections (Personal / Contact / Emergency)
- Format วันเกิดเป็น `dd/mm/yy`
- ซ่อน "started ago" เมื่อ submitted

---

## Shared UI Components

### `FormField` — `src/components/ui/FormField.tsx`

**หน้าที่:** Reusable form field รองรับ input / select / textarea

---

### `DatePickerField` — `src/components/ui/DatePickerField.tsx`

**หน้าที่:** Custom date picker แทน `<input type="date">` ของ browser

---

## Hooks

### `useRealtimeSync` — `src/hooks/useRealtimeSync.ts`

**ใช้ใน:** `PatientPage`

**หน้าที่:** จัดการ lifecycle ของ session ฝั่ง patient กับ Supabase

| method | หน้าที่ |
|---|---|
| (mount) | `INSERT` row ใหม่ใน `sessions` |
| `pushUpdate(formData)` | `UPDATE` form_data (deduped — skip ถ้าข้อมูลเหมือนเดิม) |
| `markSubmitted(data)` | `UPDATE` status = `submitted` (ถาวร) |
| (unmount / beforeunload) | `DELETE` ถ้า status ไม่ใช่ `submitted` |

---

### `useStaffSessions` — `src/hooks/useStaffSessions.ts`

**ใช้ใน:** `StaffPage`

**หน้าที่:** Subscribe ข้อมูล sessions จาก Supabase แบบ realtime

**ลำดับการทำงาน:**
1. Fetch sessions ทั้งหมด (`SELECT *`)
2. Subscribe `postgres_changes` (INSERT / UPDATE / DELETE)
3. ทุก 5s — คำนวณ idle status (client-side) และลบ session ที่ inactive นานกว่า 10 นาที

---

## Validation Schema

### `patientSchema` — `src/modules/patient/schema/patientSchema.tsx`

ใช้ `zod` validate ข้อมูลฟอร์มผู้ป่วย fields หลัก:

| Field | Rule |
|---|---|
| `first_name` | required |
| `last_name` | required |
| `date_of_birth` | required, format `YYYY-MM-DD` |
| `gender` | `"male"` หรือ `"female"` |
| `phone` | Thai phone format (02/06/08/09/66) |
| `email` | email format (optional) |
| `nationality` | required |
