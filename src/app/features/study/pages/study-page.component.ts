import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiError } from '../../../core/http/api-error';
import { Deck, Group, QueuePreview, Rating, SessionSummary, StartedSession, StudyMode } from '../../../core/http/api.models';
import { DecksService } from '../../decks/data-access/decks.service';
import { GroupsService } from '../../groups/data-access/groups.service';
import { StudyService } from '../data-access/study.service';
import { MascotComponent } from '../../../shared/ui/mascot/mascot.component';

interface SavedSession { start: StartedSession; index: number; pendingKey: string | null; pendingRating: Rating | null; }
const storageKey = (id: string) => `studyflow-session-${id}`;

@Component({
  selector: 'app-study-setup', imports: [ReactiveFormsModule, RouterLink, MascotComponent],
  template: `
    <div class="page-heading"><div><p class="eyebrow">Repetição espaçada</p><h1>{{ reviewsMode ? 'Revisões' : 'Estudar' }}</h1><p>O servidor seleciona os cards e calcula a próxima revisão com FSRS.</p></div></div>
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="loadPreview()">Tentar novamente</button></p> }
    <div class="grid two"><form class="panel" [formGroup]="form" (ngSubmit)="start()"><h2>Preparar sessão</h2>
      <label class="field">O que estudar<select formControlName="mode" (change)="loadPreview()"><option value="STUDY_NOW">Estudar agora</option><option value="GROUP">Um grupo</option><option value="DECK">Um deck</option></select></label>
      @if (form.controls.mode.value === 'GROUP') { <label class="field">Grupo<select formControlName="groupId" (change)="loadPreview()">@for (group of groups(); track group.id) { <option [value]="group.id">{{ group.name }}</option> }</select></label> }
      @if (form.controls.mode.value === 'DECK') { <label class="field">Deck<select formControlName="deckId" (change)="loadPreview()">@for (deck of decks(); track deck.id) { <option [value]="deck.id">{{ deck.name }}</option> }</select></label> }
      <label class="field">Tamanho da sessão<select formControlName="sizePreset"><option value="SHORT">Curta (até 50)</option><option value="MEDIUM">Média (até 100)</option><option value="GOOD">Longa (até 150)</option><option value="IDEAL">Todos os disponíveis</option></select></label>
      <button class="button" [disabled]="starting() || loading() || !preview()?.total">{{ starting() ? 'Iniciando...' : 'Iniciar sessão' }}</button>
    </form><div class="panel queue-panel"><app-mascot [size]="110" [mood]="loading() ? 'loading' : preview()?.total ? 'review' : 'empty'" [decorative]="true" /><h2>Fila disponível</h2>@if (loading()) { <p role="status">Carregando fila...</p> } @if (preview(); as queue) { <p class="metric">{{ queue.total }}</p><p class="muted">cards disponíveis nesta seleção</p><div class="list"><p>Vencidos: <strong>{{ queue.overdue }}</strong></p><p>Para breve: <strong>{{ queue.dueSoon }}</strong></p><p>Novos: <strong>{{ queue.newCards }}</strong></p><p>Agendados: <strong>{{ queue.scheduled }}</strong></p></div>@if (!queue.total) { <p class="feedback">Nenhum card disponível. <a routerLink="/flashcards/new">Crie um flashcard</a> ou volte quando houver revisões.</p> } }</div></div>
  `,
  styles: [`.queue-panel app-mascot { float: right; margin: -5px -4px 6px 12px; } @media (max-width: 600px) { .queue-panel app-mascot { width: 85px; } }`],
})
export class StudySetupComponent {
  private study = inject(StudyService); private groupsService = inject(GroupsService); private decksService = inject(DecksService); private route = inject(ActivatedRoute); private router = inject(Router); private fb = inject(FormBuilder);
  readonly reviewsMode = this.route.snapshot.routeConfig?.path === 'reviews';
  readonly groups = signal<Group[]>([]); readonly decks = signal<Deck[]>([]); readonly preview = signal<QueuePreview | null>(null);
  readonly loading = signal(true); readonly starting = signal(false); readonly error = signal('');
  readonly form = this.fb.nonNullable.group({ mode: ['STUDY_NOW' as StudyMode], groupId: [''], deckId: [''], sizePreset: ['SHORT' as 'SHORT' | 'MEDIUM' | 'GOOD' | 'IDEAL'] });
  constructor() {
    this.groupsService.list().subscribe({ next: groups => { this.groups.set(groups); this.form.controls.groupId.setValue(groups[0]?.id || ''); this.decksService.all().subscribe({ next: decks => { this.decks.set(decks); const requested = this.route.snapshot.queryParamMap.get('deckId'); if (requested && decks.some(d => d.id === requested)) this.form.controls.mode.setValue('DECK'); this.form.controls.deckId.setValue(requested && decks.some(d => d.id === requested) ? requested : decks[0]?.id || ''); this.loadPreview(); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } });
  }
  private filter() { const { mode, groupId, deckId, sizePreset } = this.form.getRawValue(); return { mode, sizePreset, ...(mode === 'GROUP' ? { groupId } : {}), ...(mode === 'DECK' ? { deckIds: [deckId] } : {}) }; }
  loadPreview() { const filter = this.filter(); if ((filter.mode === 'GROUP' && !filter.groupId) || (filter.mode === 'DECK' && !filter.deckIds?.[0])) { this.preview.set(null); this.loading.set(false); return; } this.loading.set(true); this.error.set(''); this.study.preview(filter).subscribe({ next: queue => { this.preview.set(queue); this.loading.set(false); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
  start() { if (!this.preview()?.total) return; this.starting.set(true); this.error.set(''); this.study.start(this.filter()).subscribe({ next: start => { sessionStorage.setItem(storageKey(start.sessionId), JSON.stringify({ start, index: 0, pendingKey: null, pendingRating: null } satisfies SavedSession)); void this.router.navigate(['/study/session', start.sessionId]); }, error: e => { this.error.set(apiError(e)); this.starting.set(false); } }); }
}

@Component({
  selector: 'app-study-session', imports: [RouterLink, MascotComponent],
  template: `
    <div class="page-heading"><div><a routerLink="/study">← Estudar</a><h1>{{ summary()?.finishedAt ? 'Sessão concluída' : 'Sessão de estudo' }}</h1><p>@if (saved()) { Card {{ saved()!.index + 1 }} de {{ saved()!.start.cards.length }} }</p></div></div>
    @if (loading()) { <div class="panel study-loading" role="status"><app-mascot [size]="60" mood="loading" [decorative]="true" /> Recuperando sessão...</div> }
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></p> }
    @if (summary()?.finishedAt) { <div class="panel result"><app-mascot [size]="145" mood="celebrate" description="Mascote Studyflow celebrando a conclusão do estudo" /><h2>Parabéns pelo estudo!</h2><p>{{ summary()!.studiedCount }} cards revisados · {{ summary()!.estimatedRetentionPercent }}% de acertos · sequência de {{ summary()!.currentStreak }} dias.</p><a class="button" routerLink="/statistics">Ver desempenho</a></div> }
    @else if (saved(); as session) {
      @if (session.index < session.start.cards.length) { @let card = session.start.cards[session.index];
        <div class="panel study-card"><div class="item"><span class="pill">{{ card.bucket }}</span><span class="muted">{{ session.index + 1 }} / {{ session.start.cards.length }}</span></div><div class="progress"><span [style.width.%]="session.index / session.start.cards.length * 100"></span></div><div class="study-prompt"><div><p class="eyebrow">Pergunta</p><h2>{{ card.front }}</h2></div><app-mascot [size]="88" mood="study" [decorative]="true" /></div>
          @if (!revealed()) { <button class="button" (click)="reveal()">Revelar resposta</button> }
          @else { <div class="answer"><p class="eyebrow">Resposta</p><p>{{ card.back }}</p>@if (card.explanation) { <p class="muted">{{ card.explanation }}</p> }</div><p>Como foi sua resposta?</p>@if (session.pendingRating) { <p class="muted">Se a conexão falhou, tente novamente a mesma avaliação: {{ session.pendingRating }}.</p> }<div class="ratings"><button class="button secondary" [disabled]="submitting() || (!!session.pendingRating && session.pendingRating !== 'AGAIN')" (click)="rate('AGAIN')">Não lembrei</button><button class="button secondary" [disabled]="submitting() || (!!session.pendingRating && session.pendingRating !== 'HARD')" (click)="rate('HARD')">Difícil</button><button class="button secondary" [disabled]="submitting() || (!!session.pendingRating && session.pendingRating !== 'GOOD')" (click)="rate('GOOD')">Bom</button><button class="button secondary" [disabled]="submitting() || (!!session.pendingRating && session.pendingRating !== 'EASY')" (click)="rate('EASY')">Fácil</button></div> }
          @if (reaction(); as feedback) { <div class="study-reaction" role="status"><app-mascot [size]="62" [mood]="feedback === 'success' ? 'celebrate' : 'encourage'" [decorative]="true" /> {{ feedback === 'success' ? 'Boa revisão! Avançando para o próximo card.' : 'Tudo bem, vamos reforçar este card. Avançando.' }}</div> }
        </div>
      } @else { <div class="panel empty"><app-mascot [size]="110" mood="celebrate" [decorative]="true" /><h2>Todos os cards foram avaliados</h2><p>Finalize para registrar o resultado da sessão.</p><button class="button" [disabled]="submitting()" (click)="finish()">Finalizar sessão</button></div> }
      <button class="button small secondary finish-early" [disabled]="submitting()" (click)="finish()">Finalizar agora</button>
    } @else if (!loading() && !error()) { <div class="panel empty"><h2>Cards desta sessão indisponíveis nesta aba</h2><p>O backend retorna o resumo da sessão, mas não oferece um endpoint para recuperar a lista de cards depois de fechar a aba.</p><button class="button" (click)="finish()">Finalizar sessão</button></div> }
  `,
  styles: [`.study-card { max-width: 850px; margin: 0 auto; padding: 35px; } .study-card h2 { font-size: 1.7rem; white-space: pre-wrap; margin: 24px 0 30px; } .study-prompt { display: flex; align-items: center; justify-content: space-between; gap: 20px; } .study-prompt > div { min-width: 0; } .answer { border-top: 1px solid #e8e8f0; padding-top: 25px; margin-bottom: 22px; white-space: pre-wrap; font-size: 1.2rem; } .ratings { display: flex; gap: 10px; flex-wrap: wrap; } .study-reaction { display: flex; align-items: center; gap: 12px; margin-top: 18px; color: #5642ba; font-weight: 600; } .study-loading { display: flex; align-items: center; gap: 12px; } .finish-early { display: block; margin: 24px auto; } .result { text-align: center; padding: 38px 24px; } .result app-mascot { margin-bottom: 16px; } @media (max-width: 600px) { .study-card { padding: 20px; } .study-prompt app-mascot { width: 64px; } }`],
})
export class StudySessionComponent {
  private route = inject(ActivatedRoute); private study = inject(StudyService);
  readonly id = this.route.snapshot.paramMap.get('id')!;
  readonly saved = signal<SavedSession | null>(null); readonly summary = signal<SessionSummary | null>(null);
  readonly loading = signal(true); readonly submitting = signal(false); readonly revealed = signal(false); readonly error = signal('');
  readonly reaction = signal<'success' | 'retry' | null>(null);
  private revealedAt = Date.now();
  constructor() { this.load(); }
  load() { this.loading.set(true); this.error.set(''); this.study.get(this.id).subscribe({ next: summary => { this.summary.set(summary); if (!summary.finishedAt) { const raw = sessionStorage.getItem(storageKey(this.id)); if (raw) { try { this.saved.set(JSON.parse(raw) as SavedSession); } catch { sessionStorage.removeItem(storageKey(this.id)); } } } this.loading.set(false); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
  reveal() { this.reaction.set(null); this.revealed.set(true); this.revealedAt = Date.now(); }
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
