import { Routes } from '@angular/router';
import { UserPlaceholderComponent } from '../pages/placeholder/user-placeholder.component';

export const USER_ROUTES: Routes = [
  {
    path: 'home',
    loadComponent: () =>
      import('../pages/home/home.component').then((m) => m.HomeComponent)
  },
  {
    path: 'events',
    component: UserPlaceholderComponent
  },
  {
    path: 'notices',
    component: UserPlaceholderComponent
  },
  {
    path: 'devotional',
    component: UserPlaceholderComponent
  },
  {
    path: 'bible',
    component: UserPlaceholderComponent
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  }
];

