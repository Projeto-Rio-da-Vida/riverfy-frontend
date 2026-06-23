import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import {
  Notice,
  NoticePageResponse,
  NoticesService
} from '../../../../core/services/notices.service';

@Component({
  selector: 'app-user-notices',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notices.component.html',
  styleUrls: ['./notices.component.css']
})
export class NoticesComponent implements OnInit {
  notices: Notice[] = [];
  loading = false;
  hasLoadedNotices = false;
  errorMessage = '';

  currentPage = 0;
  readonly pageSize = 8;
  totalPages = 0;
  totalElements = 0;

  constructor(
    private readonly noticesService: NoticesService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadNotices();
  }

  get canGoToPreviousPage(): boolean {
    return !this.loading && this.currentPage > 0;
  }

  get canGoToNextPage(): boolean {
    if (this.loading) {
      return false;
    }

    if (this.totalPages > 0) {
      return this.currentPage < this.totalPages - 1;
    }

    return this.notices.length === this.pageSize;
  }

  get displayCurrentPage(): number {
    return this.totalPages === 0
      ? 0
      : this.currentPage + 1;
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

          this.notices = (response.content ?? [])
            .filter((notice) => notice.active !== false)
            .sort((firstNotice, secondNotice) =>
              this.getNoticeTimestamp(secondNotice) - this.getNoticeTimestamp(firstNotice)
            );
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

  nextPage(): void {
    if (!this.canGoToNextPage) {
      return;
    }

    this.loadNotices(this.currentPage + 1);
  }

  previousPage(): void {
    if (!this.canGoToPreviousPage) {
      return;
    }

    this.loadNotices(this.currentPage - 1);
  }

  getDay(date: string): string {
    return this.getDate(date).toLocaleDateString('pt-BR', {
      day: '2-digit'
    });
  }

  getMonth(date: string): string {
    return this.getDate(date)
      .toLocaleDateString('pt-BR', {
        month: 'short'
      })
      .replace('.', '');
  }

  formatDate(date: string): string {
    return this.getDate(date).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  getParagraphs(text: string): string[] {
    return text
      .split(/\n{2,}|\r?\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean);
  }

  private getPageMetadata(
    response: NoticePageResponse<Notice>,
    requestedPage: number
  ): {
    number: number;
    totalElements: number;
    totalPages: number;
  } {
    const contentLength = response.content?.length ?? 0;
    const totalElements = this.normalizeTotal(
      response.page?.totalElements ?? response.totalElements ?? contentLength
    );
    const totalPages = this.normalizeTotal(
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

  private getDate(date: string): Date {
    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? new Date()
      : parsedDate;
  }

  private getNoticeTimestamp(notice: Notice): number {
    return this.getDate(notice.date).getTime();
  }

  private normalizePage(page: number): number {
    const numericPage = Number(page);

    return Number.isFinite(numericPage) && numericPage >= 0
      ? Math.floor(numericPage)
      : 0;
  }

  private normalizeTotal(total: number): number {
    const numericTotal = Number(total);

    return Number.isFinite(numericTotal) && numericTotal >= 0
      ? Math.floor(numericTotal)
      : 0;
  }
}
