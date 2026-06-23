import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Category {
  id: number;
  name: string;
  description: string;
}

export type CreateCategoryRequest = Pick<Category, 'name' | 'description'>;
export type UpdateCategoryRequest = CreateCategoryRequest;

export interface CategoryPageMetadata {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface CategoryPageResponse<T> {
  content: T[];
  page?: CategoryPageMetadata;
  size?: number;
  number?: number;
  totalElements?: number;
  totalPages?: number;
}

@Injectable({
  providedIn: 'root'
})
export class CategoriesService {

  private readonly API = 'http://localhost:8080/categories';

  constructor(
    private readonly http: HttpClient
  ) {}

  getCategories(
    page: number = 0,
    size: number = 8
  ): Observable<CategoryPageResponse<Category>> {

    const params = new HttpParams()
      .set('page', this.normalizePage(page).toString())
      .set('size', this.normalizeSize(size).toString());

    return this.http.get<CategoryPageResponse<Category>>(
      `${this.API}/search`,
      { params }
    );
  }

  create(data: CreateCategoryRequest): Observable<Category> {

    return this.http.post<Category>(
      this.API,
      data
    );
  }

  update(
    id: number,
    data: UpdateCategoryRequest
  ): Observable<Category> {

    return this.http.put<Category>(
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
}
