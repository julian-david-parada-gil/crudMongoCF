/**
 * ========================================
 *  MODELO DE PRODUCTO (MongoDB Schema)
 * ========================================
 * 
 * Define la estructura de un producto en el inventario.
 * Un producto siempre pertenece a una categoría y una subcategoría.
 * 
 * Características:
 *   - Validación de datos con mensajes personalizados
 *   - Relaciones con Category y Subcategory (poblables)
 *   - Relación con User (quién creó el producto)
 *   - Soporte para imágenes (array de URLs)
 *   - Soft delete con campo 'active'
 *   - Validación de valores numéricos (no negativos)
 *   - Manejo de errores de índice único (duplicado de nombre)
 * 
 * Middleware post-save:
 *   - Captura errores de violación de índice único
 *   - Retorna mensaje personalizado si el nombre ya existe
 * 
 * Relaciones:
 *   - Muchos productos pueden pertenecer a una categoría
 *   - Muchos productos pueden pertenecer a una subcategoría
 *   - Un solo usuario puede crear múltiples productos
 */

// mongoose → librería ODM para modelar documentos de MongoDB como objetos JavaScript
// Se instala con: npm install mongoose
const mongoose = require('mongoose');

/**
 * SCHEMA DE PRODUCTO
 * 
 * Campos:
 *   - name: Nombre único y requerido del producto
 *   - description: Descripción detallada del producto
 *   - price: Precio (no puede ser negativo)
 *   - stock: Cantidad disponible en inventario (no negativa)
 *   - category: Referencia a Category (relación padre)
 *   - subcategory: Referencia a Subcategory (relación padre)
 *   - createdBy: Usuario que creó el producto (auditoría)
 *   - images: Array de URLs de imágenes del producto
 *   - active: Bandera de soft delete
 *   - createdAt, updatedAt: Timestamps automáticos
 */
const productSchema = new mongoose.Schema({ // Define la estructura del documento en la colección 'products'
    // Nombre del producto - único a nivel de BD, requerido
    name: { // Campo nombre: identifica el producto de forma única
        type: String,  // El valor debe ser texto
        required: [true, 'el nombre es obligatorio'], // Campo obligatorio; el segundo elemento es el mensaje de error
        trim: true,    // Elimina espacios en blanco al inicio y al final
        unique: true   // MongoDB crea índice único: no puede haber dos productos con el mismo nombre
    },

    // Descripción detallada
    description: { // Campo descripción: detalla características del producto
        type: String,  // El valor debe ser texto
        required: [true, 'la descripcion es obligatoria'], // Campo obligatorio con mensaje personalizado
        trim: true     // Elimina espacios en blanco al inicio y al final
    },

    // Precio en unidades monetarias
    // No puede ser negativo
    price: { // Campo precio: valor monetario del producto
        type: Number,  // El valor debe ser número
        required: [true, 'el precio es obligatorio'], // Campo obligatorio con mensaje personalizado
        min: [0, 'el precio no puede ser negativo']  // Validación: MongoDB rechazará precios menores a 0
    },

    // Cantidad en stock
    // No puede ser negativa
    stock: { // Campo stock: cantidad disponible en inventario
        type: Number,  // El valor debe ser número entero o decimal
        required: [true, 'el stock es obligatorio'],  // Campo obligatorio con mensaje personalizado
        min: [0, 'el stock no puede ser negativo']    // Validación: MongoDB rechazará stock menor a 0
    },

    // Referencia a la categoría padre (relación uno-a-muchos)
    // Requerido - cada producto debe pertenecer a una categoría
    category: { // Campo categoría: vincula el producto a una categoría (relación)
        type: mongoose.Schema.Types.ObjectId, // Tipo especial de Mongoose para referenciar documentos de otra colección
        ref: 'Category',  // Indica que el ObjectId apunta a un documento del modelo 'Category'
        required: [true, 'la categoria es obligatoria'] // Un producto siempre debe tener categoría
    },

    // Referencia a la subcategoría padre (relación uno-a-muchos)
    // Requerido - cada producto debe pertenecer a una subcategoría
    subcategory: { // Campo subcategoría: vincula el producto a una subcategoría (relación)
        type: mongoose.Schema.Types.ObjectId, // Tipo especial de Mongoose para referenciar documentos de otra colección
        ref: 'Subcategory',  // Indica que el ObjectId apunta a un documento del modelo 'Subcategory'
        required: [true, 'la subcategoria es obligatoria'] // Un producto siempre debe tener subcategoría
    },

    // Quién creó el producto (auditoría)
    // Referencia a User, no requerido
    createdBy: { // Campo auditoría: guarda quién creó el producto
        type: mongoose.Schema.Types.ObjectId, // Tipo ObjectId para referenciar un documento de 'users'
        ref: 'User'  // Indica que el ObjectId apunta a un documento del modelo 'User'
    },

    // Array de URLs de imágenes del producto
    images: [{ // Campo imágenes: array que puede contener cero o más URLs de imágenes
        type: String,  // Cada elemento del array debe ser una URL en formato texto
    }],

    // Bandera de soft delete
    // active: false significa que el producto fue desactivado pero no eliminado
    active: { // Campo estado lógico: permite desactivar sin borrar el registro de la BD
        type: Boolean, // El valor debe ser true o false
        default: true  // Por defecto todo nuevo producto está activo
    }
}, {
    timestamps: true,   // Agrega createdAt (fecha creación) y updatedAt (última modificación) automáticamente
    versionKey: false   // No incluir el campo __v (versión interna de Mongoose) en los documentos
});

// ===== MIDDLEWARE POST-SAVE =====
/**
 * POST-SAVE MIDDLEWARE: Manejo de errores
 * 
 * Se ejecuta DESPUÉS de intentar guardar un documento.
 * Captura errores específicos de MongoDB y proporciona mensajes amigables.
 * 
 * Errores manejados:
 *   - Código 11000: Violación de índice único
 *     (Intento de guardar un producto con nombre que ya existe)
 * 
 * Comportamiento:
 *   - Si error de duplicado, retorna mensaje personalizado
 *   - Otros errores se pasan sin cambios
 * 
 * Nota: Este middleware solo captura errores de validación de BD,
 * no errores de lógica (esos se validan en el controlador)
 */
productSchema.post('save', function(error, doc, next){ // Se ejecuta DESPUÉS de un .save() fallido; recibe el error de MongoDB
    // Verificar si es error de MongoDB por violación de índice único
    if(error.name === 'MongoServerError' && error.code === 11000){ // Código 11000 = duplicate key error (índice único violado)
        return next(new Error('Ya existe un producto con ese nombre')); // Reemplaza el error técnico de MongoDB con un mensaje amigable
    }
    // Pasar error tal como es
    next(error); // Para cualquier otro tipo de error, lo pasa sin modificar al siguiente manejador
});

/**
 * Exportar el modelo
 * 
 * Mongoose automáticamente:
 *   - Convierte 'Product' a colección 'products'
 *   - Crea índice único en el campo 'name'
 *   - Aplica todas las validaciones definidas
 */
module.exports = mongoose.model('Product', productSchema); // Registra el modelo 'Product' en Mongoose y lo exporta para usarlo en controladores