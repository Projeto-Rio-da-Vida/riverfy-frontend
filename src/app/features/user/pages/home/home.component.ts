import { CommonModule } from '@angular/common';
import {ChangeDetectorRef, Component, OnInit} from '@angular/core';
import { EventCardComponent } from '../../../../shared/components/cards/event-card/event-card.component';
import {jwtDecode} from 'jwt-decode';
import {EventItem, EventsService} from '../../../../core/services/events.service';

interface ScheduleItem {
  time: string;
  title: string;
  location: string;
}
@Component({
  selector: 'app-user-home',
  standalone: true,
  imports: [CommonModule, EventCardComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {

  userName = '';
  schedule: ScheduleItem[] = [];

  constructor(private eventsService: EventsService,   private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const token = localStorage.getItem('token');

    if (token) {
      const payload: any = jwtDecode(token);
      this.userName = payload.name;
    }
    this.loadTodayEvents();
  }

  private loadTodayEvents(): void {
    this.eventsService.getTodayEvents().subscribe({
      next: (events) => {

        const mapped = events.map(event => ({
          time: this.formatTime(event.date),
          title: event.name,
          location: 'Templo principal'
        }));

        this.schedule = mapped;

        // 🔥 força Angular detectar mudança
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Erro ao buscar eventos de hoje', err);
      }
    });
  }

  private formatTime(date: string): string {
    return new Date(date).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}

