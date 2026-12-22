import { Routes } from '@angular/router';
import { Dashboard } from './dashboard/dashboard.module';
import { ProyectoDetalle, ProyectoForm } from './proyectos/proyectos.module';

export const routes: Routes = [
  { path: '', component: Dashboard },
  { path: 'proyectos/nuevo', component: ProyectoForm },
  { path: 'proyectos/:id', component: ProyectoDetalle },
  { path: 'proyectos/:id/editar', component: ProyectoForm },
  { path: '**', redirectTo: '' },
];
