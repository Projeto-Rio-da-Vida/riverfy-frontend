import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { debounceTime, finalize } from 'rxjs';
import Swal from 'sweetalert2';

import {
  Devotional,
  DevotionalPageResponse,
  DevotionalSearchParams,
  DevotionalService,
  DevotionalStatus
} from '../../../../core/services/devotional.service';

@Component({
  selector: 'app-devotionals',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './devotionals.component.html',
  styleUrls: ['./devotionals.component.css']
})
export class DevotionalsComponent implements OnInit {

  private readonly formBuilder = inject(FormBuilder);

  devotionals: Devotional[] = [];
  loading = false;
  hasLoadedDevotionals = false;
  errorMessage = '';
  actionLoadingId: number | null = null;
  devotionalPendingDeletion: Devotional | null = null;

  currentPage = 0;
  readonly pageSize = 8;
  totalPages = 0;
  totalElements = 0;

  readonly filtersForm = this.formBuilder.nonNullable.group({
    search: [''],
    status: ['' as DevotionalStatus | ''],
    sort: ['createdAt,desc' as DevotionalSearchParams['sort']]
  });

  readonly statusLabels: Record<DevotionalStatus, string> = {
    DRAFT: 'Rascunho',
    PUBLISHED: 'Publicado',
    ARCHIVED: 'Arquivado'
  };

  constructor(
    private readonly devotionalService: DevotionalService,
    private readonly router: Router,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.loadDevotionals();

    this.filtersForm.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => this.loadDevotionals(0));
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

    return this.devotionals.length === this.pageSize;
  }

  get displayCurrentPage(): number {

    return this.normalizeTotalPages(this.totalPages) === 0
      ? 0
      : this.normalizePage(this.currentPage) + 1;
  }

  get displayTotalPages(): number {

    return this.normalizeTotalPages(this.totalPages);
  }

  loadDevotionals(page: number = this.currentPage): void {

    const requestedPage = this.normalizePage(page);

    this.loading = true;
    this.errorMessage = '';
    this.currentPage = requestedPage;

    this.devotionalService
      .getDevotionals({
        ...this.filtersForm.getRawValue(),
        page: requestedPage,
        size: this.pageSize
      })
      .pipe(
        finalize(() => {
          this.loading = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (response: DevotionalPageResponse<Devotional>) => {
          const pageMetadata = this.getPageMetadata(response, requestedPage);

          this.devotionals = response.content;
          this.totalPages = pageMetadata.totalPages;
          this.totalElements = pageMetadata.totalElements;
          this.currentPage = pageMetadata.number;
          this.hasLoadedDevotionals = true;
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível carregar os devocionais.';
          this.hasLoadedDevotionals = true;
        }
      });
  }

  goToCreate(): void {

    this.router.navigate(['/admin/devotionals/new']);
  }

  viewDevotional(devotional: Devotional): void {

    this.router.navigate(['/admin/devotionals', devotional.id]);
  }

  editDevotional(devotional: Devotional): void {

    this.router.navigate(['/admin/devotionals', devotional.id, 'edit']);
  }

  openDeleteDialog(devotional: Devotional): void {

    this.devotionalPendingDeletion = devotional;
    this.errorMessage = '';
  }

  closeDeleteDialog(): void {

    if (this.actionLoadingId !== null) {
      return;
    }

    this.devotionalPendingDeletion = null;
  }

  confirmDeleteDevotional(): void {

    if (!this.devotionalPendingDeletion) {
      return;
    }

    this.actionLoadingId = this.devotionalPendingDeletion.id;
    this.errorMessage = '';

    this.devotionalService
      .delete(this.devotionalPendingDeletion.id)
      .pipe(
        finalize(() => {
          this.actionLoadingId = null;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.devotionalPendingDeletion = null;

          if (this.devotionals.length === 1 && this.currentPage > 0) {
            this.currentPage--;
          }

          this.showSuccessToast('Devocional excluído com sucesso');
          this.loadDevotionals();
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível excluir o devocional.';
        }
      });
  }

  previousPage(): void {

    this.goToPage(this.currentPage - 1);
  }

  nextPage(): void {

    this.goToPage(this.currentPage + 1);
  }

  getStatusLabel(status: DevotionalStatus): string {

    return this.statusLabels[status] ?? status;
  }

  getPagesCount(devotional: Devotional): number {

    return Array.isArray(devotional.pages)
      ? devotional.pages.length
      : 0;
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

    this.loadDevotionals(safePage);
  }

  private getPageMetadata(
    response: DevotionalPageResponse<Devotional>,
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
