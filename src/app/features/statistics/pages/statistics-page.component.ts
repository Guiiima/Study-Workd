import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { apiError } from '../../../core/http/api-error';
import { Activity, Overview, Subject } from '../../../core/http/api.models';
import { StatisticsService } from '../data-access/statistics.service';
import { EmptyVisualComponent } from '../../../shared/ui/empty-visual/empty-visual.component';

@Component({
  selector: 'app-statistics-page', imports: [RouterLink, EmptyVisualComponent],
  template: `<div class="page-heading"><div><p class="eyebrow">Seu progresso</p><h1>Desempenho</h1><p>Veja como seu aprendizado evolui.</p></div><a class="button" routerLink="/study">Estudar agora</a></div>
    @if (loading()) { <p class="panel">Carregando estatísticas...</p> }
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></p> }
    @if (overview(); as stats) {
      <div class="grid"><div class="panel"><span class="muted">Cards estudados</span><p class="metric">{{ stats.studiedCards }}</p></div><div class="panel"><span class="muted">Retenção</span><p class="metric">{{ stats.retentionRate }}%</p></div><div class="panel"><span class="muted">Sequência atual</span><p class="metric">{{ stats.currentStreak }} dias</p></div><div class="panel"><span class="muted">Total de cards</span><p class="metric">{{ stats.totalCards }}</p></div><div class="panel"><span class="muted">Dominados</span><p class="metric">{{ stats.masteredCards }}</p></div><div class="panel"><span class="muted">Tempo de estudo</span><p class="metric">{{ (stats.totalStudyTimeMs / 60000).toFixed(0) }} min</p></div></div>
      @if (stats.currentStreak >= 7 || stats.masteredCards >= 10) { <div class="panel milestone"><app-empty-visual icon="trophy" /><div><p class="eyebrow">Marco de aprendizado</p><h2>Seu esforço está rendendo!</h2><p class="muted">{{ stats.currentStreak >= 7 ? 'Você mantém uma sequência de ' + stats.currentStreak + ' dias.' : 'Você já dominou ' + stats.masteredCards + ' cards.' }}</p></div></div> }
      <h2 class="section-title">Por grupo</h2>
      @if (!subjects().length) { <div class="panel empty"><app-empty-visual /><h2>Sem dados de estudo ainda</h2><p>Crie seus primeiros cards e comece a revisar.</p><a class="button" routerLink="/groups">Criar grupo</a></div> }
      <div class="list">@for (subject of subjects(); track subject.groupId) { <div class="panel"><div class="item"><h3><a [routerLink]="['/groups', subject.groupId]">{{ subject.groupName }}</a></h3><span>{{ subject.masteryPercent }}% de domínio</span></div><div class="progress"><span [style.width.%]="subject.masteryPercent"></span></div><p class="muted">{{ subject.totalCards }} cards · {{ subject.dueCount }} pendentes · {{ subject.totalReviews }} revisões</p><div class="subject-decks">@for (deck of subject.decks; track deck.deckId) { <a class="pill" [routerLink]="['/decks', deck.deckId]">{{ deck.deckName }} · {{ deck.masteryPercent }}%</a> }</div></div> }</div>
      <h2 class="section-title">Atividade recente</h2><div class="panel table-wrap"><table><thead><tr><th>Dia</th><th>Revisões</th><th>Acertos</th><th>Tempo</th></tr></thead><tbody>@for (day of activity(); track day.date) { <tr><td>{{ day.date }}</td><td>{{ day.reviewsCount }}</td><td>{{ day.passedCount }}</td><td>{{ (day.durationMs / 60000).toFixed(0) }} min</td></tr> }</tbody></table></div>
    }`, styles: [`.section-title { margin: 32px 0 16px; } .subject-decks { margin-top: 15px; } .milestone { display: flex; align-items: center; gap: 22px; margin-top: 22px; background: linear-gradient(115deg, #f2ecff, #fff); } .milestone app-empty-visual { margin-bottom: 0; } .milestone h2 { margin: 3px 0 6px; } .milestone p { margin-bottom: 0; } .list > .panel { border-left: 3px solid #aa91e8; } @media (max-width: 600px) { .milestone { align-items: flex-start; } .milestone app-empty-visual { display: none; } }`],
})
export class StatisticsPageComponent {
  private service = inject(StatisticsService);
  readonly overview = signal<Overview | null>(null); readonly subjects = signal<Subject[]>([]); readonly activity = signal<Activity[]>([]);
  readonly loading = signal(true); readonly error = signal('');
  constructor() { this.load(); }
  load() { this.loading.set(true); this.error.set(''); forkJoin({ overview: this.service.overview(), subjects: this.service.subjects(), activity: this.service.activity() }).subscribe({ next: result => { this.overview.set(result.overview); this.subjects.set(result.subjects); this.activity.set(result.activity); this.loading.set(false); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
}
