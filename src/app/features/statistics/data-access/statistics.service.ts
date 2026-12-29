import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../../../core/config/api.config';
import { Activity, Overview, Subject } from '../../../core/http/api.models';

@Injectable({ providedIn: 'root' })
export class StatisticsService {
  private http = inject(HttpClient);
  overview() { return this.http.get<Overview>(`${API_BASE_URL}/statistics/overview`); }
  subjects() { return this.http.get<Subject[]>(`${API_BASE_URL}/statistics/subjects`); }
  activity(days = 30) { return this.http.get<Activity[]>(`${API_BASE_URL}/statistics/activity`, { params: { days } }); }
}
