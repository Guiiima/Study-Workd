import { Component, HostListener, inject, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { apiError } from '../../core/http/api-error';
import { DemoApiService } from '../../core/demo/demo-api.service';
import { DemoModeService } from '../../core/demo/demo-mode.service';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ReactiveFormsModule, IconComponent],
  template: `
    <div class="shell" [class.collapsed]="collapsed()">
      <aside class="sidebar">
        <div class="logo"><span class="brand-mark"><app-icon name="cards" /></span><span class="logo-text">Study<span class="dot">Flash</span></span></div>
        <nav aria-label="Navegação principal">
          <a routerLink="/dashboard" routerLinkActive="active"><app-icon name="home" /><b>Dashboard</b></a>
          <a routerLink="/groups" [class.active]="libraryActive()"><app-icon name="layers" /><b>Biblioteca</b></a>
          <a routerLink="/study" routerLinkActive="active"><app-icon name="play" /><b>Estudar</b></a>
          <a routerLink="/statistics" routerLinkActive="active"><app-icon name="chart" /><b>Progresso</b></a>
        </nav>
        <div class="sidebar-bottom">
          <a routerLink="/profile" routerLinkActive="active"><app-icon name="settings" /><b>Configurações</b></a>
          <button type="button" (click)="logout()"><app-icon name="logout" /><b>Sair</b></button>
        </div>
      </aside>
      <div class="workspace">
        <header class="header">
          <div class="header-left"><button type="button" class="collapse-button" (click)="collapsed.set(!collapsed())" [attr.aria-label]="collapsed() ? 'Expandir menu' : 'Recolher menu'"><app-icon name="menu" /></button><span class="breadcrumb">StudyFlash <span>/</span> {{ section() }}</span></div>
          <div class="header-right">
            <form class="search-form" (submit)="search($event)"><app-icon name="search" /><input class="search-input" [formControl]="query" maxlength="200" placeholder="Buscar conteúdo..." aria-label="Buscar conteúdo" /></form>
            <div class="profile-menu">
              <button type="button" class="profile" aria-label="Abrir menu da conta" aria-controls="account-menu" [attr.aria-expanded]="profileMenuOpen()" (click)="toggleProfileMenu()"><span>{{ auth.user()?.name?.charAt(0)?.toUpperCase() || 'U' }}</span><b>{{ auth.user()?.name || 'Perfil' }}</b><app-icon name="chevron" /></button>
              @if (profileMenuOpen()) {
                <div id="account-menu" class="account-menu">
                  <div class="account-heading"><strong>{{ auth.user()?.name || 'Minha conta' }}</strong><small>{{ auth.user()?.email }}</small></div>
                  <form [formGroup]="quickSettings" (ngSubmit)="saveQuickSettings()">
                    <h2>Ajustes rápidos</h2>
                    <label>Novos cards por dia<input type="number" formControlName="dailyNewLimit" min="0" max="500" /></label>
                    <label>Revisões por dia<input type="number" formControlName="dailyReviewLimit" min="1" max="2000" /></label>
                    <label>Retenção desejada<input type="number" formControlName="desiredRetention" min="0.7" max="0.99" step="0.01" /></label>
                    @if (menuError()) { <p class="menu-feedback error" role="alert">{{ menuError() }}</p> }
                    @if (menuSuccess()) { <p class="menu-feedback" role="status">Ajustes salvos.</p> }
                    <button type="submit" class="button save-quick" [disabled]="quickSettings.invalid || savingQuickSettings()">{{ savingQuickSettings() ? 'Salvando...' : 'Salvar ajustes' }}</button>
                  </form>
                  <div class="menu-links"><a routerLink="/profile" (click)="profileMenuOpen.set(false)"><app-icon name="settings" /> Configurações completas <app-icon name="chevron" /></a><button type="button" (click)="profileMenuOpen.set(false); logout()"><app-icon name="logout" /> Sair</button></div>
                </div>
              }
            </div>
          </div>
        </header>
        @if (demo.enabled()) { <div class="demo-banner" role="status"><span><strong>Dados de demonstração</strong> · alterações salvas somente neste navegador.</span><span class="demo-actions"><button type="button" (click)="resetDemo()">Restaurar exemplo</button><button type="button" (click)="leaveDemo()">Voltar à conta real</button></span></div> }
        <div class="main-content"><router-outlet /></div>
      </div>
    </div>
  `,
  styles: [`
    .shell { --side: 250px; min-height: 100vh; }
    .shell.collapsed { --side: 76px; }
    .sidebar { width: var(--side); position: fixed; z-index: 10; inset: 0 auto 0 0; background: linear-gradient(155deg, #231549, #34206b); color: #fff; display: flex; flex-direction: column; padding: 26px 14px; transition: width .2s; overflow: hidden; }
    .logo { height: 72px; display: flex; align-items: center; gap: 10px; padding: 0 7px 20px; font-size: 1.35rem; font-weight: 800; letter-spacing: -.045em; white-space: nowrap; }
    .brand-mark { width: 34px; height: 34px; min-width: 34px; border-radius: 7px; display: grid; place-items: center; background: #fff; color: #6339cf; box-shadow: -5px 3px 0 #9060e7; }
    .dot { color: #bba2ff; }
    nav, .sidebar-bottom { display: grid; gap: 5px; }
    .sidebar-bottom { margin-top: auto; padding-top: 16px; border-top: 1px solid #ffffff22; }
    nav a, .sidebar-bottom a, .sidebar-bottom button { width: 100%; display: flex; align-items: center; gap: 13px; border: 0; background: none; border-radius: 11px; color: #e2dafa; text-align: left; padding: 12px 13px; white-space: nowrap; font-weight: 600; }
    nav a:hover, .sidebar-bottom a:hover, .sidebar-bottom button:hover { background: #ffffff18; color: #fff; text-decoration: none; }
    nav a.active, .sidebar-bottom a.active { background: #6939db; color: #fff; text-decoration: none; }
    nav app-icon, .sidebar-bottom app-icon { width: 22px; height: 22px; min-width: 22px; }
    nav b, .sidebar-bottom b { font-weight: 600; }
    .collapsed .logo-text, .collapsed nav b, .collapsed .sidebar-bottom b { display: none; }
    .workspace { margin-left: var(--side); transition: margin-left .2s; min-width: 0; }
    .header { position: sticky; top: 0; z-index: 5; height: 72px; display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 0 clamp(20px, 3vw, 48px); border-bottom: 1px solid #e8e8f0; background: #fff; }
    .header-left, .header-right { display: flex; align-items: center; gap: 20px; min-width: 0; }
    .collapse-button { border: 0; background: transparent; color: #2d205b; display: grid; place-items: center; padding: 6px; }
    .breadcrumb { white-space: nowrap; color: #66687f; }
    .breadcrumb span { padding: 0 7px; color: #b0b0c0; }
    .search-form { display: flex; align-items: center; gap: 9px; background: #f7f5fc; border: 1px solid #e6e1f2; border-radius: 11px; padding: 0 12px; color: #655b82; }
    .search-input { width: min(280px, 23vw); border: 0; background: transparent; box-shadow: none; padding-left: 0; }
    .search-input:focus { box-shadow: none; border: 0; }
    .profile-menu { position: relative; }
    .profile { display: flex; align-items: center; gap: 9px; white-space: nowrap; color: #33334e; font-size: .9rem; border: 0; background: transparent; padding: 6px; border-radius: 10px; }
    .profile:hover, .profile[aria-expanded="true"] { background: #f5f2fc; }
    .profile:focus-visible, .account-menu :is(button, a, input):focus-visible { outline: 2px solid #7047d4; outline-offset: 2px; }
    .profile span { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: #ede9ff; color: #624ed4; font-weight: 700; }
    .profile > app-icon { width: 16px; transform: rotate(90deg); }
    .account-menu { position: absolute; top: calc(100% + 12px); right: 0; width: min(340px, calc(100vw - 24px)); max-height: calc(100vh - 90px); overflow-y: auto; background: white; border: 1px solid #e7e1f2; border-radius: 16px; box-shadow: 0 16px 44px #271b5030; padding: 18px; color: #252542; }
    .account-heading { display: grid; gap: 3px; padding-bottom: 15px; border-bottom: 1px solid #eeeaf5; overflow-wrap: anywhere; }
    .account-heading small { color: #74768d; }
    .account-menu h2 { font-size: 1rem; margin: 16px 0 12px; }
    .account-menu label { display: grid; gap: 5px; font-size: .86rem; font-weight: 600; margin: 0 0 11px; }
    .account-menu input { width: 100%; padding: 8px 10px; border-radius: 8px; border: 1px solid #dcd9e9; color: #252542; background: white; }
    .save-quick { width: 100%; margin-top: 3px; }
    .menu-feedback { font-size: .85rem; color: #4e38af; margin: 5px 0 10px; }
    .menu-feedback.error { color: #ad314d; }
    .menu-links { display: grid; border-top: 1px solid #eeeaf5; margin-top: 16px; padding-top: 8px; }
    .menu-links a, .menu-links button { display: flex; align-items: center; gap: 10px; padding: 10px 5px; border: 0; background: transparent; color: #322a58; font-weight: 600; text-align: left; border-radius: 8px; }
    .menu-links a:hover, .menu-links button:hover { background: #f5f2fc; text-decoration: none; }
    .menu-links app-icon { width: 18px; height: 18px; color: #6742c9; }
    .menu-links a app-icon:last-child { margin-left: auto; width: 15px; }
    .main-content { padding: 34px clamp(20px, 3vw, 48px) 60px; }
    .demo-banner { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 9px clamp(20px, 3vw, 48px); background: #ede8fc; color: #382169; font-size: .85rem; }
    .demo-actions { display: flex; gap: 15px; white-space: nowrap; }
    .demo-actions button { border: 0; background: transparent; color: #542aba; text-decoration: underline; font-weight: 650; padding: 3px; }
    @media (max-width: 700px) { .demo-banner { align-items: flex-start; flex-direction: column; } }
    @media (max-width: 800px) { .shell { --side: 76px; } .logo-text, nav b, .sidebar-bottom b { display: none; } .header { padding: 0 18px; } .profile b { display: none; } }
    @media (max-width: 560px) { .shell, .shell.collapsed { --side: 0px; } .sidebar { transform: translateX(-100%); } .shell.collapsed { --side: 250px; } .shell.collapsed .sidebar { transform: none; width: 250px; box-shadow: 10px 0 30px #25254218; } .shell.collapsed .logo-text, .shell.collapsed nav b, .shell.collapsed .sidebar-bottom b { display: inline; } .shell.collapsed .workspace { margin-left: 0; } .search-input { width: 130px; } .breadcrumb { display: none; } .main-content { padding: 25px 16px 45px; } }
  `],
})
export class AppShellComponent {
  readonly auth = inject(AuthService);
  readonly demo = inject(DemoModeService);
  private demoApi = inject(DemoApiService);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  readonly collapsed = signal(false);
  readonly libraryActive = signal(false);
  readonly profileMenuOpen = signal(false);
  readonly savingQuickSettings = signal(false);
  readonly menuError = signal('');
  readonly menuSuccess = signal(false);
  readonly quickSettings = this.fb.nonNullable.group({
    dailyNewLimit: [20, [Validators.required, Validators.min(0), Validators.max(500)]],
    dailyReviewLimit: [200, [Validators.required, Validators.min(1), Validators.max(2000)]],
    desiredRetention: [0.9, [Validators.required, Validators.min(0.7), Validators.max(0.99)]],
  });
  readonly section = signal('Dashboard');
  readonly query = new FormControl('', { nonNullable: true });
  constructor() {
    this.updateSection();
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => { this.updateSection(); this.profileMenuOpen.set(false); });
  }
  private updateSection() {
    const part = this.router.url.split('?')[0].split('/')[1];
    this.libraryActive.set(['groups', 'decks', 'flashcards', 'tags'].includes(part));
    this.section.set(({ dashboard: 'Início', groups: 'Biblioteca', decks: 'Biblioteca / Decks', flashcards: 'Biblioteca / Flashcards', tags: 'Biblioteca / Tags', study: 'Estudar', reviews: 'Estudar', statistics: 'Progresso', profile: 'Configurações', search: 'Busca' } as Record<string, string>)[part] || 'Início');
  }
  search(event: Event) { event.preventDefault(); if (this.query.value.trim()) void this.router.navigate(['/search'], { queryParams: { q: this.query.value.trim() } }); }
  toggleProfileMenu() {
    if (!this.profileMenuOpen()) {
      const user = this.auth.user();
      if (user) this.quickSettings.setValue({ dailyNewLimit: user.dailyNewLimit, dailyReviewLimit: user.dailyReviewLimit, desiredRetention: user.desiredRetention });
      this.menuError.set(''); this.menuSuccess.set(false);
    }
    this.profileMenuOpen.update(open => !open);
  }
  saveQuickSettings() {
    if (this.quickSettings.invalid || this.savingQuickSettings()) return;
    this.savingQuickSettings.set(true); this.menuError.set(''); this.menuSuccess.set(false);
    this.auth.updateProfile(this.quickSettings.getRawValue()).subscribe({
      next: () => { this.savingQuickSettings.set(false); this.menuSuccess.set(true); },
      error: error => { this.savingQuickSettings.set(false); this.menuError.set(apiError(error)); },
    });
  }
  @HostListener('document:click', ['$event']) closeMenuOutside(event: MouseEvent) {
    if (this.profileMenuOpen() && !(event.target as Element).closest('.profile-menu')) this.profileMenuOpen.set(false);
  }
  @HostListener('document:keydown.escape') closeMenuOnEscape() { this.profileMenuOpen.set(false); }
  logout() { this.auth.logout().subscribe({ next: () => void this.router.navigate(['/login']), error: () => void this.router.navigate(['/login']) }); }
  resetDemo() { if (!window.confirm('Restaurar os dados de demonstração e perder as alterações locais?')) return; this.demoApi.reset(); void this.router.navigateByUrl('/dashboard').then(() => window.location.reload()); }
  leaveDemo() { this.demo.disable(); this.auth.clear(); void this.router.navigate(['/login']); }
}
