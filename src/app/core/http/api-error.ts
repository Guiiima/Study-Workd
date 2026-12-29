import { HttpErrorResponse } from '@angular/common/http';

export function apiError(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) return 'Ocorreu um erro inesperado. Tente novamente.';
  if (error.status === 0) return 'Não foi possível conectar à API. Verifique se o servidor está em execução e tente novamente.';
  const body = error.error as { detail?: string; violations?: { field: string; message: string }[] } | null;
  if (body?.violations?.length) return body.violations.map(v => `${v.field}: ${v.message}`).join('; ');
  if (error.status === 401) return 'Sessão expirada. Entre novamente.';
  return body?.detail || `Não foi possível concluir a operação (HTTP ${error.status}).`;
}
