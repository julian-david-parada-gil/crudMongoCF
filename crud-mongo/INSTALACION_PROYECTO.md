# 📦 Guía de Instalación - CRUD MongoDB

Esta guía te permitirá replicar y ejecutar el proyecto completo en tu máquina.

---

## ⚡ QUICK START (Instalación Rápida)

Si ya tienes Node.js y MongoDB instalados, ejecuta estos comandos:

```bash
# 1. Clonar o descargar el proyecto
cd crud-mongo

# 2. BACKEND - Instalar y ejecutar
cd backend
npm install express@5.1.0 mongoose@8.15.1 bcryptjs@2.4.3 jsonwebtoken@9.0.2 cors@3.0.0 dotenv@16.4.7
npm install --save-dev nodemon@3.1.9
node seedUsers.js
node seedData.js
npm start

# 3. FRONTEND - Abrir nueva terminal y ejecutar
cd ../app
npm install react@18.3.1 react-dom@18.3.1 react-scripts@5.0.1 bootstrap@5.3.3 xlsx@0.18.5 exceljs@4.4.0 jspdf@2.5.2
npm start
```

**Acceder:** http://localhost:3001  
**Credenciales:** `admin` / `admin123`

---

## � ÍNDICE

1. [Requisitos Previos](#-requisitos-previos)
2. [Instalación del Backend](#%EF%B8%8F-1-instalación-del-backend)
3. [Instalación del Frontend](#-2-instalación-del-frontend)
4. [Configuración del Proyecto](#%EF%B8%8F-3-configuración-del-proyecto)
5. [Ejecutar el Proyecto](#-4-ejecutar-el-proyecto)
6. [Credenciales de Acceso](#-5-credenciales-de-acceso)
7. [Probar la API](#-6-probar-la-api-opcional)
8. [Estructura del Proyecto](#-7-estructura-del-proyecto)
9. [Solución de Problemas](#-8-solución-de-problemas-comunes)
10. [Funcionalidades del Sistema](#-9-funcionalidades-del-sistema)
11. [Comandos Útiles para Desarrollo](#%EF%B8%8F-comandos-útiles-para-desarrollo)
12. [Scripts NPM Personalizados](#-scripts-npm-personalizados)
13. [Soporte](#-11-soporte)
14. [Recursos Adicionales](#-10-recursos-adicionales)
15. [Checklist de Instalación](#-checklist-de-instalación)
16. [Ejemplo Completo: Instalación desde Cero](#-ejemplo-completo-instalación-desde-cero)

---

## �📋 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** v18 o superior → [Descargar](https://nodejs.org/)
- **MongoDB** v6 o superior → [Descargar](https://www.mongodb.com/try/download/community)
- **Git** (opcional) → [Descargar](https://git-scm.com/)
- **Editor de código** (VS Code recomendado)

### Verificar instalaciones:

```bash
node --version    # Debe mostrar v18.x.x o superior
npm --version     # Debe mostrar 9.x.x o superior
mongo --version   # Debe mostrar v6.x.x o superior
```

---

## 🗄️ 1. INSTALACIÓN DEL BACKEND

### 1.1. Navegar a la carpeta del backend

```bash
cd backend
```

### 1.2. Instalar dependencias principales

```bash
# Este comando instala todas las librerías que el servidor necesita para funcionar
npm install express@5.1.0 mongoose@8.15.1 bcryptjs@2.4.3 jsonwebtoken@9.0.2 cors@3.0.0 dotenv@16.4.7
```

### 1.3. Instalar dependencias de desarrollo

```bash
# Esta librería solo se usa en desarrollo, reinicia el servidor automáticamente cuando cambias código
npm install --save-dev nodemon@3.1.9
```

**📦 Dependencias instaladas y su función:**
- **express** (^5.1.0) - Framework web que maneja las rutas HTTP (GET, POST, PUT, DELETE) del servidor
- **mongoose** (^8.15.1) - Conecta Node.js con MongoDB y permite crear modelos de datos (como clases para la BD)
- **bcryptjs** (^2.4.3) - Encripta las contraseñas de los usuarios para que nadie pueda verlas en texto plano
- **jsonwebtoken** (^9.0.2) - Crea tokens JWT para autenticar usuarios (como un carnet digital que verifica quién eres)
- **cors** (^3.0.0) - Permite que el frontend (puerto 3001) se comunique con el backend (puerto 3000) sin problemas de seguridad
- **dotenv** (^16.4.7) - Lee archivos .env para guardar configuraciones secretas (como contraseñas de BD)
- **nodemon** (^3.1.9) - Reinicia el servidor automáticamente cuando guardas cambios en el código (solo para desarrollo)

### 1.3. Configurar la base de datos

#### Opción A: Usar MongoDB local

**Windows:**
```bash
# Iniciar servicio MongoDB
net start MongoDB
```

**Linux/Mac:**
```bash
# Iniciar servicio MongoDB
sudo systemctl start mongod

# Verificar estado
sudo systemctl status mongod
```

El archivo `config.js` usa por defecto:
```
mongodb://localhost:27017/crud-mongo
```

#### Opción B: Usar MongoDB Atlas (Cloud)

1. Crea una cuenta gratuita en [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Crea un cluster gratuito
3. Obtén tu connection string
4. Modifica `backend/config.js`:
   ```javascript
   module.exports = {
     mongoURI: 'mongodb+srv://usuario:password@cluster.mongodb.net/crud-mongo'
   };
   ```

### 1.4. Poblar la base de datos con datos de prueba (opcional)

```bash
# seedUsers.js crea 3 usuarios de prueba con contraseñas encriptadas
# Úsalos para hacer login sin tener que registrarte manualmente
node seedUsers.js

# seedData.js crea datos de ejemplo (categorías, subcategorías y productos)
# Útil para ver cómo funciona el sistema sin tener que crear todo a mano
node seedData.js
```

**🎯 Esto creará automáticamente:**
- **3 usuarios** con roles diferentes:
  - `admin` (puede hacer todo: crear, editar, eliminar permanentemente)
  - `coord` (puede crear y editar, solo desactivar temporalmente)
  - `auxiliar_user` (solo puede ver, no puede modificar nada)
- **10 categorías** de ejemplo (Electrónica, Ropa, Alimentos, etc.)
- **20 subcategorías** vinculadas a las categorías
- **50 productos** con relaciones completas (stock, precios, categorías asignadas)

### 1.5. Verificar instalación del backend

```bash
# test.js ejecuta 23 pruebas automáticas que verifican que todo funciona correctamente:
# - Login y registro de usuarios
# - Crear, leer, actualizar y eliminar categorías, subcategorías, productos y usuarios
# - Soft delete (desactivar temporalmente) y hard delete (eliminar permanentemente)
# - Verificación de permisos por rol (admin, coordinador, auxiliar)
node test.js
```

**Resultado esperado:** **✅ 23/23 tests pasando** (significa que la API funciona al 100%)

---

## 🎨 2. INSTALACIÓN DEL FRONTEND

### 2.1. Navegar a la carpeta del frontend

```bash
cd ../app
```

Si estás en la raíz del proyecto:
```bash
cd app
```

### 2.2. Instalar React y dependencias base

```bash
# React es el framework que permite crear la interfaz visual de la aplicación web
npm install react@18.3.1 react-dom@18.3.1 react-scripts@5.0.1
```

### 2.3. Instalar Bootstrap para estilos

```bash
# Bootstrap es un framework CSS que da estilos bonitos y profesionales (botones, tablas, formularios)
npm install bootstrap@5.3.3
```

### 2.4. Instalar librerías para exportación de reportes

```bash
# Estas librerías permiten exportar datos a Excel y PDF desde la aplicación web
# xlsx: exportación básica a Excel
# exceljs: exportación profesional con colores, anchos de columna y formato
# jspdf: generación de documentos PDF con diseño personalizado
npm install xlsx@0.18.5 exceljs@4.4.0 jspdf@2.5.2
```

### 2.5. Instalar dependencias de testing (opcional)

```bash
npm install --save-dev @testing-library/react@13.4.0 @testing-library/jest-dom@5.17.0 @testing-library/user-event@13.5.0
```

**📦 Dependencias instaladas y su función:**
- **react** (^18.3.1) - Framework de JavaScript para crear interfaces de usuario interactivas (el cerebro de la aplicación)
- **react-dom** (^18.3.1) - Renderiza componentes React en el navegador (convierte código React en HTML)
- **react-scripts** (5.0.1) - Scripts que configuran webpack, babel y todo lo necesario sin tener que hacerlo manualmente
- **bootstrap** (^5.3.3) - Framework CSS con estilos predefinidos (botones, tablas, formularios, menús laterales)
- **xlsx** (^0.18.5) - Exportación básica a Excel, convierte arrays de JavaScript en archivos .xlsx
- **exceljs** (^4.4.0) - Exportación profesional a Excel con formato avanzado (colores, bordes, anchos, fórmulas)
- **jspdf** (^2.5.2) - Genera archivos PDF desde JavaScript con diseño personalizado (logos, tablas, textos)

### 2.6. Alternativa: Instalación rápida (todo junto)

```bash
npm install react@18.3.1 react-dom@18.3.1 react-scripts@5.0.1 bootstrap@5.3.3 xlsx@0.18.5 exceljs@4.4.0 jspdf@2.5.2
```

---

## ⚙️ 3. CONFIGURACIÓN DEL PROYECTO

### 3.1. Backend - Variables de entorno (opcional)

Crea un archivo `.env` en la carpeta `backend/` si deseas personalizar:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/crud-mongo
JWT_SECRET=tu_clave_secreta_super_segura_aqui
JWT_EXPIRES_IN=24h
```

### 3.2. Frontend - Configuración de API

El frontend está configurado para conectarse a `http://localhost:3000/api` por defecto.

Si necesitas cambiar la URL del backend, edita los archivos en `app/src/controllers/`:
- `authController.js`
- `categoryController.js`
- `productController.js`
- `subcategoryController.js`
- `userController.js`

Busca y reemplaza: `http://localhost:3000/api`

---

## 🚀 4. EJECUTAR EL PROYECTO

### 4.1. Iniciar el Backend

**Terminal 1 - Backend:**

```bash
# Navegar al backend
cd backend

# Iniciar servidor
npm start
```

El servidor estará disponible en: **http://localhost:3000**

**Para desarrollo con recarga automática (RECOMENDADO):**
```bash
# npm run dev usa nodemon, que reinicia el servidor cada vez que guardas cambios
# Útil para no tener que parar y reiniciar manualmente cada vez que editas código
npm run dev
```

**Deberías ver en consola:**
```
🚀 Servidor corriendo en http://localhost:3000  ← URL donde responde la API
✅ MongoDB conectado exitosamente              ← La base de datos está lista
```

**💡 ¿Qué hace cada puerto?**
- **Puerto 3000** = Backend (API REST que procesa datos)
- **Puerto 3001** = Frontend (Interfaz visual en React)

---

### 4.2. Iniciar el Frontend

**Terminal 2 - Frontend (nueva terminal):**

```bash
# Navegar al frontend
cd app

# Iniciar aplicación React
npm start
```

La aplicación se abrirá automáticamente en: **http://localhost:3001**

Si no se abre automáticamente, ve manualmente a: `http://localhost:3001`

**💡 ¿Qué está pasando aquí?**
- React compila tu código y lo sirve en el navegador
- Cada vez que guardas un archivo .js o .jsx, la página se recarga automáticamente (Hot Reload)
- El frontend hace peticiones HTTP al backend (puerto 3000) para obtener y enviar datos

---

### 4.3. Resumen de comandos completos

**Instalación desde cero:**

```bash
# 1. BACKEND
cd backend
npm install express@5.1.0 mongoose@8.15.1 bcryptjs@2.4.3 jsonwebtoken@9.0.2 cors@3.0.0 dotenv@16.4.7
npm install --save-dev nodemon@3.1.9
node seedUsers.js
node seedData.js
npm start

# 2. FRONTEND (nueva terminal)
cd app
npm install react@18.3.1 react-dom@18.3.1 react-scripts@5.0.1 bootstrap@5.3.3 xlsx@0.18.5 exceljs@4.4.0 jspdf@2.5.2
npm start
```

---

## 👥 5. CREDENCIALES DE ACCESO

Si ejecutaste `seedUsers.js`, tendrás estos usuarios de prueba:

| Usuario | Contraseña | Rol | Permisos |
|---------|------------|-----|----------|
| `admin` | `admin123` | Admin | CRUD completo + eliminar permanentemente (hard delete) |
| `coord` | `coord123` | Coordinador | CRUD completo pero solo puede desactivar (soft delete) |
| `auxiliar_user` | `pass123` | Auxiliar | Solo puede VER datos, no puede modificar ni eliminar nada |

**💡 ¿Qué es soft delete vs hard delete?**
- **Soft delete** = Desactivar temporalmente (cambia `activo: false` pero el dato sigue en la BD)
- **Hard delete** = Eliminar permanentemente de la base de datos (no se puede recuperar)

---

## 🧪 6. PROBAR LA API (Opcional)

### Usando el script de pruebas automatizado:

```bash
cd backend
# Este script hace peticiones HTTP automáticas a la API para verificar que todo funciona
node test.js
```

**✅ Esto ejecutará 23 tests automáticos que verifican:**
- ✅ Autenticación: login con credenciales correctas e incorrectas, registro de nuevos usuarios
- ✅ CRUD de categorías: crear, leer, actualizar, desactivar y eliminar categorías
- ✅ CRUD de subcategorías: validar relaciones con categorías
- ✅ CRUD de productos: validar relaciones con categorías y subcategorías
- ✅ CRUD de usuarios: solo admins pueden crear/editar usuarios
- ✅ Soft delete y cascadas: al desactivar una categoría, se desactivan sus subcategorías y productos
- ✅ Hard delete: eliminación permanente (solo admins)
- ✅ Role-based access control: verificar que cada rol tenga los permisos correctos

### Usando Postman:

Importa las colecciones ubicadas en `backend/postman.md` y sigue la guía.

---

## 📊 7. ESTRUCTURA DEL PROYECTO

```
crud-mongo/
│
├── backend/                    # Servidor Node.js + Express (API REST)
│   ├── config/                # Configuraciones (conexión BD, JWT, etc.)
│   ├── controllers/           # Lógica de negocio (funciones que procesan peticiones HTTP)
│   ├── middlewares/           # Funciones intermedias (autenticación, validaciones, verificación de roles)
│   ├── models/                # Modelos de Mongoose (esquemas de BD: Usuario, Producto, etc.)
│   ├── routes/                # Rutas de la API (definen las URLs y qué controller ejecutar)
│   ├── utils/                 # Utilidades (validaciones auxiliares)
│   ├── config.js              # Configuración principal (URL de MongoDB)
│   ├── database.js            # Función que conecta a MongoDB
│   ├── server.js              # Punto de entrada del servidor (inicia Express)
│   ├── seedUsers.js           # Script para crear usuarios de prueba
│   ├── seedData.js            # Script para crear categorías, subcategorías y productos de ejemplo
│   ├── test.js                # Suite de tests automatizados (23 pruebas)
│   └── package.json           # Lista de dependencias del backend
│
├── app/                        # Cliente React (Interfaz visual)
│   ├── public/                # Archivos estáticos (index.html, favicon, manifest)
│   ├── src/
│   │   ├── controllers/       # Funciones que hacen peticiones HTTP al backend (fetch/axios)
│   │   ├── models/            # Modelos del frontend (clases que representan datos)
│   │   ├── utils/             # Utilidades (manejo de tokens JWT, exportación de reportes)
│   │   ├── views/             # Componentes React (páginas: Login, ProductList, etc.)
│   │   ├── styles/            # Archivos CSS personalizados
│   │   ├── App.js             # Componente principal de React (enrutador principal)
│   │   └── index.js           # Punto de entrada de React (renderiza App.js)
│   └── package.json           # Lista de dependencias del frontend
│
└── INSTALACION_PROYECTO.md    # Este archivo (guía de instalación)
```

**💡 Flujo de una petición HTTP:**
1. Usuario hace clic en "Ver productos" en el frontend
2. `controllers/productController.js` (frontend) hace una petición `GET` a `http://localhost:3000/api/products`
3. `routes/productRoutes.js` (backend) recibe la petición y la envía al controller
4. `controllers/productController.js` (backend) consulta MongoDB usando el modelo `Product`
5. Devuelve los datos en formato JSON al frontend
6. Frontend muestra los productos en una tabla

---

## 🔧 8. SOLUCIÓN DE PROBLEMAS COMUNES

### ❌ Error: "Cannot connect to MongoDB"

**Windows:**
```bash
# Iniciar MongoDB
net start MongoDB

# Verificar estado
sc query MongoDB
```

**Linux/Mac:**
```bash
# Iniciar MongoDB
sudo systemctl start mongod

# Verificar estado
sudo systemctl status mongod

# Reiniciar si es necesario
sudo systemctl restart mongod
```

**Verificar conexión:**
```bash
# Abrir shell de MongoDB
mongo

# O con mongosh (versión nueva)
mongosh
```

---

### ❌ Error: "Port 3000 already in use"

**Windows:**
```bash
# Ver qué proceso usa el puerto 3000
netstat -ano | findstr :3000

# Matar el proceso (reemplaza <PID> con el número que aparece)
taskkill /PID <PID> /F
```

**Linux/Mac:**
```bash
# Ver qué usa el puerto 3000
lsof -i :3000

# Matar el proceso
lsof -ti:3000 | xargs kill -9
```

**O cambiar el puerto en `backend/server.js`:**
```javascript
const PORT = process.env.PORT || 3001; // Cambia a 3001 o cualquier otro
```

---

### ❌ Error: "Failed to fetch" en el frontend

**Verificar backend:**
```bash
# En la consola donde corre el backend, deberías ver:
curl http://localhost:3000/api/products
```

**Verificar CORS:**
Abre `backend/server.js` y asegúrate de tener:
```javascript
app.use(cors({
  origin: 'http://localhost:3001',
  credentials: true
}));
```

---

### ❌ Error: "Module not found" en React

**Limpiar y reinstalar:**
```bash
cd app

# Windows
rmdir /s /q node_modules
del package-lock.json

# Linux/Mac
rm -rf node_modules package-lock.json

# Reinstalar
npm install

# Iniciar
npm start
```

---

### ❌ Error: "npm ERR! ENOENT"

**Solución:**
```bash
# Asegúrate de estar en la carpeta correcta
pwd  # Linux/Mac
cd   # Windows

# Debe mostrar: .../crud-mongo/backend o .../crud-mongo/app
```

---

### ❌ Excel/PDF no descargan

**Verificar instalación:**
```bash
cd app
npm list exceljs jspdf xlsx
```

**Reinstalar si es necesario:**
```bash
npm uninstall exceljs jspdf xlsx
npm install exceljs@4.4.0 jspdf@2.5.2 xlsx@0.18.5
npm start
```

---

## 📚 9. FUNCIONALIDADES DEL SISTEMA

### Backend (API REST):
- ✅ **API RESTful completa**: sigue estándares HTTP (GET para leer, POST para crear, PUT para actualizar, DELETE para eliminar)
- ✅ **Autenticación JWT con Bearer tokens**: los usuarios reciben un token al hacer login, que envían en cada petición para demostrar quiénes son
- ✅ **Role-based access control (RBAC)**: cada usuario tiene un rol (admin, coordinador, auxiliar) con permisos diferentes
- ✅ **Soft delete con cascadas automáticas**: al desactivar una categoría, automáticamente se desactivan sus subcategorías y productos relacionados
- ✅ **Hard delete (solo admins)**: eliminación permanente de la base de datos (no se puede recuperar)
- ✅ **Validaciones de datos**: verifica que los campos sean correctos antes de guardar (ej: email válido, campos obligatorios)
- ✅ **Paginación y filtros**: permite obtener datos de forma eficiente (no carga todo en una sola petición)
- ✅ **Protección admin**: ciertas rutas solo pueden ser accedidas por administradores
- ✅ **23 tests automatizados**: suite completa de pruebas que verifica que todo funciona correctamente

### Frontend (Interfaz React):
- ✅ **Gestión de categorías**: crear, editar, desactivar y eliminar categorías
- ✅ **Gestión de subcategorías**: vinculadas a categorías (una subcategoría pertenece a una categoría)
- ✅ **Gestión de productos**: con stock, precio, imagen y relaciones con categorías/subcategorías
- ✅ **Gestión de usuarios (solo admin)**: crear y editar usuarios, asignar roles
- ✅ **Login/Register**: sistema de autenticación seguro con JWT
- ✅ **Dashboard con menú lateral**: navegación fácil entre módulos
- ✅ **Filtros inteligentes**: búsqueda por texto, filtro por stock (solo con stock / solo sin stock), filtro por categoría
- ✅ **Exportación a Excel profesional (con ExcelJS)**: archivos .xlsx con colores, bordes, anchos de columna personalizados
- ✅ **Exportación a PDF con formato**: documentos PDF con logo, encabezados, tablas con diseño
- ✅ **Interfaz responsive con Bootstrap 5**: se adapta a celulares, tablets y escritorio
- ✅ **3 botones por entidad según rol**: 
  - Editar ✏️ (todos menos auxiliares)
  - Desactivar ⚠️ (todos menos auxiliares)
  - Eliminar 🗑️ (solo admins)

---

## 🎓 10. RECURSOS ADICIONALES

- **Documentación de la API:** Ver `backend/postman.md`
- **Guía de Postman:** Ver `GUIA_POSTMAN.md`
- **Modelos de datos:** Ver `backend/models/`
- **Tests automatizados:** Ver `backend/test.js`

---

## �️ COMANDOS ÚTILES PARA DESARROLLO

### Backend:

```bash
# Iniciar con recarga automática
npm run dev

# Ejecutar tests
node test.js

# Limpiar y repoblar base de datos
node deleteSeedUsers.js    # Eliminar usuarios de prueba
node seedUsers.js          # Crear nuevos usuarios
node seedData.js           # Crear datos de ejemplo

# Ver logs detallados
npm start --verbose

# Verificar API manualmente
curl http://localhost:3000/api/products
curl http://localhost:3000/api/categories
curl http://localhost:3000/api/users
```

### Frontend:

```bash
# Iniciar en modo desarrollo
npm start

# Crear build de producción
npm run build

# Ejecutar tests de React
npm test

# Limpiar cache y reinstalar
npm cache clean --force
rm -rf node_modules package-lock.json
npm install

# Verificar dependencias desactualizadas
npm outdated

# Actualizar dependencias (con cuidado)
npm update
```

### MongoDB:

```bash
# Conectar a MongoDB shell (interfaz de línea de comandos para interactuar con la BD)
mongo
# O con nueva versión:
mongosh

# Ver todas las bases de datos disponibles
show dbs

# Usar la base de datos del proyecto (crud-mongo)
use crud-mongo

# Ver todas las colecciones (tablas) de la base de datos actual
show collections

# Ver documentos (registros) de una colección con formato legible
db.products.find().pretty()      # Mostrar todos los productos
db.users.find().pretty()         # Mostrar todos los usuarios
db.categories.find().pretty()    # Mostrar todas las categorías

# Contar cuántos documentos hay en una colección
db.products.countDocuments()     # ¿Cuántos productos hay?

# Eliminar toda la base de datos (CUIDADO: esto borra TODOS los datos)
# Solo usa esto si quieres empezar desde cero
db.dropDatabase()
```

**💡 Comandos útiles adicionales:**
```bash
# Buscar un producto específico por nombre
db.products.find({ nombre: "Laptop" })

# Buscar productos activos
db.products.find({ activo: true })

# Actualizar un campo de un documento
db.products.updateOne(
  { nombre: "Laptop" },           # Condición de búsqueda
  { $set: { precio: 1500 } }      # Nuevo valor
)

# Eliminar un documento específico
db.products.deleteOne({ nombre: "Laptop" })
```

### Git (si usas control de versiones):

```bash
# Clonar (descargar) el proyecto desde un repositorio remoto (GitHub, GitLab, etc.)
git clone <url-del-repositorio>

# Ver qué archivos han cambiado desde el último commit
git status

# Guardar cambios en el repositorio local
git add .                        # Agregar TODOS los archivos modificados
git add archivo.js               # Agregar solo un archivo específico
git commit -m "Descripción de cambios"  # Crear un commit con un mensaje descriptivo
git push                         # Subir los commits al repositorio remoto (GitHub)

# Actualizar tu proyecto local con cambios del repositorio remoto
git pull

# Ver historial de commits
git log

# Crear una nueva rama para trabajar en una funcionalidad
git checkout -b nueva-funcionalidad

# Cambiar a otra rama
git checkout main
```

**💡 ¿Por qué usar Git?**
- Permite trabajar en equipo sin sobrescribir el código de otros
- Guarda un historial de todos los cambios (puedes volver atrás si algo se rompe)
- Permite trabajar en diferentes funcionalidades simultáneamente (ramas)
- Facilita hacer respaldos en la nube (GitHub, GitLab)

---
## 🎯 SCRIPTS NPM PERSONALIZADOS

Puedes agregar estos scripts útiles a tus archivos `package.json`:

### Backend (`backend/package.json`):

Agrega en la sección `"scripts"`:
```json
{
  "scripts": {
    "start": "node server.js",                            // Inicia el servidor normalmente
    "dev": "nodemon server.js",                          // Inicia con nodemon (recarga automática)
    "test": "node test.js",                               // Ejecuta los 23 tests automatizados
    "seed": "node seedUsers.js && node seedData.js",     // Pobla la BD con datos de prueba
    "clean": "node deleteSeedUsers.js",                  // Limpia usuarios de prueba de la BD
    "reset": "npm run clean && npm run seed"             // Limpia y vuelve a poblar la BD desde cero
  }
}
```

**Comandos disponibles después de agregar estos scripts:**
```bash
npm start          # Iniciar servidor sin recarga automática
npm run dev        # Iniciar con nodemon (RECOMENDADO para desarrollo)
npm test           # Ejecutar 23 tests automatizados para verificar que todo funciona
npm run seed       # Poblar base de datos con usuarios, categorías, subcategorías y productos
npm run clean      # Limpiar usuarios de prueba (si quieres empezar de nuevo)
npm run reset      # Limpiar y volver a poblar desde cero
```

### Frontend (`app/package.json`):

Agrega en la sección `"scripts"`:
```json
{
  "scripts": {
    "start": "react-scripts start",                      // Inicia la app React en modo desarrollo
    "build": "react-scripts build",                     // Crea versión optimizada para producción
    "test": "react-scripts test",                       // Ejecuta tests de React (Jest)
    "eject": "react-scripts eject",                     // Expone configuración de webpack (NO RECOMENDADO)
    "clean": "rm -rf node_modules package-lock.json",  // Elimina node_modules y package-lock
    "reinstall": "npm run clean && npm install"        // Limpia y reinstala todo desde cero
  }
}
```

**Comandos disponibles después de agregar estos scripts:**
```bash
npm start             # Iniciar app React en desarrollo (puerto 3001)
npm run build         # Crear build de producción (optimizado y minificado)
npm test              # Ejecutar tests de React con Jest
npm run reinstall     # Limpiar node_modules y reinstalar todas las dependencias (si hay problemas)
```

**💡 ¿Cuándo usar cada comando?**
- **npm start**: Desarrollo diario (con hot reload)
- **npm run build**: Cuando vas a subir la app a un servidor en producción
- **npm test**: Para asegurarte de que tus componentes React funcionan bien
- **npm run reinstall**: Si ves errores extraños de dependencias

---
## �📞 11. SOPORTE

Si encuentras problemas:
1. Revisa la sección de solución de problemas
2. Verifica los logs en la consola del backend
3. Abre las herramientas de desarrollador del navegador (F12)
4. Ejecuta `node test.js` para verificar la API

---

## ✅ CHECKLIST DE INSTALACIÓN

### Verificaciones previas:
```bash
node --version         # ✅ Debe mostrar v18.x.x o superior
npm --version          # ✅ Debe mostrar 9.x.x o superior
mongo --version        # ✅ Debe mostrar v6.x.x o superior (o mongosh --version)
```

### Backend:
```bash
cd backend
npm list express mongoose jsonwebtoken bcryptjs cors dotenv    # ✅ Verificar dependencias instaladas
node seedUsers.js      # ✅ Debe crear 3 usuarios
node seedData.js       # ✅ Debe crear categorías, subcategorías y productos
node test.js           # ✅ Debe mostrar 23/23 tests pasando
npm start              # ✅ Debe mostrar: "Servidor corriendo en http://localhost:3000"
```

### Frontend:
```bash
cd ../app
npm list react bootstrap exceljs jspdf    # ✅ Verificar dependencias instaladas
npm start              # ✅ Debe abrir http://localhost:3001 automáticamente
```

### Funcionalidades:
- [ ] Login exitoso con usuario `admin` / `admin123`
- [ ] Ver listado de productos, categorías, subcategorías y usuarios
- [ ] Filtros funcionando (búsqueda, stock, categorías)
- [ ] Botón "📊 Excel" descarga archivo .xlsx con formato profesional
- [ ] Botón "📄 PDF" descarga archivo .pdf con diseño
- [ ] Botones Editar ✏️, Desactivar ⚠️, Eliminar 🗑️ visibles (según rol)

### Verificación final:
```bash
# En backend
curl http://localhost:3000/api/products

# Debería devolver JSON con productos
```

**Status esperado:**
- ✅ Backend: http://localhost:3000 (API funcionando)
- ✅ Frontend: http://localhost:3001 (Interfaz funcionando)
- ✅ MongoDB: Base de datos conectada y poblada
- ✅ Tests: 23/23 pasando

---

## 🎉 ¡LISTO!

Ahora tienes un sistema CRUD completo con:
- Autenticación segura
- Roles y permisos
- Soft/Hard delete
- Filtros avanzados
- Reportes profesionales en Excel y PDF
- Interfaz moderna y responsive

**¡Feliz codificación! 🚀**

---

## 🚦 EJEMPLO COMPLETO: Instalación desde Cero

### Escenario: Acabas de descargar el proyecto y quieres ejecutarlo

```bash
# PASO 1: Verificar requisitos
node --version
npm --version
mongo --version

# PASO 2: Iniciar MongoDB (si no está corriendo)
# Windows:
net start MongoDB

# Linux/Mac:
sudo systemctl start mongod

# PASO 3: Navegar al proyecto
cd crud-mongo

# ========================================
# TERMINAL 1 - BACKEND
# ========================================

cd backend

# Instalar dependencias
npm install express@5.1.0 mongoose@8.15.1 bcryptjs@2.4.3 jsonwebtoken@9.0.2 cors@3.0.0 dotenv@16.4.7
npm install --save-dev nodemon@3.1.9

# Poblar base de datos
node seedUsers.js
node seedData.js

# Verificar que todo está bien
node test.js
# ✅ Debe mostrar: 23/23 tests pasando

# Iniciar servidor
npm start
# ✅ Debe mostrar: "Servidor corriendo en http://localhost:3000"

# ========================================
# TERMINAL 2 - FRONTEND (Nueva terminal)
# ========================================

cd app

# Instalar dependencias
npm install react@18.3.1 react-dom@18.3.1 react-scripts@5.0.1 bootstrap@5.3.3 xlsx@0.18.5 exceljs@4.4.0 jspdf@2.5.2

# Iniciar aplicación React
npm start
# ✅ Debe abrir: http://localhost:3001 automáticamente

# ========================================
# NAVEGADOR
# ========================================

# 1. Ir a: http://localhost:3001
# 2. Login con: admin / admin123
# 3. Explorar las funcionalidades:
#    - Categorías
#    - Subcategorías  
#    - Productos
#    - Usuarios
# 4. Probar filtros y exportaciones (Excel/PDF)

# ✅ ¡PROYECTO FUNCIONANDO!
```

### Tiempo estimado: 10-15 minutos

### Checklist rápido:
```bash
✅ MongoDB corriendo
✅ Backend en http://localhost:3000
✅ Frontend en http://localhost:3001
✅ Login exitoso con admin/admin123
✅ Reportes Excel/PDF descargando correctamente
```

---

**¡PROYECTO LISTO PARA USAR! 🎉**

---

## 📚 RESUMEN VISUAL DE CÓMO FUNCIONA TODO

### 🔄 Flujo completo del sistema:

```
┌─────────────────────────────────────────────────────────────────┐
│                     USUARIO (Navegador)                          │
│                   http://localhost:3001                          │
│  ┌───────────┬───────────┬───────────┬──────────────┐           │
│  │  Login    │ Productos │ Categorías│   Reportes   │           │
│  └───────────┴───────────┴───────────┴──────────────┘           │
│                         ▼                                         │
│                   REACT FRONTEND                                 │
│  ┌──────────────────────────────────────────────────┐           │
│  │ • Interfaz visual (Bootstrap)                     │           │
│  │ • Formularios y tablas                            │           │
│  │ • Filtros y búsquedas                             │           │
│  │ • Exportación Excel/PDF (ExcelJS, jsPDF)         │           │
│  └──────────────────────────────────────────────────┘           │
└─────────────────────────────────────────────────────────────────┘
                              ▼
              Peticiones HTTP (fetch/axios)
              POST /api/login
              GET /api/products
              PUT /api/categories/:id
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                   EXPRESS SERVER (Backend)                       │
│                   http://localhost:3000                          │
│  ┌──────────────────────────────────────────────────┐           │
│  │ MIDDLEWARES (interceptan cada petición)          │           │
│  │ • authJwt: Verifica token JWT                    │           │
│  │ • verifySignUp: Valida datos de registro         │           │
│  │ • role: Verifica permisos por rol                │           │
│  └──────────────────────────────────────────────────┘           │
│                         ▼                                         │
│  ┌──────────────────────────────────────────────────┐           │
│  │ ROUTES (definen URLs)                            │           │
│  │ • /api/products → productRoutes.js               │           │
│  │ • /api/categories → categoryRoutes.js            │           │
│  │ • /api/auth → authRoutes.js                      │           │
│  └──────────────────────────────────────────────────┘           │
│                         ▼                                         │
│  ┌──────────────────────────────────────────────────┐           │
│  │ CONTROLLERS (lógica de negocio)                  │           │
│  │ • productController.js → procesa peticiones      │           │
│  │ • categoryController.js → CRUD categorías        │           │
│  │ • authController.js → login/register             │           │
│  └──────────────────────────────────────────────────┘           │
│                         ▼                                         │
│  ┌──────────────────────────────────────────────────┐           │
│  │ MODELS (esquemas de Mongoose)                    │           │
│  │ • Product.js → define estructura de productos    │           │
│  │ • User.js → define estructura de usuarios        │           │
│  │ • Category.js → define estructura de categorías  │           │
│  └──────────────────────────────────────────────────┘           │
└─────────────────────────────────────────────────────────────────┘
                              ▼
              Consultas a la base de datos
              db.products.find()
              db.users.findOne()
              db.categories.updateOne()
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    MONGODB (Base de Datos)                       │
│                  mongodb://localhost:27017                       │
│  ┌──────────────────────────────────────────────────┐           │
│  │ Colecciones (tablas):                            │           │
│  │ • users (usuarios con roles y contraseñas)       │           │
│  │ • products (productos con stock y precios)       │           │
│  │ • categories (categorías principales)            │           │
│  │ • subcategories (subcategorías vinculadas)       │           │
│  └──────────────────────────────────────────────────┘           │
└─────────────────────────────────────────────────────────────────┘
```

### 🎯 Ejemplo práctico: Usuario quiere ver la lista de productos

1. **Frontend**: Usuario abre http://localhost:3001 y hace clic en "Productos"
2. **React**: `productController.js` (frontend) ejecuta:
   ```javascript
   fetch('http://localhost:3000/api/products', {
     headers: { 'Authorization': 'Bearer TOKEN_JWT' }
   })
   ```
3. **Backend**: Express recibe la petición en puerto 3000
4. **Middleware**: `authJwt.js` verifica que el token JWT sea válido
5. **Route**: `productRoutes.js` envía la petición a `productController.getProducts()`
6. **Controller**: `productController.js` ejecuta `Product.find({ activo: true })`
7. **Mongoose**: Consulta MongoDB con `db.products.find({ activo: true })`
8. **MongoDB**: Devuelve array de productos activos
9. **Backend**: Envía JSON con los productos al frontend
10. **Frontend**: Muestra los productos en una tabla Bootstrap

### 💡 Tecnologías clave y para qué sirven:

| Tecnología | Capa | Propósito |
|------------|------|-----------|
| **React** | Frontend | Crea la interfaz visual interactiva |
| **Bootstrap** | Frontend | Estilos CSS listos para usar (botones, tablas, formularios) |
| **ExcelJS/jsPDF** | Frontend | Exporta datos a Excel y PDF con formato profesional |
| **Express** | Backend | Maneja peticiones HTTP (GET, POST, PUT, DELETE) |
| **Mongoose** | Backend | Conecta Node.js con MongoDB y define modelos |
| **JWT** | Backend | Autenticación segura sin sesiones (stateless) |
| **bcryptjs** | Backend | Encripta contraseñas para seguridad |
| **MongoDB** | Base de Datos | Almacena todos los datos del sistema |

### 🔐 Sistema de autenticación (cómo funciona JWT):

```
1. Usuario hace login con usuario/contraseña
   ↓
2. Backend verifica credenciales en MongoDB
   ↓
3. Si son correctas, genera un TOKEN JWT:
   {
     "id": "507f1f77bcf86cd799439011",
     "rol": "admin",
     "exp": 1707523200  // Expira en 24 horas
   }
   ↓
4. Frontend guarda el token en localStorage
   ↓
5. En cada petición, frontend envía el token:
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ↓
6. Backend verifica el token con middleware authJwt.js
   ↓
7. Si el token es válido, permite acceso a la ruta
   ↓
8. Si el token no es válido o expiró, devuelve error 401 Unauthorized
```

### 📊 Sistema de roles y permisos:

```
┌─────────────┬────────┬─────────┬──────────┬───────────┬────────────┐
│    Acción   │  Ver   │ Crear   │ Editar   │ Soft Del  │ Hard Del   │
├─────────────┼────────┼─────────┼──────────┼───────────┼────────────┤
│ Admin       │   ✅   │   ✅    │   ✅     │    ✅     │     ✅     │
│ Coordinador │   ✅   │   ✅    │   ✅     │    ✅     │     ❌     │
│ Auxiliar    │   ✅   │   ❌    │   ❌     │    ❌     │     ❌     │
└─────────────┴────────┴─────────┴──────────┴───────────┴────────────┘

Soft Delete = Desactivar (activo: false) → se puede recuperar
Hard Delete = Eliminar permanentemente → NO se puede recuperar
```

### 🚀 Comandos más usados en el día a día:

```bash
# Iniciar el proyecto completo desde cero:
cd backend && npm start           # Terminal 1: Inicia backend en puerto 3000
cd app && npm start               # Terminal 2: Inicia frontend en puerto 3001

# Durante desarrollo (con recarga automática):
cd backend && npm run dev         # Backend con nodemon
cd app && npm start               # Frontend con hot reload

# Si algo no funciona:
cd backend && node test.js        # Verifica que la API funciona (23 tests)
cd backend && npm run reset       # Limpia y recrea datos de prueba
cd app && npm run reinstall       # Reinstala dependencias del frontend

# MongoDB no funciona:
net start MongoDB                 # Windows: Inicia servicio MongoDB
sudo systemctl start mongod       # Linux: Inicia servicio MongoDB
```

---

**¡AHORA SÍ ENTIENDES TODO! 🎓**
