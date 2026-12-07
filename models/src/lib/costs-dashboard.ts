// Сгенерировано из Swagger BH-1902; не редактировать вручную.
// SHA256: 71bb5c1017116b56e94355f36a1259093d4b738e3a29e768c9d8af6299e8a634

export interface DashboardAllocationExplanation {
  /** описание базы распределения */
  base_scope: string;
  period: DashboardPeriod;
  rows: DashboardAllocationRow[];
}

export interface DashboardAllocationRow {
  common_minutes: number;
  /** база: прямые минуты на собственных проектах */
  direct_minutes: number;
  /** YYYY-MM */
  month: string;
  /** доля сотрудника в базе месяца */
  share_percent: number;
  /** исходные общие записи */
  source_record_ids?: number[];
  user_id: number;
}

export interface DashboardAllocationTotals {
  /** распределено на собственные проекты */
  allocated: number;
  /** прямые + распределённые */
  effective: number;
  /** исходные общие (групповые) минуты */
  original: number;
  /** остаток при нулевой базе */
  unallocated: number;
}

export interface DashboardAppliedFilters {
  allocate: boolean;
  debtors?: number[];
  departments?: number[];
  projects?: number[];
  rpg_user_id: number;
  units?: number[];
  users?: number[];
}

export interface DashboardDebtorItem {
  debtor_id: number;
  debtor_name: string;
  share_percent: number;
  work_minutes: number;
}

export interface DashboardDefinitions {
  absence: string;
  absence_day: string;
  allocation: string;
  share_denominator: string;
  work_minutes: string;
}

export interface DashboardEmployeeDetails {
  allocation_explanation?: DashboardAllocationExplanation;
  definitions: DashboardDefinitions;
  employee: DashboardEmployeeItem;
  filters: DashboardAppliedFilters;
  monthly: DashboardMonthSlice[];
  period: DashboardPeriod;
  projects: DashboardProjectItem[];
  weekly: DashboardWeekSlice[];
  work_categories: DashboardWorkCategories;
  work_types: DashboardWorkType[];
}

export interface DashboardEmployeeItem {
  allocation?: DashboardAllocationTotals;
  /** внешний участник собственных проектов */
  external_in_own: boolean;
  foreign_minutes: number;
  /** последняя доступная запись выбранного периода, Europe/Moscow */
  last_record_date?: string;
  /** своя команда РПГ */
  own_team: boolean;
  position: string;
  project_count: number;
  sick_minutes: number;
  unit_id?: number;
  unit_name?: string;
  user_id: number;
  user_name: string;
  vacation_minutes: number;
  work_minutes: number;
}

export interface DashboardEmployeeTotals {
  allocation?: DashboardAllocationTotals;
  count: number;
  own_count: number;
  own_foreign_minutes: number;
  own_sick_minutes: number;
  own_vacation_minutes: number;
  own_work_minutes: number;
  sick_minutes: number;
  vacation_minutes: number;
  work_minutes: number;
}

export interface DashboardEmployeesResponse {
  definitions: DashboardDefinitions;
  filters: DashboardAppliedFilters;
  items: DashboardEmployeeItem[];
  pagination: DashboardPagination;
  period: DashboardPeriod;
  totals: DashboardEmployeeTotals;
}

export interface DashboardExternalParticipationRow {
  project_id: number;
  project_name: string;
  /** доля исходных рабочих минут проекта, 0 при нулевой базе */
  project_share_percent: number;
  user_id: number;
  user_name: string;
  work_minutes: number;
}

export interface DashboardExternalResponse {
  definitions: DashboardDefinitions;
  filters: DashboardAppliedFilters;
  items: DashboardExternalParticipationRow[];
  pagination: DashboardPagination;
  period: DashboardPeriod;
  totals: DashboardExternalTotals;
}

export interface DashboardExternalTotals {
  count: number;
  external_minutes: number;
}

export interface DashboardFilterOption {
  id: number;
  name: string;
}

export interface DashboardFiltersResponse {
  debtors: DashboardFilterOption[];
  definitions: DashboardDefinitions;
  departments: DashboardFilterOption[];
  filters: DashboardAppliedFilters;
  period: DashboardPeriod;
  projects: DashboardFilterOption[];
  rpg_contexts: DashboardFilterOption[];
  units: DashboardFilterOption[];
  users: DashboardFilterOption[];
}

export interface DashboardMatrixCell {
  allocated_minutes: number;
  share_percent: number;
  user_id: number;
  work_minutes: number;
}

export interface DashboardMatrixEmployee {
  user_id: number;
  user_name: string;
  work_minutes: number;
}

export interface DashboardMatrixRow {
  category: string;
  cells: DashboardMatrixCell[];
  name: string;
  project_id: number;
}

export interface DashboardMonthSlice {
  allocation?: DashboardAllocationTotals;
  external_minutes: number;
  /** YYYY-MM */
  month: string;
  sick_minutes: number;
  team_minutes: number;
  vacation_minutes: number;
  work_minutes: number;
}

export interface DashboardOverview {
  allocation?: DashboardAllocationTotals;
  definitions: DashboardDefinitions;
  filters: DashboardAppliedFilters;
  period: DashboardPeriod;
  portfolio: DashboardPortfolio;
  project_load: DashboardProjectItem[];
  team: DashboardTeam;
  team_participation: DashboardTeamParticipation;
  time: DashboardWorkTime;
  work_categories: DashboardWorkCategories;
}

export interface DashboardPagination {
  limit: number;
  /** пусто — страниц больше нет */
  next_cursor?: string;
}

export interface DashboardParticipant {
  own_team: boolean;
  /** от исходных рабочих минут проекта в выбранной выборке */
  share_percent: number;
  user_id: number;
  user_name: string;
  work_minutes: number;
}

export interface DashboardPeriod {
  /** YYYY-MM-DD, включительно */
  end: string;
  /** YYYY-MM-DD, включительно */
  start: string;
  timezone: string;
}

export interface DashboardPortfolio {
  debtors_foreign: number;
  debtors_own: number;
  /** чужие проекты */
  projects_foreign: number;
  /** проекты выбранного РПГ */
  projects_own: number;
}

export interface DashboardProjectDetails {
  allocation_explanation?: DashboardAllocationExplanation;
  debtors: DashboardDebtorItem[];
  definitions: DashboardDefinitions;
  external_rows: DashboardExternalParticipationRow[];
  filters: DashboardAppliedFilters;
  monthly: DashboardMonthSlice[];
  participants: DashboardParticipant[];
  period: DashboardPeriod;
  project: DashboardProjectItem;
  work_categories: DashboardWorkCategories;
  work_types: DashboardWorkType[];
}

export interface DashboardProjectExternalResponse {
  definitions: DashboardDefinitions;
  filters: DashboardAppliedFilters;
  items: DashboardExternalParticipationRow[];
  pagination: DashboardPagination;
  period: DashboardPeriod;
  project: DashboardProjectItem;
  totals: DashboardProjectExternalTotals;
}

export interface DashboardProjectExternalTotals {
  count: number;
  external_minutes: number;
  /** знаменатель долей */
  project_work_minutes: number;
}

export interface DashboardProjectItem {
  allocation?: DashboardAllocationTotals;
  /** внешние участники */
  external_minutes: number;
  /** проект выбранного РПГ */
  own: boolean;
  project_id: number;
  project_name: string;
  /** список: доля всех бизнес-проектов; обзор/деталь: своих (либо чужих); проекты сотрудника: доля его рабочих минут */
  share_percent: number;
  sick_minutes: number;
  /** своя команда */
  team_minutes: number;
  vacation_minutes: number;
  work_minutes: number;
}

export interface DashboardProjectTotals {
  allocation?: DashboardAllocationTotals;
  count: number;
  external_minutes: number;
  sick_minutes: number;
  team_minutes: number;
  vacation_minutes: number;
  work_minutes: number;
}

export interface DashboardProjectsResponse {
  definitions: DashboardDefinitions;
  filters: DashboardAppliedFilters;
  items: DashboardProjectItem[];
  pagination: DashboardPagination;
  period: DashboardPeriod;
  team_matrix: DashboardTeamMatrix;
  totals: DashboardProjectTotals;
}

export interface DashboardRecord {
  /** YYYY-MM-DD */
  date: string;
  debtor_id: number;
  debtor_name: string;
  description?: string;
  id: number;
  /** общая групповая запись — источник allocated */
  is_common: boolean;
  minutes: number;
  /** plist.id */
  project_id: number;
  project_name: string;
  user_id: number;
  user_name: string;
  work_category_id: number;
  work_category_name: string;
}

export interface DashboardRecordsResponse {
  definitions: DashboardDefinitions;
  filters: DashboardAppliedFilters;
  items: DashboardRecord[];
  pagination: DashboardPagination;
  period: DashboardPeriod;
  totals: DashboardRecordsTotals;
}

export interface DashboardRecordsTotals {
  count: number;
  work_minutes: number;
}

export interface DashboardTeam {
  /** внешние участники собственных проектов */
  employees_external: number;
  /** своя команда РПГ */
  employees_own: number;
}

export interface DashboardTeamMatrix {
  employees: DashboardMatrixEmployee[];
  rows: DashboardMatrixRow[];
}

export interface DashboardTeamParticipation {
  external_team: DashboardTeamParticipationItem;
  own_team: DashboardTeamParticipationItem;
}

export interface DashboardTeamParticipationItem {
  common_minutes: number;
  employees_count: number;
  foreign_projects_minutes: number;
  holding_minutes: number;
  other_minutes: number;
  own_projects_minutes: number;
  work_minutes: number;
}

export interface DashboardWeekSlice {
  end: string;
  sick_minutes: number;
  start: string;
  vacation_minutes: number;
  work_minutes: number;
}

export interface DashboardWorkCategories {
  /** всегда original; распределение — в allocation */
  basis: 'original';
  /** time.work_minutes той же выборки */
  denominator_minutes: number;
  /** пять категорий в стабильном порядке, включая нулевые */
  items: DashboardWorkCategory[];
}

export interface DashboardWorkCategory {
  code: 'own_projects' | 'foreign_projects' | 'holding' | 'common' | 'other';
  /** исходные целые минуты */
  minutes: number;
  name: string;
  /** minutes / denominator_minutes * 100, при нуле — 0 */
  share_percent: number;
}

export interface DashboardWorkTime {
  /** минуты / 480 */
  sick_days: number;
  sick_minutes: number;
  /** минуты / 480 */
  vacation_days: number;
  vacation_minutes: number;
  work_minutes: number;
}

export interface DashboardWorkType {
  minutes: number;
  name: string;
  /** доля рабочих минут выбранной детали */
  share_percent: number;
  work_category_id: number;
}
