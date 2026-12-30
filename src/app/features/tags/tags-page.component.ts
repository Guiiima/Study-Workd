import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { API_BASE_URL } from '../../core/config/api.config';
import { apiError } from '../../core/http/api-error';
import { Tag } from '../../core/http/api.models';
import { EmptyVisualComponent } from '../../shared/ui/empty-visual/empty-visual.component';
import { LibraryTabsComponent } from '../../shared/ui/library-tabs/library-tabs.component';

@Component({
  selector: 'app-tags-page', imports: [RouterLink, EmptyVisualComponent, LibraryTabsComponent],
  template: `<app-library-tabs /><div class="page-heading"><div><p class="eyebrow">Organização</p><h1>Tags</h1><p>As tags são criadas ao salvar flashcards.</p></div><a class="button" routerLink="/flashcards/new">Criar flashcard</a></div>
    @if (loading()) { <p class="panel">Carregando tags...</p> }
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></p> }
    @if (success()) { <p class="feedback" role="status">Tag excluída.</p> }
    @if (!loading() && !tags().length && !error()) { <div class="panel empty"><app-empty-visual icon="tag" /><h2>Sem tags ainda</h2><p>Inclua tags ao criar ou editar um flashcard.</p><a class="button" routerLink="/flashcards">Ver flashcards</a></div> }
    <div class="list">@for (tag of tags(); track tag.id) { <div class="panel item"><div><h3>#{{ tag.name }}</h3><p>{{ tag.cardCount }} cards associados</p></div><button class="button small danger" (click)="remove(tag)">Excluir</button></div> }</div>`,
  styles: [`.list > .panel { border-left: 3px solid #aa91e8; } .item h3 { color: #3f247d; font-size: 1.08rem; }`],
})
export class TagsPageComponent {
  private http = inject(HttpClient);
  readonly tags = signal<Tag[]>([]); readonly loading = signal(true); readonly error = signal(''); readonly success = signal(false);
  constructor() { this.load(); }
  load() { this.loading.set(true); this.error.set(''); this.http.get<Tag[]>(`${API_BASE_URL}/tags`).subscribe({ next: tags => { this.tags.set(tags); this.loading.set(false); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
  remove(tag: Tag) { if (!window.confirm(`Excluir a tag #${tag.name} dos cards associados?`)) return; this.http.delete<void>(`${API_BASE_URL}/tags/${tag.id}`).subscribe({ next: () => { this.success.set(true); this.load(); }, error: e => this.error.set(apiError(e)) }); }
}
