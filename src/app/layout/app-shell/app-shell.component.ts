import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { MascotComponent } from '../../shared/ui/mascot/mascot.component';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ReactiveFormsModule, MascotComponent],
  template: `
    <div class="shell" [class.collapsed]="collapsed()">
      <aside class="sidebar">
        <div class="logo"><app-mascot [size]="43" [animated]="false" [decorative]="true" /><span class="logo-text">studyflow<span class="dot">.</span></span></div>
        <nav aria-label="Navegação principal">
          <a routerLink="/dashboard" routerLinkActive="active"><span>◫</span><b>Dashboard</b></a>
          <a routerLink="/groups" routerLinkActive="active"><span>▦</span><b>Grupos</b></a>
          <a routerLink="/decks" routerLinkActive="active"><span>▤</span><b>Decks</b></a>
          <a routerLink="/flashcards" routerLinkActive="active"><span>▧</span><b>Flashcards</b></a>
          <a routerLink="/tags" routerLinkActive="active"><span>⌗</span><b>Tags</b></a>
          <a routerLink="/study" routerLinkActive="active"><span>◉</span><b>Estudar</b></a>
          <a routerLink="/reviews" routerLinkActive="active"><span>↻</span><b>Revisões</b></a>
          <a routerLink="/statistics" routerLinkActive="active"><span>▥</span><b>Desempenho</b></a>
        </nav>
        <div class="sidebar-bottom">
          <a routerLink="/profile" routerLinkActive="active"><span>⚙</span><b>Configurações</b></a>
          <button type="button" (click)="logout()"><span>↪</span><b>Sair</b></button>
        </div>
      </aside>
      <div class="workspace">
        <header class="header">
          <div class="header-left"><button type="button" class="collapse-button" (click)="collapsed.set(!collapsed())" [attr.aria-label]="collapsed() ? 'Expandir menu' : 'Recolher menu'">☰</button><span class="breadcrumb">Studyflow <span>/</span> {{ section() }}</span></div>
          <div class="header-right">
            <form (submit)="search($event)"><input class="search-input" [formControl]="query" maxlength="200" placeholder="Buscar conteúdo..." aria-label="Buscar conteúdo" /></form>
            <a class="profile" routerLink="/profile" aria-label="Abrir perfil"><span>{{ auth.user()?.name?.charAt(0)?.toUpperCase() || 'U' }}</span><b>{{ auth.user()?.name || 'Perfil' }}</b></a>
          </div>
        </header>
        <div class="main-content"><router-outlet /></div>
      </div>
    </div>
  `,
  styles: [`
    .shell { --side: 250px; min-height: 100vh; }
    .shell.collapsed { --side: 76px; }
    .sidebar { width: var(--side); position: fixed; z-index: 10; inset: 0 auto 0 0; background: #fff; border-right: 1px solid #e8e8f0; display: flex; flex-direction: column; padding: 24px 14px; transition: width .2s; overflow: hidden; }
    .logo { height: 60px; display: flex; align-items: center; gap: 8px; padding: 0 4px 15px; font-size: 1.28rem; font-weight: 800; white-space: nowrap; }
    .dot { color: #6954d8; }
    nav, .sidebar-bottom { display: grid; gap: 5px; }
    .sidebar-bottom { margin-top: auto; }
    nav a, .sidebar-bottom a, .sidebar-bottom button { width: 100%; display: flex; align-items: center; gap: 13px; border: 0; background: none; border-radius: 10px; color: #696a81; text-align: left; padding: 11px 13px; white-space: nowrap; font-weight: 600; }
    nav a:hover, .sidebar-bottom a:hover, .sidebar-bottom button:hover, .active { background: #f1efff !important; color: #624ed4 !important; text-decoration: none; }
    nav span, .sidebar-bottom span { width: 24px; min-width: 24px; font-size: 1.3rem; line-height: 1; text-align: center; }
    nav b, .sidebar-bottom b { font-weight: 600; }
    .collapsed .logo-text, .collapsed nav b, .collapsed .sidebar-bottom b { display: none; }
    .workspace { margin-left: var(--side); transition: margin-left .2s; min-width: 0; }
    .header { position: sticky; top: 0; z-index: 5; height: 76px; display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 0 clamp(20px, 3vw, 48px); border-bottom: 1px solid #e8e8f0; background: #fff; }
    .header-left, .header-right { display: flex; align-items: center; gap: 20px; min-width: 0; }
    .collapse-button { border: 0; background: transparent; font-size: 1.25rem; color: #5b5c73; }
    .breadcrumb { white-space: nowrap; color: #66687f; }
    .breadcrumb span { padding: 0 7px; color: #b0b0c0; }
    .search-input { width: min(290px, 25vw); background: #f8f8fb; }
    .profile { display: flex; align-items: center; gap: 9px; white-space: nowrap; color: #33334e; font-size: .9rem; }
    .profile span { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: #ede9ff; color: #624ed4; font-weight: 700; }
    .main-content { padding: 34px clamp(20px, 3vw, 48px) 60px; }
    @media (max-width: 800px) { .shell { --side: 76px; } .logo-text, nav b, .sidebar-bottom b { display: none; } .header { padding: 0 18px; } .profile b { display: none; } }
    @media (max-width: 560px) { .shell, .shell.collapsed { --side: 0px; } .sidebar { transform: translateX(-100%); } .shell.collapsed { --side: 250px; } .shell.collapsed .sidebar { transform: none; width: 250px; box-shadow: 10px 0 30px #25254218; } .shell.collapsed .logo-text, .shell.collapsed nav b, .shell.collapsed .sidebar-bottom b { display: inline; } .shell.collapsed .workspace { margin-left: 0; } .search-input { width: 130px; } .breadcrumb { display: none; } .main-content { padding: 25px 16px 45px; } }
  `],
})
export class AppShellComponent {
  readonly auth = inject(AuthService);
  private router = inject(Router);
  readonly collapsed = signal(false);
  readonly section = signal('Dashboard');
  readonly query = new FormControl('', { nonNullable: true });
  constructor() {
    this.updateSection();
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => this.updateSection());
  }
  private updateSection() {
    const part = this.router.url.split('?')[0].split('/')[1];
    this.section.set(({ dashboard: 'Dashboard', groups: 'Grupos', decks: 'Decks', flashcards: 'Flashcards', tags: 'Tags', study: 'Estudar', reviews: 'Revisões', statistics: 'Desempenho', profile: 'Configurações', search: 'Busca' } as Record<string, string>)[part] || 'Dashboard');
  }
  search(event: Event) { event.preventDefault(); if (this.query.value.trim()) void this.router.navigate(['/search'], { queryParams: { q: this.query.value.trim() } }); }
  logout() { this.auth.logout().subscribe({ next: () => void this.router.navigate(['/login']), error: () => void this.router.navigate(['/login']) }); }
}
