import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  FormGroup,
  AbstractControl
} from '@angular/forms';
import {Router} from '@angular/router';
import {AuthService} from '../../../../core/services/auth.service';

@Component({
  selector: 'app-signin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './signin.component.html',
  styleUrls: ['./signin.component.css']
})
export class SigninComponent {

  private fb = inject(FormBuilder);

  hidePassword = true;
  loading = false;
  errorMessage = '';

  form: FormGroup = this.fb.group({

    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    password: [
      '',
      [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(50)
      ]
    ],

    remember: [false]
  });

  constructor(private router: Router,
              private authService: AuthService
  ) {
    this.form.valueChanges.subscribe(() => {
      if (this.errorMessage) {
        this.errorMessage = '';
      }
    });
  }

  goToSignup() {
    this.router.navigate(['authentication/signup']);
  }

  forgotPassword() {
    this.router.navigate(['authentication/password']);
  }

  togglePassword() {
    this.hidePassword = !this.hidePassword;
  }

  login() {

    if (this.loading) {
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const credentials = {
      email: this.form.value.email.trim(),
      password: this.form.value.password
    };

    this.authService.login(credentials).subscribe({

      next: (response) => {

        this.router.navigate([this.authService.getDefaultRoute()]);
        this.loading = false;
      },

      error: (error) => {

        console.error(error);

        this.errorMessage = 'Email ou senha inválidos';

        this.loading = false;
      }
    });
  }

  // GETTERS
  get email() {
    return this.form.get('email');
  }

  get password() {
    return this.form.get('password');
  }

  shouldShowError(controlName: 'email' | 'password'): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  getEmailErrorMessage(): string {
    const control = this.email;

    if (!this.shouldShowError('email') || !control) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Informe seu email.';
    }

    if (control.hasError('email')) {
      return 'Digite um email válido.';
    }

    return '';
  }

  getPasswordErrorMessage(): string {
    const control = this.password;

    if (!this.shouldShowError('password') || !control) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Informe sua senha.';
    }

    if (control.hasError('minlength')) {
      return `A senha deve ter pelo menos ${this.getRequiredLength(control, 'minlength')} caracteres.`;
    }

    if (control.hasError('maxlength')) {
      return `A senha deve ter no máximo ${this.getRequiredLength(control, 'maxlength')} caracteres.`;
    }

    return '';
  }

  private getRequiredLength(control: AbstractControl, errorName: 'minlength' | 'maxlength'): number {
    return control.getError(errorName)?.requiredLength ?? 0;
  }
}
