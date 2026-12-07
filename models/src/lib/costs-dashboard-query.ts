/** Включительные календарные даты Europe/Moscow; единицы ответа — целые минуты. */
export interface DashboardQuery {
  start: string;
  end: string;
  record_ids?: readonly number[];
  projects?: readonly number[];
  debtors?: readonly number[];
  users?: readonly number[];
  departments?: readonly number[];
  units?: readonly number[];
  rpg_user_id?: number;
  allocate?: boolean;
  limit?: number;
  cursor?: string;
  external_cursor?: string;
}
