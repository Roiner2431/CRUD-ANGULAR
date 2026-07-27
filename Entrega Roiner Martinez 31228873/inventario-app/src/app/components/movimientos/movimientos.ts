// movimientos.ts
// Componente que gestiona el registro de movimientos de inventario
// (entradas/salidas) y muestra el historial. Al registrar un movimiento,
// tambien refresca la lista de productos para reflejar el stock actualizado.

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MovimientoService, Movimiento } from '../../services/movimiento';
import { ProductoService, Producto } from '../../services/producto';

@Component({
  selector: 'app-movimientos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './movimientos.html',
  styleUrl: './movimientos.css'
})
export class MovimientosComponent implements OnInit {
  movimientos: Movimiento[] = [];
  productos: Producto[] = []; // para el <select> de producto y mostrar el stock actual
  mensajeError = ''; // muestra el error si el backend rechaza el movimiento

  movimientoActual: Movimiento = this.movimientoVacio();

  constructor(
    private movimientoService: MovimientoService,
    private productoService: ProductoService
  ) {}

  ngOnInit(): void {
    this.cargarMovimientos();
    this.productoService.listar().subscribe(data => this.productos = data);
  }

  // Trae el historial actualizado de movimientos desde la API
  cargarMovimientos(): void {
    this.movimientoService.listar().subscribe(data => this.movimientos = data);
  }

  // Estado inicial (vacio) del formulario
  movimientoVacio(): Movimiento {
    return {
      producto_id: 0,
      tipo: 'entrada',
      cantidad: 0,
      motivo: ''
    };
  }

  // Registra el movimiento; el backend valida el stock y lo actualiza solo
  registrar(): void {
    this.mensajeError = '';
    this.movimientoService.crear(this.movimientoActual).subscribe({
      next: () => {
        this.cargarMovimientos();
        // Se recarga la lista de productos para ver el stock ya actualizado
        this.productoService.listar().subscribe(data => this.productos = data);
        this.movimientoActual = this.movimientoVacio();
      },
      error: (err) => {
        // El backend devuelve, por ejemplo, "Stock insuficiente para esta salida"
        this.mensajeError = err.error?.error || 'Ocurrió un error al registrar el movimiento';
      }
    });
  }
}