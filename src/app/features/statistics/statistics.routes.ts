import { Routes } from '@angular/router';

export const statisticsRoutes: Routes = [{ path: '', loadComponent: () => import('./pages/statistics-page.component').then(m => m.StatisticsPageComponent) }];
