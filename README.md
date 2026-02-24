# Lab2 - Gestor de Opiniones

## 📋 ¿De qué se trata?

Sistema API REST para gestionar **publicaciones y comentarios** donde los usuarios pueden:
- Registrarse y autenticarse
- Crear, editar y eliminar sus publicaciones
- Comentar en las publicaciones de otros usuarios
- Gestionar su perfil

**Usuarios** y **autenticación** en PostgreSQL. **Publicaciones** y **comentarios** en MongoDB.

## 🏗️ Cómo está desarrollado

- **Backend:** Node.js + Express.js
- **Base de datos principal (usuarios):** PostgreSQL con Sequelize
- **Base de datos secundaria (posts/comentarios):** MongoDB con Mongoose
- **Autenticación:** JWT (Token)
- **Gestión de dependencias:** pnpm
- **Contenedores:** Docker (PostgreSQL)

## 🚀 Instalación y Ejecución

```bash
# 1. Instalar dependencias
pnpm install

# 2. Levantar PostgreSQL en Docker
docker compose up -d

# 3. Crear archivo .env (copiar variables de .env.example)

# 4. Ejecutar servidor
pnpm dev
```

**Base URL:** `http://localhost:3000/api/v1`

---

## 📌 GUÍA COMPLETA DE ENDPOINTS

### 🔐 AUTENTICACIÓN

#### 1️⃣ **Registrar Usuario**

```http
POST http://localhost:3000/api/v1/auth/register
Content-Type: application/json

{
  "name": "Juan",
  "surname": "Pérez",
  "username": "juanperez",
  "email": "juan@example.com",
  "password": "Password123",
  "phone": "12345678"
}
```

**Respuesta (201 Created):**
```json
{
  "success": true,
  "user": {
    "id": "usr_1a2b3c4d5e",
    "name": "Juan",
    "surname": "Pérez",
    "username": "juanperez",
    "email": "juan@example.com",
    "profilePicture": "https://...",
    "phone": "12345678",
    "emailVerified": false,
    "role": "USER_ROLE"
  },
  "message": "Usuario registrado exitosamente. Por favor, verifica tu email para activar la cuenta.",
  "emailVerificationRequired": true
}
```

---

#### 2️⃣ **Obtener Token de Verificación (DESARROLLO)**

*Usa este endpoint si SMTP no está configurado para obtener el token*

```http
POST http://localhost:3000/api/v1/auth/dev/get-verification-token
Content-Type: application/json

{
  "email": "juan@example.com"
}
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "message": "Token de verificación obtenido",
  "token": "abc123def456ghi789jkl",
  "expiry": "2026-02-25T03:43:38.123Z",
  "isVerified": false
}
```

---

#### 3️⃣ **Verificar Email**

```http
POST http://localhost:3000/api/v1/auth/verify-email
Content-Type: application/json

{
  "token": "abc123def456ghi789jkl"
}
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "message": "Email verificado exitosamente. Ya puedes iniciar sesión.",
  "data": {
    "email": "juan@example.com",
    "verified": true
  }
}
```

---

#### 4️⃣ **Login**

```http
POST http://localhost:3000/api/v1/auth/login
Content-Type: application/json

{
  "emailOrUsername": "juan@example.com",
  "password": "Password123"
}
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "message": "Login exitoso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfMWEyYjNjNGQ1ZSIsImpqdCI6IjEyMzQ1Njc4LTkwYWItY2RlZi1naGlqLWtsbW5vcHFyIiwiaWF0IjoxNzExOTA1MTQ5LCJyb2xlIjoiVVNFUl9ST0xFIiwiZXhwIjoxNzExOTA2OTQ5fQ...",
  "userDetails": {
    "id": "usr_1a2b3c4d5e",
    "username": "juanperez",
    "profilePicture": "https://...",
    "role": "USER_ROLE"
  },
  "expiresAt": "2026-02-23T04:13:38.123Z"
}
```

**⚠️ Guarda el token en Postman como variable:** `{{authToken}}`

---

#### 5️⃣ **Solicitar Reset de Contraseña**

```http
POST http://localhost:3000/api/v1/auth/forgot-password
Content-Type: application/json

{
  "email": "juan@example.com"
}
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "message": "Si el email existe, se ha enviado un enlace de recuperación",
  "data": {
    "email": "juan@example.com",
    "initiated": true
  }
}
```

---

#### 6️⃣ **Obtener Token de Reset de Contraseña (DESARROLLO)**

*Usa este endpoint si SMTP no está configurado para obtener el token de reset*

```http
POST http://localhost:3000/api/v1/auth/dev/get-password-reset-token
Content-Type: application/json

{
  "email": "juan@example.com"
}
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "message": "Token de reset obtenido",
  "token": "xyz789abc456def123ghi",
  "expiry": "2026-02-23T04:43:38.123Z"
}
```

---

#### 7️⃣ **Reset de Contraseña**

```http
POST http://localhost:3000/api/v1/auth/reset-password
Content-Type: application/json

{
  "token": "xyz789abc456def123ghi",
  "newPassword": "NuevaPassword456"
}
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "message": "Contraseña actualizada exitosamente",
  "data": {
    "email": "juan@example.com",
    "reset": true
  }
}
```

---

### 👤 CUENTA Y PERFIL

#### 8️⃣ **Obtener Mi Perfil**

```http
GET http://localhost:3000/api/v1/auth/profile
Authorization: Bearer {{authToken}}
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "usr_1a2b3c4d5e",
    "name": "Juan",
    "surname": "Pérez",
    "username": "juanperez",
    "email": "juan@example.com",
    "phone": "12345678",
    "profilePicture": "https://...",
    "emailVerified": true,
    "role": "USER_ROLE"
  }
}
```

---

#### 9️⃣ **Actualizar Perfil**

```http
PUT http://localhost:3000/api/v1/auth/profile
Authorization: Bearer {{authToken}}
Content-Type: application/json

{
  "name": "Juan Carlos",
  "surname": "Pérez García",
  "username": "juancarlos",
  "phone": "98765432"
}
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "message": "Perfil actualizado exitosamente",
  "data": {
    "id": "usr_1a2b3c4d5e",
    "name": "Juan Carlos",
    "surname": "Pérez García",
    "username": "juancarlos",
    "email": "juan@example.com",
    "phone": "98765432",
    "profilePicture": "https://..."
  }
}
```

---

#### 🔟 **Cambiar Contraseña**

```http
PUT http://localhost:3000/api/v1/auth/change-password
Authorization: Bearer {{authToken}}
Content-Type: application/json

{
  "currentPassword": "Password123",
  "newPassword": "NuevaPassword456"
}
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "message": "Contraseña actualizada exitosamente",
  "data": {
    "email": "juan@example.com"
  }
}
```

---

### 📝 PUBLICACIONES (POSTS)

#### 1️⃣1️⃣ **Crear Publicación**

```http
POST http://localhost:3000/api/v1/posts
Authorization: Bearer {{authToken}}
Content-Type: application/json

{
  "title": "Mi primer viaje",
  "category": "Viajes",
  "content": "Acabo de regresar de un viaje increíble a las montañas. Las vistas fueron espectaculares."
}
```

**Respuesta (201 Created):**
```json
{
  "success": true,
  "message": "Publicación creada exitosamente",
  "data": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "title": "Mi primer viaje",
    "category": "Viajes",
    "content": "Acabo de regresar de un viaje increíble a las montañas...",
    "authorId": "usr_1a2b3c4d5e",
    "authorUsername": "juanperez",
    "createdAt": "2026-02-23T03:43:38.123Z"
  }
}
```

---

#### 1️⃣2️⃣ **Ver Todas las Publicaciones**

```http
GET http://localhost:3000/api/v1/posts
Content-Type: application/json
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
      "title": "Mi primer viaje",
      "category": "Viajes",
      "content": "Acabo de regresar de un viaje increíble...",
      "authorId": "usr_1a2b3c4d5e",
      "authorUsername": "juanperez",
      "commentsCount": 5,
      "createdAt": "2026-02-23T03:43:38.123Z"
    }
  ]
}
```

---

#### 1️⃣3️⃣ **Ver Una Publicación por ID**

```http
GET http://localhost:3000/api/v1/posts/65a1b2c3d4e5f6g7h8i9j0k1
Content-Type: application/json
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "title": "Mi primer viaje",
    "category": "Viajes",
    "content": "Acabo de regresar de un viaje increíble a las montañas...",
    "authorId": "usr_1a2b3c4d5e",
    "authorUsername": "juanperez",
    "commentsCount": 5,
    "createdAt": "2026-02-23T03:43:38.123Z"
  }
}
```

---

#### 1️⃣4️⃣ **Editar Publicación**

```http
PUT http://localhost:3000/api/v1/posts/65a1b2c3d4e5f6g7h8i9j0k1
Authorization: Bearer {{authToken}}
Content-Type: application/json

{
  "title": "Mi primer viaje - ACTUALIZADO",
  "category": "Aventuras",
  "content": "Acabo de regresar de un viaje increíble actualizado..."
}
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "message": "Publicación actualizada exitosamente",
  "data": {
    "_id": "65a1b2c3d4e5f6g7h8i9j0k1",
    "title": "Mi primer viaje - ACTUALIZADO",
    "category": "Aventuras",
    "content": "Acabo de regresar de un viaje increíble actualizado..."
  }
}
```

---

#### 1️⃣5️⃣ **Eliminar Publicación**

```http
DELETE http://localhost:3000/api/v1/posts/65a1b2c3d4e5f6g7h8i9j0k1
Authorization: Bearer {{authToken}}
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "message": "Publicación eliminada exitosamente"
}
```

---

### 💬 COMENTARIOS

#### 1️⃣6️⃣ **Crear Comentario**

```http
POST http://localhost:3000/api/v1/comments
Authorization: Bearer {{authToken}}
Content-Type: application/json

{
  "postId": "65a1b2c3d4e5f6g7h8i9j0k1",
  "content": "¡Excelente publicación! Me encantó mucho."
}
```

**Respuesta (201 Created):**
```json
{
  "success": true,
  "message": "Comentario creado exitosamente",
  "data": {
    "_id": "65a3b4c5d6e7f8g9h0i1j2k3",
    "postId": "65a1b2c3d4e5f6g7h8i9j0k1",
    "authorId": "usr_1a2b3c4d5e",
    "authorUsername": "juanperez",
    "content": "¡Excelente publicación! Me encantó mucho.",
    "createdAt": "2026-02-23T04:05:00.000Z"
  }
}
```

---

#### 1️⃣7️⃣ **Ver Comentarios de una Publicación**

```http
GET http://localhost:3000/api/v1/comments/post/65a1b2c3d4e5f6g7h8i9j0k1
Content-Type: application/json
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "65a3b4c5d6e7f8g9h0i1j2k3",
      "postId": "65a1b2c3d4e5f6g7h8i9j0k1",
      "authorId": "usr_1a2b3c4d5e",
      "authorUsername": "juanperez",
      "content": "¡Excelente publicación! Me encantó mucho.",
      "createdAt": "2026-02-23T04:05:00.000Z"
    }
  ]
}
```

---

#### 1️⃣8️⃣ **Editar Comentario**

```http
PUT http://localhost:3000/api/v1/comments/65a3b4c5d6e7f8g9h0i1j2k3
Authorization: Bearer {{authToken}}
Content-Type: application/json

{
  "content": "¡Excelente publicación actualizada! Me encantó mucho."
}
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "message": "Comentario actualizado exitosamente",
  "data": {
    "_id": "65a3b4c5d6e7f8g9h0i1j2k3",
    "postId": "65a1b2c3d4e5f6g7h8i9j0k1",
    "content": "¡Excelente publicación actualizada! Me encantó mucho."
  }
}
```

---

#### 1️⃣9️⃣ **Eliminar Comentario**

```http
DELETE http://localhost:3000/api/v1/comments/65a3b4c5d6e7f8g9h0i1j2k3
Authorization: Bearer {{authToken}}
```

**Respuesta (200 OK):**
```json
{
  "success": true,
  "message": "Comentario eliminado exitosamente"
}
```

---

## 📊 Tabla Rápida de Endpoints

| # | Operación | Método | URL | Token |
|---|-----------|--------|-----|-------|
| 1 | Registrar | `POST` | `/auth/register` | ❌ |
| 2 | Obtener Token Verificación | `POST` | `/auth/dev/get-verification-token` | ❌ |
| 3 | Verificar Email | `POST` | `/auth/verify-email` | ❌ |
| 4 | Login | `POST` | `/auth/login` | ❌ |
| 5 | Solicitar Reset Pass | `POST` | `/auth/forgot-password` | ❌ |
| 6 | Obtener Token Reset | `POST` | `/auth/dev/get-password-reset-token` | ❌ |
| 7 | Reset Pass | `POST` | `/auth/reset-password` | ❌ |
| 8 | Mi Perfil | `GET` | `/auth/profile` | ✅ |
| 9 | Actualizar Perfil | `PUT` | `/auth/profile` | ✅ |
| 10 | Cambiar Contraseña | `PUT` | `/auth/change-password` | ✅ |
| 11 | Crear Post | `POST` | `/posts` | ✅ |
| 12 | Ver todos Posts | `GET` | `/posts` | ❌ |
| 13 | Ver 1 Post | `GET` | `/posts/:postId` | ❌ |
| 14 | Editar Post | `PUT` | `/posts/:postId` | ✅* |
| 15 | Eliminar Post | `DELETE` | `/posts/:postId` | ✅* |
| 16 | Crear Comentario | `POST` | `/comments` | ✅ |
| 17 | Ver Comentarios | `GET` | `/comments/post/:postId` | ❌ |
| 18 | Editar Comentario | `PUT` | `/comments/:commentId` | ✅* |
| 19 | Eliminar Comentario | `DELETE` | `/comments/:commentId` | ✅* |

**✅** = Requiere Token JWT  
**❌** = No requiere Token  
**\*** = Solo si eres el autor

## 🚀 Instalación y Ejecución


# 1. Instalar dependencias
pnpm install

# 2. Levantar PostgreSQL en Docker
docker compose up -d

# 3. Crear archivo .env (copiar variables de .env.example)

# 4. Ejecutar servidor
pnpm dev


AUTENTICACIÓN

**Registrar Usuario**
POST http://localhost:3000/api/v1/auth/register

{
  "name": "Juan",
  "surname": "Pérez",
  "username": "juanperez",
  "email": "juan@example.com",
  "password": "Password123",
  "phone": "12345678"
}

**Verificar Email**
POST http://localhost:3000/api/v1/auth/verify-email

{
  "token": "PEGA_EL_TOKEN_DEL_EMAIL_AQUI"
}


**Login**
POST http://localhost:3000/api/v1/auth/login

{
  "emailOrUsername": "juan@example.com",
  "password": "Password123"
}


**Guarda el token en variable:** `{{authToken}}`
este token saldra cuando haga login


**Recuperar Contraseña**
POST http://localhost:3000/api/v1/auth/forgot-password

{ 
  "email": "juan@example.com"
}


**Reset Contraseña**
POST http://localhost:3000/api/v1/auth/reset-password

{
  "token": "TOKEN_DEL_EMAIL",
  "newPassword": "NuevaPassword456"
}


**Obtener Mi Perfil**
GET http://localhost:3000/api/v1/auth/profile
Authorization: Bearer {{authToken}}


---

#### 7️⃣ **Actualizar Perfil**
```
PUT http://localhost:3000/api/v1/auth/profile
Authorization: Bearer {{authToken}}
Content-Type: application/json

{
  "name": "Juan Carlos",
  "surname": "Pérez García",
  "username": "juancarlos",
  "phone": "98765432"
}
```

---

#### 8️⃣ **Cambiar Contraseña**
```
PUT http://localhost:3000/api/v1/auth/change-password
Authorization: Bearer {{authToken}}
Content-Type: application/json

{
  "currentPassword": "Password123",
  "newPassword": "NuevaPassword456"
}
```

---

### 📝 PUBLICACIONES (POSTS)

#### 9️⃣ **Crear Publicación**
```
POST http://localhost:3000/api/v1/posts
Authorization: Bearer {{authToken}}
Content-Type: application/json

{
  "title": "Mi primer viaje",
  "category": "Viajes",
  "content": "Acabo de regresar de un viaje increíble a las montañas. Las vistas fueron espectaculares."
}
```

---

#### 🔟 **Ver Todas las Publicaciones**
```
GET http://localhost:3000/api/v1/posts
Content-Type: application/json
```

---

#### 1️⃣1️⃣ **Ver Una Publicación por ID**
```
GET http://localhost:3000/api/v1/posts/{{postId}}
Content-Type: application/json
```

---

#### 1️⃣2️⃣ **Editar Publicación**
```
PUT http://localhost:3000/api/v1/posts/{{postId}}
Authorization: Bearer {{authToken}}
Content-Type: application/json

{
  "title": "Mi primer viaje - ACTUALIZADO",
  "category": "Aventuras",
  "content": "Contenido actualizado de la publicación..."
}
```

---

#### 1️⃣3️⃣ **Eliminar Publicación**
```
DELETE http://localhost:3000/api/v1/posts/{{postId}}
Authorization: Bearer {{authToken}}
```

---

### 💬 COMENTARIOS

#### 1️⃣4️⃣ **Crear Comentario**
```
POST http://localhost:3000/api/v1/comments
Authorization: Bearer {{authToken}}
Content-Type: application/json

{
  "postId": "{{postId}}",
  "content": "¡Excelente publicación! Me encantó mucho."
}
```

---

#### 1️⃣5️⃣ **Ver Comentarios de una Publicación**
```
GET http://localhost:3000/api/v1/comments/post/{{postId}}
Content-Type: application/json
```

---

#### 1️⃣6️⃣ **Editar Comentario**
```
PUT http://localhost:3000/api/v1/comments/{{commentId}}
Authorization: Bearer {{authToken}}
Content-Type: application/json

{
  "content": "Contenido actualizado del comentario..."
}
```

---

#### 1️⃣7️⃣ **Eliminar Comentario**
```
DELETE http://localhost:3000/api/v1/comments/{{commentId}}
Authorization: Bearer {{authToken}}
```

