import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { apiError } from '../../core/http/api-error';

@Component({
  selector: 'app-profile-page', imports: [ReactiveFormsModule],
  template: `<div class="page-heading"><div><p class="eyebrow">Minha conta</p><h1>Perfil e configurações</h1><p>Personalize seu ritmo de estudos.</p></div></div>
    @if (loading()) { <p class="panel">Carregando perfil...</p> }
    @if (error()) { <p class="feedback error" role="alert">{{ error() }} <button class="button small secondary" (click)="load()">Tentar novamente</button></p> } @if (success()) { <p class="feedback" role="status">Alterações salvas.</p> }
    @if (!loading() && auth.user()) { <form class="panel editor" [formGroup]="form" (ngSubmit)="save()"><h2>Dados pessoais</h2><p class="muted">{{ auth.user()?.email }}</p>
      <label class="field">Nome<input formControlName="name" maxlength="120" required /></label>
      <label class="field">Fuso horário<input formControlName="timezone" maxlength="64" required /></label>
      <h2>Preferências de estudo</h2>
      <label class="field">Novos cards por dia<input type="number" formControlName="dailyNewLimit" min="0" max="500" required /></label>
      <label class="field">Revisões por dia<input type="number" formControlName="dailyReviewLimit" min="1" max="2000" required /></label>
      <label class="field">Retenção desejada (0,70 a 0,99)<input type="number" formControlName="desiredRetention" min="0.70" max="0.99" step="0.01" required /></label>
      <button class="button" [disabled]="form.invalid || saving()">{{ saving() ? 'Salvando...' : 'Salvar alterações' }}</button>
    </form> }`, styles: [`.editor { max-width: 760px; border-top: 3px solid #6a39d6; } .editor h2 { margin-bottom: 16px; } .editor h2:not(:first-child) { margin-top: 30px; padding-top: 25px; border-top: 1px solid #eeeaf5; } .editor > .muted { margin-bottom: 23px; }`],
})
export class ProfilePageComponent {
  readonly auth = inject(AuthService); private fb = inject(FormBuilder);
  readonly loading = signal(true); readonly saving = signal(false); readonly error = signal(''); readonly success = signal(false);
  readonly form = this.fb.nonNullable.group({ name: ['', [Validators.required, Validators.maxLength(120)]], timezone: ['', Validators.required], dailyNewLimit: [20, [Validators.min(0), Validators.max(500)]], dailyReviewLimit: [200, [Validators.min(1), Validators.max(2000)]], desiredRetention: [0.9, [Validators.min(0.7), Validators.max(0.99)]] });
  constructor() { this.load(); }
  load() { this.loading.set(true); this.error.set(''); this.auth.getProfile().subscribe({ next: user => { this.form.setValue({ name: user.name, timezone: user.timezone, dailyNewLimit: user.dailyNewLimit, dailyReviewLimit: user.dailyReviewLimit, desiredRetention: user.desiredRetention }); this.loading.set(false); }, error: e => { this.error.set(apiError(e)); this.loading.set(false); } }); }
  save() { if (this.form.invalid) return; this.saving.set(true); this.success.set(false); this.error.set(''); this.auth.updateProfile(this.form.getRawValue()).subscribe({ next: () => { this.success.set(true); this.saving.set(false); }, error: e => { this.error.set(apiError(e)); this.saving.set(false); } }); }
}
