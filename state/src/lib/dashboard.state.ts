import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  Action,
  Actions,
  createSelector,
  ofActionDispatched,
  Selector,
  State,
  type StateContext,
} from '@ngxs/store';
import {
  catchError,
  filter,
  forkJoin,
  map,
  type Observable,
  of,
  switchMap,
  takeUntil,
  tap,
} from 'rxjs';
import { DashboardApi } from '@sotbi/data-access';
import type * as D from '@sotbi/models';
import { dashboardRequest, type DashboardLoad } from './dashboard-request';
import {
  ClearDashboardPanelOptions,
  type DashboardPageRequest,
  LoadDashboardGroup,
  LoadDashboardPage,
  LoadDashboardPanelOptions,
} from './dashboard.actions';

interface DashboardPageData {
  overview?: D.DashboardOverview;
  projects?: D.DashboardProjectsResponse;
  external?: D.DashboardExternalResponse;
  project?: D.DashboardProjectDetails;
  employees?: D.DashboardEmployeesResponse;
  employee?: D.DashboardEmployeeDetails;
  records?: D.DashboardRecordsResponse;
  linkableProjectIds?: readonly number[];
  projectLinksError?: 'forbidden' | 'error';
}

interface DashboardStateModel {
  page: DashboardLoad<DashboardPageData>;
  group: DashboardLoad<D.DashboardFiltersResponse>;
  panelOptions: Partial<
    Record<number, DashboardLoad<D.DashboardFiltersResponse>>
  >;
}

const loading = { state: 'loading' } as const;

@State<DashboardStateModel>({
  name: 'costsDashboard',
  defaults: { page: loading, group: loading, panelOptions: {} },
})
@Injectable()
export class DashboardState {
  private readonly api = inject(DashboardApi);
  private readonly actions = inject(Actions);

  @Selector()
  public static page(state: DashboardStateModel) {
    return state.page;
  }

  @Selector()
  public static group(state: DashboardStateModel) {
    return state.group;
  }

  public static panelOptions(panelId: number) {
    return createSelector(
      [DashboardState],
      (state: DashboardStateModel) => state.panelOptions[panelId] ?? loading,
    );
  }

  @Action(LoadDashboardPage, { cancelUncompleted: true })
  public loadPage(
    ctx: StateContext<DashboardStateModel>,
    { request }: LoadDashboardPage,
  ) {
    return dashboardRequest(request ? this.fetchPage(request) : undefined).pipe(
      tap((page) => ctx.patchState({ page })),
    );
  }

  @Action(LoadDashboardGroup, { cancelUncompleted: true })
  public loadGroup(
    ctx: StateContext<DashboardStateModel>,
    { query }: LoadDashboardGroup,
  ) {
    return dashboardRequest(query ? this.api.filters(query) : undefined).pipe(
      tap((group) => ctx.patchState({ group })),
    );
  }

  @Action(LoadDashboardPanelOptions)
  public loadPanelOptions(
    ctx: StateContext<DashboardStateModel>,
    action: LoadDashboardPanelOptions,
  ) {
    const { panelId, query } = action;
    const nextPanelAction = this.actions.pipe(
      ofActionDispatched(LoadDashboardPanelOptions, ClearDashboardPanelOptions),
      // With route-provided state, Actions can still emit the dispatch being handled here.
      filter((next) => next !== action && next.panelId === panelId),
    );
    return dashboardRequest(query ? this.api.filters(query) : undefined).pipe(
      takeUntil(nextPanelAction),
      tap((options) =>
        ctx.patchState({
          panelOptions: { ...ctx.getState().panelOptions, [panelId]: options },
        }),
      ),
    );
  }

  @Action(ClearDashboardPanelOptions)
  public clearPanelOptions(
    ctx: StateContext<DashboardStateModel>,
    { panelId }: ClearDashboardPanelOptions,
  ) {
    const panelOptions = { ...ctx.getState().panelOptions };
    delete panelOptions[panelId];
    ctx.patchState({ panelOptions });
  }

  private fetchPage({
    query,
    view,
    id,
  }: DashboardPageRequest): Observable<DashboardPageData> {
    switch (view) {
      case 'overview':
        return this.api.overview(query).pipe(map((overview) => ({ overview })));
      case 'projects':
        return forkJoin({
          projects: this.api.projects(query),
          external: this.api.external({
            ...query,
            cursor: query.external_cursor,
          }),
        });
      case 'project':
        return this.api
          .project(id, query)
          .pipe(map((project) => ({ project })));
      case 'employees':
        return this.api
          .employees(query)
          .pipe(map((employees) => ({ employees })));
      case 'employee':
        return this.api
          .employee(id, query)
          .pipe(map((employee) => ({ employee })));
      case 'records':
        return this.api
          .records(query)
          .pipe(
            switchMap((records) => this.loadRecordProjectLinks(records, query)),
          );
    }
  }

  private loadRecordProjectLinks(
    records: D.DashboardRecordsResponse,
    query: D.DashboardQuery,
  ): Observable<DashboardPageData> {
    const projects = [
      ...new Set(
        records.items.map((row) => row.project_id).filter((id) => id > 0),
      ),
    ];
    if (!projects.length) return of({ records });

    // Список и карточка используют одну серверную классификацию бизнес-проектов.
    return this.api
      .projects({
        ...query,
        projects,
        limit: projects.length,
        cursor: undefined,
        record_ids: undefined,
        allocate: false,
      })
      .pipe(
        map(({ items }) => ({
          records,
          linkableProjectIds: items.map((item) => item.project_id),
        })),
        catchError((error: unknown) =>
          of<DashboardPageData>({
            records,
            projectLinksError:
              error instanceof HttpErrorResponse && error.status === 403
                ? 'forbidden'
                : 'error',
          }),
        ),
      );
  }
}
