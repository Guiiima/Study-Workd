import { HttpClient, HttpContext, HttpContextToken } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, finalize, map, of, shareReplay, tap } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { AuthResponse, User } from '../http/api.models';
import { LOCAL_ACCESS_KEY, localAccessEnabled } from './local-access';

export const SKIP_AUTH_REFRESH = new HttpContextToken<boolean>(() => false);

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  readonly user = signal<User | null>(localAccessEnabled() ? this.localUser() : null);
  private accessToken: string | null = null;
  private refreshRequest: Observable<boolean> | null = null;

  token(): string | null { return this.accessToken; }
  isLocalAccess(): boolean { return localAccessEnabled(); }
  enterLocal(): void { sessionStorage.setItem(LOCAL_ACCESS_KEY, '1'); this.user.set(this.localUser()); }
  private localUser(): User { return { id: 'local', name: 'Estudante', email: 'local@studyflow.test', timezone: 'America/Sao_Paulo', dailyNewLimit: 20, dailyReviewLimit: 100, desiredRetention: 0.9, createdAt: '', updatedAt: '' }; }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_BASE_URL}/auth/login`, { email, password }, { withCredentials: true }).pipe(tap(result => this.accept(result)));
  }

  register(name: string, email: string, password: string, timezone: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_BASE_URL}/auth/register`, { name, email, password, timezone }, { withCredentials: true }).pipe(tap(result => this.accept(result)));
  }

  ensureSession(): Observable<boolean> {
    return this.accessToken || this.isLocalAccess() ? of(true) : this.refresh();
  }

  refresh(): Observable<boolean> {
    if (!this.refreshRequest) {
      this.refreshRequest = this.http.post<AuthResponse>(`${API_BASE_URL}/auth/refresh`, {}, {
        withCredentials: true, context: new HttpContext().set(SKIP_AUTH_REFRESH, true),
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      }).pipe(
        tap(result => this.accept(result)), map(() => true),
        catchError(() => { this.clear(); return of(false); }),
        finalize(() => { this.refreshRequest = null; }), shareReplay(1),
      );
    }
    return this.refreshRequest;
  }

  logout(): Observable<void> {
    if (this.isLocalAccess()) { sessionStorage.removeItem(LOCAL_ACCESS_KEY); this.clear(); return of(void 0); }
    return this.http.post<void>(`${API_BASE_URL}/auth/logout`, {}, {
      withCredentials: true, headers: { 'X-Requested-With': 'XMLHttpRequest' },
      context: new HttpContext().set(SKIP_AUTH_REFRESH, true),
    }).pipe(finalize(() => this.clear()));
  }

  getProfile(): Observable<User> {
    return this.http.get<User>(`${API_BASE_URL}/auth/me`).pipe(tap(user => this.user.set(user)));
  }

  updateProfile(changes: Partial<Pick<User, 'name' | 'timezone' | 'dailyNewLimit' | 'dailyReviewLimit' | 'desiredRetention'>>): Observable<User> {
    return this.http.patch<User>(`${API_BASE_URL}/auth/me`, changes).pipe(tap(user => this.user.set(user)));
  }

  private accept(result: AuthResponse): void {
    this.accessToken = result.accessToken;
    this.user.set(result.user);
  }

  clear(): void { this.accessToken = null; this.user.set(null); }
}
