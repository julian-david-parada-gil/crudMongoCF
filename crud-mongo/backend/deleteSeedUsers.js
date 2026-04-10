// Script para eliminar usuarios admin y coord de la base de datos
// Ejecutar con: node deleteSeedUsers.js (desde la carpeta backend)

// mongoose → librería ODM para conectar Node.js con MongoDB
const mongoose = require('mongoose');

// Modelo User → se usa para ejecutar deleteMany sobre la colección 'users'
// Archivo: backend/models/User.js
const User = require('./models/User');

// dbConfig → contiene la URL de conexión a MongoDB
// Archivo: backend/config/db.js
const dbConfig = require('./config/db');

async function deleteUsers() { // Función async que conecta a la BD, elimina los usuarios y cierra la conexión
  await mongoose.connect(dbConfig.url, { useNewUrlParser: true, useUnifiedTopology: true }); // Conecta a MongoDB usando la URL de dbConfig
  await User.deleteMany({ username: { $in: ['admin', 'coord'] } }); // Elimina PERMANENTEMENTE todos los documentos cuyo username sea 'admin' o 'coord'
  console.log('Usuarios admin y coord eliminados'); // Confirma en consola que la eliminación terminó
  mongoose.connection.close(); // Cierra la conexión a MongoDB para liberar recursos
}

deleteUsers().catch(err => { // Ejecuta la función; si lanza error lo captura el callback
  console.error(err);              // Imprime el error en consola
  mongoose.connection.close();     // Cierra la conexión incluso si hubo error
});
