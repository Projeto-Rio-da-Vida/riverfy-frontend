import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';
import { MainLayoutComponent } from './core/layouts/main-layout/main-layout.component';

export const routes: Routes = [
  {
    path: 'login',
    redirectTo: 'authentication/signin',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    redirectTo: 'authentication',
    pathMatch: 'full'
  },
  {
    path: 'authentication',
    loadChildren: () =>
      import('./features/auth/routes/auth.routes').then((m) => m.AUTH_ROUTES)
  },
  {
    path: '',
    canActivate: [AuthGuard],
    canActivateChild: [AuthGuard, RoleGuard],
    component: MainLayoutComponent,
    children: [
      {
        path: 'user',
        canActivate: [RoleGuard],
        data: { roles: ['USER'] },
        loadChildren: () =>
          import('./features/user/routes/user.routes').then((m) => m.USER_ROUTES)
      },
      {
        path: 'admin',
        canActivate: [RoleGuard],
        data: { roles: ['ADMIN'] },
        loadChildren: () =>
          import('./features/admin/routes/admin.routes').then((m) => m.ADMIN_ROUTES)
      },
      {
        path: 'home',
        redirectTo: 'user/home',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        redirectTo: 'user/home',
        pathMatch: 'full'
      },
      {
        path: '',
        redirectTo: 'user/home',
        pathMatch: 'full'
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'user/home'
  }
];
