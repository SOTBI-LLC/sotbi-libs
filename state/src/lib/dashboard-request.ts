import { HttpErrorResponse } from '@angular/common/http';
import { catchError, map, type Observable, of, startWith } from 'rxjs';

export type DashboardLoad<T> =
  | { state: 'loading' | 'invalid' | 'error' | 'forbidden' | 'not-found' }
  | { state: 'ready'; value: T };

export function dashboardRequest<T>(
  request?: Observable<T>,
): Observable<DashboardLoad<T>> {
  if (!request) return of({ state: 'invalid' });

  return request.pipe(
    map((value): DashboardLoad<T> => ({ state: 'ready', value })),
    startWith<DashboardLoad<T>>({ state: 'loading' }),
    catchError((error: unknown) => {
      const status =
        error instanceof HttpErrorResponse ? error.status : undefined;
      if (status === 403) return of<DashboardLoad<T>>({ state: 'forbidden' });
      if (status === 404) return of<DashboardLoad<T>>({ state: 'not-found' });
      return of<DashboardLoad<T>>({ state: 'error' });
    }),
  );
}
