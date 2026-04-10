/**
 * ========================================
 *  ARCHIVO ÍNDICE DE MODELOS
 * ========================================
 * 
 * Este archivo centraliza la importación de todos los modelos de mongoose.
 * Permite importar múltiples modelos de forma concisa en otros archivos.
 * 
 * Ejemplo de uso:
 *   // En lugar de:
 *   const User = require('./models/User');
 *   const Product = require('./models/Product');
 * 
 *   // Se puede hacer:
 *   const { User, Product } = require('./models');
 * 
 * Modelos disponibles:
 *   - User: Gestión de usuarios (admin, coordinador, auxiliar)
 *   - Product: Gestión de productos (con referencias a categoría y subcategoría)
 *   - Category: Categorías de productos (padre)
 *   - Subcategory: Subcategorías de productos (hija)
 */

// Modelo User → gestión de usuarios con roles y autenticación
// Archivo: backend/models/User.js
const User = require('./User');

// Modelo Product → gestión de productos del inventario
// Archivo: backend/models/Product.js
const Product = require('./Product');

// Modelo Category → categorías padre que agrupan subcategorías y productos
// Archivo: backend/models/Category.js
const Category = require('./Category');

// Modelo Subcategory → subcategorías hijo que pertenecen a una categoría
// Archivo: backend/models/Subcategory.js
const Subcategory = require('./Subcategory');

/**
 * Exportar todos los modelos como un objeto
 * 
 * Esto permite:
 *   - Importación selectiva: const { User, Product } = require('./models');
 *   - Importación completa: const models = require('./models');
 *     Luego acceder: models.User, models.Product, etc.
 */
module.exports = {
    User,        // Modelo para la colección 'users'
    Product,     // Modelo para la colección 'products'
    Category,    // Modelo para la colección 'categories'
    Subcategory  // Modelo para la colección 'subcategories'
};