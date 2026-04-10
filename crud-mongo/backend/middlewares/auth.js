/**
 * ========================================
 *  MIDDLEWARE DE AUTENTICACIÓN JWT
 * ========================================
 * 
 * Verifica que el usuario tenga un token JWT válido
 * y carga los datos del usuario en req.user
 */

// jsonwebtoken → librería para verificar y decodificar tokens JWT
// Se instala con: npm install jsonwebtoken
const jwt = require('jsonwebtoken');

// Modelo User → se usa para buscar al usuario en MongoDB con el ID del token
// Archivo: backend/models/User.js
const User = require('../models/User');

/**
 * Middleware: Autenticar usuario
 * 
 * Valida el token Bearer en el header Authorization
 * Si es válido, carga el usuario en req.user
 * Si no es válido o no existe, retorna 401 Unauthorized
 */
exports.authenticate = async (req, res, next) => { // Middleware async exportado; next = función que pasa al siguiente middleware/controlador
    try { // Intenta autenticar; si hay error (token inválido, expirado, etc.) lo captura el catch
        // Extraer token del header: "Bearer <token>"
        const token = req.header('Authorization')?.replace('Bearer ', ''); // Lee el header Authorization y quita el prefijo "Bearer " para obtener solo el token

        // Si no hay token, rechazar solicitud
        if (!token) { // Si el header no existe o estaba vacío tras el replace
            return res.status(401).json({ // Respuesta 401: Unauthorized (no se proporcionó credencial)
                success: false,                                      // Indica que la autenticación falló
                message: 'Token de autenticación requerido',         // Informa al cliente que falta el token
                details: 'Incluye: Authorization: Bearer <token>'    // Instrucción de cómo enviar el token
            });
        }

        // Verificar y decodificar el token
        const decoded = jwt.verify(token, process.env.JWT_SECRET); // Comprueba firma y expiración; si falla lanza excepción capturada en el catch
        
        // Buscar el usuario en la base de datos
        const user = await User.findById(decoded.id); // Busca en la colección 'users' el documento cuyo _id coincide con el ID del payload del token

        // Si el usuario no existe (fue eliminado desde que se emitió el token)
        if (!user) { // findById retorna null si el usuario fue eliminado de la BD después de emitir el token
            return res.status(401).json({ // Respuesta 401: el token era válido pero el usuario ya no existe
                success: false,                                          // Indica que la autenticación falló
                message: 'Usuario no encontrado o ha sido eliminado'     // Informa que el usuario fue eliminado
            });
        }

        // Cargar el usuario en el request objeto para usar en siguientes middlewares/controladores
        req.user = user; // Adjunta el documento completo del usuario al objeto request para uso posterior
        
        // Llamar al siguiente middleware/controller
        next(); // Pasa el control al siguiente middleware o controlador en la cadena de Express

    } catch (error) { // Captura errores de jwt.verify (token expirado, firma incorrecta, etc.)
        // Token inválido, expirado, o error al decodificar
        let message = 'Token inválido o expirado'; // Mensaje genérico por defecto
        if (error.name === 'TokenExpiredError') { // Error específico: el token superó su tiempo de vida (jwtExpiration)
            message = 'Token expirado. Por favor inicia sesión nuevamente.';
        } else if (error.name === 'JsonWebTokenError') { // Error específico: token malformado o firma incorrecta
            message = 'Token inválido o malformado.';
        }

        return res.status(401).json({ // Respuesta 401: credencial inválida
            success: false,       // Indica que la autenticación falló
            message: message,     // Mensaje descriptivo según el tipo de error
            error: error.message  // Detalle técnico del error de JWT
        });
    }
};

/**
 * Middleware: Autorizar por rol
 * 
 * Verifica que el usuario tiene uno de los roles requeridos
 * Se usa después del middleware authenticate
 * 
 * @param {Array} roles - Array de roles permitidos ej: ['admin', 'coordinador']
 * @return {Function} Middleware function
 * 
 * Uso: app.delete('/api/products/:id', authenticate, authorize(['admin']))
 */
exports.authorize = (roles) => { // Función factory: recibe el array de roles permitidos y retorna un middleware
    return (req, res, next) => { // Middleware real que Express ejecutará en cada petición
        // Verificar si el rol del usuario está en la lista de roles permitidos
        if (!roles.includes(req.user.role)) { // req.user.role fue establecido por authenticate(); si no está en la lista, acceso denegado
            return res.status(403).json({ // Respuesta 403: Forbidden (autenticado pero sin permiso)
                success: false,                                                          // Indica que la autorización falló
                message: 'No tienes autorización para esta acción',                      // Mensaje principal de error
                requiredRoles: roles,                                                    // Lista de roles que sí tienen acceso
                currentRole: req.user.role,                                              // Rol que tiene el usuario actualmente
                details: `Tu rol es "${req.user.role}" pero se requiere uno de: ${roles.join(', ')}` // Explicación detallada
            });
        }
        
        // Si el usuario tiene permiso, continuar
        next(); // Pasa el control al siguiente middleware o controlador
    };
};