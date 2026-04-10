/**
 * ========================================
 *  MODELO DE CATEGORÍA (MongoDB Schema)
 * ========================================
 * 
 * Define la estructura de una categoría.
 * Las categorías son entidades padre que pueden contener subcategorías.
 * Los productos se relacionan con categorías.
 * 
 * Características:
 *   - Nombre único a nivel de BD (no pueden haber 2 con el mismo nombre)
 *   - Descripción requerida
 *   - Soft delete con campo 'active'
 *   - Timestamps de creación y actualización
 *   - Manejo especial de índices para evitar problemas de duplicación
 * 
 * Validación de índices:
 *   - pre-save middleware verifica y limpia índices duplicados
 *   - Asegura que solo existe un índice único en el campo 'name'
 * 
 * Relaciones:
 *   - Una categoría puede tener muchas subcategorías
 *   - Los productos se relacionan directamente con categorías
 *   - Al desactivar una categoría, se desactivan sus subcategorías y productos en cascada
 */

// mongoose → librería ODM (Object Data Modeling) para conectar Node.js con MongoDB
// Se instala con: npm install mongoose
const mongoose = require('mongoose');

/**
 * SCHEMA DE CATEGORÍA
 * 
 * Campos:
 *   - name: Nombre único y requerido de la categoría
 *   - description: Descripción de qué contiene esta categoría
 *   - active: Bandera de soft delete
 *   - createdAt, updatedAt: Timestamps automáticos
 */
const categorySchema = new mongoose.Schema({ // Define la estructura del documento en la colección 'categories'
    // Nombre de la categoría - único, requerido
    name: { // Campo nombre: identifica la categoría
        type: String, // El valor debe ser texto
        required: [true, 'El nombre es obligatorio'], // Campo obligatorio; el segundo elemento es el mensaje de error
        unique: true, // MongoDB crea un índice único: no pueden existir dos categorías con el mismo nombre
        trim: true  // Elimina espacios en blanco al inicio y al final del string antes de guardar
    },

    // Descripción de la categoría - requerida
    description: { // Campo descripción: explica el contenido de la categoría
        type: String, // El valor debe ser texto
        required: [true, 'La descripción es obligatoria'], // Campo obligatorio con mensaje de error personalizado
        trim: true // Elimina espacios en blanco al inicio y al final
    },

    // Bandera de soft delete
    // active: false significa categoría desactivada pero no eliminada
    active: { // Campo de estado lógico: permite desactivar sin borrar el registro
        type: Boolean, // El valor debe ser true o false
        default: true  // Por defecto toda nueva categoría está activa
    }

}, {
    timestamps: true,   // Agrega createdAt (fecha creación) y updatedAt (última modificación) automáticamente
    versionKey: false   // No incluir el campo __v (versión interna de Mongoose) en los documentos
});

// ===== MIDDLEWARE PRE-SAVE =====
/**
 * PRE-SAVE MIDDLEWARE: Limpiar índices duplicados
 * 
 * Problema que resuelve:
 *   - MongoDB a veces crea múltiples índices con el mismo nombre
 *   - Esto causa conflictos al intentar dropIndex o recrear índices
 *   - Este middleware limpia los índices problemáticos
 * 
 * Proceso:
 *   1. Obtiene lista de todos los índices de la colección
 *   2. Busca si existe índice con nombre 'name_1' (antiguo/duplicado)
 *   3. Si existe, lo elimina antes de los nuevas operaciones
 *   4. Ignora errores si el índice no existe
 *   5. Continúa con el guardado normal
 */
categorySchema.pre('save', async function(next) { // Se ejecuta automáticamente ANTES de cada .save() en un documento Category
    try { // Intenta limpiar índices duplicados; si falla lo captura el catch
        // Obtener referencia a la colección MongoDB
        const collection = this.constructor.collection; // Accede a la colección 'categories' de MongoDB directamente
        
        // Obtener lista de todos los índices
        const indexes = await collection.indexes(); // Consulta MongoDB para listar todos los índices de la colección

        // Buscar si existe índice problemático con nombre "name_1"
        // (del orden: 1 significa ascendente)
        const problematicIndex = indexes.find(index => index.name === 'name_1'); // Busca en la lista de índices uno con el nombre 'name_1'
        
        // Si lo encuentra, eliminarlo
        if (problematicIndex) { // Si existe un índice con ese nombre (posible duplicado antiguo)
            await collection.dropIndex('name_1'); // Elimina el índice 'name_1' para que Mongoose lo recree limpio
        }

    } catch (err) { // Captura errores de las operaciones de índice
        // Si el error es "Index not found", no es problema - continuar
        // Si es otro error, pasarlo al siguiente middleware
        if (!err.message.includes('Index not found')) { // Solo propaga el error si NO es "índice no encontrado" (que es inofensivo)
            return next(err); // Pasa el error al siguiente middleware de Express, abortando el guardado
        }
    }
    // Continuar con el guardado
    next(); // No hubo errores críticos, continúa con el proceso de guardado del documento
});

/**
 * CREAR ÍNDICE ÚNICO
 * 
 * Especificación del índice:
 *   - Campo: 'name'
 *   - Orden: 1 (ascendente, afecta solo a búsquedas de rango)
 *   - Único: true (no permite duplicados)
 *   - Nombre explícito: 'name_1' (para referencia clara)
 * 
 * Efecto:
 *   - MongoDB rechazará cualquier intento de insertar/actualizar
 *     un documento con un valor de 'name' que ya existe
 *   - Aumenta velocidad de búsquedas por nombre
 */
categorySchema.index({ name: 1 }, { // Crea un índice en el campo 'name' de forma programática (1 = orden ascendente)
    unique: true,     // El índice es único: MongoDB rechazará documentos con nombre duplicado
    name: 'name_1'   // Nombre explícito del índice para evitar conflictos con el middleware pre-save
});

/**
 * Exportar el modelo
 * 
 * Mongoose automáticamente:
 *   - Convierte 'Category' a colección 'categories'
 *   - Aplica todas las validaciones
 *   - Crea los índices especificados
 *   - Ejecuta middlewares pre y post hooks
 */
module.exports = mongoose.model('Category', categorySchema); // Registra el modelo 'Category' en Mongoose y lo exporta para usarlo en controladores
