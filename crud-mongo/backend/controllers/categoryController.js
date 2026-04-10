/**
 * ========================================
 *  CONTROLADOR DE CATEGORÍAS
 * ========================================
 * 
 * Este módulo maneja todas las operaciones CRUD (Crear, Leer, Actualizar, Eliminar)
 * relacionadas con las categorías de productos.
 * 
 * Las categorías son entidades padre que pueden contener subcategorías,
 * y los productos se relacionan con ambas. Cuando se elimina una categoría,
 * existe lógica en cascada para desactivar subcategorías y productos asociados.
 * 
 * Operaciones:
 *   - createCategory(): Crear nueva categoría con validación de duplicados
 *   - getCategories(): Listar todas las categorías (solo activas por defecto)
 *   - getCategoryById(): Obtener una categoría específica por ID
 *   - updateCategory(): Actualizar nombre/descripción de una categoría
 *   - deleteCategory(): Soft delete (desactivar) o hard delete (eliminar permanentemente)
 * 
 * Características:
 *   - Validación de campos (nombre no vacío, descripción obligatoria)
 *   - Prevención de duplicados (nombres únicos)
 *   - Filtrado de categorías activas/inactivas con query parameter
 *   - Soft delete con cascada a subcategorías y productos
 *   - Hard delete con eliminación permanente de datos relacionados
 *   - Respuestas en formato JSON estándar (success, message, data)
 */

// Modelo Category → define el esquema de la colección 'categories' en MongoDB.
// Permite crear, buscar, actualizar y eliminar documentos de categorías.
// Archivo: backend/models/Category.js
const Category = require('../models/Category');

/**
 * CREATE: Crear una nueva categoría
 * 
 * POST /api/categories
 * Auth: Bearer token requerido
 * Roles: admin, coordinador
 * 
 * Body requerido:
 *   - name (string): Nombre de la categoría (único, no vacío)
 *   - description (string): Descripción de la categoría
 * 
 * Validaciones:
 *   - Nombre no puede ser vacío tras trim()
 *   - Descripción obligatoria
 *   - No pueden existir dos categorías con el mismo nombre (índice único)
 *   - Retorna error 400 si nombre duplicado
 * 
 * Retorna:
 *   - 201: Categoría creada con _id generado por MongoDB
 *   - 400: Validación fallida o nombre duplicado
 *   - 500: Error de base de datos
 */
exports.createCategory = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try { // Intenta crear la categoría; si hay error lo captura el catch
        const { name, description } = req.body; // Desestructura los campos del cuerpo de la petición

        // Validación de los campos de entrada
        if (!name || typeof name !== 'string' || !name.trim()) { // Valida que name exista, sea texto y no esté vacío
            return res.status(400).json({ // Respuesta 400: dato de entrada inválido
                success: false,                                           // Indica que la validación falló
                message: 'El nombre es obligatorio y debe ser texto válido' // Explica el error al cliente
            });
        }

        if (!description || typeof description !== 'string' || !description.trim()) { // Valida que description exista, sea texto y no esté vacía
            return res.status(400).json({ // Respuesta 400: dato de entrada inválido
                success: false,                                                // Indica que la validación falló
                message: 'La descripción es obligatoria y debe ser texto válido' // Explica el error al cliente
            });
        }

        // Limpiar espacios en blanco al inicio y final
        const trimmedName = name.trim();       // Elimina espacios al inicio y final del nombre
        const trimmedDesc = description.trim(); // Elimina espacios al inicio y final de la descripción

        // Verificar si ya existe una categoría con el mismo nombre (evitar duplicados)
        const existingCategory = await Category.findOne({ name: trimmedName }); // Busca en MongoDB si ya existe ese nombre
        if (existingCategory) { // Si findOne retorna un documento, el nombre ya está ocupado
            return res.status(400).json({ // Respuesta 400: conflicto de datos
                success: false,                          // Indica que la operación no puede continuar
                message: 'Ya hay una categoría con ese nombre' // Informa que el nombre está duplicado
            });
        }

        // Crear nueva categoría en la BD
        const newCategory = new Category({ // Instancia el modelo Category con los datos limpios
            name: trimmedName,    // Nombre sin espacios extra
            description: trimmedDesc // Descripción sin espacios extra
        });

        await newCategory.save(); // Persiste el nuevo documento en la colección 'categories' de MongoDB

        res.status(201).json({ // Respuesta 201: Created (recurso creado exitosamente)
            success: true,                         // Indica que la creación fue exitosa
            message: 'Categoría creada exitosamente', // Mensaje descriptivo para el cliente
            data: newCategory                      // Retorna el documento creado con su _id de MongoDB
        });

    } catch (error) { // Captura errores de BD, validación de Mongoose u otros errores
        console.error('Error en createCategory:', error); // Registra el error en el log del servidor para depuración
        // Manejo de error de índice único (MongoDB código 11000)
        if (error.code === 11000) { // Código 11000: violación de índice único detectada por MongoDB
            return res.status(400).json({ // Respuesta 400: nombre duplicado
                success: false,                               // Indica fallo en la operación
                message: 'Ya existe una categoría con ese nombre' // Mensaje de duplicado al cliente
            });
        }

        // Error genérico de servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                    // Indica fallo en la operación
            message: 'Error al crear la categoría', // Mensaje de error genérico para el cliente
            error: error.message               // Detalle técnico del error para depuración
        });
    }
};

/**
 * READ: Obtener listado de categorías
 * 
 * GET /api/categories
 * Query params (opcionales):
 *   - includeInactive=true : Incluir categorías desactivadas (default: false)
 * 
 * Por defecto retorna solo categorías activas (active !== false).
 * Con includeInactive=true retorna todas las categorías incluyendo desactivadas.
 * 
 * Ordenamiento: Descendente por fecha de creación (más nuevas primero)
 * 
 * Retorna:
 *   - 200: Array de categorías
 *   - 500: Error de base de datos
 */
exports.getCategories = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try { // Intenta obtener las categorías; si hay error lo captura el catch
        // Por defecto, solo mostrar categorías activas
        // includeInactive=true permite ver desactivadas (soft delete)
        const includeInactive = req.query.includeInactive === 'true'; // Lee el query param ?includeInactive de la URL
        const activeFilter = includeInactive ? {} : { active: { $ne: false } }; // Si no incluye inactivas, excluye documentos donde active === false

        const categories = await Category.find(activeFilter).sort({ createdAt: -1 }); // Busca categorías con el filtro y ordena de más nueva a más antigua
        res.status(200).json({ // Respuesta 200: OK, consulta exitosa
            success: true,    // Indica que la operación fue exitosa
            data: categories  // Array con las categorías encontradas
        });
    } catch (error) { // Captura errores de conexión a BD u otros inesperados
        console.error('Error en getCategories:', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                         // Indica fallo en la operación
            message: 'Error al obtener categorías', // Mensaje de error para el cliente
            error: error.message                    // Detalle técnico del error
        });
    }
};

/**
 * READ: Obtener una categoría específica por ID
 * 
 * GET /api/categories/:id
 * 
 * Retorna los datos completos de una categoría incluyendo metadata
 * (fechas de creación/actualización, estado activo, etc)
 * 
 * Retorna:
 *   - 200: Objeto de categoría
 *   - 404: Categoría no encontrada
 *   - 500: Error de base de datos
 */
exports.getCategoryById = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try { // Intenta obtener la categoría por ID; si hay error lo captura el catch
        const category = await Category.findById(req.params.id); // Busca en MongoDB la categoría cuyo _id coincida con el parámetro :id de la URL
        if (!category) { // Si findById retorna null, el ID no existe en la colección
            return res.status(404).json({ // Respuesta 404: recurso no encontrado
                success: false,                    // Indica que la búsqueda no tuvo resultado
                message: 'Categoría no encontrada' // Informa al cliente que no existe esa categoría
            });
        }

        res.status(200).json({ // Respuesta 200: OK, categoría encontrada
            success: true,   // Indica que la consulta fue exitosa
            data: category   // Objeto de categoría con todos sus campos del documento
        });

    } catch (error) { // Captura errores de BD o IDs con formato inválido (CastError de Mongoose)
        console.error('Error en getCategoryById:', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                           // Indica fallo en la operación
            message: 'Error al obtener la categoría', // Mensaje de error para el cliente
            error: error.message                      // Detalle técnico del error
        });
    }
};

/**
 * UPDATE: Actualizar una categoría existente
 * 
 * PUT /api/categories/:id
 * Auth: Bearer token requerido
 * Roles: admin, coordinador
 * 
 * Body:
 *   - name (opcional): Nuevo nombre de la categoría
 *   - description (opcional): Nueva descripción
 * 
 * Solo actualiza los campos que se envían en el request.
 * 
 * Validaciones:
 *   - Si se actualiza nombre, verifica que no exista otro con ese nombre
 *   - Evita que dos categorías tengan el mismo nombre (excepto la misma)
 *   - Usa $ne en query para asegurar que no choque consigo mismo
 * 
 * Retorna:
 *   - 200: Categoría actualizada
 *   - 400: Nombre duplicado
 *   - 404: Categoría no encontrada
 *   - 500: Error de base de datos
 */
exports.updateCategory = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try { // Intenta actualizar la categoría; si hay error lo captura el catch
        const { name, description } = req.body; // Desestructura los campos opcionales del body
        const updateData = {}; // Objeto vacío que acumulará solo los campos a modificar

        // Solo actualizar campos que fueron enviados
        if (name) { // Solo agrega name si fue enviado en el body
            updateData.name = name.trim(); // Guarda el nombre sin espacios en el objeto de actualización

            // Verificar si el nuevo nombre ya existe en otra categoría
            const existing = await Category.findOne({ // Busca si otra categoría ya usa ese nombre
                name: updateData.name,               // Condición: mismo nombre
                _id: { $ne: req.params.id }          // Asegurar que no sea el mismo ID
            });
            if (existing) { // Si se encontró una categoría diferente con ese nombre, hay conflicto
                return res.status(400).json({ // Respuesta 400: nombre duplicado
                    success: false,                // Indica que la validación falló
                    message: 'Este nombre ya existe' // Informa que el nombre ya está en uso
                });
            }
        }

        if (description) { // Solo agrega description si fue enviado en el body
            updateData.description = description.trim(); // Guarda la descripción sin espacios extra
        }

        // Actualizar la categoría en la base de datos
        const updatedCategory = await Category.findByIdAndUpdate( // Busca por ID y actualiza en un solo paso
            req.params.id,                    // ID de la categoría a actualizar (viene en la URL)
            updateData,                       // Solo los campos que se van a modificar
            { new: true, runValidators: true } // new:true retorna el doc actualizado; runValidators aplica validaciones del esquema
        );

        if (!updatedCategory) { // Si retorna null, el ID no existe en la colección
            return res.status(404).json({ // Respuesta 404: recurso no encontrado
                success: false,                    // Indica que no se encontró la categoría
                message: 'Categoría no encontrada' // Informa al cliente que el ID no existe
            });
        }

        res.status(200).json({ // Respuesta 200: OK, actualización exitosa
            success: true,                              // Indica que la actualización fue exitosa
            message: 'Categoría actualizada exitosamente', // Mensaje descriptivo para el cliente
            data: updatedCategory                       // Retorna el documento con los nuevos valores
        });

    } catch (error) { // Captura errores de BD, validación o IDs inválidos
        console.error('Error en updateCategory:', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                             // Indica fallo en la operación
            message: 'Error al actualizar la categoría', // Mensaje de error para el cliente
            error: error.message                        // Detalle técnico del error
        });
    }
};

/**
 * DELETE: Eliminar o desactivar una categoría
 * 
 * DELETE /api/categories/:id
 * Auth: Bearer token requerido
 * Roles: admin
 * Query params:
 *   - hardDelete=true : Eliminar permanentemente de la BD
 *   - Default: Soft delete (solo desactivar)
 * 
 * SOFT DELETE (default):
 *   - Marca la categoría como inactiva (active: false)
 *   - Desactiva en cascada todas sus subcategorías
 *   - Desactiva en cascada todos los productos relacionados
 *   - Retorna cantidad de registros afectados
 * 
 * HARD DELETE (hardDelete=true):
 *   - Elimina permanentemente la categoría de la BD
 *   - Elimina permanentemente todos los productos de esa categoría
 *   - Elimina permanentemente todas las subcategorías
 *   - Elimina permanentemente todos los productos de esas subcategorías
 *   - NO SE PUEDE RECUPERAR
 * 
 * Retorna:
 *   - 200: Categoría eliminada/desactivada
 *   - 404: Categoría no encontrada
 *   - 500: Error de base de datos
 */
exports.deleteCategory = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try { // Intenta eliminar/desactivar la categoría; si hay error lo captura el catch
        // Se importan aquí (dentro de la función) para evitar dependencias circulares
        // entre modelos al iniciar el servidor.
        // Subcategory → colección 'subcategories' | Archivo: backend/models/Subcategory.js
        const Subcategory = require('../models/Subcategory'); // Modelo para gestionar subcategorías en cascada
        // Product → colección 'products' | Archivo: backend/models/Product.js
        const Product = require('../models/Product'); // Modelo para gestionar productos en cascada

        // Leer query param ?hardDelete=true. Si no viene, se hace soft delete por defecto.
        const isHardDelete = req.query.hardDelete === 'true'; // true = eliminar permanente, false = solo desactivar

        // Buscar la categoría a eliminar
        const category = await Category.findById(req.params.id); // Busca la categoría por el ID que viene en la URL
        if (!category) { // Si findById retorna null, la categoría no existe
            return res.status(404).json({ // Respuesta 404: recurso no encontrado
                success: false,                    // Indica que no se encontró el recurso
                message: 'Categoría no encontrada' // Informa al cliente que el ID no existe
            });
        }

        if (isHardDelete) { // Rama para eliminación permanente (NO recuperable)
            // ===== HARD DELETE: Eliminar permanentemente de la BD =====
            // Paso 1: Obtener IDs de todas las subcategorías de esta categoría
            const subIds = (await Subcategory.find({ category: req.params.id })).map(s => s._id); // Array con _id de subcategorías para el paso 3
            
            // Paso 2: Eliminar todos los productos de esta categoría
            await Product.deleteMany({ category: req.params.id }); // Borra permanentemente los productos directamente asociados
            
            // Paso 3: Eliminar todos los productos de las subcategorías de esta categoría
            await Product.deleteMany({ subcategory: { $in: subIds } }); // $in: borra productos cuya subcategoría esté en el array subIds
            
            // Paso 4: Eliminar todas las subcategorías de esta categoría
            await Subcategory.deleteMany({ category: req.params.id }); // Borra permanentemente todas las subcategorías hijas
            
            // Paso 5: Eliminar la categoría misma
            await Category.findByIdAndDelete(req.params.id); // Borra permanentemente el documento de categoría

            res.status(200).json({ // Respuesta 200: OK, eliminación permanente completada
                success: true, // Indica que el hard delete fue exitoso
                message: 'Categoría eliminada permanentemente (y sus subcategorías y productos)', // Describe el alcance
                data: {
                    category: category // Retorna los datos de la categoría eliminada como referencia
                }
            });
        } else { // Rama para soft delete (datos recuperables)
            // ===== SOFT DELETE: Solo marcar como inactivo (con cascada) =====
            category.active = false; // Marca la categoría como inactiva (NO se elimina de la BD)
            await category.save(); // Persiste el cambio del campo active en MongoDB

            // Desactivar todas las subcategorías asociadas a esta categoría
            const subcategories = await Subcategory.updateMany( // Actualiza múltiples documentos a la vez
                { category: req.params.id }, // Filtro: subcategorías que pertenecen a esta categoría
                { active: false }            // Cambio: marcar todas como inactivas
            );

            // Desactivar todos los productos relacionados (por categoría o subcategoría)
            const products = await Product.updateMany( // Actualiza múltiples productos a la vez
                { category: req.params.id }, // Filtro: productos que pertenecen a esta categoría
                { active: false }            // Cambio: marcar todos como inactivos
            );

            res.status(200).json({ // Respuesta 200: OK, desactivación completada
                success: true, // Indica que el soft delete fue exitoso
                message: 'Categoría desactivada exitosamente (y sus subcategorías y productos asociados)', // Describe el alcance
                data: {
                    category: category,                                   // Objeto de la categoría desactivada
                    subcategoriesDeactivated: subcategories.modifiedCount, // Cantidad de subcategorías desactivadas
                    productsDeactivated: products.modifiedCount            // Cantidad de productos desactivados
                }
            });
        }

    } catch (error) { // Captura errores de BD u otros inesperados
        console.error('Error en deleteCategory:', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                             // Indica fallo en la operación
            message: 'Error al desactivar la categoría', // Mensaje de error para el cliente
            error: error.message                        // Detalle técnico del error
        });
    }
};
