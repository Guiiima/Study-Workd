import { HttpParams, HttpRequest } from '@angular/common/http';
import { beforeEach, describe, expect, it } from 'vitest';
import { CardDetail, Dashboard, Deck, Group, Overview, QueuePreview, SessionSummary, StartedSession } from '../http/api.models';
import { DemoApiService } from './demo-api.service';

const request = (method: string, path: string, body?: unknown) => new HttpRequest(method, `/api/v1/${path}`, body);

describe('DemoApiService', () => {
  let api: DemoApiService;
  beforeEach(() => { api = new DemoApiService(); api.reset(); });

  it('permite criar conteúdo e persiste entre instâncias sem alterar a API real', () => {
    const group = api.handle(request('POST', 'groups', { name: 'Física', description: null, color: '#7755cc', icon: null, sortOrder: null }), 'groups') as Group;
    const deck = api.handle(request('POST', `groups/${group.id}/decks`, { name: 'Mecânica', description: null, sortOrder: null }), `groups/${group.id}/decks`) as Deck;
    const card = api.handle(request('POST', `decks/${deck.id}/cards`, { front: 'O que é força?', back: 'Interação que altera o movimento.', explanation: null, type: 'FLASHCARD', initialDifficulty: null, tags: ['física'], sourceId: null, sourceReference: null, metadata: {}, suspended: false }), `decks/${deck.id}/cards`) as CardDetail;
    const reloaded = new DemoApiService();
    expect((reloaded.handle(request('GET', 'groups'), 'groups') as Group[]).find(item => item.id === group.id)?.cardCount).toBe(1);
    expect((reloaded.handle(request('GET', `cards/${card.id}`), `cards/${card.id}`) as CardDetail).front).toBe('O que é força?');
    expect((reloaded.handle(request('GET', 'dashboard'), 'dashboard') as Dashboard).recentGroups.some(item => item.id === group.id)).toBe(true);
  });

  it('registra uma revisão, evita duplicação e atualiza o progresso', () => {
    const preview = api.handle(new HttpRequest('GET', '/api/v1/study/queue/preview', { params: new HttpParams().set('mode', 'STUDY_NOW') }), 'study/queue/preview') as QueuePreview;
    expect(preview.total).toBeGreaterThan(0);
    const start = api.handle(request('POST', 'study/sessions', { mode: 'STUDY_NOW', sizePreset: 'SHORT' }), 'study/sessions') as StartedSession;
    const cardId = start.cards[0].cardId;
    const before = (api.handle(request('GET', 'statistics/overview'), 'statistics/overview') as Overview).totalStudyTimeMs;
    const path = `study/sessions/${start.sessionId}/reviews`;
    api.handle(request('POST', path, { cardId, rating: 'GOOD', idempotencyKey: 'same', reviewDurationMs: 1200 }), path);
    api.handle(request('POST', path, { cardId, rating: 'GOOD', idempotencyKey: 'same', reviewDurationMs: 1200 }), path);
    const summary = api.handle(request('GET', `study/sessions/${start.sessionId}`), `study/sessions/${start.sessionId}`) as SessionSummary;
    expect(summary.studiedCount).toBe(1);
    expect((api.handle(request('GET', 'statistics/overview'), 'statistics/overview') as Overview).totalStudyTimeMs).toBe(before + 1200);
    expect((api.handle(request('GET', `study/sessions/${start.sessionId}/resume`), `study/sessions/${start.sessionId}/resume`) as { nextIndex: number }).nextIndex).toBe(1);
  });
});
