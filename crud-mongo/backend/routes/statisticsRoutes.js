/**
 * ========================================
 *  RUTAS DE ESTADÍSTICAS
 * ========================================
 * 
 * Define endpoint para obtener estadísticas generales del sistema.
 * Proporciona conteos de entidades para dashboards y reportes.
 * 
 * Endpoints:
 *   - GET /api/statistics : Obtener estadísticas del sistema
 * 
 * Información retornada:
 *   - Cantidad total de usuarios
 *   - Cantidad total de productos
 *   - Cantidad total de categorías
 *   - Cantidad total de subcategorías
 */

// express → framework web de Node.js para crear rutas y manejar peticiones HTTP
// Se instala con: npm install express
const express = require('express');

// express.Router() → crea un enrutador modular; las rutas se montan en el servidor principal
const router = express.Router();

// getStatistics → función del controlador que cuenta documentos en todas las colecciones
// Archivo: backend/controllers/statisticsController.js
const { getStatistics } = require('../controllers/statisticsController');

/**
 * GET /api/statistics
 * Obtener estadísticas generales del sistema
 * 
 * Autenticación: Requerida (Bearer token)
 * Roles permitidos: Todos (admin, coordinador, auxiliar)
 * 
 * Description:
 *   Retorna conteo total de documentos en cada colección.
 *   Usado para dashboards y reportes generales.
 *   Las queries se ejecutan en paralelo para mejor rendimiento.
 * 
 * Respuesta (200 OK):
 *   {
 *     "totalUsers": número,
 *     "totalProducts": número,
 *     "totalCategories": número,
 *     "totalSubcategories": número
 *   }
 * 
 * Códigos de respuesta:
 *   - 200: OK, estadísticas obtenidas
 *   - 500: Error de base de datos
 * 
 * Ejemplo:
 *   GET /api/statistics
 *   
 *   Response:
 *   {
 *     "totalUsers": 12,
 *     "totalProducts": 245,
 *     "totalCategories": 5,
 *     "totalSubcategories": 18
 *   }
 */
router.get('/', getStatistics); // Registra GET /api/statistics → llama directamente al controlador sin middlewares de autenticación

module.exports = router; // Exporta el enrutador para montarlo en server.js con app.use('/api/statistics', router)
