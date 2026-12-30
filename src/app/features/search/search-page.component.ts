import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { API_BASE_URL } from '../../core/config/api.config';
import { apiError } from '../../core/http/api-error';
import { SearchResult } from '../../core/http/api.models';

@Component({
  selector: 'app-search-page', imports: [RouterLink],
  template: `<div class="page-heading"><div><p class="eyebrow">Busca</p><h1>Resultados para “{{ query() }}”</h1><p>Grupos, decks e flashcards encontrados.</p></div></div>
    @if (loading()) { <p class="panel">Buscando...</p> }
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></p> }
    @if (data(); as result) {
      <h2>Grupos</h2><div class="list">@for (item of result.groups; track item.id) { <a class="panel" [routerLink]="['/groups', item.id]">{{ item.name }} · {{ item.deckCount }} decks</a> } @if (!result.groups.length) { <p class="muted">Nenhum grupo encontrado.</p> }</div>
      <h2 class="section-title">Decks</h2><div class="list">@for (item of result.decks; track item.id) { <a class="panel" [routerLink]="['/decks', item.id]">{{ item.name }} · {{ item.groupName }}</a> } @if (!result.decks.length) { <p class="muted">Nenhum deck encontrado.</p> }</div>
      <h2 class="section-title">Flashcards</h2><div class="list">@for (item of result.cards.items; track item.id) { <a class="panel" [routerLink]="['/flashcards', item.id, 'edit']">{{ item.front }} <span class="muted">· {{ item.deckName }}</span></a> } @if (!result.cards.items.length) { <p class="muted">Nenhum flashcard encontrado.</p> }</div>
      @if (result.cards.hasNext) { <button class="button secondary more" (click)="next()">Mais flashcards</button> }
    }`, styles: [`.section-title { margin: 32px 0 16px; } .list > a.panel { display: block; color: #2b1a50; font-weight: 650; transition: border-color .18s, background .18s; } .list > a.panel:hover { border-color: #bca9e9; background: #fcfaff; text-decoration: none; } .more { margin-top: 16px; }`],
})
export class SearchPageComponent {
  private route = inject(ActivatedRoute); private http = inject(HttpClient);
  readonly query = signal(''); readonly data = signal<SearchResult | null>(null); readonly loading = signal(true); readonly error = signal(''); readonly page = signal(0);
  constructor() { this.route.queryParamMap.subscribe(params => { this.query.set(params.get('q') || ''); this.page.set(0); this.data.set(null); this.load(); }); }
  load() { if (!this.query()) { this.loading.set(false); return; } this.loading.set(true); this.error.set(''); this.http.get<SearchResult>(`${API_BASE_URL}/search`, { params: { q: this.query(), page: this.page() } }).subscribe({ next: result => { this.data.set(this.page() ? { ...result, cards: { ...result.cards, items: [...(this.data()?.cards.items || []), ...result.cards.items] } } : result); this.loading.set(false); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
  next() { this.page.update(v => v + 1); this.load(); }
}
