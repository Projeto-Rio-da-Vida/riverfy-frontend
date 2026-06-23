import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { UpdateUserRequest, User } from '../../../../../core/services/users.service';
import { Category } from '../../../../../core/services/categories.service';

@Component({
  selector: 'app-edit-user',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './edit-user.component.html',
  styleUrls: ['./edit-user.component.css']
})
export class EditUserComponent implements OnChanges {

  private readonly formBuilder = inject(FormBuilder);

  @Input({ required: true }) user!: User;
  @Input() saving = false;
  @Input() categories: Category[] = [];

  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<UpdateUserRequest>();

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    role: ['USER' as User['role'], [Validators.required]],
    categoryIds: [[] as number[]]
  });

  ngOnChanges(changes: SimpleChanges): void {

    if (changes['user'] && this.user) {
      this.form.reset({
        name: this.user.name,
        email: this.user.email,
        role: this.user.role,
        categoryIds: this.getUserCategoryIds()
      });
    }
  }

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
      categoryIds: value.categoryIds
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

  getInitials(): string {

    return this.form.controls.name.value
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((namePart) => namePart[0]?.toUpperCase())
      .join('');
  }

  closeDialog(): void {

    if (this.saving) {
      return;
    }

    this.close.emit();
  }

  hasError(
    field: keyof typeof this.form.controls
  ): boolean {

    const control = this.form.controls[field];

    return control.invalid && (control.dirty || control.touched);
  }

  private getUserCategoryIds(): number[] {

    if (!Array.isArray(this.user.categories)) {
      return [];
    }

    return this.user.categories
      .map((category) => category.id)
      .filter((id): id is number => Number.isFinite(Number(id)));
  }
}
