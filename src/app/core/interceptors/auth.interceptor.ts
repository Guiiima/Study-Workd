import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService, SKIP_AUTH_REFRESH } from '../auth/auth.service';
import { API_BASE_URL } from '../config/api.config';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(API_BASE_URL)) return next(request);
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token();
  const prepared = request.clone({
    withCredentials: true,
    setHeaders: token ? { Authorization: `Bearer ${token}` } : {},
  });
  return next(prepared).pipe(catchError(error => {
    if (auth.isLocalAccess() || !(error instanceof HttpErrorResponse) || error.status !== 401 || request.context.get(SKIP_AUTH_REFRESH) || request.url.includes('/auth/')) {
      return throwError(() => error);
    }
    return auth.refresh().pipe(switchMap(ok => {
      if (!ok) {
        void router.navigate(['/login']);
        return throwError(() => error);
      }
      return next(request.clone({ withCredentials: true, setHeaders: { Authorization: `Bearer ${auth.token()}` } }));
    }));
  }));
};
