import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';
import { EventItem, EventsService, Participant } from '../../../../core/services/events.service';

@Component({
  selector: 'app-event-card',
  standalone: true,
  templateUrl: './event-card.component.html',
  styleUrls: ['./event-card.component.scss']
})
export class EventCardComponent implements OnInit {

  event: EventItem | null = null;
  eventReady = false;
  errorMessage = '';
  confirming = false;

  private locallyConfirmed = false;

  constructor(
    private readonly eventsService: EventsService,
    private readonly authService: AuthService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadFeaturedEvent();
  }

  private loadFeaturedEvent(): void {
    this.eventsService.getNextEvent().subscribe({
      next: (event) => {
        this.event = event;
        this.eventReady = true;
        this.changeDetectorRef.detectChanges();
      },
      error: (err) => {
        console.error('Erro ao buscar próximo evento', err);
        this.eventReady = true;
        this.errorMessage = 'Não foi possível carregar o próximo evento.';
        this.changeDetectorRef.detectChanges();
      }
    });
  }

  confirmAttendance(): void {

    if (!this.event || this.confirming || this.isAttendanceConfirmed()) {
      return;
    }

    const currentEvent = this.event;
    const userId = Number(this.authService.user()?.id);

    if (!Number.isFinite(userId) || userId <= 0) {
      this.errorMessage = 'Não foi possível identificar o usuário logado.';
      return;
    }

    this.confirming = true;
    this.errorMessage = '';

    this.eventsService
      .confirmAttendance(currentEvent.id, userId)
      .pipe(
        finalize(() => {
          this.confirming = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (updatedEvent) => {
          this.locallyConfirmed = true;
          this.event = this.mergeConfirmedEvent(currentEvent, updatedEvent);
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível confirmar sua presença.';
        }
      });
  }

  isAttendanceConfirmed(): boolean {

    if (this.locallyConfirmed || !this.event) {
      return this.locallyConfirmed;
    }

    const user = this.authService.user();

    if (!user) {
      return false;
    }

    return this.getParticipants().some((participant) =>
      String(participant.id) === String(user.id) ||
      (!!participant.email && participant.email === user.email)
    );
  }

  getParticipantsCount(): number {

    const participantsCount = this.getParticipants().length;

    return this.locallyConfirmed && !this.isCurrentUserInParticipants()
      ? participantsCount + 1
      : participantsCount;
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleString('pt-BR', {
      dateStyle: 'full',
      timeStyle: 'short'
    });
  }

  private mergeConfirmedEvent(
    currentEvent: EventItem,
    updatedEvent: EventItem
  ): EventItem {

    if (!updatedEvent?.id) {
      return currentEvent;
    }

    return {
      ...currentEvent,
      ...updatedEvent,
      participants: updatedEvent.participants ?? currentEvent.participants
    };
  }

  private getParticipants(): Participant[] {

    return Array.isArray(this.event?.participants)
      ? this.event.participants
      : [];
  }

  private isCurrentUserInParticipants(): boolean {

    const user = this.authService.user();

    if (!user) {
      return false;
    }

    return this.getParticipants().some((participant) =>
      String(participant.id) === String(user.id) ||
      (!!participant.email && participant.email === user.email)
    );
  }
}
