-- Bricky local PostgreSQL initialization script
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Notice indicating database created successfully
DO $$
BEGIN
   RAISE NOTICE 'Bricky PostgreSQL Database initialized with UUID and pgcrypto extensions.';
END $$;
