/**
 * ========================================
 *  MODELO DE USUARIO (MongoDB Schema)
 * ========================================
 * 
 * Este modelo define la estructura de datos para usuarios en el sistema.
 * Los usuarios pueden tener diferentes roles con permisos específicos.
 * 
 * Características principales:
 *   - Autenticación con contraseña encriptada (bcrypt)
 *   - Sistema de roles basado en enum (admin, coordinador, auxiliar)
 *   - Soft delete con campo 'active'
 *   - Validación de email con patrón regex
 *   - Campos únicos (username, email) con índices
 *   - Timestamps automáticos (createdAt, updatedAt)
 * 
 * Middleware pre-save:
 *   - Encripta la contraseña automáticamente antes de guardar
 *   - No encripta si el campo password no cambió
 *   - Usa bcrypt con salt de 10 rondas (seguridad media-alta)
 * 
 * Roles y permisos:
 *   - admin: Acceso total a todas las funcionalidades
 *   - coordinador: Acceso a gestión de datos (usuarios, productos)
 *   - auxiliar: Acceso limitado (solo su propio perfil, lectura de datos)
 */

// mongoose → librería ODM para modelar documentos de MongoDB como objetos JavaScript
// Se instala con: npm install mongoose
const mongoose = require('mongoose');

// bcrypt → librería para encriptar contraseñas con hashing seguro
// Se instala con: npm install bcrypt
const bcrypt = require('bcrypt');

/**
 * SCHEMA DE USUARIO
 * 
 * Campos:
 *   - username (String): Nombre de usuario único, requerido
 *   - email (String): Email único, lowercase, validado con regex
 *   - password (String): Contraseña encriptada, nunca se devuelve en queries
 *   - role (String): Rol del usuario (admin, coordinador, auxiliar)
 *   - active (Boolean): Indicador de soft delete (true = activo)
 *   - createdAt (Date): Timestamp de creación (automático)
 *   - updatedAt (Date): Timestamp de última actualización (automático)
 */
const userSchema = new mongoose.Schema({ // Define la estructura del documento en la colección 'users'
    // Nombre de usuario - debe ser único y único en toda la BD
    username: { // Campo nombre de usuario: identificador único del usuario en el sistema
        type: String,   // El valor debe ser texto
        required: true, // Campo obligatorio, no puede estar vacío
        unique: true,   // MongoDB crea índice único: no pueden existir dos usuarios con el mismo username
        trim: true      // Elimina espacios en blanco al inicio y al final
    },

    // Email - debe ser único, válido, en minúsculas y limpio
    email: { // Campo email: dirección de correo electrónico única del usuario
        type: String,   // El valor debe ser texto
        required: true, // Campo obligatorio
        unique: true,   // MongoDB crea índice único: no pueden existir dos usuarios con el mismo email
        lowercase: true,    // Convierte automáticamente a minúsculas antes de guardar (ej: 'USER@EMAIL.COM' → 'user@email.com')
        trim: true,         // Elimina espacios en blanco al inicio y al final
        match: [/\S+@\S+\.\S+/, 'El correo no es válido']  // Regex: valida formato básico de email; da error si no coincide
    },

    // Contraseña - requerida, mínimo 6 caracteres
    // select: false previene que se retorne por defecto en queries
    password: { // Campo contraseña: almacena el hash bcrypt (nunca la contraseña en texto plano)
        type: String,   // El valor debe ser texto (será el hash de bcrypt)
        required: true, // Campo obligatorio
        minlength: 6,   // La contraseña original debe tener mínimo 6 caracteres antes de encriptarse
        select: false   // Excluye este campo de todas las consultas por defecto; se incluye solo con .select('+password')
    },

    // Rol del usuario - enum restringe a valores específicos
    role: { // Campo rol: define los permisos del usuario en el sistema
        type: String,  // El valor debe ser texto
        enum: ['admin', 'coordinador', 'auxiliar'],  // Solo estos tres valores son válidos; Mongoose rechaza cualquier otro
        default: 'auxiliar'  // Si no se especifica rol, el nuevo usuario será auxiliar (rol más restrictivo)
    },

    // Bandera de soft delete
    active: { // Campo estado lógico: permite desactivar usuarios sin eliminarlos de la BD
        type: Boolean, // El valor debe ser true o false
        default: true  // Nuevos usuarios comienzan activos automáticamente
    }
}, {
    timestamps: true,   // Agrega createdAt (fecha de registro) y updatedAt (última modificación) automáticamente
    versionKey: false   // No incluir el campo __v (versión interna de Mongoose) en los documentos
});

// ===== MIDDLEWARE PRE-SAVE =====
/**
 * PRE-SAVE MIDDLEWARE: Encriptar contraseña
 * 
 * Se ejecuta automáticamente ANTES de guardar un documento User en la BD.
 * 
 * Lógica:
 *   1. Si el campo password no fue modificado, continúa sin hacer nada
 *   2. Genera un "salt" (valor aleatorio) con 10 rondas de complejidad
 *   3. Encripta la contraseña usando bcrypt con el salt
 *   4. Reemplaza la contraseña con la versión encriptada
 *   5. Continúa con el guardado normal
 * 
 * Seguridad:
 *   - bcrypt es resistente a ataques de fuerza bruta
 *   - 10 rondas de salt proporciona seguridad media-alta
 *   - Solo se encripta si la contraseña realmente cambió
 * 
 * Casos de uso:
 *   - Creación de nuevo usuario: Encripta su contraseña inicial
 *   - Actualización con nuevo password: Re-encripta la nueva contraseña
 *   - Actualización sin cambio de password: Salta la encriptación
 */
userSchema.pre('save', async function(next) { // Se ejecuta automáticamente ANTES de cada .save() en un documento User
    // Si el password no fue modificado, no encriptar
    if (!this.isModified('password')) return next(); // isModified() verifica si el campo 'password' cambió; si no, salta la encriptación y continúa

    try { // Intenta encriptar el password; si falla lo captura el catch
        // Generar salt con complejidad de 10 rondas
        // (mayor número = más seguro pero más lento)
        const salt = await bcrypt.genSalt(10); // Genera un valor aleatorio (salt) con 10 rondas de complejidad para aumentar la seguridad del hash
        
        // Encriptar el password con el salt generado
        this.password = await bcrypt.hash(this.password, salt); // Reemplaza el password en texto plano con su versión encriptada usando bcrypt
        
        // Continuar con el guardado normal
        next(); // Encriptación exitosa, pasa el control al siguiente middleware o al guardado en MongoDB

    } catch (error) { // Captura errores de bcrypt.genSalt o bcrypt.hash
        // Si hay error en encriptación, pasar error a siguiente middleware
        next(error); // Pasa el error al siguiente manejador, abortando el guardado del documento
    }
});

/**
 * Crear y exportar modelo User
 * 
 * Mongoose automáticamente:
 *   - Convierte el nombre 'User' a colección 'users' (plural, lowercase)
 *   - Crea índices para campos unique
 *   - Aplica validaciones del schema
 */
module.exports = mongoose.model('User', userSchema); // Registra el modelo 'User' en Mongoose y lo exporta para usarlo en controladores y middlewares