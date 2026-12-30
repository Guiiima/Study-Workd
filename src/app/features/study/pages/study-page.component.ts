import { Component, HostListener, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiError } from '../../../core/http/api-error';
import { Deck, Group, QueuePreview, Rating, ResumableSession, SessionSummary, StartedSession, StudyMode } from '../../../core/http/api.models';
import { DecksService } from '../../decks/data-access/decks.service';
import { GroupsService } from '../../groups/data-access/groups.service';
import { StudyService } from '../data-access/study.service';
import { EmptyVisualComponent } from '../../../shared/ui/empty-visual/empty-visual.component';
import { IconComponent } from '../../../shared/ui/icon/icon.component';

interface SavedSession { start: StartedSession; index: number; pendingKey: string | null; pendingRating: Rating | null; }
const storageKey = (id: string) => `studyflow-session-${id}`;

@Component({
  selector: 'app-study-setup', imports: [ReactiveFormsModule, RouterLink, IconComponent],
  template: `
    <div class="page-heading"><div><p class="eyebrow">Sua rotina</p><h1>Estudar hoje</h1><p>Revise os cards vencidos e aprenda novos conteúdos. Você pode escolher um deck abaixo.</p></div></div>
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="loadPreview()">Tentar novamente</button></p> }
    @if (activeSession(); as active) { <div class="panel resume-notice"><div><strong>Sessão em andamento</strong><p class="muted">Continue de onde parou antes de iniciar outra.</p></div><a class="button secondary" [routerLink]="['/study/session', active.start.sessionId]">Retomar sessão</a></div> }
    <div class="grid two"><form class="panel" [formGroup]="form" (ngSubmit)="start()"><h2>Pronto para começar?</h2><p class="muted">A sessão padrão usa os cards disponíveis para hoje.</p>
      <details class="session-options" [open]="selectedDeck"><summary>Personalizar sessão</summary>
      <label class="field">O que estudar<select formControlName="mode" (change)="loadPreview()"><option value="STUDY_NOW">Estudar agora</option><option value="GROUP">Um grupo</option><option value="DECK">Um deck</option></select></label>
      @if (form.controls.mode.value === 'GROUP') { <label class="field">Grupo<select formControlName="groupId" (change)="loadPreview()">@for (group of groups(); track group.id) { <option [value]="group.id">{{ group.name }}</option> }</select></label> }
      @if (form.controls.mode.value === 'DECK') { <label class="field">Deck<select formControlName="deckId" (change)="loadPreview()">@for (deck of decks(); track deck.id) { <option [value]="deck.id">{{ deck.name }}</option> }</select></label> }
      <label class="field">Tamanho da sessão<select formControlName="sizePreset"><option value="SHORT">Curta (até 50)</option><option value="MEDIUM">Média (até 100)</option><option value="GOOD">Longa (até 150)</option><option value="IDEAL">Todos os disponíveis</option></select></label>
      </details><button class="button" [disabled]="starting() || loading() || !preview()?.total">{{ starting() ? 'Iniciando...' : 'Estudar agora' }}</button>
    </form><div class="panel queue-panel"><span class="queue-icon"><app-icon name="layers" /></span><h2>Fila disponível</h2>@if (loading()) { <p role="status">Carregando fila...</p> } @if (preview(); as queue) { <p class="metric">{{ queue.total }}</p><p class="muted">cards disponíveis nesta seleção</p><div class="list"><p>Vencidos: <strong>{{ queue.overdue }}</strong></p><p>Para breve: <strong>{{ queue.dueSoon }}</strong></p><p>Novos: <strong>{{ queue.newCards }}</strong></p><p>Agendados: <strong>{{ queue.scheduled }}</strong></p></div>@if (!queue.total) { <p class="feedback">Nenhum card disponível. <a routerLink="/flashcards/new">Crie um flashcard</a> ou volte quando houver revisões.</p> } }</div></div>
  `,
  styles: [`
    .queue-panel { background: linear-gradient(145deg, #f5f0ff, #fff 68%); }
    .queue-icon { display: grid; place-items: center; width: 50px; height: 50px; margin-bottom: 20px; border-radius: 13px; background: #ebe4ff; color: #6736d1; font-size: 1.5rem; }
    .queue-panel .list { display: grid; gap: 0; margin-top: 20px; }
    .queue-panel .list p { display: flex; justify-content: space-between; padding: 11px 0; border-bottom: 1px solid #ece8f5; margin: 0; }
    .queue-panel .metric { color: #25154c; }
    .session-options { border-top: 1px solid #eeeaf5; padding: 18px 0; margin: 15px 0 5px; }
    .session-options summary { cursor: pointer; color: #5932b9; font-weight: 650; }
    .session-options[open] summary { margin-bottom: 18px; }
    .resume-notice { display: flex; align-items: center; justify-content: space-between; gap: 18px; margin-bottom: 20px; background: #f3efff; }
    .resume-notice p { margin: 5px 0 0; }
    @media (max-width: 600px) { .resume-notice { align-items: stretch; flex-direction: column; } }
  `],
})
export class StudySetupComponent {
  private study = inject(StudyService); private groupsService = inject(GroupsService); private decksService = inject(DecksService); private route = inject(ActivatedRoute); private router = inject(Router); private fb = inject(FormBuilder);
  readonly selectedDeck = !!this.route.snapshot.queryParamMap.get('deckId');
  readonly groups = signal<Group[]>([]); readonly decks = signal<Deck[]>([]); readonly preview = signal<QueuePreview | null>(null);
  readonly activeSession = signal<ResumableSession | null>(null);
  readonly loading = signal(true); readonly starting = signal(false); readonly error = signal('');
  readonly form = this.fb.nonNullable.group({ mode: ['STUDY_NOW' as StudyMode], groupId: [''], deckId: [''], sizePreset: ['SHORT' as 'SHORT' | 'MEDIUM' | 'GOOD' | 'IDEAL'] });
  constructor() {
    this.study.active().subscribe({ next: session => this.activeSession.set(session?.start?.sessionId ? session : null), error: () => {} });
    this.groupsService.list().subscribe({ next: groups => { this.groups.set(groups); this.form.controls.groupId.setValue(groups[0]?.id || ''); this.decksService.all().subscribe({ next: decks => { this.decks.set(decks); const requested = this.route.snapshot.queryParamMap.get('deckId'); if (requested && decks.some(d => d.id === requested)) this.form.controls.mode.setValue('DECK'); this.form.controls.deckId.setValue(requested && decks.some(d => d.id === requested) ? requested : decks[0]?.id || ''); this.loadPreview(); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } });
  }
  private filter() { const { mode, groupId, deckId, sizePreset } = this.form.getRawValue(); return { mode, sizePreset, ...(mode === 'GROUP' ? { groupId } : {}), ...(mode === 'DECK' ? { deckIds: [deckId] } : {}) }; }
  loadPreview() { const filter = this.filter(); if ((filter.mode === 'GROUP' && !filter.groupId) || (filter.mode === 'DECK' && !filter.deckIds?.[0])) { this.preview.set(null); this.loading.set(false); return; } this.loading.set(true); this.error.set(''); this.study.preview(filter).subscribe({ next: queue => { this.preview.set(queue); this.loading.set(false); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
  start() { if (!this.preview()?.total) return; this.starting.set(true); this.error.set(''); this.study.start(this.filter()).subscribe({ next: start => { sessionStorage.setItem(storageKey(start.sessionId), JSON.stringify({ start, index: 0, pendingKey: null, pendingRating: null } satisfies SavedSession)); void this.router.navigate(['/study/session', start.sessionId]); }, error: e => { this.error.set(apiError(e)); this.starting.set(false); } }); }
}

@Component({
  selector: 'app-study-session', imports: [RouterLink, EmptyVisualComponent, IconComponent],
  template: `
    <div class="page-heading"><div><a routerLink="/study">← Estudar</a><h1>{{ summary()?.finishedAt ? 'Sessão concluída' : 'Sessão de estudo' }}</h1><p>@if (saved()) { Card {{ saved()!.index + 1 }} de {{ saved()!.start.cards.length }} }</p></div></div>
    @if (loading()) { <div class="panel study-loading" role="status"><span class="loading-ring" aria-hidden="true"></span> Recuperando sessão...</div> }
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></p> }
    @if (summary()?.finishedAt) { <div class="panel result"><app-empty-visual icon="trophy" /><h2>Parabéns pelo estudo!</h2><p>{{ summary()!.studiedCount }} cards revisados · {{ summary()!.estimatedRetentionPercent }}% de acertos · sequência de {{ summary()!.currentStreak }} dias.</p><a class="button" routerLink="/statistics">Ver desempenho</a></div> }
    @else if (saved(); as session) {
      @if (session.index < session.start.cards.length) { @let card = session.start.cards[session.index];
        <div class="panel study-card"><div class="item"><span class="pill">{{ card.bucket }}</span><span class="muted">{{ session.index + 1 }} / {{ session.start.cards.length }}</span></div><div class="progress"><span [style.width.%]="session.index / session.start.cards.length * 100"></span></div><div class="study-prompt"><div><p class="eyebrow">Pergunta</p><h2>{{ card.front }}</h2></div></div>
          @if (!revealed()) { <button class="button" (click)="reveal()">Revelar resposta</button><p class="shortcut-hint">Atalho: espaço para revelar</p> }
          @else { <div class="answer"><p class="eyebrow">Resposta</p><p>{{ card.back }}</p>@if (card.explanation) { <p class="muted">{{ card.explanation }}</p> }</div><p>Como foi sua resposta?</p>@if (session.pendingRating) { <p class="muted">Se a conexão falhou, tente novamente a mesma avaliação: {{ session.pendingRating }}.</p> }<div class="ratings"><button class="button secondary" [disabled]="submitting() || (!!session.pendingRating && session.pendingRating !== 'AGAIN')" (click)="rate('AGAIN')">1 · Não lembrei</button><button class="button secondary" [disabled]="submitting() || (!!session.pendingRating && session.pendingRating !== 'HARD')" (click)="rate('HARD')">2 · Difícil</button><button class="button secondary" [disabled]="submitting() || (!!session.pendingRating && session.pendingRating !== 'GOOD')" (click)="rate('GOOD')">3 · Bom</button><button class="button secondary" [disabled]="submitting() || (!!session.pendingRating && session.pendingRating !== 'EASY')" (click)="rate('EASY')">4 · Fácil</button></div><p class="shortcut-hint">Use 1–4 no teclado. Sua avaliação define quando este card aparecerá novamente.</p> }
          @if (reaction(); as feedback) { <div class="study-reaction" role="status"><app-icon [name]="feedback === 'success' ? 'trophy' : 'calendar'" /> {{ feedback === 'success' ? 'Boa revisão! Avançando para o próximo card.' : 'Tudo bem, vamos reforçar este card. Avançando.' }}</div> }
        </div>
      } @else { <div class="panel empty"><app-empty-visual icon="layers" /><h2>Todos os cards foram avaliados</h2><p>Finalize para registrar o resultado da sessão.</p><button class="button" [disabled]="submitting()" (click)="finish()">Finalizar sessão</button></div> }
      <button class="button small secondary finish-early" [disabled]="submitting()" (click)="finish()">Finalizar agora</button>
    } @else if (!loading() && !error()) { <div class="panel empty"><h2>Não foi possível retomar os cards</h2><p>Esta sessão foi iniciada em outra aba ou dispositivo. A recuperação completa aguarda suporte da API.</p><a class="button secondary" routerLink="/study">Voltar ao estudo</a></div> }
  `,
  styles: [`
    .study-card { max-width: 900px; margin: 0 auto; padding: clamp(24px, 4vw, 52px); }
    .study-card h2 { font-size: clamp(1.55rem, 2.4vw, 2.25rem); line-height: 1.3; white-space: pre-wrap; margin: 22px 0 30px; }
    .study-prompt { padding: 20px 0 8px; min-height: 180px; }
    .answer { border-top: 1px solid #e8e5f0; padding-top: 28px; margin-bottom: 25px; white-space: pre-wrap; font-size: 1.2rem; }
    .ratings { display: flex; gap: 10px; flex-wrap: wrap; }
    .study-reaction { display: flex; align-items: center; gap: 10px; margin-top: 20px; color: #5642ba; font-weight: 650; }
    .study-reaction app-icon { width: 22px; height: 22px; }
    .shortcut-hint { color: #77718b; font-size: .85rem; margin: 12px 0 0; }
    .study-loading { display: flex; align-items: center; gap: 12px; }
    .loading-ring { width: 22px; height: 22px; border: 3px solid #ddd3fa; border-top-color: #7040d5; border-radius: 50%; animation: spin 1s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .finish-early { display: block; margin: 24px auto; }
    .result { text-align: center; padding: 56px 24px; background: linear-gradient(145deg, #f2edff, #fff 65%); }
    .result app-empty-visual { display: flex; justify-content: center; }
    @media (prefers-reduced-motion: reduce) { .loading-ring { animation: none; } }
  `],
})
export class StudySessionComponent {
  private route = inject(ActivatedRoute); private study = inject(StudyService);
  readonly id = this.route.snapshot.paramMap.get('id')!;
  readonly saved = signal<SavedSession | null>(null); readonly summary = signal<SessionSummary | null>(null);
  readonly loading = signal(true); readonly submitting = signal(false); readonly revealed = signal(false); readonly error = signal('');
  readonly reaction = signal<'success' | 'retry' | null>(null);
  private revealedAt = Date.now();
  constructor() { this.load(); }
  load() {
    this.loading.set(true); this.error.set(''); this.saved.set(null);
    this.study.get(this.id).subscribe({
      next: summary => {
        this.summary.set(summary);
        if (summary.finishedAt) { sessionStorage.removeItem(storageKey(this.id)); this.loading.set(false); return; }
        const raw = sessionStorage.getItem(storageKey(this.id));
        if (raw) {
          try {
            const state = JSON.parse(raw) as SavedSession;
            if (state.start.sessionId === this.id && Array.isArray(state.start.cards) && Number.isInteger(state.index) && state.index >= 0 && state.index <= state.start.cards.length) {
              this.saved.set(state); this.loading.set(false); return;
            }
          } catch { /* Recupera da API abaixo. */ }
          sessionStorage.removeItem(storageKey(this.id));
        }
        this.study.resume(this.id).subscribe({
          next: result => {
            if (result?.start?.sessionId === this.id && Array.isArray(result.start.cards) && Number.isInteger(result.nextIndex) && result.nextIndex >= 0 && result.nextIndex <= result.start.cards.length) {
              const state: SavedSession = { start: result.start, index: result.nextIndex, pendingKey: null, pendingRating: null };
              this.saved.set(state); sessionStorage.setItem(storageKey(this.id), JSON.stringify(state));
            }
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
      },
      error: e => { this.error.set(apiError(e)); this.loading.set(false); },
    });
  }
  reveal() { this.reaction.set(null); this.revealed.set(true); this.revealedAt = Date.now(); }
  @HostListener('document:keydown', ['$event']) onStudyKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.repeat || (event.target instanceof Element && event.target.closest('input, textarea, select, button, a'))) return;
    const session = this.saved();
    if (!session || this.summary()?.finishedAt || session.index >= session.start.cards.length || this.submitting()) return;
    if (event.code === 'Space' && !this.revealed()) { event.preventDefault(); this.reveal(); return; }
    const ratings: Record<string, Rating> = { '1': 'AGAIN', '2': 'HARD', '3': 'GOOD', '4': 'EASY' };
    const rating = ratings[event.key];
    if (this.revealed() && rating && (!session.pendingRating || session.pendingRating === rating)) { event.preventDefault(); this.rate(rating); }
  }
  rate(rating: Rating) {
    const state = this.saved(); if (!state) return;
    const card = state.start.cards[state.index]; const pendingKey = state.pendingKey || crypto.randomUUID();
    const pending = { ...state, pendingKey, pendingRating: state.pendingRating || rating }; this.saved.set(pending); sessionStorage.setItem(storageKey(this.id), JSON.stringify(pending));
    this.reaction.set(null); this.submitting.set(true); this.error.set('');
    this.study.review(this.id, card.cardId, pending.pendingRating, pendingKey, Math.min(3600000, Date.now() - this.revealedAt)).subscribe({
      next: () => { const next = { ...pending, index: pending.index + 1, pendingKey: null, pendingRating: null }; this.saved.set(next); sessionStorage.setItem(storageKey(this.id), JSON.stringify(next)); this.revealed.set(false); this.reaction.set(pending.pendingRating === 'AGAIN' || pending.pendingRating === 'HARD' ? 'retry' : 'success'); this.submitting.set(false); window.setTimeout(() => this.reaction.set(null), 2500); },
      error: e => { this.error.set(apiError(e)); this.submitting.set(false); },
    });
  }
  finish() { if (!window.confirm('Finalizar esta sessão de estudo?')) return; this.submitting.set(true); this.error.set(''); this.study.finish(this.id).subscribe({ next: summary => { this.summary.set(summary); this.saved.set(null); sessionStorage.removeItem(storageKey(this.id)); this.submitting.set(false); }, error: e => { this.error.set(apiError(e)); this.submitting.set(false); } }); }
}
