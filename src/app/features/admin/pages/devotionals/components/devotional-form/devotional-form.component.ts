import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';

import {
  Devotional,
  DevotionalPayload,
  DevotionalStatus
} from '../../../../../../core/services/devotional.service';

@Component({
  selector: 'app-devotional-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './devotional-form.component.html',
  styleUrls: ['./devotional-form.component.css']
})
export class DevotionalFormComponent implements OnChanges {

  private readonly formBuilder = inject(FormBuilder);

  @Input() devotional: Devotional | null = null;
  @Input() saving = false;

  @Output() formSubmit = new EventEmitter<DevotionalPayload>();
  @Output() cancel = new EventEmitter<void>();

  readonly statusLabels: Record<DevotionalStatus, string> = {
    DRAFT: 'Rascunho',
    PUBLISHED: 'Publicado',
    ARCHIVED: 'Arquivado'
  };

  readonly form = this.formBuilder.nonNullable.group({
    title: ['', [Validators.required]],
    status: ['DRAFT' as DevotionalStatus, [Validators.required]],
    pages: this.formBuilder.array<FormGroup>([], [this.pagesRequiredValidator, this.uniquePageNumberValidator])
  });

  get pages(): FormArray<FormGroup> {

    return this.form.controls.pages;
  }

  ngOnChanges(changes: SimpleChanges): void {

    if (changes['devotional']) {
      this.resetForm();
    }
  }

  submit(): void {

    this.pages.updateValueAndValidity();

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.formSubmit.emit(this.buildPayload());
  }

  addPage(): void {

    this.pages.push(this.createPageGroup({
      pageNumber: this.getNextPageNumber(),
      title: '',
      text: ''
    }));
    this.pages.updateValueAndValidity();
  }

  removePage(index: number): void {

    this.pages.removeAt(index);
    this.pages.updateValueAndValidity();
  }

  movePageUp(index: number): void {

    if (index <= 0) {
      return;
    }

    this.movePage(index, index - 1);
  }

  movePageDown(index: number): void {

    if (index >= this.pages.length - 1) {
      return;
    }

    this.movePage(index, index + 1);
  }

  hasError(control: AbstractControl | null): boolean {

    return !!control && control.invalid && (control.dirty || control.touched);
  }

  hasPageError(index: number, field: string): boolean {

    return this.hasError(this.pages.at(index).get(field));
  }

  getPageNumberDuplicate(index: number): boolean {

    const control = this.pages.at(index).get('pageNumber');

    return !!control?.value && !!this.pages.errors?.['duplicatePageNumber'] && (control.dirty || control.touched || this.pages.touched);
  }

  trackByIndex(index: number): number {

    return index;
  }

  private resetForm(): void {

    this.pages.clear();

    const orderedPages = [...(this.devotional?.pages ?? [])]
      .sort((firstPage, secondPage) => firstPage.pageNumber - secondPage.pageNumber);

    if (orderedPages.length > 0) {
      orderedPages.forEach((page) => this.pages.push(this.createPageGroup(page)));
    } else {
      this.addPage();
    }

    this.form.controls.title.setValue(this.devotional?.title ?? '');
    this.form.controls.status.setValue(this.devotional?.status ?? 'DRAFT');
    this.form.markAsPristine();
    this.form.markAsUntouched();
    this.pages.updateValueAndValidity();
  }

  private createPageGroup(page: {
    id?: number;
    title?: string;
    text: string;
    pageNumber: number;
  }): FormGroup {

    return this.formBuilder.nonNullable.group({
      id: [page.id],
      pageNumber: [page.pageNumber, [Validators.required, Validators.min(1)]],
      title: [page.title ?? ''],
      text: [page.text ?? '', [Validators.required]]
    });
  }

  private movePage(fromIndex: number, toIndex: number): void {

    const page = this.pages.at(fromIndex);

    this.pages.removeAt(fromIndex);
    this.pages.insert(toIndex, page);
    this.pages.updateValueAndValidity();
  }

  private buildPayload(): DevotionalPayload {

    const value = this.form.getRawValue();

    return {
      title: value.title.trim(),
      status: value.status,
      pages: value.pages
        .map((page) => ({
          id: page['id'],
          title: page['title']?.trim() || undefined,
          text: page['text'].trim(),
          pageNumber: Number(page['pageNumber'])
        }))
        .sort((firstPage, secondPage) => firstPage.pageNumber - secondPage.pageNumber)
    };
  }

  private getNextPageNumber(): number {

    const pageNumbers = this.pages.controls
      .map((control) => Number(control.get('pageNumber')?.value))
      .filter((pageNumber) => Number.isFinite(pageNumber));

    return pageNumbers.length > 0
      ? Math.max(...pageNumbers) + 1
      : 1;
  }

  private pagesRequiredValidator(control: AbstractControl): ValidationErrors | null {

    const pages = control as FormArray;

    return pages.length > 0
      ? null
      : { pagesRequired: true };
  }

  private uniquePageNumberValidator(control: AbstractControl): ValidationErrors | null {

    const pages = control as FormArray;
    const pageNumbers = pages.controls
      .map((pageControl) => Number(pageControl.get('pageNumber')?.value))
      .filter((pageNumber) => Number.isFinite(pageNumber));

    return new Set(pageNumbers).size === pageNumbers.length
      ? null
      : { duplicatePageNumber: true };
  }
}
