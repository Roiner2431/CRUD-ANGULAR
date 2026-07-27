// routes/categoria.routes.js
// Endpoints CRUD para la tabla "categoria".
// Cada funcion maneja una operacion: Listar, Ver una, Crear, Editar, Eliminar.

const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET /api/categorias -> Lista todas las categorias
router.get('/', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT * FROM categoria ORDER BY id');
    res.json(resultado.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/categorias/:id -> Obtiene una categoria por id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await pool.query('SELECT * FROM categoria WHERE id = $1', [id]);
    if (resultado.rows.length === 0) {
      return res.status(404).json({ error: 'Categoria no encontrada' });
    }
    res.json(resultado.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/categorias -> Crea una nueva categoria
router.post('/', async (req, res) => {
  try {
    const { nombre, descripcion } = req.body;
    const resultado = await pool.query(
      'INSERT INTO categoria (nombre, descripcion) VALUES ($1, $2) RETURNING *',
      [nombre, descripcion]
    );
    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/categorias/:id -> Edita una categoria existente
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion } = req.body;
    const resultado = await pool.query(
      'UPDATE categoria SET nombre = $1, descripcion = $2 WHERE id = $3 RETURNING *',
      [nombre, descripcion, id]
    );
    if (resultado.rows.length === 0) {
      return res.status(404).json({ error: 'Categoria no encontrada' });
    }
    res.json(resultado.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE /api/categorias/:id -> Elimina una categoria
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const resultado = await pool.query('DELETE FROM categoria WHERE id = $1 RETURNING *', [id]);
    if (resultado.rows.length === 0) {
      return res.status(404).json({ error: 'Categoria no encontrada' });
    }
    res.json({ mensaje: 'Categoria eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
