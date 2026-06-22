import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';

import { Observable } from 'rxjs';

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'USER';
  status: 'ACTIVE' | 'INACTIVE';
  password?: string;
  createdAt?: Date;
}

export type CreateUserRequest = Pick<User, 'name' | 'email' | 'role' | 'status'> & {
  password: string;
};
export type UpdateUserRequest = Pick<User, 'name' | 'email' | 'role' | 'status'>;

export interface PageMetadata {
  size: number;
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface PageResponse<T> {
  content: T[];
  page: PageMetadata;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private API = 'http://localhost:8080/users';

  constructor(
    private http: HttpClient
  ) {}

  getUsers(
    page: number = 0,
    size: number = 10,
    search: string = ''
  ): Observable<PageResponse<User>> {

    const numericPage = Number(page);
    const numericSize = Number(size);

    const safePage = Number.isFinite(numericPage) && numericPage >= 0
      ? Math.floor(numericPage)
      : 0;
    const safeSize = Number.isFinite(numericSize) && numericSize > 0
      ? Math.floor(numericSize)
      : 10;

    let params = new HttpParams()
      .set('page', safePage.toString())
      .set('size', safeSize.toString());

    const trimmedSearch = search.trim();

    if (trimmedSearch) {
      params = params.set('search', trimmedSearch);
    }

    return this.http.get<PageResponse<User>>(
      this.API,
      { params }
    );
  }

  activateUser(id: number): Observable<void> {

    return this.http.put<void>(
      `${this.API}/${id}/activate`,
      {}
    );
  }

  deactivateUser(id: number): Observable<void> {

    return this.http.put<void>(
      `${this.API}/${id}/deactivate`,
      {}
    );
  }

  create(user: CreateUserRequest): Observable<User> {

    return this.http.post<User>(
      this.API,
      user
    );
  }

  updateUser(
    id: number,
    data: UpdateUserRequest
  ): Observable<User> {

    return this.http.put<User>(
      `${this.API}/${id}`,
      data
    );
  }

  deleteUser(id: number): Observable<void> {

    return this.http.delete<void>(
      `${this.API}/${id}`
    );
  }

  getActiveMembersCount(): Observable<number> {
    return this.http.get<number>(
      `${this.API}/count-active`
    );
  }

  getRecentMembers(): Observable<User[]> {
    return this.http.get<User[]>(
      `${this.API}/recent`
    );
  }

  getCurrentUser() {
    const user = localStorage.getItem('user');

    return user ? JSON.parse(user) : null;
  }
}
