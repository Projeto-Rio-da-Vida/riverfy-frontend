import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';

export interface EventItem {
  id: number;
  title: string;
  date: string;
  participants: number;
  comments: number;
  bannerUrl?: string;
}

export interface EventPageMetadata {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface EventPageResponse<T> {
  content: T[];
  page: EventPageMetadata;
}

@Injectable({
  providedIn: 'root'
})
export class EventsService {

  private readonly API = 'http://localhost:8080/events';

  constructor(
    private readonly http: HttpClient
  ) {}

  getEvents(
    page: number = 0,
    size: number = 6
  ): Observable<EventPageResponse<EventItem>> {

    const allEvents: EventItem[] = [
      { id: 1, title: 'Culto de Domingo', date: '2026-06-21', participants: 120, comments: 15 },
      { id: 2, title: 'Encontro de Jovens', date: '2026-06-25', participants: 80, comments: 10 },
      { id: 3, title: 'Escola Bíblica', date: '2026-06-28', participants: 45, comments: 5 },
      { id: 4, title: 'Vigília de Oração', date: '2026-07-01', participants: 95, comments: 12 },
      { id: 5, title: 'Retiro Espiritual', date: '2026-07-10', participants: 60, comments: 8 },
      { id: 6, title: 'Ação Social', date: '2026-07-15', participants: 150, comments: 22 },
      { id: 7, title: 'Congresso de Casais', date: '2026-07-20', participants: 70, comments: 11 },
      { id: 8, title: 'Conferência Missionária', date: '2026-07-25', participants: 200, comments: 35 },
      { id: 9, title: 'Conferência Missionária', date: '2026-07-25', participants: 200, comments: 35 }
    ];

    const start = page * size;
    const end = start + size;

    return of({
      content: allEvents.slice(start, end),
      page: {
        size,
        number: page,
        totalElements: allEvents.length,
        totalPages: Math.ceil(allEvents.length / size)
      }
    });
  }

  // getEvents(
  //   page: number = 0,
  //   size: number = 6
  // ): Observable<EventPageResponse<EventItem>> {
  //
  //   const numericPage = Number(page);
  //   const numericSize = Number(size);
  //
  //   const safePage = Number.isFinite(numericPage) && numericPage >= 0
  //     ? Math.floor(numericPage)
  //     : 0;
  //
  //   const safeSize = Number.isFinite(numericSize) && numericSize > 0
  //     ? Math.floor(numericSize)
  //     : 6;
  //
  //   const params = new HttpParams()
  //     .set('page', safePage.toString())
  //     .set('size', safeSize.toString());
  //
  //   return this.http.get<EventPageResponse<EventItem>>(
  //     this.API,
  //     { params }
  //   );
  // }

  deleteEvent(id: number): Observable<void> {

    return this.http.delete<void>(
      `${this.API}/${id}`
    );
  }
}
