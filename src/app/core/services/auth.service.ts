import { Injectable, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { jwtDecode } from 'jwt-decode';

import { AuthUser } from '../models/auth-user.model';
import { UserRole } from '../models/user-role.model';

interface JwtPayload {
  sub: string;
  role?: string;
  roles?: string[];
  authorities?: string[];

  id?: number;
  name?: string;
  email?: string;
  avatarUrl?: string;

  exp: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly currentUser = signal<AuthUser | null>(
    this.readStoredUser()
  );

  readonly user = this.currentUser.asReadonly();

  readonly role = computed(
    () => this.currentUser()?.role ?? this.readStoredRole()
  );

  private API = 'http://localhost:8080/auth';

  constructor(
    private router: Router,
    private http: HttpClient
  ) {}

  login(data: { email: string; password: string }): Observable<any> {

    return this.http.post<any>(
      `${this.API}/login`,
      data
    ).pipe(
      tap((response) => this.persistSession(response))
    );
  }

  register(data: {
    name: string;
    email: string;
    password: string;
    role: string;
  }): Observable<any> {

    return this.http.post(
      `${this.API}/register`,
      data,
      { responseType: 'text' }
    );
  }

  logout(): void {

    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');

    this.currentUser.set(null);

    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {

    const token = localStorage.getItem('token');

    if (!token) {
      return false;
    }

    try {

      const decoded: JwtPayload = jwtDecode(token);

      return decoded.exp * 1000 > Date.now();

    } catch {

      return false;
    }
  }

  hasRole(roles: UserRole[]): boolean {

    const role = this.role();

    return !!role && roles.includes(role);
  }

  getDefaultRoute(): string {

    return this.role() === 'ADMIN'
      ? '/admin/dashboard'
      : '/user/home';
  }

  private persistSession(response: any): void {

    if (!response?.token) {
      return;
    }

    const token = response.token;

    localStorage.setItem('token', token);

    const decoded: JwtPayload = jwtDecode(token);

    const extractedRole =
      decoded.role ??
      decoded.roles?.[0] ??
      decoded.authorities?.[0];

    const role = this.normalizeRole(extractedRole);

    const user: AuthUser = {

      id: decoded.id,

      name:
        decoded.name ??
        decoded.sub ??
        'Usuário',

      email:
        decoded.email ??
        decoded.sub,

      role:
        role ?? 'USER',

      avatarUrl:
      decoded.avatarUrl
    };

    localStorage.setItem(
      'user',
      JSON.stringify(user)
    );

    localStorage.setItem(
      'role',
      user.role
    );

    this.currentUser.set(user);
  }

  private readStoredUser(): AuthUser | null {

    const rawUser = localStorage.getItem('user');

    if (!rawUser) {
      return null;
    }

    try {

      const parsed = JSON.parse(rawUser);

      const role =
        this.normalizeRole(parsed?.role);

      if (!role) {
        return null;
      }

      return {

        id: parsed?.id,

        name:
          parsed?.name ??
          'Usuário',

        email:
        parsed?.email,

        role,

        avatarUrl:
        parsed?.avatarUrl
      };

    } catch {

      return null;
    }
  }

  private readStoredRole(): UserRole | null {

    return this.normalizeRole(
      localStorage.getItem('role')
    );
  }

  private normalizeRole(
    role: unknown
  ): UserRole | null {

    const normalized = String(role ?? '')
      .replace('ROLE_', '')
      .toUpperCase();

    return normalized === 'ADMIN' ||
    normalized === 'USER'
      ? normalized
      : null;
  }
}
