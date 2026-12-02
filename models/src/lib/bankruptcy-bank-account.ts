import type { BankDetail } from './bankdetail';

export type BankAccountDetails = Pick<
  BankDetail,
  | 'bank_account'
  | 'bank'
  | 'corr_account'
  | 'bik'
  | 'name'
  | 'city'
  | 'location'
  | 'account_type_id'
  | 'has_client_bank'
> & {
  open_date: string | null;
  close_date: string | null;
};

export type BankAccount = BankAccountDetails & { id: number };
