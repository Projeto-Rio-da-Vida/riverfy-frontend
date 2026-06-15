import {Observable} from 'rxjs';
import {Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';

export interface Devotional {
  id: number;
  titulo: string;
  texto: string;
  dataPublicacao: string;
}

export type CreateDevotionalRequest =
  Pick<Devotional, 'titulo' | 'texto' | 'dataPublicacao'>;

export type UpdateDevotionalRequest =
  Pick<Devotional, 'titulo' | 'texto' | 'dataPublicacao'>;

export interface DevotionalPageMetadata {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface DevotionalPageResponse<T> {
  content: T[];
  page: DevotionalPageMetadata;
}

@Injectable({
  providedIn: 'root'
})
export class DevotionalService {

  private readonly API =
    'http://localhost:8080/devotional';

  constructor(
    private readonly http: HttpClient
  ) {}

  getDevotionals(
    page: number = 0,
    size: number = 6
  ): Observable<DevotionalPageResponse<Devotional>> {

    const params = new HttpParams()
      .set('page', page)
      .set('size', size);

    return this.http.get<
      DevotionalPageResponse<Devotional>
    >(this.API, { params });
  }

  create(
    data: CreateDevotionalRequest
  ): Observable<Devotional> {

    return this.http.post<Devotional>(
      this.API,
      data
    );
  }

  update(
    id: number,
    data: UpdateDevotionalRequest
  ): Observable<Devotional> {

    return this.http.put<Devotional>(
      `${this.API}/${id}`,
      data
    );
  }

  delete(id: number): Observable<void> {

    return this.http.delete<void>(
      `${this.API}/${id}`
    );
  }
}

@Injectable({
  providedIn: 'root'
})
export class DevotionalService {

  private readonly API =
    'http://localhost:8080/devotional';

  constructor(
    private readonly http: HttpClient
  ) {}

  getDevotionals(
    page: number = 0,
    size: number = 6
  ): Observable<DevotionalPageResponse<Devotional>> {

    const params = new HttpParams()
      .set('page', page)
      .set('size', size);

    return this.http.get<
      DevotionalPageResponse<Devotional>
    >(this.API, { params });
  }

  create(
    data: CreateDevotionalRequest
  ): Observable<Devotional> {

    return this.http.post<Devotional>(
      this.API,
      data
    );
  }

  update(
    id: number,
    data: UpdateDevotionalRequest
  ): Observable<Devotional> {

    return this.http.put<Devotional>(
      `${this.API}/${id}`,
      data
    );
  }

  delete(id: number): Observable<void> {

    return this.http.delete<void>(
      `${this.API}/${id}`
    );
  }
}
