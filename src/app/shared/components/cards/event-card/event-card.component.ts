import {Component, OnInit} from '@angular/core';
import {EventItem, EventsService} from '../../../../core/services/events.service';

@Component({
  selector: 'app-event-card',
  standalone: true,
  templateUrl: './event-card.component.html',
  styleUrls: ['./event-card.component.scss']
})
export class EventCardComponent implements OnInit {

  event: EventItem | null = null;
  eventReady = false;

  constructor(
    private readonly eventsService: EventsService
  ) {}

  ngOnInit(): void {
    this.loadFeaturedEvent();
  }

  private loadFeaturedEvent(): void {
    this.eventsService.getNextEvent().subscribe({
      next: (event) => {
        this.event = event;
        this.eventReady = true; // 🔥 controla renderização
      },
      error: (err) => {
        console.error('Erro ao buscar próximo evento', err);
      }
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleString('pt-BR', {
      dateStyle: 'full',
      timeStyle: 'short'
    });
  }
}
