import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../../../core/config/api.config';
import { QueuePreview, Rating, ResumableSession, ReviewResult, SessionSummary, StartedSession, StudyMode } from '../../../core/http/api.models';

export interface StudyFilter { mode: StudyMode; groupId?: string; deckIds?: string[]; sizePreset?: 'SHORT' | 'MEDIUM' | 'GOOD' | 'IDEAL'; }

@Injectable({ providedIn: 'root' })
export class StudyService {
  private http = inject(HttpClient);
  preview(filter: StudyFilter) {
    let params = new HttpParams().set('mode', filter.mode);
    if (filter.groupId) params = params.set('groupId', filter.groupId);
    if (filter.deckIds?.length) params = params.set('deckIds', filter.deckIds.join(','));
    return this.http.get<QueuePreview>(`${API_BASE_URL}/study/queue/preview`, { params });
  }
  start(filter: StudyFilter) { return this.http.post<StartedSession>(`${API_BASE_URL}/study/sessions`, filter); }
  review(sessionId: string, cardId: string, rating: Rating, idempotencyKey: string, reviewDurationMs: number) {
    return this.http.post<ReviewResult>(`${API_BASE_URL}/study/sessions/${sessionId}/reviews`, { cardId, rating, idempotencyKey, reviewDurationMs });
  }
  finish(id: string) { return this.http.post<SessionSummary>(`${API_BASE_URL}/study/sessions/${id}/finish`, {}); }
  get(id: string) { return this.http.get<SessionSummary>(`${API_BASE_URL}/study/sessions/${id}`); }
  active() { return this.http.get<ResumableSession>(`${API_BASE_URL}/study/sessions/active`); }
  resume(id: string) { return this.http.get<ResumableSession>(`${API_BASE_URL}/study/sessions/${id}/resume`); }
}
