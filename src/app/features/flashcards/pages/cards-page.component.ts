import { Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiError } from '../../../core/http/api-error';
import { Card, CardDetail, CardInput, Deck, Page, ReviewItem } from '../../../core/http/api.models';
import { DecksService } from '../../decks/data-access/decks.service';
import { CardsService } from '../data-access/cards.service';
import { EmptyVisualComponent } from '../../../shared/ui/empty-visual/empty-visual.component';
import { LibraryTabsComponent } from '../../../shared/ui/library-tabs/library-tabs.component';

@Component({
  selector: 'app-cards-page', imports: [ReactiveFormsModule, RouterLink, EmptyVisualComponent, LibraryTabsComponent],
  template: `
    <app-library-tabs />
    <div class="page-heading"><div><p class="eyebrow">Sua biblioteca</p><h1>Flashcards</h1><p>Consulte, edite e organize o que você quer lembrar.</p></div><div class="form-actions"><a class="button secondary" routerLink="/flashcards/bulk">Criar vários</a><a class="button" routerLink="/flashcards/new" [queryParams]="{ deckId: deckId() }">+ Novo card</a></div></div>
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></p> }
    @if (success()) { <p class="feedback" role="status">{{ success() }}</p> }
    @if (loading()) { <p class="panel">Carregando flashcards...</p> }
    @else if (!decks().length && !error()) { <div class="panel empty"><app-empty-visual /><h2>Crie um deck para começar</h2><p>Os flashcards são organizados dentro de decks.</p><a class="button" routerLink="/decks">Ver decks</a></div> }
    @else {
      <label class="field selector">Deck<select [value]="deckId()" (change)="selectDeck($event)">@for (deck of decks(); track deck.id) { <option [value]="deck.id">{{ deck.name }}</option> }</select></label>
      @if (cards()?.items?.length) { <div class="list">@for (card of cards()!.items; track card.id) {
        <article class="panel card"><div class="item"><div><span class="pill">{{ card.srs.state }}</span>@for (tag of card.tags; track tag) { <span class="pill">#{{ tag }}</span> }<h2>{{ card.front }}</h2></div><div class="row-actions"><button class="button small secondary" (click)="toggle(card.id)">{{ revealed() === card.id ? 'Ocultar' : 'Ver resposta' }}</button><a class="button small secondary" [routerLink]="['/flashcards', card.id, 'edit']">Editar</a><button class="button small danger" (click)="remove(card)">Excluir</button></div></div>
          @if (revealed() === card.id) { <div class="answer"><strong>Resposta</strong><p>{{ card.back }}</p>@if (card.explanation) { <p class="muted">{{ card.explanation }}</p> }<a [routerLink]="['/flashcards', card.id, 'reviews']">Histórico de revisões →</a></div> }
        </article>
      }</div><div class="pagination"><button class="button small secondary" [disabled]="page() === 0" (click)="changePage(page() - 1)">Anterior</button><span>Página {{ page() + 1 }} de {{ cards()!.totalPages }}</span><button class="button small secondary" [disabled]="!cards()!.hasNext" (click)="changePage(page() + 1)">Próxima</button></div> }
      @else if (!error()) { <div class="panel empty"><app-empty-visual /><h2>Este deck ainda não tem cards</h2><p>Crie perguntas e respostas para começar a estudar.</p><a class="button" routerLink="/flashcards/new" [queryParams]="{ deckId: deckId() }">Criar flashcard</a></div> }
    }
  `, styles: [`.selector { max-width: 420px; } .card { border-left: 3px solid #c4b5f0; } .card h2 { margin: 15px 0 0; white-space: pre-wrap; line-height: 1.4; } .answer { border-top: 1px solid #eeeaf5; margin-top: 20px; padding: 20px; border-radius: 0 0 10px 10px; background: #faf8ff; white-space: pre-wrap; } .answer p { margin: 8px 0; }`],
})
export class CardsPageComponent {
  private service = inject(CardsService); private decksService = inject(DecksService); private route = inject(ActivatedRoute);
  readonly decks = signal<Deck[]>([]); readonly deckId = signal(''); readonly cards = signal<Page<Card> | null>(null); readonly page = signal(0);
  readonly revealed = signal<string | null>(null); readonly loading = signal(true); readonly error = signal(''); readonly success = signal('');
  constructor() { this.load(); }
  load() { this.loading.set(true); this.error.set(''); this.decksService.all().subscribe({ next: decks => { this.decks.set(decks); const requested = this.route.snapshot.queryParamMap.get('deckId'); const preferred = requested || this.deckId(); this.deckId.set(decks.find(d => d.id === preferred)?.id || decks[0]?.id || ''); if (this.deckId()) this.loadCards(); else this.loading.set(false); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
  loadCards() { this.loading.set(true); this.error.set(''); this.service.byDeck(this.deckId(), this.page()).subscribe({ next: data => { this.cards.set(data); this.loading.set(false); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
  selectDeck(event: Event) { this.deckId.set((event.target as HTMLSelectElement).value); this.page.set(0); this.revealed.set(null); this.loadCards(); }
  changePage(page: number) { this.page.set(page); this.revealed.set(null); this.loadCards(); }
  toggle(id: string) { this.revealed.set(this.revealed() === id ? null : id); }
  remove(card: Card) { if (!window.confirm('Excluir este flashcard e seu histórico de revisões?')) return; this.service.delete(card.id).subscribe({ next: () => { this.success.set('Flashcard excluído.'); this.loadCards(); }, error: e => this.error.set(apiError(e)) }); }
}

@Component({
  selector: 'app-card-form', imports: [ReactiveFormsModule, RouterLink, LibraryTabsComponent],
  template: `
    <app-library-tabs />
    <div class="page-heading"><div><a routerLink="/flashcards" [queryParams]="{ deckId: form.controls.deckId.value }">← Flashcards</a><h1>{{ id ? 'Editar flashcard' : 'Novo flashcard' }}</h1><p>Escreva uma pergunta clara e uma resposta que ajude na revisão.</p></div></div>
    @if (loading()) { <p class="panel">Carregando...</p> }
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></p> }
    @if (createdCount()) { <p class="feedback" role="status">{{ createdCount() }} {{ createdCount() === 1 ? 'flashcard criado' : 'flashcards criados' }}. Continue adicionando ao mesmo deck.</p> }
    @if (!loading() && decks().length) { <form class="panel editor" [formGroup]="form" (ngSubmit)="save()">
      <label class="field">Deck<select formControlName="deckId" [disabled]="!!id">@for (deck of decks(); track deck.id) { <option [value]="deck.id">{{ deck.name }}</option> }</select></label>
      @if (id) { <p class="muted">Para mover um card para outro deck, ainda não há operação no backend.</p> }
      <label class="field">Pergunta<textarea #frontInput formControlName="front" maxlength="10000" required></textarea></label>
      <label class="field">Resposta<textarea formControlName="back" maxlength="10000" required></textarea></label>
      <details class="advanced" [open]="!!id"><summary>Mais opções: tags, explicação e dificuldade</summary>
        <label class="field">Explicação (opcional)<textarea formControlName="explanation" maxlength="10000"></textarea></label>
        <label class="field">Tags (separadas por vírgula)<input formControlName="tags" placeholder="ex.: álgebra, prova" /></label>
        <label class="field">Dificuldade inicial<select formControlName="initialDifficulty"><option value="">Automática</option><option value="EASY">Fácil</option><option value="MEDIUM">Média</option><option value="HARD">Difícil</option></select></label>
        <label class="checkbox"><input type="checkbox" formControlName="suspended" /> Suspender card das revisões</label>
      </details>
      <div class="form-actions"><button class="button" [disabled]="form.invalid || saving()">{{ saving() ? 'Salvando...' : 'Salvar flashcard' }}</button>@if (!id) { <button type="button" class="button secondary" [disabled]="form.invalid || saving()" (click)="save(true)">Salvar e criar outro</button> }<a class="button secondary" routerLink="/flashcards" [queryParams]="{ deckId: form.controls.deckId.value }">Voltar aos cards</a></div>
    </form> }
    @if (!loading() && !decks().length && !error()) { <div class="panel empty"><h2>Nenhum deck disponível</h2><a class="button" routerLink="/decks">Criar deck</a></div> }
  `, styles: [`.editor { max-width: 820px; border-top: 3px solid #6a39d6; } .editor textarea { min-height: 124px; } .checkbox { display: flex; align-items: center; gap: 9px; margin-bottom: 22px; color: #352953; } .advanced { border-top: 1px solid #eeeaf5; padding: 18px 0; margin: 8px 0 16px; } .advanced summary { cursor: pointer; color: #5932b9; font-weight: 650; } .advanced[open] summary { margin-bottom: 20px; }`],
})
export class CardFormComponent {
  @ViewChild('frontInput') private frontInput?: ElementRef<HTMLTextAreaElement>;
  private service = inject(CardsService); private decksService = inject(DecksService); private route = inject(ActivatedRoute); private router = inject(Router); private fb = inject(FormBuilder);
  readonly id = this.route.snapshot.paramMap.get('id'); readonly decks = signal<Deck[]>([]); readonly current = signal<CardDetail | null>(null);
  readonly loading = signal(true); readonly saving = signal(false); readonly error = signal('');
  readonly createdCount = signal(0);
  readonly form = this.fb.nonNullable.group({ deckId: ['', Validators.required], front: ['', [Validators.required, Validators.maxLength(10000)]], back: ['', [Validators.required, Validators.maxLength(10000)]], explanation: [''], tags: [''], initialDifficulty: [''], suspended: [false] });
  constructor() { this.load(); }
  load() { this.loading.set(true); this.error.set(''); this.decksService.all().subscribe({ next: decks => { this.decks.set(decks); if (this.id) this.service.get(this.id).subscribe({ next: card => { this.current.set(card); this.form.setValue({ deckId: card.deckId, front: card.front, back: card.back, explanation: card.explanation || '', tags: card.tags.join(', '), initialDifficulty: card.initialDifficulty || '', suspended: card.suspended }); this.loading.set(false); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); else { this.form.controls.deckId.setValue(this.route.snapshot.queryParamMap.get('deckId') || decks[0]?.id || ''); this.loading.set(false); } }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
  save(continueEditing = false) {
    if (this.form.invalid) return;
    const value = this.form.getRawValue(); const old = this.current();
    const input: CardInput = { front: value.front.trim(), back: value.back.trim(), explanation: value.explanation.trim() || null, type: old?.type || 'FLASHCARD', initialDifficulty: (value.initialDifficulty || null) as CardInput['initialDifficulty'], tags: [...new Set(value.tags.split(',').map(t => t.trim()).filter(Boolean))], sourceId: old?.sourceId || null, sourceReference: old?.sourceReference || null, metadata: old?.metadata || {}, suspended: value.suspended };
    if (input.tags.length > 50) { this.error.set('Use no máximo 50 tags.'); return; }
    this.saving.set(true); this.error.set('');
    const action = this.id ? this.service.update(this.id, input) : this.service.create(value.deckId, input);
    action.subscribe({ next: () => {
      this.saving.set(false);
      if (continueEditing && !this.id) {
        this.createdCount.update(count => count + 1);
        this.form.patchValue({ front: '', back: '', explanation: '', initialDifficulty: '', suspended: false });
        this.form.markAsPristine();
        this.frontInput?.nativeElement.focus();
      } else void this.router.navigate(['/flashcards'], { queryParams: { deckId: value.deckId } });
    }, error: e => { this.error.set(apiError(e)); this.saving.set(false); } });
  }
}

@Component({
  selector: 'app-card-reviews', imports: [RouterLink, EmptyVisualComponent, LibraryTabsComponent],
  template: `<app-library-tabs /><div class="page-heading"><div><a routerLink="/flashcards">← Flashcards</a><h1>Histórico de revisões</h1><p>{{ card()?.front }}</p></div></div>
    @if (loading()) { <p class="panel">Carregando histórico...</p> }
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></p> }
    @if (!loading() && !reviews()?.items?.length && !error()) { <div class="panel empty"><app-empty-visual /><h2>Sem revisões ainda</h2><a class="button" routerLink="/study">Começar a estudar</a></div> }
    @if (reviews()?.items?.length) { <div class="panel table-wrap"><table><thead><tr><th>Data</th><th>Avaliação</th><th>Estado</th><th>Tempo</th></tr></thead><tbody>@for (review of reviews()!.items; track review.id) { <tr><td>{{ review.reviewedAt }}</td><td>{{ review.ratingLabel }}</td><td>{{ review.previousState }} → {{ review.newState }}</td><td>{{ review.reviewDurationMs }} ms</td></tr> }</tbody></table></div><div class="pagination"><button class="button small secondary" [disabled]="page() === 0" (click)="changePage(page() - 1)">Anterior</button>Página {{ page() + 1 }}<button class="button small secondary" [disabled]="!reviews()!.hasNext" (click)="changePage(page() + 1)">Próxima</button></div> }`,
})
export class CardReviewsComponent {
  private route = inject(ActivatedRoute); private service = inject(CardsService);
  readonly id = this.route.snapshot.paramMap.get('id')!; readonly card = signal<CardDetail | null>(null); readonly reviews = signal<Page<ReviewItem> | null>(null); readonly page = signal(0); readonly loading = signal(true); readonly error = signal('');
  constructor() { this.load(); }
  load() { this.loading.set(true); this.error.set(''); this.service.get(this.id).subscribe({ next: card => { this.card.set(card); this.service.reviews(this.id, this.page()).subscribe({ next: data => { this.reviews.set(data); this.loading.set(false); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
  changePage(page: number) { this.page.set(page); this.load(); }
}
