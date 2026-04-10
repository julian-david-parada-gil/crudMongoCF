/**
 * ========================================
 *  CONTROLADOR DE PRODUCTOS
 * ========================================
 *
 * Este módulo gestiona todas las operaciones CRUD sobre productos.
 * Un producto pertenece a una categoría y a una subcategoría;
 * ambas relaciones se validan al crear o actualizar.
 *
 * Operaciones:
 *   - createProduct()    : Crear producto con validación de relaciones
 *   - getProducts()      : Listar productos (con filtro activos/inactivos)
 *   - getProductById()   : Obtener un producto específico por ID
 *   - updateProduct()    : Actualizar campos del producto
 *   - deleteProduct()    : Soft delete (inactivo) o hard delete (eliminar)
 *
 * Relaciones:
 *   Categoría (padre)
 *     └── Subcategoría (hija)
 *           └── Producto
 *
 * Control de acceso:
 *   - El campo createdBy (quién creó el producto) se oculta para rol 'auxiliar'.
 */

// Modelo Product → esquema de la colección 'products' en MongoDB
// Archivo: backend/models/Product.js
const Product = require('../models/Product');

// Modelo Category → se usa para validar que la categoría enviada existe
// Archivo: backend/models/Category.js
const Category = require('../models/Category');

// Modelo Subcategory → se usa para validar que la subcategoría existe
// y que pertenece a la categoría indicada
// Archivo: backend/models/Subcategory.js
const Subcategory = require('../models/Subcategory');

/**
 * CREATE: Crear nuevo producto
 * 
 * POST /api/products
 * Body: { name, description, price, stock, category, subcategory }
 * 
 * Validaciones:
 * - Todos los campos son obligatorios
 * - La categoría debe existir en BD
 * - La subcategoría debe existir y pertenecer a la categoría especificada
 */
exports.createProduct = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try { // Intenta crear el producto; si hay error lo captura el catch
        const { name, description, price, stock, category, subcategory } = req.body; // Desestructura todos los campos del cuerpo de la petición

        // ===== VALIDACIONES =====
        // Verificar que todos los campos requeridos estén presentes
        if (!name || !description || !price || !stock || !category || !subcategory) { // Si falta alguno de los 6 campos obligatorios
            return res.status(400).json({ // Respuesta 400: datos incompletos
                success: false, // Indica que la validación falló
                message: 'todos los campos son obligatorios', // Informa qué sucedió
                requiredFields: ['name', 'description', 'price', 'stock', 'category', 'subcategory'] // Lista los campos que se requieren
            });
        }

        // Validar que la categoría existe
        const categoryExist = await Category.findById(category); // Busca en la colección 'categories' si el ID enviado existe
        if (!categoryExist) { // Si findById retorna null, la categoría no existe
            return res.status(404).json({ // Respuesta 404: categoría no encontrada
                success: false,                              // Indica que la validación falló
                message: 'la categoría solicitada no existe', // Informa el problema al cliente
                categoryId: category                         // Retorna el ID que se intentó usar
            });
        }

        // Validar que la subcategoría existe Y pertenece a la categoría especificada
        const subcategoryExist = await Subcategory.findOne({ // Busca con dos condiciones simultáneas
            _id: subcategory, // Condición 1: el ID de subcategoría debe existir
            category: category // Condición 2: esa subcategoría debe pertenecer a la categoría dada
        });
        if (!subcategoryExist) { // Si no hay coincidencia, la relación es inválida
            return res.status(400).json({ // Respuesta 400: validación de relación fallida
                success: false, // Indica que la validación falló
                message: 'la subcategoría no existe o no pertenece a la categoría especificada' // Describe el error
            });
        }

        // ===== CREAR PRODUCTO =====
        const product = new Product({ // Instancia el modelo Product con los datos del body
            name,        // Nombre del producto
            description, // Descripción del producto
            price,       // Precio del producto
            stock,       // Stock disponible
            category,    // Referencia al _id de la categoría
            subcategory  // Referencia al _id de la subcategoría
        });

        // Si el middleware de autenticación adjuntó el usuario al request (req.user),
        // se guarda su ID en el campo createdBy para trazabilidad.
        if (req.user && req.user._id) { // Verifica que existe un usuario autenticado en el request
            product.createdBy = req.user._id; // Asigna el ID del usuario autenticado como creador del producto
        }

        // Guardar en base de datos
        const savedProduct = await product.save(); // Persiste el documento en la colección 'products' de MongoDB

        // Volver a buscar el producto recién guardado y poblar (populate) las referencias:
        //   - category   → trae { name } de la colección 'categories'
        //   - subcategory → trae { name } de la colección 'subcategories'
        //   - createdBy  → trae { username, email } de la colección 'users'
        const productWithDetails = await Product.findById(savedProduct._id) // Busca el producto recién guardado por su _id
            .populate('category', 'name')            // Reemplaza el ObjectId category con { name } de 'categories'
            .populate('subcategory', 'name')         // Reemplaza el ObjectId subcategory con { name } de 'subcategories'
            .populate('createdBy', 'username email'); // Reemplaza el ObjectId createdBy con { username, email } de 'users'

        return res.status(201).json({ // Respuesta 201: Created (recurso creado exitosamente)
            success: true,                      // Indica que la creación fue exitosa
            message: 'Producto creado exitosamente', // Mensaje descriptivo para el cliente
            data: productWithDetails            // Retorna el producto creado con las referencias pobladas
        });

    } catch (error) { // Captura errores de BD, validación de Mongoose u otros
        console.error('Error en createProduct: ', error); // Registra el error en el log del servidor
        
        // Manejar error de duplicado (campo único)
        if (error.code === 11000) { // Código 11000: violación de índice único en MongoDB
            return res.status(400).json({ // Respuesta 400: nombre duplicado
                success: false,                              // Indica fallo en la operación
                message: 'Ya existe un producto con ese nombre' // Informa del duplicado al cliente
            });
        }

        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,              // Indica fallo en la operación
            message: 'Error al crear producto', // Mensaje de error genérico
            error: error.message         // Detalle técnico del error
        });
    }
};

/**
 * READ: Obtener productos (con filtro de activos/inactivos)
 * 
 * GET /api/products
 * Query params:
 *   - includeInactive=true : Mostrar también productos desactivados
 *   - Default: Solo productos activos (active: true)
 * 
 * Retorna: Array de productos poblados con categoría y subcategoría
 */
exports.getProducts = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try { // Intenta obtener los productos; si hay error lo captura el catch
        // Determinar si incluir productos inactivos
        const includeInactive = req.query.includeInactive === 'true'; // Lee el query param ?includeInactive de la URL
        const activeFilter = includeInactive ? {} : { active: { $ne: false } }; // Sin incluir inactivos: excluye donde active === false

        // Obtener productos con datos relacionados
        const products = await Product.find(activeFilter) // Busca productos aplicando el filtro de activos
            .populate('category', 'name')    // Reemplaza el ObjectId category con { name } de 'categories'
            .populate('subcategory', 'name') // Reemplaza el ObjectId subcategory con { name } de 'subcategories'
            .sort({ createdAt: -1 });        // Ordena de más nuevo a más antiguo

        // Los usuarios con rol 'auxiliar' no tienen permiso de ver quién creó cada producto.
        // Se elimina el campo createdBy del array antes de enviar la respuesta.
        if (req.user && req.user.role === 'auxiliar') { // Verifica si el usuario autenticado es auxiliar
            products.forEach(product => { // Itera sobre todos los productos del resultado
                product.createdBy = undefined; // Elimina el campo createdBy para ocultarlo en la respuesta
            });
        }

        res.status(200).json({ // Respuesta 200: OK, consulta exitosa
            success: true,          // Indica que la operación fue exitosa
            count: products.length, // Número total de productos retornados
            data: products          // Array de productos con referencias pobladas
        });

    } catch (error) { // Captura errores de conexión a BD u otros inesperados
        console.error('Error en getProducts: ', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                    // Indica fallo en la operación
            message: 'Error al obtener productos', // Mensaje de error para el cliente
            error: error.message               // Detalle técnico del error
        });
    }
};

/**
 * READ: Obtener un producto específico por ID
 * 
 * GET /api/products/:id
 * 
 * Retorna: Producto poblado con categoría y subcategoría
 */
exports.getProductById = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try { // Intenta obtener el producto por ID; si hay error lo captura el catch
        const product = await Product.findById(req.params.id) // Busca en 'products' el documento cuyo _id coincida con :id de la URL
            .populate('category', 'name description')    // Reemplaza ObjectId category con { name, description } de 'categories'
            .populate('subcategory', 'name description'); // Reemplaza ObjectId subcategory con { name, description } de 'subcategories'

        if (!product) { // Si findById retorna null, el producto no existe
            return res.status(404).json({ // Respuesta 404: recurso no encontrado
                success: false,                 // Indica que la búsqueda no tuvo resultado
                message: 'Producto no encontrado' // Informa al cliente que el ID no existe
            });
        }

        // Ocultar createdBy para usuarios auxiliares
        if (req.user && req.user.role === 'auxiliar') { // Si el usuario autenticado es auxiliar
            product.createdBy = undefined; // Elimina el campo createdBy para que no aparezca en la respuesta
        }

        res.status(200).json({ // Respuesta 200: OK, producto encontrado
            success: true,  // Indica que la consulta fue exitosa
            data: product   // Objeto del producto con las referencias pobladas
        });

    } catch (error) { // Captura errores de BD o IDs con formato inválido
        console.error('Error en getProductById: ', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                  // Indica fallo en la operación
            message: 'Error al obtener producto', // Mensaje de error para el cliente
            error: error.message             // Detalle técnico del error
        });
    }
};

/**
 * UPDATE: Actualizar un producto
 * 
 * PUT /api/products/:id
 * Body: { cualquier campo a actualizar }
 * 
 * - Solo actualiza campos enviados
 * - Valida relaciones si se envían category o subcategory
 * - Retorna producto actualizado
 */
exports.updateProduct = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try { // Intenta actualizar el producto; si hay error lo captura el catch
        const { name, description, price, stock, category, subcategory } = req.body; // Desestructura los campos opcionales del body
        const updateData = {}; // Objeto vacío que acumulará solo los campos a modificar

        // Agregar solo los campos que fueron enviados
        if (name) updateData.name = name;               // Agrega name solo si fue enviado
        if (description) updateData.description = description; // Agrega description solo si fue enviada
        if (price) updateData.price = price;             // Agrega price solo si fue enviado
        if (stock) updateData.stock = stock;             // Agrega stock solo si fue enviado
        if (category) updateData.category = category;   // Agrega category solo si fue enviada
        if (subcategory) updateData.subcategory = subcategory; // Agrega subcategory solo si fue enviada

        // Validar relaciones si se actualizan
        if (category || subcategory) { // Solo valida si se está modificando alguna relación
            if (category) { // Solo valida la categoría si fue enviada
                const categoryExist = await Category.findById(category); // Busca si el ID de categoría existe en la BD
                if (!categoryExist) { // Si no existe, la relación sería inválida
                    return res.status(404).json({ // Respuesta 404: categoría no encontrada
                        success: false,                              // Indica que la validación falló
                        message: 'La categoría solicitada no existe' // Informa al cliente
                    });
                }
            }
            if (subcategory) { // Solo valida la subcategoría si fue enviada
                const subcategoryExist = await Subcategory.findOne({ // Busca con doble condición
                    _id: subcategory,                         // Condición 1: el ID de subcategoría existe
                    category: category || updateData.category // Condición 2: pertenece a la categoría correcta
                });
                if (!subcategoryExist) { // Si no hay coincidencia, la relación es inválida
                    return res.status(404).json({ // Respuesta 404: subcategoría no válida
                        success: false,                                              // Indica que la validación falló
                        message: 'La subcategoría no existe o no pertenece a la categoría' // Informa al cliente
                    });
                }
            }
        }

        // Actualizar producto en BD
        const updateProduct = await Product.findByIdAndUpdate(req.params.id, updateData, { // Busca por ID y actualiza con los campos de updateData
            new: true,          // Retorna el documento con los valores actualizados
            runValidators: true // Ejecuta las validaciones del esquema Mongoose sobre los nuevos valores
        }).populate('category', 'name')            // Reemplaza ObjectId category con { name }
            .populate('subcategory', 'name')       // Reemplaza ObjectId subcategory con { name }
            .populate('createdBy', 'username email'); // Reemplaza ObjectId createdBy con { username, email }

        if (!updateProduct) { // Si findByIdAndUpdate retorna null, el ID no existe
            return res.status(404).json({ // Respuesta 404: producto no encontrado
                success: false,                 // Indica que no se encontró el recurso
                message: 'Producto no encontrado' // Informa al cliente
            });
        }

        res.status(200).json({ // Respuesta 200: OK, actualización exitosa
            success: true,                          // Indica que la actualización fue exitosa
            message: 'Producto actualizado exitosamente', // Mensaje descriptivo para el cliente
            data: updateProduct                     // Retorna el producto con los nuevos valores y referencias pobladas
        });

    } catch (error) { // Captura errores de BD, validación o IDs inválidos
        console.error('Error en updateProduct: ', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                      // Indica fallo en la operación
            message: 'Error al actualizar producto', // Mensaje de error para el cliente
            error: error.message                 // Detalle técnico del error
        });
    }
};

/**
 * DELETE: Eliminar o desactivar un producto
 * 
 * DELETE /api/products/:id
 * Query params:
 *   - hardDelete=true : Eliminar permanentemente de la BD
 *   - Default: Soft delete (marcar como inactivo)
 * 
 * SOFT DELETE: Solo marca active: false
 * HARD DELETE: Elimina permanentemente el documento
 */
exports.deleteProduct = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try { // Intenta eliminar/desactivar el producto; si hay error lo captura el catch
        const isHardDelete = req.query.hardDelete === 'true'; // Lee el query param ?hardDelete: true = eliminar, false = desactivar
        const product = await Product.findById(req.params.id); // Busca el producto por el ID que viene en la URL
        
        if (!product) { // Si findById retorna null, el producto no existe
            return res.status(404).json({ // Respuesta 404: recurso no encontrado
                success: false,                 // Indica que la búsqueda no tuvo resultado
                message: 'Producto no encontrado' // Informa al cliente que el ID no existe
            });
        }

        if (isHardDelete) { // Rama para eliminación permanente (NO recuperable)
            // ===== HARD DELETE: Eliminar permanentemente de la BD =====
            await Product.findByIdAndDelete(req.params.id); // Borra permanentemente el documento de la colección 'products'
            res.status(200).json({ // Respuesta 200: OK, eliminación completada
                success: true,                                              // Indica que el hard delete fue exitoso
                message: 'Producto eliminado permanentemente de la base de datos', // Mensaje descriptivo
                data: product                                               // Retorna los datos del producto eliminado como referencia
            });
        } else { // Rama para soft delete (datos recuperables)
            // ===== SOFT DELETE: Solo marcar como inactivo =====
            product.active = false; // Marca el producto como inactivo (NO se elimina de la BD)
            await product.save();   // Persiste el cambio del campo active en MongoDB
            res.status(200).json({ // Respuesta 200: OK, desactivación completada
                success: true,                                    // Indica que el soft delete fue exitoso
                message: 'Producto desactivado exitosamente (soft delete)', // Aclara que es desactivación, no eliminación
                data: product                                     // Retorna el objeto del producto desactivado
            });
        }

    } catch (error) { // Captura errores de BD u otros inesperados
        console.error('Error en deleteProduct: ', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                    // Indica fallo en la operación
            message: 'Error al eliminar producto', // Mensaje de error para el cliente
            error: error.message               // Detalle técnico del error
        });
    }
};