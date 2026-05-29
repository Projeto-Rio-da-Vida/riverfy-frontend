import { UserRole } from './user-role.model';

export interface MenuConfig {
  label: string;
  icon: string;
  route: string;
  roles: UserRole[];
}

