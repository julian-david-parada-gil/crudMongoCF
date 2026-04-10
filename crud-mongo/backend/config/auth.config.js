/**
 * Configuración de autenticación y seguridad
 *
 * Este archivo centraliza los parámetros usados para:
 *  - Firmar y verificar tokens JWT (JSON Web Tokens)
 *  - Controlar la duración de las sesiones
 *  - Encriptar contraseñas con bcrypt
 *
 * Los valores se leen primero desde variables de entorno (archivo .env).
 * Si una variable no está definida en .env, se usa el valor por defecto indicado.
 */
require('dotenv').config(); // Carga las variables definidas en el archivo .env al objeto process.env

module.exports = {
    /**
     * Clave secreta para firmar los tokens JWT.
     * Fuente: variable de entorno JWT_SECRET en el archivo .env.
     * Valor por defecto: "tusecretoparalostokens" (solo para desarrollo, cambiar en producción).
     */
    secret: process.env.JWT_SECRET || "tusecretoparalostokens",

    /**
     * Tiempo de expiración del token de acceso, expresado en segundos.
     * Fuente: variable de entorno JWT_EXPIRATION en el archivo .env.
     * Valor por defecto: 86400 segundos = 24 horas.
     * Cuando el token expira, el usuario debe iniciar sesión de nuevo o usar el refresh token.
     */
    jwtExpiration: process.env.JWT_EXPIRATION || 86400,

    /**
     * Tiempo de expiración del refresh token, expresado en segundos.
     * Valor fijo: 604800 segundos = 7 días.
     * El refresh token se usa para obtener un nuevo token de acceso sin volver a ingresar credenciales.
     */
    jwtRefresh: 604800,

    /**
     * Número de rondas de sal (salt rounds) usadas por bcrypt para encriptar contraseñas.
     * Fuente: variable de entorno SALT_ROUNDS en el archivo .env.
     * Valor por defecto: 8. A mayor número, más seguro pero más lento.
     */
    saltRounds: process.env.SALT_ROUNDS || 8
};