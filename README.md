# Task Management API

API REST para gestión de tareas con autenticación JWT, construida con NestJS, PostgreSQL y Redis.

## ✨ Características

- 🔐 Autenticación con JWT
- 📝 CRUD de tareas  
- 🚀 Cache con Redis
- 🗄️ Base de datos PostgreSQL
- 🐳 Docker completo
- 📚 Documentación Swagger

## 📊 Diagramas del Sistema

### 🏗️ Arquitectura del Sistema

```mermaid
graph TB
    subgraph "Cliente"
        UI[Frontend/Postman/etc]
    end
    
    subgraph "Aplicación NestJS"
        API[Task Management API<br/>:3001]
        
        subgraph "Modules"
            AUTH[Auth Module<br/>JWT + Passport]
            TASKS[Tasks Module<br/>CRUD + Cache]
            USERS[Users Module<br/>User Management]
        end
        
        subgraph "Guards & Middleware"
            JWT_G[JWT Guard]
            VAL[Validation Pipe]
            LOG[Logger]
        end
    end
    
    subgraph "Cache Layer"
        REDIS[(Redis<br/>:6379<br/>Cache & Sessions)]
    end
    
    subgraph "Database"
        PG[(PostgreSQL<br/>:5432<br/>Primary DB)]
    end
    
    subgraph "External Services"
        SWAGGER[Swagger UI<br/>API Docs]
    end
    
    UI --> API
    API --> AUTH
    API --> TASKS
    API --> USERS
    AUTH --> JWT_G
    TASKS --> JWT_G
    API --> VAL
    API --> LOG
    TASKS --> PG
    TASKS --> REDIS
    USERS --> PG
    API --> SWAGGER
    
    classDef client fill:#e1f5fe
    classDef app fill:#f3e5f5
    classDef db fill:#e8f5e8
    classDef cache fill:#fff3e0
    classDef external fill:#fce4ec
    
    class UI client
    class API,AUTH,TASKS,USERS app
    class PG db
    class REDIS cache
    class SWAGGER external
```

### 🔐 Flujo de Autenticación

```mermaid
flowchart TD
    START([Usuario inicia sesión]) --> INPUT{Tipo de solicitud}
    
    INPUT -->|Register| REG_VAL[Validar datos de registro<br/>- Email único<br/>- Password seguro<br/>- Campos requeridos]
    REG_VAL --> REG_HASH[Hashear password<br/>con bcrypt]
    REG_HASH --> REG_SAVE[Guardar usuario<br/>en PostgreSQL]
    REG_SAVE --> REG_JWT[Generar JWT token]
    REG_JWT --> REG_SUCCESS[✅ Registro exitoso<br/>Retornar JWT]
    
    INPUT -->|Login| LOGIN_VAL[Validar credenciales<br/>- Email existe<br/>- Password coincide]
    LOGIN_VAL --> LOGIN_CHECK{Credenciales<br/>válidas?}
    
    LOGIN_CHECK -->|❌ No| LOGIN_ERROR[❌ Error 401<br/>Credenciales inválidas]
    LOGIN_CHECK -->|✅ Sí| LOGIN_JWT[Generar JWT token<br/>con user payload]
    LOGIN_JWT --> LOGIN_SUCCESS[✅ Login exitoso<br/>Retornar JWT]
    
    REG_SUCCESS --> END([JWT Token disponible])
    LOGIN_SUCCESS --> END
    LOGIN_ERROR --> FAIL([Proceso fallido])
    
    END --> PROTECTED_REQUEST[Cliente hace solicitud<br/>a endpoint protegido]
    PROTECTED_REQUEST --> JWT_GUARD[JWT Guard intercepta<br/>la solicitud]
    
    JWT_GUARD --> JWT_VALIDATE{JWT válido y<br/>no expirado?}
    
    JWT_VALIDATE -->|❌ No| AUTH_ERROR[❌ Error 401<br/>Unauthorized]
    JWT_VALIDATE -->|✅ Sí| EXTRACT_USER[Extraer datos del usuario<br/>del JWT payload]
    
    EXTRACT_USER --> ADD_TO_REQUEST[Añadir user al<br/>request object]
    ADD_TO_REQUEST --> PROCEED[✅ Continuar con<br/>lógica del endpoint]
    
    AUTH_ERROR --> FAIL
    PROCEED --> API_SUCCESS([Respuesta exitosa])
    
    classDef start fill:#e8f5e8
    classDef process fill:#fff3e0
    classDef decision fill:#e1f5fe
    classDef success fill:#c8e6c9
    classDef error fill:#ffcdd2
    classDef endpoint fill:#f3e5f5
    
    class START,END,API_SUCCESS start
    class REG_VAL,REG_HASH,REG_SAVE,REG_JWT,LOGIN_VAL,LOGIN_JWT,PROTECTED_REQUEST,JWT_GUARD,EXTRACT_USER,ADD_TO_REQUEST process
    class INPUT,LOGIN_CHECK,JWT_VALIDATE decision
    class REG_SUCCESS,LOGIN_SUCCESS,PROCEED success
    class LOGIN_ERROR,AUTH_ERROR,FAIL error
```

### 🗄️ Modelo de Datos

```mermaid
erDiagram
    User {
        int id PK "Primary Key"
        string email "UNIQUE, NOT NULL"
        string password "NOT NULL, Hashed"
        string name "NOT NULL"
        datetime createdAt "Auto-generated"
        datetime updatedAt "Auto-generated"
    }
    
    Task {
        int id PK "Primary Key" 
        string title "NOT NULL"
        string description "Nullable"
        enum status "pending|in_progress|completed"
        enum priority "low|medium|high"
        datetime dueDate "Nullable"
        int userId FK "Foreign Key"
        datetime createdAt "Auto-generated"
        datetime updatedAt "Auto-generated"
    }
    
    User ||--o{ Task : "owns"
```

## 🚀 Inicio Rápido

### Opción 1: Docker Completo
```bash
# 1. Clonar proyecto
git clone <repository-url>
cd task-management-api

# 2. Ejecutar todo con Docker
npm run docker:dev

# ¡Listo! API corriendo en http://localhost:3001
```

### Opción 2: Solo DB en Docker + NestJS Local (Recomendado)
```bash
# 1. Solo PostgreSQL y Redis en Docker
docker-compose -f docker-compose.dev.yml up postgres redis adminer redis-commander -d

# 2. Configurar variables de entorno
cp .env.example .env  # NO uses .env.development para desarrollo local

# 3. Instalar dependencias y ejecutar localmente
npm install
npm run start:dev

# ¡API local en http://localhost:3001 con DB en Docker!
```

### ⚠️ Error EBUSY de Docker?

Si ves `Error EBUSY: resource busy or locked`, es un problema común de Docker en Windows.

**🎯 SOLUCIÓN RECOMENDADA: Usar Opción 2** (Solo DB en Docker + NestJS Local)

**¿Por qué ocurre?**
- Docker Desktop en Windows tiene problemas con directorios que NestJS intenta eliminar/recrear
- Específico del directorio `dist` en modo `--watch`

**📋 Alternativas disponibles:**

1. **✅ HÍBRIDO (Recomendado)**: DB en Docker + API local
   ```bash
   # Solo PostgreSQL y Redis en Docker
   docker-compose -f docker-compose.dev.yml up postgres redis adminer -d
   
   # NestJS corriendo localmente
   npm run start:dev
   ```

2. **🐳 Docker Completo Avanzado**: Configuración Windows específica
   ```bash
   # Ya incluida en docker-compose.dev.yml
   npm run docker:dev
   ```
   
   Si sigue fallando, usar opción 1.

**💡 Ventajas de la opción híbrida:**
- ✅ Sin errores EBUSY
- ✅ Hot reload perfecto  
- ✅ Debugging más fácil
- ✅ Mejor rendimiento
- ✅ PostgreSQL y Redis aislados en containers

### ⚠️ Error de autenticación PostgreSQL?

Si ves `password authentication failed`, verifica tu archivo `.env`:

```bash
# Debe tener estas credenciales exactas:
DB_USERNAME=taskuser
DB_PASSWORD=your_db_password  
DB_DATABASE=taskmanagement
```

## 📱 URLs Importantes

- **API**: http://localhost:3001
- **Swagger**: http://localhost:3001/api  
- **Base de datos**: http://localhost:8080 (Adminer)
- **Redis**: http://localhost:8081 (Commander)

## 🔧 Comandos

### Docker Completo
```bash
npm run docker:dev          # Iniciar todo
npm run docker:dev:down     # Detener
npm run docker:dev:reset    # Reiniciar limpio
```

### Solo DB en Docker
```bash
# Iniciar solo PostgreSQL y Redis
docker-compose -f docker-compose.dev.yml up postgres redis -d

# Con interfaces de administración
docker-compose -f docker-compose.dev.yml up postgres redis adminer redis-commander -d

# Detener solo las DB
docker-compose -f docker-compose.dev.yml down
```

### Desarrollo Local
```bash
npm install                 # Instalar dependencias
npm run start:dev           # Modo desarrollo con hot-reload
npm run start:debug         # Con debugging
npm run test                # Ejecutar tests
```

## 📋 API Endpoints

### Auth
```
POST /auth/register   # Registrarse
POST /auth/login      # Iniciar sesión  
GET  /auth/profile    # Mi perfil
```

### Tareas
```
GET    /tasks         # Listar tareas
POST   /tasks         # Crear tarea
GET    /tasks/:id     # Ver tarea
PUT    /tasks/:id     # Actualizar tarea
DELETE /tasks/:id     # Eliminar tarea
```

## 💡 Ejemplo Rápido

### 1. Registrarse
```bash
curl -X POST http://localhost:3001/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"your_password","name":"Test User"}'
```

### 2. Login (obtener token)
```bash
curl -X POST http://localhost:3001/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"your_password"}'
```

### 3. Usar el token en endpoints protegidos
```bash
# Obtener perfil (necesita token)
curl -X GET http://localhost:3001/auth/profile \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Crear tarea (necesita token)  
curl -X POST http://localhost:3001/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"title":"Mi primera tarea","description":"Descripción de la tarea"}'

# Listar mis tareas (necesita token)
curl -X GET http://localhost:3001/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**⚠️ Importante:** Reemplaza `YOUR_TOKEN_HERE` con el token que recibes en el login.

### 🎯 Forma más fácil: Usar Swagger UI

1. **Ir a Swagger**: http://localhost:3001/api
2. **Hacer POST** `/auth/register` o `/auth/login` 
3. **Copiar el token** de la respuesta (campo `access_token`)
4. **Click en "Authorize"** (botón con candado verde) en la parte superior
5. **Escribir**: `Bearer tu_token_aqui` (incluye la palabra "Bearer" y un espacio)
6. **Click "Authorize"** y luego "Close"
7. **Ya puedes probar** todos los endpoints protegidos

**Ahora Swagger incluye automáticamente el Authorization header.** ✨

### 🔧 Si Swagger no envía el token:

1. **Reinicia la aplicación** después de hacer cambios:
   ```bash
   npm run start:dev
   ```
2. **Refresca Swagger** en el navegador
3. **Verifica** que el candado aparezca en verde después de autorizar

## 🛠️ Stack Técnico

- **Backend**: NestJS + TypeScript
- **Base de datos**: PostgreSQL  
- **Cache**: Redis
- **Auth**: JWT
- **Docs**: Swagger
- **Deploy**: Docker

## 📄 Variables de Entorno

### Para Desarrollo Local con Docker DB

Crear archivo `.env` (NestJS local + DB en Docker):

```bash
NODE_ENV=development
PORT=3001

# Base de datos (Docker) - usar localhost
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=taskuser
DB_PASSWORD=your_db_password
DB_DATABASE=taskmanagement

# Redis (Docker) - usar localhost
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=1d
```

**⚠️ Importante:**
- `localhost`: Para NestJS local + DB en Docker  
- `postgres/redis`: Solo para contenedores Docker
- Reemplaza `your_password` y `your_db_password` con valores reales
- Cambia el `JWT_SECRET` si ves errores de tokens inválidos
- Reinicia la aplicación después de cambiar variables de entorno

### Para Docker Completo

Usa `.env.development` (ya configurado).

**🔑 Credenciales reales para Docker:**
- DB_PASSWORD: `your_docker_db_password` (configurada en docker-compose)
- JWT_SECRET: Se genera automáticamente para desarrollo

## 🐳 Solo Docker

Si solo quieres las bases de datos:

```bash
# Solo PostgreSQL y Redis
docker-compose -f docker-compose.dev.yml up postgres redis -d

# Luego ejecutar NestJS local
npm run start:dev
```

## 📞 Ayuda

### Problemas Comunes

**Error EBUSY en Docker:**
```bash
# Usar solo DB en Docker
docker-compose -f docker-compose.dev.yml up postgres redis -d
npm run start:dev
```

**Error de autenticación PostgreSQL:**
```bash
# Verificar credenciales en .env
DB_USERNAME=taskuser
DB_PASSWORD=your_db_password
DB_DATABASE=taskmanagement

# O copiar config correcta
cp .env.development .env
```

**Error "ENOTFOUND postgres":**
```bash
# Si ves "getaddrinfo ENOTFOUND postgres"
# Cambiar en .env:
DB_HOST=localhost    # NO postgres
REDIS_HOST=localhost # NO redis

# postgres/redis son para Docker, localhost para desarrollo local
```

**Tokens JWT inválidos:**
```bash
# 1. Verificar JWT_SECRET en .env
JWT_SECRET=dev-super-secret-jwt-key-for-development-only-2024

# 2. Copiar configuración completa
cp .env.development .env

# 3. Reiniciar aplicación
npm run start:dev
```

**Error 401 Unauthorized:**
```bash
# En curl - asegúrate de incluir el header Authorization
curl -H "Authorization: Bearer tu_token_aqui" http://localhost:3001/auth/profile

# En Swagger - verificar:
# 1. Click en "Authorize" (candado verde)
# 2. Escribir: Bearer tu_token_aqui
# 3. Click "Authorize" y "Close"
# 4. El candado debe estar verde/cerrado
```

**Swagger no envía Bearer token:**
```bash
# 1. Reiniciar aplicación
npm run start:dev

# 2. Refrescar navegador en http://localhost:3001/api
# 3. Autorizar nuevamente con el token
```

**Puerto 3001 ocupado:**
```bash
# Windows
netstat -ano | findstr :3001
# Matar proceso: taskkill /PID <numero> /F
```

**Reset completo de Docker:**
```bash
npm run docker:dev:reset
```

**Verificar configuración JWT:**
```bash
# Si los tokens no funcionan
echo $JWT_SECRET   # Linux/Mac
echo %JWT_SECRET%  # Windows CMD
# Debe mostrar: dev-super-secret-jwt-key-for-development-only-2024
```

**Ver logs específicos:**
```bash
# Logs de PostgreSQL
docker-compose -f docker-compose.dev.yml logs postgres

# Logs de Redis
docker-compose -f docker-compose.dev.yml logs redis
```

### Links Útiles
- **Swagger docs**: http://localhost:3001/api
- **Ver logs Docker**: `npm run docker:dev:logs`
- **Adminer DB**: http://localhost:8080
- **Redis UI**: http://localhost:8081
