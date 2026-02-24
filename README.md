Lab2 - Gestor de Opiniones
Descripción
---------------------------------------------------
API REST para la gestión de usuarios, publicaciones y comentarios.
---------------------------------------------------
Permite:
---------------------------------------------------
Registro y autenticación de usuarios
Verificación de email
Recuperación y cambio de contraseña
Crear, editar y eliminar publicaciones
Comentar publicaciones
Gestión de perfil de usuario
---------------------------------------------------
Tecnologías Utilizadas
---------------------------------------------------
Backend: Node.js + Express.js
Usuarios y autenticación: PostgreSQL + Sequelize
Publicaciones y comentarios: MongoDB + Mongoose
Autenticación: JWT
Gestor de dependencias: pnpm
Base de datos SQL en contenedor: Docker
---------------------------------------------------
Instalación y Ejecución
1️⃣ Clonar el repositorio
git clone <url-del-repo>
cd Lab2_Gestor_de_Opiniones
2️⃣ Instalar dependencias
pnpm install
3️⃣ Levantar PostgreSQL con Docker
docker compose up -d
4️⃣ Ejecutar servidor
pnpm run dev

---------------------------------------------------
Base URL
---------------------------------------------------
http://localhost:3000/api/v1
---------------------------------------------------


---------------------------------------------------
1️⃣ Registrar Usuario
---------------------------------------------------
POST /auth/register

Body:

{
  "name": "Juan",
  "surname": "Pérez",
  "username": "juanperez",
  "email": "juan@example.com",
  "password": "Password123",
  "phone": "12345678"
}

---------------------------------------------------
2️⃣ Verificar Email
---------------------------------------------------
POST /auth/verify-email
{
  "token": "TOKEN_DEL_EMAIL"
}

---------------------------------------------------
3️⃣ Login
---------------------------------------------------
POST /auth/login
{
  "emailOrUsername": "juan@example.com",
  "password": "Password123"
}

Guarda el token como variable en Postman:
{{authToken}}

---------------------------------------------------
4️⃣ Recuperar Contraseña
---------------------------------------------------
POST /auth/forgot-password
{
  "email": "juan@example.com"
}

---------------------------------------------------
5️⃣ Resetear Contraseña
---------------------------------------------------
POST /auth/reset-password
{
  "token": "TOKEN_DEL_EMAIL",
  "newPassword": "NuevaPassword456"
}

---------------------------------------------------
👤 PERFIL
---------------------------------------------------
6️⃣ Obtener Mi Perfil
---------------------------------------------------
GET /auth/profile
Authorization: Bearer {{authToken}}

---------------------------------------------------
7️⃣ Actualizar Perfil
---------------------------------------------------
PUT /auth/profile
Authorization: Bearer {{authToken}}

{
  "name": "Juan Carlos",
  "surname": "Pérez García",
  "username": "juancarlos",
  "phone": "98765432"
}

---------------------------------------------------
8️⃣ Cambiar Contraseña
---------------------------------------------------
PUT /auth/change-password
Authorization: Bearer {{authToken}}

{
  "currentPassword": "Password123",
  "newPassword": "NuevaPassword456"
}

---------------------------------------------------
📝 PUBLICACIONES (POSTS)
---------------------------------------------------
9️⃣ Crear Publicación
---------------------------------------------------
POST /posts
Authorization: Bearer {{authToken}}

{
  "title": "Mi primer viaje",
  "category": "Viajes",
  "content": "Contenido de la publicación..."
}

---------------------------------------------------
🔟 Ver Todas las Publicaciones
---------------------------------------------------
GET /posts

---------------------------------------------------
1️⃣1️⃣ Ver Publicación por ID
---------------------------------------------------
GET /posts/:postId

---------------------------------------------------
1️⃣2️⃣ Editar Publicación
---------------------------------------------------
PUT /posts/:postId
Authorization: Bearer {{authToken}}

{
  "title": "Nuevo titulo",
  "category": "QUE CATEGORIA SERA",
  "content": "Contenido de la publicación..."
}

---------------------------------------------------
1️⃣3️⃣ Eliminar Publicación
---------------------------------------------------
DELETE /posts/:postId
Authorization: Bearer {{authToken}}

---------------------------------------------------
💬 COMENTARIOS
---------------------------------------------------
1️⃣4️⃣ Crear Comentario
---------------------------------------------------
POST /comments
Authorization: Bearer {{authToken}}

{
  "postId": "postId",
  "content": "Excelente publicación"
}

---------------------------------------------------
1️⃣5️⃣ Ver Comentarios de un Post
---------------------------------------------------
GET /comments/post/:postId

---------------------------------------------------
1️⃣6️⃣ Editar Comentario
---------------------------------------------------
PUT /comments/:commentId
Authorization: Bearer {{authToken}}
{
  "postId": "postId",
  "content": "Excelente publicación"
}

---------------------------------------------------
1️⃣7️⃣ Eliminar Comentario
---------------------------------------------------
DELETE /comments/:commentId
Authorization: Bearer {{authToken}}

---------------------------------------------------