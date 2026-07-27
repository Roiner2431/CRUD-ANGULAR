// server.js
// Punto de entrada del backend. Configura Express, CORS (para que Angular
// pueda consumir la API desde otro puerto) y monta las rutas de cada entidad.

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const categoriaRoutes = require('./routes/categoria.routes');
const proveedorRoutes = require('./routes/proveedor.routes');
const productoRoutes = require('./routes/producto.routes');
const movimientoRoutes = require('./routes/movimiento.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/categorias', categoriaRoutes);
app.use('/api/proveedores', proveedorRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/movimientos', movimientoRoutes);

app.get('/', (req, res) => {
  res.send('API de Gestion de Inventario funcionando correctamente');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
