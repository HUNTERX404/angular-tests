export type Status = 'new' | 'review' | 'approved' | 'returned';
export type Priority = 'normal' | 'urgent' | 'critical';
export type Role = 'admin' | 'staff';
export interface User {
  name: string;
  email: string;
  role: Role;
}
export interface RecordDraft {
  reference: string;
  title: string;
  applicant: string;
  email: string;
  agency: string;
  status: Status;
  priority: Priority;
  dueDate: string;
  confidential: boolean;
  departments: string[];
  notes: string;
}
export interface CaseRecord extends RecordDraft {
  id: string;
  createdAt: string;
  updatedAt: string;
}
export interface AuditEvent {
  id: string;
  action: string;
  subject: string;
  actor: string;
  at: string;
}
export interface Query {
  search: string;
  status: string;
  agency: string;
  sort: string;
  direction: 'asc' | 'desc';
  page: number;
  size: number;
}
export interface PageResult {
  items: CaseRecord[];
  total: number;
}
export const STATUS_LABELS: Record<Status, string> = {
  new: 'جديدة',
  review: 'قيد المراجعة',
  approved: 'معتمدة',
  returned: 'معادة للاستكمال',
};
export const PRIORITY_LABELS: Record<Priority, string> = {
  normal: 'عادية',
  urgent: 'عاجلة',
  critical: 'عاجلة جدًا',
};
export const AGENCIES = [
  'وزارة الإدارة المحلية',
  'وزارة المالية',
  'وزارة التربية',
  'وزارة الصحة',
  'وزارة النقل',
  'محافظة دمشق',
  'محافظة ريف دمشق',
  'مديرية الخدمات',
  'مديرية الموارد البشرية',
  'هيئة التخطيط',
  'مديرية الشؤون القانونية',
  'المؤسسة العامة للمياه',
];
export const DEPARTMENTS = ['التدقيق', 'الشؤون القانونية', 'الأرشيف', 'المتابعة'];
export const EMPTY_DRAFT: RecordDraft = {
  reference: '',
  title: '',
  applicant: '',
  email: '',
  agency: '',
  status: 'new',
  priority: 'normal',
  dueDate: '',
  confidential: false,
  departments: [],
  notes: '',
};
export const DEFAULT_QUERY: Query = {
  search: '',
  status: '',
  agency: '',
  sort: 'createdAt',
  direction: 'desc',
  page: 0,
  size: 8,
};
