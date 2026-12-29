import { Routes } from '@angular/router';

export const groupsRoutes: Routes = [
  { path: '', loadComponent: () => import('./pages/groups-page/groups-page.component').then(m => m.GroupsPageComponent) },
  { path: ':id', loadComponent: () => import('./pages/groups-page/groups-page.component').then(m => m.GroupDetailComponent) },
];
