/**
 * ========================================
 *  RUTAS DE CATEGORÍAS
 * ========================================
 * 
 * Define endpoints CRUD para gestión de categorías.
 * Las categorías son contenedores padre para subcategorías y productos.
 * 
 * Endpoints:
 *   - POST   /api/categories      : Crear nueva categoría
 *   - GET    /api/categories      : Listar todas las categorías
 *   - GET    /api/categories/:id  : Obtener categoría específica
 *   - PUT    /api/categories/:id  : Actualizar categoría
 *   - DELETE /api/categories/:id  : Desactivar/eliminar categoría
 * 
 * Control de acceso:
 *   - CREATE: admin, coordinador (requiere autenticación)
 *   - READ:   Público (sin autenticación)
 *   - UPDATE: admin, coordinador (requiere autenticación)
 *   - DELETE: admin SOLO (requiere autenticación)
 * 
 * Soft/Hard delete:
 *   - DELETE /api/categories/:id : Soft delete (desactiva categoría y sus hijos)
 *   - DELETE /api/categories/:id?hardDelete=true : Hard delete (elimina permanentemente)
 * 
 * Cuando se desactiva una categoría:
 *   - Se desactivan todas sus subcategorías
 *   - Se desactivan todos los productos de esa categoría
 */

// express → framework web de Node.js para crear rutas y manejar peticiones HTTP
// Se instala con: npm install express
const express = require('express');

// express.Router() → crea un enrutador modular; las rutas se montan en el servidor principal
const router = express.Router();

// categoryController → contiene la lógica CRUD para categorías
// Archivo: backend/controllers/categoryController.js
const categoryController = require('../controllers/categoryController');

// verifyToken → middleware que extrae y valida el JWT del header Authorization
// Archivo: backend/middlewares/authJwt.js
const { verifyToken } = require('../middlewares/authJwt');

// checkRole → función factory que retorna middleware para verificar el rol del usuario
// Archivo: backend/middlewares/role.js
const { checkRole } = require('../middlewares/role');

// ===== RUTAS CRUD =====

/**
 * POST /api/categories
 * Crear nueva categoría
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador
 * 
 * Body requerido:
 *   - name (string): Nombre único de la categoría
 *   - description (string): Descripción de la categoría
 * 
 * Respuesta:
 *   - 201: Categoría creada
 *   - 400: Validación fallida o nombre duplicado
 *   - 401: Token inválido
 *   - 403: No tienes permiso
 */
router.post('/',             // Registra el endpoint POST /api/categories con cadena de middlewares
    verifyToken,             // Paso 1: Verifica JWT válido y extrae req.userId, req.userRole
    checkRole('admin', 'coordinador'), // Paso 2: Solo admin o coordinador pueden crear categorías
    categoryController.createCategory  // Paso 3: Valida datos y crea la categoría en MongoDB
);

/**
 * GET /api/categories
 * Obtener listado de categorías
 * 
 * Autenticación: NO requerida (endpoint público)
 * 
 * Query params opcionales:
 *   - includeInactive=true : Incluir categorías desactivadas (default: false)
 * 
 * Respuesta:
 *   - 200: Array de categorías
 */
router.get('/', categoryController.getCategories); // Registra GET /api/categories → público, sin autenticación requerida

/**
 * GET /api/categories/:id
 * Obtener categoría específica por ID
 * 
 * Autenticación: NO requerida
 * 
 * Parámetros:
 *   - id (URL): ObjectId de la categoría
 * 
 * Respuesta:
 *   - 200: Categoría encontrada
 *   - 404: Categoría no encontrada
 */
router.get('/:id', categoryController.getCategoryById); // Registra GET /api/categories/:id → público; :id es el ObjectId de la categoría en la URL

/**
 * PUT /api/categories/:id
 * Actualizar una categoría
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador
 * 
 * Body (opcionales):
 *   - name: Nuevo nombre
 *   - description: Nueva descripción
 * 
 * Respuesta:
 *   - 200: Categoría actualizada
 *   - 400: Validación fallida (nombre duplicado)
 *   - 401: Token inválido
 *   - 403: No tienes permiso
 *   - 404: Categoría no encontrada
 */
router.put('/:id',           // Registra el endpoint PUT /api/categories/:id con cadena de middlewares
    verifyToken,             // Paso 1: Verifica JWT válido y extrae req.userId, req.userRole
    checkRole('admin', 'coordinador'), // Paso 2: Solo admin o coordinador pueden actualizar categorías
    categoryController.updateCategory  // Paso 3: Actualiza los campos enviados en el body
);

/**
 * DELETE /api/categories/:id
 * Eliminar o desactivar una categoría
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin SOLO
 * 
 * Parámetros:
 *   - id (URL): ObjectId de la categoría
 *   - hardDelete=true (query): Eliminar permanentemente (default: soft delete)
 * 
 * Cascada en soft delete:
 *   - Desactiva la categoría
 *   - Desactiva todas sus subcategorías
 *   - Desactiva todos los productos de esa categoría
 *   - Retorna cantidad de registros desactivados
 * 
 * Cascada en hard delete:
 *   - Elimina la categoría
 *   - Elimina todas sus subcategorías
 *   - Elimina todos los productos relacionados
 *   - NO SE PUEDE RECUPERAR
 * 
 * Respuesta:
 *   - 200: Categoría eliminada/desactivada
 *   - 401: Token inválido
 *   - 403: No tienes permiso (no eres admin)
 *   - 404: Categoría no encontrada
 */
router.delete('/:id',       // Registra el endpoint DELETE /api/categories/:id con cadena de middlewares
    verifyToken,             // Paso 1: Verifica JWT válido y extrae req.userId, req.userRole
    checkRole('admin'),      // Paso 2: Solo admin puede eliminar/desactivar categorías
    categoryController.deleteCategory // Paso 3: Soft delete (o hard delete si ?hardDelete=true) con cascada a subcategorías y productos
);

module.exports = router; // Exporta el enrutador para montarlo en server.js con app.use('/api/categories', router)