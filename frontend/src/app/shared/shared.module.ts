import { CommonModule } from '@angular/common';
import { Component, Input, NgModule } from '@angular/core';

@Component({ selector: 'app-estado', standalone: false,
  template: `<span class="badge {{ estado }}">{{ estado.replace('_', ' ') }}</span>` })
export class EstadoBadge { @Input({ required: true }) estado = ''; }

@Component({ selector: 'app-progreso', standalone: false,
  template: `<div class="barra"><div [style.width.%]="valor"></div></div><small>{{ valor }}% completado</small>` })
export class BarraProgreso { @Input() valor = 0; }

@NgModule({ declarations: [EstadoBadge, BarraProgreso], imports: [CommonModule], exports: [CommonModule, EstadoBadge, BarraProgreso] })
export class SharedModule {}
