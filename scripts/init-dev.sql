-- ============================================
-- SCRIPT DE INICIALIZACIÓN PARA DESARROLLO
-- Task Management API - PostgreSQL Setup
-- ============================================

-- Crear usuario de desarrollo si no existe
DO $$ 
BEGIN
   IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'taskuser') THEN
      CREATE ROLE taskuser WITH LOGIN PASSWORD 'taskpass';
   END IF;
END
$$;

-- Otorgar permisos completos al usuario de desarrollo
ALTER ROLE taskuser CREATEDB;
GRANT ALL PRIVILEGES ON DATABASE taskmanagement TO taskuser;

-- Configuración para desarrollo (opcional - para mejor performance en dev)
ALTER SYSTEM SET shared_preload_libraries = 'pg_stat_statements';
ALTER SYSTEM SET log_statement = 'all';
ALTER SYSTEM SET log_min_duration_statement = 100;

-- Mensaje de confirmación
SELECT 'Database setup completed for development environment!' AS status;