// categorias.ts
// Componente que gestiona la vista de categorias: lista, formulario de
// creacion/edicion, y las acciones de editar/eliminar sobre la tabla.

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoriaService, Categoria } from '../../services/categoria';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './categorias.html',
  styleUrl: './categorias.css'
})
export class CategoriasComponent implements OnInit {
  categorias: Categoria[] = [];
  categoriaActual: Categoria = { nombre: '', descripcion: '' };
  editando = false; // controla si el formulario esta creando o editando

  constructor(private categoriaService: CategoriaService) {}

  ngOnInit(): void {
    this.cargarCategorias();
  }

  // Trae la lista actualizada de categorias desde la API
  cargarCategorias(): void {
    this.categoriaService.listar().subscribe(data => this.categorias = data);
  }

  // Crea o actualiza segun el estado del formulario
  guardar(): void {
    if (this.editando && this.categoriaActual.id) {
      this.categoriaService.actualizar(this.categoriaActual.id, this.categoriaActual)
        .subscribe(() => {
          this.cargarCategorias();
          this.cancelar();
        });
    } else {
      this.categoriaService.crear(this.categoriaActual)
        .subscribe(() => {
          this.cargarCategorias();
          this.cancelar();
        });
    }
  }

  // Carga los datos de la categoria seleccionada en el formulario
  editar(categoria: Categoria): void {
    this.categoriaActual = { ...categoria };
    this.editando = true;
  }

  // Elimina una categoria, pidiendo confirmacion antes
  eliminar(id: number): void {
    if (confirm('¿Seguro que deseas eliminar esta categoría?')) {
      this.categoriaService.eliminar(id).subscribe(() => this.cargarCategorias());
    }
  }

  // Limpia el formulario y vuelve al modo "crear"
  cancelar(): void {
    this.categoriaActual = { nombre: '', descripcion: '' };
    this.editando = false;
  }
}