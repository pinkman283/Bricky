import { drizzle as drizzlePostgres } from 'drizzle-orm/postgres-js';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { PGlite } from '@electric-sql/pglite';
import { sql } from 'drizzle-orm';
import postgres from 'postgres';
import * as schema from './schema';

export type DatabaseProvider = 'local' | 'supabase' | 'pglite';

export interface DatabaseHealth {
  status: 'healthy' | 'degraded' | 'unreachable';
  provider: DatabaseProvider;
  latencyMs: number;
  lastChecked: string;
  safeIdentifier: string;
  version?: string;
  error?: string;
}

export interface ConnectionTestResult {
  success: boolean;
  provider: DatabaseProvider;
  latencyMs?: number;
  message: string;
  safeIdentifier: string;
}

// Global cached connections for Next.js hot-reloading / serverless
declare global {
  // eslint-disable-next-line no-var
  var __bricky_db_instance__: any;
  // eslint-disable-next-line no-var
  var __bricky_pg_client__: postgres.Sql | undefined;
  // eslint-disable-next-line no-var
  var __bricky_pglite_client__: PGlite | undefined;
  // eslint-disable-next-line no-var
  var __bricky_active_provider__: DatabaseProvider | undefined;
}

export class DatabaseFactory {
  /**
   * Helper to sanitize and mask sensitive database URLs
   */
  public static maskConnectionString(url?: string): string {
    if (!url) return 'Not configured';
    if (url.startsWith('memory://')) return 'In-Memory Embedded PostgreSQL (PGlite)';
    try {
      const parsed = new URL(url);
      if (parsed.password) {
        parsed.password = '********';
      }
      return parsed.toString();
    } catch {
      return url.replace(/:([^:@]+)@/, ':********@');
    }
  }

  /**
   * Extract safe host & db name without passwords
   */
  public static getSafeIdentifier(url?: string): string {
    if (!url) return 'Unknown / Unconfigured';
    if (url.startsWith('memory://')) return 'In-Memory PostgreSQL Engine (Zero-Daemon)';
    try {
      const parsed = new URL(url);
      return `${parsed.protocol}//${parsed.username}@${parsed.hostname}:${parsed.port || '5432'}${parsed.pathname}`;
    } catch {
      return this.maskConnectionString(url);
    }
  }

  /**
   * Get the active database provider name dynamically
   */
  public static getProvider(): DatabaseProvider {
    if (globalThis.__bricky_active_provider__) {
      return globalThis.__bricky_active_provider__;
    }
    if (process.env.APP_DATABASE_MODE) {
      return process.env.APP_DATABASE_MODE as DatabaseProvider;
    }
    const url =
      process.env.DATABASE_URL ||
      process.env.POSTGRES_URL ||
      process.env.SUPABASE_DATABASE_URL ||
      process.env.SUPABASE_DIRECT_URL ||
      process.env.POSTGRES_HOST ||
      '';
    if (url.includes('supabase') || url.includes('pooler')) {
      return 'supabase';
    }
    if (url.startsWith('memory://')) {
      return 'pglite';
    }
    return process.env.NODE_ENV === 'production' && url ? 'supabase' : 'local';
  }

  /**
   * Set active provider in-memory (for provider testing / dynamic switching)
   */
  public static setProvider(provider: DatabaseProvider) {
    globalThis.__bricky_active_provider__ = provider;
    globalThis.__bricky_db_instance__ = undefined;
    if (globalThis.__bricky_pg_client__) {
      globalThis.__bricky_pg_client__.end({ timeout: 1 }).catch(() => {});
      globalThis.__bricky_pg_client__ = undefined;
    }
  }

  /**
   * Helper to extract project reference identifier from various Supabase URL formats
   */
  public static extractProjectRef(extraSources: (string | undefined)[] = []): string | undefined {
    const sources = [
      ...extraSources,
      process.env.SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.POSTGRES_HOST,
      process.env.DATABASE_URL,
      process.env.POSTGRES_URL,
      process.env.SUPABASE_DATABASE_URL,
      process.env.SUPABASE_DIRECT_URL,
    ];
    for (const src of sources) {
      if (!src) continue;
      const match = src.match(/(?:https?:\/\/|db\.|postgres\.)([a-z0-9]{15,35})(?:\.supabase\.co|[:@.])/i);
      if (match?.[1]) return match[1];
    }
    return undefined;
  }

  /**
   * Get connection string for the current active provider
   */
  public static getConnectionString(provider?: DatabaseProvider): string {
    const activeProv = provider || this.getProvider();
    if (activeProv === 'pglite') {
      return 'memory://bricky_test_db';
    }

    let url =
      process.env.DATABASE_URL ||
      process.env.POSTGRES_URL ||
      process.env.SUPABASE_DATABASE_URL ||
      process.env.SUPABASE_DIRECT_URL ||
      (activeProv === 'local' ? process.env.LOCAL_DATABASE_URL : undefined);

    // Fallback: assemble connection string from discrete POSTGRES_* variables if present
    if (!url && process.env.POSTGRES_HOST && process.env.POSTGRES_PASSWORD && process.env.POSTGRES_DATABASE) {
      const host = process.env.POSTGRES_HOST;
      const pass = encodeURIComponent(process.env.POSTGRES_PASSWORD);
      const dbName = process.env.POSTGRES_DATABASE;
      const port = process.env.POSTGRES_PORT || (host.includes('pooler') ? '6543' : '5432');
      let user = process.env.POSTGRES_USER || 'postgres';

      // Supabase pooler requires tenant suffix formatted as user.<project-ref>
      const projectRef = this.extractProjectRef([host]);
      if (projectRef && !user.includes('.')) {
        user = `${user}.${projectRef}`;
      }

      url = `postgresql://${user}:${pass}@${host}:${port}/${dbName}${port === '6543' ? '?pgbouncer=true' : ''}`;
    }

    if (!url) {
      throw new Error(
        'DATABASE_URL is not set. Please ensure DATABASE_URL (or POSTGRES_URL / SUPABASE_DATABASE_URL) is defined in your Vercel Project Environment Variables.'
      );
    }

    // Auto-repair pooler URL if user omitted tenant suffix in pooler username
    if (url.includes('pooler.supabase.com')) {
      try {
        const parsed = new URL(url);
        const projectRef = this.extractProjectRef();
        if (projectRef && parsed.username && !parsed.username.includes('.')) {
          parsed.username = `${parsed.username}.${projectRef}`;
        }
        if (parsed.port === '6543' && !parsed.searchParams.has('pgbouncer')) {
          parsed.searchParams.set('pgbouncer', 'true');
        }
        url = parsed.toString();
      } catch {}
    }

    return url;
  }

  /**
   * Initialize or return the shared Drizzle ORM instance
   */
  public static getDatabase() {
    const provider = this.getProvider();

    if (globalThis.__bricky_db_instance__ && globalThis.__bricky_active_provider__ === provider) {
      return globalThis.__bricky_db_instance__;
    }

    const connString = this.getConnectionString(provider);

    if (provider === 'pglite' || connString.startsWith('memory://')) {
      if (!globalThis.__bricky_pglite_client__) {
        globalThis.__bricky_pglite_client__ = new PGlite();
      }
      const db = drizzlePglite(globalThis.__bricky_pglite_client__, { schema });
      globalThis.__bricky_db_instance__ = db;
      globalThis.__bricky_active_provider__ = 'pglite';
      return db;
    }

    const isLocal = connString.includes('localhost') || connString.includes('127.0.0.1');

    if (process.env.NODE_ENV !== 'production' || process.env.DEBUG_DB) {
      console.log(`[DatabaseFactory] Initializing client: ${this.getSafeIdentifier(connString)} (mode: ${provider})`);
    }

    const client = postgres(connString, {
      prepare: false, // MANDATORY for Supabase transaction pooler (port 6543)
      ssl: isLocal ? false : 'require',
      max: 1,         // Best practice for serverless environments (prevents connection exhaustion)
      idle_timeout: 20,
      connect_timeout: 5,
      onnotice: () => {}, // Suppress noisy server notice messages
    });

    const db = drizzlePostgres(client, { schema });

    globalThis.__bricky_pg_client__ = client;
    globalThis.__bricky_db_instance__ = db;
    globalThis.__bricky_active_provider__ = provider;

    return db;
  }

  /**
   * Perform database health check with latency measurement
   */
  public static async getHealth(): Promise<DatabaseHealth> {
    const provider = this.getProvider();
    const connString = this.getConnectionString(provider);
    const safeId = this.getSafeIdentifier(connString);
    const start = Date.now();

    try {
      if (provider === 'pglite' || connString.startsWith('memory://')) {
        const client = globalThis.__bricky_pglite_client__ || new PGlite();
        globalThis.__bricky_pglite_client__ = client;
        await client.query('SELECT 1');
        return {
          status: 'healthy',
          provider: 'pglite',
          latencyMs: Date.now() - start,
          lastChecked: new Date().toISOString(),
          safeIdentifier: safeId,
          version: 'PostgreSQL 16 (PGlite Embedded)',
        };
      }

      const db = this.getDatabase();
      const rawRes = await db.execute(sql`SELECT version(), NOW() as server_time`);
      const latencyMs = Date.now() - start;
      const firstRow = rawRes[0] as { version?: string } | undefined;

      return {
        status: 'healthy',
        provider,
        latencyMs,
        lastChecked: new Date().toISOString(),
        safeIdentifier: safeId,
        version: firstRow?.version || 'PostgreSQL 16+',
      };
    } catch (err: unknown) {
      const latencyMs = Date.now() - start;
      const rawError = err instanceof Error ? err.message : String(err);
      const safeError = rawError.replace(/:([^:@]+)@/, ':••••••••@');

      return {
        status: 'unreachable',
        provider,
        latencyMs,
        lastChecked: new Date().toISOString(),
        safeIdentifier: safeId,
        error: safeError,
      };
    }
  }

  /**
   * Test a custom connection string (used in Admin Panel before switching)
   */
  public static async testConnection(
    provider: DatabaseProvider,
    customUrl?: string
  ): Promise<ConnectionTestResult> {
    const url = customUrl || this.getConnectionString(provider);
    const safeId = this.getSafeIdentifier(url);
    const start = Date.now();

    // Prevent Server-Side Request Forgery (SSRF) when custom URLs are tested in production
    if (customUrl) {
      try {
        const parsed = new URL(customUrl);
        if (parsed.protocol !== 'postgres:' && parsed.protocol !== 'postgresql:') {
          return {
            success: false,
            provider,
            message: 'Invalid protocol. Only postgresql:// connection URIs are permitted.',
            safeIdentifier: safeId,
          };
        }
        const hostname = parsed.hostname.toLowerCase();
        const isInternal =
          hostname === 'localhost' ||
          hostname === '127.0.0.1' ||
          hostname === '0.0.0.0' ||
          hostname.startsWith('169.254.') ||
          hostname.startsWith('10.') ||
          hostname.startsWith('192.168.') ||
          /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname);

        if (process.env.NODE_ENV === 'production' && isInternal) {
          return {
            success: false,
            provider,
            message: 'Connecting to private or internal network addresses is prohibited.',
            safeIdentifier: safeId,
          };
        }
      } catch {
        return {
          success: false,
          provider,
          message: 'Invalid database connection URI format.',
          safeIdentifier: safeId,
        };
      }
    }

    if (provider === 'pglite' || url.startsWith('memory://')) {
      return {
        success: true,
        provider: 'pglite',
        latencyMs: 1,
        message: 'PGlite in-memory engine ready',
        safeIdentifier: safeId,
      };
    }

    let tempClient: postgres.Sql | null = null;
    try {
      const isLocal = url.includes('localhost') || url.includes('127.0.0.1');
      tempClient = postgres(url, {
        prepare: false,
        ssl: isLocal ? false : 'require',
        max: 1,
        idle_timeout: 20,
        connect_timeout: 10,
      });

      await tempClient`SELECT 1`;
      const latencyMs = Date.now() - start;

      return {
        success: true,
        provider,
        latencyMs,
        message: `Connection successful (${latencyMs}ms)`,
        safeIdentifier: safeId,
      };
    } catch (err: unknown) {
      const rawError = err instanceof Error ? err.message : String(err);
      const safeError = rawError.replace(/:([^:@]+)@/, ':••••••••@');
      return {
        success: false,
        provider,
        message: `Connection failed: ${safeError}`,
        safeIdentifier: safeId,
      };
    } finally {
      if (tempClient) {
        await tempClient.end({ timeout: 2 }).catch(() => {});
      }
    }
  }

  /**
   * Close all active database connections
   */
  public static async close() {
    if (globalThis.__bricky_pg_client__) {
      try {
        await globalThis.__bricky_pg_client__.end({ timeout: 5 });
      } catch {
        // Safe ignore
      }
      globalThis.__bricky_pg_client__ = undefined;
    }
    if (globalThis.__bricky_pglite_client__) {
      try {
        await globalThis.__bricky_pglite_client__.close();
      } catch {
        // Safe ignore
      }
      globalThis.__bricky_pglite_client__ = undefined;
    }
    globalThis.__bricky_db_instance__ = undefined;
  }
}

// Lazy dynamic proxy export of the db instance
export const db = new Proxy({} as any, {
  get(_target, prop) {
    const instance = DatabaseFactory.getDatabase() as any;
    const value = instance[prop];
    if (typeof value === 'function') {
      return value.bind(instance);
    }
    return value;
  },
});
export { schema };
