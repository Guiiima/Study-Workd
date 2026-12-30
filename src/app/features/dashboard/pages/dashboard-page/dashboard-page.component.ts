import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Dashboard, Deck, Overview } from '../../../../core/http/api.models';
import { apiError } from '../../../../core/http/api-error';
import { IconComponent } from '../../../../shared/ui/icon/icon.component';
import { DecksService } from '../../../decks/data-access/decks.service';
import { StatisticsService } from '../../../statistics/data-access/statistics.service';
import { DashboardService } from '../../data-access/dashboard.service';

@Component({
  selector: 'app-dashboard-page',
  imports: [RouterLink, IconComponent],
  template: `
    <div class="page-heading dashboard-heading"><div><p class="eyebrow">Visão geral</p><h1>Olá, {{ data()?.userName || 'estudante' }}!</h1><p>Um pouco de aprendizado, todos os dias.</p></div></div>
    @if (loading()) { <div class="panel loading-state" role="status"><span class="loading-ring" aria-hidden="true"></span> Carregando seus dados...</div> }
    @if (error()) { <div class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></div> }
    @if (data(); as dashboard) {
      <section class="journey" aria-label="Sua jornada de hoje">
        <div class="journey-content">
          <p class="eyebrow">Sua jornada de hoje</p>
          @if (!overview()?.totalCards) {
            <h2>Monte sua biblioteca</h2>
            <p>1. Crie uma disciplina · 2. Adicione um deck · 3. Escreva seus primeiros cards.</p>
            <a class="button journey-button" [routerLink]="dashboard.recentGroups.length ? '/decks' : '/groups'" [queryParams]="dashboard.recentGroups.length ? { create: 1 } : {}"><app-icon name="plus" /> {{ dashboard.recentGroups.length ? 'Criar deck' : 'Criar disciplina' }} <app-icon name="arrow" /></a>
          } @else {
            <h2>{{ dashboard.dueCardsCount + dashboard.newCardsCount ? 'Pronto para aprender?' : 'Tudo em dia!' }}</h2>
            <p>{{ dashboard.dueCardsCount }} revisões pendentes · {{ dashboard.newCardsCount }} cards novos · cerca de {{ dashboard.estimatedMinutes }} min</p>
            <a class="button journey-button" routerLink="/study"><app-icon name="play" /> Estudar agora <app-icon name="arrow" /></a>
          }
        </div>
        <div class="journey-art" aria-hidden="true"><span class="outline-card back"></span><span class="outline-card front"><span></span><span></span></span><span class="arc"></span></div>
      </section>
      @if (overview()?.totalCards) { <section class="stats-grid" aria-label="Seu progresso">
        <article class="panel stat"><span class="stat-icon"><app-icon name="layers" /></span><div><span class="muted">Cards estudados</span><p class="metric">{{ overview()?.studiedCards ?? '—' }}</p></div></article>
        <article class="panel stat"><span class="stat-icon"><app-icon name="chart" /></span><div><span class="muted">Retenção</span><p class="metric">{{ overview()?.retentionRate ?? '—' }}%</p></div></article>
        <article class="panel stat"><span class="stat-icon"><app-icon name="calendar" /></span><div><span class="muted">Sequência</span><p class="metric">{{ dashboard.streak.current }} dias</p></div></article>
      </section> }
      <div class="lower-grid">
        <section class="decks-area">
          <div class="section-heading"><h2><app-icon name="layers" /> Meus decks</h2><a routerLink="/decks">Ver todos <app-icon name="arrow" /></a></div>
          @if (decks().length) {
            <div class="deck-grid">@for (deck of decks(); track deck.id) {
              <a class="panel deck" [routerLink]="['/decks', deck.id]">
                <span class="deck-icon"><app-icon name="cards" /></span>
                <span class="deck-summary"><strong>{{ deck.name }}</strong><small class="muted">{{ deck.totalCards }} flashcards · {{ deck.dueCount }} pendentes</small></span>
                <app-icon class="deck-chevron" name="chevron" />
                <div class="progress"><span [style.width.%]="deck.masteryPercent"></span></div>
                <small class="muted deck-progress">{{ deck.masteryPercent }}% aprendido</small>
              </a>
            }</div>
          } @else { <div class="panel empty"><h2>Seus decks aparecerão aqui</h2><p>Crie um grupo e adicione seu primeiro deck.</p><a class="button" routerLink="/groups">Criar grupo</a></div> }
        </section>
        <aside class="panel quick-actions"><h2><app-icon name="zap" /> Ações rápidas</h2>
          <a routerLink="/study"><app-icon name="play" /> Estudar agora <app-icon name="chevron" /></a>
          <a routerLink="/decks" [queryParams]="{ create: 1 }"><app-icon name="plus" /> Criar novo deck <app-icon name="chevron" /></a>
          <a routerLink="/groups"><app-icon name="users" /> Abrir biblioteca <app-icon name="chevron" /></a>
        </aside>
      </div>
    }
  `,
  styles: [`
    .dashboard-heading { margin-bottom: 24px; }
    .dashboard-heading h1 { font-size: clamp(1.8rem, 2.3vw, 2.3rem); color: #21133e; overflow-wrap: anywhere; }
    .dashboard-heading p:last-child { font-size: 1.05rem; }
    .loading-state { display: flex; align-items: center; gap: 14px; }
    .loading-ring { width: 22px; height: 22px; border-radius: 50%; border: 3px solid #ddd3fa; border-top-color: #703bdc; animation: spin 1s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .journey { position: relative; overflow: hidden; isolation: isolate; min-height: 225px; display: flex; align-items: center; border-radius: 20px; padding: 26px clamp(26px, 4vw, 60px); background: linear-gradient(115deg, #f1ecff, #f7f3ff); margin-bottom: 24px; }
    .journey::before { content: ''; position: absolute; z-index: -1; width: 360px; height: 180px; right: -80px; bottom: -135px; transform: rotate(-35deg); border-radius: 55px; background: #e6dcff; }
    .journey-content { position: relative; z-index: 1; max-width: min(68%, 720px); }
    .journey .eyebrow { padding-left: 17px; border-left: 3px solid #7439df; margin-bottom: 12px; color: #3f2873; }
    .journey h2 { font-size: clamp(1.8rem, 2.7vw, 2.7rem); margin: 0 0 5px; color: #27134e; }
    .journey-content > p:not(.eyebrow) { color: #574a75; font-size: 1rem; margin-bottom: 20px; }
    .journey-button { background: #6632d5; padding: 11px 20px; }
    .journey-button:hover { background: #5425bd; }
    .journey-button app-icon:last-child { margin-left: 6px; }
    .journey-art { position: absolute; right: 9%; top: 50%; transform: translateY(-50%) rotate(-8deg); width: 205px; height: 145px; }
    .outline-card { position: absolute; display: block; width: 112px; height: 100px; border: 2px solid #9681ca; border-radius: 13px; background: #faf8ff; }
    .outline-card.back { left: 20px; top: 10px; transform: rotate(-8deg); }
    .outline-card.front { left: 59px; top: 30px; transform: rotate(6deg); display: flex; flex-direction: column; justify-content: center; gap: 12px; padding: 25px; }
    .outline-card.front span { height: 4px; border-radius: 4px; background: #c8b9ec; }
    .outline-card.front span:last-child { width: 70%; }
    .arc { position: absolute; width: 58px; height: 58px; right: 0; top: 0; border: 8px solid #e1d9f4; border-left-color: #7137da; border-radius: 50%; transform: rotate(35deg); }
    .stats-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
    .stat { display: flex; align-items: center; gap: 18px; min-width: 0; padding: 20px 24px; }
    .stat-icon, .deck-icon { display: grid; place-items: center; flex: none; width: 54px; height: 54px; border-radius: 14px; background: #f1edff; color: #6736d1; font-size: 1.45rem; }
    .stat .metric { color: #28134f; font-size: 2rem; margin: 7px 0 0; }
    .lower-grid { display: grid; grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr); gap: 22px; align-items: start; margin-top: 26px; }
    .section-heading { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 0 0 14px; }
    .section-heading h2, .quick-actions h2 { display: flex; align-items: center; gap: 10px; margin: 0; font-size: 1.35rem; color: #241344; }
    .section-heading h2 app-icon, .quick-actions h2 app-icon { color: #6736d1; }
    .section-heading a { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
    .deck-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 15px; }
    .deck { min-width: 0; display: grid; grid-template-columns: 54px minmax(0, 1fr) 22px; align-items: center; gap: 0 14px; color: inherit; }
    .deck:hover { text-decoration: none; border-color: #bdb0e8; }
    .deck-summary { display: grid; min-width: 0; gap: 4px; }
    .deck-summary strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .deck-summary small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .deck-chevron { color: #817993; }
    .deck .progress { grid-column: 1 / -1; margin: 18px 0 9px; }
    .deck-progress { grid-column: 1 / -1; }
    .quick-actions { display: grid; gap: 9px; padding: 20px; margin-top: 41px; }
    .quick-actions h2 { margin-bottom: 5px; }
    .quick-actions a { display: flex; align-items: center; gap: 12px; background: #f4f0ff; border-radius: 10px; padding: 10px 13px; font-weight: 650; color: #28164c; }
    .quick-actions a:hover { background: #ebe3ff; text-decoration: none; }
    .quick-actions a app-icon:first-child { color: #6736d1; }
    .quick-actions a app-icon:last-child { margin-left: auto; }
    @media (max-width: 1200px) { .deck-grid { grid-template-columns: 1fr; } .journey-art { right: 4%; } }
    @media (max-width: 950px) { .lower-grid { grid-template-columns: 1fr; } .deck-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .quick-actions { margin-top: 0; } }
    @media (max-width: 720px) { .stats-grid { grid-template-columns: 1fr; gap: 10px; } .journey-content { max-width: 100%; } .journey-art { opacity: .16; right: -35px; } }
    @media (max-width: 580px) { .deck-grid { grid-template-columns: 1fr; } .journey { min-height: 235px; padding: 24px; } .quick-actions { padding: 18px; } }
    @media (prefers-reduced-motion: reduce) { .loading-ring { animation: none; } }
  `],
})
export class DashboardPageComponent {
  private dashboardService = inject(DashboardService);
  private stats = inject(StatisticsService);
  private deckService = inject(DecksService);
  readonly data = signal<Dashboard | null>(null);
  readonly overview = signal<Overview | null>(null);
  readonly decks = signal<Deck[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  constructor() { this.load(); }
  load() {
    this.loading.set(true); this.error.set('');
    forkJoin({ dashboard: this.dashboardService.get(), stats: this.stats.overview(), decks: this.deckService.all() }).subscribe({
      next: ({ dashboard, stats, decks }) => { this.data.set(dashboard); this.overview.set(stats); this.decks.set(decks.slice(0, 6)); this.loading.set(false); },
      error: err => { this.error.set(apiError(err)); this.loading.set(false); },
    });
  }
}
