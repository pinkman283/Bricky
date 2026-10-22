import { cookies } from 'next/headers';
import type { IAuthProvider, AuthUser, UserRole, SessionData } from './types';
import { LocalAuthProvider } from './local-provider';
import { SupabaseAuthProvider } from './supabase-provider';

export const SESSION_COOKIE_NAME = 'bricky_session';

export class AuthService {
  private static localProvider = new LocalAuthProvider();
  private static supabaseProvider = new SupabaseAuthProvider();

  public static getProvider(): IAuthProvider {
    const mode = process.env.APP_DATABASE_MODE;
    if (mode === 'supabase') {
      return this.supabaseProvider;
    }
    return this.localProvider;
  }

  public static async signIn(email: string, password: string): Promise<SessionData> {
    const provider = this.getProvider();
    const session = await provider.signIn(email, password);

    // Set secure HttpOnly cookie
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      expires: new Date(session.expiresAt),
    });

    return session;
  }

  public static async signOut(): Promise<void> {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (token) {
      const provider = this.getProvider();
      await provider.signOut(token).catch(() => {});
      cookieStore.delete(SESSION_COOKIE_NAME);
    }
  }

  public static async getCurrentUser(): Promise<AuthUser | null> {
    try {
      const cookieStore = await cookies();
      const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
      if (!token) return null;

      const provider = this.getProvider();
      return await provider.validateSession(token);
    } catch {
      return null;
    }
  }

  public static async requireAuth(): Promise<AuthUser> {
    const user = await this.getCurrentUser();
    if (!user) {
      throw new Error('Unauthorized: Authentication required');
    }
    return user;
  }

  public static async requireRole(allowedRoles: UserRole[]): Promise<AuthUser> {
    const user = await this.requireAuth();
    if (!allowedRoles.includes(user.role)) {
      throw new Error(`Forbidden: Role ${user.role} is not authorized for this operation`);
    }
    return user;
  }

  public static hasRole(user: AuthUser, allowedRoles: UserRole[]): boolean {
    return allowedRoles.includes(user.role);
  }
}

export * from './types';
