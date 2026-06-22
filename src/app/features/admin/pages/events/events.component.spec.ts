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
    createEvent: ReturnType<typeof vi.fn>;
    updateEvent: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    eventsServiceMock = {
      getEvents: vi.fn((page = 0, size = 8) => of({
        content: [],
        page: {
          size,
          number: page,
          totalElements: 0,
          totalPages: 0
        }
      })),
      deleteEvent: vi.fn(() => of(undefined)),
      createEvent: vi.fn((event) => of({ id: 1, participants: [], ...event })),
      updateEvent: vi.fn((id, event) => of({ id, participants: [], ...event }))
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
    expect(eventsServiceMock.getEvents).toHaveBeenCalledWith(0, 8);
  });

  it('should read pagination metadata from root response fields', () => {
    eventsServiceMock.getEvents.mockReturnValueOnce(of({
      content: [],
      size: 8,
      number: 1,
      totalElements: 18,
      totalPages: 3
    }));

    component.loadEvents(1);

    expect(component.currentPage).toBe(1);
    expect(component.totalPages).toBe(3);
    expect(component.totalElements).toBe(18);
  });

  it('should request the next page when it is available', () => {
    component.currentPage = 0;
    component.totalPages = 2;
    component.nextPage();

    expect(eventsServiceMock.getEvents).toHaveBeenLastCalledWith(1, 8);
  });
});
