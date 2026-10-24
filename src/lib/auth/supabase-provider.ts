import { createClient } from '@supabase/supabase-js';
import type { IAuthProvider, AuthUser, SessionData, UserRole } from './types';
import { DatabaseFactory } from '../db/factory';
import { users } from '../db/schema/users';
import { eq } from 'drizzle-orm';

export class SupabaseAuthProvider implements IAuthProvider {
  private getSupabaseClient() {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || '';
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Supabase client credentials are not configured');
    }
    return createClient(supabaseUrl, supabaseAnonKey);
  }

  async signIn(email: string, password: string): Promise<SessionData> {
    const supabase = this.getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user || !data.session) {
      throw new Error(error?.message || 'Failed to authenticate with Supabase');
    }

    // Resolve or sync user profile in Drizzle
    const db = DatabaseFactory.getDatabase();
    const [existing] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);

    const role: UserRole = (existing?.role as UserRole) || 'data_entry';

    const authUser: AuthUser = {
      id: existing?.id || data.user.id,
      email: data.user.email || email,
      fullName: existing?.fullName || data.user.user_metadata?.full_name || 'Bricky User',
      role,
      isActive: true,
      avatarUrl: existing?.avatarUrl,
    };

    return {
      user: authUser,
      token: data.session.access_token,
      expiresAt: new Date((data.session.expires_at || 0) * 1000).toISOString(),
    };
  }

  async signUp(
    email: string,
    password: string,
    fullName: string,
    role: UserRole = 'data_entry'
  ): Promise<AuthUser> {
    const supabase = this.getSupabaseClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, role },
      },
    });

    if (error || !data.user) {
      throw new Error(error?.message || 'Failed to register with Supabase');
    }

    return {
      id: data.user.id,
      email: data.user.email || email,
      fullName,
      role,
      isActive: true,
    };
  }

  async signOut(token: string): Promise<void> {
    const supabase = this.getSupabaseClient();
    await supabase.auth.signOut();
  }

  async validateSession(token: string): Promise<AuthUser | null> {
    if (!token) return null;
    const supabase = this.getSupabaseClient();
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      return null;
    }

    const email = data.user.email || '';
    const db = DatabaseFactory.getDatabase();
    const [existing] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);

    return {
      id: existing?.id || data.user.id,
      email,
      fullName: existing?.fullName || data.user.user_metadata?.full_name || 'Bricky User',
      role: (existing?.role as UserRole) || 'viewer',
      isActive: true,
      avatarUrl: existing?.avatarUrl,
    };
  }
}
