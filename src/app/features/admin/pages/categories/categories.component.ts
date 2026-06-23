import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

import {
  CategoriesService,
  Category,
  CategoryPageResponse,
  CreateCategoryRequest,
  UpdateCategoryRequest
} from '../../../../core/services/categories.service';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './categories.component.html',
  styleUrls: ['./categories.component.css']
})
export class CategoriesComponent implements OnInit {

  private readonly formBuilder = inject(FormBuilder);

  categories: Category[] = [];
  loading = false;
  hasLoadedCategories = false;
  saving = false;
  errorMessage = '';
  actionLoadingId: number | null = null;
  creatingCategory = false;
  editingCategory: Category | null = null;
  categoryPendingDeletion: Category | null = null;

  currentPage = 0;
  readonly pageSize = 8;
  totalPages = 0;
  totalElements = 0;

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(5)]]
  });

  constructor(
    private readonly categoriesService: CategoriesService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.loadCategories();
  }

  get canGoToPreviousPage(): boolean {

    return !this.loading && this.normalizePage(this.currentPage) > 0;
  }

  get canGoToNextPage(): boolean {

    if (this.loading) {
      return false;
    }

    const currentPage = this.normalizePage(this.currentPage);
    const totalPages = this.normalizeTotalPages(this.totalPages);

    if (totalPages > 0) {
      return currentPage < totalPages - 1;
    }

    return this.categories.length === this.pageSize;
  }

  get displayCurrentPage(): number {

    return this.normalizeTotalPages(this.totalPages) === 0
      ? 0
      : this.normalizePage(this.currentPage) + 1;
  }

  get displayTotalPages(): number {

    return this.normalizeTotalPages(this.totalPages);
  }

  get pages(): number[] {

    return Array.from(
      { length: this.displayTotalPages },
      (_, index) => index + 1
    );
  }

  loadCategories(page: number = this.currentPage): void {

    const requestedPage = this.normalizePage(page);

    this.loading = true;
    this.errorMessage = '';
    this.currentPage = requestedPage;

    this.categoriesService
      .getCategories(requestedPage, this.pageSize)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (response: CategoryPageResponse<Category>) => {
          const pageMetadata = this.getPageMetadata(response, requestedPage);

          this.categories = response.content;
          this.totalPages = pageMetadata.totalPages;
          this.totalElements = pageMetadata.totalElements;
          this.currentPage = pageMetadata.number;
          this.hasLoadedCategories = true;
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível carregar as categorias.';
          this.hasLoadedCategories = true;
        }
      });
  }

  openCreateCategory(): void {

    this.creatingCategory = true;
    this.editingCategory = null;
    this.errorMessage = '';
    this.form.reset({
      name: '',
      description: ''
    });
  }

  openEditCategory(category: Category): void {

    this.editingCategory = category;
    this.creatingCategory = false;
    this.errorMessage = '';
    this.form.reset({
      name: category.name,
      description: category.description
    });
  }

  closeDialog(): void {

    if (this.saving) {
      return;
    }

    this.creatingCategory = false;
    this.editingCategory = null;
    this.form.reset({
      name: '',
      description: ''
    });
  }

  submit(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.buildPayload();

    if (this.editingCategory) {
      this.updateCategory(this.editingCategory.id, payload);
      return;
    }

    this.createCategory(payload);
  }

  openDeleteDialog(category: Category): void {

    this.categoryPendingDeletion = category;
    this.errorMessage = '';
  }

  closeDeleteDialog(): void {

    if (this.actionLoadingId !== null) {
      return;
    }

    this.categoryPendingDeletion = null;
  }

  confirmDeleteCategory(): void {

    if (!this.categoryPendingDeletion) {
      return;
    }

    this.deleteCategory(this.categoryPendingDeletion);
  }

  previousPage(): void {

    this.goToPage(this.currentPage - 1);
  }

  nextPage(): void {

    this.goToPage(this.currentPage + 1);
  }

  goToDisplayPage(page: number): void {

    this.goToPage(page - 1);
  }

  hasError(field: keyof typeof this.form.controls): boolean {

    const control = this.form.controls[field];

    return control.invalid && (control.dirty || control.touched);
  }

  private createCategory(payload: CreateCategoryRequest): void {

    this.saving = true;
    this.errorMessage = '';

    this.categoriesService
      .create(payload)
      .pipe(
        finalize(() => {
          this.saving = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.closeDialog();
          this.showSuccessToast('Categoria criada com sucesso');
          this.loadCategories(0);
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível criar a categoria.';
        }
      });
  }

  private updateCategory(
    id: number,
    payload: UpdateCategoryRequest
  ): void {

    this.saving = true;
    this.errorMessage = '';

    this.categoriesService
      .update(id, payload)
      .pipe(
        finalize(() => {
          this.saving = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.closeDialog();
          this.showSuccessToast('Categoria atualizada com sucesso');
          this.loadCategories();
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível atualizar a categoria.';
        }
      });
  }

  private deleteCategory(category: Category): void {

    this.actionLoadingId = category.id;
    this.errorMessage = '';

    this.categoriesService
      .delete(category.id)
      .pipe(
        finalize(() => {
          this.actionLoadingId = null;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.categoryPendingDeletion = null;

          if (this.categories.length === 1 && this.currentPage > 0) {
            this.currentPage--;
          }

          this.showSuccessToast('Categoria excluída com sucesso');
          this.loadCategories();
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível excluir a categoria.';
        }
      });
  }

  private goToPage(page: number): void {

    if (this.loading) {
      return;
    }

    const safePage = this.normalizePage(page);
    const totalPages = this.normalizeTotalPages(this.totalPages);

    if (totalPages > 0 && safePage > totalPages - 1) {
      return;
    }

    this.loadCategories(safePage);
  }

  private getPageMetadata(
    response: CategoryPageResponse<Category>,
    requestedPage: number
  ): {
    number: number;
    totalElements: number;
    totalPages: number;
  } {

    const totalElements = this.normalizeTotalElements(
      response.page?.totalElements ?? response.totalElements ?? response.content.length
    );
    const totalPages = this.normalizeTotalPages(
      response.page?.totalPages
        ?? response.totalPages
        ?? (totalElements > 0 ? Math.ceil(totalElements / this.pageSize) : 0)
    );

    return {
      number: this.normalizePage(response.page?.number ?? response.number ?? requestedPage),
      totalElements,
      totalPages
    };
  }

  private buildPayload(): CreateCategoryRequest {

    const value = this.form.getRawValue();

    return {
      name: value.name.trim(),
      description: value.description.trim()
    };
  }

  private showSuccessToast(message: string): void {

    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: message,
      showConfirmButton: false,
      timer: 1800,
      timerProgressBar: true
    });
  }

  private normalizePage(page: number): number {

    const numericPage = Number(page);

    return Number.isFinite(numericPage) && numericPage >= 0
      ? Math.floor(numericPage)
      : 0;
  }

  private normalizeTotalPages(totalPages: number): number {

    const numericTotalPages = Number(totalPages);

    return Number.isFinite(numericTotalPages) && numericTotalPages >= 0
      ? Math.floor(numericTotalPages)
      : 0;
  }

  private normalizeTotalElements(totalElements: number): number {

    const numericTotalElements = Number(totalElements);

    return Number.isFinite(numericTotalElements) && numericTotalElements >= 0
      ? Math.floor(numericTotalElements)
      : 0;
  }
}
