/**
 * ========================================
 *  ARCHIVO ÍNDICE DE MIDDLEWARES
 * ========================================
 * 
 * Centraliza la importación de todos los middlewares de autenticación y autorización.
 * Permite importar múltiples middlewares de forma concisa en las rutas.
 * 
 * Middlewares disponibles:
 *   - authJwt: Verificación de tokens JWT
 *   - verifySignUp: Validación de datos en signup
 *   - role: Control de acceso basado en roles
 *   - auth: Autenticación y manejo de tokens (en auth.js)
 * 
 * Estructura de middlewares:
 *   1. Autenticación (authJwt.js):
 *      - verifyToken: Extrae y valida JWT del header
 *   
 *   2. Autorización (role.js):
 *      - checkRole(...roles): Factory que crea middleware para roles
 *      - isAdmin, isCoordinador, isAuxiliar: Helpers para roles específicos
 *   
 *   3. Validación de Signup (verifySignUp.js):
 *      - checkDuplicateUsernameOrEmail: Verifica unicidad
 *      - checkRolesExisted: Valida roles válidos
 *   
 *   4. Autenticación (auth.js):
 *      - authenticate: Middleware de autenticación JWT
 *      - authorize: Middleware de autorización por roles
 * 
 * Ejemplo de uso en rutas:
 *   const { verifySignUp } = require('../middlewares');
 *   const { verifyToken } = require('../middlewares/authJwt');
 *   const { checkRole } = require('../middlewares/role');
 *   
 *   router.post('/signup',
 *       verifyToken,
 *       checkRole('admin'),
 *       verifySignUp.checkDuplicateUsernameOrEmail,
 *       verifySignUp.checkRolesExisted,
 *       controller.signup
 *   );
 */

// authJwt → middleware que verifica tokens JWT en cada petición protegida
// Archivo: backend/middlewares/authJwt.js
const authJwt = require('./authJwt');

// verifySignUp → middlewares que validan datos antes de crear un nuevo usuario
// Archivo: backend/middlewares/verifySignUp.js
const verifySignUp = require('./verifySignUp');

// role → middleware de control de acceso basado en roles (checkRole, isAdmin, etc.)
// Archivo: backend/middlewares/role.js
const role = require('./role');

/**
 * Exportar todos los middlewares agrupados por módulo
 * 
 * Permite:
 *   - Importación selectiva: const { verifySignUp, role } = require('./middlewares');
 *   - Acceso directo: const middlewares = require('./middlewares');
 *     Luego: middlewares.verifySignUp.checkDuplicateUsernameOrEmail
 */
module.exports = {
    authJwt: require('./authJwt'),     // Exporta verifyToken para verificar tokens JWT
    verifySignUp: require('./verifySignUp'), // Exporta checkDuplicateUsernameOrEmail y checkRolesExisted
    role: require('./role')            // Exporta checkRole, isAdmin, isCoordinador, isAuxiliar
};