import { isDevMode } from '@angular/core';

// Set the meta tag at deployment when the API is hosted on a separate origin.
const configuredBase = document.querySelector<HTMLMetaElement>('meta[name="studyflow-api-base"]')?.content.trim();
export const API_BASE_URL = configuredBase || (isDevMode() ? 'http://localhost:9000/api/v1' : '/api/v1');
