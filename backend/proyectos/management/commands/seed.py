from datetime import timedelta
from django.core.management.base import BaseCommand
from django.utils import timezone
from proyectos.models import Cliente, Proyecto


class Command(BaseCommand):
    help = "Carga datos de ejemplo si la base está vacía"

    def handle(self, *args, **opts):
        if Proyecto.objects.exists():
            return
        hoy = timezone.localdate()
        datos = [
            ("Sitio web corporativo", "Café Andino", "EN_PROGRESO", "ALTA", 12),
            ("App de reservas", "Clínica Sur", "EN_PROGRESO", "MEDIA", -3),
            ("Identidad de marca", "Viña Norte", "PENDIENTE", "BAJA", 30),
        ]
        for nombre, cliente, estado, prioridad, dias in datos:
            c, _ = Cliente.objects.get_or_create(nombre=cliente)
            p = Proyecto.objects.create(
                nombre=nombre, cliente=c, estado=estado, prioridad=prioridad,
                descripcion=f"Proyecto de ejemplo para {cliente}.",
                fecha_inicio=hoy - timedelta(days=20), fecha_entrega=hoy + timedelta(days=dias))
            p.entregables.create(titulo="Propuesta", descripcion="Propuesta inicial",
                                 fecha=hoy - timedelta(days=10), archivo="propuesta.pdf",
                                 entregado=estado != "PENDIENTE")
            p.entregables.create(titulo="Versión final", descripcion="Entrega al cliente",
                                 fecha=hoy + timedelta(days=dias))
            p.comentarios.create(autor=cliente, texto="Quedamos atentos a los avances.")
