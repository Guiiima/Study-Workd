import { Routes } from '@angular/router';

export const studyRoutes: Routes = [
  { path: '', loadComponent: () => import('./pages/study-page.component').then(m => m.StudySetupComponent) },
  { path: 'session/:id', loadComponent: () => import('./pages/study-page.component').then(m => m.StudySessionComponent) },
];
