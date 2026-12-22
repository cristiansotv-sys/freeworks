import { Component, Input, NgModule, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Api, Proyecto, mensajeError } from '../core/api';
import { SharedModule } from '../shared/shared.module';

@Component({ selector: 'app-tarjeta', standalone: false, template: `
  <a class="card tarjeta" [routerLink]="['/proyectos', p.id]">
    <div class="fila"><app-estado [estado]="p.estado_visual" /><span class="badge {{ p.prioridad }}">{{ p.prioridad }}</span></div>
    <h3>{{ p.nombre }}</h3>
    <p>{{ p.descripcion }}</p>
    <small>{{ p.cliente }} · entrega {{ p.fecha_entrega | date: 'dd/MM/yyyy' }}</small>
    <app-progreso [valor]="p.progreso" />
  </a>` })
export class TarjetaProyecto { @Input({ required: true }) p!: Proyecto; }

@Component({ selector: 'app-dashboard', standalone: false, templateUrl: './dashboard.html' })
export class Dashboard implements OnInit {
  private api = inject(Api);
  proyectos: Proyecto[] = [];
  error = '';
  cargando = true;
  f = { q: '', cliente: '', estado: '', prioridad: '', desde: '', hasta: '' };
  estados = ['PENDIENTE', 'EN_PROGRESO', 'ATRASADO', 'FINALIZADO'];

  ngOnInit() {
    this.api.proyectos().subscribe({
      next: d => { this.proyectos = d; this.cargando = false; },
      error: e => { this.error = mensajeError(e); this.cargando = false; },
    });
  }
  get clientes() { return [...new Set(this.proyectos.map(p => p.cliente))].sort(); }
  get filtrados() {
    const q = this.f.q.trim().toLowerCase();
    return this.proyectos.filter(p =>
      (!q || [p.nombre, p.descripcion, ...p.entregables.flatMap(e => [e.titulo, e.descripcion])].some(t => t.toLowerCase().includes(q))) &&
      (!this.f.cliente || p.cliente === this.f.cliente) &&
      (!this.f.estado || p.estado_visual === this.f.estado) &&
      (!this.f.prioridad || p.prioridad === this.f.prioridad) &&
      (!this.f.desde || p.fecha_entrega >= this.f.desde) &&
      (!this.f.hasta || p.fecha_entrega <= this.f.hasta));
  }
  contar(estado: string) { return this.proyectos.filter(p => p.estado_visual === estado).length; }
  get promedio() {
    return this.proyectos.length ? Math.round(this.proyectos.reduce((s, p) => s + p.progreso, 0) / this.proyectos.length) : 0;
  }
  get alertas() {
    const salida: { id: number; tipo: string; texto: string }[] = [];
    for (const p of this.proyectos.filter(x => x.estado !== 'FINALIZADO')) {
      if (p.dias_restantes < 0) salida.push({ id: p.id, tipo: 'peligro', texto: `${p.nombre}: atrasado ${-p.dias_restantes} día(s)` });
      else if (p.dias_restantes <= 7) salida.push({ id: p.id, tipo: 'aviso', texto: `${p.nombre}: vence en ${p.dias_restantes} día(s)` });
      for (const e of p.entregables.filter(x => x.atrasado))
        salida.push({ id: p.id, tipo: 'peligro', texto: `${p.nombre}: entregable "${e.titulo}" atrasado` });
    }
    return salida;
  }
  limpiar() { this.f = { q: '', cliente: '', estado: '', prioridad: '', desde: '', hasta: '' }; }
}

@NgModule({ declarations: [Dashboard, TarjetaProyecto], imports: [SharedModule, FormsModule, RouterModule] })
export class DashboardModule {}
