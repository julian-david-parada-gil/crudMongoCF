/**
 * ========================================
 *  RUTAS DE USUARIOS
 * ========================================
 * 
 * Define endpoints CRUD para gestión de usuarios en el sistema.
 * Incluye control de acceso basado en roles.
 * 
 * Endpoints:
 *   - POST   /api/users        : Crear nuevo usuario (admin/coordinador)
 *   - GET    /api/users        : Listar usuarios (con restricciones por rol)
 *   - GET    /api/users/:id    : Obtener usuario específico (con restricciones)
 *   - PUT    /api/users/:id    : Actualizar usuario (con restricciones)
 *   - DELETE /api/users/:id    : Desactivar usuario (admin/coordinador)
 * 
 * Control de acceso:
 *   - CREATE: admin, coordinador
 *   - READ:   admin, coordinador (ven todos); auxiliar (se ve a sí mismo)
 *   - UPDATE: admin, coordinador (otros); auxiliar (su propio perfil)
 *   - DELETE: admin, coordinador
 * 
 * Soft/Hard delete:
 *   - DELETE : Soft delete (marca active: false)
 *   - DELETE?hardDelete=true : Hard delete (elimina permanentemente)
 * 
 * Middlewares diagnóstico:
 *   - Incluye logging de requests para debugging
 */

// express → framework web de Node.js para crear rutas y manejar peticiones HTTP
// Se instala con: npm install express
const express = require('express');

// express.Router() → crea un enrutador modular; las rutas se montan en el servidor principal
const router = express.Router();

// userController → contiene la lógica CRUD para usuarios con control de acceso por rol
// Archivo: backend/controllers/userController.js
const userController = require('../controllers/userController');

// verifyToken → middleware que extrae y valida el JWT del header Authorization
// Archivo: backend/middlewares/authJwt.js
const { verifyToken } = require('../middlewares/authJwt');

// checkRole → función factory que retorna middleware para verificar el rol del usuario
// Archivo: backend/middlewares/role.js
const { checkRole } = require('../middlewares/role');

// ===== MIDDLEWARE DE DIAGNÓSTICO =====
/**
 * Middleware que registra información de cada request en user routes
 * 
 * Información registrada:
 *   - Timestamp ISO del request
 *   - Método HTTP y URL original
 *   - Headers de autenticación (parcialmente enmascarados)
 *   - User-Agent del cliente
 * 
 * Útil para debugging de problemas de autenticación
 */
router.use((req, res, next) => { // Middleware de diagnóstico que se ejecuta en TODAS las peticiones a /api/users antes de llegar a las rutas
    console.log('\n=== DIAGNOSTICO FR RUTA ==='); // Imprime separador visual en el log del servidor
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`); // Imprime timestamp ISO, método HTTP y URL completa de la petición
    console.log('Headers: ', { // Imprime los headers relevantes para diagnóstico de autenticación
        'Autorización: ': req.headers.authorization ? '***' + req.headers.authorization.slice(8) : null, // Enmascara el token mostrando solo los últimos caracteres
        'x-access-token': req.headers['x-access-token'] ? '***' + req.headers['x-access-token'].slice(8) : null, // Enmascara el token alternativo
        'user-agent': req.headers['user-agent'] // Muestra el cliente que hizo la petición (Postman, browser, etc.)
    });
    next(); // Pasa el control a la siguiente ruta o middleware registrado
});

/**
 * POST /api/users
 * Crear nuevo usuario
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador
 * 
 * Body requerido:
 *   - username: Nombre de usuario único
 *   - email: Email único
 *   - password: Contraseña (mínimo 6 caracteres)
 *   - role: admin | coordinador | auxiliar
 * 
 * Respuesta:
 *   - 201: Usuario creado (sin contraseña)
 *   - 400: Validación fallida
 *   - 401: Token inválido
 *   - 403: No tienes permiso
 */
router.post('/',              // Registra el endpoint POST /api/users con cadena de middlewares
    verifyToken,              // Paso 1: Verifica JWT válido y extrae req.userId, req.userRole
    checkRole('admin', 'coordinador'),  // Paso 2: Solo admin o coordinador pueden crear usuarios
    userController.createUser // Paso 3: Encripta la contraseña y crea el usuario en MongoDB
);

/**
 * GET /api/users
 * Obtener listado de usuarios
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador, auxiliar
 * 
 * Comportamiento por rol:
 *   - admin: Ve todos los usuarios
 *   - coordinador: Ve todos excepto admins
 *   - auxiliar: Solo se ve a sí mismo
 * 
 * Query params:
 *   - includeInactive=true : Incluir usuarios desactivados
 * 
 * Respuesta:
 *   - 200: Array de usuarios (sin contraseña)
 */
router.get('/',               // Registra el endpoint GET /api/users con cadena de middlewares
    verifyToken,              // Paso 1: Verifica JWT válido y extrae req.userId, req.userRole
    checkRole('admin', 'coordinador', 'auxiliar'), // Paso 2: Todos los roles pueden listar (con filtros distintos por rol)
    userController.getAllUsers // Paso 3: Devuelve usuarios según restricciones del rol del solicitante
);

/**
 * GET /api/users/:id
 * Obtener usuario específico
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador, auxiliar
 * 
 * Validaciones de acceso:
 *   - auxiliar: Solo puede ver su propio perfil
 *   - coordinador: No puede ver administradores
 *   - admin: Puede ver cualquier usuario
 * 
 * Respuesta:
 *   - 200: Usuario encontrado (sin contraseña)
 *   - 403: Sin permiso para ver este usuario
 *   - 404: Usuario no encontrado
 */
router.get('/:id',            // Registra el endpoint GET /api/users/:id; :id es el ObjectId del usuario en la URL
    verifyToken,              // Paso 1: Verifica JWT válido y extrae req.userId, req.userRole
    checkRole('admin', 'coordinador', 'auxiliar'),  // Paso 2: Todos los roles pueden consultar (con restricciones en el controlador)
    userController.getUserById // Paso 3: Devuelve el usuario si el solicitante tiene permiso de verlo
);

/**
 * PUT /api/users/:id
 * Actualizar usuario
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador, auxiliar
 * 
 * Body (opcionales):
 *   - username, email, password, role
 * 
 * Restricciones:
 *   - auxiliar: Solo puede actualizar su propio perfil (sin cambiar rol)
 *   - admin/coordinador: Pueden actualizar otros usuarios
 * 
 * Respuesta:
 *   - 200: Usuario actualizado
 *   - 401: Token inválido
 *   - 403: Sin permiso para actualizar
 *   - 404: Usuario no encontrado
 */
router.put('/:id',            // Registra el endpoint PUT /api/users/:id con cadena de middlewares
    verifyToken,              // Paso 1: Verifica JWT válido y extrae req.userId, req.userRole
    checkRole('admin', 'coordinador', 'auxiliar'),  // Paso 2: Todos los roles pueden actualizar (auxiliar solo su propio perfil)
    userController.updateUser // Paso 3: Actualiza el usuario si el solicitante tiene permiso
);

/**
 * DELETE /api/users/:id
 * Eliminar o desactivar usuario
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador
 * 
 * Query params:
 *   - hardDelete=true : Eliminar permanentemente (default: soft delete)
 * 
 * Restricciones de seguridad:
 *   - No se puede desactivar a otros admins
 *   - Un admin solo puede desactivarse a sí mismo
 * 
 * Respuesta:
 *   - 200: Usuario eliminado/desactivado
 *   - 401: Token inválido
 *   - 403: Sin permiso
 *   - 404: Usuario no encontrado
 */
router.delete('/:id',        // Registra el endpoint DELETE /api/users/:id con cadena de middlewares
    verifyToken,             // Paso 1: Verifica JWT válido y extrae req.userId, req.userRole
    checkRole('admin', 'coordinador'), // Paso 2: Solo admin o coordinador pueden eliminar/desactivar usuarios
    userController.deleteUser // Paso 3: Soft delete (o hard delete si ?hardDelete=true) con protección de admins
);

module.exports = router; // Exporta el enrutador para montarlo en server.js con app.use('/api/users', router)