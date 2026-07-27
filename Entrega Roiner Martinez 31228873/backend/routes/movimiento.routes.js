// routes/movimiento.routes.js
// Endpoints para la tabla "movimiento_inventario".
//
// PROCESO AUTOMATIZADO CLAVE de este proyecto:
// Cada vez que se registra un movimiento (entrada o salida), el stock_actual
// del producto se actualiza automaticamente dentro de una misma transaccion.
// Si el movimiento es "salida" y no hay stock suficiente, se rechaza.

const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/movimientos -> Lista todos los movimientos con el nombre del producto
router.get('/', async (req, res) => {
  try {
    const resultado = await pool.query(`
      SELECT m.*, p.nombre AS producto_nombre
      FROM movimiento_inventario m
      JOIN producto p ON m.producto_id = p.id
      ORDER BY m.fecha DESC
    `);
    res.json(resultado.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/movimientos -> Registra un movimiento y actualiza el stock automaticamente
router.post('/', async (req, res) => {
  const cliente = await pool.connect();
  try {
    const { producto_id, tipo, cantidad, motivo } = req.body;

    await cliente.query('BEGIN');

    // 1. Verificar el stock actual del producto
    const productoResultado = await cliente.query(
      'SELECT stock_actual FROM producto WHERE id = $1 FOR UPDATE',
      [producto_id]
    );

    if (productoResultado.rows.length === 0) {
      await cliente.query('ROLLBACK');
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    const stockActual = productoResultado.rows[0].stock_actual;

    // 2. Calcular el nuevo stock segun el tipo de movimiento
    let nuevoStock;
    if (tipo === 'entrada') {
      nuevoStock = stockActual + cantidad;
    } else if (tipo === 'salida') {
      if (cantidad > stockActual) {
        await cliente.query('ROLLBACK');
        return res.status(400).json({ error: 'Stock insuficiente para esta salida' });
      }
      nuevoStock = stockActual - cantidad;
    } else {
      await cliente.query('ROLLBACK');
      return res.status(400).json({ error: "El tipo debe ser 'entrada' o 'salida'" });
    }

    // 3. Insertar el movimiento
    const movimientoResultado = await cliente.query(
      `INSERT INTO movimiento_inventario (producto_id, tipo, cantidad, motivo)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [producto_id, tipo, cantidad, motivo]
    );

    // 4. Actualizar el stock del producto (esto es lo que se automatiza)
    await cliente.query('UPDATE producto SET stock_actual = $1 WHERE id = $2', [nuevoStock, producto_id]);

    await cliente.query('COMMIT');
    res.status(201).json(movimientoResultado.rows[0]);
  } catch (error) {
    await cliente.query('ROLLBACK');
    res.status(500).json({ error: error.message });
  } finally {
    cliente.release();
  }
});

module.exports = router;
