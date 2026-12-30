import { Routes } from '@angular/router';

export const flashcardsRoutes: Routes = [
  { path: '', loadComponent: () => import('./pages/cards-page.component').then(m => m.CardsPageComponent) },
  { path: 'new', loadComponent: () => import('./pages/cards-page.component').then(m => m.CardFormComponent) },
  { path: 'bulk', loadComponent: () => import('./pages/bulk-cards-page.component').then(m => m.BulkCardsPageComponent) },
  { path: ':id/edit', loadComponent: () => import('./pages/cards-page.component').then(m => m.CardFormComponent) },
  { path: ':id/reviews', loadComponent: () => import('./pages/cards-page.component').then(m => m.CardReviewsComponent) },
];
