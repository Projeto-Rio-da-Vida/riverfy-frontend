import { Routes } from '@angular/router';
import { AdminPlaceholderComponent } from '../pages/placeholder/admin-placeholder.component';
import {RegisteredUsersComponent} from '../pages/users/registered-users.component';
import {EventsComponent} from '../pages/events/events.component';
import { NoticesComponent } from '../pages/notices/notices.component';
import { DevotionalsComponent } from '../pages/devotionals/devotionals.component';
import { DevotionalFormPageComponent } from '../pages/devotionals/devotional-form-page/devotional-form-page.component';
import { DevotionalDetailComponent } from '../pages/devotionals/devotional-detail/devotional-detail.component';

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
    path: 'devotionals',
    component: DevotionalsComponent
  },
  {
    path: 'devotionals/new',
    component: DevotionalFormPageComponent
  },
  {
    path: 'devotionals/:id/edit',
    component: DevotionalFormPageComponent
  },
  {
    path: 'devotionals/:id',
    component: DevotionalDetailComponent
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
