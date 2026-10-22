import { pgTable, uuid, varchar, text, timestamp } from 'drizzle-orm/pg-core';

export const brandingSettings = pgTable('branding_settings', {
  id: uuid('id').primaryKey().defaultRandom(),
  appName: varchar('app_name', { length: 255 }).notNull().default('Bricky'),
  appDescription: text('app_description').default('Construction Accounting and Financial Lifecycle Management'),
  logoUrl: text('logo_url'),
  logoDarkUrl: text('logo_dark_url'),
  faviconUrl: text('favicon_url'),
  primaryColor: varchar('primary_color', { length: 50 }).notNull().default('#0f766e'), // Tailwind teal-700 / construction aesthetic
  accentColor: varchar('accent_color', { length: 50 }).notNull().default('#f97316'), // Construction orange accent
  sidebarBg: varchar('sidebar_bg', { length: 50 }).notNull().default('dark'), // 'dark' | 'light' | 'brand'
  loginBannerUrl: text('login_banner_url'),
  supportEmail: varchar('support_email', { length: 255 }).default('support@bricky.construction'),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export type BrandingSetting = typeof brandingSettings.$inferSelect;
export type NewBrandingSetting = typeof brandingSettings.$inferInsert;
