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
  LoadDashboardPage,
  LoadDashboardPanelOptions,
} from './dashboard.actions';
import { DashboardState } from './dashboard.state';

describe('DashboardState', () => {
  let feature: EnvironmentInjector;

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
  });

  afterEach(() => {
    feature.destroy();
    TestBed.inject(HttpTestingController).verify();
  });

  it('отменяет предыдущую выборку и игнорирует её поздний ответ', () => {
    const store = TestBed.inject(Store);
    const http = TestBed.inject(HttpTestingController);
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
    const store = TestBed.inject(Store);
    const http = TestBed.inject(HttpTestingController);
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
});
