import { Component, isDevMode, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MascotComponent } from '../../shared/ui/mascot/mascot.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { AuthService } from './auth.service';
import { apiError } from '../http/api-error';

@Component({
  selector: 'app-auth-page',
  imports: [ReactiveFormsModule, RouterLink, MascotComponent, IconComponent],
  template: `
    <main class="auth-layout">
      <section class="auth-intro" aria-label="Sobre o StudyFlash">
        <div class="brand"><span class="brand-icon" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><rect x="5" y="8" width="31" height="32" rx="5" fill="#9559EF" transform="rotate(-8 5 8)"/><rect x="13" y="6" width="31" height="36" rx="5" fill="white"/><rect x="13" y="6" width="31" height="36" rx="5" stroke="#E8DDFF" stroke-width="2"/><path d="M20 19h17M20 25h13" stroke="#613AC6" stroke-width="2.5" stroke-linecap="round"/></svg></span><span>Study<span>Flash</span></span></div>
        <div class="intro-content">
          <p class="intro-pill"><app-icon name="layers" /> Seu sistema de estudos por Flashcards</p>
          <h1>Estude, revise<br /><span>e evolua.</span></h1>
          <p class="intro-copy">Organize seus conteúdos, crie flashcards inteligentes, revise no momento certo e acompanhe seu progresso.</p>
          <ul class="features">
            <li><app-icon name="zap" />Flashcards personalizados</li>
            <li><app-icon name="calendar" />Revisão espaçada</li>
            <li><app-icon name="chart" />Acompanhamento de progresso</li>
            <li><app-icon name="trophy" />Metas e conquistas</li>
          </ul>
        </div>
        <div class="mascot-glow" aria-hidden="true"></div>
        <app-mascot class="intro-mascot" [size]="510" mood="welcome" [decorative]="true" [priority]="true" />
      </section>
      <section class="auth-side">
        <div class="auth-card">
          <h2>{{ registerMode ? 'Comece a evoluir!' : 'Bem-vindo de volta!' }}</h2>
          <p class="subtitle">{{ registerMode ? 'Crie sua conta e organize seus estudos.' : 'Entre na sua conta e continue seus estudos.' }}</p>
          @if (error()) { <p class="feedback error" role="alert">{{ error() }}</p> }
          <form [formGroup]="form" (ngSubmit)="submit()">
            @if (registerMode) {
              <label class="auth-field"><span><app-icon name="user-plus" /> Nome</span><input formControlName="name" autocomplete="name" placeholder="Como podemos chamar você?" maxlength="120" required /></label>
            }
            <label class="auth-field"><span><app-icon name="mail" /> E-mail</span><input formControlName="email" type="email" autocomplete="email" placeholder="Digite seu e-mail" maxlength="255" required /></label>
            <label class="auth-field"><span><app-icon name="lock" /> Senha</span><span class="password-wrap"><input formControlName="password" [type]="showPassword() ? 'text' : 'password'" [attr.autocomplete]="registerMode ? 'new-password' : 'current-password'" [attr.minlength]="registerMode ? 8 : null" placeholder="Digite sua senha" required /><button type="button" class="show-password" (click)="showPassword.set(!showPassword())" [attr.aria-label]="showPassword() ? 'Ocultar senha' : 'Mostrar senha'"><app-icon [name]="showPassword() ? 'eye-off' : 'eye'" /></button></span></label>
            @if (registerMode) { <label class="auth-field"><span><app-icon name="calendar" /> Fuso horário</span><input formControlName="timezone" maxlength="64" required /></label> }
            <button class="primary-action" [disabled]="loading() || form.invalid"><app-icon [name]="registerMode ? 'user-plus' : 'login'" />{{ loading() ? 'Aguarde...' : (registerMode ? 'Criar conta' : 'Entrar') }}</button>
          </form>
          <div class="divider"><span>{{ registerMode ? 'Já tem uma conta?' : 'Ainda não tem uma conta?' }}</span></div>
          <a class="register-action" [routerLink]="registerMode ? '/login' : '/register'"><app-icon [name]="registerMode ? 'login' : 'user-plus'" />{{ registerMode ? 'Entrar na minha conta' : 'Cadastrar-se gratuitamente' }}</a>
          @if (development) {
            <div class="divider"><span>Quer apenas explorar?</span></div>
            <button type="button" class="local-action" (click)="enterLocal()"><app-icon name="play" />Acessar sem conta (local)</button>
          }
        </div>
      </section>
    </main>
  `,
  styles: [`
    :host { display: block; }
    .auth-layout { min-height: 100svh; display: grid; grid-template-columns: 55% 45%; background: radial-gradient(circle at 43% 58%, #7252d5 0, transparent 39%), linear-gradient(125deg, #27166e 8%, #4630a4 55%, #7650de); overflow: hidden; }
    .auth-intro { position: relative; min-height: 100svh; padding: clamp(30px, 4.8vw, 84px) clamp(30px, 5vw, 90px); color: white; isolation: isolate; overflow: hidden; }
    .auth-intro::before { content: ''; position: absolute; z-index: -1; width: 110%; height: 43%; left: -25%; bottom: -25%; border-radius: 50%; background: #a487ff66; transform: rotate(-9deg); }
    .auth-intro::after { content: ''; position: absolute; z-index: -1; right: -36%; top: -14%; width: 45%; height: 120%; border-radius: 50%; background: #d8caff55; transform: rotate(20deg); }
    .brand { position: relative; z-index: 2; display: flex; align-items: center; gap: 14px; font-size: clamp(24px, 2.2vw, 34px); font-weight: 850; letter-spacing: -.045em; white-space: nowrap; }
    .brand > span:last-child > span { color: #c7b5ff; }
    .brand-icon { display: grid; place-items: center; width: 48px; height: 48px; flex: none; } .brand-icon svg { width: 100%; height: 100%; }
    .intro-content { position: relative; z-index: 2; max-width: 440px; margin-top: clamp(44px, 7vh, 85px); }
    .intro-pill { display: inline-flex; align-items: center; gap: 12px; border-radius: 40px; padding: 10px 20px; background: #ffffff30; font-weight: 700; margin-bottom: 26px; white-space: nowrap; font-size: clamp(12px, 1vw, 16px); }
    .intro-pill app-icon { font-size: 20px; }
    .intro-content h1 { font-size: clamp(46px, 4.4vw, 72px); line-height: 1.02; letter-spacing: -.055em; margin: 0 0 26px; color: white; }
    .intro-content h1 span { color: #d3beff; }
    .intro-copy { max-width: 390px; font-size: clamp(16px, 1.2vw, 20px); line-height: 1.5; margin-bottom: 28px; }
    .features { list-style: none; display: grid; gap: clamp(12px, 1.7vh, 22px); padding: 0; margin: 0; font-weight: 700; font-size: clamp(14px, 1vw, 17px); }
    .features li { display: flex; align-items: center; gap: 20px; }
    .features li app-icon { width: 38px; height: 30px; color: #ffe168; }
    .features li:nth-child(2) app-icon, .features li:nth-child(3) app-icon { color: white; }
    .mascot-glow { position: absolute; width: 49%; aspect-ratio: 1; right: 3%; top: 32%; border-radius: 50%; background: #ab8bff33; }
    .intro-mascot { position: absolute; z-index: 2; width: min(45vw, 460px); right: 8%; top: 23%; filter: drop-shadow(0 15px 12px #24107455); }
    .auth-side { position: relative; z-index: 2; display: grid; place-items: center; margin-left: -80px; padding: 30px clamp(24px, 4vw, 88px) 30px clamp(100px, 8vw, 150px); background: linear-gradient(125deg, #e8e2ff, #f4f2ff 75%); border-radius: 42% 0 0 42% / 100% 0 0 100%; }
    .auth-card { position: relative; z-index: 3; width: min(100%, 615px); background: white; border: 1px solid #e2def4; border-radius: 26px; padding: clamp(32px, 3.3vw, 60px) clamp(30px, 4vw, 70px); box-shadow: 0 20px 45px #48339d16; }
    .auth-card h2 { font-size: clamp(27px, 2.3vw, 39px); line-height: 1.12; letter-spacing: -.04em; margin: 0 0 10px; color: #171039; }
    .subtitle { color: #77758f; font-size: 17px; margin-bottom: 28px; }
    .auth-field { display: grid; gap: 8px; margin-bottom: 20px; color: #191342; font-weight: 700; }
    .auth-field > span:first-child { display: flex; gap: 10px; align-items: center; }
    .auth-field app-icon { width: 21px; height: 21px; color: #352195; }
    .auth-field input { width: 100%; height: 50px; padding: 0 18px; border: 1px solid #cfcddd; border-radius: 12px; background: white; color: #191342; outline: none; }
    .auth-field input:focus { border-color: #7953df; box-shadow: 0 0 0 3px #7751dd25; }
    .auth-field input::placeholder { color: #86849a; font-weight: 400; }
    .password-wrap { position: relative; }
    .password-wrap input { padding-right: 92px; }
    .show-password { position: absolute; top: 50%; right: 12px; transform: translateY(-50%); border: 0; background: none; color: #4c3999; padding: 8px; border-radius: 7px; }
    .show-password:hover { background: #f0ebff; } .show-password:focus-visible { outline: 3px solid #aa83f3; }
    .form-options { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 14px; margin: 2px 0 24px; }
    .form-options label { display: flex; align-items: center; gap: 8px; }
    .form-options input { accent-color: #6534cc; width: 18px; height: 18px; }
    .forgot { color: #6c3bc9; cursor: help; }
    .primary-action, .register-action, .local-action { width: 100%; min-height: 53px; display: flex; justify-content: center; align-items: center; gap: 10px; border-radius: 12px; font-weight: 750; border: 0; }
    .primary-action { color: white; background: linear-gradient(100deg, #9245ef, #622bd0); box-shadow: 0 7px 14px #7136db22; font-size: 17px; }
    .primary-action:hover:not(:disabled) { background: linear-gradient(100deg, #7830db, #4b1db2); } .primary-action:disabled { opacity: .55; cursor: not-allowed; }
    .register-action { color: #4922b4; border: 1px solid #b49fe9; background: white; text-decoration: none; }
    .register-action:hover { background: #f8f5ff; text-decoration: none; }
    .local-action { background: #eceafd; color: #25145d; } .local-action:hover { background: #dcd5fb; } .primary-action:focus-visible, .register-action:focus-visible, .local-action:focus-visible { outline: 3px solid #a78ae9; outline-offset: 3px; }
    .divider { display: flex; align-items: center; gap: 12px; color: #4f4b67; font-size: 14px; white-space: nowrap; margin: 22px 0 18px; }
    .divider::before, .divider::after { content: ''; height: 1px; flex: 1; background: #e2dfef; }
    @media (max-width: 1450px) and (min-width: 901px) { .intro-mascot { width: min(22vw, 320px); right: 9%; top: 29%; } .intro-content { max-width: 300px; } .intro-content h1 { font-size: clamp(39px, 3.1vw, 44px); } .intro-copy { max-width: 280px; } .auth-side { padding: 22px 24px 22px 105px; margin-left: -65px; } }
    @media (max-height: 780px) and (min-width: 901px) { .auth-intro { padding-top: 28px; padding-bottom: 25px; } .intro-content { margin-top: 28px; } .intro-content h1 { margin-bottom: 14px; } .intro-copy { margin-bottom: 14px; } .features { gap: 10px; } .auth-card { padding-top: 30px; padding-bottom: 30px; } .subtitle { margin-bottom: 17px; } .auth-field { margin-bottom: 13px; } .divider { margin: 13px 0; } }
    @media (max-width: 900px) { .auth-layout { grid-template-columns: 1fr; overflow: visible; } .auth-intro { min-height: 370px; padding: 26px 32px; overflow: hidden; } .auth-intro::after { display: none; } .intro-content { margin-top: 24px; max-width: 65%; } .intro-content h1 { font-size: 43px; margin-bottom: 10px; } .intro-pill, .features { display: none; } .intro-copy { margin-bottom: 0; font-size: 15px; } .intro-mascot { width: 260px; right: 0; top: 85px; } .mascot-glow { width: 250px; right: 0; top: 80px; } .auth-side { margin-left: 0; border-radius: 0; padding: 25px 18px 40px; } .auth-card { max-width: 600px; } }
    @media (max-width: 550px) { .auth-intro { min-height: 280px; padding: 20px; } .brand { font-size: 25px; } .brand-icon { width: 34px; height: 34px; } .intro-content { max-width: 50%; margin-top: 23px; } .intro-content h1 { font-size: clamp(29px, 7.7vw, 40px); } .intro-copy { font-size: 12.5px; line-height: 1.4; } .intro-mascot { width: 43vw; right: 0; top: 88px; } .auth-card { border-radius: 20px; padding: 30px 22px; } .auth-card h2 { font-size: 28px; } .subtitle { font-size: 15px; } }
    @media (prefers-reduced-motion: reduce) { *, *::before, *::after { scroll-behavior: auto; } }
  `],
})
export class AuthPageComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  readonly registerMode = this.route.snapshot.routeConfig?.path === 'register';
  readonly development = isDevMode();
  readonly loading = signal(false);
  readonly error = signal('');
  readonly showPassword = signal(false);
  readonly form = this.fb.nonNullable.group({ name: ['', Validators.required], email: ['', [Validators.required, Validators.email]], password: ['', Validators.required], timezone: [Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo'] });
  constructor() {
    if (!this.registerMode) {
      this.form.controls.name.clearValidators();
      this.form.controls.name.updateValueAndValidity();
    }
  }
  submit() {
    if (this.form.invalid) return;
    const { name, email, password, timezone } = this.form.getRawValue();
    if (this.registerMode && (password.length < 8 || new TextEncoder().encode(password).length > 72)) { this.error.set('A senha deve ter de 8 a 72 bytes.'); return; }
    this.loading.set(true); this.error.set('');
    const action = this.registerMode ? this.auth.register(name.trim(), email.trim(), password, timezone) : this.auth.login(email.trim(), password);
    action.subscribe({
      next: () => { const target = this.route.snapshot.queryParamMap.get('returnUrl'); void this.router.navigateByUrl(target?.startsWith('/') && !target.startsWith('//') ? target : '/dashboard'); },
      error: err => { this.error.set(apiError(err)); this.loading.set(false); },
    });
  }
  enterLocal() { this.auth.enterLocal(); void this.router.navigateByUrl('/dashboard'); }
}
