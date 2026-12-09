import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type {
  AccessAssignment,
  AccessEmployee,
  AccessLevel,
  DebtorActions,
} from '@sotbi/models';
import type { Observable } from 'rxjs';
import { KEEP_FORBIDDEN_CONTEXT } from './forbidden-context';

@Injectable({ providedIn: 'root' })
export class DebtorAccessService {
  private readonly http = inject(HttpClient);

  public actions(id: string): Observable<DebtorActions> {
    return this.http.get<DebtorActions>(
      `/api/debtors/${id}/actions`,
      this.options(),
    );
  }

  public assignments(id: string): Observable<AccessAssignment[]> {
    return this.http.get<AccessAssignment[]>(
      `/api/debtors/${id}/access`,
      this.options(),
    );
  }

  public employees(id: string): Observable<AccessEmployee[]> {
    return this.http.get<AccessEmployee[]>(
      `/api/debtors/${id}/access/employees`,
      this.options(),
    );
  }

  public setLevel(
    id: string,
    userId: string,
    level: AccessLevel,
  ): Observable<void> {
    return this.http.put<void>(
      `/api/debtors/${id}/access/${userId}`,
      { access_level: level },
      this.options(),
    );
  }

  public revoke(id: string, userId: string): Observable<void> {
    return this.http.delete<void>(
      `/api/debtors/${id}/access/${userId}`,
      this.options(),
    );
  }

  public transfer(id: string, projectId: number): Observable<void> {
    return this.http.put<void>(
      `/api/debtors/${id}/project`,
      { project_id: projectId },
      this.options(),
    );
  }

  private options() {
    return { context: new HttpContext().set(KEEP_FORBIDDEN_CONTEXT, true) };
  }
}
