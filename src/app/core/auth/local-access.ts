import { isDevMode } from '@angular/core';

// Temporary frontend-only access. Remove this file and its references before release.
export const LOCAL_ACCESS_KEY = 'studyflow-local-access';
export const localAccessEnabled = () => isDevMode() && sessionStorage.getItem(LOCAL_ACCESS_KEY) === '1';
