/**
 * ========================================
 *  CONTROLADOR DE SUBCATEGORÍAS
 * ========================================
 * 
 * Este módulo maneja todas las operaciones CRUD para subcategorías.
 * Las subcategorías son entidades hijas que pertenecen a una categoría.
 * Un producto puede relacionarse tanto con categoría como con subcategoría.
 * 
 * Estructura:
 *   Categoría (padre)
 *     └── Subcategoría (hija)
 *           └── Productos
 * 
 * Cuando se elimina una subcategoría, los productos asociados se desactivan
 * en cascada (soft delete). Con hard delete se eliminan permanentemente.
 * 
 * Operaciones:
 *   - createSubcategory(): Crear subcategoría con validación de categoría padre
 *   - getSubcategories(): Listar todas (solo activas por defecto)
 *   - getSubcategoryById(): Obtener una específica con su categoría poblada
 *   - updateSubcategory(): Actualizar datos y/o categoría padre
 *   - deleteSubcategory(): Soft delete (desactivar) o hard delete (eliminar)
 */

// Modelo Subcategory → esquema de la colección 'subcategories' en MongoDB.
// Permite gestionar los documentos de subcategorías.
// Archivo: backend/models/Subcategory.js
const Subcategory = require('../models/Subcategory');

// Modelo Category → se usa para validar que la categoría padre existe
// antes de crear o actualizar una subcategoría.
// Archivo: backend/models/Category.js
const Category = require('../models/Category');

/**
 * CREATE: Crear una nueva subcategoría
 * 
 * POST /api/subcategories
 * Auth: Bearer token requerido
 * Roles: admin, coordinador
 * 
 * Body requerido:
 *   - name (string): Nombre de la subcategoría
 *   - description (string): Descripción de la subcategoría
 *   - category (ObjectId): ID de la categoría padre (debe existir)
 * 
 * Validaciones:
 *   - Categoría padre debe existir en la BD
 *   - Nombre y descripción se limpian con trim()
 *   - Retorna 404 si categoría no existe
 * 
 * Retorna:
 *   - 201: Subcategoría creada
 *   - 404: Categoría padre no existe
 *   - 400: Validación fallida
 *   - 500: Error de servidor
 */
exports.createSubcategory = async (req, res) =>{ // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try{ // Intenta crear la subcategoría; si hay error lo captura el catch
        const {name, description, category} = req.body; // Desestructura los campos del cuerpo de la petición

        // Validar que la categoría padre existe
        const parentCategory = await Category.findById(category); // Busca en 'categories' si el ID de la categoría padre existe
        if(!parentCategory){ // Si findById retorna null, la categoría padre no existe
            return res.status(404).json({ // Respuesta 404: categoría padre no encontrada
                success: false,                   // Indica que la validación falló
                message: 'la categoria no existe', // Informa al cliente que la categoría padre no existe
            });
        }

        // Crear nueva subcategoría
        const newSubcategory = new Subcategory({ // Instancia el modelo Subcategory con los datos del body
            name: name.trim(),               // Nombre sin espacios extra al inicio y final
            description: description.trim(), // Descripción sin espacios extra
            category                         // Referencia al _id de la categoría padre
        });

        await newSubcategory.save(); // Persiste el nuevo documento en la colección 'subcategories'

        res.status(201).json({ // Respuesta 201: Created (recurso creado exitosamente)
            success: true,                           // Indica que la creación fue exitosa
            message: 'Subcategoria creada exitosamente', // Mensaje descriptivo para el cliente
            data: newSubcategory                     // Retorna el documento creado con su _id de MongoDB
        });

    } catch (error) { // Captura errores de BD, validación de Mongoose u otros
        console.error('Error al crear la subcategoria', error); // Registra el error en el log del servidor
        if (error.message.includes('duplicate Key') || error.message.includes('Ya existe')){ // Detecta errores de nombre duplicado
            return res.status(400).json({ // Respuesta 400: nombre duplicado
                success: false,                                   // Indica fallo en la operación
                message: 'ya existe una subcategoria con ese nombre' // Informa del duplicado al cliente
            });
        }

        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                                    // Indica fallo en la operación
            message: error.message || 'Error al crear subcategoria' // Usa el mensaje del error o uno genérico
        });

    }
};

/**
 * READ: Obtener listado de subcategorías
 * 
 * GET /api/subcategories
 * Query params:
 *   - includeInactive=true : Incluir desactivadas (default: false)
 * 
 * Comportamiento:
 *   - Por defecto solo retorna subcategorías activas
 *   - Con includeInactive=true retorna todas
 *   - Popula información de la categoría padre (solo nombre)
 *   - Ordenamiento: Por creación, más nuevas primero
 * 
 * Retorna:
 *   - 200: Array de subcategorías con categoría poblada
 *   - 500: Error de base de datos
 */
exports.getSubcategories = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try{ // Intenta obtener las subcategorías; si hay error lo captura el catch
        // Por defecto, solo mostrar subcategorías activas
        const includeInactive = req.query.includeInactive === 'true'; // Lee ?includeInactive de la URL
        const activeFilter = includeInactive ? {} : { active: { $ne: false } }; // Sin inactivas: excluye donde active === false

        const subcategories = await Subcategory.find(activeFilter).populate('category', 'name'); // Busca subcategorías con filtro y puebla la categoría padre con { name }
        res.status(200).json({ // Respuesta 200: OK, consulta exitosa
            success: true,        // Indica que la operación fue exitosa
            data: subcategories   // Array de subcategorías con la categoría padre poblada
        });

    } catch (error){ // Captura errores de conexión a BD u otros inesperados
        console.error('Error al obtener subcategorias ', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                           // Indica fallo en la operación
            message:'Error al obtener subcategorias' // Mensaje de error para el cliente
        });
    }
};

/**
 * READ: Obtener una subcategoría específica por ID
 * 
 * GET /api/subcategories/:id
 * 
 * Retorna:
 *   - Subcategoría con su categoría padre poblada
 *   - Todos los campos incluyendo metadata (fechas, estado activo)
 * 
 * Respuestas:
 *   - 200: Subcategoría encontrada
 *   - 404: No existe
 *   - 500: Error de servidor
 */
exports.getSubcategoryById = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try{ // Intenta obtener la subcategoría; si hay error lo captura el catch
        const subcategory = await Subcategory.findById(req.params.id).populate('category', 'name'); // Busca la subcategoría por el _id de la URL y puebla la categoría padre con { name }
        
        if(!subcategory) { // Si findById retorna null, el ID no existe en la colección
            return res.status(404).json({ // Respuesta 404: recurso no encontrado
                success: false,                       // Indica que la búsqueda no tuvo resultado
                message: 'Subcategoria no encontrada' // Informa al cliente que ese ID no existe
            });

        }
        res.status(200).json({ // Respuesta 200: OK, subcategoría encontrada
            success: true,      // Indica que la consulta fue exitosa
            data: subcategory   // Objeto de subcategoría con la categoría padre poblada
        });
    } catch (error) { // Captura errores de BD o IDs con formato inválido
        console.error('Error al obtener subcategorias por id: ', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                                   // Indica fallo en la operación
            message:'Error al obtener subcategorias por id'  // Mensaje de error para el cliente
        });
    }
};

/**
 * UPDATE: Actualizar una subcategoría
 * 
 * PUT /api/subcategories/:id
 * Auth: Bearer token requerido
 * Roles: admin, coordinador
 * 
 * Body (todos opcionales):
 *   - name: Nuevo nombre
 *   - description: Nueva descripción
 *   - category: Nuevo ID de categoría padre
 * 
 * Validaciones:
 *   - Si se cambia categoría, verifica que exista
 *   - Solo actualiza campos enviados (no sobrescribe con undefined)
 *   - Retorna 404 si subcategoría no existe
 *   - Retorna 404 si nueva categoría no existe
 * 
 * Retorna:
 *   - 200: Subcategoría actualizada
 *   - 404: Subcategoría o categoría no encontrada
 *   - 500: Error de servidor
 */
exports.updateSubcategory = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try{ // Intenta actualizar la subcategoría; si hay error lo captura el catch
        const {name, description, category} = req.body; // Desestructura los campos opcionales del body

        // Verificar si cambia la categoría padre
        if(category){ // Solo valida la categoría si fue enviada en el body
            const parentCategory = await Category.findById(category); // Verifica que la nueva categoría padre exista
            if(!parentCategory){ // Si findById retorna null, la categoría no existe
                return res.status(404).json({ // Respuesta 404: categoría padre no encontrada
                    success: false,                  // Indica que la validación falló
                    message: 'La categoria no existe' // Informa que la categoría padre no existe
                });
            }
        }

        // Construir objeto de actualización solo con campos enviados
        const updateSubcategory = await Subcategory.findByIdAndUpdate(req.params.id, // Busca por ID de la URL y actualiza
                {
                    name: name ? name.trim() : undefined,                         // Actualiza name si viene; undefined hace que MongoDB lo ignore
                    description: description ? description.trim() : undefined, // Actualiza description si viene; undefined lo ignora
                    category                                                       // Actualiza la referencia a la categoría padre si viene
                },
                {new: true, runValidators: true} // new:true retorna el doc actualizado; runValidators ejecuta validaciones del esquema
            );

        if(!updateSubcategory){ // Si findByIdAndUpdate retorna null, el ID no existe
            return res.status(404).json({ // Respuesta 404: subcategoría no encontrada
                success: false,                       // Indica que no se encontró el recurso
                message: 'Subcategoria no encontrada' // Informa al cliente
            });
        }

        return res.status(200).json({ // Respuesta 200: OK, actualización exitosa
            success: true,                      // Indica que la actualización fue exitosa
            message: 'Subcategoria actualizada', // Mensaje descriptivo para el cliente
            data: updateSubcategory             // Retorna el documento con los nuevos valores
        });

    } catch (error) { // Captura errores de BD, validación o IDs inválidos
        console.error('Error al actualizar la subcategoria', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                               // Indica fallo en la operación
            message:'Error al actualizar la subcategoria' // Mensaje de error para el cliente
        });
    }
};

/**
 * DELETE: Eliminar o desactivar una subcategoría
 * 
 * DELETE /api/subcategories/:id
 * Auth: Bearer token requerido
 * Roles: admin
 * Query params:
 *   - hardDelete=true : Eliminar permanentemente
 *   - Default: Soft delete (desactivar)
 * 
 * SOFT DELETE (default):
 *   - Marca subcategoría como inactiva (active: false)
 *   - Desactiva en cascada todos los productos asociados
 *   - Retorna cantidad de productos desactivados
 *   - DATOS RECUPERABLES
 * 
 * HARD DELETE (hardDelete=true):
 *   - Elimina permanentemente la subcategoría de la BD
 *   - Elimina permanentemente todos los productos asociados
 *   - NO SE PUEDE RECUPERAR
 * 
 * Retorna:
 *   - 200: Deletión/desactivación completada
 *   - 404: Subcategoría no encontrada
 *   - 500: Error de servidor
 */
exports.deleteSubcategory = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try{ // Intenta eliminar/desactivar la subcategoría; si hay error lo captura el catch
        // Se importa dentro de la función para evitar dependencias circulares al iniciar.
        // Product → colección 'products' | Archivo: backend/models/Product.js
        const Product = require('../models/Product'); // Modelo para gestionar productos en cascada

        // Leer query param ?hardDelete=true. Si no se envía, se realiza soft delete.
        const isHardDelete = req.query.hardDelete === 'true'; // true = eliminar permanente, false = solo desactivar

        // Verificar que la subcategoría existe
        const subcategory = await Subcategory.findById(req.params.id); // Busca la subcategoría por el ID de la URL
        if(!subcategory){ // Si findById retorna null, la subcategoría no existe
            return res.status(404).json({ // Respuesta 404: recurso no encontrado
                success: false,                       // Indica que no se encontró el recurso
                message: 'Subcategoria no encontrada' // Informa al cliente que el ID no existe
            });
        }

        if (isHardDelete) { // Rama para eliminación permanente (NO recuperable)
            // ===== HARD DELETE: Eliminar permanentemente de la BD =====
            // Paso 1: Eliminar todos los productos de esta subcategoría
            await Product.deleteMany({ subcategory: req.params.id }); // Borra permanentemente todos los productos asociados
            
            // Paso 2: Eliminar la subcategoría
            await Subcategory.findByIdAndDelete(req.params.id); // Borra permanentemente el documento de subcategoría

            return res.status(200).json({ // Respuesta 200: OK, eliminación permanente completada
                success: true, // Indica que el hard delete fue exitoso
                message: 'Subcategoría eliminada permanentemente (y sus productos)', // Describe el alcance
                data: {
                    subcategory: subcategory // Retorna los datos de la subcategoría eliminada como referencia
                }
            });
        } else { // Rama para soft delete (datos recuperables)
            // ===== SOFT DELETE: Solo marcar como inactivo =====
            subcategory.active = false; // Marca la subcategoría como inactiva (NO se elimina de la BD)
            await subcategory.save(); // Persiste el cambio del campo active en MongoDB

            // Desactivar todos los productos asociados en cascada
            const products = await Product.updateMany( // Actualiza múltiples documentos de 'products' a la vez
                { subcategory: req.params.id }, // Filtro: productos cuya subcategoría es esta
                { active: false }               // Cambio: marcar todos como inactivos
            );

            return res.status(200).json({ // Respuesta 200: OK, desactivación completada
                success: true, // Indica que el soft delete fue exitoso
                message: 'Subcategoría desactivada exitosamente (y sus productos asociados)', // Describe el alcance
                data: {
                    subcategory: subcategory,                  // Objeto de la subcategoría desactivada
                    productsDeactivated: products.modifiedCount // Cantidad de productos desactivados en cascada
                }
            });
        }
    } catch (error) { // Captura errores de BD u otros inesperados
        console.error('Error al desactivar la subcategoria', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                                 // Indica fallo en la operación
            message:'Error al desactivar la subcategoria',  // Mensaje de error para el cliente
            error: error.message                            // Detalle técnico del error
        });
    }
};