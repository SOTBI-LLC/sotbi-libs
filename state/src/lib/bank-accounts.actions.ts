import type { BankAccountDetails } from '@sotbi/models';

export class FetchBankAccounts {
  public static readonly type = '[Bank Accounts] Fetch';
  constructor(public readonly ownerId: number) {}
}

export class SaveBankAccount {
  public static readonly type = '[Bank Accounts] Save';
  constructor(
    public readonly ownerId: number,
    public readonly details: BankAccountDetails,
    public readonly accountId: number,
  ) {}
}

export class DeleteBankAccount {
  public static readonly type = '[Bank Accounts] Delete';
  constructor(
    public readonly ownerId: number,
    public readonly accountId: number,
  ) {}
}
