import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { API_BASE_URL } from '../../../core/config/api.config';
import { Card, CardDetail, CardInput, Page, ReviewItem } from '../../../core/http/api.models';

@Injectable({ providedIn: 'root' })
export class CardsService {
  private http = inject(HttpClient);
  byDeck(deckId: string, page = 0, size = 20) {
    return this.http.get<Page<Card>>(`${API_BASE_URL}/decks/${deckId}/cards`, { params: new HttpParams().set('page', page).set('size', size) });
  }
  get(id: string) { return this.http.get<CardDetail>(`${API_BASE_URL}/cards/${id}`); }
  create(deckId: string, input: CardInput) { return this.http.post<CardDetail>(`${API_BASE_URL}/decks/${deckId}/cards`, input); }
  update(id: string, input: CardInput) { return this.http.put<CardDetail>(`${API_BASE_URL}/cards/${id}`, input); }
  delete(id: string) { return this.http.delete<void>(`${API_BASE_URL}/cards/${id}`); }
  reviews(id: string, page = 0) { return this.http.get<Page<ReviewItem>>(`${API_BASE_URL}/cards/${id}/reviews`, { params: { page } }); }
}
