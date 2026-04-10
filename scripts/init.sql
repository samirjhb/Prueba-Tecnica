-- Script de inicialización de la base de datos PostgreSQL
-- Para Task Management API

-- Crear extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Crear schema si no existe
CREATE SCHEMA IF NOT EXISTS public;

-- Configurar timezone
SET timezone = 'UTC';

-- Crear usuario adicional para la aplicación (opcional)
-- CREATE USER task_user WITH ENCRYPTED PASSWORD 'task_password';
-- GRANT CONNECT ON DATABASE task_management_db TO task_user;
-- GRANT USAGE ON SCHEMA public TO task_user;
-- GRANT CREATE ON SCHEMA public TO task_user;

SELECT 'Database initialized successfully' as status;