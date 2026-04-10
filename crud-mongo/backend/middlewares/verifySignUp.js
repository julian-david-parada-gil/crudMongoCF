/**
 * ========================================
 *  MIDDLEWARE DE VALIDACIÓN DE SIGNUP
 * ========================================
 * 
 * Middlewares para validar datos durante el proceso de registro de nuevos usuarios.
 * Se ejecutan en la ruta POST /api/auth/signup DESPUÉS de verificar el token.
 * 
 * Validaciones realizadas:
 *   1. checkDuplicateUsernameOrEmail: Verifica unicidad de username y email
 *   2. checkRolesExisted: Valida que el rol solicitado sea válido
 * 
 * Flujo de signup:
 *   1. Cliente envía POST /api/auth/signup con datos
 *   2. verifyToken confirma que usuario autenticado es admin
 *   3. checkRole('admin') verifica que es admin
 *   4. checkDuplicateUsernameOrEmail valida unicidad
 *   5. checkRolesExisted valida rol
 *   6. authController.signup crea el usuario si todo es válido
 * 
 * Errores retornados:
 *   - 400: Username/email duplicado o rol inválido
 *   - 500: Error de base de datos
 */

// Modelo User → se usa para consultar si ya existe un usuario con el mismo username o email
// Archivo: backend/models/User.js
const User = require('../models/User');

/**
 * MIDDLEWARE: Verificar que username y email sean únicos
 * 
 * Validaciones:
 *   - Username no debe existir en la BD
 *   - Email no debe existir en la BD (case-insensitive)
 *   - Ambos campos deben estar presentes en el request
 * 
 * Búsqueda:
 *   - Usa operador MongoDB $or para verificar ambas condiciones en una sola query
 *   - Más eficiente que dos búsquedas separadas
 * 
 * @param {Object} req - Request object con req.body{username, email}
 * @param {Object} res - Response object
 * @param {Function} next - Callback al siguiente middleware
 * 
 * Respuestas:
 *   - 400: Si username/email falta o ya existe
 *   - 500: Error al consultar la BD
 *   - next(): Si validación es correcta
 */
const checkDuplicateUsernameOrEmail = async (req, res, next) => { // Middleware async; next = pasa al siguiente paso de la cadena
    try { // Intenta validar unicidad; si hay error de BD lo captura el catch
        // Validar que ambos campos están presentes
        if (!req.body.username || !req.body.email) { // Si username o email no vienen en el body de la petición
            return res.status(400).json({ // Respuesta 400: datos incompletos
                success: false,                              // Indica que la validación falló
                message: 'Username y email son requeridos'   // Informa qué campos faltan
            });
        }

        // Buscar usuario existente con IGUAL username O email
        const user = await User.findOne({ // Consulta la colección 'users' con el operador $or
            $or: [ // Operador MongoDB: retorna el primer documento que cumpla al menos una condición
                { username: req.body.username }, // Condición 1: ya existe ese nombre de usuario
                { email: req.body.email }         // Condición 2: ya existe ese email
            ]
        }).exec(); // .exec() ejecuta la query y retorna una Promise

        // Si encuentra un usuario, retornar error
        if (user) { // findOne retorna el documento si encuentra coincidencia, o null si no hay
            return res.status(400).json({ // Respuesta 400: conflicto de datos
                success: false,                                   // Indica que la validación falló
                message: 'Error, usuario o email ya existentes'   // Informa que el username o email ya están en uso
            });
        }

        // No hay duplicados, continuar
        next(); // Pasa el control al siguiente middleware de la cadena (checkRolesExisted o el controlador)

    } catch (err) { // Captura errores de conexión a MongoDB u otros inesperados
        console.error('[verifySignUp] Error en checkDuplicateUsernameOrEmail:', err); // Registra el error en el log del servidor
        return res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                              // Indica fallo en la operación
            message: 'Error al verificar credenciales',  // Mensaje de error para el cliente
            error: err.message                           // Detalle técnico del error
        });
    }
};

/**
 * MIDDLEWARE: Verificar que el rol solicitado sea válido
 * 
 * Roles válidos en el sistema:
 *   - 'admin': Administrador total
 *   - 'coordinador': Gestor de datos
 *   - 'auxiliar': Usuario básico (solo lectura)
 * 
 * Características:
 *   - Permite pasar un solo rol (string) o array de roles
 *   - Filtra y rechaza roles inválidos
 *   - Si algún rol es inválido, rechaza TODO el request
 *   - Si campo role no está presente, permite continuar (default será 'auxiliar')
 * 
 * @param {Object} req - Request object con req.body{role, ...}
 * @param {Object} res - Response object
 * @param {Function} next - Callback al siguiente middleware
 * 
 * Respuestas:
 *   - 400: Si algún rol es inválido
 *   - next(): Si todos los roles son válidos o role no está especificado
 */
const checkRolesExisted = (req, res, next) => { // Middleware síncrono; next = pasa al siguiente paso de la cadena
    // Lista blanca de roles válidos en el sistema
    const validRoles = ['admin', 'coordinador', 'auxiliar']; // Únicos valores permitidos para el campo role

    // Si role está presente en el request
    if (req.body.role) { // Si el cliente envíó un campo role en el body
        // Convertir a array si es string (soporta ambos formatos)
        const roles = Array.isArray(req.body.role) ? req.body.role : [req.body.role]; // Normaliza: si es string lo envuelve en array para iterar uniformemente

        // Filtrar roles que AREN'T en la lista válida
        const invalidRoles = roles.filter(role => !validRoles.includes(role)); // Crea array con solo los roles que NO están en la lista blanca
        
        // Si hay roles inválidos, rechazar
        if (invalidRoles.length > 0) { // Si invalidRoles no está vacío, hay al menos un rol inválido
            return res.status(400).json({ // Respuesta 400: rol no válido
                success: false,                                           // Indica que la validación falló
                message: `Rol(es) no válidos: ${invalidRoles.join(', ')}` // Lista los roles inválidos que se intentaron usar
            });
        }
    }

    // Todos los roles son válidos (o no se especificó), continuar
    next(); // Pasa el control al controlador de signup (authController.signup)
};

/**
 * Exportar middlewares
 * 
 * Uso en rutas:
 *   router.post('/signup',
 *       verifyToken,
 *       checkRole('admin'),
 *       checkDuplicateUsernameOrEmail,
 *       checkRolesExisted,
 *       authController.signup
 *   );
 */
module.exports = {
    checkDuplicateUsernameOrEmail, // Valida que username y email no estén duplicados en la BD
    checkRolesExisted              // Valida que el rol enviado sea uno de los permitidos en el sistema
};