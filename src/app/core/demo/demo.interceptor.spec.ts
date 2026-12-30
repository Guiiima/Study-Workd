import { provideHttpClient, withInterceptors, HttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { API_BASE_URL } from '../config/api.config';
import { Dashboard } from '../http/api.models';
import { DemoModeService } from './demo-mode.service';
import { demoInterceptor } from './demo.interceptor';

describe('demoInterceptor', () => {
  const setup = () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(withInterceptors([demoInterceptor])), provideHttpClientTesting()] });
    return { http: TestBed.inject(HttpClient), controller: TestBed.inject(HttpTestingController), mode: TestBed.inject(DemoModeService) };
  };
  afterEach(() => { TestBed.resetTestingModule(); localStorage.removeItem('studyflash-demo-enabled'); });

  it('não envia requisições da demonstração à rede', () => {
    const { http, controller, mode } = setup(); mode.enable();
    let dashboard: Dashboard | undefined;
    http.get<Dashboard>(`${API_BASE_URL}/dashboard`).subscribe(value => dashboard = value);
    controller.expectNone(`${API_BASE_URL}/dashboard`);
    expect(dashboard?.recentGroups.length).toBeGreaterThan(0);
  });

  it('encaminha a chamada real quando a demonstração está desligada', () => {
    const { http, controller, mode } = setup(); mode.disable();
    http.get<Dashboard>(`${API_BASE_URL}/dashboard`).subscribe();
    controller.expectOne(`${API_BASE_URL}/dashboard`).flush({ userName: 'Conta real' });
    controller.verify();
  });
});
