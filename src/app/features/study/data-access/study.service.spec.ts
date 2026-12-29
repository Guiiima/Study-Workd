import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { StudyService } from './study.service';
import { API_BASE_URL } from '../../../core/config/api.config';

describe('StudyService', () => {
  let service: StudyService;
  let http: HttpTestingController;
  beforeEach(() => { TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] }); service = TestBed.inject(StudyService); http = TestBed.inject(HttpTestingController); });
  afterEach(() => http.verify());

  it('starts a deck scoped session with the backend contract', () => {
    service.start({ mode: 'DECK', deckIds: ['deck-id'], sizePreset: 'SHORT' }).subscribe();
    const request = http.expectOne(`${API_BASE_URL}/study/sessions`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ mode: 'DECK', deckIds: ['deck-id'], sizePreset: 'SHORT' });
    request.flush({ sessionId: 'session-id', mode: 'DECK', sizePreset: 'SHORT', targetCount: 0, startedAt: '', filterSnapshot: {}, cards: [] });
  });

  it('submits an FSRS rating with a stable idempotency key', () => {
    service.review('session-id', 'card-id', 'GOOD', 'request-id', 1234).subscribe();
    const request = http.expectOne(`${API_BASE_URL}/study/sessions/session-id/reviews`);
    expect(request.request.body).toEqual({ cardId: 'card-id', rating: 'GOOD', idempotencyKey: 'request-id', reviewDurationMs: 1234 });
    request.flush({ reviewId: 'review-id', cardId: 'card-id', rating: 'GOOD', nextReviewAt: '', newState: 'REVIEW', mastered: false });
  });
});
