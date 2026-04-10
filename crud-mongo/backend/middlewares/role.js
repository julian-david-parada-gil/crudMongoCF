/**
 * ========================================
 *  MIDDLEWARE DE CONTROL DE ROLES
 * ========================================
 * 
 * Middleware para verificar que el usuario autenticado tiene los permisos
 * necesarios para acceder a una ruta específica.
 * 
 * Características:
 *   - Función factory checkRole() que permite especificar roles permitidos
 *   - Funciones Helper para roles específicos (isAdmin, isCoordinador, etc)
 *   - Requiere que verifyToken() se haya ejecutado primero
 *   - Mensajes de error descriptivos
 * 
 * Flujo:
 *   1. Verifica que req.userRole existe (establecido por verifyToken)
 *   2. Compara req.userRole contra lista de roles permitidos
 *   3. Si está en la lista: Continúa
 *   4. Si no está: Retorna 403 Forbidden con mensaje descriptivo
 *   5. Si no existe userRole: Retorna 401 (token corrupto)
 * 
 * Uso:
 *   - checkRole('admin') : Solo admin
 *   - checkRole('admin', 'coordinador') : Admin o coordinador
 *   - checkRole('admin', 'coordinador', 'auxiliar') : Todos
 * 
 * Roles en el sistema:
 *   - admin: Acceso total a todas las funcionalidades
 *   - coordinador: Acceso a gestión de datos (productos, usuarios, etc)
 *   - auxiliar: Acceso limitado (solo lectura y perfil personal)
 */

/**
 * FACTORY FUNCTION: checkRole
 * 
 * Retorna un middleware que verifica si el usuario tiene uno de los roles permitidos.
 * 
 * @param {...string} allowedRoles - Roles permitidos para acceder a la ruta
 * @returns {Function} Middleware de Express
 * 
 * Ejemplo:
 *   checkRole('admin', 'coordinador')
 *   → Retorna middleware que permite solo admin o coordinador
 * 
 * Error si usuario no tiene permisos:
 *   - 403 Forbidden: "Permisos insuficientes. Se requiere: admin o coordinador"
 */
/**
 * FACTORY FUNCTION: checkRole
 * 
 * Retorna un middleware que verifica si el usuario tiene uno de los roles permitidos.
 * 
 * @param {...string} allowedRoles - Roles permitidos para acceder a la ruta
 * @returns {Function} Middleware de Express
 * 
 * Ejemplo:
 *   checkRole('admin', 'coordinador')
 *   → Retorna middleware que permite solo admin o coordinador
 * 
 * Error si usuario no tiene permisos:
 *   - 403 Forbidden: "Permisos insuficientes. Se requiere: admin o coordinador"
 */
const checkRole = (...allowedRoles) => { // Función factory con rest params: recibe uno o más roles como argumentos separados
    return (req, res, next) => { // Retorna el middleware real que Express ejecutará en cada petición
        // Validar que el usuario fue autenticado y verifyToken ejecutado
        // (req.userRole es establecido por verifyToken middleware)
        if(!req.userRole) { // Si req.userRole no existe, verifyToken no se ejecutó antes o el token estaba corrupto
            return res.status(401).json({ // Respuesta 401: Unauthorized (sin datos de autenticación)
                success: false,                      // Indica que la operación falló
                message:'Token inválido o expirado'  // Informa que faltó el paso de verificación de token
            });
        }

        // Verificar si el rol del usuario está en la lista de roles permitidos
        if(!allowedRoles.includes(req.userRole)){ // req.userRole es el rol del token; allowedRoles son los roles autorizados para esta ruta
            return res.status(403).json({ // Respuesta 403: Forbidden (autenticado pero sin permiso)
                success: false,                                                              // Indica que la autorización falló
                // Mensaje descriptivo: "Se requiere: admin o coordinador"
                message:`Permisos insuficientes. Se requiere: ${allowedRoles.join(' o ')}` // Lista los roles aceptados separados por " o "
            });
        }

        // Usuario tiene permiso, continuar
        next(); // Pasa el control al siguiente middleware o controlador de la cadena
    };
};

// ===== FUNCIONES HELPER PARA ROLES ESPECÍFICOS =====
/**
 * Verificar que el usuario es administrador
 * 
 * Uso:
 *   router.delete('/admin-only', verifyToken, isAdmin, controller.method);
 */
const isAdmin = (req, res, next) => { // Helper: middleware preconfigurado para el rol 'admin'
    return checkRole('admin')(req, res, next); // Invoca checkRole con 'admin' y le pasa los argumentos de Express
};

/**
 * Verificar que el usuario es coordinador
 * 
 * Uso:
 *   router.post('/coordinador-area', verifyToken, isCoordinador, controller.method);
 */
const isCoordinador = (req, res, next) => { // Helper: middleware preconfigurado para el rol 'coordinador'
    return checkRole('coordinador')(req, res, next); // Invoca checkRole con 'coordinador' y le pasa los argumentos de Express
};

/**
 * Verificar que el usuario es auxiliar
 * 
 * Nota: Raramente usado porque auxiliar es el rol más restrictivo
 */
const isAuxiliar = (req, res, next) => { // Helper: middleware preconfigurado para el rol 'auxiliar'
    return checkRole('auxiliar')(req, res, next); // Invoca checkRole con 'auxiliar' y le pasa los argumentos de Express
};

/**
 * Exportar funciones disponibles
 * 
 * Uso en rutas:
 *   - checkRole('admin', 'coordinador') : Forma flexible
 *   - isAdmin : Forma específica
 *   - isCoordinador
 *   - isAuxiliar
 */
module.exports = {
    checkRole,     // Función factory flexible para uno o más roles
    isAdmin,       // Helper para verificar rol admin
    isCoordinador, // Helper para verificar rol coordinador
    isAuxiliar     // Helper para verificar rol auxiliar
};