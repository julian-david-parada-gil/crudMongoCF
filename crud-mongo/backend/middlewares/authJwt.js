/**
 * ========================================
 *  MIDDLEWARE DE VERIFICACIÓN JWT
 * ========================================
 * 
 * Middleware para verificar y validar tokens JWT en las solicitudes.
 * Se usa en todas las rutas protegidas para autenticar usuarios.
 * 
 * Características:
 *   - Soporta dos formatos de token:
 *     1. Authorization: Bearer <token> (estándar REST)
 *     2. x-access-token (header personalizado)
 *   - Extrae información del token (id, role, email)
 *   - La adjunta a req.userId, req.userRole, req.userEmail para uso posterior
 *   - Manejo de errores con códigos 403/401 apropiados
 * 
 * Flujo:
 *   1. Lee el header Authorization o x-access-token
 *   2. Extrae el token (quita "Bearer " si es necesario)
 *   3. Verifica el token con JWT_SECRET
 *   4. Si es válido: Continúa al siguiente middleware
 *   5. Si es inválido: Retorna 401 Unauthorized
 *   6. Si falta: Retorna 403 Forbidden
 * 
 * Validación de token:
 *   - Verifica firma criptográfica
 *   - Comprueba que no haya expirado
 *   - Extrae payload: { id, role, email }
 */

// jsonwebtoken → librería para verificar y decodificar tokens JWT
// Se instala con: npm install jsonwebtoken
const jwt = require('jsonwebtoken');

// config → contiene la clave secreta (secret) para verificar la firma del token
// Archivo: backend/config/auth.config.js  (los valores vienen del archivo .env)
const config = require('../config/auth.config');

/**
 * MIDDLEWARE: Verificar Token JWT
 * 
 * Funciónalidad:
 *   - Busca token en dois ubicaciones posibles (orden de precedencia):
 *     1. Header Authorization con formato "Bearer <token>"
 *     2. Header x-access-token
 *   - Si encuentra token: Verifica su validez
 *   - Si no encuentra: Retorna 403 Forbidden
 *   - Si token es inválido/expirado: Retorna 401 Unauthorized
 *   - Si válido: Adjunta datos del usuario a req y continúa
 * 
 * Headers soportados:
 *   - Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *   - x-access-token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 * 
 * Propiedades del request después del middleware:
 *   - req.userId (string): ID del usuario MongoDB
 *   - req.userRole (string): Rol del usuario (admin, coordinador, auxiliar)
 *   - req.userEmail (string): Email del usuario
 * 
 * Errores manejados:
 *   - 403 Forbidden: Token no proporcionado
 *   - 401 Unauthorized: Token inválido, expirado, o con firma incorrecta
 */
const verifyTokenFn = (req, res, next) => { // Middleware sinónimo; next = función que pasa al siguiente middleware
    try { // Intenta verificar el token; si jwt.verify falla, lo captura el catch
        // Soportar dos formatos: Authorization: Bearer <token> o x-access-token
        let token = null; // Variable que almacenará el token extraído del header
        
        // Formato 1: Authorization: Bearer <token>
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) { // Verifica que el header existe y tiene el formato correcto
            // Extraer token quitando "Bearer " (7 caracteres)
            token = req.headers.authorization.substring(7); // substring(7) elimina los primeros 7 caracteres ("Bearer ")
        } 
        // Formato 2: x-access-token: <token>
        else if (req.headers['x-access-token']) { // Formato alternativo usando header personalizado
            token = req.headers['x-access-token']; // El token viene directamente sin prefijo
        }
        
        // Si no se encontró token, rechazar solicitud
        if (!token) { // Si ninguno de los dos formatos estaba presente en los headers
            return res.status(403).json({ // Respuesta 403: Forbidden (no hay credencial)
                success: false,                      // Indica que la verificación falló
                message: 'Token no proporcionado'    // Informa al cliente que debe enviar un token
            });
        }

        // Verificar el token con la clave secreta
        const decoded = jwt.verify(token, config.secret); // Comprueba la firma y expiración; si falla lanza excepción
        
        // Adjuntar información del usuario al request object
        // para que otros middlewares y rutas puedan acceder a ella
        req.userId = decoded.id;       // ID de MongoDB del usuario (del payload del token)
        req.userRole = decoded.role;   // Rol del usuario: admin, coordinador o auxiliar
        req.userEmail = decoded.email; // Email del usuario autenticado
        
        // Token válido, continuar al siguiente middleware/ruta
        next(); // Pasa el control al siguiente middleware o controlador de la cadena
        
    } catch (error) { // Captura errores de jwt.verify (TokenExpiredError, JsonWebTokenError, etc.)
        // Token inválido, expirado, o con firma incorrecta
        return res.status(401).json({ // Respuesta 401: Unauthorized (credencial inválida)
            success: false,          // Indica que la verificación falló
            message: 'Token inválido o expirado', // Mensaje de error para el cliente
            error: error.name        // Tipo de error JWT: JsonWebTokenError, TokenExpiredError, etc.
        });
    }
};

// ===== VALIDACIÓN DE FUNCIÓN =====
/**
 * Verificar que verifyTokenFn sea una función válida
 * 
 * Esto es una validación de seguridad para asegurar que el middleware
 * se export correctamente. Si algo sale mal en su definición,
 * lanzará un error en tiempo de carga del módulo.
 */
if (typeof verifyTokenFn !== 'function') { // Guarda en tiempo de carga: verifica que la función se definió correctamente
    console.error('[AuthJWT] ERROR: verifyTokenFn no es una función'); // Registra el error crítico en el log del servidor
    throw new Error('verifyTokenFn debe ser una función'); // Detiene la carga del módulo con un error descriptivo
}

/**
 * Exportar el middleware
 * 
 * Uso en rutas:
 *   router.get('/protected-route', verifyToken, controller.method);
 */
module.exports = {
    verifyToken: verifyTokenFn // Exporta el middleware con el nombre verifyToken para usar en las rutas
};
