## โครงสร้างโปรเจกต์

```
src/
├── app/                    # Next.js App Router pages
├── components/ui/          # Shared UI components (FormField, DatePickerField)
├── hooks/
│   ├── useRealtimeSync.ts  # Patient: sync ข้อมูลไปยัง Supabase
│   └── useStaffSessions.ts # Staff: subscribe ข้อมูล realtime จาก Supabase
├── lib/
│   └── supabase.ts         # Supabase client
├── modules/
│   ├── patient/            # Patient form page + schema + constants
│   └── staff/              # Staff dashboard + CardStaff component
└── types/
docs/
└── realtime-flow.md        # อธิบาย Real-Time flow
```

---