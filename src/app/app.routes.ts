import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./core/auth/auth-page.component').then(m => m.AuthPageComponent) },
  { path: 'register', loadComponent: () => import('./core/auth/auth-page.component').then(m => m.AuthPageComponent) },
  {
    path: '', canActivate: [authGuard],
    loadComponent: () => import('./layout/app-shell/app-shell.component').then(m => m.AppShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadChildren: () => import('./features/dashboard/dashboard.routes').then(m => m.dashboardRoutes) },
      { path: 'groups', loadChildren: () => import('./features/groups/groups.routes').then(m => m.groupsRoutes) },
      { path: 'decks', loadChildren: () => import('./features/decks/decks.routes').then(m => m.decksRoutes) },
      { path: 'flashcards', loadChildren: () => import('./features/flashcards/flashcards.routes').then(m => m.flashcardsRoutes) },
      { path: 'tags', loadComponent: () => import('./features/tags/tags-page.component').then(m => m.TagsPageComponent) },
      { path: 'study', loadChildren: () => import('./features/study/study.routes').then(m => m.studyRoutes) },
      { path: 'reviews', loadComponent: () => import('./features/study/pages/study-page.component').then(m => m.StudySetupComponent) },
      { path: 'statistics', loadChildren: () => import('./features/statistics/statistics.routes').then(m => m.statisticsRoutes) },
      { path: 'profile', loadComponent: () => import('./features/profile/profile-page.component').then(m => m.ProfilePageComponent) },
      { path: 'search', loadComponent: () => import('./features/search/search-page.component').then(m => m.SearchPageComponent) },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
