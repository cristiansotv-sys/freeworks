import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  template: `<nav><a routerLink="/"><b>FreeWorks</b></a><a class="btn" routerLink="/proyectos/nuevo">+ Nuevo proyecto</a></nav>
    <main><router-outlet /></main>`,
})
export class App {}
