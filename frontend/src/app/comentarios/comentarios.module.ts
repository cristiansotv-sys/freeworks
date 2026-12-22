import { Component, EventEmitter, Input, NgModule, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Api, Proyecto, mensajeError } from '../core/api';
import { SharedModule } from '../shared/shared.module';

@Component({ selector: 'app-comentarios', standalone: false, template: `
  <div class="card">
    <h2>Comentarios del cliente</h2>
    <form [formGroup]="form" (ngSubmit)="enviar()">
      <label>Autor<input formControlName="autor">@if (mal('autor')) { <em>El autor es obligatorio.</em> }</label>
      <label>Comentario<textarea formControlName="texto"></textarea>@if (mal('texto')) { <em>Mínimo 3 caracteres.</em> }</label>
      @if (error) { <div class="alerta peligro">{{ error }}</div> }
      <button>Registrar comentario</button>
    </form>
    @for (c of proyecto.comentarios; track c.id) {
      <div class="item"><div><b>{{ c.autor }}</b> <small>{{ c.creado | date: 'dd/MM/yyyy HH:mm' }}</small><br>{{ c.texto }}</div></div>
    } @empty { <p>Sin comentarios.</p> }
  </div>` })
export class Comentarios {
  @Input({ required: true }) proyecto!: Proyecto;
  @Output() cambio = new EventEmitter<void>();
  private api = inject(Api);
  error = '';
  form = inject(FormBuilder).nonNullable.group({
    autor: ['', Validators.required],
    texto: ['', [Validators.required, Validators.minLength(3)]],
  });
  mal(c: string) { const x = this.form.get(c)!; return x.invalid && x.touched; }
  enviar() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.api.comentar({ ...this.form.getRawValue(), proyecto: this.proyecto.id }).subscribe({
      next: () => { this.form.reset(); this.error = ''; this.cambio.emit(); },
      error: e => this.error = mensajeError(e),
    });
  }
}

@NgModule({ declarations: [Comentarios], imports: [SharedModule, ReactiveFormsModule], exports: [Comentarios] })
export class ComentariosModule {}
