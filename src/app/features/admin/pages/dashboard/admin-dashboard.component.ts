import {Component, signal} from '@angular/core';
import {User, UserService} from '../../../../core/services/users.service';
import {TimeAgoPipe} from '../../../../shared/pipes/time-ago.pipe';
import {DevotionalService} from '../../../../core/services/devotional.service';
import {NoticesService} from '../../../../core/services/notices.service';
import {EventItem, EventsService} from '../../../../core/services/events.service';
import {DatePipe} from '@angular/common';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  templateUrl: './admin-dashboard.component.html',
  imports: [
    TimeAgoPipe,
    DatePipe
  ],
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent {

  activeMembers = signal<number>(0);
  recentMembers = signal<User[]>([]);
  devocional = signal<number>(0);
  notice = signal<number>(0);
  events = signal<number>(0);
  recentEvents = signal<EventItem[]>([]);
  loadingEvents = signal<boolean>(false);
  eventsError = signal<string>('');

  constructor(private userService: UserService,
  private noticeService: NoticesService, private eventsService: EventsService,
  private devocionalService: DevotionalService) {
  }

  ngOnInit() {
    this.loadRecentMembers();
    this.loadDashboard();
    this.loadNotice();
    this.loadEvents();
    this.loadRecentEvents();
    this.loadDevocional();
  }

  loadDashboard() {
    this.userService.getActiveMembersCount()
      .subscribe(count => {
        this.activeMembers.set(count);
      });
  }

  loadRecentMembers(): void {
    this.userService.getRecentMembers()
      .subscribe({
        next: (members) => {
          this.recentMembers.set(members);
        }
      });
  }

  loadNotice() {
    this.noticeService.getNoticeCount()
      .subscribe(count => {
        this.notice.set(count);
      });
  }

  loadEvents(): void {
    this.eventsService.getEventCount()
      .subscribe({
        next: (count) => {
          this.events.set(count);
        }
      });
  }

  loadRecentEvents(): void {
    this.loadingEvents.set(true);
    this.eventsError.set('');

    this.eventsService.getEventDesc(5)
      .subscribe({
        next: (events) => {
          this.recentEvents.set(events);
          this.loadingEvents.set(false);
        },
        error: (error) => {
          console.error(error);
          this.eventsError.set('Não foi possível carregar os eventos.');
          this.loadingEvents.set(false);
        }
      });
  }

  loadDevocional(): void {
    this.devocionalService.getDevocionalCount()
      .subscribe({
        next: (count) => {
          this.devocional.set(count);
        }
      });
  }
}
