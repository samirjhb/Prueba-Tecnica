# Dockerfile para NestJS Task Management API
# Multi-stage build: development, production

# Base stage
FROM node:20-alpine AS base

# Instalar dependencias del sistema necesarias
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    && rm -rf /var/cache/apk/*

# Crear directorio de trabajo
WORKDIR /usr/src/app

# Copiar archivos de configuración de package
COPY package*.json ./
COPY nest-cli.json ./
COPY tsconfig*.json ./

# Development stage
FROM base AS development

# Instalar todas las dependencias (incluyendo devDependencies)
RUN npm ci

# Crear directorio dist con permisos correctos
RUN mkdir -p dist && chmod 755 dist

# Copiar código fuente
COPY src ./src
COPY test ./test

# Exponer puerto para desarrollo
EXPOSE 3001 9229

# Comando por defecto para desarrollo
CMD ["npm", "run", "start:dev"]

# Build stage
FROM base AS build

# Instalar todas las dependencias
RUN npm ci

# Copiar código fuente
COPY src ./src
COPY test ./test

# Construir la aplicación
RUN npm run build

# Limpiar devDependencies
RUN npm ci --only=production && npm cache clean --force

# Production stage
FROM node:18-alpine AS production

# Crear usuario no root para seguridad
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

# Crear directorio de trabajo
WORKDIR /usr/src/app

# Copiar package.json y dependencias de producción
COPY --from=build --chown=nestjs:nodejs /usr/src/app/node_modules ./node_modules
COPY --from=build --chown=nestjs:nodejs /usr/src/app/package*.json ./

# Copiar código compilado
COPY --from=build --chown=nestjs:nodejs /usr/src/app/dist ./dist

# Cambiar a usuario no root
USER nestjs

# Exponer puerto
EXPOSE 3001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node dist/health-check.js || exit 1

# Comando por defecto para producción
CMD ["node", "dist/main.js"]