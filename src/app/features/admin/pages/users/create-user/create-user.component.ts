import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { CreateUserRequest, User } from '../../../../../core/services/users.service';
import { Category } from '../../../../../core/services/categories.service';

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
  @Input() categories: Category[] = [];

  @Output() close = new EventEmitter<void>();

  @Output() save = new EventEmitter<CreateUserRequest>();

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    role: ['USER' as User['role'], [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    categoryIds: [[] as number[]]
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
      password: value.password,
      categories: value.categoryIds.map((id) => ({ id }))
    });
  }

  toggleCategory(
    categoryId: number,
    checked: boolean
  ): void {

    const currentIds = this.form.controls.categoryIds.value;
    const nextIds = checked
      ? Array.from(new Set([...currentIds, categoryId]))
      : currentIds.filter((id) => id !== categoryId);

    this.form.controls.categoryIds.setValue(nextIds);
    this.form.controls.categoryIds.markAsDirty();
  }

  isCategorySelected(categoryId: number): boolean {

    return this.form.controls.categoryIds.value.includes(categoryId);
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
