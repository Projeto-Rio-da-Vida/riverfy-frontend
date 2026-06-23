import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthService } from '../../../../core/services/auth.service';
import { EventsService } from '../../../../core/services/events.service';

import { EventsComponent } from './events.component';

describe('EventsComponent', () => {
  let component: EventsComponent;
  let fixture: ComponentFixture<EventsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [EventsComponent],
      providers: [
        {
          provide: EventsService,
          useValue: {
            getEvents: () => of({
              content: [
                {
                  id: 1,
                  name: 'Evento futuro',
                  description: 'Descrição do evento',
                  date: new Date(Date.now() + 86400000).toISOString(),
                  eventStatus: 'PUBLISHED',
                  participants: []
                }
              ]
            }),
            confirmAttendance: () => of({
              id: 1,
              name: 'Evento futuro',
              description: 'Descrição do evento',
              date: new Date(Date.now() + 86400000).toISOString(),
              eventStatus: 'PUBLISHED',
              participants: []
            })
          }
        },
        {
          provide: AuthService,
          useValue: {
            user: () => ({ id: 10, name: 'Usuário', email: 'user@email.com', role: 'USER' })
          }
        }
      ]
    });
    fixture = TestBed.createComponent(EventsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
