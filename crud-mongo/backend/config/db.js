/**
 * Configuración de conexión a la base de datos MongoDB
 *
 * Este archivo exporta la URL de conexión que usa Mongoose para conectarse a MongoDB.
 *
 * La URL se lee desde la variable de entorno MONGODB_URI definida en el archivo .env.
 * Si dicha variable no existe, se usa la URL local por defecto (entorno de desarrollo).
 */
module.exports = {
    /**
     * URL de conexión a MongoDB.
     * Fuente: variable de entorno MONGODB_URI en el archivo .env.
     * Valor por defecto: "mongodb://localhost:27017/crud-mongo"
     *   - localhost:27017 → servidor MongoDB corriendo localmente en el puerto estándar.
     *   - crud-mongo      → nombre de la base de datos que se usará.
     */
    url: process.env.MONGODB_URI || "mongodb://localhost:27017/crud-mongo"
};