import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-library-tabs',
  imports: [RouterLink, RouterLinkActive],
  template: `<nav class="library-tabs" aria-label="Seções da biblioteca">
    <a routerLink="/groups" routerLinkActive="active">Disciplinas</a>
    <a routerLink="/decks" routerLinkActive="active">Decks</a>
    <a routerLink="/flashcards" routerLinkActive="active">Flashcards</a>
    <a routerLink="/tags" routerLinkActive="active">Tags</a>
  </nav>`,
  styles: [`.library-tabs { display: flex; gap: 7px; overflow-x: auto; margin: -3px 0 24px; padding: 3px 0 8px; border-bottom: 1px solid #e7e2f0; } a { color: #635a79; font-weight: 650; white-space: nowrap; padding: 10px 15px; border-radius: 9px; } a:hover { background: #f0ebfc; text-decoration: none; } a.active { color: #5524b5; background: #eee7ff; }`],
})
export class LibraryTabsComponent {}
