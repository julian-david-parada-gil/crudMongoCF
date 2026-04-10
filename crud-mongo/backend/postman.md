# Manual de Pruebas Postman para CRUD-Mongo

Este manual te guía para probar todos los endpoints principales del backend usando Postman. Incluye ejemplos de cada petición y los datos recomendados para probar.

---

## 1. Autenticación

### Login
- **Método:** POST
- **URL:** http://localhost:3000/api/auth/signin
- **Body (JSON):**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

---

## 2. Usuarios

### Listar usuarios
- **Método:** GET
- **URL:** http://localhost:3000/api/users
- **Headers:**
  - x-access-token: [token JWT]

### Crear usuario
- **Método:** POST
- **URL:** http://localhost:3000/api/users
- **Headers:**
  - x-access-token: [token JWT]
- **Body (JSON):**
```json
{
  "username": "nuevo",
  "email": "nuevo@correo.com",
  "password": "clave123",
  "role": "auxiliar"
}
```

### Editar usuario
- **Método:** PUT
- **URL:** http://localhost:3000/api/users/{id}
- **Headers:**
  - x-access-token: [token JWT]
- **Body (JSON):**
```json
{
  "email": "nuevo2@correo.com",
  "role": "coordinador"
}
```

### Eliminar usuario
- **Método:** DELETE
- **URL:** http://localhost:3000/api/users/{id}
- **Headers:**
  - x-access-token: [token JWT]

---

## 3. Categorías

### Listar categorías
- **Método:** GET
- **URL:** http://localhost:3000/api/categories
- **Headers:**
  - x-access-token: [token JWT]

### Crear categoría
- **Método:** POST
- **URL:** http://localhost:3000/api/categories
- **Headers:**
  - x-access-token: [token JWT]
- **Body (JSON):**
```json
{
  "name": "Electrónica",
  "description": "Artículos electrónicos"
}
```

### Editar categoría
- **Método:** PUT
- **URL:** http://localhost:3000/api/categories/{id}
- **Headers:**
  - x-access-token: [token JWT]
- **Body (JSON):**
```json
{
  "name": "Electrodomésticos"
}
```

### Eliminar categoría
- **Método:** DELETE
- **URL:** http://localhost:3000/api/categories/{id}
- **Headers:**
  - x-access-token: [token JWT]

---

## 4. Subcategorías

### Listar subcategorías
- **Método:** GET
- **URL:** http://localhost:3000/api/subcategories
- **Headers:**
  - x-access-token: [token JWT]

### Crear subcategoría
- **Método:** POST
- **URL:** http://localhost:3000/api/subcategories
- **Headers:**
  - x-access-token: [token JWT]
- **Body (JSON):**
```json
{
  "name": "Celulares",
  "description": "Subcategoría de celulares",
  "category": "[id de categoría]"
}
```

### Editar subcategoría
- **Método:** PUT
- **URL:** http://localhost:3000/api/subcategories/{id}
- **Headers:**
  - x-access-token: [token JWT]
- **Body (JSON):**
```json
{
  "name": "Smartphones"
}
```

### Eliminar subcategoría
- **Método:** DELETE
- **URL:** http://localhost:3000/api/subcategories/{id}
- **Headers:**
  - x-access-token: [token JWT]

---

## 5. Productos

### Listar productos
- **Método:** GET
- **URL:** http://localhost:3000/api/products
- **Headers:**
  - x-access-token: [token JWT]

### Crear producto
- **Método:** POST
- **URL:** http://localhost:3000/api/products
- **Headers:**
  - x-access-token: [token JWT]
- **Body (JSON):**
```json
{
  "name": "iPhone 15",
  "description": "Smartphone Apple",
  "price": 1200,
  "stock": 10,
  "category": "[id de categoría]",
  "subcategory": "[id de subcategoría]"
}
```

### Editar producto
- **Método:** PUT
- **URL:** http://localhost:3000/api/products/{id}
- **Headers:**
  - x-access-token: [token JWT]
- **Body (JSON):**
```json
{
  "price": 1100,
  "stock": 8
}
```

### Eliminar producto
- **Método:** DELETE
- **URL:** http://localhost:3000/api/products/{id}
- **Headers:**
  - x-access-token: [token JWT]

---

## 6. Estadísticas

### Obtener estadísticas
- **Método:** GET
- **URL:** http://localhost:3000/api/statistics
- **Headers:**
  - x-access-token: [token JWT]

---

## Notas
- Reemplaza `[token JWT]` por el token recibido al hacer login.
- Reemplaza `{id}` por el id real del recurso que quieres modificar/eliminar.
- Puedes usar la función "Pre-request Script" de Postman para guardar el token automáticamente.

---

¡Listo para probar tu API con Postman!
