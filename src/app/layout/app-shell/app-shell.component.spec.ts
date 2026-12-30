import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { User } from '../../core/http/api.models';
import { AppShellComponent } from './app-shell.component';

describe('AppShellComponent account menu', () => {
  it('opens quick settings and saves supported profile fields', () => {
    const user: User = { id: '1', name: 'Ana', email: 'ana@example.com', timezone: 'America/Sao_Paulo', dailyNewLimit: 20, dailyReviewLimit: 100, desiredRetention: 0.9, createdAt: '', updatedAt: '' };
    const currentUser = signal<User | null>(user);
    let submitted: unknown;
    TestBed.configureTestingModule({
      imports: [AppShellComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: {
        user: currentUser,
        updateProfile: (changes: unknown) => { submitted = changes; return of(user); },
        logout: () => of(void 0),
      } }],
    });
    const fixture = TestBed.createComponent(AppShellComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const toggle = root.querySelector<HTMLButtonElement>('.profile');
    toggle?.click();
    fixture.detectChanges();
    expect(toggle?.getAttribute('aria-expanded')).toBe('true');
    expect(root.querySelector('#account-menu')).not.toBeNull();

    fixture.componentInstance.quickSettings.patchValue({ dailyNewLimit: 15, dailyReviewLimit: 80, desiredRetention: 0.88 });
    root.querySelector<HTMLButtonElement>('.save-quick')?.click();
    fixture.detectChanges();
    expect(submitted).toEqual({ dailyNewLimit: 15, dailyReviewLimit: 80, desiredRetention: 0.88 });
    expect(root.querySelector('[role="status"]')?.textContent).toContain('Ajustes salvos');

    fixture.componentInstance.closeMenuOnEscape();
    fixture.detectChanges();
    expect(root.querySelector('#account-menu')).toBeNull();
  });
});
