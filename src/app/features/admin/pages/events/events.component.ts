import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import Swal from 'sweetalert2';
import {
  CreateEventRequest,
  EventItem,
  EventPageResponse,
  EventsService,
  UpdateEventRequest
} from '../../../../core/services/events.service';

@Component({
  selector: 'app-events',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './events.component.html',
  styleUrls: ['./events.component.css']
})
export class EventsComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);

  events: EventItem[] = [];

  loading = false;
  hasLoadedEvents = false;
  errorMessage = '';
  deletingEventId: number | null = null;
  saving = false;
  creatingEvent = false;
  editingEvent: EventItem | null = null;
  eventPendingDeletion: EventItem | null = null;

  currentPage = 0;
  readonly pageSize = 8;
  totalPages = 0;
  totalElements = 0;

  readonly defaultBannerUrl = 'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1100&q=80';

  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(5)]],
    date: ['', [Validators.required]],
    eventStatus: ['PUBLISHED' as EventItem['eventStatus'], [Validators.required]]
  });

  readonly statusLabels: Record<EventItem['eventStatus'], string> = {
    DRAFT: 'Rascunho',
    PUBLISHED: 'Publicado',
    CANCELLED: 'Cancelado'
  };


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
          console.log('RESPOSTA PAGINAÇÃO', response);

          const pageMetadata = this.getPageMetadata(response, requestedPage);

          this.events = response.content;
          this.totalPages = pageMetadata.totalPages;
          this.totalElements = pageMetadata.totalElements;
          this.currentPage = pageMetadata.number;
          this.hasLoadedEvents = true;
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível carregar os eventos.';
          this.hasLoadedEvents = true;
        }
      });
  }

  openCreateEvent(): void {

    this.creatingEvent = true;
    this.editingEvent = null;
    this.errorMessage = '';
    this.form.reset({
      name: '',
      description: '',
      date: new Date().toISOString().slice(0, 16),
      eventStatus: 'PUBLISHED'
    });
  }

  openEditEvent(event: EventItem): void {

    this.editingEvent = event;
    this.creatingEvent = false;
    this.errorMessage = '';
    this.form.reset({
      name: event.name,
      description: event.description,
      date: this.toDateInputValue(event.date),
      eventStatus: event.eventStatus
    });
  }

  closeDialog(): void {
    this.creatingEvent = false;
    this.editingEvent = null;
    this.form.reset({
      name: '',
      description: '',
      date: '',
      eventStatus: 'PUBLISHED'
    });
  }

  submit(): void {

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const payload = this.buildPayload();

    if (this.editingEvent) {
      this.updateEvent(this.editingEvent.id, payload);
      return;
    }

    this.createEvent(payload);
  }

  openDeleteDialog(event: EventItem): void {

    this.eventPendingDeletion = event;
    this.errorMessage = '';
  }

  closeDeleteDialog(): void {

    if (this.deletingEventId !== null) {
      return;
    }

    this.eventPendingDeletion = null;
  }

  confirmDeleteEvent(): void {

    if (!this.eventPendingDeletion) {
      return;
    }

    this.deleteEvent(this.eventPendingDeletion);
  }

  getParticipantsCount(event: EventItem): number {

    return Array.isArray(event.participants)
      ? event.participants.length
      : 0;
  }

  getParticipantsPreview(event: EventItem): string {

    if (!Array.isArray(event.participants) || event.participants.length === 0) {
      return 'Nenhum participante confirmado';
    }

    const visibleParticipants = event.participants
      .slice(0, 2)
      .map((participant) => participant.name)
      .filter(Boolean);

    const hiddenParticipants = event.participants.length - visibleParticipants.length;

    if (hiddenParticipants > 0) {
      return `${visibleParticipants.join(', ')} +${hiddenParticipants}`;
    }

    return visibleParticipants.join(', ');
  }

  getStatusLabel(status: EventItem['eventStatus']): string {

    return this.statusLabels[status] ?? status;
  }

  hasError(field: keyof typeof this.form.controls): boolean {

    const control = this.form.controls[field];

    return control.invalid && (control.dirty || control.touched);
  }

  private deleteEvent(event: EventItem): void {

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
          this.eventPendingDeletion = null;

          if (this.events.length === 1 && this.currentPage > 0) {
            this.currentPage--;
          }

          this.showSuccessToast('Evento excluído com sucesso');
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

  private getPageMetadata(
    response: EventPageResponse<EventItem>,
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

  private createEvent(payload: CreateEventRequest): void {

    this.saving = true;
    this.errorMessage = '';

    this.eventsService
      .createEvent(payload)
      .pipe(
        finalize(() => {
          this.saving = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.showSuccessToast('Evento criado com sucesso');
          this.loadEvents(0);
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível criar o evento.';
        },
        complete: () => {
          this.closeDialog();
        }
      });
  }

  private updateEvent(
    id: number,
    payload: UpdateEventRequest
  ): void {

    this.saving = true;
    this.errorMessage = '';

    this.eventsService
      .updateEvent(id, payload)
      .pipe(
        finalize(() => {
          this.saving = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.closeDialog();
          this.showSuccessToast('Evento atualizado com sucesso');
          this.loadEvents();
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível atualizar o evento.';
        }
      });
  }

  private buildPayload(): CreateEventRequest {

    const value = this.form.getRawValue();

    return {
      name: value.name.trim(),
      description: value.description.trim(),
      date: value.date,
      eventStatus: value.eventStatus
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

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}`;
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
