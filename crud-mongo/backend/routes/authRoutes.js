/**
 * ========================================
 *  RUTAS DE AUTENTICACIÓN
 * ========================================
 * 
 * Define los endpoints relativos a autenticación de usuarios.
 * Maneja login (signin) y registro de nuevos usuarios (signup).
 * 
 * Endpoints:
 *   - POST /api/auth/signin : Login de usuario (sin autenticación)
 *   - POST /api/auth/signup : Registrar nuevo usuario (requiere admin autenticado)
 * 
 * Middlewares utilizados:
 *   - verifyToken: Verifica JWT válido en header Authorization
 *   - checkRole(): Verifica que el usuario tenga el rol requerido
 *   - verifySignUp.checkDuplicateUsernameOrEmail: Evita usuarios duplicados
 *   - verifySignUp.checkRolesExisted: Valida que el rol solicitado existe
 * 
 * Flujo de autenticación:
 *   1. Usuario hace POST /signin con credenciales
 *   2. Controlador verifica contraseña con bcrypt
 *   3. Si es válido, genera JWT token con 24h de expiración
 *   4. Token se devuelve al frontend para futuras solicitudes
 *   5. Todas las demás rutas requieren este token
 */

// express → framework web de Node.js para crear rutas y manejar peticiones HTTP
// Se instala con: npm install express
const express = require('express');

// express.Router() → crea un enrutador modular; las rutas se registran en él y se montan en el servidor principal
const router = express.Router();

// authController → contiene la lógica de negocio para signin y signup
// Archivo: backend/controllers/authController.js
const authController = require('../controllers/authController');

// verifySignUp → middlewares para validar datos antes de crear un usuario (duplicados, rol válido)
// Archivo: backend/middlewares/verifySignUp.js (exportado desde backend/middlewares/index.js)
const { verifySignUp } = require('../middlewares');

// verifyToken → middleware que extrae y valida el JWT del header Authorization
// Archivo: backend/middlewares/authJwt.js
const { verifyToken } = require('../middlewares/authJwt');

// checkRole → función factory que retorna middleware para verificar rol del usuario
// Archivo: backend/middlewares/role.js
const { checkRole } = require('../middlewares/role');

// ===== RUTAS DE AUTENTICACIÓN =====

/**
 * POST login (signin)
 * /api/auth/signin
 * 
 * Autenticación: NO requerida (endpoint público)
 * 
 * Body requerido:
 *   - email (string): Email del usuario
 *   - password (string): Contraseña
 * 
 * Proceso:
 *   1. Busca usuario por email o username
 *   2. Compara contraseña con bcrypt.compare()
 *   3. Si es válido, genera JWT token
 *   4. Retorna token + datos del usuario (sin contraseña)
 * 
 * Respuestas:
 *   - 200: Login exitoso con token
 *   - 401: Email/contraseña no válidos
 *   - 500: Error de servidor
 * 
 * Token:
 *   - Contiene: id, email, role
 *   - Expira en: 24 horas
 *   - Formato: Bearer <token>
 */
router.post('/signin', authController.signin); // Registra el endpoint POST /api/auth/signin → público, sin middleware previo

/**
 * POST registro (signup)
 * /api/auth/signup
 * 
 * Autenticación: REQUERIDA
 * Roles permitidos: admin SOLAMENTE
 * 
 * Middlewares aplicados en orden:
 *   1. verifyToken - Verifica JWT válido
 *   2. checkRole('admin') - Solo admin puede usar este endpoint
 *   3. verifySignUp.checkDuplicateUsernameOrEmail - Valida username/email únicos
 *   4. verifySignUp.checkRolesExisted - Valida que el rol solicitado es válido
 *   5. authController.signup - Crea el nuevo usuario
 * 
 * Body requerido:
 *   - username (string): Nombre de usuario único
 *   - email (string): Email único y válido
 *   - password (string): Contraseña (mínimo 6 caracteres)
 *   - role (string): admin | coordinador | auxiliar
 * 
 * Proceso:
 *   1. Middleware verifyToken extrae y valida JWT del header
 *   2. Middleware checkRole verifica que usuario tenga rol admin
 *   3. Middleware de validación duplicado previene usuarios duplicados
 *   4. Controlador encripta contraseña y crea usuario
 *   5. Genera JWT token para el nuevo usuario
 * 
 * Respuestas:
 *   - 201: Usuario creado exitosamente
 *   - 400: Validación fallida (username/email duplicado, rol inválido)
 *   - 401: Token inválido o expirado
 *   - 403: No tienes permiso (no eres admin)
 *   - 500: Error de servidor
 */
router.post('/signup', // Registra el endpoint POST /api/auth/signup con cadena de middlewares
    verifyToken,                                        // Paso 1: Verifica que el JWT del header sea válido y extrae req.userId, req.userRole
    checkRole('admin'),                                 // Paso 2: Solo el rol 'admin' puede crear nuevos usuarios
    verifySignUp.checkDuplicateUsernameOrEmail,         // Paso 3: Verifica que username y email no existan ya en la BD
    verifySignUp.checkRolesExisted,                     // Paso 4: Verifica que el rol enviado en el body sea válido (admin/coordinador/auxiliar)
    authController.signup                               // Paso 5: Crea el usuario, encripta la contraseña y retorna el token
);

module.exports = router; // Exporta el enrutador para montarlo en server.js con app.use('/api/auth', router)