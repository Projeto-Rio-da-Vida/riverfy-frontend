import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

export type DevotionalStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface DevotionalPage {
  id?: number;
  title?: string;
  text: string;
  pageNumber: number;
  devotional?: Devotional;
}

export interface Devotional {
  id: number;
  title: string;
  category?: string;
  coverImageUrl?: string;
  status: DevotionalStatus;
  pages: DevotionalPage[];
  createdAt?: string;
}

export interface DevotionalPayload {
  title: string;
  status: DevotionalStatus;
  pages: DevotionalPagePayload[];
}

export interface DevotionalPagePayload {
  id?: number;
  title?: string;
  text: string;
  pageNumber: number;
}

export interface DevotionalSearchParams {
  page?: number;
  size?: number;
  search?: string;
  status?: DevotionalStatus | '';
  sort?: 'createdAt,asc' | 'createdAt,desc';
}

export interface DevotionalPageMetadata {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface DevotionalPageResponse<T> {
  content: T[];
  page?: DevotionalPageMetadata;
  size?: number;
  number?: number;
  totalElements?: number;
  totalPages?: number;
}

@Injectable({
  providedIn: 'root'
})
export class DevotionalService {

  private readonly API = 'http://localhost:8080/devotionals';

  constructor(
    private readonly http: HttpClient
  ) {}

  getDevotionals(params: DevotionalSearchParams = {}): Observable<DevotionalPageResponse<Devotional>> {

    let httpParams = new HttpParams()
      .set('page', this.normalizePage(params.page ?? 0).toString())
      .set('size', this.normalizeSize(params.size ?? 8).toString());

    const search = params.search?.trim();

    if (search) {
      httpParams = httpParams.set('searchTerm', search);
    }

    if (params.status) {
      httpParams = httpParams.set('status', params.status);
    }

    if (params.sort) {
      const [sortBy, direction] = params.sort.split(',');

      httpParams = httpParams
        .set('sortBy', sortBy)
        .set('direction', direction.toUpperCase());
    }

    return this.http.get<DevotionalPageResponse<Devotional>>(
      `${this.API}/search`,
      { params: httpParams }
    );
  }

  getById(id: number): Observable<Devotional> {

    return this.http.get<Devotional>(
      `${this.API}/${id}`
    );
  }

  create(data: DevotionalPayload): Observable<Devotional> {

    return this.http.post<Devotional>(
      this.API,
      data
    );
  }

  update(
    id: number,
    data: DevotionalPayload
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

  private normalizePage(page: number): number {

    const numericPage = Number(page);

    return Number.isFinite(numericPage) && numericPage >= 0
      ? Math.floor(numericPage)
      : 0;
  }

  private normalizeSize(size: number): number {

    const numericSize = Number(size);

    return Number.isFinite(numericSize) && numericSize > 0
      ? Math.floor(numericSize)
      : 8;
  }

  getDevocionalCount(): Observable<number> {
    return this.http.get<number>(
      `${this.API}/count`
    );
  }
}
