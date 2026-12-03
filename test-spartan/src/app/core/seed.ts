import { AGENCIES, AuditEvent, CaseRecord, Priority, Status } from './models';
const titles = [
  'طلب اعتماد خطة عمل',
  'تجديد ترخيص منشأة',
  'تخصيص اعتمادات مالية',
  'مراجعة عقد توريد',
  'طلب صيانة مبنى خدمي',
  'تحديث بيانات موظف',
  'موافقة على مشروع تطوير',
  'طلب استكمال وثائق',
  'إحالة كتاب رسمي',
  'دراسة احتياجات المديرية',
  'تسوية مستحقات مالية',
  'طلب بيان خدمات',
];
const people = [
  'نور السمان',
  'سارة الأحمد',
  'أحمد الخطيب',
  'لينا الحسن',
  'عمر العلي',
  'ريم منصور',
  'خالد حمدان',
  'هدى صالح',
];
export function seedRecords(): CaseRecord[] {
  return Array.from({ length: 64 }, (_, i) => {
    const date = new Date(Date.UTC(2026, 11, 3 - Math.floor(i / 3), 9 + (i % 7)));
    return {
      id: `case-${i + 1}`,
      reference: `DW-2026-${String(1064 - i).padStart(4, '0')}`,
      title: titles[i % titles.length],
      applicant: people[i % people.length],
      email: `citizen${i + 1}@example.com`,
      agency: AGENCIES[i % AGENCIES.length],
      status: (
        ['new', 'review', 'approved', 'review', 'returned', 'approved', 'new', 'review'] as Status[]
      )[i % 8],
      priority: (['normal', 'urgent', 'normal', 'normal', 'critical'] as Priority[])[i % 5],
      dueDate: `2026-12-${String(5 + (i % 20)).padStart(2, '0')}`,
      confidential: i % 9 === 0,
      departments: i % 2 ? ['التدقيق', 'المتابعة'] : ['الأرشيف'],
      notes: 'بيانات توضيحية لتجربة سير المعاملة. جميع الأسماء والمعلومات تجريبية.',
      createdAt: date.toISOString(),
      updatedAt: date.toISOString(),
    };
  });
}
export function seedAudit(): AuditEvent[] {
  return [
    {
      id: 'a1',
      action: 'اعتماد معاملة',
      subject: 'DW-2026-1062',
      actor: 'سارة الأحمد',
      at: '2026-12-03T10:35:00Z',
    },
    {
      id: 'a2',
      action: 'إضافة معاملة',
      subject: 'DW-2026-1064',
      actor: 'نور السمان',
      at: '2026-12-03T09:18:00Z',
    },
    {
      id: 'a3',
      action: 'إعادة للاستكمال',
      subject: 'DW-2026-1060',
      actor: 'أحمد الخطيب',
      at: '2026-12-02T13:40:00Z',
    },
  ];
}
