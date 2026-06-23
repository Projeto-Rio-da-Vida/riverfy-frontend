import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { finalize } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';
import { EventItem, EventsService, Participant } from '../../../../core/services/events.service';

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
  confirmingEventId: number | null = null;

  readonly defaultBannerUrl = 'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1200&q=80';

  private readonly locallyConfirmedEventIds = new Set<number>();

  constructor(
    private readonly eventsService: EventsService,
    private readonly authService: AuthService,
    private readonly changeDetectorRef: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadFutureEvents();
  }

  loadFutureEvents(): void {
    this.loading = true;
    this.errorMessage = '';

    this.eventsService
      .getEvents(0, 100)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (response) => {
          const now = Date.now();

          this.events = (response.content ?? [])
            .filter((event) => event.eventStatus === 'PUBLISHED')
            .filter((event) => this.getEventTimestamp(event) >= now)
            .sort((firstEvent, secondEvent) =>
              this.getEventTimestamp(firstEvent) - this.getEventTimestamp(secondEvent)
            );

          this.hasLoadedEvents = true;
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível carregar os eventos.';
          this.hasLoadedEvents = true;
        }
      });
  }

  confirmAttendance(event: EventItem): void {
    if (this.confirmingEventId || this.isAttendanceConfirmed(event)) {
      return;
    }

    const userId = Number(this.authService.user()?.id);
    console.log(userId)
    if (!Number.isFinite(userId) || userId <= 0) {
      this.errorMessage = 'Não foi possível identificar o usuário logado.';
      return;
    }

    this.confirmingEventId = event.id;
    this.errorMessage = '';

    this.eventsService
      .confirmAttendance(event.id, userId)
      .pipe(
        finalize(() => {
          this.confirmingEventId = null;
          this.changeDetectorRef.detectChanges();
        })
      )
      .subscribe({
        next: (updatedEvent) => {
          this.locallyConfirmedEventIds.add(event.id);
          this.events = this.events.map((currentEvent) =>
            currentEvent.id === event.id
              ? this.mergeConfirmedEvent(currentEvent, updatedEvent)
              : currentEvent
          );
        },
        error: (error) => {
          console.error(error);
          this.errorMessage = 'Não foi possível confirmar sua presença.';
        }
      });
  }

  isAttendanceConfirmed(event: EventItem): boolean {
    if (this.locallyConfirmedEventIds.has(event.id)) {
      return true;
    }

    return this.isUserInParticipants(event);
  }

  getParticipantsCount(event: EventItem): number {
    const participantsCount = this.getParticipants(event).length;

    return this.locallyConfirmedEventIds.has(event.id) && !this.isUserInParticipants(event)
      ? participantsCount + 1
      : participantsCount;
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  formatTime(date: string): string {
    return new Date(date).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getDay(date: string): string {
    return new Date(date).toLocaleDateString('pt-BR', {
      day: '2-digit'
    });
  }

  getMonth(date: string): string {
    return new Date(date).toLocaleDateString('pt-BR', {
      month: 'short'
    }).replace('.', '');
  }

  private mergeConfirmedEvent(currentEvent: EventItem, updatedEvent: EventItem): EventItem {
    if (!updatedEvent?.id) {
      return currentEvent;
    }

    return {
      ...currentEvent,
      ...updatedEvent,
      participants: updatedEvent.participants ?? currentEvent.participants
    };
  }

  private getParticipants(event: EventItem): Participant[] {
    return Array.isArray(event.participants)
      ? event.participants
      : [];
  }

  private isUserInParticipants(event: EventItem): boolean {
    const user = this.authService.user();

    if (!user) {
      return false;
    }

    return this.getParticipants(event).some((participant) =>
      String(participant.id) === String(user.id) ||
      (!!participant.email && participant.email === user.email)
    );
  }

  private getEventTimestamp(event: EventItem): number {
    const timestamp = new Date(event.date).getTime();

    return Number.isFinite(timestamp)
      ? timestamp
      : 0;
  }

}
