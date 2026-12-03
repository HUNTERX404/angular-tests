import { Routes } from '@angular/router';
import { authGuard, pendingChangesGuard } from './core/auth';
export const routes: Routes = [
  {
    path: 'login',
    title: 'تسجيل الدخول · ديوان',
    loadComponent: () => import('./features/login').then((m) => m.LoginPage),
  },
  {
    path: 'guide',
    title: 'دليل المطور · ديوان',
    loadComponent: () => import('./features/guide').then((m) => m.GuidePage),
  },
  {
    path: 'lab',
    title: 'مختبر Signal Forms · ديوان',
    loadComponent: () => import('./features/lab').then((m) => m.LabPage),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./features/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'نظرة عامة · ديوان',
        loadComponent: () => import('./features/dashboard').then((m) => m.DashboardPage),
      },
      {
        path: 'transactions',
        title: 'سجل المعاملات · ديوان',
        loadComponent: () => import('./features/transactions').then((m) => m.TransactionsPage),
      },
      {
        path: 'transactions/new',
        title: 'معاملة جديدة · ديوان',
        canDeactivate: [pendingChangesGuard],
        loadComponent: () => import('./features/editor').then((m) => m.EditorPage),
      },
      {
        path: 'transactions/:id/edit',
        title: 'تعديل المعاملة · ديوان',
        canDeactivate: [pendingChangesGuard],
        loadComponent: () => import('./features/editor').then((m) => m.EditorPage),
      },
      {
        path: 'activity',
        title: 'سجل النشاط · ديوان',
        loadComponent: () => import('./features/activity').then((m) => m.ActivityPage),
      },
      {
        path: 'settings',
        title: 'إعدادات الجهة · ديوان',
        loadComponent: () => import('./features/settings').then((m) => m.SettingsPage),
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
