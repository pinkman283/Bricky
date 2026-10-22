export type UserRole = 
  | 'super_admin' 
  | 'admin' 
  | 'project_owner' 
  | 'accountant' 
  | 'data_entry' 
  | 'viewer';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  avatarUrl?: string | null;
}

export interface SessionData {
  user: AuthUser;
  token: string;
  expiresAt: string;
}

export interface IAuthProvider {
  signIn(email: string, password: string): Promise<SessionData>;
  signUp(email: string, password: string, fullName: string, role?: UserRole): Promise<AuthUser>;
  signOut(token: string): Promise<void>;
  validateSession(token: string): Promise<AuthUser | null>;
}
