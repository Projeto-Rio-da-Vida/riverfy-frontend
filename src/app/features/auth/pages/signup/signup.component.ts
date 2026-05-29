import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators} from '@angular/forms';
import {Router} from '@angular/router';
import {AuthService} from '../../../../core/services/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-signup',
  standalone: true,
  templateUrl: './signup.component.html',
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  hidePassword = true;
  loading = false;
  errorMessage = '';
  successMessage = '';
  form!: FormGroup;

  constructor(private fb: FormBuilder,
              private router: Router,
              private authService: AuthService
  ) {}

  ngOnInit() {

    this.form = this.fb.group({
      name: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(80)
      ]],
      email: ['', [
        Validators.required,
        Validators.email
      ]],
      password: ['', [
        Validators.required,
        Validators.minLength(6),
        Validators.maxLength(50)
      ]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordsMatchValidator
    });
  }

  togglePassword() {
    this.hidePassword = !this.hidePassword;
  }

  signup() {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, email, password, confirmPassword } = this.form.value;

    if (password !== confirmPassword) {
      this.form.get('confirmPassword')?.markAsTouched();

      Swal.fire({
        icon: 'error',
        title: 'Erro',
        text: 'As senhas não coincidem'
      });

      return;
    }

    const payload = {
      name: name.trim(),
      email: email.trim(),
      password,
      role: "USER"
    };

    this.loading = true;

    Swal.fire({
      title: 'Criando usuário...',
      text: 'Aguarde...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    this.authService.register(payload).subscribe({

      next: (response: any) => {
        this.loading = false;

        Swal.fire({
          icon: 'success',
          title: 'Sucesso!',
          text: response
        }).then(() => {

          this.router.navigate(['/login']);

        });
      },

      error: (error) => {
        this.loading = false;

        Swal.fire({
          icon: 'error',
          title: 'Erro',
          text: error.error
        });
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }

  shouldShowError(controlName: 'name' | 'email' | 'password' | 'confirmPassword'): boolean {
    const control = this.form.get(controlName);

    if (!control || !(control.dirty || control.touched)) {
      return false;
    }

    return control.invalid || (controlName === 'confirmPassword' && this.form.hasError('passwordMismatch'));
  }

  getNameErrorMessage(): string {
    const control = this.form.get('name');

    if (!this.shouldShowError('name') || !control) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Informe seu nome.';
    }

    if (control.hasError('minlength')) {
      return `O nome deve ter pelo menos ${this.getRequiredLength(control, 'minlength')} caracteres.`;
    }

    if (control.hasError('maxlength')) {
      return `O nome deve ter no máximo ${this.getRequiredLength(control, 'maxlength')} caracteres.`;
    }

    return '';
  }

  getEmailErrorMessage(): string {
    const control = this.form.get('email');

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
    const control = this.form.get('password');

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

  getConfirmPasswordErrorMessage(): string {
    const control = this.form.get('confirmPassword');

    if (!this.shouldShowError('confirmPassword') || !control) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Confirme sua senha.';
    }

    if (this.form.hasError('passwordMismatch')) {
      return 'As senhas não coincidem.';
    }

    return '';
  }

  private passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;

    if (!password || !confirmPassword || password === confirmPassword) {
      return null;
    }

    return { passwordMismatch: true };
  }

  private getRequiredLength(control: AbstractControl, errorName: 'minlength' | 'maxlength'): number {
    return control.getError(errorName)?.requiredLength ?? 0;
  }
}
