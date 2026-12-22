import { Component, NgModule, OnInit, inject } from '@angular/core';
import { AbstractControl, FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Api, Proyecto, mensajeError } from '../core/api';
import { ComentariosModule } from '../comentarios/comentarios.module';
import { EntregablesModule } from '../entregables/entregables.module';
import { SharedModule } from '../shared/shared.module';

const fechasValidas = (g: AbstractControl) =>
  g.value.fecha_inicio && g.value.fecha_entrega && g.value.fecha_entrega < g.value.fecha_inicio ? { fechas: true } : null;

@Component({ selector: 'app-proyecto-form', standalone: false, template: `
  <h1>{{ id ? 'Editar' : 'Nuevo' }} proyecto</h1>
  <form class="card" [formGroup]="form" (ngSubmit)="guardar()">
    <label>Nombre<input formControlName="nombre">@if (mal('nombre')) { <em>Obligatorio, mínimo 3 caracteres.</em> }</label>
    <label>Cliente<input formControlName="cliente">@if (mal('cliente')) { <em>El cliente es obligatorio.</em> }</label>
    <label>Descripción<textarea formControlName="descripcion"></textarea>@if (mal('descripcion')) { <em>Obligatoria, mínimo 10 caracteres.</em> }</label>
    <label>Prioridad<select formControlName="prioridad"><option>ALTA</option><option>MEDIA</option><option>BAJA</option></select></label>
    <label>Fecha de inicio<input type="date" formControlName="fecha_inicio">@if (mal('fecha_inicio')) { <em>Obligatoria.</em> }</label>
    <label>Fecha de entrega<input type="date" formControlName="fecha_entrega">@if (mal('fecha_entrega')) { <em>Obligatoria.</em> }</label>
    @if (form.hasError('fechas')) { <em>La entrega no puede ser anterior al inicio.</em> }
    @if (error) { <div class="alerta peligro">{{ error }}</div> }
    <button>Guardar</button>
  </form>` })
export class ProyectoForm implements OnInit {
  private api = inject(Api);
  private router = inject(Router);
  id = Number(inject(ActivatedRoute).snapshot.params['id']) || undefined;
  error = '';
  form = inject(FormBuilder).nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    cliente: ['', Validators.required],
    descripcion: ['', [Validators.required, Validators.minLength(10)]],
    prioridad: ['MEDIA', Validators.required],
    fecha_inicio: ['', Validators.required],
    fecha_entrega: ['', Validators.required],
  }, { validators: fechasValidas });
  ngOnInit() { if (this.id) this.api.proyecto(this.id).subscribe(p => this.form.patchValue(p)); }
  mal(c: string) { const x = this.form.get(c)!; return x.invalid && x.touched; }
  guardar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.api.guardar(this.form.getRawValue(), this.id).subscribe({
      next: p => this.router.navigate(['/proyectos', p.id]),
      error: e => this.error = mensajeError(e),
    });
  }
}

@Component({ selector: 'app-detalle', standalone: false, template: `
  @if (p) {
    <div class="fila"><h1>{{ p.nombre }}</h1><a class="btn" [routerLink]="['editar']">Editar</a></div>
    <div class="card">
      <app-estado [estado]="p.estado_visual" />
      <p>{{ p.descripcion }}</p>
      <small>{{ p.cliente }} · prioridad {{ p.prioridad }} · {{ p.fecha_inicio | date: 'dd/MM/yyyy' }} a {{ p.fecha_entrega | date: 'dd/MM/yyyy' }}</small>
      <app-progreso [valor]="p.progreso" />
      <div class="filtros">
        <label>Estado<select [ngModel]="p.estado" (ngModelChange)="cambiar({ estado: $event })">
          <option value="PENDIENTE">Pendiente</option><option value="EN_PROGRESO">En progreso</option><option value="FINALIZADO">Finalizado</option></select></label>
        <label>Avance manual (%)<input type="number" min="0" max="100" #avance [value]="p.avance_manual ?? ''"></label>
        <button (click)="cambiar({ avance_manual: avance.value === '' ? null : +avance.value })">Guardar avance</button>
        <button class="sec" (click)="cambiar({ avance_manual: null })">Cálculo automático</button>
      </div>
      @if (error) { <div class="alerta peligro">{{ error }}</div> }
    </div>
    <app-entregables [proyecto]="p" (cambio)="cargar()" />
    <app-comentarios [proyecto]="p" (cambio)="cargar()" />
  } @else { <p>{{ error || 'Cargando…' }}</p> }` })
export class ProyectoDetalle implements OnInit {
  private api = inject(Api);
  private id = Number(inject(ActivatedRoute).snapshot.params['id']);
  p?: Proyecto;
  error = '';
  ngOnInit() { this.cargar(); }
  cargar() { this.api.proyecto(this.id).subscribe({ next: p => this.p = p, error: e => this.error = mensajeError(e) }); }
  cambiar(datos: object) {
    this.api.guardar(datos, this.id).subscribe({
      next: p => { this.p = p; this.error = ''; },
      error: e => { this.error = mensajeError(e); this.p = { ...this.p! }; this.cargar(); },
    });
  }
}

@NgModule({ declarations: [ProyectoForm, ProyectoDetalle],
  imports: [SharedModule, FormsModule, ReactiveFormsModule, RouterModule, EntregablesModule, ComentariosModule] })
export class ProyectosModule {}
