import { HttpClient, HttpContext, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type {
  DashboardEmployeeDetails,
  DashboardEmployeesResponse,
  DashboardExternalResponse,
  DashboardFiltersResponse,
  DashboardOverview,
  DashboardProjectDetails,
  DashboardProjectExternalResponse,
  DashboardProjectsResponse,
  DashboardRecordsResponse,
  DashboardQuery,
} from '@sotbi/models';
import { KEEP_FORBIDDEN_CONTEXT } from './forbidden-context';

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/v2/cost/dashboard';

  public overview(query: DashboardQuery) {
    return this.get<DashboardOverview>('overview', query);
  }
  public filters(query: DashboardQuery) {
    return this.get<DashboardFiltersResponse>('filters', query);
  }
  public projects(query: DashboardQuery) {
    return this.get<DashboardProjectsResponse>('projects', query);
  }
  public external(query: DashboardQuery) {
    return this.get<DashboardExternalResponse>('projects/external', query);
  }
  public project(id: number, query: DashboardQuery) {
    return this.get<DashboardProjectDetails>(`projects/${id}`, query);
  }
  public projectExternal(id: number, query: DashboardQuery) {
    return this.get<DashboardProjectExternalResponse>(
      `projects/${id}/external`,
      query,
    );
  }
  public employees(query: DashboardQuery) {
    return this.get<DashboardEmployeesResponse>('employees', query);
  }
  public employee(id: number, query: DashboardQuery) {
    return this.get<DashboardEmployeeDetails>(`employees/${id}`, query);
  }
  public records(query: DashboardQuery) {
    return this.get<DashboardRecordsResponse>('records', query);
  }

  private get<T>(path: string, query: DashboardQuery) {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (key === 'external_cursor') continue;
      if (
        value === undefined ||
        value === '' ||
        (Array.isArray(value) && !value.length)
      )
        continue;
      params = params.set(
        key,
        Array.isArray(value) ? value.join(',') : String(value),
      );
    }
    return this.http.get<T>(`${this.base}/${path}`, {
      params,
      context: new HttpContext().set(KEEP_FORBIDDEN_CONTEXT, true),
    });
  }
}
