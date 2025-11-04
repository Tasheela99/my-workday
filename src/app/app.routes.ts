import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/signin', pathMatch: 'full' },
  {
    path: 'signup',
    loadComponent: () => import('./auth/signup/signup').then(m => m.Signup)
  },
  {
    path: 'signin',
    loadComponent: () => import('./auth/signin/signin').then(m => m.Signin)
  },
  {
    path: 'tasks',
    loadComponent: () => import('./tasks/task-list/task-list').then(m => m.TaskList),
    canActivate: [authGuard]
  },
  { path: '**', redirectTo: '/signin' }
];
