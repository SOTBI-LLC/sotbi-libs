export type AccessLevel = 'read' | 'edit';

export interface DebtorActions {
  read: boolean;
  edit: boolean;
  manage_access: boolean;
  delete: boolean;
  transfer: boolean;
  change_owner: boolean;
}

export interface AccessEmployee {
  user_id: string;
  name: string;
  department?: string;
}

export interface AccessAssignment extends AccessEmployee {
  access_level: AccessLevel;
  project_owner?: boolean;
}
