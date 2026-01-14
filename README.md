# 🔧 Multiflow Backend - Sistema de WhatsApp Multicanal

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socketdotio&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

**Backend completo para gestión de WhatsApp multicanal con IA integrada**

[📖 Documentación](#-documentación) • [🛠️ Instalación](#️-instalación) • [⚙️ Configuración](#️-configuración) • [🔗 API Reference](#-api-reference)

</div>

---

## 📋 Descripción

**Multiflow Backend** es el núcleo del sistema de comunicación multicanal. Proporciona una plataforma completa para gestionar múltiples conexiones de WhatsApp, automatizar respuestas con IA, gestionar tickets de soporte, campañas masivas y mucho más.

### ✨ Características Principales

- 📱 **Multi-conexión WhatsApp** - Conecta múltiples números simultáneamente
- 🤖 **Integración IA** - OpenAI GPT, Google Dialogflow, Google AI
- 💬 **Chatbot avanzado** - Flujos conversacionales personalizables
- 🎫 **Sistema de Tickets** - Gestión completa de atención al cliente
- 📊 **Dashboard Analytics** - Métricas en tiempo real
- 📧 **Multi-canal** - WhatsApp, Email, Facebook
- 🔄 **Webhooks N8N** - Integración con automatizaciones
- 👥 **Multi-empresa** - Sistema SaaS multi-tenant
- 📅 **Campañas programadas** - Envíos masivos con scheduling
- 🎂 **Felicitaciones automáticas** - Mensajes de cumpleaños
- 🔊 **Transcripción de audio** - Integración con API de transcripción
- 💳 **Pagos integrados** - MercadoPago, Stripe

---

## 🏗️ Arquitectura

```
src/
├── @types/                   # Definiciones TypeScript
├── config/                   # Configuraciones
│   ├── auth.ts              # JWT config
│   ├── database.ts          # Sequelize config
│   ├── redis.ts             # Redis config
│   └── upload.ts            # Multer config
├── controllers/              # Controladores HTTP
│   ├── AuthController.ts    # Autenticación
│   ├── TicketController.ts  # Gestión de tickets
│   ├── MessageController.ts # Mensajes
│   ├── ContactController.ts # Contactos
│   └── ...                  # +50 controladores
├── database/
│   ├── migrations/          # 326 migraciones
│   └── seeds/               # Datos iniciales
├── helpers/                  # Funciones auxiliares
├── jobs/                     # Tareas programadas
│   ├── BirthdayJob.ts       # Cumpleaños
│   └── LidSyncJob.ts        # Sincronización
├── libs/                     # Librerías core
│   ├── wbot.ts              # WhatsApp Bot (Baileys)
│   ├── socket.ts            # WebSocket
│   ├── queue.ts             # Bull Queue
│   └── cache.ts             # Cache Manager
├── middleware/               # Middlewares Express
├── models/                   # Modelos Sequelize (64)
├── routes/                   # Rutas (50 archivos)
├── services/                 # Lógica de negocio (357 servicios)
├── utils/                    # Utilidades
└── websocket/               # Handlers WebSocket
```

---

## 🛠️ Instalación

### Requisitos Previos

- **Node.js** >= 18.x
- **PostgreSQL** >= 14
- **Redis** >= 6
- **FFmpeg** (para audio)
- **Docker** & **Docker Compose** (opcional)

### Instalación Local

```bash
# Clonar repositorio
git clone https://github.com/TU_USUARIO/multiflow-backend.git
cd multiflow-backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus valores

# Ejecutar migraciones
npm run db:migrate

# Ejecutar seeds (opcional)
npm run db:seed

# Iniciar en desarrollo
npm run dev:server

# O compilar y ejecutar
npm run build
npm start
```

### Instalación con Docker

```bash
# Construir imagen
docker build -t multiflow-backend .

# Ejecutar con docker-compose
docker-compose up -d
```

---

## ⚙️ Configuración

### Variables de Entorno

Crear archivo `.env`:

```env
# Servidor
NODE_ENV=production
PORT=8080
BACKEND_URL=https://api.tudominio.com
FRONTEND_URL=https://app.tudominio.com

# Base de Datos PostgreSQL
DB_DIALECT=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASS=tu_password
DB_NAME=multiflow

# Redis
REDIS_URI=redis://localhost:6379
REDIS_OPT_LIMITER_MAX=1
REDIS_OPT_LIMITER_DURATION=3000

# JWT Authentication
JWT_SECRET=tu_jwt_secret_muy_seguro
JWT_REFRESH_SECRET=tu_refresh_secret

# WhatsApp
WHATSAPP_UNREADS=false

# OpenAI
OPENAI_API_KEY=sk-xxx

# Google AI
GOOGLE_AI_API_KEY=xxx

# Dialogflow
DIALOGFLOW_PROJECT_ID=tu-proyecto
DIALOGFLOW_LANGUAGE=pt-BR

# Sentry (Monitoreo)
SENTRY_DSN=https://xxx@sentry.io/xxx

# Bull Board (Colas)
BULL_BOARD=true
BULL_USER=admin
BULL_PASS=password

# Transcripción
TRANSCRIBE_URL=http://localhost:4002

# N8N Webhooks
WEBHOOKS_N8N=true

# Pagos
MERCADOPAGO_ACCESS_TOKEN=xxx
STRIPE_SECRET_KEY=xxx
```

---

## 🔗 API Reference

### Autenticación

#### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "usuario@email.com",
  "password": "password123"
}
```

#### Refresh Token
```bash
POST /api/auth/refresh_token
```

### Tickets

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/tickets` | Listar tickets |
| `GET` | `/api/tickets/:id` | Obtener ticket |
| `POST` | `/api/tickets` | Crear ticket |
| `PUT` | `/api/tickets/:id` | Actualizar ticket |
| `DELETE` | `/api/tickets/:id` | Eliminar ticket |

### Mensajes

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/messages/:ticketId` | Listar mensajes |
| `POST` | `/api/messages/:ticketId` | Enviar mensaje |

### Contactos

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| `GET` | `/api/contacts` | Listar contactos |
| `POST` | `/api/contacts` | Crear contacto |
| `POST` | `/api/contacts/import` | Importar contactos |

### WebSocket Events

```javascript
// Conexión
socket.emit('joinChatBox', ticketId);
socket.emit('joinNotification');

// Eventos recibidos
socket.on('ticket', (data) => {});
socket.on('appMessage', (data) => {});
socket.on('contact', (data) => {});
```

---

## 📦 Scripts Disponibles

```bash
# Desarrollo
npm run dev:server     # Iniciar con hot-reload
npm run build          # Compilar TypeScript
npm run watch          # Compilar con watch

# Producción
npm start              # Iniciar compilado

# Base de Datos
npm run db:migrate     # Ejecutar migraciones
npm run db:seed        # Ejecutar seeds

# Testing
npm run test           # Tests unitarios
npm run lint           # Linter ESLint

# Utilidades
npm run fix:birthday-settings  # Fix configuración cumpleaños
```

---

## 🐳 Docker

### Dockerfile

```dockerfile
FROM node:18-alpine

# Instalar dependencias del sistema
RUN apk add --no-cache ffmpeg python3 make g++

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 8080

CMD ["npm", "start"]
```

### Docker Compose

```yaml
version: '3.8'
services:
  backend:
    build: .
    ports:
      - "8080:8080"
    environment:
      - NODE_ENV=production
      - DB_HOST=postgres
      - REDIS_URI=redis://redis:6379
    depends_on:
      - postgres
      - redis
    volumes:
      - ./public:/app/public

  postgres:
    image: postgres:14
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=multiflow
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

---

## 🔌 Integraciones

### WhatsApp (Baileys)
- Conexión vía QR Code
- Multi-dispositivo (MD)
- Envío de texto, media, documentos
- Reacciones y respuestas

### OpenAI
- GPT-3.5 / GPT-4
- Completions personalizables
- Embeddings para RAG

### Google Dialogflow
- Intents y entities
- Contextos conversacionales
- Fulfillment webhooks

### MercadoPago / Stripe
- Cobros automáticos
- Suscripciones
- Webhooks de pago

---

## 📊 Monitoreo

### Bull Board
Acceso al panel de colas en:
```
https://api.tudominio.com/admin/queues
Usuario: BULL_USER
Password: BULL_PASS
```

### Sentry
Monitoreo de errores y performance integrado.

### Health Check
```
GET /health
```

---

## 🔒 Seguridad

- ✅ JWT con refresh tokens
- ✅ bcrypt para passwords
- ✅ Helmet security headers
- ✅ CORS configurado
- ✅ Rate limiting
- ✅ Validación con Yup
- ✅ Sanitización de inputs

---

## 📈 Rendimiento

- Redis cache para sesiones y datos frecuentes
- Bull Queue para tareas asíncronas
- Connection pooling con PgBouncer
- Compression middleware
- WebSocket para tiempo real

---

## 🤝 Contribución

1. Fork el repositorio
2. Crea tu rama (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

---

## 📄 Licencia

Este proyecto está bajo la licencia **MIT**.

---

<div align="center">

**Desarrollado con ❤️ para Multiflow**

Versión: **4.10.4**

[⬆ Volver arriba](#-multiflow-backend---sistema-de-whatsapp-multicanal)

</div>
