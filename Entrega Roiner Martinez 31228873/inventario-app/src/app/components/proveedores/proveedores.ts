// proveedores.ts
// Componente que gestiona la vista de proveedores: lista, formulario de
// creacion/edicion, y las acciones de editar/eliminar sobre la tabla.

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProveedorService, Proveedor } from '../../services/proveedor';

@Component({
  selector: 'app-proveedores',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './proveedores.html',
  styleUrl: './proveedores.css'
})
export class ProveedoresComponent implements OnInit {
  proveedores: Proveedor[] = [];
  proveedorActual: Proveedor = { nombre: '', contacto: '', telefono: '' };
  editando = false; // controla si el formulario esta creando o editando

  constructor(private proveedorService: ProveedorService) {}

  ngOnInit(): void {
    this.cargarProveedores();
  }

  // Trae la lista actualizada de proveedores desde la API
  cargarProveedores(): void {
    this.proveedorService.listar().subscribe(data => this.proveedores = data);
  }

  // Crea o actualiza segun el estado del formulario
  guardar(): void {
    if (this.editando && this.proveedorActual.id) {
      this.proveedorService.actualizar(this.proveedorActual.id, this.proveedorActual)
        .subscribe(() => {
          this.cargarProveedores();
          this.cancelar();
        });
    } else {
      this.proveedorService.crear(this.proveedorActual)
        .subscribe(() => {
          this.cargarProveedores();
          this.cancelar();
        });
    }
  }

  // Carga los datos del proveedor seleccionado en el formulario
  editar(proveedor: Proveedor): void {
    this.proveedorActual = { ...proveedor };
    this.editando = true;
  }

  // Elimina un proveedor, pidiendo confirmacion antes
  eliminar(id: number): void {
    if (confirm('¿Seguro que deseas eliminar este proveedor?')) {
      this.proveedorService.eliminar(id).subscribe(() => this.cargarProveedores());
    }
  }

  // Limpia el formulario y vuelve al modo "crear"
  cancelar(): void {
    this.proveedorActual = { nombre: '', contacto: '', telefono: '' };
    this.editando = false;
  }
}