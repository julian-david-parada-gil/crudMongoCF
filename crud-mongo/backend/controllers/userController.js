/**
 * ========================================
 *  CONTROLADOR DE USUARIOS
 * ========================================
 * 
 * Este módulo maneja todas las operaciones CRUD para gestión de usuarios.
 * Incluye control de acceso basado en roles (role-based access control).
 * 
 * Roles y permisos:
 *   - admin: Puede acceder a todos los usuarios y todas las funcionalidades
 *   - coordinador: Puede ver usuarios (excepto admins) y crear auxiliares
 *   - auxiliar: Solo puede ver y actualizar su propio perfil (campos limitados)
 * 
 * Características de seguridad:
 *   - Las contraseñas nunca se devuelven en respuestas (select('-password'))
 *   - Los auxiliares no pueden ver otros usuarios ni modificar roles
 *   - Los coordinadores no pueden ver administradores
 *   - Soft delete: Desactivar usuarios (active: false)
 *   - Hard delete: Eliminar permanentemente (query param hardDelete=true)
 * 
 * Operaciones:
 *   - getAllUsers(): Listar usuarios con filtro por rol
 *   - getUserById(): Obtener usuario específico con validación de permisos
 *   - createUser(): Crear nuevo usuario con validación
 *   - updateUser(): Actualizar usuario con restricciones por rol
 *   - deleteUser(): Soft delete o hard delete
 */

// Modelo User → define el esquema de la colección 'users' en MongoDB.
// Incluye un middleware pre-save que encripta la contraseña con bcrypt
// antes de guardar el documento.
// Archivo: backend/models/User.js
const User = require('../models/User');

// bcryptjs → librería para encriptar y comparar contraseñas.
// Se usa al actualizar la contraseña de un usuario (hash manual si es necesario).
// Se instala con: npm install bcryptjs
const bcrypt = require('bcryptjs');

/**
 * READ: Obtener lista de todos los usuarios
 * 
 * GET /api/users
 * Auth: Bearer token requerido
 * Query params:
 *   - includeInactive=true : Incluir usuarios desactivados (default: false)
 * 
 * Control de acceso:
 *   - auxiliar: Solo ve su propio usuario
 *   - coordinador, admin: Ven todos los usuarios
 * 
 * Por defecto:
 *   - Retorna solo usuarios activos (active !== false)
 *   - Nunca retorna el campo password (select('-password'))
 *   - Ordenamiento no especificado (orden de BD)
 * 
 * Retorna:
 *   - 200: Array de usuarios filtrados
 *   - 500: Error de servidor
 */
exports.getAllUsers = async  (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try { // Intenta obtener los usuarios; si hay error lo captura el catch
        // Leer query param ?includeInactive=true.
        // Si se envía, se muestran también los usuarios desactivados (active: false).
        // Si no se envía, el filtro excluye documentos donde active sea false.
        const includeInactive = req.query.includeInactive === 'true'; // Lee ?includeInactive de la URL
        const activeFilter = includeInactive ? {} : { active: { $ne: false } }; // Sin inactivos: excluye donde active === false

        let users; // Variable que almacenará el array de usuarios según el rol
        // Control de acceso basado en rol
        if (req.userRole === 'auxiliar') { // Los auxiliares solo pueden verse a sí mismos
            // Los auxiliares solo pueden verse a sí mismos
            users = await User.find({ _id: req.userId, ...activeFilter }).select('-password'); // Filtra solo el propio usuario; excluye el campo password
        } else { // admin y coordinador tienen acceso a todos los usuarios
            // Los admin y coordinadores ven a todos los usuarios
            users = await User.find(activeFilter).select('-password'); // Obtiene todos los usuarios activos; excluye el campo password
        }
        res.status(200).json({ // Respuesta 200: OK, consulta exitosa
            success: true, // Indica que la operación fue exitosa
            data: users    // Array de usuarios (sin contraseñas)
        });

    } catch (error) { // Captura errores de conexión a BD u otros inesperados
        console.error('[CONTROLLER] Error en getAllUsers: ', error.message); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                                   // Indica fallo en la operación
            message:'Error en obtener todos los usuarios' // Mensaje de error para el cliente
        });
    }
};

/**
 * READ: Obtener un usuario específico por ID
 * 
 * GET /api/users/:id
 * Auth: Bearer token requerido
 * 
 * Validaciones de acceso:
 *   - auxiliar: Solo puede ver su propio usuario
 *   - coordinador: No puede ver administradores
 *   - admin: Puede ver cualquier usuario
 * 
 * Retorna:
 *   - Usuario sin el campo password
 * 
 * Respuestas:
 *   - 200: Usuario encontrado
 *   - 403: Sin permiso para ver este usuario
 *   - 404: Usuario no encontrado
 *   - 500: Error de servidor
 */
exports.getUserById = async  (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try{ // Intenta obtener el usuario por ID; si hay error lo captura el catch
        const user = await User.findById(req.params.id).select('-password'); // Busca en 'users' por el _id de la URL; excluye el campo password del resultado

        if(!user){ // Si findById retorna null, el usuario no existe
            return res.status(404).json({ // Respuesta 404: recurso no encontrado
                success: false,                 // Indica que la búsqueda no tuvo resultado
                message:'Usuario no encontrado' // Informa al cliente que el ID no existe
            });
        }

        // Validaciones de acceso
        // Los auxiliares solo pueden ver su propio perfil
        if (req.userRole === 'auxiliar' && req.userId!== user.id.toString()){ // Auxiliar intentando ver a otro usuario
            return res.status(403).json({ // Respuesta 403: Forbidden (acceso denegado)
                success: false,                                  // Indica que no tiene permisos
                message:'No tienes permiso para ver este usuario' // Informa al cliente el motivo
            });
        }

        // Los coordinadores no pueden ver administradores
        if(req.userRole === 'coordinador' && user.role === 'admin' ){ // Coordinador intentando ver un admin
            return res.status(403).json({ // Respuesta 403: Forbidden (acceso denegado)
                success: false,                       // Indica que no tiene permisos
                message:'NO puedes ver usuarios admin' // Informa al cliente la restricción de rol
            });
        }

        res.status(200).json({ // Respuesta 200: OK, usuario encontrado
            success: true, // Indica que la consulta fue exitosa
            user           // Objeto del usuario (sin contraseña)
        });

    } catch (error) { // Captura errores de BD o IDs con formato inválido
        console.error('Error en getUserById: ', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                                         // Indica fallo en la operación
            message:'Error al encontrar al usuario especificado', // Mensaje de error para el cliente
            error: error.message                                    // Detalle técnico del error
        });
    }
};

/**
 * CREATE: Crear un nuevo usuario
 * 
 * POST /api/users
 * Auth: Bearer token requerido
 * Roles: admin, coordinador (con restricciones)
 * 
 * Body requerido:
 *   - username (string): Nombre de usuario único
 *   - email (string): Email único
 *   - password (string): Contraseña (se encripta en el modelo pre-save)
 *   - role (string): admin | coordinador | auxiliar
 * 
 * Validaciones:
 *   - El modelo User valida campos requeridos y únicos
 *   - La contraseña se encripta automáticamente en pre-save middleware
 *   - Se retorna usuario creado SIN la contraseña
 * 
 * Retorna:
 *   - 201: Usuario creado (sin password)
 *   - 400: Validación fallida (email/username duplicado)
 *   - 500: Error de servidor
 */
exports.createUser = async  (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try{ // Intenta crear el usuario; si hay error lo captura el catch
        const {username, email, password, role} = req.body; // Desestructura los campos del cuerpo de la petición

        // Crear usuario nuevo
        const user = new User({ // Instancia el modelo User con los datos del body
            username, // Nombre de usuario
            email,    // Correo electrónico
            password, // Contraseña en texto plano (el pre-save la hasheará con bcrypt)
            role      // Rol del usuario (admin, coordinador o auxiliar)
        });

        // Guardar en BD (pre-save middleware encripta la contraseña)
        const savedUser = await user.save(); // Persiste el documento en la colección 'users'; el pre-save hashea la contraseña

        res.status(201).json({ // Respuesta 201: Created (usuario creado exitosamente)
            success: true,              // Indica que la creación fue exitosa
            message: 'Usuario creado',  // Mensaje descriptivo para el cliente
            user:{ // Objeto de respuesta con solo los campos seguros (sin password)
                id: savedUser._id,            // ID único del documento generado por MongoDB
                username: savedUser.username, // Nombre de usuario registrado
                email: savedUser.email,       // Email registrado
                role: savedUser.role          // Rol asignado al usuario
            }
        });

    } catch (error) { // Captura errores de BD, validación o duplicados
        console.error('Error en createUser: ', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,              // Indica fallo en la operación
            message:'Error al crear usuario', // Mensaje de error para el cliente
            error: error.message         // Detalle técnico del error
        });
    }
};

/**
 * UPDATE: Actualizar un usuario existente
 * 
 * PUT /api/users/:id
 * Auth: Bearer token requerido
 * 
 * Body (opcionales):
 *   - username: Nuevo nombre de usuario
 *   - email: Nuevo email
 *   - password: Nueva contraseña (se encripta)
 *   - role: Nuevo rol
 * 
 * Validaciones y restricciones:
 *   - auxiliar: Solo puede actualizar su propio perfil
 *   - auxiliar: No puede cambiar su propio rol
 *   - admin, coordinador: Pueden actualizar otros usuarios
 * 
 * Comportamiento:
 *   - Solo actualiza campos enviados en body
 *   - Retorna usuario actualizado sin password
 *   - Si se intenta cambiar password, el modelo pre-save lo encripta
 * 
 * Retorna:
 *   - 200: Usuario actualizado
 *   - 403: Sin permiso para actualizar
 *   - 404: Usuario no encontrado
 *   - 500: Error de servidor
 */
exports.updateUser = async (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try { // Intenta actualizar el usuario; si hay error lo captura el catch
        // Restricción: auxiliar solo puede actualizar su propio perfil
        if (req.userRole === 'auxiliar' && req.userId.toString() !== req.params.id) { // Auxiliar intentando modificar a otro usuario
            return res.status(403).json({ // Respuesta 403: Forbidden (acceso denegado)
                success: false,                                        // Indica que no tiene permisos
                message: 'No tienes permiso para actualizar este usuario' // Informa al cliente la restricción
            });
        }

        // Restricción: auxiliar no puede cambiar su propio rol
        if (req.userRole === 'auxiliar' && req.body.role) { // Auxiliar intentando cambiar su rol
            return res.status(403).json({ // Respuesta 403: Forbidden (acceso denegado)
                success: false,                                  // Indica que no tiene permisos
                message: 'No tienes permiso para modificar tu rol' // Informa al cliente la restricción
            });
        }

        // $set aplica solo los campos enviados en req.body, sin sobrescribir
        // los campos que no se incluyeron en la petición.
        // { new: true } hace que Mongoose retorne el documento YA actualizado.
        // .select('-password') excluye el campo password de la respuesta.
        const updatedUser = await User.findByIdAndUpdate( // Busca por ID de la URL y aplica los cambios
            req.params.id,    // ID del usuario a actualizar (viene en la URL)
            { $set: req.body }, // $set actualiza solo los campos enviados, sin tocar los demás
            { new: true, runValidators: true } // Retorna el documento actualizado y aplica validadores del schema (ej: regex de email)
        ).select('-password'); // Excluye el campo password del resultado para no enviarlo al cliente

        if (!updatedUser) { // Si findByIdAndUpdate retorna null, el usuario no existe
            return res.status(404).json({ // Respuesta 404: recurso no encontrado
                success: false,                 // Indica que no se encontró el recurso
                message: 'Usuario no encontrado' // Informa al cliente que el ID no existe
            });
        }

        res.status(200).json({ // Respuesta 200: OK, actualización exitosa
            success: true,              // Indica que la actualización fue exitosa
            message: 'Usuario actualizado', // Mensaje descriptivo para el cliente
            user: updatedUser           // Retorna el objeto del usuario actualizado (sin password)
        });

    } catch (error) { // Captura errores de BD, validación o IDs inválidos
        console.error('Error en updateUser: ', error); // Registra el error en el log del servidor
        if (error.name === 'ValidationError') { // Error de validación del schema (ej: email inválido)
            return res.status(400).json({ // Respuesta 400: Bad Request (datos enviados inválidos)
                success: false,
                message: Object.values(error.errors).map(e => e.message).join(', '), // Extrae los mensajes de validación del schema
                error: error.message
            });
        }
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                          // Indica fallo en la operación
            message: 'Error al actualizar el usuario', // Mensaje de error para el cliente
            error: error.message                     // Detalle técnico del error
        });
    }
};

/**
 * DELETE: Eliminar o desactivar un usuario
 * 
 * DELETE /api/users/:id
 * Auth: Bearer token requerido
 * Roles: admin
 * Query params:
 *   - hardDelete=true : Eliminar permanentemente
 *   - Default: Soft delete (desactivar)
 * 
 * Restricciones de seguridad:
 *   - No se permite desactivar a otros administradores
 *   - Un admin solo puede desactivar a otro admin si es a sí mismo
 * 
 * SOFT DELETE (default):
 *   - Marca usuario como inactivo (active: false)
 *   - Usuario desaparece de listados (filtro active)
 *   - Datos recuperables
 *   - Se mantiene relación con datos creados por el usuario
 * 
 * HARD DELETE (hardDelete=true):
 *   - Elimina permanentemente el usuario de la BD
 *   - NO SE PUEDE RECUPERAR
 *   - Se mantiene referencia de createdBy en productos (integridad referencial)
 * 
 * Retorna:
 *   - 200: Usuario eliminado/desactivado
 *   - 403: Sin permiso (intento de eliminar otro admin)
 *   - 404: Usuario no encontrado
 *   - 500: Error de servidor
 */
exports.deleteUser = async  (req, res) => { // Función async exportada: req = petición HTTP, res = respuesta HTTP
    try{ // Intenta eliminar/desactivar el usuario; si hay error lo captura el catch
        const isHardDelete = req.query.hardDelete === 'true'; // Lee ?hardDelete de la URL: true = eliminar, false = desactivar
        const userToDelete = await User.findById(req.params.id); // Busca el usuario a eliminar por el ID de la URL
        
        if (!userToDelete) { // Si findById retorna null, el usuario no existe
            return res.status(404).json({ // Respuesta 404: recurso no encontrado
                success: false,                  // Indica que no se encontró el recurso
                message: 'usuario no encontrado' // Informa al cliente que el ID no existe
            });
        }

        // Protección: No permitir desactivar otros administradores
        // (Un admin solo puede desactivarse a sí mismo)
        if (userToDelete.role === 'admin' && userToDelete._id.toString() !== req.userId.toString()) { // Intento de eliminar a otro admin
            return res.status(403).json({ // Respuesta 403: Forbidden (acción no permitida)
                success: false,                                          // Indica que no tiene permisos
                message: 'No tienes permiso para desactivar administradores' // Informa la restricción de seguridad
            });
        }

        if (isHardDelete) { // Rama para eliminación permanente (NO recuperable)
            // ===== HARD DELETE: Eliminar permanentemente de la BD =====
            await User.findByIdAndDelete(req.params.id); // Borra permanentemente el documento de 'users'
            res.status(200).json({ // Respuesta 200: OK, eliminación completada
                success: true,                            // Indica que el hard delete fue exitoso
                message: 'Usuario eliminado permanentemente', // Mensaje descriptivo
                data: userToDelete                        // Retorna los datos del usuario eliminado como referencia
            });
        } else { // Rama para soft delete (datos recuperables)
            // ===== SOFT DELETE: Solo marcar como inactivo =====
            userToDelete.active = false; // Marca el usuario como inactivo (NO se elimina de la BD)
            await userToDelete.save();   // Persiste el cambio del campo active en MongoDB

            res.status(200).json({ // Respuesta 200: OK, desactivación completada
                success: true,                             // Indica que el soft delete fue exitoso
                message: 'Usuario desactivado exitosamente', // Mensaje descriptivo para el cliente
                data: userToDelete                         // Retorna el objeto del usuario desactivado
            });
        }
    } catch (error) { // Captura errores de BD u otros inesperados
        console.error('Error en deleteUser: ', error); // Registra el error en el log del servidor
        res.status(500).json({ // Respuesta 500: error interno del servidor
            success: false,                          // Indica fallo en la operación
            message:'Error al desactivar el usuario', // Mensaje de error para el cliente
            error: error.message                     // Detalle técnico del error
        });
    }
};