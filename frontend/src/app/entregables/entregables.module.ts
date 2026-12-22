import { Component, EventEmitter, Input, NgModule, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Api, Proyecto, mensajeError } from '../core/api';
import { SharedModule } from '../shared/shared.module';

@Component({ selector: 'app-entregables', standalone: false, template: `
  <div class="card">
    <h2>Entregables</h2>
    @for (e of proyecto.entregables; track e.id) {
      <div class="item" [class.atrasado]="e.atrasado">
        <div><b>{{ e.titulo }}</b> — {{ e.descripcion }}<br>
          <small>{{ e.fecha | date: 'dd/MM/yyyy' }} @if (e.archivo) { · 📎 {{ e.archivo }} } @if (e.atrasado) { · ATRASADO }</small></div>
        <button class="sec" (click)="marcar(e.id, !e.entregado)">{{ e.entregado ? '✔ Entregado' : 'Marcar entregado' }}</button>
      </div>
    } @empty { <p>Sin entregables.</p> }

    @if (proyecto.estado !== 'FINALIZADO') {
      <form [formGroup]="form" (ngSubmit)="agregar()">
        <label>Título<input formControlName="titulo">@if (mal('titulo')) { <em>Mínimo 3 caracteres.</em> }</label>
        <label>Descripción<input formControlName="descripcion">@if (mal('descripcion')) { <em>Mínimo 5 caracteres.</em> }</label>
        <label>Fecha<input type="date" formControlName="fecha">@if (mal('fecha')) { <em>La fecha es obligatoria.</em> }</label>
        <label>Archivo (simulado)<input type="file" (change)="archivo($event)"></label>
        @if (error) { <div class="alerta peligro">{{ error }}</div> }
        <button>Agregar entregable</button>
      </form>
    }
  </div>` })
export class Entregables {
  @Input({ required: true }) proyecto!: Proyecto;
  @Output() cambio = new EventEmitter<void>();
  private api = inject(Api);
  error = '';
  form = inject(FormBuilder).nonNullable.group({
    titulo: ['', [Validators.required, Validators.minLength(3)]],
    descripcion: ['', [Validators.required, Validators.minLength(5)]],
    fecha: ['', Validators.required],
    archivo: [''],
  });
  mal(c: string) { const x = this.form.get(c)!; return x.invalid && x.touched; }
  archivo(ev: Event) { this.form.patchValue({ archivo: (ev.target as HTMLInputElement).files?.[0]?.name ?? '' }); }
  private enviar = {
    next: () => { this.error = ''; this.cambio.emit(); },
    error: (e: any) => this.error = mensajeError(e),
  };
  marcar(id: number, valor: boolean) { this.api.marcarEntregable(id, valor).subscribe(this.enviar); }
  agregar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.api.crearEntregable({ ...this.form.getRawValue(), proyecto: this.proyecto.id }).subscribe({
      ...this.enviar, next: () => { this.form.reset(); this.enviar.next(); },
    });
  }
}

@NgModule({ declarations: [Entregables], imports: [SharedModule, ReactiveFormsModule], exports: [Entregables] })
export class EntregablesModule {}
