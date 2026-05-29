import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  {
    path: 'signin',
    loadComponent: () =>
      import('../pages/signin/signin.component').then((m) => m.SigninComponent)
  },
  {
    path: 'signup',
    loadComponent: () =>
      import('../pages/signup/signup.component').then((m) => m.SignupComponent)
  },
  {
    path: 'password',
    loadComponent: () =>
      import('../pages/forgot-password/forgot-password.component').then((m) => m.ForgotPasswordComponent)
  },
  {
    path: '',
    redirectTo: 'signin',
    pathMatch: 'full'
  }
];

