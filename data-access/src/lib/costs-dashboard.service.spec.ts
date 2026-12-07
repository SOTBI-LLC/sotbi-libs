import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DashboardApi, KEEP_FORBIDDEN_CONTEXT } from '../index';
import { firstValueFrom, type Observable } from 'rxjs';

describe('DashboardApi', () => {
  const base = '/api/v2/cost/dashboard';
  const dates = { start: '2026-10-01', end: '2026-10-31' };
  let api: DashboardApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(DashboardApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it.each<[string, () => Observable<unknown>]>([
    ['overview', () => api.overview(dates)],
    ['filters', () => api.filters(dates)],
    ['projects', () => api.projects(dates)],
    ['projects/external', () => api.external(dates)],
    ['projects/42', () => api.project(42, dates)],
    ['projects/42/external', () => api.projectExternal(42, dates)],
    ['employees', () => api.employees(dates)],
    ['employees/17', () => api.employee(17, dates)],
    ['records', () => api.records(dates)],
  ])(
    'uses GET and opts in to local 403 handling for %s',
    async (path, load) => {
      const response = firstValueFrom(load());

      const pending = http.expectOne((req) => req.url === `${base}/${path}`);
      const { request } = pending;
      expect(request.method).toBe('GET');
      expect(request.params.get('start')).toBe(dates.start);
      expect(request.params.get('end')).toBe(dates.end);
      expect(request.context.get(KEEP_FORBIDDEN_CONTEXT)).toBe(true);

      const body = { totals: { work_minutes: 60 } };
      pending.flush(body);
      await expect(response).resolves.toEqual(body);
    },
  );

  it('serializes filter arrays and preserves false, zero and opaque cursors', () => {
    const cursor = 'next+page==&scope=all';
    api
      .records({
        ...dates,
        projects: [7, 18],
        record_ids: [20, 31],
        allocate: false,
        rpg_user_id: 0,
        cursor,
        external_cursor: 'external-page',
        users: [],
        departments: undefined,
      })
      .subscribe();

    const pending = http.expectOne((req) => req.url === `${base}/records`);
    const params = new URL(
      pending.request.urlWithParams,
      'https://example.test',
    ).searchParams;
    expect(Object.fromEntries(params)).toEqual({
      ...dates,
      projects: '7,18',
      record_ids: '20,31',
      allocate: 'false',
      rpg_user_id: '0',
      cursor,
    });
    pending.flush({ items: [] });
  });

  it('omits an empty cursor and exposes the original forbidden response', async () => {
    const result = firstValueFrom(api.projects({ ...dates, cursor: '' }));
    const pending = http.expectOne((req) => req.url === `${base}/projects`);
    expect(pending.request.params.has('cursor')).toBe(false);

    const body = { message: 'Project access denied' };
    pending.flush(body, { status: 403, statusText: 'Forbidden' });
    await expect(result).rejects.toBeInstanceOf(HttpErrorResponse);
    await expect(result).rejects.toMatchObject({ status: 403, error: body });
  });
});
