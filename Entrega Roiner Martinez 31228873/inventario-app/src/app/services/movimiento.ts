// movimiento.service.ts
// Servicio encargado de la comunicacion HTTP con la API para la entidad
// "movimiento_inventario". Solo expone listar y crear, ya que los
// movimientos no se editan ni eliminan (se mantienen como historial).

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Movimiento {
  id?: number;
  producto_id: number;
  tipo: 'entrada' | 'salida';
  cantidad: number;
  motivo: string;
  fecha?: string;
  producto_nombre?: string; // viene del JOIN que hace el backend
}

@Injectable({
  providedIn: 'root'
})
export class MovimientoService {
  private apiUrl = 'http://localhost:3000/api/movimientos';

  constructor(private http: HttpClient) {}

  // Obtiene el historial completo de movimientos, mas reciente primero
  listar(): Observable<Movimiento[]> {
    return this.http.get<Movimiento[]>(this.apiUrl);
  }

  // Registra un nuevo movimiento. El backend actualiza el stock automaticamente
  crear(movimiento: Movimiento): Observable<Movimiento> {
    return this.http.post<Movimiento>(this.apiUrl, movimiento);
  }
}