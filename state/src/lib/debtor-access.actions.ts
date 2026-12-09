import type { AccessLevel } from '@sotbi/models';

export class LoadDebtorActions {
  public static readonly type = '[Доступ к должнику] Загрузить права';
  constructor(public readonly debtorId: string) {}
}

export class LoadAccessAssignments {
  public static readonly type = '[Доступ к должнику] Загрузить назначения';
  constructor(public readonly debtorId: string) {}
}

export class LoadAccessEmployees {
  public static readonly type = '[Доступ к должнику] Загрузить сотрудников';
  constructor(public readonly debtorId: string) {}
}

export class SetAccessLevel {
  public static readonly type = '[Доступ к должнику] Сохранить уровень';
  constructor(
    public readonly debtorId: string,
    public readonly userId: string,
    public readonly level: AccessLevel,
  ) {}
}

export class RevokeAccess {
  public static readonly type = '[Доступ к должнику] Отозвать право';
  constructor(
    public readonly debtorId: string,
    public readonly userId: string,
  ) {}
}

export class TransferDebtor {
  public static readonly type = '[Доступ к должнику] Перевести должника';
  constructor(
    public readonly debtorId: string,
    public readonly projectId: number,
  ) {}
}
