import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthPageComponent } from './auth-page.component';
import { API_BASE_URL } from '../config/api.config';

describe('AuthPageComponent', () => {
  it('allows login with email and password without a hidden name field', () => {
    TestBed.configureTestingModule({ imports: [AuthPageComponent], providers: [provideHttpClient(), provideRouter([])] });
    const fixture = TestBed.createComponent(AuthPageComponent);
    fixture.componentInstance.form.patchValue({ email: 'ana@example.com', password: 'password123' });
    fixture.detectChanges();
    expect(fixture.componentInstance.form.valid).toBe(true);
    expect((fixture.nativeElement as HTMLElement).querySelector('button.primary-action')?.hasAttribute('disabled')).toBe(false);
  });

  it('enables cadastro and submits the register payload to the API', () => {
    TestBed.configureTestingModule({
      imports: [AuthPageComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { routeConfig: { path: 'register' }, queryParamMap: { get: () => null } } } }],
    });
    const fixture = TestBed.createComponent(AuthPageComponent);
    fixture.componentInstance.form.patchValue({ name: 'Ana', email: 'ana@example.com', password: 'password123', timezone: 'America/Sao_Paulo' });
    fixture.detectChanges();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button.primary-action') as HTMLButtonElement;
    expect(button.disabled).toBe(false);
    button.click();
    const http = TestBed.inject(HttpTestingController);
    const request = http.expectOne(`${API_BASE_URL}/auth/register`);
    expect(request.request.method).toBe('POST');
    expect(request.request.withCredentials).toBe(true);
    expect(request.request.body).toEqual({ name: 'Ana', email: 'ana@example.com', password: 'password123', timezone: 'America/Sao_Paulo' });
    request.flush({ detail: 'Email already registered' }, { status: 409, statusText: 'Conflict' });
    http.verify();
  });
});
