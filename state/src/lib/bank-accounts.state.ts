import { Injectable, inject } from '@angular/core';
import { Action, Selector, State } from '@ngxs/store';
import type { StateContext } from '@ngxs/store';
import { BankAccountsService } from '@sotbi/data-access';
import type { BankAccount } from '@sotbi/models';
import { tap } from 'rxjs';
import { DeleteBankAccount, FetchBankAccounts, SaveBankAccount } from './bank-accounts.actions';

interface BankAccountsStateModel {
  items: Record<number, BankAccount[]>;
}

@State<BankAccountsStateModel>({
  name: 'bankAccounts',
  defaults: { items: {} },
})
@Injectable()
export class BankAccountsState {
  private readonly service = inject(BankAccountsService);

  @Selector()
  public static getAccounts(state: BankAccountsStateModel) {
    return state.items;
  }

  @Action(FetchBankAccounts, { cancelUncompleted: true })
  public fetch(ctx: StateContext<BankAccountsStateModel>, { ownerId }: FetchBankAccounts) {
    return this.service.getAll(ownerId).pipe(
      tap((accounts) => ctx.patchState({ items: { ...ctx.getState().items, [ownerId]: accounts } })),
    );
  }

  @Action(SaveBankAccount)
  public save(ctx: StateContext<BankAccountsStateModel>, action: SaveBankAccount) {
    const { ownerId, details, accountId } = action;
    const request = accountId
      ? this.service.update(ownerId, accountId, details)
      : this.service.create(ownerId, details);
    return request.pipe(
      tap((saved) => {
        const { items } = ctx.getState();
        const accounts = items[ownerId] ?? [];
        ctx.patchState({
          items: {
            ...items,
            [ownerId]: accountId
              ? accounts.map((account) => (account.id === accountId ? saved : account))
              : [...accounts, saved],
          },
        });
      }),
    );
  }

  @Action(DeleteBankAccount)
  public delete(ctx: StateContext<BankAccountsStateModel>, action: DeleteBankAccount) {
    const { ownerId, accountId } = action;
    return this.service.delete(ownerId, accountId).pipe(
      tap(() => {
        const { items } = ctx.getState();
        ctx.patchState({
          items: {
            ...items,
            [ownerId]: (items[ownerId] ?? []).filter((account) => account.id !== accountId),
          },
        });
      }),
    );
  }
}
