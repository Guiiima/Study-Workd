import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../../../core/config/api.config';
import { Dashboard } from '../../../core/http/api.models';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  get() { return this.http.get<Dashboard>(`${API_BASE_URL}/dashboard`); }
}
