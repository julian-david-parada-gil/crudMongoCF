/**
 * Archivo de configuración central del backend
 * 
 * Este archivo centraliza todas las configuraciones principales de la aplicación:
 * - Configuración de JWT (tokens de autenticación)
 * - Configuración de conexión a MongoDB
 * - Definición de roles del sistema (admin, coordinador, auxiliar)
 * 
 * Las variables de entorno tienen prioridad sobre los valores por defecto
 */
/**
 * Archivo de configuración central del backend
 * 
 * Este archivo centraliza todas las configuraciones principales de la aplicación:
 * - Configuración de JWT (tokens de autenticación)
 * - Configuración de conexión a MongoDB
 * - Definición de roles del sistema (admin, coordinador, auxiliar)
 * 
 * Las variables de entorno tienen prioridad sobre los valores por defecto
 */
module.exports = { // Exporta el objeto de configuración para usarlo en otros módulos con require('./config')
    //1. configuracion de JWT
    SECRET: process.env.JWT_SECRET || 'tu_clave_secreta_para_desarrollo', // Clave secreta para firmar/verificar tokens JWT; se lee del .env o usa valor por defecto en desarrollo
    TOKEN_EXPRIATION: process.env.TOKEN_EXPIRATION || '24h', // Tiempo de expiración del token JWT; se lee del .env o usa 24 horas por defecto
    
    //2. config de base de datos
    DB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/crud-mongo', // URL de conexión a MongoDB; se lee del .env o conecta al servidor local con la BD 'crud-mongo'
    DB: { // Objeto con la configuración completa de la BD (URL + opciones de conexión)
        URL: process.env.MONGODB_URI || 'mongodb://localhost:27017/crud-mongo', // URL de MongoDB; mismo valor que DB_URI, disponible como DB.URL
        OPTIONS: { // Opciones que se pasan a mongoose.connect() para evitar advertencias de deprecación
            useNewUrlParser: true,       // Usa el nuevo parser de URL de MongoDB (evita advertencia de deprecación)
            useUnifiedTopology: true     // Usa el nuevo motor de monitoreo de servidores (evita advertencia de deprecación)
        }
    },

    //3. Roles del sistema (deben coincidir con tu implementacion)
    ROLES:{ // Objeto que centraliza los nombres de roles; evita errores tipográficos al usar constantes en lugar de strings
        ADMIN: 'admin',           // Rol administrador: acceso total a todas las funcionalidades
        COORDINADOR: 'coordinador', // Rol coordinador: acceso a gestión de datos
        AUXILIAR: 'auxiliar'      // Rol auxiliar: acceso limitado (solo lectura y perfil propio)
    }
};