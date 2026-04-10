/**
 * ========================================
 *  RUTAS DE SUBCATEGORÍAS
 * ========================================
 * 
 * Define endpoints CRUD para subcategorías.
 * Las subcategorías pertenecen a una categoría padre.
 * 
 * Estructura:
 *   Categoría (padre)
 *     └── Subcategoría (hija)
 *           └── Productos
 * 
 * Endpoints:
 *   - POST   /api/subcategories       : Crear subcategoría
 *   - GET    /api/subcategories       : Listar subcategorías
 *   - GET    /api/subcategories/:id   : Obtener una específica
 *   - PUT    /api/subcategories/:id   : Actualizar subcategoría
 *   - DELETE /api/subcategories/:id   : Desactivar/eliminar
 * 
 * Control de acceso:
 *   - CREATE/UPDATE: admin, coordinador (autenticados)
 *   - READ: Público (sin autenticación)
 *   - DELETE: admin SOLO
 * 
 * Soft/Hard delete:
 *   - DELETE : Soft delete (desactiva subcategoría y sus productos)
 *   - DELETE?hardDelete=true : Hard delete (elimina permanentemente)
 */

// express → framework web de Node.js para crear rutas y manejar peticiones HTTP
// Se instala con: npm install express
const express = require('express');

// express.Router() → crea un enrutador modular; las rutas se montan en el servidor principal
const router = express.Router();

// subcategoryController → contiene la lógica CRUD para subcategorías
// Archivo: backend/controllers/subcategoryController.js
const subcategoryController = require('../controllers/subcategoryController');

// check → función de express-validator para definir reglas de validación de campos del body
// Se instala con: npm install express-validator
const { check } = require('express-validator');

// verifyToken → middleware que extrae y valida el JWT del header Authorization
// Archivo: backend/middlewares/authJwt.js
const { verifyToken } = require('../middlewares/authJwt');

// checkRole → función factory que retorna middleware para verificar el rol del usuario
// Archivo: backend/middlewares/role.js
const { checkRole } = require('../middlewares/role');

// ===== VALIDACIÓN =====
/**
 * Reglas de validación para subcategorías
 * 
 * Campos requeridos:
 *   - name: No vacío
 *   - description: No vacío
 *   - category: Referencia a categoría padre, obligatoria
 */
const validateSubcategory = [ // Array de middlewares de validación; se pasa como argumento a las rutas POST y PUT
    check('name')           // Valida el campo 'name' del body de la petición
        .not().isEmpty()    // La condición: no puede estar vacío
        .withMessage('El nombre es obligatorio'), // Mensaje de error si falla la condición
    
    check('description')    // Valida el campo 'description' del body
        .not().isEmpty()    // La condición: no puede estar vacío
        .withMessage('la descripcion es obligatoria'), // Mensaje de error si falla la condición
    
    check('category')       // Valida el campo 'category' del body
        .not().isEmpty()    // La condición: el ID de categoría padre no puede estar vacío
        .withMessage('la categoria es obligatoria') // Mensaje de error si falta la categoría padre
];

/**
 * POST /api/subcategories
 * Crear nueva subcategoría
 * 
 * Autenticación: Requerida
 * Roles: admin, coordinador
 * 
 * Body requerido:
 *   - name: Nombre único
 *   - description: Descripción
 *   - category: ObjectId de categoría padre
 */
router.post('/',              // Registra el endpoint POST /api/subcategories con cadena de middlewares
    verifyToken,              // Paso 1: Verifica JWT válido y extrae req.userId, req.userRole
    checkRole('admin', 'coordinador'), // Paso 2: Solo admin o coordinador pueden crear subcategorías
    validateSubcategory,      // Paso 3: Valida que nombre, descripción y categoría vengan en el body
    subcategoryController.createSubcategory // Paso 4: Verifica que la categoría padre exista y crea la subcategoría
);

/**
 * GET /api/subcategories
 * Obtener listado de subcategorías
 * 
 * Autenticación: NO requerida
 * Query params:
 *   - includeInactive=true : Incluir desactivadas
 * 
 * Poblada con: categoría padre (nombre solamente)
 */
router.get('/', subcategoryController.getSubcategories); // Registra GET /api/subcategories → público, devuelve lista poblada con categoría padre

/**
 * GET /api/subcategories/:id
 * Obtener subcategoría específica
 * 
 * Autenticación: NO requerida
 * Poblada con: categoría padre
 */
router.get('/:id', subcategoryController.getSubcategoryById); // Registra GET /api/subcategories/:id → público; :id es el ObjectId de la subcategoría en la URL

/**
 * PUT /api/subcategories/:id
 * Actualizar subcategoría
 * 
 * Autenticación: Requerida
 * Roles: admin, coordinador
 * 
 * Body (opcionales):
 *   - name, description, category
 */
router.put('/:id',            // Registra el endpoint PUT /api/subcategories/:id con cadena de middlewares
    verifyToken,              // Paso 1: Verifica JWT válido y extrae req.userId, req.userRole
    checkRole('admin', 'coordinador'), // Paso 2: Solo admin o coordinador pueden actualizar subcategorías
    validateSubcategory,      // Paso 3: Valida los campos enviados en el body
    subcategoryController.updateSubcategory // Paso 4: Actualiza la subcategoría con los datos validados
);

/**
 * DELETE /api/subcategories/:id
 * Eliminar o desactivar subcategoría
 * 
 * Autenticación: Requerida
 * Roles: admin SOLO
 * 
 * Query params:
 *   - hardDelete=true : Eliminar permanentemente
 * 
 * Cascada: Desactiva/elimina productos relacionados
 */
router.delete('/:id',        // Registra el endpoint DELETE /api/subcategories/:id con cadena de middlewares
    verifyToken,             // Paso 1: Verifica JWT válido y extrae req.userId, req.userRole
    checkRole('admin'),      // Paso 2: Solo admin puede eliminar/desactivar subcategorías
    subcategoryController.deleteSubcategory // Paso 3: Soft delete (o hard delete si ?hardDelete=true) con cascada a productos
);

module.exports = router; // Exporta el enrutador para montarlo en server.js con app.use('/api/subcategories', router)