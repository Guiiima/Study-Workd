import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiError } from '../../../../core/http/api-error';
import { Group, GroupDetail, GroupInput } from '../../../../core/http/api.models';
import { GroupsService } from '../../data-access/groups.service';
import { EmptyVisualComponent } from '../../../../shared/ui/empty-visual/empty-visual.component';
import { LibraryTabsComponent } from '../../../../shared/ui/library-tabs/library-tabs.component';

@Component({
  selector: 'app-groups-page', imports: [ReactiveFormsModule, RouterLink, EmptyVisualComponent, LibraryTabsComponent],
  template: `
    <app-library-tabs />
    <div class="page-heading"><div><p class="eyebrow">Biblioteca</p><h1>Disciplinas</h1><p>Comece por uma matéria ou área de estudo. Dentro dela, organize seus decks.</p></div><button class="button" (click)="openCreate()">+ Nova disciplina</button></div>
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></p> }
    @if (success()) { <p class="feedback" role="status">{{ success() }}</p> }
    @if (editing()) {
      <form class="panel editor" [formGroup]="form" (ngSubmit)="save()">
        <h2>{{ editing() === 'new' ? 'Nova disciplina' : 'Editar disciplina' }}</h2>
        <label class="field">Nome<input formControlName="name" maxlength="120" required /></label>
        <label class="field">Descrição<textarea formControlName="description" maxlength="2000"></textarea></label>
        <div class="grid two"><label class="field">Cor<input formControlName="color" type="color" /></label><label class="field">Ícone (opcional)<input formControlName="icon" maxlength="32" /></label></div>
        <div class="form-actions"><button class="button" [disabled]="form.invalid || saving()">{{ saving() ? 'Salvando...' : 'Salvar' }}</button><button type="button" class="button secondary" (click)="editing.set(null)">Cancelar</button></div>
      </form>
    }
    @if (loading()) { <p class="panel">Carregando grupos...</p> }
    @else if (!error() && !groups().length) { <div class="panel empty"><app-empty-visual /><h2>Comece com uma disciplina</h2><p>Por exemplo: Matemática. Depois crie um deck para cada assunto.</p><button class="button" (click)="openCreate()">Criar primeira disciplina</button></div> }
    <div class="grid">@for (group of groups(); track group.id) {
      <article class="panel group-card"><span class="group-icon" [style.background]="group.color">{{ group.icon || '▦' }}</span><h2><a [routerLink]="['/groups', group.id]">{{ group.name }}</a></h2><p class="muted">{{ group.description || 'Sem descrição' }}</p><p>{{ group.deckCount }} decks · {{ group.cardCount }} cards · {{ group.dueCount }} pendentes</p><div class="progress"><span [style.width.%]="group.masteryPercent"></span></div><small class="muted">{{ group.masteryPercent }}% aprendido</small><div class="row-actions"><a class="button small secondary" [routerLink]="['/groups', group.id]">Ver decks</a><button class="button small secondary" (click)="openEdit(group)">Editar</button><button class="button small danger" (click)="remove(group)">Excluir</button></div></article>
    }</div>
  `,
  styles: [`
    .editor { margin-bottom: 24px; max-width: 700px; border-top: 3px solid #6a39d6; }
    .group-card { display: flex; flex-direction: column; min-height: 268px; transition: transform .18s, box-shadow .18s; }
    .group-card:hover { transform: translateY(-2px); box-shadow: 0 12px 30px #25134414; }
    .group-card h2 { margin: 17px 0 8px; }
    .group-card h2 a { color: #24143f; }
    .group-card p { margin-bottom: 9px; }
    .group-card .row-actions { margin-top: auto; padding-top: 22px; }
    .group-icon { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 12px; color: white; font-size: 1.4rem; }
    @media (prefers-reduced-motion: reduce) { .group-card { transition: none; } }
  `],
})
export class GroupsPageComponent {
  protected service = inject(GroupsService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  readonly groups = signal<Group[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly editing = signal<string | null>(null);
  readonly error = signal(''); readonly success = signal('');
  readonly form = this.fb.nonNullable.group({ name: ['', [Validators.required, Validators.maxLength(120)]], description: [''], color: ['#6954d8'], icon: [''] });
  constructor() { this.load(); }
  load() { this.loading.set(true); this.error.set(''); this.service.list().subscribe({ next: data => { this.groups.set(data); this.loading.set(false); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
  openCreate() { this.form.reset({ name: '', description: '', color: '#6954d8', icon: '' }); this.editing.set('new'); this.success.set(''); }
  openEdit(group: Group) { this.form.setValue({ name: group.name, description: group.description || '', color: group.color, icon: group.icon || '' }); this.editing.set(group.id); this.success.set(''); }
  save() {
    if (this.form.invalid || !this.editing()) return;
    const value = this.form.getRawValue();
    const input: GroupInput = { name: value.name.trim(), description: value.description.trim() || null, color: value.color, icon: value.icon.trim() || null, sortOrder: null };
    this.saving.set(true); this.error.set('');
    const action = this.editing() === 'new' ? this.service.create(input) : this.service.update(this.editing()!, input);
    action.subscribe({ next: group => { const created = this.editing() === 'new'; this.editing.set(null); this.saving.set(false); if (created) void this.router.navigate(['/groups', group.id]); else { this.success.set('Disciplina salva com sucesso.'); this.load(); } }, error: e => { this.error.set(apiError(e)); this.saving.set(false); } });
  }
  remove(group: Group) {
    if (!window.confirm(`Excluir o grupo “${group.name}” e seus decks e cards?`)) return;
    this.service.delete(group.id).subscribe({ next: () => { this.success.set('Grupo excluído.'); this.load(); }, error: e => this.error.set(apiError(e)) });
  }
}

@Component({
  selector: 'app-group-detail', imports: [RouterLink, EmptyVisualComponent, LibraryTabsComponent],
  template: `
    <app-library-tabs />
    <div class="page-heading"><div><a routerLink="/groups">← Disciplinas</a><h1>{{ group()?.name || 'Disciplina' }}</h1><p>{{ group()?.description || 'Decks desta disciplina' }}</p></div><a class="button" routerLink="/decks" [queryParams]="{ groupId: id, create: 1 }">+ Novo deck</a></div>
    @if (loading()) { <p class="panel">Carregando grupo...</p> }
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></p> }
    @if (group(); as item) {
      <div class="grid"><div class="panel"><span class="muted">Decks</span><p class="metric">{{ item.deckCount }}</p></div><div class="panel"><span class="muted">Cards</span><p class="metric">{{ item.cardCount }}</p></div><div class="panel"><span class="muted">Domínio</span><p class="metric">{{ item.masteryPercent }}%</p></div></div>
      <h2 class="section-title">Decks</h2>
      @if (!item.decks.length) { <div class="panel empty"><app-empty-visual /><h2>Nenhum deck ainda</h2><p>Crie um deck para adicionar seus flashcards.</p><a class="button" routerLink="/decks" [queryParams]="{ groupId: id, create: 1 }">Criar deck</a></div> }
      <div class="grid">@for (deck of item.decks; track deck.id) { <a class="panel" [routerLink]="['/decks', deck.id]"><h3>{{ deck.name }}</h3><p class="muted">{{ deck.totalCards }} cards · {{ deck.dueCount }} pendentes</p><div class="progress"><span [style.width.%]="deck.masteryPercent"></span></div>{{ deck.masteryPercent }}% aprendido</a> }</div>
    }
  `, styles: [`.section-title { margin: 32px 0 16px; } .grid > a.panel { color: #251542; transition: border-color .18s, transform .18s; } .grid > a.panel:hover { border-color: #bdace8; transform: translateY(-2px); text-decoration: none; } .grid > a.panel h3 { font-size: 1.15rem; }`],
})
export class GroupDetailComponent {
  private route = inject(ActivatedRoute); private service = inject(GroupsService);
  readonly id = this.route.snapshot.paramMap.get('id')!;
  readonly group = signal<GroupDetail | null>(null); readonly loading = signal(true); readonly error = signal('');
  constructor() { this.load(); }
  load() { this.loading.set(true); this.error.set(''); this.service.get(this.id).subscribe({ next: data => { this.group.set(data); this.loading.set(false); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
}
