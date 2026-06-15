import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { CreateUserRequest, User } from '../../../../../core/services/users.service';

@Component({
  selector: 'app-create-user',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './create-user.component.html',
  styleUrls: ['./create-user.component.css']
})
export class CreateUserComponent {
  private readonly formBuilder = inject(FormBuilder);

  @Input() saving = false;

  @Output() close = new EventEmitter<void>();

  @Output() save = new EventEmitter<CreateUserRequest>();

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    role: ['USER' as User['role'], [Validators.required]],
    status: ['ACTIVE' as User['status'], [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  submit(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    this.save.emit({
      name: value.name.trim(),
      email: value.email.trim(),
      role: value.role,
      status: value.status,
      password: value.password
    });
  }

  closeDialog(): void {

    if (this.saving) {
      return;
    }

    this.close.emit();
  }

  hasError(field: keyof typeof this.form.controls): boolean {

    const control = this.form.controls[field];

    return control.invalid && (control.dirty || control.touched);
  }

  getInitials(): string {

    const name = this.form.controls.name.value.trim();

    if (!name) {
      return '+';
    }

    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((namePart) => namePart[0]?.toUpperCase())
      .join('');
  }
}
