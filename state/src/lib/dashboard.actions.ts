import type { DashboardQuery } from '@sotbi/models';

export type DashboardView =
  'overview' | 'projects' | 'project' | 'employees' | 'employee' | 'records';

export interface DashboardPageRequest {
  query: DashboardQuery;
  view: DashboardView;
  id: number;
}

export class LoadDashboardPage {
  public static readonly type = '[Costs Dashboard] Load page';
  constructor(public readonly request?: DashboardPageRequest) {}
}

export class LoadDashboardGroup {
  public static readonly type = '[Costs Dashboard] Load group';
  constructor(public readonly query?: DashboardQuery) {}
}

export class LoadDashboardPanelOptions {
  public static readonly type = '[Costs Dashboard] Load panel options';
  constructor(
    public readonly panelId: number,
    public readonly query?: DashboardQuery,
  ) {}
}

export class ClearDashboardPanelOptions {
  public static readonly type = '[Costs Dashboard] Clear panel options';
  constructor(public readonly panelId: number) {}
}
