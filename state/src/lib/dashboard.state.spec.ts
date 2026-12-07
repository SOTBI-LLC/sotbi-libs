import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideStates, provideStore, Store } from '@ngxs/store';
import {
  ClearDashboardPanelOptions,
  LoadDashboardGroup,
  LoadDashboardPage,
  LoadDashboardPanelOptions,
} from './dashboard.actions';
import { DashboardState } from './dashboard.state';

describe('DashboardState', () => {
  const base = '/api/v2/cost/dashboard';
  const dates = { start: '2026-10-01', end: '2026-10-31' };
  let feature: EnvironmentInjector;
  let store: Store;
  let http: HttpTestingController;

  const expectRequest = (path: string) =>
    http.expectOne((request) => request.url === `${base}/${path}`);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideStore(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    feature = createEnvironmentInjector(
      [provideStates([DashboardState])],
      TestBed.inject(EnvironmentInjector),
    );
    store = TestBed.inject(Store);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    feature.destroy();
    http.verify();
  });

  it('отменяет предыдущую выборку и игнорирует её поздний ответ', () => {
    const overview = { totals: { work_minutes: 3360 } };
    store.dispatch(
      new LoadDashboardPage({
        view: 'overview',
        id: 0,
        query: { start: '2026-10-01', end: '2026-10-31' },
      }),
    );
    const first = http.expectOne(
      '/api/v2/cost/dashboard/overview?start=2026-10-01&end=2026-10-31',
    );
    expect(store.selectSnapshot(DashboardState.page).state).toBe('loading');

    store.dispatch(
      new LoadDashboardPage({
        view: 'overview',
        id: 0,
        query: { start: '2026-09-01', end: '2026-09-30' },
      }),
    );
    expect(first.cancelled).toBe(true);
    http
      .expectOne(
        '/api/v2/cost/dashboard/overview?start=2026-09-01&end=2026-09-30',
      )
      .flush(overview);
    expect(store.selectSnapshot(DashboardState.page)).toEqual({
      state: 'ready',
      value: { overview: overview },
    });
  });

  it('отменяет запросы отдельно для каждой панели при смене контекста и закрытии', () => {
    const query = { start: '2026-10-01', end: '2026-10-31' };
    const firstPanel = DashboardState.panelOptions(1);
    const secondPanel = DashboardState.panelOptions(2);
    const filtersUrl =
      '/api/v2/cost/dashboard/filters?start=2026-10-01&end=2026-10-31';

    const load = new LoadDashboardPanelOptions(1, query);
    store.dispatch(load);
    const first = http.expectOne(filtersUrl);
    store.dispatch(new LoadDashboardPanelOptions(2, query));
    const second = http.expectOne(filtersUrl);
    expect(first.cancelled).toBe(false);

    store.dispatch(load);
    const repeated = http.expectOne(filtersUrl);
    expect(first.cancelled).toBe(true);
    expect(repeated.cancelled).toBe(false);
    expect(second.cancelled).toBe(false);

    store.dispatch(
      new LoadDashboardPanelOptions(1, { ...query, rpg_user_id: 9100 }),
    );
    const updated = http.expectOne(`${filtersUrl}&rpg_user_id=9100`);
    expect(repeated.cancelled).toBe(true);
    expect(second.cancelled).toBe(false);

    second.flush({ rpg_contexts: [] });
    store.dispatch(new ClearDashboardPanelOptions(1));
    expect(updated.cancelled).toBe(true);
    expect(store.selectSnapshot(firstPanel).state).toBe('loading');
    expect(store.selectSnapshot(secondPanel)).toEqual({
      state: 'ready',
      value: { rpg_contexts: [] },
    });
  });

  it.each([
    ['project', 7, 'projects/7', 'project'],
    ['employees', 0, 'employees', 'employees'],
    ['employee', 12, 'employees/12', 'employee'],
  ] as const)(
    'publishes the %s view under its own key',
    (view, id, path, key) => {
      const body = { totals: { work_minutes: 135 } };
      store.dispatch(new LoadDashboardPage({ view, id, query: dates }));

      expectRequest(path).flush(body);
      expect(store.selectSnapshot(DashboardState.page)).toEqual({
        state: 'ready',
        value: { [key]: body },
      });
    },
  );

  it('waits for both project lists and uses their independent cursors', () => {
    const projects = { items: [{ project_id: 7 }] };
    const external = { items: [{ project_id: 12 }] };
    store.dispatch(
      new LoadDashboardPage({
        view: 'projects',
        id: 0,
        query: {
          ...dates,
          cursor: 'internal-page',
          external_cursor: 'external-page',
        },
      }),
    );

    const internalRequest = expectRequest('projects');
    const externalRequest = expectRequest('projects/external');
    expect(internalRequest.request.params.get('cursor')).toBe('internal-page');
    expect(externalRequest.request.params.get('cursor')).toBe('external-page');

    externalRequest.flush(external);
    expect(store.selectSnapshot(DashboardState.page)).toEqual({
      state: 'loading',
    });
    internalRequest.flush(projects);
    expect(store.selectSnapshot(DashboardState.page)).toEqual({
      state: 'ready',
      value: { projects, external },
    });
  });

  it('looks up each positive project once and links only the projects the server returns', () => {
    const records = {
      items: [7, 7, 0, -1, 12].map((project_id) => ({ project_id })),
    };
    store.dispatch(
      new LoadDashboardPage({
        view: 'records',
        id: 0,
        query: {
          ...dates,
          cursor: 'record-page',
          record_ids: [10],
          limit: 50,
          allocate: true,
          users: [3],
        },
      }),
    );

    expectRequest('records').flush(records);
    const lookup = expectRequest('projects');
    const { params } = lookup.request;
    expect(params.get('projects')).toBe('7,12');
    expect(params.get('limit')).toBe('2');
    expect(params.get('allocate')).toBe('false');
    expect(params.has('record_ids')).toBe(false);
    expect(params.has('cursor')).toBe(false);
    expect(params.get('start')).toBe(dates.start);
    expect(params.get('end')).toBe(dates.end);
    expect(params.get('users')).toBe('3');
    expect(store.selectSnapshot(DashboardState.page)).toEqual({
      state: 'loading',
    });

    lookup.flush({ items: [{ project_id: 12 }] });
    expect(store.selectSnapshot(DashboardState.page)).toEqual({
      state: 'ready',
      value: { records, linkableProjectIds: [12] },
    });
  });

  it.each([{ items: [] }, { items: [{ project_id: 0 }, { project_id: -1 }] }])(
    'skips project lookup when records have no positive project IDs (%j)',
    (records) => {
      store.dispatch(
        new LoadDashboardPage({ view: 'records', id: 0, query: dates }),
      );

      expectRequest('records').flush(records);
      http.expectNone((request) => request.url === `${base}/projects`);
      expect(store.selectSnapshot(DashboardState.page)).toEqual({
        state: 'ready',
        value: { records },
      });
    },
  );

  it.each([
    [403, 'Forbidden', 'forbidden'],
    [404, 'Not Found', 'error'],
    [500, 'Server Error', 'error'],
  ])(
    'keeps records visible when project linking returns HTTP %i',
    (status, statusText, projectLinksError) => {
      const records = { items: [{ project_id: 7 }] };
      store.dispatch(
        new LoadDashboardPage({ view: 'records', id: 0, query: dates }),
      );

      expectRequest('records').flush(records);
      expectRequest('projects').flush(null, { status, statusText });
      expect(store.selectSnapshot(DashboardState.page)).toEqual({
        state: 'ready',
        value: { records, projectLinksError },
      });
    },
  );

  it.each([
    [403, 'Forbidden', 'forbidden'],
    [404, 'Not Found', 'not-found'],
    [500, 'Server Error', 'error'],
  ])(
    'reports a page failure when the primary request returns HTTP %i',
    (status, statusText, state) => {
      store.dispatch(
        new LoadDashboardPage({ view: 'records', id: 0, query: dates }),
      );

      expectRequest('records').flush(null, { status, statusText });
      http.expectNone((request) => request.url === `${base}/projects`);
      expect(store.selectSnapshot(DashboardState.page)).toEqual({ state });
    },
  );

  it('replaces a pending group request and clears the previous result for missing input', () => {
    store.dispatch(new LoadDashboardGroup(dates));
    const first = expectRequest('filters');
    expect(store.selectSnapshot(DashboardState.group)).toEqual({
      state: 'loading',
    });

    store.dispatch(new LoadDashboardGroup({ ...dates, rpg_user_id: 12 }));
    expect(first.cancelled).toBe(true);
    const filters = { rpg_contexts: [{ user_id: 12 }] };
    expectRequest('filters').flush(filters);
    expect(store.selectSnapshot(DashboardState.group)).toEqual({
      state: 'ready',
      value: filters,
    });

    store.dispatch(new LoadDashboardGroup());
    expect(store.selectSnapshot(DashboardState.group)).toEqual({
      state: 'invalid',
    });
  });

  it('cancels a record link lookup when the page becomes invalid', () => {
    store.dispatch(
      new LoadDashboardPage({ view: 'records', id: 0, query: dates }),
    );
    expectRequest('records').flush({ items: [{ project_id: 7 }] });
    const lookup = expectRequest('projects');

    store.dispatch(new LoadDashboardPage());
    expect(lookup.cancelled).toBe(true);
    expect(store.selectSnapshot(DashboardState.page)).toEqual({
      state: 'invalid',
    });
  });

  it('reports missing panel input and resets the result when cleared', () => {
    const panel = DashboardState.panelOptions(3);
    expect(store.selectSnapshot(panel)).toEqual({ state: 'loading' });

    store.dispatch(new LoadDashboardPanelOptions(3));
    expect(store.selectSnapshot(panel)).toEqual({ state: 'invalid' });

    store.dispatch(new ClearDashboardPanelOptions(3));
    expect(store.selectSnapshot(panel)).toEqual({ state: 'loading' });
  });
});
