import { HttpErrorResponse, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {
  Activity, Card, CardDetail, CardInput, Dashboard, Deck, DeckDetail, DeckInput, Group, GroupDetail,
  GroupInput, Overview, Page, QueuedCard, QueuePreview, Rating, ReviewItem, ReviewResult,
  SearchResult, SessionSummary, StartedSession, StudyMode, Subject, Tag, User,
} from '../http/api.models';
import { DEMO_USER } from './demo-mode.service';

interface DemoSession { start: StartedSession; summary: SessionSummary; reviewed: string[]; }
interface DemoData { user: User; groups: Group[]; decks: Deck[]; cards: Card[]; reviews: Record<string, ReviewItem[]>; sessions: DemoSession[]; }
const STORAGE_KEY = 'studyflash-demo-data-v1';
const now = () => new Date().toISOString();
const daysFromNow = (days: number) => new Date(Date.now() + days * 86400000).toISOString();
const uid = () => crypto.randomUUID();
const pageOf = <T>(items: T[], page: number, size: number): Page<T> => ({ items: items.slice(page * size, (page + 1) * size), page, size, totalElements: items.length, totalPages: Math.ceil(items.length / size), hasNext: (page + 1) * size < items.length });

function seed(): DemoData {
  const timestamp = now();
  const groups: Group[] = [
    { id: 'demo-g-bio', name: 'Biologia', description: 'Revisões para o semestre', color: '#6f50d2', icon: null, sortOrder: 0, deckCount: 0, cardCount: 0, dueCount: 0, masteryPercent: 0, createdAt: timestamp, updatedAt: timestamp },
    { id: 'demo-g-hist', name: 'História', description: 'Conteúdos de história geral', color: '#379579', icon: null, sortOrder: 1, deckCount: 0, cardCount: 0, dueCount: 0, masteryPercent: 0, createdAt: timestamp, updatedAt: timestamp },
  ];
  const decks: Deck[] = [
    { id: 'demo-d-cel', groupId: groups[0].id, name: 'Biologia celular', description: 'Estruturas e funções da célula', sortOrder: 0, totalCards: 0, dueCount: 0, learningCount: 0, masteredCount: 0, masteryPercent: 0, createdAt: timestamp, updatedAt: timestamp },
    { id: 'demo-d-gen', groupId: groups[0].id, name: 'Genética', description: 'Conceitos fundamentais', sortOrder: 1, totalCards: 0, dueCount: 0, learningCount: 0, masteredCount: 0, masteryPercent: 0, createdAt: timestamp, updatedAt: timestamp },
    { id: 'demo-d-mod', groupId: groups[1].id, name: 'História moderna', description: 'Eventos e ideias', sortOrder: 0, totalCards: 0, dueCount: 0, learningCount: 0, masteredCount: 0, masteryPercent: 0, createdAt: timestamp, updatedAt: timestamp },
  ];
  const entries: [number, string, string, string[], number][] = [
    [0, 'Qual é a função principal da mitocôndria?', 'Produzir ATP por meio da respiração celular.', ['organelas'], -2],
    [0, 'O que é a membrana plasmática?', 'Uma barreira seletiva que delimita a célula.', ['célula'], -1],
    [0, 'Qual organela participa da síntese de proteínas?', 'O ribossomo.', ['organelas'], 0],
    [0, 'O que diferencia células procarióticas de eucarióticas?', 'Células eucarióticas possuem núcleo delimitado por membrana.', ['célula'], 0],
    [1, 'O que é um gene?', 'Um segmento de DNA que contém informação hereditária.', ['conceitos'], -1],
    [1, 'Qual é a diferença entre genótipo e fenótipo?', 'Genótipo é a composição genética; fenótipo é a característica observável.', ['conceitos'], 0],
    [1, 'O que significa alelo?', 'Uma variante de um gene.', ['conceitos'], 0],
    [2, 'Em que século começou a Revolução Industrial?', 'No século XVIII.', ['revoluções'], -3],
    [2, 'O que foi o Iluminismo?', 'Um movimento intelectual que valorizou a razão e a crítica.', ['ideias'], 0],
  ];
  const cards: Card[] = entries.map(([deck, front, back, tags, due], index) => ({
    id: `demo-c-${index + 1}`, deckId: decks[deck].id, front, back, tags,
    explanation: null, type: 'FLASHCARD', initialDifficulty: index === 4 ? 'HARD' : null,
    sourceId: null, sourceReference: null, metadata: {}, suspended: false,
    srs: { state: due < 0 ? 'REVIEW' : 'NEW', mastered: false, difficult: index === 4, stability: due < 0 ? 3 : 0, difficulty: index === 4 ? 8 : 5, elapsedDays: 0, scheduledDays: 0, reps: due < 0 ? 1 : 0, lapses: 0, lastReviewAt: due < 0 ? daysFromNow(-8) : null, nextReviewAt: daysFromNow(due) },
    createdAt: timestamp, updatedAt: timestamp,
  }));
  const reviews: Record<string, ReviewItem[]> = {};
  [0, 1, 4, 7].forEach((cardIndex, index) => {
    const rating = [3, 3, 1, 4][index];
    const reviewedAt = daysFromNow([-5, -3, -2, -1][index]);
    reviews[cards[cardIndex].id] = [{ id: `demo-r-${index + 1}`, sessionId: null, rating, ratingLabel: ['', 'AGAIN', 'HARD', 'GOOD', 'EASY'][rating], reviewDurationMs: [7000, 8500, 11000, 6200][index], previousState: 'NEW', newState: 'REVIEW', previousStability: 0, newStability: 3, previousDifficulty: 5, newDifficulty: rating === 1 ? 8 : 5, previousIntervalDays: 0, newIntervalDays: 3, reviewedAt }];
    cards[cardIndex].srs.lastReviewAt = reviewedAt;
    if (rating === 1) cards[cardIndex].srs.lapses = 1;
  });
  return { user: { ...DEMO_USER }, groups, decks, cards, reviews, sessions: [] };
}

@Injectable({ providedIn: 'root' })
export class DemoApiService {
  private data: DemoData = this.load();

  private load(): DemoData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const value = JSON.parse(raw) as DemoData;
        if (Array.isArray(value.groups) && Array.isArray(value.decks) && Array.isArray(value.cards) && Array.isArray(value.sessions)) return value;
      }
    } catch { /* Dados antigos ou inválidos: restaura a demonstração inicial. */ }
    const initial = seed(); localStorage.setItem(STORAGE_KEY, JSON.stringify(initial)); return initial;
  }
  reset() { this.data = seed(); this.persist(); }
  private persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data)); }
  private fail(status = 404): never { throw new HttpErrorResponse({ status, statusText: status === 404 ? 'Não encontrado' : 'Requisição inválida', error: { message: status === 404 ? 'Conteúdo não encontrado na demonstração.' : 'Operação indisponível na demonstração.' } }); }
  private required<T>(value: T | undefined): T { return value ?? this.fail(); }
  private active(card: Card) { return !card.suspended && (card.srs.state === 'NEW' || new Date(card.srs.nextReviewAt).getTime() <= Date.now()); }
  private group(id: string): Group { return this.required(this.data.groups.find(group => group.id === id)); }
  private deck(id: string): Deck { return this.required(this.data.decks.find(deck => deck.id === id)); }
  private card(id: string): Card { return this.required(this.data.cards.find(card => card.id === id)); }
  private count(deck: Deck) {
    const cards = this.data.cards.filter(card => card.deckId === deck.id);
    return { ...deck, totalCards: cards.length, dueCount: cards.filter(card => this.active(card)).length, learningCount: cards.filter(card => card.srs.state === 'LEARNING' || card.srs.state === 'RELEARNING').length, masteredCount: cards.filter(card => card.srs.mastered).length, masteryPercent: cards.length ? Math.round(cards.filter(card => card.srs.mastered).length / cards.length * 100) : 0 };
  }
  private groupView(group: Group): Group {
    const decks = this.data.decks.filter(deck => deck.groupId === group.id).map(deck => this.count(deck));
    const total = decks.reduce((sum, deck) => sum + deck.totalCards, 0);
    return { ...group, deckCount: decks.length, cardCount: total, dueCount: decks.reduce((sum, deck) => sum + deck.dueCount, 0), masteryPercent: total ? Math.round(decks.reduce((sum, deck) => sum + deck.masteredCount, 0) / total * 100) : 0 };
  }
  private deckDetail(deck: Deck): DeckDetail {
    const cards = this.data.cards.filter(card => card.deckId === deck.id);
    return { ...this.count(deck), newCount: cards.filter(card => card.srs.state === 'NEW').length, reviewCount: cards.filter(card => card.srs.state === 'REVIEW').length, relearningCount: cards.filter(card => card.srs.state === 'RELEARNING').length, suspendedCount: cards.filter(card => card.suspended).length };
  }
  private cardDetail(card: Card): CardDetail {
    const reviews = this.data.reviews[card.id] || [];
    return { ...card, reviewSummary: { totalReviews: reviews.length, passedReviews: reviews.filter(review => review.rating > 1).length, failedReviews: reviews.filter(review => review.rating === 1).length, lastReviewedAt: reviews[0]?.reviewedAt || null, lastRating: reviews[0]?.rating || null, recentReviews: reviews.slice(0, 10) } };
  }
  private queue(body: { mode?: string; groupId?: string; deckIds?: string[] }) {
    return this.data.cards.filter(card => this.active(card) && (body.mode !== 'GROUP' || this.data.decks.some(deck => deck.id === card.deckId && deck.groupId === body.groupId)) && (body.mode !== 'DECK' || body.deckIds?.includes(card.deckId)));
  }
  private allReviews() { return Object.values(this.data.reviews).flat(); }
  private overview(): Overview {
    const reviews = this.allReviews(); const studied = this.data.cards.filter(card => card.srs.reps > 0);
    return { retentionRate: reviews.length ? Math.round(reviews.filter(review => review.rating > 1).length / reviews.length * 100) : 0, totalCards: this.data.cards.length, studiedCards: studied.length, masteredCards: studied.filter(card => card.srs.mastered).length, difficultCards: this.data.cards.filter(card => card.srs.difficult).length, forgottenCards: studied.filter(card => card.srs.lapses > 0).length, totalStudyTimeMs: reviews.reduce((sum, review) => sum + review.reviewDurationMs, 0), currentStreak: this.streak(), longestStreak: this.streak() };
  }
  private streak() {
    const dates = new Set(this.allReviews().map(review => review.reviewedAt.slice(0, 10)));
    let day = new Date(); if (!dates.has(day.toISOString().slice(0, 10))) day.setDate(day.getDate() - 1);
    let count = 0; while (dates.has(day.toISOString().slice(0, 10))) { count++; day.setDate(day.getDate() - 1); } return count;
  }
  private dashboard(): Dashboard {
    const queue = this.queue({});
    const dates = Array.from({ length: 7 }, (_, index) => { const date = daysFromNow(index - 6).slice(0, 10); const reviewsCount = this.allReviews().filter(review => review.reviewedAt.startsWith(date)).length; return { date, dayOfWeek: new Date(date).toLocaleDateString('pt-BR', { weekday: 'short' }), studied: reviewsCount > 0, reviewsCount }; });
    return { userName: this.data.user.name, dueCardsCount: queue.filter(card => card.srs.state !== 'NEW').length, overdueCount: queue.filter(card => card.srs.state !== 'NEW').length, dueSoonCount: 0, newCardsCount: queue.filter(card => card.srs.state === 'NEW').length, estimatedMinutes: Math.ceil(queue.length / 2), weeklyDeltaPercent: 0, streak: { current: this.streak(), longest: this.streak(), studiedToday: dates[6].studied, weekDays: dates }, recentGroups: this.data.groups.map(group => this.groupView(group)) };
  }
  private subjects(): Subject[] {
    return this.data.groups.map(group => {
      const decks = this.data.decks.filter(deck => deck.groupId === group.id).map(deck => this.count(deck));
      const cards = this.data.cards.filter(card => decks.some(deck => deck.id === card.deckId));
      const reviews = cards.flatMap(card => this.data.reviews[card.id] || []);
      return { groupId: group.id, groupName: group.name, color: group.color, icon: group.icon, totalCards: cards.length, dueCount: cards.filter(card => this.active(card)).length, masteredCount: cards.filter(card => card.srs.mastered).length, difficultCount: cards.filter(card => card.srs.difficult).length, masteryPercent: cards.length ? Math.round(cards.filter(card => card.srs.mastered).length / cards.length * 100) : 0, totalReviews: reviews.length, passedReviews: reviews.filter(review => review.rating > 1).length, retentionRate: reviews.length ? Math.round(reviews.filter(review => review.rating > 1).length / reviews.length * 100) : 0, decks: decks.map(deck => ({ deckId: deck.id, deckName: deck.name, totalCards: deck.totalCards, dueCount: deck.dueCount, masteryPercent: deck.masteryPercent, retentionRate: 0 })) };
    });
  }
  private activity(days: number): Activity[] {
    return Array.from({ length: Math.min(Math.max(days, 1), 90) }, (_, index) => {
      const date = daysFromNow(index - days + 1).slice(0, 10);
      const reviews = this.allReviews().filter(review => review.reviewedAt.startsWith(date));
      return { date, reviewsCount: reviews.length, passedCount: reviews.filter(review => review.rating > 1).length, failedCount: reviews.filter(review => review.rating === 1).length, durationMs: reviews.reduce((sum, review) => sum + review.reviewDurationMs, 0) };
    }).reverse();
  }

  handle(request: HttpRequest<unknown>, path: string): unknown {
    const parts = path.split('/').filter(Boolean); const method = request.method; const body = request.body as Record<string, unknown> || {};
    const number = (key: string, fallback: number) => Number(request.params.get(key) ?? fallback) || fallback;
    if (parts[0] === 'auth' && parts[1] === 'me') {
      if (method === 'GET') return this.data.user;
      if (method === 'PATCH') { this.data.user = { ...this.data.user, ...body, updatedAt: now() }; this.persist(); return this.data.user; }
    }
    if (path === 'dashboard' && method === 'GET') return this.dashboard();
    if (parts[0] === 'groups') {
      if (parts.length === 1) {
        if (method === 'GET') return this.data.groups.map(group => this.groupView(group));
        if (method === 'POST') { const input = body as unknown as GroupInput; const group: Group = { id: uid(), name: input.name, description: input.description, color: input.color || '#6f50d2', icon: input.icon, sortOrder: input.sortOrder ?? this.data.groups.length, deckCount: 0, cardCount: 0, dueCount: 0, masteryPercent: 0, createdAt: now(), updatedAt: now() }; this.data.groups.push(group); this.persist(); return group; }
      }
      const group = this.group(parts[1]);
      if (parts[2] === 'decks') {
        if (method === 'GET') return this.data.decks.filter(deck => deck.groupId === group.id).map(deck => this.count(deck));
        if (method === 'POST') { const input = body as unknown as DeckInput; const deck: Deck = { id: uid(), groupId: group.id, name: input.name, description: input.description, sortOrder: input.sortOrder ?? this.data.decks.length, totalCards: 0, dueCount: 0, learningCount: 0, masteredCount: 0, masteryPercent: 0, createdAt: now(), updatedAt: now() }; this.data.decks.push(deck); this.persist(); return deck; }
      }
      if (parts.length === 2) {
        if (method === 'GET') return { ...this.groupView(group), masteredCount: this.data.cards.filter(card => card.srs.mastered && this.data.decks.some(deck => deck.groupId === group.id && deck.id === card.deckId)).length, decks: this.data.decks.filter(deck => deck.groupId === group.id).map(deck => this.count(deck)), progress: { currentStreak: this.streak(), longestStreak: this.streak(), studiedToday: this.allReviews().some(review => review.reviewedAt.startsWith(now().slice(0, 10))), reviewsLast7Days: 0, accuracyPercentLast7Days: 0, totalDurationMsLast7Days: 0, totalReviews: this.allReviews().length } } satisfies GroupDetail;
        if (method === 'PUT') { Object.assign(group, body, { updatedAt: now() }); this.persist(); return this.groupView(group); }
        if (method === 'DELETE') { const ids = this.data.decks.filter(deck => deck.groupId === group.id).map(deck => deck.id); this.data.cards = this.data.cards.filter(card => !ids.includes(card.deckId)); this.data.decks = this.data.decks.filter(deck => !ids.includes(deck.id)); this.data.groups = this.data.groups.filter(item => item.id !== group.id); this.persist(); return null; }
      }
    }
    if (parts[0] === 'decks') {
      const deck = this.deck(parts[1]);
      if (parts[2] === 'cards') {
        if (method === 'GET') return pageOf(this.data.cards.filter(card => card.deckId === deck.id), number('page', 0), number('size', 20));
        if (method === 'POST') { const input = body as unknown as CardInput; const card = this.newCard(deck.id, input); this.data.cards.push(card); this.persist(); return this.cardDetail(card); }
      }
      if (parts.length === 2) {
        if (method === 'GET') return this.deckDetail(deck);
        if (method === 'PUT') { Object.assign(deck, body, { updatedAt: now() }); this.persist(); return this.deckDetail(deck); }
        if (method === 'DELETE') { this.data.cards = this.data.cards.filter(card => card.deckId !== deck.id); this.data.decks = this.data.decks.filter(item => item.id !== deck.id); this.persist(); return null; }
      }
    }
    if (parts[0] === 'cards') {
      const card = this.card(parts[1]);
      if (parts[2] === 'reviews' && method === 'GET') return pageOf(this.data.reviews[card.id] || [], number('page', 0), 20);
      if (parts.length === 2) {
        if (method === 'GET') return this.cardDetail(card);
        if (method === 'PUT') { Object.assign(card, body, { updatedAt: now() }); this.persist(); return this.cardDetail(card); }
        if (method === 'DELETE') { this.data.cards = this.data.cards.filter(item => item.id !== card.id); delete this.data.reviews[card.id]; this.persist(); return null; }
      }
    }
    if (parts[0] === 'tags') {
      if (parts.length === 1 && method === 'GET') return [...new Set(this.data.cards.flatMap(card => card.tags))].map(name => ({ id: name, name, cardCount: this.data.cards.filter(card => card.tags.includes(name)).length, createdAt: now() } satisfies Tag));
      if (parts.length === 2 && method === 'DELETE') { this.data.cards.forEach(card => { card.tags = card.tags.filter(tag => tag !== decodeURIComponent(parts[1])); }); this.persist(); return null; }
    }
    if (parts[0] === 'statistics' && method === 'GET') {
      if (parts[1] === 'overview') return this.overview();
      if (parts[1] === 'subjects') return this.subjects();
      if (parts[1] === 'activity') return this.activity(number('days', 30));
    }
    if (parts[0] === 'study') return this.study(request, parts, body);
    if (path === 'search' && method === 'GET') {
      const query = (request.params.get('q') || '').toLocaleLowerCase();
      const matches = (value: string) => value.toLocaleLowerCase().includes(query);
      const cards = this.data.cards.filter(card => matches(card.front) || matches(card.back) || card.tags.some(matches));
      return { query, cards: pageOf(cards.map(card => { const deck = this.deck(card.deckId); return { id: card.id, deckId: deck.id, deckName: deck.name, groupName: this.group(deck.groupId).name, front: card.front, back: card.back, tags: card.tags }; }), number('page', 0), 20), decks: this.data.decks.filter(deck => matches(deck.name)).map(deck => ({ id: deck.id, name: deck.name, groupName: this.group(deck.groupId).name, totalCards: this.count(deck).totalCards })), groups: this.data.groups.filter(group => matches(group.name)).map(group => ({ id: group.id, name: group.name, deckCount: this.groupView(group).deckCount })) } satisfies SearchResult;
    }
    return this.fail();
  }

  private newCard(deckId: string, input: CardInput): Card {
    return { ...input, id: uid(), deckId, srs: { state: 'NEW', mastered: false, difficult: input.initialDifficulty === 'HARD', stability: 0, difficulty: 5, elapsedDays: 0, scheduledDays: 0, reps: 0, lapses: 0, lastReviewAt: null, nextReviewAt: now() }, createdAt: now(), updatedAt: now() };
  }
  private study(request: HttpRequest<unknown>, parts: string[], body: Record<string, unknown>): unknown {
    if (parts[1] === 'queue' && parts[2] === 'preview' && request.method === 'GET') {
      const mode = (request.params.get('mode') || 'STUDY_NOW') as StudyMode; const groupId = request.params.get('groupId') || undefined;
      const deckIds = request.params.get('deckIds')?.split(','); const cards = this.queue({ mode, groupId, deckIds });
      const overdue = cards.filter(card => card.srs.state !== 'NEW').length; const newCards = cards.length - overdue;
      return { mode, overdue, dueSoon: 0, newCards, scheduled: 0, total: cards.length, presets: { SHORT: Math.min(50, cards.length), MEDIUM: Math.min(100, cards.length), GOOD: Math.min(150, cards.length), IDEAL: cards.length }, dailyQuotaApplied: false, remainingNewQuota: null, remainingReviewQuota: null, rawTotal: cards.length } satisfies QueuePreview;
    }
    if (parts[1] === 'sessions') {
      if (parts.length === 2 && request.method === 'POST') {
        const filter = body as { mode: StartedSession['mode']; groupId?: string; deckIds?: string[]; sizePreset?: string };
        const limits: Record<string, number> = { SHORT: 50, MEDIUM: 100, GOOD: 150, IDEAL: Infinity };
        const cards: QueuedCard[] = this.queue(filter).slice(0, limits[filter.sizePreset || 'SHORT']).map(card => ({ cardId: card.id, deckId: card.deckId, type: card.type, front: card.front, back: card.back, explanation: card.explanation, initialDifficulty: card.initialDifficulty, metadata: card.metadata, tags: card.tags, srs: { ...card.srs }, bucket: card.srs.state === 'NEW' ? 'NEW' : 'OVERDUE', preview: {} }));
        const start: StartedSession = { sessionId: uid(), mode: filter.mode, sizePreset: filter.sizePreset || 'SHORT', targetCount: cards.length, startedAt: now(), filterSnapshot: { ...filter }, cards };
        const summary: SessionSummary = { sessionId: start.sessionId, mode: start.mode, sizePreset: start.sizePreset, targetCount: cards.length, studiedCount: 0, estimatedRetentionPercent: 0, easyCount: 0, goodCount: 0, hardCount: 0, againCount: 0, totalDurationMs: 0, startedAt: start.startedAt, finishedAt: null, currentStreak: this.streak() };
        this.data.sessions.push({ start, summary, reviewed: [] }); this.persist(); return start;
      }
      if (parts[2] === 'active' && request.method === 'GET') {
        const session = [...this.data.sessions].reverse().find(item => !item.summary.finishedAt);
        return session ? { start: session.start, nextIndex: session.reviewed.length } : null;
      }
      const session = this.required(this.data.sessions.find(item => item.start.sessionId === parts[2]));
      if (parts[3] === 'resume' && request.method === 'GET') return { start: session.start, nextIndex: session.reviewed.length };
      if (parts[3] === 'finish' && request.method === 'POST') { session.summary.finishedAt = now(); session.summary.currentStreak = this.streak(); this.persist(); return session.summary; }
      if (parts[3] === 'reviews' && request.method === 'POST') {
        const cardId = String(body['cardId']); const rating = body['rating'] as Rating;
        const card = this.card(cardId); if (session.summary.finishedAt || !session.start.cards.some(item => item.cardId === cardId)) return this.fail(400);
        if (session.reviewed.includes(cardId)) { const previous = this.data.reviews[cardId]?.find(review => review.sessionId === session.start.sessionId); return { reviewId: previous?.id || '', cardId, rating, nextReviewAt: card.srs.nextReviewAt, newState: card.srs.state, mastered: card.srs.mastered } satisfies ReviewResult; }
        const score = { AGAIN: 1, HARD: 2, GOOD: 3, EASY: 4 }[rating]; if (!score) return this.fail(400);
        const previous = { ...card.srs }; const interval = { AGAIN: 1, HARD: 2, GOOD: 5, EASY: 10 }[rating];
        card.srs = { ...card.srs, state: score === 1 ? 'RELEARNING' : 'REVIEW', mastered: score === 4, difficult: score <= 2, reps: card.srs.reps + 1, lapses: card.srs.lapses + (score === 1 ? 1 : 0), stability: interval, difficulty: score <= 2 ? 8 : 4, scheduledDays: interval, lastReviewAt: now(), nextReviewAt: daysFromNow(interval) };
        const review: ReviewItem = { id: uid(), sessionId: session.start.sessionId, rating: score, ratingLabel: rating, reviewDurationMs: Number(body['reviewDurationMs']) || 0, previousState: previous.state, newState: card.srs.state, previousStability: previous.stability, newStability: card.srs.stability, previousDifficulty: previous.difficulty, newDifficulty: card.srs.difficulty, previousIntervalDays: previous.scheduledDays, newIntervalDays: interval, reviewedAt: now() };
        this.data.reviews[cardId] = [review, ...(this.data.reviews[cardId] || [])]; session.reviewed.push(cardId);
        session.summary.studiedCount++; session.summary.totalDurationMs += review.reviewDurationMs;
        const countKey = { AGAIN: 'againCount', HARD: 'hardCount', GOOD: 'goodCount', EASY: 'easyCount' }[rating] as 'againCount' | 'hardCount' | 'goodCount' | 'easyCount'; session.summary[countKey]++;
        session.summary.estimatedRetentionPercent = Math.round((session.summary.goodCount + session.summary.easyCount + session.summary.hardCount) / session.summary.studiedCount * 100);
        this.persist(); return { reviewId: review.id, cardId, rating, nextReviewAt: card.srs.nextReviewAt, newState: card.srs.state, mastered: card.srs.mastered } satisfies ReviewResult;
      }
      if (parts.length === 3 && request.method === 'GET') return session.summary;
    }
    return this.fail();
  }
}
