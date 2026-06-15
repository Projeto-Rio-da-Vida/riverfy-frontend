import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { EventsComponent } from './events.component';
import { EventsService } from '../../../../core/services/events.service';

describe('EventsComponent', () => {
  let component: EventsComponent;
  let fixture: ComponentFixture<EventsComponent>;
  let eventsServiceMock: {
    getEvents: ReturnType<typeof vi.fn>;
    deleteEvent: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    eventsServiceMock = {
      getEvents: vi.fn((page = 0, size = 6) => of({
        content: [],
        page: {
          size,
          number: page,
          totalElements: 0,
          totalPages: 0
        }
      })),
      deleteEvent: vi.fn(() => of(undefined))
    };

    TestBed.configureTestingModule({
      imports: [EventsComponent],
      providers: [
        {
          provide: EventsService,
          useValue: eventsServiceMock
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

  it('should load events from service', () => {
    expect(eventsServiceMock.getEvents).toHaveBeenCalledWith(0, 6);
  });
});
