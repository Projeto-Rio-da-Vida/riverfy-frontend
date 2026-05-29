import { UserRole } from './user-role.model';

export interface AuthUser {
  id?: string | number;
  name: string;
  email?: string;
  role: UserRole;
  avatarUrl?: string;
}

