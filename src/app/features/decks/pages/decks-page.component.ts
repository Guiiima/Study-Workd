import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { apiError } from '../../../core/http/api-error';
import { Deck, DeckDetail, DeckInput, Group } from '../../../core/http/api.models';
import { GroupsService } from '../../groups/data-access/groups.service';
import { DecksService } from '../data-access/decks.service';
import { EmptyVisualComponent } from '../../../shared/ui/empty-visual/empty-visual.component';
import { LibraryTabsComponent } from '../../../shared/ui/library-tabs/library-tabs.component';

@Component({
  selector: 'app-decks-page', imports: [ReactiveFormsModule, RouterLink, EmptyVisualComponent, LibraryTabsComponent],
  template: `
    <app-library-tabs />
    <div class="page-heading"><div><p class="eyebrow">Sua biblioteca</p><h1>Decks</h1><p>Separe seus flashcards em coleções.</p></div><button class="button" (click)="openCreate()" [disabled]="!groups().length">+ Novo deck</button></div>
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></p> }
    @if (success()) { <p class="feedback" role="status">{{ success() }}</p> }
    @if (editing()) { <form class="panel editor" [formGroup]="form" (ngSubmit)="save()"><h2>{{ editing() === 'new' ? 'Novo deck' : 'Editar deck' }}</h2>
      <label class="field">Disciplina<select formControlName="groupId" required>@for (group of groups(); track group.id) { <option [value]="group.id">{{ group.name }}</option> }</select></label>
      <label class="field">Nome<input formControlName="name" maxlength="150" required /></label>
      <label class="field">Descrição<textarea formControlName="description" maxlength="2000"></textarea></label>
      <div class="form-actions"><button class="button" [disabled]="form.invalid || saving()">{{ saving() ? 'Salvando...' : 'Salvar' }}</button><button type="button" class="button secondary" (click)="editing.set(null)">Cancelar</button></div>
    </form> }
    @if (loading()) { <p class="panel">Carregando decks...</p> }
    @else if (!error() && !groups().length) { <div class="panel empty"><app-empty-visual /><h2>Crie uma disciplina primeiro</h2><p>Todo deck fica dentro de uma disciplina.</p><a class="button" routerLink="/groups">Criar disciplina</a></div> }
    @else if (!error() && !decks().length) { <div class="panel empty"><app-empty-visual /><h2>Seu primeiro deck começa aqui</h2><p>Adicione um deck ao grupo que você criou.</p><button class="button" (click)="openCreate()">Criar deck</button></div> }
    <div class="grid">@for (deck of decks(); track deck.id) { <article class="panel deck"><span class="eyebrow">{{ groupName(deck.groupId) }}</span><h2><a [routerLink]="['/decks', deck.id]">{{ deck.name }}</a></h2><p class="muted">{{ deck.description || 'Sem descrição' }}</p><p>{{ deck.totalCards }} cards · {{ deck.dueCount }} pendentes</p><div class="progress"><span [style.width.%]="deck.masteryPercent"></span></div><small class="muted">{{ deck.masteryPercent }}% aprendido</small><div class="row-actions"><a class="button small secondary" [routerLink]="['/decks', deck.id]">Abrir</a><button class="button small secondary" (click)="openEdit(deck)">Editar</button><button class="button small danger" (click)="remove(deck)">Excluir</button></div></article> }</div>
  `, styles: [`
    .editor { max-width: 700px; margin-bottom: 24px; border-top: 3px solid #6a39d6; }
    .deck { display: flex; flex-direction: column; min-height: 265px; transition: transform .18s, box-shadow .18s; }
    .deck:hover { transform: translateY(-2px); box-shadow: 0 12px 30px #25134414; }
    .deck h2 { margin: 14px 0 7px; }
    .deck h2 a { color: #24143f; }
    .deck p { margin-bottom: 9px; }
    .deck .row-actions { margin-top: auto; padding-top: 20px; }
    @media (prefers-reduced-motion: reduce) { .deck { transition: none; } }
  `],
})
export class DecksPageComponent {
  private service = inject(DecksService); private groupService = inject(GroupsService); private route = inject(ActivatedRoute); private fb = inject(FormBuilder);
  private router = inject(Router);
  private openCreateOnLoad = this.route.snapshot.queryParamMap.get('create') === '1';
  readonly groups = signal<Group[]>([]); readonly decks = signal<Deck[]>([]); readonly loading = signal(true); readonly saving = signal(false);
  readonly error = signal(''); readonly success = signal(''); readonly editing = signal<string | null>(null);
  readonly form = this.fb.nonNullable.group({ groupId: ['', Validators.required], name: ['', [Validators.required, Validators.maxLength(150)]], description: [''] });
  constructor() { this.load(); }
  load() { this.loading.set(true); this.error.set(''); forkJoin({ groups: this.groupService.list(), decks: this.service.all() }).subscribe({ next: ({ groups, decks }) => { this.groups.set(groups); this.decks.set(decks); this.loading.set(false); if (groups.length && this.openCreateOnLoad) { this.openCreateOnLoad = false; this.openCreate(); } }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
  groupName(id: string) { return this.groups().find(g => g.id === id)?.name || 'Grupo'; }
  openCreate() { this.form.reset({ groupId: this.route.snapshot.queryParamMap.get('groupId') || this.groups()[0]?.id || '', name: '', description: '' }); this.editing.set('new'); this.success.set(''); }
  openEdit(deck: Deck) { this.form.setValue({ groupId: deck.groupId, name: deck.name, description: deck.description || '' }); this.editing.set(deck.id); this.success.set(''); }
  save() {
    if (this.form.invalid || !this.editing()) return;
    const value = this.form.getRawValue(); const input: DeckInput = { name: value.name.trim(), description: value.description.trim() || null, sortOrder: null, groupId: value.groupId };
    this.saving.set(true); this.error.set('');
    const action = this.editing() === 'new' ? this.service.create(value.groupId, input) : this.service.update(this.editing()!, input);
    action.subscribe({ next: deck => { const created = this.editing() === 'new'; this.editing.set(null); this.saving.set(false); if (created) void this.router.navigate(['/decks', deck.id]); else { this.success.set('Deck salvo com sucesso.'); this.load(); } }, error: e => { this.error.set(apiError(e)); this.saving.set(false); } });
  }
  remove(deck: Deck) { if (!window.confirm(`Excluir o deck “${deck.name}” e seus cards?`)) return; this.service.delete(deck.id).subscribe({ next: () => { this.success.set('Deck excluído.'); this.load(); }, error: e => this.error.set(apiError(e)) }); }
}

@Component({
  selector: 'app-deck-detail', imports: [RouterLink, LibraryTabsComponent],
  template: `
    <app-library-tabs />
    <div class="page-heading"><div><a routerLink="/decks">← Decks</a><h1>{{ deck()?.name || 'Deck' }}</h1><p>{{ deck()?.description || 'Seus flashcards e progresso' }}</p></div><div class="form-actions"><a class="button secondary" routerLink="/flashcards" [queryParams]="{ deckId: id }">Ver cards</a><a class="button" routerLink="/study" [queryParams]="{ deckId: id }">Estudar deck</a></div></div>
    @if (loading()) { <p class="panel">Carregando deck...</p> }
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></p> }
    @if (deck(); as item) { <div class="grid"><div class="panel"><span class="muted">Flashcards</span><p class="metric">{{ item.totalCards }}</p></div><div class="panel"><span class="muted">Revisões pendentes</span><p class="metric">{{ item.dueCount }}</p></div><div class="panel"><span class="muted">Domínio</span><p class="metric">{{ item.masteryPercent }}%</p></div></div><div class="panel details"><h2>Progresso do deck</h2><div class="progress"><span [style.width.%]="item.masteryPercent"></span></div><p>Novos: {{ item.newCount }} · Aprendendo: {{ item.learningCount }} · Em revisão: {{ item.reviewCount }} · Reaprendendo: {{ item.relearningCount }} · Dominados: {{ item.masteredCount }} · Suspensos: {{ item.suspendedCount }}</p><a class="button" routerLink="/flashcards/new" [queryParams]="{ deckId: id }">+ Criar flashcard</a></div> }
  `, styles: [`.details { margin-top: 24px; background: linear-gradient(130deg, #f5f1ff, #fff 60%); } .details p { margin: 18px 0; line-height: 1.65; } .details .progress { margin: 20px 0; height: 9px; }`],
})
export class DeckDetailComponent {
  private route = inject(ActivatedRoute); private service = inject(DecksService);
  readonly id = this.route.snapshot.paramMap.get('id')!; readonly deck = signal<DeckDetail | null>(null); readonly loading = signal(true); readonly error = signal('');
  constructor() { this.load(); }
  load() { this.loading.set(true); this.error.set(''); this.service.get(this.id).subscribe({ next: data => { this.deck.set(data); this.loading.set(false); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
}
