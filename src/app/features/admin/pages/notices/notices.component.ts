import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import Swal from 'sweetalert2';

import { AuthService } from '../../../../core/services/auth.service';
import {
  CreateNoticeRequest,
  Notice,
  NoticePageResponse,
  NoticesService,
  UpdateNoticeRequest
} from '../../../../core/services/notices.service';

@Component({
  selector: 'app-notices',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './notices.component.html',
  styleUrls: ['./notices.component.css']
})
export class NoticesComponent implements OnInit {

  private readonly formBuilder = inject(FormBuilder);

  notices: Notice[] = [];

  loading = false;
  hasLoadedNotices = false;
  saving = false;
  actionLoadingId: number | null = null;
  editingNotice: Notice | null = null;
  creatingNotice = false;
  errorMessage = '';
  isAdmin = false;

  currentPage = 0;
  readonly pageSize = 8;
  totalPages = 0;
  totalElements = 0;

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(5)]],
    date: ['', [Validators.required]],
    active: [true, [Validators.required]]
  });

  constructor(
    private readonly noticesService: NoticesService,
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.isAdmin = this.authService.hasRole(['ADMIN']);

    if (!this.isAdmin) {
      this.router.navigate([this.authService.getDefaultRoute()]);
      return;
    }

    this.loadNotices();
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

    return this.notices.length === this.pageSize;
  }

  get displayCurrentPage(): number {

    return this.normalizeTotalPages(this.totalPages) === 0
      ? 0
      : this.normalizePage(this.currentPage) + 1;
  }

  get displayTotalPages(): number {

    return this.normalizeTotalPages(this.totalPages);
  }

  loadNotices(page: number = this.currentPage): void {

    const requestedPage = this.normalizePage(page);

    this.loading = true;
    this.errorMessage = '';
    this.currentPage = requestedPage;

    this.noticesService
      .getNotices(requestedPage, this.pageSize)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (response: NoticePageResponse<Notice>) => {
          const pageMetadata = this.getPageMetadata(response, requestedPage);

          this.notices = response.content;
          this.totalPages = pageMetadata.totalPages;
          this.totalElements = pageMetadata.totalElements;
          this.currentPage = pageMetadata.number;
          this.hasLoadedNotices = true;
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível carregar os avisos.';
          this.hasLoadedNotices = true;
        }
      });
  }

  openCreateNotice(): void {

    this.creatingNotice = true;
    this.editingNotice = null;
    this.errorMessage = '';
    this.form.reset({
      name: '',
      description: '',
      date: this.getTodayInputDate(),
      active: true
    });
  }

  openEditNotice(notice: Notice): void {

    this.editingNotice = notice;
    this.creatingNotice = false;
    this.errorMessage = '';
    this.form.reset({
      name: notice.name,
      description: notice.description,
      date: this.toDateInputValue(notice.date),
      active: notice.active ?? true
    });
  }

  closeDialog(): void {

    if (this.saving) {
      return;
    }

    this.creatingNotice = false;
    this.editingNotice = null;
    this.form.reset({
      name: '',
      description: '',
      date: '',
      active: true
    });
  }

  submit(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.buildPayload();

    if (this.editingNotice) {
      this.updateNotice(this.editingNotice.id, payload);
      return;
    }

    this.createNotice(payload);
  }

  deleteNotice(notice: Notice): void {

    this.actionLoadingId = notice.id;
    this.errorMessage = '';

    this.noticesService
      .delete(notice.id)
      .pipe(
        finalize(() => {
          this.actionLoadingId = null;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          if (this.notices.length === 1 && this.currentPage > 0) {
            this.currentPage--;
          }

          this.showSuccessToast('Aviso excluído com sucesso');
          this.loadNotices();
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível excluir o aviso.';
        }
      });
  }

  nextPage(): void {

    this.goToPage(this.normalizePage(this.currentPage) + 1);
  }

  previousPage(): void {

    this.goToPage(this.normalizePage(this.currentPage) - 1);
  }

  hasError(field: keyof typeof this.form.controls): boolean {

    const control = this.form.controls[field];

    return control.invalid && (control.dirty || control.touched);
  }

  getActiveLabel(active: boolean | undefined): string {

    if (active === undefined) {
      return 'Sem status';
    }

    return active ? 'Ativo' : 'Inativo';
  }

  private createNotice(payload: CreateNoticeRequest): void {

    this.saving = true;
    this.errorMessage = '';

    this.noticesService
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
          this.showSuccessToast('Aviso criado com sucesso');
          this.loadNotices(0);
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível criar o aviso.';
        }
      });
  }

  private updateNotice(
    id: number,
    payload: UpdateNoticeRequest
  ): void {

    this.saving = true;
    this.errorMessage = '';

    this.noticesService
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
          this.showSuccessToast('Aviso atualizado com sucesso');
          this.loadNotices();
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível atualizar o aviso.';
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

    this.loadNotices(safePage);
  }

  private getPageMetadata(
    response: NoticePageResponse<Notice>,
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

  private buildPayload(): CreateNoticeRequest {

    const value = this.form.getRawValue();

    return {
      name: value.name.trim(),
      description: value.description.trim(),
      date: value.date,
      active: value.active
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

  private getTodayInputDate(): string {

    return new Date().toISOString().slice(0, 10);
  }

  private toDateInputValue(value: string): string {

    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return value;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value.slice(0, 10);
    }

    return date.toISOString().slice(0, 10);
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
