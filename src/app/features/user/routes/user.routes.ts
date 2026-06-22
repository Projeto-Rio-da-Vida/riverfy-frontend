import { Routes } from '@angular/router';
import { UserPlaceholderComponent } from '../pages/placeholder/user-placeholder.component';
import {EventsComponent} from '../pages/events/events.component';
import {NoticesComponent} from '../pages/notices/notices.component';
import {DevotionalsComponent} from '../pages/devotionals/devotionals.component';

export const USER_ROUTES: Routes = [
  {
    path: 'home',
    loadComponent: () =>
      import('../pages/home/home.component').then((m) => m.HomeComponent)
  },
  {
    path: 'events',
    component: EventsComponent
  },
  {
    path: 'notices',
    component: NoticesComponent
  },
  {
    path: 'devotional',
    component: DevotionalsComponent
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

