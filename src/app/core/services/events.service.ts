import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Participant {
  id: number;
  name: string;
  email: string;
}

export interface EventItem {
  id: number;
  name: string;
  description: string;
  date: string;
  eventStatus: 'DRAFT' | 'PUBLISHED' | 'CANCELLED';
  participants: Participant[];
}

export type CreateEventRequest = Pick<EventItem, 'name' | 'description' | 'date' | 'eventStatus'>;
export type UpdateEventRequest = Pick<EventItem, 'name' | 'description' | 'date' | 'eventStatus'>;

export interface EventPageMetadata {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface EventPageResponse<T> {
  content: T[];
  page?: EventPageMetadata;
  size?: number;
  number?: number;
  totalElements?: number;
  totalPages?: number;
}

export type EventDescResponse = EventItem[] | EventPageResponse<EventItem>;

@Injectable({
  providedIn: 'root'
})
export class EventsService {

  private readonly API = 'http://localhost:8080/events';
  private readonly EVENT_DESC_API = 'http://localhost:8080/event-desc';

  constructor(
    private readonly http: HttpClient
  ) {}

  getEvents(
    page: number = 0,
    size: number = 6
  ): Observable<EventPageResponse<EventItem>> {

    const params = new HttpParams()
      .set('page', page.toString())
      .set('size', size.toString());

    return this.http.get<EventPageResponse<EventItem>>(
      `${this.API}/search`,
      { params }
    );
  }

  deleteEvent(id: number): Observable<void> {

    return this.http.delete<void>(
      `${this.API}/${id}`
    );
  }

  createEvent(data: CreateEventRequest): Observable<EventItem> {

    return this.http.post<EventItem>(
      this.API,
      data
    );
  }

  updateEvent(
    id: number,
    data: UpdateEventRequest
  ): Observable<EventItem> {

    return this.http.put<EventItem>(
      `${this.API}/${id}`,
      data
    );
  }

  getEventCount(): Observable<number> {
    return this.http.get<number>(
      `${this.API}/count`
    );
  }

  getEventDesc(limit: number = 5): Observable<EventItem[]> {
    return this.http.get<EventDescResponse>(`${this.API}/event-desc`)
      .pipe(
        map((response) => {
          const events = Array.isArray(response)
            ? response
            : response.content ?? [];

          return events.slice(0, limit);
        })
      );
  }

  getNextEvent(): Observable<EventItem> {
    return this.http.get<EventItem>(
      `${this.API}/next`
    );
  }

  getTodayEvents(): Observable<EventItem[]> {
    return this.http.get<EventItem[]>(
      `${this.API}/today`
    );
  }

  confirmAttendance(
    eventId: number,
    userId: number
  ): Observable<EventItem> {

    const params = new HttpParams()
      .set('userId', userId.toString());
    console.log(params)
    return this.http.post<EventItem>(
      `${this.API}/${eventId}/confirm-attendance`,
      {},
      { params }
    );
  }
}
