import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { finalize } from 'rxjs';
import { EventItem, EventPageResponse, EventsService } from '../../../../core/services/events.service';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css']
})
export class EventsComponent implements OnInit {
  events: EventItem[] = [];

  loading = false;
  hasLoadedEvents = false;
  errorMessage = '';
  deletingEventId: number | null = null;

  currentPage = 0;
  readonly pageSize = 8;
  totalPages = 0;
  totalElements = 0;

  readonly defaultBannerUrl = 'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1100&q=80';


  constructor(
    private readonly eventsService: EventsService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.loadEvents();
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

    return this.events.length === this.pageSize;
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

  loadEvents(page: number = this.currentPage): void {

    const requestedPage = this.normalizePage(page);

    this.loading = true;
    this.errorMessage = '';
    this.currentPage = requestedPage;

    this.eventsService
      .getEvents(requestedPage, this.pageSize)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (response: EventPageResponse<EventItem>) => {
          this.events = response.content;
          this.totalPages = this.normalizeTotalPages(response.page.totalPages);
          this.totalElements = this.normalizeTotalElements(response.page.totalElements);
          this.currentPage = this.normalizePage(response.page.number ?? requestedPage);
          this.hasLoadedEvents = true;
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível carregar os eventos.';
          this.hasLoadedEvents = true;
        }
      });
  }

  createEvent(): void {
    console.log('Criar evento');
  }

  editEvent(event: EventItem): void {
    console.log('Editar evento', event);
  }

  deleteEvent(event: EventItem): void {

    this.deletingEventId = event.id;
    this.errorMessage = '';

    this.eventsService
      .deleteEvent(event.id)
      .pipe(
        finalize(() => {
          this.deletingEventId = null;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          if (this.events.length === 1 && this.currentPage > 0) {
            this.currentPage--;
          }

          this.loadEvents();
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível excluir o evento.';
        }
      });
  }

  nextPage(): void {

    this.goToPage(this.normalizePage(this.currentPage) + 1);
  }

  previousPage(): void {

    this.goToPage(this.normalizePage(this.currentPage) - 1);
  }

  goToDisplayPage(page: number): void {

    this.goToPage(page - 1);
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

    this.loadEvents(safePage);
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
