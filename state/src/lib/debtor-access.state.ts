import { inject, Injectable } from '@angular/core';
import { Action, Selector, State, type StateContext } from '@ngxs/store';
import { DebtorAccessService } from '@sotbi/data-access';
import type {
  AccessAssignment,
  AccessEmployee,
  DebtorActions,
} from '@sotbi/models';
import { catchError, of, tap } from 'rxjs';
import {
  LoadAccessAssignments,
  LoadAccessEmployees,
  LoadDebtorActions,
  RevokeAccess,
  SetAccessLevel,
  TransferDebtor,
} from './debtor-access.actions';

interface AccessStateModel {
  debtorId: string | null;
  actions: DebtorActions | null;
  assignments: AccessAssignment[];
  employees: AccessEmployee[];
}

export function canManageAccess(
  state: AccessStateModel,
  id: string | null,
): boolean {
  return (
    id !== null &&
    state?.debtorId === id &&
    state.actions?.manage_access === true
  );
}

const defaults: AccessStateModel = {
  debtorId: null,
  actions: null,
  assignments: [],
  employees: [],
};

@State<AccessStateModel>({ name: 'debtorAccess', defaults })
@Injectable()
export class DebtorAccessState {
  private readonly api = inject(DebtorAccessService);

  @Selector()
  public static view(state: AccessStateModel): AccessStateModel {
    return state;
  }

  @Action(LoadDebtorActions, { cancelUncompleted: true })
  public loadActions(
    ctx: StateContext<AccessStateModel>,
    { debtorId }: LoadDebtorActions,
  ) {
    if (ctx.getState().debtorId !== debtorId) {
      ctx.setState({ ...defaults, debtorId });
    }

    return this.api.actions(debtorId).pipe(
      catchError(() => of(null)),
      tap((actions) => {
        if (actions?.manage_access) {
          this.patchForDebtor(ctx, debtorId, { actions });
        } else {
          this.patchForDebtor(ctx, debtorId, {
            ...defaults,
            debtorId,
            actions,
          });
        }
      }),
    );
  }

  @Action(LoadAccessAssignments, { cancelUncompleted: true })
  public loadAssignments(
    ctx: StateContext<AccessStateModel>,
    { debtorId }: LoadAccessAssignments,
  ) {
    return this.api
      .assignments(debtorId)
      .pipe(
        tap((assignments) =>
          this.patchForDebtor(ctx, debtorId, { assignments }),
        ),
      );
  }

  @Action(LoadAccessEmployees, { cancelUncompleted: true })
  public loadEmployees(
    ctx: StateContext<AccessStateModel>,
    { debtorId }: LoadAccessEmployees,
  ) {
    return this.api
      .employees(debtorId)
      .pipe(
        tap((employees) => this.patchForDebtor(ctx, debtorId, { employees })),
      );
  }

  @Action(SetAccessLevel)
  public setLevel(
    _ctx: StateContext<AccessStateModel>,
    { debtorId, userId, level }: SetAccessLevel,
  ) {
    return this.api.setLevel(debtorId, userId, level);
  }

  @Action(RevokeAccess)
  public revoke(
    _ctx: StateContext<AccessStateModel>,
    { debtorId, userId }: RevokeAccess,
  ) {
    return this.api.revoke(debtorId, userId);
  }

  @Action(TransferDebtor)
  public transfer(
    _ctx: StateContext<AccessStateModel>,
    { debtorId, projectId }: TransferDebtor,
  ) {
    return this.api.transfer(debtorId, projectId);
  }

  private patchForDebtor(
    ctx: StateContext<AccessStateModel>,
    debtorId: string,
    patch: Partial<AccessStateModel>,
  ): void {
    if (ctx.getState().debtorId === debtorId) {
      ctx.patchState(patch);
    }
  }
}
