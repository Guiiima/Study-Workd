import { Routes } from '@angular/router';

export const decksRoutes: Routes = [
  { path: '', loadComponent: () => import('./pages/decks-page.component').then(m => m.DecksPageComponent) },
  { path: ':id', loadComponent: () => import('./pages/decks-page.component').then(m => m.DeckDetailComponent) },
];
