/**
 * Módulo de conexión a la base de datos MongoDB
 * 
 * Este archivo maneja la conexión a MongoDB usando Mongoose:
 * - Establece la conexión con la base de datos
 * - Configura las opciones de conexión
 * - Maneja errores de conexión
 * - Exporta la función connectDB para usarla en server.js
 */
// mongoose → librería ODM para conectar Node.js con MongoDB
// Se instala con: npm install mongoose
const mongoose = require('mongoose');

// DB_URI → URL de conexión a MongoDB extraída de config.js (que la lee del .env)
// Archivo: backend/config.js
const { DB_URI } = require('./config');

const connectDB = async () => { // Función async que establece la conexión a MongoDB; se llama en server.js al arrancar
    try { // Intenta conectar a MongoDB; si falla lo captura el catch
        await mongoose.connect(DB_URI, { // Establece la conexión usando la URL de config.js
            useNewUrlParser: true,       // Usa el nuevo parser de URL (evita advertencia de deprecación)
            useUnifiedTopology: true,    // Usa el nuevo motor de monitoreo de servidores
        });

        console.log('OK MongoDB conectado') // Imprime en consola confirmación de conexión exitosa

    } catch (err) { // Captura errores de conexión (URL incorrecta, MongoDB apagado, etc.)
        console.error('X Error de conexion a MongoDB: ', err.message); // Imprime el mensaje de error en consola
        process.exit(1); // Termina el proceso con código de error 1 (indica fallo); evita que el servidor corra sin BD
    }
};

module.exports = connectDB; // Exporta la función para usarla en server.js con: const connectDB = require('./database')