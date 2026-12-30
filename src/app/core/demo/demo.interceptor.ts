import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { defer, of, throwError } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { DemoApiService } from './demo-api.service';
import { DemoModeService } from './demo-mode.service';

export const demoInterceptor: HttpInterceptorFn = (request, next) => {
  if (!inject(DemoModeService).enabled() || !request.url.startsWith(`${API_BASE_URL}/`)) return next(request);
  const api = inject(DemoApiService);
  const path = request.url.slice(API_BASE_URL.length + 1).split('?')[0];
  return defer(() => {
    try { return of(new HttpResponse({ status: 200, body: api.handle(request, path) })); }
    catch (error) { return throwError(() => error); }
  });
};
