/**
 * ========================================
 *  CONTROLADOR DE ESTADÍSTICAS
 * ========================================
 *
 * Este módulo expone un único endpoint que devuelve conteos generales
 * de todas las colecciones del sistema. Es útil para poblar dashboards
 * y mostrar resúmenes de información al usuario autenticado.
 *
 * Estadísticas disponibles:
 *   - totalUsers        : Total de documentos en la colección 'users'
 *   - totalProducts     : Total de documentos en la colección 'products'
 *   - totalCategories   : Total de documentos en la colección 'categories'
 *   - totalSubcategories: Total de documentos en la colección 'subcategories'
 *
 * Características:
 *   - Usa Promise.all() para lanzar las 4 consultas en paralelo,
 *     reduciendo el tiempo de respuesta frente a hacerlas en secuencia.
 *   - No aplica filtro de activos: cuenta TODOS los documentos.
 *   - Accesible para todos los roles autenticados.
 */

// Modelos Mongoose: cada uno representa una colección en MongoDB.
// Se usan solo para invocar countDocuments() y obtener el total de registros.

// Usuario → colección 'users'         | Archivo: backend/models/User.js
const User = require('../models/User');

// Producto → colección 'products'     | Archivo: backend/models/Product.js
const Product = require('../models/Product');

// Categoría → colección 'categories'  | Archivo: backend/models/Category.js
const Category = require('../models/Category');

// Subcategoría → colección 'subcategories' | Archivo: backend/models/Subcategory.js
const Subcategory = require('../models/Subcategory');

/**
 * GET: Obtener estadísticas generales del sistema
 * 
 * GET /api/statistics
 * Auth: Bearer token requerido
 * Roles: Todos los roles autenticados (admin, coordinador, auxiliar)
 * 
 * Descripción:
 *   Retorna conteo total de documentos en cada colección.
 *   Las consultas se ejecutan en paralelo para mejor rendimiento.
 *   No aplica filtro de activos (cuenta todos los registros).
 * 
 * Retorna:
 *   {
 *     "totalUsers": número de usuarios totales,
 *     "totalProducts": número de productos totales,
 *     "totalCategories": número de categorías totales,
 *     "totalSubcategories": número de subcategorías totales
 *   }
 * 
 * Códigos de respuesta:
 *   - 200: OK, estadísticas obtenidas
 *   - 500: Error de base de datos
 * 
 * Ejemplo de respuesta:
 *   {
 *     "totalUsers": 15,
 *     "totalProducts": 342,
 *     "totalCategories": 8,
 *     "totalSubcategories": 24
 *   }
 */
const getStatistics = async (req, res) => { // Función async: req = petición HTTP, res = respuesta HTTP
  try { // Intenta obtener las estadísticas; si hay error lo captura el catch
    // Promise.all() lanza las 4 consultas a MongoDB al mismo tiempo.
    // Cada countDocuments() retorna el número total de documentos de su colección.
    // Los resultados llegan en el mismo orden en que se declararon.
    const [totalUsers, totalProducts, totalCategories, totalSubcategories] = await Promise.all([ // Ejecuta las 4 consultas en paralelo y espera a que todas terminen
      User.countDocuments(),            // Total de usuarios registrados
      Product.countDocuments(),         // Total de productos (activos e inactivos)
      Category.countDocuments(),        // Total de categorías (activas e inactivas)
      Subcategory.countDocuments()      // Total de subcategorías (activas e inactivas)
    ]);

    // Retornar estadísticas
    res.json({ // Envía respuesta HTTP 200 (por defecto) con los conteos en formato JSON
      totalUsers,        // Número de documentos en la colección 'users'
      totalProducts,     // Número de documentos en la colección 'products'
      totalCategories,   // Número de documentos en la colección 'categories'
      totalSubcategories // Número de documentos en la colección 'subcategories'
    });
  } catch (error) { // Captura errores de conexión a BD u otros inesperados
    console.error('Error al obtener estadísticas:', error); // Registra el error en el log del servidor
    res.status(500).json({  // Respuesta 500: error interno del servidor
      success: false,                           // Indica fallo en la operación
      message: 'Error al obtener estadísticas', // Mensaje de error para el cliente
      error: error.message                      // Detalle técnico del error
    });
  }
};

module.exports = { getStatistics }; // Exporta la función para usarla en el router de estadísticas (statisticsRoutes.js)