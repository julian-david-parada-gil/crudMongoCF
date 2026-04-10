/**
 * ========================================
 *  CONTROLADOR DE AUTENTICACIÓN
 * ========================================
 *
 * Este módulo gestiona el registro (signup) y el inicio de sesión (signin)
 * de usuarios en el sistema. Genera tokens JWT para autenticar peticiones
 * posteriores sin necesidad de reenviar credenciales.
 *
 * Operaciones:
 *   - signup(): Registrar nuevo usuario y emitir token JWT
 *   - signin(): Autenticar usuario existente y emitir token JWT
 *
 * Flujo general:
 *   1. El cliente envía credenciales en el body de la petición HTTP.
 *   2. El controlador valida los datos y consulta la base de datos.
 *   3. Si todo es correcto, se firma un token JWT y se devuelve al cliente.
 *   4. El cliente debe enviar ese token en el header Authorization
 *      (Bearer <token>) en todas las peticiones protegidas.
 */

// Modelo de usuario → define el esquema y los métodos de la colección 'users' en MongoDB
// Archivo: backend/models/User.js
const User = require('../models/User');

// bcryptjs → librería para comparar contraseñas con el hash almacenado en BD
// Se instala con: npm install bcryptjs
const bcrypt = require('bcryptjs');

// jsonwebtoken → librería para crear (sign) y verificar tokens JWT
// Se instala con: npm install jsonwebtoken
const jwt = require('jsonwebtoken');

// Configuración de JWT → contiene el secret, tiempo de expiración y salt rounds
// Archivo: backend/config/auth.config.js  (los valores vienen del archivo .env)
const config = require('../config/auth.config');

/**
 * SIGNUP: Crear nuevo usuario (solo admin)
 * 
 * POST /api/auth/signup
 * Body: { username, email, password, role }
 * 
 * - Crea usuario en la BD
 * - Encriptación de contraseña antes de guardar (automático en modelo)
 * - Genera token JWT
 * - Retorna usuario sin mostrar la contraseña
 */
exports.signup = async (req, res) => { // Función async exportada: req = petición HTTP entrante, res = respuesta HTTP saliente
    try { // Intenta ejecutar el registro; si ocurre un error lo captura el bloque catch
        // Crear nuevo usuario con los datos que llegan en el body de la petición POST
        const user = new User({ // Instancia un nuevo documento User con los datos del body
            username: req.body.username, // Nombre de usuario enviado por el cliente
            email: req.body.email,       // Correo electrónico enviado por el cliente
            password: req.body.password, // Contraseña en texto plano (se encripta en el pre-save del modelo)
            role: req.body.role || 'auxiliar'  // Si no se envía rol en el body, se asigna 'auxiliar' por defecto
        });

        // Guardar en base de datos.
        // El modelo User tiene un middleware pre-save que encripta la contraseña
        // automáticamente usando bcrypt antes de persistirla en MongoDB.
        const savedUser = await user.save(); // Persiste el documento en MongoDB y retorna el documento guardado

        // Generar token JWT que expira según config.jwtExpiration (por defecto 24 horas).
        // El payload del token incluye id, role y email para que los middlewares
        // de autenticación puedan identificar al usuario sin consultar la BD.
        // config.secret viene de la variable de entorno JWT_SECRET (backend/config/auth.config.js)
        const token = jwt.sign( // Crea y firma el token JWT con el payload y la clave secreta
            { 
                id: savedUser._id,    // ID único del usuario en MongoDB
                role: savedUser.role, // Rol para autorización (admin, coordinador, auxiliar)
                email: savedUser.email // Email del usuario recién registrado
            },
            config.secret,            // Clave secreta para firmar el token (desde .env)
            { expiresIn: config.jwtExpiration } // Duración del token (desde .env, default 86400 s)
        );

        // Construir objeto de respuesta excluyendo el campo password
        // para que la contraseña (aunque esté hasheada) nunca viaje al cliente
        const userResponse = { // Objeto con solo los datos seguros del usuario para enviar al cliente
            id: savedUser._id,            // ID único del usuario generado por MongoDB
            username: savedUser.username, // Nombre de usuario del documento guardado
            email: savedUser.email,       // Email del usuario del documento guardado
            role: savedUser.role          // Rol asignado al nuevo usuario
        };

        res.status(200).json({ // Envía respuesta HTTP 200 (OK) con token y datos del usuario creado
            success: true,                                // Indica que el registro fue exitoso
            message: 'Usuario registrado correctamente',  // Mensaje descriptivo para el cliente/frontend
            token: token,                                 // Token JWT para usar en el header Authorization de futuras peticiones
            user: userResponse                            // Datos del usuario registrado (sin contraseña)
        });
    } catch (error) { // Captura errores inesperados (BD caída, validación de esquema, email duplicado, etc.)
        return res.status(500).json({ // Respuesta HTTP 500: error interno del servidor
            success: false,                       // Indica que la operación falló
            message: 'Error al registrar usuario', // Mensaje de error descriptivo para el cliente
            error: error.message                  // Detalle técnico del error (propiedad del objeto Error de JS)
        });
    }
};

/**
 * SIGNIN: Login de usuario
 * 
 * POST /api/auth/signin
 * Body: { email o username, password }
 * 
 * - Busca usuario por email o username
 * - Valida contraseña con bcryptjs (comparación hash)
 * - Si es correcto, genera token JWT
 * - Token se usa para autenticar futuras solicitudes
 */
exports.signin = async (req, res) => { // Función async exportada: req = petición HTTP entrante, res = respuesta HTTP saliente
    try { // Intenta ejecutar el login; si ocurre un error lo captura el bloque catch
        // Validar que se envíe email o username
        if (!req.body.email && !req.body.username) { // Si no viene ninguno de los dos identificadores en el body
            return res.status(400).json({ // Corta la ejecución y responde 400 (Bad Request)
                success: false,                       // Indica que la validación falló
                message: 'Email o username requerido' // Informa al cliente qué dato obligatorio falta
            });
        }
        
        // Validar que se envíe contraseña
        if (!req.body.password) { // Si el campo password no viene en el body de la petición
            return res.status(400).json({ // Corta la ejecución y responde 400 (Bad Request)
                success: false,                 // Indica que la validación falló
                message: 'Contraseña requerida' // Informa al cliente que la contraseña es obligatoria
            });
        }

        // Buscar usuario en MongoDB buscando coincidencia en email O username.
        // El operador $or permite que el cliente envíe cualquiera de los dos campos.
        // .select('+password') fuerza que Mongoose incluya el campo password,
        // que normalmente está oculto en el esquema (select: false en el modelo).
        const user = await User.findOne({ // Consulta la colección 'users' buscando el usuario
            $or: [ // Operador MongoDB: busca documentos que cumplan al menos una condición
                { username: req.body.username }, // Condición 1: coincidencia por nombre de usuario
                { email: req.body.email }         // Condición 2: coincidencia por correo electrónico
            ]
        }).select('+password'); // Incluye el campo password en el resultado (oculto por defecto en el esquema)

        // Si no existe usuario con ese email/username
        if (!user) { // findOne() retorna null si no encuentra ningún documento que coincida
            return res.status(404).json({ // Respuesta 404: recurso solicitado no encontrado
                success: false,                  // Indica que el usuario no existe
                message: 'Usuario no encontrado' // Informa al cliente que no hay coincidencias
            });
        }

        // Verificar que el usuario tenga contraseña (por si acaso)
        if (!user.password) { // Guarda frente a documentos con el campo password ausente o vacío
            return res.status(500).json({ // Respuesta 500: inconsistencia de datos en el servidor
                success: false,                              // Indica error interno
                message: 'Error interno: usuario sin contraseña' // Error de integridad del documento
            });
        }

        // Comparar la contraseña en texto plano (enviada en el body) con el hash
        // almacenado en MongoDB. bcrypt.compare() aplica el mismo proceso de hash
        // y compara internamente, sin necesidad de desencriptar.
        const isPasswordValid = await bcrypt.compare(req.body.password, user.password); // true = coinciden, false = no coinciden

        if (!isPasswordValid) { // Si la contraseña enviada no coincide con el hash almacenado en BD
            return res.status(401).json({ // Respuesta 401: Unauthorized (credenciales inválidas)
                success: false,                  // Indica que la autenticación falló
                message: 'Contraseña incorrecta' // Informa al cliente que la contraseña no es válida
            });
        }

        // Generar token JWT con expiración configurada en auth.config.js (default 24 h).
        // El payload incluye id, role y email para identificar al usuario en cada petición.
        const token = jwt.sign( // Crea y firma el token JWT con el payload y la clave secreta
            { 
                id: user._id,    // ID del usuario en MongoDB (identificador único del documento)
                role: user.role, // Rol del usuario para control de acceso en middlewares
                email: user.email // Email del usuario autenticado
            },
            config.secret,              // Clave secreta desde variable de entorno JWT_SECRET
            { expiresIn: config.jwtExpiration } // Duración: variable JWT_EXPIRATION o 86400 s
        );

        // Construir respuesta excluyendo la contraseña hasheada
        const userResponse = { // Objeto con solo los datos seguros del usuario para enviar al cliente
            id: user._id,            // ID único del usuario en MongoDB
            username: user.username, // Nombre de usuario del documento
            email: user.email,       // Email del usuario del documento
            role: user.role          // Rol asignado (admin, coordinador, auxiliar)
        };

        res.status(200).json({ // Envía respuesta HTTP 200 (OK) con token y datos del usuario
            success: true,              // Indica que el login fue exitoso
            message: 'Login exitoso',   // Mensaje descriptivo para el cliente/frontend
            token: token,               // Token JWT para usar en el header Authorization de futuras peticiones
            user: userResponse          // Datos del usuario autenticado (sin contraseña)
        });

    } catch (error) { // Captura errores inesperados (BD caída, token mal configurado, etc.)
        return res.status(500).json({ // Respuesta HTTP 500: error interno del servidor
            success: false,                      // Indica que la operación falló
            message: 'Error al iniciar sesión',  // Mensaje de error descriptivo para el cliente
            error: error.message                 // Detalle técnico del error (propiedad del objeto Error de JS)
        });
    }
};