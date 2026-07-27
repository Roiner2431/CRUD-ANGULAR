import { Routes } from '@angular/router';
import { ProductosComponent } from './components/productos/productos';
import { CategoriasComponent } from './components/categorias/categorias';
import { ProveedoresComponent } from './components/proveedores/proveedores';
import { MovimientosComponent } from './components/movimientos/movimientos';

export const routes: Routes = [
  { path: 'productos', component: ProductosComponent },
  { path: '', redirectTo: 'productos', pathMatch: 'full' },
  { path: 'categorias', component: CategoriasComponent },
  { path: 'proveedores', component: ProveedoresComponent },
  { path: 'movimientos', component: MovimientosComponent },
];