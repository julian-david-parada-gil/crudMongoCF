/**
 * ========================================
 *  MODELO DE SUBCATEGORÍA (MongoDB Schema)
 * ========================================
 * 
 * Define la estructura de una subcategoría.
 * Las subcategorías son entidades hijo que pertenecen a una categoría padre.
 * Los productos pueden relacionarse tanto con categoría como con subcategoría.
 * 
 * Estructura jerárquica:
 *   Categoría
 *     └── Subcategoría
 *           └── Productos
 * 
 * Características:
 *   - Nombre único a nivel de BD
 *   - Obligatoriamente pertenece a una categoría padre (relación)
 *   - Descripción detallada
 *   - Soft delete con campo 'active'
 *   - Validación de duplicados en post-save
 *   - Timestamps automáticos
 * 
 * Validación de errores:
 *   - Middleware post-save captura errores de violación de índice único
 *   - Proporciona mensaje personalizado si nombre ya existe
 * 
 * Relaciones:
 *   - Muchas subcategorías pertenecen a una categoría
 *   - Muchos productos pueden relacionarse con una subcategoría
 *   - Al desactivar subcategoría, sus productos se desactivan en cascada
 */

// mongoose → librería ODM para modelar documentos de MongoDB como objetos JavaScript
// Se instala con: npm install mongoose
const mongoose = require('mongoose');

/**
 * SCHEMA DE SUBCATEGORÍA
 * 
 * Campos:
 *   - name: Nombre único de la subcategoría
 *   - description: Descripción detallada
 *   - category: Referencia a la categoría padre (requerida)
 *   - active: Bandera de soft delete
 *   - createdAt, updatedAt: Timestamps automáticos
 */
const subcategorySchema = new mongoose.Schema({ // Define la estructura del documento en la colección 'subcategories'
    // Nombre de la subcategoría - único a nivel de BD
    name: { // Campo nombre: identifica la subcategoría de forma única
        type: String,  // El valor debe ser texto
        required: [true, 'El nombre es requerido'], // Campo obligatorio; el segundo elemento es el mensaje de error
        trim: true,    // Elimina espacios en blanco al inicio y al final
        unique: true   // MongoDB crea índice único: no puede haber dos subcategorías con el mismo nombre
    },

    // Descripción de la subcategoría
    description: { // Campo descripción: detalla el contenido de la subcategoría
        type: String,  // El valor debe ser texto
        required: [true, 'La descripción es requerida'], // Campo obligatorio con mensaje personalizado
        trim: true     // Elimina espacios en blanco al inicio y al final
    },

    // Categoría padre - esta subcategoría pertenece a una categoría
    // Relación uno-a-muchos: Una categoría puede tener muchas subcategorías
    category: { // Campo relación: vincula la subcategoría a su categoría padre
        type: mongoose.Schema.Types.ObjectId, // Tipo especial de Mongoose para referenciar documentos de otra colección
        ref: 'Category',  // Indica que el ObjectId apunta a un documento del modelo 'Category'
        required: [true, 'La categoria es requerida'] // Una subcategoría siempre debe pertenecer a una categoría
    },

    // Bandera de soft delete
    // active: false significa subcategoría desactivada pero no eliminada
    active: { // Campo estado lógico: permite desactivar sin borrar el registro
        type: Boolean, // El valor debe ser true o false
        default: true  // Por defecto toda nueva subcategoría está activa
    }
},{
    timestamps: true,   // Agrega createdAt (fecha creación) y updatedAt (última modificación) automáticamente
    versionKey: false   // No incluir el campo __v (versión interna de Mongoose) en los documentos
});

// ===== MIDDLEWARE POST-SAVE =====
/**
 * POST-SAVE MIDDLEWARE: Manejo de errores de duplicado
 * 
 * Se ejecuta DESPUÉS de intentar guardar un documento.
 * Captura errores específicos de violación de índice único en MongoDB.
 * 
 * Errores manejados:
 *   - Código 11000 (MongoServerError): Violación de índice único
 *     Intento de guardar subcategoría con nombre que ya existe
 * 
 * Comportamiento:
 *   - Si error de duplicado: Retorna mensaje personalizado amigable
 *   - Otros errores: Se pasan sin cambios al siguiente middleware
 */
subcategorySchema.post('save', function(error, doc, next) { // Se ejecuta DESPUÉS de un .save() fallido; recibe el error de MongoDB
    // Verificar si es error de MongoDB por violación de índice único
    if(error.name === 'MongoServerError' && error.code === 11000){ // Código 11000 = duplicate key error (índice único violado)
        next(new Error('Ya existe una subcategoria con ese nombre')); // Reemplaza el error técnico de MongoDB con un mensaje amigable
    } else { // Para cualquier otro tipo de error
        // Pasar error tal como es
        next(error); // Pasa el error sin modificar al siguiente manejador de errores
    }
});

/**
 * Exportar el modelo
 * 
 * Mongoose automáticamente:
 *   - Convierte 'Subcategory' a colección 'subcategories'
 *   - Crea índice único en el campo 'name'
 *   - Aplica todas las validaciones del schema
 *   - Ejecuta middlewares pre y post hooks
 */
module.exports = mongoose.model('Subcategory', subcategorySchema); // Registra el modelo 'Subcategory' en Mongoose y lo exporta para usarlo en controladores