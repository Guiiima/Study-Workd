import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';
import { authInterceptor } from '../interceptors/auth.interceptor';
import { API_BASE_URL } from '../config/api.config';
import { AuthResponse } from '../http/api.models';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;
  const response = { accessToken: 'test-token', expiresInSeconds: 900, user: { id: 'user-1', name: 'Ana', email: 'ana@example.com', timezone: 'America/Sao_Paulo', dailyNewLimit: 20, dailyReviewLimit: 200, desiredRetention: 0.9, createdAt: '', updatedAt: '' } } satisfies AuthResponse;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()] });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('logs in and keeps the bearer token in memory', () => {
    auth.login('ana@example.com', 'password123').subscribe();
    const request = http.expectOne(`${API_BASE_URL}/auth/login`);
    expect(request.request.withCredentials).toBe(true);
    expect(request.request.body).toEqual({ email: 'ana@example.com', password: 'password123' });
    request.flush(response);
    expect(auth.token()).toBe('test-token');
    expect(auth.user()?.name).toBe('Ana');
  });

  it('recovers an existing session using the refresh cookie and CSRF header', () => {
    let restored = false;
    auth.ensureSession().subscribe(ok => restored = ok);
    const request = http.expectOne(`${API_BASE_URL}/auth/refresh`);
    expect(request.request.withCredentials).toBe(true);
    expect(request.request.headers.get('X-Requested-With')).toBe('XMLHttpRequest');
    request.flush(response);
    expect(restored).toBe(true);
    expect(auth.user()?.email).toBe('ana@example.com');
  });
});
