import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Dashboard, Deck, Overview } from '../../../../core/http/api.models';
import { apiError } from '../../../../core/http/api-error';
import { DecksService } from '../../../decks/data-access/decks.service';
import { StatisticsService } from '../../../statistics/data-access/statistics.service';
import { DashboardService } from '../../data-access/dashboard.service';
import { MascotComponent } from '../../../../shared/ui/mascot/mascot.component';

@Component({
  selector: 'app-dashboard-page', imports: [RouterLink, MascotComponent],
  template: `
    <div class="page-heading"><div><p class="eyebrow">Visão geral</p><h1>Olá, {{ data()?.userName || 'estudante' }}!</h1><p>Um pouco de aprendizado, todos os dias.</p></div><a class="button secondary" routerLink="/groups">Ver grupos</a></div>
    @if (loading()) { <div class="panel loading-state" role="status"><app-mascot [size]="70" mood="loading" [decorative]="true" /> Carregando seus dados...</div> }
    @if (error()) { <div class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></div> }
    @if (data(); as dashboard) {
      <section class="hero"><div><p class="eyebrow">Sua jornada de hoje</p><h2>{{ dashboard.dueCardsCount + dashboard.newCardsCount ? 'Pronto para aprender?' : 'Tudo em dia!' }}</h2><p>{{ dashboard.dueCardsCount }} revisões pendentes · {{ dashboard.newCardsCount }} cards novos · cerca de {{ dashboard.estimatedMinutes }} min</p><a class="button" routerLink="/study">Começar a estudar →</a></div><app-mascot class="hero-mascot" [size]="210" mood="welcome" description="Mascote Studyflow dando boas-vindas com flashcards" [priority]="true" /></section>
      <section class="grid" aria-label="Seu progresso">
        <article class="panel"><span class="muted">Cards estudados</span><p class="metric">{{ overview()?.studiedCards ?? '—' }}</p></article>
        <article class="panel"><span class="muted">Retenção</span><p class="metric">{{ overview()?.retentionRate ?? '—' }}%</p></article>
        <article class="panel"><span class="muted">Sequência</span><p class="metric">{{ dashboard.streak.current }} dias</p></article>
      </section>
      <div class="section-heading"><h2>Meus decks</h2><a routerLink="/decks">Ver todos →</a></div>
      @if (decks().length) {
        <div class="grid">@for (deck of decks(); track deck.id) {
          <a class="panel deck" [routerLink]="['/decks', deck.id]"><span class="deck-icon">▤</span><h3>{{ deck.name }}</h3><p class="muted">{{ deck.totalCards }} flashcards · {{ deck.dueCount }} pendentes</p><div class="progress"><span [style.width.%]="deck.masteryPercent"></span></div><small class="muted">{{ deck.masteryPercent }}% aprendido</small></a>
        }</div>
      } @else { <div class="panel empty"><h2>Seus decks aparecerão aqui</h2><p>Crie um grupo e adicione seu primeiro deck.</p><a class="button" routerLink="/groups">Criar grupo</a></div> }
    }
  `,
  styles: [`.section-heading { display: flex; justify-content: space-between; align-items: center; margin: 28px 0 14px; } .section-heading h2 { margin: 0; } .hero .eyebrow { color: #e7e0ff; } .hero-mascot { align-self: center; filter: drop-shadow(0 12px 20px #39219935); } .hero > div { min-width: 0; } .loading-state { display: flex; align-items: center; gap: 16px; } .deck { display: block; color: inherit; } .deck:hover { text-decoration: none; border-color: #bcb2f4; } .deck-icon { display: grid; place-items: center; background: #f0edff; color: #6954d8; border-radius: 9px; width: 38px; height: 38px; font-size: 1.4rem; margin-bottom: 18px; } .deck h3 { margin-bottom: 7px; } .deck p { margin-bottom: 0; } @media (max-width: 600px) { .hero-mascot { align-self: center; } }`],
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
