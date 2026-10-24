-- Migration: 0002_security_rls_and_performance_indexes
-- Purpose: Enable Row Level Security (RLS) across all public tables, revoke exposed PostgREST privileges from anon/authenticated roles, and create B-Tree indexes on foreign keys.

-- 1. Enable Row Level Security (RLS) on all public tables
ALTER TABLE IF EXISTS "audit_logs" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "branding_settings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "budget_lines" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "budgets" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "chart_of_accounts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "construction_phases" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "contract_milestones" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "contractor_bills" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "contractors" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "contracts" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "expenses" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "fiscal_periods" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "inventory_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "inventory_movements" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "journal_entries" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "journal_entry_lines" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "labor_records" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "materials" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "notifications" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "payment_allocations" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "payments" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "project_members" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "projects" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "purchase_order_items" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "purchase_orders" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "sessions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "supplier_invoices" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "suppliers" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "system_settings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS "users" ENABLE ROW LEVEL SECURITY;

-- 2. Revoke public Data API (PostgREST) access from anon and authenticated roles
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon;
    REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM anon;
    REVOKE ALL ON ALL ROUTINES IN SCHEMA public FROM anon;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM anon;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON ROUTINES FROM anon;
  END IF;

  IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON ALL TABLES IN SCHEMA public FROM authenticated;
    REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM authenticated;
    REVOKE ALL ON ALL ROUTINES IN SCHEMA public FROM authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM authenticated;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON ROUTINES FROM authenticated;
  END IF;

  IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'service_role') THEN
    GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
    GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
    GRANT ALL ON ALL ROUTINES IN SCHEMA public TO service_role;
  END IF;
END $$;

-- 3. Create high-performance B-Tree indexes on unindexed foreign keys
CREATE INDEX IF NOT EXISTS "idx_sessions_user_id" ON "sessions" ("user_id");
CREATE INDEX IF NOT EXISTS "idx_construction_phases_project_id" ON "construction_phases" ("project_id");
CREATE INDEX IF NOT EXISTS "idx_project_members_project_id" ON "project_members" ("project_id");
CREATE INDEX IF NOT EXISTS "idx_project_members_user_id" ON "project_members" ("user_id");
CREATE INDEX IF NOT EXISTS "idx_projects_created_by_id" ON "projects" ("created_by_id");
CREATE INDEX IF NOT EXISTS "idx_fiscal_periods_closed_by_id" ON "fiscal_periods" ("closed_by_id");
CREATE INDEX IF NOT EXISTS "idx_journal_entries_created_by_id" ON "journal_entries" ("created_by_id");
CREATE INDEX IF NOT EXISTS "idx_journal_entry_lines_journal_entry_id" ON "journal_entry_lines" ("journal_entry_id");
CREATE INDEX IF NOT EXISTS "idx_journal_entry_lines_account_id" ON "journal_entry_lines" ("account_id");
CREATE INDEX IF NOT EXISTS "idx_journal_entry_lines_project_id" ON "journal_entry_lines" ("project_id");
CREATE INDEX IF NOT EXISTS "idx_journal_entry_lines_phase_id" ON "journal_entry_lines" ("phase_id");
CREATE INDEX IF NOT EXISTS "idx_contract_milestones_contractId" ON "contract_milestones" ("contractId");
CREATE INDEX IF NOT EXISTS "idx_contract_milestones_phase_id" ON "contract_milestones" ("phase_id");
CREATE INDEX IF NOT EXISTS "idx_contractor_bills_contract_id" ON "contractor_bills" ("contract_id");
CREATE INDEX IF NOT EXISTS "idx_contractor_bills_milestone_id" ON "contractor_bills" ("milestone_id");
CREATE INDEX IF NOT EXISTS "idx_contractor_bills_approved_by_id" ON "contractor_bills" ("approved_by_id");
CREATE INDEX IF NOT EXISTS "idx_contracts_contractor_id" ON "contracts" ("contractor_id");
CREATE INDEX IF NOT EXISTS "idx_contracts_project_id" ON "contracts" ("project_id");
CREATE INDEX IF NOT EXISTS "idx_labor_records_project_id" ON "labor_records" ("project_id");
CREATE INDEX IF NOT EXISTS "idx_labor_records_phase_id" ON "labor_records" ("phase_id");
CREATE INDEX IF NOT EXISTS "idx_inventory_items_project_id" ON "inventory_items" ("project_id");
CREATE INDEX IF NOT EXISTS "idx_inventory_items_material_id" ON "inventory_items" ("material_id");
CREATE INDEX IF NOT EXISTS "idx_inventory_movements_project_id" ON "inventory_movements" ("project_id");
CREATE INDEX IF NOT EXISTS "idx_inventory_movements_phase_id" ON "inventory_movements" ("phase_id");
CREATE INDEX IF NOT EXISTS "idx_inventory_movements_material_id" ON "inventory_movements" ("material_id");
CREATE INDEX IF NOT EXISTS "idx_inventory_movements_created_by_id" ON "inventory_movements" ("created_by_id");
CREATE INDEX IF NOT EXISTS "idx_expenses_project_id" ON "expenses" ("project_id");
CREATE INDEX IF NOT EXISTS "idx_expenses_phase_id" ON "expenses" ("phase_id");
CREATE INDEX IF NOT EXISTS "idx_expenses_supplier_id" ON "expenses" ("supplier_id");
CREATE INDEX IF NOT EXISTS "idx_expenses_created_by_id" ON "expenses" ("created_by_id");
CREATE INDEX IF NOT EXISTS "idx_expenses_approved_by_id" ON "expenses" ("approved_by_id");
CREATE INDEX IF NOT EXISTS "idx_purchase_order_items_purchase_order_id" ON "purchase_order_items" ("purchase_order_id");
CREATE INDEX IF NOT EXISTS "idx_purchase_order_items_material_id" ON "purchase_order_items" ("material_id");
CREATE INDEX IF NOT EXISTS "idx_purchase_orders_project_id" ON "purchase_orders" ("project_id");
CREATE INDEX IF NOT EXISTS "idx_purchase_orders_supplier_id" ON "purchase_orders" ("supplier_id");
CREATE INDEX IF NOT EXISTS "idx_purchase_orders_created_by_id" ON "purchase_orders" ("created_by_id");
CREATE INDEX IF NOT EXISTS "idx_purchase_orders_approved_by_id" ON "purchase_orders" ("approved_by_id");
CREATE INDEX IF NOT EXISTS "idx_supplier_invoices_supplier_id" ON "supplier_invoices" ("supplier_id");
CREATE INDEX IF NOT EXISTS "idx_supplier_invoices_purchase_order_id" ON "supplier_invoices" ("purchase_order_id");
CREATE INDEX IF NOT EXISTS "idx_supplier_invoices_project_id" ON "supplier_invoices" ("project_id");
CREATE INDEX IF NOT EXISTS "idx_supplier_invoices_created_by_id" ON "supplier_invoices" ("created_by_id");
CREATE INDEX IF NOT EXISTS "idx_payment_allocations_payment_id" ON "payment_allocations" ("payment_id");
CREATE INDEX IF NOT EXISTS "idx_payment_allocations_invoice_id" ON "payment_allocations" ("invoice_id");
CREATE INDEX IF NOT EXISTS "idx_payment_allocations_contractor_bill_id" ON "payment_allocations" ("contractor_bill_id");
CREATE INDEX IF NOT EXISTS "idx_payments_from_account_id" ON "payments" ("from_account_id");
CREATE INDEX IF NOT EXISTS "idx_payments_to_account_id" ON "payments" ("to_account_id");
CREATE INDEX IF NOT EXISTS "idx_payments_created_by_id" ON "payments" ("created_by_id");
CREATE INDEX IF NOT EXISTS "idx_budget_lines_budget_id" ON "budget_lines" ("budget_id");
CREATE INDEX IF NOT EXISTS "idx_budget_lines_phase_id" ON "budget_lines" ("phase_id");
CREATE INDEX IF NOT EXISTS "idx_budget_lines_account_id" ON "budget_lines" ("account_id");
CREATE INDEX IF NOT EXISTS "idx_budgets_project_id" ON "budgets" ("project_id");
CREATE INDEX IF NOT EXISTS "idx_audit_logs_user_id" ON "audit_logs" ("user_id");
CREATE INDEX IF NOT EXISTS "idx_notifications_user_id" ON "notifications" ("user_id");
CREATE INDEX IF NOT EXISTS "idx_notifications_project_id" ON "notifications" ("project_id");
