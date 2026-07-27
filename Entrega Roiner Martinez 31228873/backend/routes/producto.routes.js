// routes/producto.routes.js
// Endpoints CRUD para la tabla "producto".
// Se hace JOIN con categoria y proveedor para mostrar sus nombres,
// no solo el id, lo cual es util para mostrarlo en las tablas de Angular.

const express = require('express');
const router = express.Router();
const pool = require('../db');

const SELECT_PRODUCTO_CON_RELACIONES = `
  SELECT p.*, c.nombre AS categoria_nombre, pr.nombre AS proveedor_nombre
  FROM producto p
  LEFT JOIN categoria c ON p.categoria_id = c.id
  LEFT JOIN proveedor pr ON p.proveedor_id = pr.id
`;

// GET /api/productos -> Lista todos los productos con su categoria y proveedor
router.get('/', async (req, res) => {
  try {
    const resultado = await pool.query(`${SELECT_PRODUCTO_CON_RELACIONES} ORDER BY p.id`);
    res.json(resultado.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/productos/:id -> Obtiene un producto por id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await pool.query(`${SELECT_PRODUCTO_CON_RELACIONES} WHERE p.id = $1`, [id]);
    if (resultado.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(resultado.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/productos -> Crea un nuevo producto
router.post('/', async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock_actual, categoria_id, proveedor_id } = req.body;
    const resultado = await pool.query(
      `INSERT INTO producto (nombre, descripcion, precio, stock_actual, categoria_id, proveedor_id)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [nombre, descripcion, precio, stock_actual || 0, categoria_id, proveedor_id]
    );
    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/productos/:id -> Edita un producto existente
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, stock_actual, categoria_id, proveedor_id } = req.body;
    const resultado = await pool.query(
      `UPDATE producto
       SET nombre = $1, descripcion = $2, precio = $3, stock_actual = $4, categoria_id = $5, proveedor_id = $6
       WHERE id = $7 RETURNING *`,
      [nombre, descripcion, precio, stock_actual, categoria_id, proveedor_id, id]
    );
    if (resultado.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json(resultado.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/productos/:id -> Elimina un producto
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await pool.query('DELETE FROM producto WHERE id = $1 RETURNING *', [id]);
    if (resultado.rows.length === 0) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    res.json({ mensaje: 'Producto eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
