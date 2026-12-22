# FreeWorks

Panel web para que freelancers gestionen proyectos, entregables, avances y comentarios de clientes.
Frontend en Angular 20 y backend en Django + Django REST Framework (SQLite).

## Funcionalidades
- Tablero con resumen visual, alertas de atrasos y vencimientos cercanos.
- Filtros por cliente, estado, prioridad y fecha; búsqueda por proyecto o entregable.
- Creación y edición de proyectos; entregables con archivo simulado.
- Progreso automático o manual, cambio de estado y comentarios del cliente.

## Ejecución local
Requiere Python 3.12+ y Node 22+.

Terminal 1 (backend):

    cd backend
    python -m venv .venv
    source .venv/bin/activate      # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    python manage.py migrate
    python manage.py seed
    python manage.py runserver

Terminal 2 (frontend):

    cd frontend
    npm ci
    npm start

Abrir http://localhost:4200

## Ejecución con Docker

    docker build -t freeworks .
    docker run -p 8000:8000 -v freeworks-data:/app/data freeworks

Abrir http://localhost:8000

## Pruebas

    cd backend
    python manage.py test

## API
`/api/proyectos/`, `/api/entregables/`, `/api/comentarios/`

## Reglas de negocio
- Un proyecto está **Atrasado** si venció su fecha de entrega y no está finalizado.
- No se puede finalizar con entregables pendientes.
- La fecha de entrega no puede ser anterior al inicio.
