import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Notice {
  id: number;
  name: string;
  description: string;
  date: string;
  active?: boolean;
}

export interface CreateNoticeRequest {
  name: string;
  description: string;
  date: string;
  active: boolean;
}

export type UpdateNoticeRequest = CreateNoticeRequest;

export interface NoticePageMetadata {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface NoticePageResponse<T> {
  content: T[];
  page?: NoticePageMetadata;
  size?: number;
  number?: number;
  totalElements?: number;
  totalPages?: number;
}

@Injectable({
  providedIn: 'root'
})
export class NoticesService {

  private readonly API = 'http://localhost:8080/notices';

  constructor(
    private readonly http: HttpClient
  ) {}

  getNotices(
    page: number = 0,
    size: number = 8
  ): Observable<NoticePageResponse<Notice>> {

    const safePage = this.normalizePage(page);
    const safeSize = this.normalizeSize(size);

    const params = new HttpParams()
      .set('page', safePage.toString())
      .set('size', safeSize.toString());

    return this.http.get<NoticePageResponse<Notice>>(
      `${this.API}/search`,
      { params }
    );
  }

  create(data: CreateNoticeRequest): Observable<Notice> {

    return this.http.post<Notice>(
      this.API,
      data
    );
  }

  update(
    id: number,
    data: UpdateNoticeRequest
  ): Observable<Notice> {

    return this.http.put<Notice>(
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

  getNoticeCount(): Observable<number> {
    return this.http.get<number>(
      `${this.API}/count`
    );
  }
}
