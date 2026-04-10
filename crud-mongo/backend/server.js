/**
 * ========================================
 *  SERVIDOR PRINCIPAL - CRUD MONGODB
 * ========================================
 * 
 * Punto de entrada de la aplicación backend
 * Configura Express, conecta MongoDB y define rutas
 */

// dotenv → carga las variables del archivo .env al objeto process.env
// Se instala con: npm install dotenv  |  Debe llamarse PRIMERO antes de cualquier otro require
require('dotenv').config();

// express → framework web de Node.js para crear el servidor HTTP y manejar rutas
// Se instala con: npm install express
const express = require('express');

// mongoose → librería ODM para conectar y operar con MongoDB
// Se instala con: npm install mongoose
const mongoose = require('mongoose');

// cors → middleware para permitir peticiones desde dominios/puertos distintos (frontend en puerto 3001)
// Se instala con: npm install cors
const cors = require('cors');

// morgan → middleware de logging HTTP; imprime en consola cada petición recibida con método, URL y status
// Se instala con: npm install morgan
const morgan = require('morgan');

// config → objeto de configuración central (JWT, DB, roles)
// Archivo: backend/config.js
const config = require('./config');

// ========== VALIDACIONES INICIALES ==========
// Verificar que las variables de entorno requeridas estén definidas
if (!process.env.MONGODB_URI) { // Si MONGODB_URI no está en el .env, el servidor no puede conectarse a la BD
    console.error('\u274c ERROR: MONGODB_URI no está definida en .env'); // Imprime mensaje de error descriptivo
    process.exit(1); // Termina el proceso con código 1 (fallo); evita arrancar sin configuración de BD
}

if (!process.env.JWT_SECRET) { // Si JWT_SECRET no está en el .env, los tokens no podrían firmarse de forma segura
    console.error('\u274c ERROR: JWT_SECRET no está definida en .env'); // Imprime mensaje de error descriptivo
    process.exit(1); // Termina el proceso con código 1 (fallo); evita arrancar sin clave de autenticación
}

// ========== IMPORTAR RUTAS ==========
// authRoutes → endpoints de autenticación (signin, signup)
const authRoutes = require('./routes/authRoutes');

// userRoutes → endpoints CRUD de usuarios
const userRoutes = require('./routes/userRoutes');

// productRoutes → endpoints CRUD de productos
const productRoutes = require('./routes/productRoutes');

// categoryRoutes → endpoints CRUD de categorías
const categoryRoutes = require('./routes/categoryRoutes');

// subcategoryRoutes → endpoints CRUD de subcategorías
const subcategoryRoutes = require('./routes/subcategoryRoutes');

// statisticsRoutes → endpoint de estadísticas del sistema
const statisticsRoutes = require('./routes/statisticsRoutes');

// ========== INICIALIZAR EXPRESS ==========
const app = express(); // Crea la instancia de la aplicación Express

// ========== MIDDLEWARES GLOBALES ==========
// CORS: Permite solicitudes desde frontend en localhost:3001
app.use(cors({ // Registra el middleware CORS para todas las rutas
    origin: 'http://localhost:3001', // Solo permite peticiones desde el frontend en el puerto 3001
    credentials: true               // Permite el envío de cookies y headers de autenticación en las peticiones
}));

// Morgan: Registra todas las solicitudes HTTP en consola
app.use(morgan('dev')); // Registra cada petición HTTP con formato 'dev': método, URL, status, tiempo de respuesta

// Express JSON: Parsea bodies en formato JSON
app.use(express.json()); // Middleware que convierte el body de la petición de JSON string a objeto JavaScript

// Express URL Encoded: Soporta datos form-encoded
app.use(express.urlencoded({extended: true})); // Middleware que parsea datos enviados como formulario HTML (application/x-www-form-urlencoded)

// ========== CONEXIÓN A MONGODB ==========
mongoose.connect(process.env.MONGODB_URI) // Inicia la conexión a MongoDB usando la URL del .env
    .then(() => console.log('\u2705 MongoDB conectado correctamente')) // Si la conexión es exitosa, imprime confirmación
    .catch(err => { // Si la conexión falla, captura el error
        console.error('\u274c Error de conexión a MongoDB:', err.message); // Imprime el detalle del error
        process.exit(1); // Termina el proceso; el servidor no debe funcionar sin base de datos
    });

// ========== REGISTRAR RUTAS ==========
// Rutas de autenticación (login, register)
app.use('/api/auth', authRoutes); // Monta authRoutes en /api/auth → endpoints: POST /api/auth/signin, POST /api/auth/signup

// Rutas de usuarios (CRUD)
app.use('/api/users', userRoutes); // Monta userRoutes en /api/users → endpoints: GET, POST, PUT, DELETE /api/users

// Rutas de productos (CRUD)
app.use('/api/products', productRoutes); // Monta productRoutes en /api/products → endpoints: GET, POST, PUT, DELETE /api/products

// Rutas de categorías (CRUD)
app.use('/api/categories', categoryRoutes); // Monta categoryRoutes en /api/categories → endpoints CRUD de categorías

// Rutas de subcategorías (CRUD)
app.use('/api/subcategories', subcategoryRoutes); // Monta subcategoryRoutes en /api/subcategories → endpoints CRUD de subcategorías

// Rutas de estadísticas
app.use('/api/statistics', statisticsRoutes); // Monta statisticsRoutes en /api/statistics → endpoint GET /api/statistics

// ========== MANEJO DE ERRORES GENERAL ==========
// Middleware para rutas no encontradas (404)
app.use((req, res) => { // Se ejecuta solo si ningún middleware/ruta anterior respondió a la petición
    res.status(404).json({ // Respuesta 404: la ruta solicitada no existe en el servidor
        success: false,              // Indica que la petición no fue exitosa
        message: 'Ruta no encontrada' // Mensaje descriptivo para el cliente
    });
});

// ========== INICIAR SERVIDOR ==========
const PORT = process.env.PORT || 3000; // Usa el puerto del .env o el 3000 por defecto
app.listen(PORT, () => { // Inicia el servidor HTTP escuchando en el puerto especificado
    console.log(`\ud83d\ude80 Servidor corriendo en http://localhost:${PORT}`); // Imprime la URL del servidor al arrancar
});