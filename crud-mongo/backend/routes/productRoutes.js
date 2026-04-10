/**
 * ========================================
 *  RUTAS DE PRODUCTOS
 * ========================================
 * 
 * Define todos los endpoints CRUD para gestión de productos.
 * Todas las rutas requieren autenticación JWT y varían en permisos por rol.
 * 
 * Endpoints:
 *   - POST   /api/products           : Crear nuevo producto
 *   - GET    /api/products           : Listar todos (con filtros opcionales)
 *   - GET    /api/products/:id       : Obtener producto específico
 *   - PUT    /api/products/:id       : Actualizar un producto
 *   - DELETE /api/products/:id       : Desactivar/eliminar producto
 * 
 * Validación:
 *   - Usa express-validator para validar datos en POST y PUT
 *   - Valida tipos, rangos mínimos y campos obligatorios
 * 
 * Control de acceso:
 *   - CREATE: admin, coordinador
 *   - READ:   Todos los usuarios autenticados
 *   - UPDATE: admin, coordinador
 *   - DELETE: admin, coordinador
 *   - auxiliar: Solo lectura de productos
 * 
 * Query params:
 *   - GET /api/products?category=<id> : Filtrar por categoría
 *   - GET /api/products?subcategory=<id> : Filtrar por subcategoría
 *   - GET /api/products?includeInactive=true : Incluir productos desactivados
 * 
 * Soft/Hard delete:
 *   - DELETE /api/products/:id : Soft delete (marca como inactivo)
 *   - DELETE /api/products/:id?hardDelete=true : Hard delete (elimina permanentemente)
 */

// express → framework web de Node.js para crear rutas y manejar peticiones HTTP
// Se instala con: npm install express
const express = require('express');

// express.Router() → crea un enrutador modular; las rutas se montan en el servidor principal
const router = express.Router();

// productController → contiene la lógica CRUD para productos
// Archivo: backend/controllers/productController.js
const productController = require('../controllers/productController');

// check → función de express-validator para definir reglas de validación de campos del body
// Se instala con: npm install express-validator
const { check } = require('express-validator');

// verifyToken → middleware que extrae y valida el JWT del header Authorization
// Archivo: backend/middlewares/authJwt.js
const { verifyToken } = require('../middlewares/authJwt');

// checkRole → función factory que retorna middleware para verificar el rol del usuario
// Archivo: backend/middlewares/role.js
const { checkRole } = require('../middlewares/role');

// ===== VALIDACIÓN DE DATOS =====
/**
 * Reglas de validación para productos
 * 
 * Usado en: POST (crear) y PUT (actualizar)
 * Librería: express-validator
 * 
 * Validaciones:
 *   - name: No vacío, obligatorio
 *   - description: No vacío, obligatorio
 *   - price: Número flotante, mínimo 0
 *   - stock: Número entero, mínimo 0
 *   - category: Obligatorio (ObjectId válido verificado en controlador)
 *   - subcategory: Obligatorio (ObjectId válido verificado en controlador)
 */
const validateProduct = [ // Array de middlewares de validación; se pasa como argumento a las rutas POST y PUT
    check('name')           // Valida el campo 'name' del body de la petición
        .not().isEmpty()    // La condición: no puede estar vacío
        .withMessage('El nombre es obligatorio'), // Mensaje de error si falla la condición
    
    check('description')    // Valida el campo 'description' del body
        .not().isEmpty()    // La condición: no puede estar vacío
        .withMessage('la description es obligatoria'), // Mensaje de error si falla la condición
    
    check('price')          // Valida el campo 'price' del body
        .isFloat({ min: 0 }) // La condición: debe ser número decimal mayor o igual a 0
        .withMessage('precio invalido'), // Mensaje de error si el precio es negativo o no es número
    
    check('stock')          // Valida el campo 'stock' del body
        .isInt({ min: 0 })  // La condición: debe ser número entero mayor o igual a 0
        .withMessage('stock invalido'), // Mensaje de error si el stock es negativo o no es entero
    
    check('category')       // Valida el campo 'category' del body
        .not().isEmpty()    // La condición: no puede estar vacío (la existencia real se valida en el controlador)
        .withMessage('La categoria es obligatoria'), // Mensaje de error si falta la categoría
    
    check('subcategory')    // Valida el campo 'subcategory' del body
        .not().isEmpty()    // La condición: no puede estar vacío (la existencia real se valida en el controlador)
        .withMessage('La subcategoria es obligatoria') // Mensaje de error si falta la subcategoría
];

// ===== RUTAS CRUD =====

/**
 * POST /api/products
 * Crear nuevo producto
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador
 * 
 * Middlewares aplicados en orden:
 *   1. verifyToken - Verificar JWT válido
 *   2. checkRole('admin', 'coordinador') - Solo admin/coordinador
 *   3. validateProduct - Validar datos de entrada
 *   4. productController.createProduct - Crear el producto
 * 
 * Body requerido:
 *   - name (string): Nombre único del producto
 *   - description (string): Descripción detallada
 *   - price (number): Precio (≥ 0)
 *   - stock (number): Cantidad en stock (≥ 0)
 *   - category (ObjectId): ID de categoría
 *   - subcategory (ObjectId): ID de subcategoría
 * 
 * Retorna:
 *   - 201: Producto creado
 *   - 400: Validación fallida
 *   - 401: Token inválido
 *   - 403: No tienes permiso
 */
router.post('/',              // Registra el endpoint POST /api/products con cadena de middlewares
    verifyToken,              // Paso 1: Verifica JWT válido y extrae req.userId, req.userRole
    checkRole('admin', 'coordinador'), // Paso 2: Solo admin o coordinador pueden crear productos
    validateProduct,          // Paso 3: Valida campos del body (nombre, descripción, precio, stock, etc.)
    productController.createProduct   // Paso 4: Verifica relaciones y crea el producto en MongoDB
);

/**
 * GET /api/products
 * Obtener listado de productos
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: Todos
 * 
 * Query params opcionales:
 *   - category=<id> : Filtrar por categoría específica
 *   - subcategory=<id> : Filtrar por subcategoría específica
 *   - includeInactive=true : Incluir productos desactivados (default: false)
 * 
 * Comportamiento por rol:
 *   - auxiliar: No retorna campo 'createdBy'
 *   - admin, coordinador: Ve todos los campos
 * 
 * Respuesta:
 *   - 200: Array de productos (poblados con categoría y subcategoría)
 *   - 401: Token inválido
 */
router.get('/',              // Registra el endpoint GET /api/products
    verifyToken,             // Verifica JWT válido; todos los roles pueden listar productos
    productController.getProducts     // Devuelve la lista de productos según filtros y rol del usuario
);

/**
 * GET /api/products/:id
 * Obtener un producto específico por ID
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: Todos
 * 
 * Parámetros:
 *   - id (URL): ObjectId válido del producto
 * 
 * Respuesta:
 *   - 200: Producto encontrado (poblado con categoría y subcategoría)
 *   - 401: Token inválido
 *   - 404: Producto no encontrado
 */
router.get('/:id',           // Registra el endpoint GET /api/products/:id; :id es el ObjectId del producto en la URL
    verifyToken,             // Verifica JWT válido; todos los roles pueden ver un producto específico
    productController.getProductById  // Busca el producto por _id y lo devuelve poblado con categoría y subcategoría
);

/**
 * PUT /api/products/:id
 * Actualizar un producto existente
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador
 * 
 * Body (todos opcionales):
 *   - name: Actualizar nombre
 *   - description: Actualizar descripción
 *   - price: Actualizar precio
 *   - stock: Actualizar stock
 *   - category: Cambiar categoría
 *   - subcategory: Cambiar subcategoría
 * 
 * Validación:
 *   - Se aplican las mismas reglas de validateProduct
 *   - El controlador valida relaciones con categoría/subcategoría
 * 
 * Respuesta:
 *   - 200: Producto actualizado
 *   - 400: Validación fallida
 *   - 401: Token inválido
 *   - 403: No tienes permiso
 *   - 404: Producto no encontrado
 */
router.put('/:id',            // Registra el endpoint PUT /api/products/:id con cadena de middlewares
    verifyToken,              // Paso 1: Verifica JWT válido y extrae req.userId, req.userRole
    checkRole('admin', 'coordinador'), // Paso 2: Solo admin o coordinador pueden actualizar productos
    validateProduct,          // Paso 3: Valida los campos enviados en el body
    productController.updateProduct   // Paso 4: Actualiza el producto con los datos validados
);

/**
 * DELETE /api/products/:id
 * Eliminar o desactivar un producto
 * 
 * Autenticación: Requerida (JWT)
 * Roles permitidos: admin, coordinador
 * 
 * Parámetros:
 *   - id (URL): ObjectId del producto a eliminar
 *   - hardDelete=true (query): Eliminar permanentemente (default: soft delete)
 * 
 * Comportamiento:
 *   - Sin hardDelete: Soft delete (marca active: false)
 *   - Con hardDelete=true: Hard delete (elimina de la BD)
 * 
 * Respuesta:
 *   - 200: Producto eliminado/desactivado
 *   - 401: Token inválido
 *   - 403: No tienes permiso
 *   - 404: Producto no encontrado
 */
router.delete('/:id',        // Registra el endpoint DELETE /api/products/:id con cadena de middlewares
    verifyToken,             // Paso 1: Verifica JWT válido y extrae req.userId, req.userRole
    checkRole('admin', 'coordinador'), // Paso 2: Solo admin o coordinador pueden eliminar/desactivar productos
    productController.deleteProduct   // Paso 3: Soft delete (o hard delete si ?hardDelete=true) del producto
);

module.exports = router; // Exporta el enrutador para montarlo en server.js con app.use('/api/products', router)