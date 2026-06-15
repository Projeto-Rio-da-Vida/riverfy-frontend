import { Routes } from '@angular/router';
import { AdminPlaceholderComponent } from '../pages/placeholder/admin-placeholder.component';
import {RegisteredUsersComponent} from '../pages/users/registered-users.component';
import {EventsComponent} from '../pages/events/events.component';
import { NoticesComponent } from '../pages/notices/notices.component';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'dashboard',
    loadComponent: () =>
      import('../pages/dashboard/admin-dashboard.component').then((m) => m.AdminDashboardComponent)
  },
  {
    path: 'users',
    component: RegisteredUsersComponent
  },
  {
    path: 'events',
    component: EventsComponent
  },
  {
    path: 'notice',
    component: NoticesComponent
  },
  {
    path: 'devocional',
    component: AdminPlaceholderComponent
  },
  {
    path: 'category',
    component: AdminPlaceholderComponent
  },
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  }
];
