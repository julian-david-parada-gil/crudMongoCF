# 📮 Guía Completa: Pruebas en Postman - CRUD-Mongo API

**Última actualización:** 9 Marzo 2026  
**Versión API:** 2.0 (Con Soft Delete y Cascadas)  
**Estado:** ✅ Producción

---

## 📋 Tabla de Contenidos

1. [Iniciar los Servicios](#-iniciar-los-servicios)
2. [Instalación de Postman](#instalación-de-postman)
3. [Configuración Inicial](#configuración-inicial)
4. [Variables de Entorno](#variables-de-entorno)
5. [Autenticación (Login/Token)](#autenticación-logtoken)
6. [Pruebas por Módulo](#pruebas-por-módulo)
7. [Desactivación en Cascada](#desactivación-en-cascada)
8. [Casos de Error](#casos-de-error)
9. [Tips y Trucos](#tips-y-trucos)

---

## � Iniciar los Servicios

### Antes de empezar, necesitas tener 3 cosas corriendo:

1. **MongoDB** (Base de datos)
2. **Backend** (API en Node.js)
3. **Frontend** (React - Opcional, pero recomendado)

---

### Paso 1: Verificar MongoDB

**En Windows:**

#### Opción A: MongoDB Community (Instalado localmente)
Si ya tienes MongoDB instalado:
```bash
# MongoDB debería estar corriendo automáticamente en Windows
# Verifica que el servicio esté activo
mongod
```

Deberías ver algo como:
```
[initandlisten] waiting for connections on port 27017
```

#### Opción B: MongoDB Atlas (Nube)
Si usas MongoDB en la nube, la URL está en tu `.env`:
```
MONGODB_URI=mongodb+srv://usuario:contraseña@cluster.mongodb.net/crud-mongo
```

---

### Paso 2: Iniciar el Backend

**Terminal 1** - Abre una terminal PowerShell o CMD:

```bash
cd "tu-ruta\crud-mongo\backend"
npm start
```

**Deberías ver:**
```
✅ MongoDB Connected to crud-mongo
🚀 Server running on port 3000
```

✅ **Backend está listo en:** `http://localhost:3000`

---

### Paso 3: Iniciar el Frontend (RECOMENDADO)

**Terminal 2** - Abre una NUEVA terminal:

```bash
cd "tu-ruta\crud-mongo\frontend"
npm start
```

**Esto abrirá automáticamente:**
```
http://localhost:3001
```

**Verás la interfaz React del CRUD:**
- 📊 Dashboard con estadísticas
- 👥 Gestión de Usuarios
- 📦 Gestión de Productos
- 📂 Gestión de Categorías
- 🏷️ Gestión de Subcategorías

---

### 🎯 Estructura de Terminals

**Resultado ideal (3 terminals abiertas):**

```
Terminal 1 (MongoDB)
├─ mongod
└─ ✅ Listening on 27017

Terminal 2 (Backend)
├─ cd backend
├─ npm start
└─ ✅ Server running on port 3000

Terminal 3 (Frontend)
├─ cd frontend
├─ npm start
└─ ✅ Runs on http://localhost:3001
```

---

### ✅ Verificación Rápida

Abre tu navegador y ve a:
- **Frontend:** http://localhost:3001
- **API Direct:** http://localhost:3000/api/categories (para ver datos)

Si ves datos en JSON, todo está corriendo correctamente ✅

---

## �🔧 Instalación de Postman

### Opción 1: Instalación Desktop (Recomendado)
1. Ve a https://www.postman.com/downloads/
2. Descarga Postman para tu SO (Windows/Mac/Linux)
3. Ejecuta el instalador
4. Abre Postman y crea una cuenta (o usa sin cuenta)

### Opción 2: Web Version
1. Ve a https://web.postman.co/
2. Crea una cuenta con email
3. Accede directamente desde el navegador

---

## 🚀 Configuración Inicial

### Paso 1: Asegúrate que los servicios estén corriendo

**Backend:**
```bash
cd backend
npm start
```
Deberías ver: `🚀 Server running on port 3000`

**Frontend (en otra terminal):**
```bash
cd frontend
npm start
```
Se abrirá automáticamente en: `http://localhost:3001`

**Ambos deben estar ejecutándose** antes de continuar con Postman.

### Paso 2: Crear una Colección en Postman

1. Abre Postman
2. Haz clic en **"+ Create"** (esquina superior izquierda)
3. Selecciona **"Collection"**
4. Nombre: `CRUD-Mongo API`
5. Descripción: `Pruebas API para gestión de productos, categorías y usuarios`
6. Haz clic en **"Create"**

### Paso 3: Crear un Entorno (Environment)

1. En la parte superior derecha, busca el ícono de **engranaje** ⚙️
2. Haz clic en **"Environments"**
3. Haz clic en **"Create Environment"** / **"+"**
4. Nombre: `Development`
5. Agrega estas variables:

| Variable | Valor |
|----------|-------|
| `api_url` | `http://localhost:3000/api` |
| `token` | *(dejaremos vacío por ahora)* |
| `admin_user` | `admin` |
| `admin_pass` | `admin123` |
| `coord_user` | `coord` |
| `coord_pass` | `coord123` |

6. Haz clic en **"Save"**

**Ahora selecciona este entorno** en el dropdown superior derecho que dice "No environment"

---

### 💡 Nota: Alternativa - Usar el Frontend

Si prefieres, **puedes probar el API desde la interfaz gráfica del Frontend** en `http://localhost:3001`:

- ✅ No necesitas Postman para CRUD básico
- ✅ Interfaz amigable y visual
- ✅ Puedes crear, editar, eliminar usuarios, productos, categorías
- ✅ Ver estadísticas en vivo en el Dashboard

**Pero Postman es mejor para:**
- 📊 Testing automatizado
- 🔒 Probar permisos (con diferentes roles)
- 📋 Ver respuestas JSON detalladas
- 📚 Documentar la API
- ✅ Verificar headers y status codes
- 🔄 Ejecutar colecciones completas

**Usa ambos:** Frontend para desarrollo rápido, Postman para testing serio ✅

---

## 🔑 Variables de Entorno

Las variables en Postman se usan así:
```
{{variable_name}}
```

### Variables que usaremos:
- `{{api_url}}` - URL base del API
- `{{token}}` - Token JWT del login
- `{{categoryId}}` - ID de categoría creada
- `{{subcategoryId}}` - ID de subcategoría creada
- `{{productId}}` - ID de producto creado
- `{{userId}}` - ID de usuario creado

### Para guardar una variable desde respuesta:

1. En la pestaña **"Tests"** de la solicitud, agrega:
```javascript
var jsonData = pm.response.json();
pm.environment.set("token", jsonData.token);
pm.environment.set("categoryId", jsonData.data._id);
```

2. Haz clic en **"Send"** para ejecutar
3. El token se guardará automáticamente en `{{token}}`

---

## 🔐 Autenticación (Login/Token)

### Paso 1: Login - Obtener Token

**Método:** `POST`  
**URL:** `{{api_url}}/auth/signin`

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Tests (para guardar token automáticamente):**
```javascript
if (pm.response.code === 200) {
    var jsonData = pm.response.json();
    pm.environment.set("token", jsonData.token);
    console.log("✅ Token guardado: " + jsonData.token.substring(0, 20) + "...");
}
```

**Respuesta Esperada:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "username": "admin",
    "email": "admin@example.com",
    "role": "admin"
  }
}
```

---

### Registro de Nuevo Usuario (signup)

> ⚠️ **Solo admin puede registrar nuevos usuarios.** Requiere token de admin activo.

**Método:** `POST`  
**URL:** `{{api_url}}/auth/signup`

**Headers:**
```
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "username": "nuevo_coordinador",
  "email": "coord@example.com",
  "password": "pass123",
  "role": "coordinador"
}
```

> Roles válidos: `admin` | `coordinador` | `auxiliar`

**Respuesta exitosa:**
```json
{
  "message": "Usuario registrado exitosamente"
}
```

**Error si ya existe el usuario (400):**
```json
{
  "message": "Error: Username ya está en uso"
}
```

---

### Paso 2: Usar el Token en siguientes requests

En **Headers** de cualquier otro request, agrega:
```
Authorization: Bearer {{token}}
```

**O si prefieres el formato antiguo:**
```
x-access-token: {{token}}
```

---

## 📋 Pruebas por Módulo

### 🔐 Matriz de Permisos — Referencia Rápida

| Endpoint | Método | Auth | Roles permitidos |
|---|---|---|---|
| `/api/auth/signin` | POST | ❌ Público | — |
| `/api/auth/signup` | POST | ✅ JWT | admin |
| `/api/users` | GET | ✅ JWT | admin, coordinador, auxiliar (filtrado) |
| `/api/users` | POST | ✅ JWT | admin, coordinador |
| `/api/users/:id` | GET | ✅ JWT | admin, coordinador, auxiliar (propio) |
| `/api/users/:id` | PUT | ✅ JWT | admin, coordinador, auxiliar (propio) |
| `/api/users/:id` | DELETE | ✅ JWT | admin, coordinador |
| `/api/categories` | GET | ❌ Público | — |
| `/api/categories/:id` | GET | ❌ Público | — |
| `/api/categories` | POST | ✅ JWT | admin, coordinador |
| `/api/categories/:id` | PUT | ✅ JWT | admin, coordinador |
| `/api/categories/:id` | DELETE | ✅ JWT | **admin únicamente** |
| `/api/subcategories` | GET | ❌ Público | — |
| `/api/subcategories/:id` | GET | ❌ Público | — |
| `/api/subcategories` | POST | ✅ JWT | admin, coordinador |
| `/api/subcategories/:id` | PUT | ✅ JWT | admin, coordinador |
| `/api/subcategories/:id` | DELETE | ✅ JWT | **admin únicamente** |
| `/api/products` | GET | ✅ JWT | todos los autenticados |
| `/api/products/:id` | GET | ✅ JWT | todos los autenticados |
| `/api/products` | POST | ✅ JWT | admin, coordinador |
| `/api/products/:id` | PUT | ✅ JWT | admin, coordinador |
| `/api/products/:id` | DELETE | ✅ JWT | admin, coordinador |
| `/api/statistics` | GET | ✅ JWT | todos los autenticados |

> **Soft delete vs Hard delete:** Por defecto `DELETE` desactiva (`active: false`). Para eliminar permanentemente usar `?hardDelete=true`.

---

### 1️⃣ USUARIOS

> **Control de acceso:**
> - admin → ve todos los usuarios
> - coordinador → ve todos excepto admins
> - auxiliar → solo se ve a sí mismo

#### GET - Listar Todos los Usuarios

```
GET {{api_url}}/users
```

**Headers:**
```
Authorization: Bearer {{token}}
```

**Query params opcionales:**
```
?includeInactive=true   → incluye usuarios desactivados
```

**Respuesta:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "username": "admin",
      "email": "admin@example.com",
      "role": "admin",
      "active": true,
      "createdAt": "2025-02-01T10:00:00.000Z"
    }
  ]
}
```

#### POST - Crear Usuario

```
POST {{api_url}}/users
```

**Headers:**
```
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body:**
```json
{
  "username": "nuevo_user",
  "email": "nuevo@example.com",
  "password": "pass123",
  "role": "auxiliar"
}
```

**Tests:**
```javascript
if (pm.response.code === 201) {
    var jsonData = pm.response.json();
    pm.environment.set("userId", jsonData.user.id);
    console.log("✅ Usuario creado: " + jsonData.user.username);
}
```

#### GET - Obtener Usuario por ID

```
GET {{api_url}}/users/{{userId}}
```

**Headers:**
```
Authorization: Bearer {{token}}
```

#### PUT - Actualizar Usuario

```
PUT {{api_url}}/users/{{userId}}
```

**Headers:**
```
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body:**
```json
{
  "email": "actualizado@example.com"
}
```

#### DELETE - Desactivar Usuario (Admin/Coordinador)

```
DELETE {{api_url}}/users/{{userId}}
```

**Headers:**
```
Authorization: Bearer {{token}}
```

**Hard delete (eliminar permanentemente):**
```
DELETE {{api_url}}/users/{{userId}}?hardDelete=true
```

**Respuesta soft delete:**
```json
{
  "success": true,
  "message": "Usuario desactivado exitosamente",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "username": "nuevo_user",
    "active": false
  }
}
```

---

### 2️⃣ CATEGORÍAS

> **Control de acceso:**
> - GET: público, no requiere token
> - POST / PUT: admin, coordinador
> - DELETE: admin ÚNICAMENTE

#### GET - Listar Categorías

```
GET {{api_url}}/categories
```

**Sin headers requerido (endpoint público)**

**Query params opcionales:**
```
?includeInactive=true   → incluye categorías desactivadas
```

#### POST - Crear Categoría

```
POST {{api_url}}/categories
```

**Headers:**
```
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body:**
```json
{
  "name": "Electrónica Premium",
  "description": "Dispositivos electrónicos de alta gama"
}
```

**Tests:**
```javascript
if (pm.response.code === 201) {
    var jsonData = pm.response.json();
    pm.environment.set("categoryId", jsonData.data._id);
}
```

#### GET - Obtener Categoría por ID

```
GET {{api_url}}/categories/{{categoryId}}
```

#### PUT - Actualizar Categoría

```
PUT {{api_url}}/categories/{{categoryId}}
```

**Body:**
```json
{
  "description": "Dispositivos electrónicos actualizados"
}
```

#### DELETE - Desactivar Categoría (Admin único — Con Cascada)

```
DELETE {{api_url}}/categories/{{categoryId}}
```

**Headers:**
```
Authorization: Bearer {{token}}
```

**Hard delete (elimina categoría + subcats + productos permanentemente):**
```
DELETE {{api_url}}/categories/{{categoryId}}?hardDelete=true
```

**Respuesta soft delete (Con Cascada):**
```json
{
  "success": true,
  "message": "Categoría desactivada exitosamente (y sus subcategorías y productos asociados)",
  "data": {
    "category": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "Electrónica Premium",
      "active": false
    },
    "subcategoriesDeactivated": 3,
    "productsDeactivated": 12
  }
}
```

---

### 3️⃣ SUBCATEGORÍAS

> **Control de acceso:**
> - GET: público, no requiere token
> - POST / PUT: admin, coordinador
> - DELETE: admin ÚNICAMENTE

#### GET - Listar Subcategorías

```
GET {{api_url}}/subcategories
```

**Sin headers requerido (endpoint público)**

**Query params opcionales:**
```
?includeInactive=true   → incluye subcategorías desactivadas
```

#### POST - Crear Subcategoría

```
POST {{api_url}}/subcategories
```

**Headers:**
```
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body:**
```json
{
  "name": "Smartphones Premium",
  "description": "Teléfonos inteligentes de última generación",
  "category": "{{categoryId}}"
}
```

**Tests:**
```javascript
if (pm.response.code === 201) {
    var jsonData = pm.response.json();
    pm.environment.set("subcategoryId", jsonData.data._id);
}
```

#### DELETE - Desactivar Subcategoría (Admin único — Con Cascada a Productos)

```
DELETE {{api_url}}/subcategories/{{subcategoryId}}
```

**Headers:**
```
Authorization: Bearer {{token}}
```

**Hard delete (elimina subcategoría + sus productos permanentemente):**
```
DELETE {{api_url}}/subcategories/{{subcategoryId}}?hardDelete=true
```

**Respuesta soft delete:**
```json
{
  "success": true,
  "message": "Subcategoría desactivada exitosamente (y sus productos asociados)",
  "data": {
    "subcategory": {
      "_id": "507f1f77bcf86cd799439013",
      "active": false
    },
    "productsDeactivated": 5
  }
}
```

---

### 4️⃣ PRODUCTOS

> **Control de acceso:**
> - Todos los endpoints requieren JWT
> - GET: todos los roles autenticados
> - POST / PUT / DELETE: admin, coordinador
> - auxiliar: solo lectura

#### GET - Listar Productos

```
GET {{api_url}}/products
```

**Headers:**
```
Authorization: Bearer {{token}}
```

**Query params opcionales:**
```
?category=<id>          → filtrar por categoría
?subcategory=<id>       → filtrar por subcategoría
?includeInactive=true   → incluir productos desactivados
```

#### POST - Crear Producto

```
POST {{api_url}}/products
```

**Headers:**
```
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body:**
```json
{
  "name": "iPhone 15 Pro",
  "description": "Smartphone flagship de Apple",
  "price": 1299.99,
  "stock": 50,
  "category": "{{categoryId}}",
  "subcategory": "{{subcategoryId}}"
}
```

**Tests:**
```javascript
if (pm.response.code === 201) {
    var jsonData = pm.response.json();
    pm.environment.set("productId", jsonData.data._id);
}
```

#### GET - Obtener Producto por ID

```
GET {{api_url}}/products/{{productId}}
```

**Headers:**
```
Authorization: Bearer {{token}}
```

#### PUT - Actualizar Producto

```
PUT {{api_url}}/products/{{productId}}
```

**Headers:**
```
Authorization: Bearer {{token}}
Content-Type: application/json
```

**Body:**
```json
{
  "price": 1199.99,
  "stock": 45
}
```

#### DELETE - Desactivar Producto (Admin/Coordinador)

```
DELETE {{api_url}}/products/{{productId}}
```

**Headers:**
```
Authorization: Bearer {{token}}
```

**Hard delete (elimina permanentemente):**
```
DELETE {{api_url}}/products/{{productId}}?hardDelete=true
```

---

### 5️⃣ ESTADÍSTICAS

#### GET - Obtener Estadísticas

```
GET {{api_url}}/statistics
```

**Headers:**
```
Authorization: Bearer {{token}}
```

**Respuesta:**
```json
{
  "success": true,
  "totalProducts": 9,
  "totalCategories": 5,
  "totalSubcategories": 7,
  "totalUsers": 8
}
```

---

## 🎯 Desactivación en Cascada (Demostración Completa)

### Escenario: Desactivar una Categoría completa

#### Paso 1: Crear una Categoría
```
POST {{api_url}}/categories
```
Body:
```json
{
  "name": "Demo Cascada",
  "description": "Categoría de demostración"
}
```
→ Guarda el ID en `{{categoryId}}`

#### Paso 2: Crear una Subcategoría
```
POST {{api_url}}/subcategories
```
Body:
```json
{
  "name": "Demo Subcat",
  "description": "Subcategoría de demostración",
  "category": "{{categoryId}}"
}
```
→ Guarda el ID en `{{subcategoryId}}`

#### Paso 3: Crear un Producto
```
POST {{api_url}}/products
```
Body:
```json
{
  "name": "Demo Product",
  "description": "Producto de demostración",
  "price": 99.99,
  "stock": 10,
  "category": "{{categoryId}}",
  "subcategory": "{{subcategoryId}}"
}
```

#### Paso 4: Verificar que existen
```
GET {{api_url}}/categories/{{categoryId}}
GET {{api_url}}/subcategories/{{subcategoryId}}
GET {{api_url}}/products
```

**Verifica que los 3 tengan `"active": true`**

#### Paso 5: DESACTIVAR LA CATEGORÍA
```
DELETE {{api_url}}/categories/{{categoryId}}
```

**Respuesta esperada:**
```json
{
  "success": true,
  "message": "Categoría desactivada exitosamente (y sus subcategorías y productos asociados)",
  "data": {
    "category": {
      "active": false
    },
    "subcategoriesDeactivated": 1,
    "productsDeactivated": 1
  }
}
```

#### Paso 6: Verificar que TODO está desactivado
```
GET {{api_url}}/categories/{{categoryId}}
```
→ Debe mostrar `"active": false`

```
GET {{api_url}}/subcategories/{{subcategoryId}}
```
→ Debe mostrar `"active": false`

```
GET {{api_url}}/products/{{productId}}
```
→ Debe mostrar `"active": false`

✅ **¡La cascada funcionó correctamente!**

---

## ❌ Casos de Error

### Error 401: Token Inválido o Expirado

**Síntoma:** Recibes 401 en cualquier request
```json
{
  "success": false,
  "message": "Token inválido o expirado"
}
```

**Solución:**
1. Ve a `POST {{api_url}}/auth/signin`
2. Login nuevamente con admin
3. Copia el nuevo token

### Error 403: Permisos Insuficientes

**Síntoma:** Recibes 403
```json
{
  "message": "Permisos insuficientes. Se requiere: admin"
}
```

**Solución:**
- Asegúrate de usar una cuenta con permisos suficientes
- Admin: Puede hacer TODO
- Coordinador: Puede CREATE, UPDATE, DELETE (usuarios/productos)
- Auxiliar: Solo puede leer y editar su perfil

### Error 404: Recurso No Encontrado

**Síntoma:**
```json
{
  "success": false,
  "message": "Categoría no encontrada"
}
```

**Solución:**
- Verifica que el ID sea correcto
- Verifica que el recurso no haya sido desactivado

### Error 400: Validación Fallida

**Síntoma:**
```json
{
  "success": false,
  "message": "El nombre es obligatorio"
}
```

**Solución:**
- Revisa que todos los campos requeridos estén presentes
- Verifica los tipos de datos (string, number, etc.)

---

## 💡 Tips y Trucos

### 1. Importar colección desde JSON

Si alguien comparte una colección:
1. Haz clic en **"Import"** (arriba a la izquierda)
2. Selecciona el archivo JSON
3. La colección se importará con todos los requests

### 2. Pre-request Script (Validación antes de enviar)

En la pestaña **"Pre-request Script"** puedes validar datos:
```javascript
// Verificar que el token existe
if (!pm.environment.get("token")) {
    console.log("⚠️ ADVERTENCIA: No hay token. Ejecuta login primero");
    throw new Error("Token no encontrado");
}
```

### 3. Tests Automáticos (Post-request)

En la pestaña **"Tests"**:
```javascript
// Verificar status code
pm.test("Status code es 200", function() {
    pm.response.to.have.status(200);
});

// Verificar que existe un campo
pm.test("Response contiene 'data'", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property('data');
});

// Verificar valores específicos
pm.test("Success es true", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.equal(true);
});
```

### 4. Usar Variables en Body

```json
{
  "category": "{{categoryId}}",
  "price": {{dynamic_price}},
  "active": true
}
```

### 5. Crear Colecciones de Tests Organizadas

```
CRUD-Mongo API
├─ 1. Autenticación
│  ├─ POST Login
│  └─ POST Login Fallido
├─ 2. Usuarios
│  ├─ GET Listar
│  ├─ POST Crear
│  ├─ GET por ID
│  ├─ PUT Actualizar
│  └─ DELETE Desactivar
├─ 3. Categorías
│  ├─ GET Listar
│  ├─ POST Crear
│  ├─ GET por ID
│  ├─ PUT Actualizar
│  └─ DELETE Desactivar (Cascada)
├─ 4. Subcategorías
├─ 5. Productos
└─ 6. Estadísticas
```

### 6. Ejecutar Colección Completa

1. Haz clic derecho en la colección
2. Selecciona **"Run Collection"**
3. Haz clic en **"Run CRUD-Mongo API"**
4. Se ejecutarán todos los requests en orden

### 7. Documentación Automática

1. En la colección, haz clic en **"..."**
2. Selecciona **"View Documentation"**
3. Se genera documentación HTML automática

---

## 🔍 Verificación Completa

### Checklist final antes de liberar a producción:

- [ ] ✅ Login con admin funciona
- [ ] ✅ Login con coordinador funciona
- [ ] ✅ CRUD de usuarios completo
- [ ] ✅ CRUD de categorías completo
- [ ] ✅ CRUD de subcategorías completo
- [ ] ✅ CRUD de productos completo
- [ ] ✅ Estadísticas accesibles
- [ ] ✅ Cascada: Categoría → Subcategorías + Productos
- [ ] ✅ Cascada: Subcategoría → Productos
- [ ] ✅ Permisos: Admin puede hacer todo
- [ ] ✅ Permisos: Coordinador puede crear/actualizar/desactivar
- [ ] ✅ Permisos: Auxiliar solo lectura + perfil propio
- [ ] ✅ Error 401 en token expirado
- [ ] ✅ Error 403 en permisos insuficientes
- [ ] ✅ Error 404 en recurso no encontrado

---

## �️ Alternativa: Probar desde el Frontend (React)

Si en lugar de Postman prefieres una interfaz gráfica, puedes usar el **Frontend React** que ya está corriendo en `http://localhost:3001`:

### Acceso al Frontend

1. Abre tu navegador
2. Ve a: **http://localhost:3001**
3. Inicia sesión con las credenciales:
   - **Username:** `admin`
   - **Password:** `admin123`

### Funcionalidades del Frontend

```
Dashboard (http://localhost:3001)
├─ 📊 Estadísticas en vivo
│  ├─ Total de usuarios
│  ├─ Total de productos
│  ├─ Total de categorías
│  └─ Total de subcategorías
│
├─ 👥 Usuarios
│  ├─ Listar todos
│  ├─ Crear nuevo
│  ├─ Editar
│  └─ Desactivar
│
├─ 📦 Productos
│  ├─ Listar todos
│  ├─ Crear nuevo
│  ├─ Editar
│  └─ Desactivar
│
├─ 📂 Categorías
│  ├─ Listar todas
│  ├─ Crear nueva
│  ├─ Editar
│  └─ Desactivar (con cascada)
│
└─ 🏷️ Subcategorías
   ├─ Listar todas
   ├─ Crear nueva
   ├─ Editar
   └─ Desactivar (con cascada a productos)
```

### Usuarios de Prueba en Frontend

```
👤 Admin (Acceso Total)
   Username: admin
   Password: admin123

👤 Coordinador (CRUD sin eliminar categorías)
   Username: coord
   Password: coord123

👤 Auxiliar (Solo lectura)
   Username: auxiliar_user
   Password: pass123
```

### Ventajas del Frontend vs Postman

| Característica | Frontend | Postman |
|---|---|---|
| Interfaz gráfica | ✅ Amigable | ⚠️ Técnica |
| CRUD básico | ✅ Rápido | ✅ Completo |
| Testing automático | ❌ No | ✅ Sí |
| Ver JSON responses | ⚠️ Limitado | ✅ Detallado |
| Documentación API | ❌ No | ✅ Sí |
| Permisos por rol | ✅ Funciona | ✅ Verificable |
| Cascadas visuales | ✅ En vivo | ✅ JSON responses |

---

## 📞 Soporte

Si tienes problemas:

1. Verifica que el backend esté corriendo: `npm start`
2. Verifica que el frontend esté corriendo: `npm start` (en carpeta `frontend`)
3. Verifica que MongoDB esté conectado
4. Revisa los logs en la terminal del backend
5. Intenta hacer login nuevamente
6. **En Postman:** Usa Postman Console (View → Show Postman Console) para ver errores
7. **En Frontend:** Abre DevTools (F12) → Console para ver errores

---

## 🎓 Resumen de Flujo Completo

```bash
# Terminal 1: Backend
cd backend
npm start
# Output: ✅ Server running on port 3000

# Terminal 2: Frontend
cd frontend
npm start
# Output: Se abre http://localhost:3001 automáticamente

# Terminal 3: Tests (Opcional)
cd backend
node test.js
# Output: 23/23 tests passing ✅
```

**Ahora tienes:**
- ✅ Backend API en `http://localhost:3000`
- ✅ Frontend Web en `http://localhost:3001`
- ✅ Postman para testing avanzado
- ✅ Test.js para validación automática

---

**¡Estás listo para desarrollar y probar!** 🚀🎉
