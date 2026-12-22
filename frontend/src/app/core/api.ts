import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface Entregable { id: number; proyecto: number; titulo: string; descripcion: string; fecha: string; archivo: string; entregado: boolean; atrasado: boolean; }
export interface Comentario { id: number; autor: string; texto: string; creado: string; }
export interface Proyecto {
  id: number; nombre: string; descripcion: string; cliente: string; estado: string; estado_visual: string;
  prioridad: string; fecha_inicio: string; fecha_entrega: string; progreso: number; avance_manual: number | null;
  dias_restantes: number; entregables: Entregable[]; comentarios: Comentario[];
}

export function mensajeError(e: HttpErrorResponse): string {
  if (e.status !== 400) return 'No se pudo conectar con el servidor.';
  return Object.values(e.error as Record<string, string | string[]>).flat().join(' ');
}

@Injectable({ providedIn: 'root' })
export class Api {
  private http = inject(HttpClient);
  proyectos() { return this.http.get<Proyecto[]>('/api/proyectos/'); }
  proyecto(id: number) { return this.http.get<Proyecto>(`/api/proyectos/${id}/`); }
  guardar(datos: object, id?: number) {
    return id ? this.http.patch<Proyecto>(`/api/proyectos/${id}/`, datos) : this.http.post<Proyecto>('/api/proyectos/', datos);
  }
  crearEntregable(d: object) { return this.http.post('/api/entregables/', d); }
  marcarEntregable(id: number, entregado: boolean) { return this.http.patch(`/api/entregables/${id}/`, { entregado }); }
  comentar(d: object) { return this.http.post('/api/comentarios/', d); }
}
