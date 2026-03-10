import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/tasks', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./auth/login/login').then(m => m.LoginComponent) },
  {
    path: 'tasks',
    canActivate: [authGuard],
    children: [
      { path: '', loadComponent: () => import('./task-list/task-list').then(m => m.TaskListComponent) },
      { path: 'new', loadComponent: () => import('./task-form/task-form').then(m => m.TaskFormComponent) },
      { path: 'edit/:id', loadComponent: () => import('./task-form/task-form').then(m => m.TaskFormComponent) }
    ]
  },
  { path: '**', redirectTo: '/tasks' }
];
