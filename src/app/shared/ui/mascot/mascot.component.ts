import { Component, input } from '@angular/core';

export type MascotMood = 'welcome' | 'study' | 'review' | 'celebrate' | 'encourage' | 'empty' | 'loading' | 'achievement';

@Component({
  selector: 'app-mascot',
  template: `
    <span class="mascot" [class.motion]="animated()" [class.loading]="mood() === 'loading'" [class.celebrate]="mood() === 'celebrate' || mood() === 'achievement'" [class.encourage]="mood() === 'encourage'" [style.--mascot-size.px]="size()" [attr.aria-hidden]="decorative() ? 'true' : null">
      <img [src]="mood() === 'achievement' || mood() === 'celebrate' ? 'assets/mascot/achievement.png' : 'assets/mascot/official.png'" [alt]="decorative() ? '' : description()" [attr.loading]="priority() ? 'eager' : 'lazy'" [attr.fetchpriority]="priority() ? 'high' : null" />
    </span>
  `,
  styles: [`
    :host { display: inline-flex; flex: none; max-width: 100%; vertical-align: middle; }
    .mascot { display: inline-flex; align-items: center; justify-content: center; width: min(var(--mascot-size), 100%); max-width: 100%; aspect-ratio: 1; transform-origin: center bottom; }
    img { display: block; width: 100%; height: 100%; object-fit: contain; }
    .motion { animation: mascot-float 4s ease-in-out infinite; }
    .motion.loading { animation: mascot-wait 1.8s ease-in-out infinite; }
    .motion.celebrate { animation: mascot-cheer 2.8s ease-in-out infinite; }
    .motion.encourage { animation: mascot-float 5s ease-in-out infinite; }
    @keyframes mascot-float { 50% { transform: translateY(-5px); } }
    @keyframes mascot-wait { 50% { transform: translateY(-3px) rotate(2deg); } }
    @keyframes mascot-cheer { 15%, 45% { transform: rotate(-3deg); } 30%, 60% { transform: rotate(3deg); } }
    @media (prefers-reduced-motion: reduce) { .motion { animation: none !important; } }
  `],
})
export class MascotComponent {
  readonly size = input(120);
  readonly mood = input<MascotMood>('welcome');
  readonly description = input('Mascote Studyflow com flashcards');
  readonly decorative = input(false);
  readonly animated = input(true);
  readonly priority = input(false);
}
