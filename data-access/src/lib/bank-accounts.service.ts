import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { BankAccount, BankAccountDetails } from '@sotbi/models';

@Injectable({ providedIn: 'root' })
export class BankAccountsService {
  private readonly http = inject(HttpClient);

  public getAll(ownerId: number) {
    return this.http.get<BankAccount[]>(this.url(ownerId));
  }

  public create(ownerId: number, details: BankAccountDetails) {
    return this.http.post<BankAccount>(this.url(ownerId), details);
  }

  public update(ownerId: number, accountId: number, details: BankAccountDetails) {
    return this.http.put<BankAccount>(`${this.url(ownerId)}/${accountId}`, details);
  }

  public delete(ownerId: number, accountId: number) {
    return this.http.delete<void>(`${this.url(ownerId)}/${accountId}`);
  }

  private url(ownerId: number): string {
    return `/api/bankruptcy/${ownerId}/bank-accounts`;
  }
}
