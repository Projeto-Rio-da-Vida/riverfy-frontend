import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AuthRoutingModule } from './auth-routing.module';
import { SigninComponent } from './pages/signin/signin.component';


@NgModule({
  imports: [
    CommonModule,
    AuthRoutingModule,
    SigninComponent
  ]
})
export class AuthModule { }
