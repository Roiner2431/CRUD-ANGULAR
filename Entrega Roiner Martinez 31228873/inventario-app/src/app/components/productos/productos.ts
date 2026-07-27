// productos.ts
// Componente que gestiona la vista de productos: lista, formulario de
// creacion/edicion con seleccion de categoria y proveedor, y las
// acciones de editar/eliminar sobre la tabla.

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductoService, Producto } from '../../services/producto';
import { CategoriaService, Categoria } from '../../services/categoria';
import { ProveedorService, Proveedor } from '../../services/proveedor';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './productos.html',
  styleUrl: './productos.css'
})
export class ProductosComponent implements OnInit {
  productos: Producto[] = [];
  categorias: Categoria[] = []; // para llenar el <select> de categoria
  proveedores: Proveedor[] = []; // para llenar el <select> de proveedor

  productoActual: Producto = this.productoVacio();
  editando = false;

  constructor(
    private productoService: ProductoService,
    private categoriaService: CategoriaService,
    private proveedorService: ProveedorService
  ) {}

  ngOnInit(): void {
    this.cargarProductos();
    // Se cargan categorias y proveedores una sola vez, para los selects del formulario
    this.categoriaService.listar().subscribe(data => this.categorias = data);
    this.proveedorService.listar().subscribe(data => this.proveedores = data);
  }

  // Trae la lista actualizada de productos desde la API
  cargarProductos(): void {
    this.productoService.listar().subscribe(data => this.productos = data);
  }

  // Estado inicial (vacio) del formulario
  productoVacio(): Producto {
    return {
      nombre: '',
      descripcion: '',
      precio: 0,
      stock_actual: 0,
      categoria_id: 0,
      proveedor_id: 0
    };
  }

  // Crea o actualiza segun el estado del formulario
  guardar(): void {
    if (this.editando && this.productoActual.id) {
      this.productoService.actualizar(this.productoActual.id, this.productoActual)
        .subscribe(() => {
          this.cargarProductos();
          this.cancelar();
        });
    } else {
      this.productoService.crear(this.productoActual)
        .subscribe(() => {
          this.cargarProductos();
          this.cancelar();
        });
    }
  }

  // Carga los datos del producto seleccionado en el formulario
  editar(producto: Producto): void {
    this.productoActual = { ...producto };
    this.editando = true;
  }

  // Elimina un producto, pidiendo confirmacion antes
  eliminar(id: number): void {
    if (confirm('¿Seguro que deseas eliminar este producto?')) {
      this.productoService.eliminar(id).subscribe(() => this.cargarProductos());
    }
  }

  // Limpia el formulario y vuelve al modo "crear"
  cancelar(): void {
    this.productoActual = this.productoVacio();
    this.editando = false;
  }
}