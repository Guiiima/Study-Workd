import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, concatMap, from, of, tap, toArray } from 'rxjs';
import { apiError } from '../../../core/http/api-error';
import { CardInput, Deck } from '../../../core/http/api.models';
import { LibraryTabsComponent } from '../../../shared/ui/library-tabs/library-tabs.component';
import { DecksService } from '../../decks/data-access/decks.service';
import { CardsService } from '../data-access/cards.service';
import { DraftCard, parseBulkCards } from './bulk-cards.parser';

@Component({
  selector: 'app-bulk-cards-page',
  imports: [ReactiveFormsModule, RouterLink, LibraryTabsComponent],
  template: `<app-library-tabs />
    <div class="page-heading"><div><p class="eyebrow">Biblioteca</p><h1>Criar vários flashcards</h1><p>Cole perguntas e respostas de uma planilha. Cada linha cria um card.</p></div></div>
    @if (loading()) { <p class="panel" role="status">Carregando decks...</p> }
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} @if (loadingError()) { <button class="button small secondary" (click)="load()">Tentar novamente</button> }</p> }
    @if (success()) { <p class="feedback" role="status">{{ success() }}</p> }
    @if (!loading() && !decks().length && !loadingError()) { <div class="panel empty"><h2>Crie um deck primeiro</h2><p>Os novos cards precisam de um deck.</p><a class="button" routerLink="/decks">Abrir decks</a></div> }
    @if (!loading() && decks().length) {
      <div class="bulk-grid"><form class="panel" [formGroup]="form" (ngSubmit)="save()">
        <label class="field">Deck<select formControlName="deckId">@for (deck of decks(); track deck.id) { <option [value]="deck.id">{{ deck.name }}</option> }</select></label>
        <label class="field">Pergunta e resposta por linha<textarea formControlName="text" rows="12" placeholder="O que é revisão espaçada?&#9;Revisar no momento certo.&#10;Qual é o conceito principal?&#9;Uma resposta curta."></textarea></label>
        <p class="muted">Separe pergunta e resposta com a tecla Tab. Você pode copiar duas colunas de uma planilha. Até 100 cards por envio.</p>
        @if (invalidLines().length) { <p class="feedback error" role="alert">Corrija as linhas {{ invalidLines().join(', ') }}: cada uma precisa de uma pergunta e uma resposta separadas por Tab (máximo de 10.000 caracteres por campo).</p> }
        <div class="form-actions"><button class="button" [disabled]="saving() || form.invalid || !drafts().length || !!invalidLines().length || drafts().length > 100">{{ saving() ? 'Criando...' : 'Criar ' + drafts().length + ' cards' }}</button><a class="button secondary" routerLink="/flashcards">Voltar</a></div>
        @if (saving()) { <p class="muted" role="status">{{ created() }} de {{ drafts().length }} enviados...</p> }
      </form>
      <aside class="panel preview"><h2>Prévia</h2><p class="muted">{{ drafts().length }} {{ drafts().length === 1 ? 'card válido' : 'cards válidos' }}</p>
        @for (card of drafts().slice(0, 5); track card.line) { <div class="preview-card"><strong>{{ card.front }}</strong><span>{{ card.back }}</span></div> }
        @if (drafts().length > 5) { <p class="muted">E mais {{ drafts().length - 5 }} cards.</p> }
      </aside></div>
    }
  `,
  styles: [`.bulk-grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(270px, 1fr); align-items: start; gap: 20px; } textarea { min-height: 270px; resize: vertical; } .preview { background: #f8f5ff; } .preview-card { display: grid; gap: 7px; padding: 13px 0; border-bottom: 1px solid #e3dcf4; overflow-wrap: anywhere; } .preview-card span { color: #635b76; } @media (max-width: 900px) { .bulk-grid { grid-template-columns: 1fr; } }`],
})
export class BulkCardsPageComponent {
  private fb = inject(FormBuilder);
  private decksService = inject(DecksService);
  private cardsService = inject(CardsService);
  readonly decks = signal<Deck[]>([]);
  readonly loading = signal(true);
  readonly loadingError = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly created = signal(0);
  readonly form = this.fb.nonNullable.group({ deckId: ['', Validators.required], text: [''] });
  readonly parsed = signal<{ drafts: DraftCard[]; invalid: number[] }>({ drafts: [], invalid: [] });
  readonly drafts = computed(() => this.parsed().drafts);
  readonly invalidLines = computed(() => this.parsed().invalid);

  constructor() { this.form.controls.text.valueChanges.subscribe(text => this.parse(text)); this.load(); }
  load() { this.loading.set(true); this.loadingError.set(false); this.error.set(''); this.decksService.all().subscribe({ next: decks => { this.decks.set(decks); this.form.controls.deckId.setValue(decks[0]?.id || ''); this.loading.set(false); }, error: error => { this.error.set(apiError(error)); this.loadingError.set(true); this.loading.set(false); } }); }
  private parse(text: string) {
    this.parsed.set(parseBulkCards(text));
  }
  save() {
    const rows = this.drafts();
    if (this.form.invalid || this.saving() || !rows.length || rows.length > 100 || this.invalidLines().length) return;
    const deckId = this.form.controls.deckId.value;
    this.saving.set(true); this.error.set(''); this.success.set(''); this.created.set(0);
    from(rows).pipe(concatMap(row => {
      const input: CardInput = { front: row.front, back: row.back, explanation: null, type: 'FLASHCARD', initialDifficulty: null, tags: [], sourceId: null, sourceReference: null, metadata: {}, suspended: false };
      return this.cardsService.create(deckId, input).pipe(tap(() => this.created.update(count => count + 1)));
    }), toArray(), catchError(error => {
      const remaining = rows.slice(this.created());
      this.form.controls.text.setValue(remaining.map(row => `${row.front}\t${row.back}`).join('\n'));
      this.error.set(`${this.created()} cards foram criados. Os restantes continuam no campo para tentar novamente. ${apiError(error)}`);
      this.saving.set(false);
      return of(null);
    })).subscribe(result => {
      if (result === null) return;
      this.form.controls.text.setValue('');
      this.success.set(`${rows.length} cards criados. Você pode colar mais linhas no mesmo deck.`);
      this.saving.set(false);
    });
  }
}
